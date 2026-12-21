// HTTPS establishes the paired session. The WSS upgrade uses its same-origin
// HttpOnly cookie. An unanswered write is reconciled, never replayed.
export function liveLink(){
  let socket=null,waiting=null,until=0,fails=0;
  function close(){
    const old=socket;socket=null;
    old?.close();
    const current=waiting;waiting=null;
    current?.reject(Error('Link interrupted'));
  }
  function connect(){
    if(socket||document.hidden||Date.now()<until||location.protocol!=='https:')return;
    const ws=socket=new WebSocket('wss://'+location.host+'/api/funnel/live');
    const failed=()=>{
      if(socket!==ws)return;
      until=Date.now()+Math.min(120000,5000*2**Math.min(fails++,5));
      close();
    };
    ws.onerror=ws.onclose=failed;
    ws.onmessage=event=>{
      if(socket!==ws||!waiting)return;
      try{
        const [status,body]=JSON.parse(event.data);
        if(!Number.isInteger(status)||!body)throw Error();
        const done=waiting;waiting=null;fails=0;
        done.resolve({status,ok:status===200,json:async()=>body});
      }catch{failed()}
    };
  }
  function send(body){
    if(!socket||socket.readyState!==1||waiting)return null;
    return new Promise((resolve,reject)=>{
      const t=setTimeout(()=>{until=Date.now()+10000;close()},3900);
      waiting={resolve:r=>{clearTimeout(t);resolve(r)},reject:e=>{clearTimeout(t);reject(e)}};
      try{socket.send(JSON.stringify(body))}catch{close()}
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
  window.addEventListener('pagehide',close);
  return {connect,send,close,active:()=>socket?.readyState===1};
}
