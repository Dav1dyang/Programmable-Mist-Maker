import {createServer} from 'node:http';
import {WebSocketServer} from 'ws';
import {authorize,createBridge,topic} from './bridge.js';

// One protocol and one expiring command slot across HTTPS and WSS. A Redis
// notification works even if the phone and board land on different instances.
export function liveServer(env,store){
  const server=createServer((req,res)=>{res.writeHead(426,{'Cache-Control':'no-store'});res.end()});
  const sockets=new WebSocketServer({noServer:true,maxPayload:1024,perMessageDeflate:false});
  const bridge=createBridge(env,store);
  const device=env.FUNNEL_DEVICE_KEY;
  const prefix=device&&topic(device);
  async function handle(role,headers,body){
    const res={setHeader(){},end(data){this.data=data}};
    await bridge(role,{method:'POST',headers,body},res);
    return res;
  }
  server.on('upgrade',async(req,socket,head)=>{
    socket.on('error',()=>socket.destroy());
    const reject=()=>socket.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n');
    const headers={...req.headers,'content-type':'application/json'};
    const board=store&&/^[a-f0-9]{32,64}$/i.test(device||'')&&authorize(req,device)&&!headers.origin;
    try{
      if(req.url?.includes('?'))return reject();
      if(!board){
        if(!headers.origin||headers.authorization||!headers.cookie)return reject();
        headers['x-funnel-client']='phone';
        const test=await handle('control',headers,{action:'resume'});
        if(test.statusCode!==200||JSON.parse(test.data).paired===false)return reject();
      }
      if(socket.destroyed)return;
      sockets.handleUpgrade(req,socket,head,ws=>{
        const abort=new AbortController();
        const send=message=>{if(ws.readyState===1)ws.send(message)};
        const idle=setInterval(()=>{if(Date.now()-last>11000)ws.terminate()},5000);
        let last=Date.now(),current=null,processing=false,next=null;
        ws.on('close',()=>{abort.abort();clearInterval(idle)});
        ws.on('error',()=>ws.terminate());
        if(board){
          headers['x-funnel-mode']='live';
          const wake=async()=>{
            const s=current;
            if(!s)return;
            const [queued]=await store([['GET',prefix+s.boot+':'+s.revision]]);
            if(!queued||current!==s)return;
            const [command,expires]=JSON.parse(queued);
            if(expires>Math.floor(Date.now()/1000))send([s.boot,s.revision,expires,command].join(' '));
          };
          // The board keeps reporting on a heartbeat if pub/sub drops.
          store.subscribe(prefix+'wake',wake,abort.signal).catch(()=>{});
        }
        async function receive(raw,binary){
          last=Date.now();
          // Keep only the newest telemetry while Redis is busy. Phone writes
          // must be serialized by the client, never coalesced or retried.
          if(board&&processing&&!binary){next=raw;return}
          if(processing||binary){ws.close(1008);return}
          processing=true;
          try{
            const body=JSON.parse(raw.toString());
            if(body?.action)throw Error();
            const res=await handle(board?'sync':'control',headers,body);
            if(board){
              if(res.statusCode===204)send('idle');
              else if(res.statusCode===200){
                current=body;
                send(res.data);
              }else ws.close(1008);
            }else{
              send(JSON.stringify([res.statusCode,JSON.parse(res.data)]));
              if(res.statusCode===401)ws.close(1008);
            }
          }catch{ws.close(1008)}
          finally{
            processing=false;
            if(next&&ws.readyState===1){const latest=next;next=null;receive(latest,false)}
          }
        }
        ws.on('message',receive);
      });
    }catch{reject()}
  });
  return server;
}
