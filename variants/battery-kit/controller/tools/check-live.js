// Loopback only. Use different servers for the browser and the C6.
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {randomBytes} from 'node:crypto';
import WebSocket from 'ws';
import {liveServer} from '../server/socket.js';
import {createBridge} from '../server/bridge.js';
const key=()=>randomBytes(24).toString('hex');
const env={FUNNEL_DEVICE_KEY:key(),FUNNEL_CONTROL_KEY:key()};
const cache=new Map(),listeners=new Map();
const store=async operations=>operations.map(([op,k,v,,,nx])=>{
  if(op==='GET')return cache.get(k);
  if(op==='DEL')return cache.delete(k);
  if(nx&&cache.has(k))return null;
  cache.set(k,v);return 'OK';
});
store.subscribe=async(channel,fn,signal)=>{
  listeners.set(channel,fn);
  signal.addEventListener('abort',()=>listeners.delete(channel));
};
store.notify=async channel=>listeners.get(channel)?.();
const servers=[],peers=[];
const serve=async()=>{
  const http=liveServer(env,store);
  servers.push(http);
  http.listen(0,'127.0.0.1');await once(http,'listening');
  return '127.0.0.1:'+http.address().port;
};
const dial=async(host,headers={})=>{
  const s=new WebSocket('ws://'+host+'/api/funnel/live',{headers,handshakeTimeout:2000});
  peers.push(s);await once(s,'open');return s;
};
const read=async s=>(await once(s,'message',{signal:AbortSignal.timeout(2000)}))[0].toString();
const post=(s,obj)=>{const reply=read(s);s.send(JSON.stringify(obj));return reply};
try{
  const host=await serve(),deviceHost=await serve(),origin='https://'+host;
  const bridge=createBridge(env,store);
  let cookie;
  const action=a=>bridge('control',{method:'POST',headers:{host,origin,cookie,'content-type':'application/json','x-funnel-client':'phone',
      ...(a==='pair'?{authorization:'Bearer '+env.FUNNEL_CONTROL_KEY}:{})},body:{action:a}},
    {setHeader(k,v){if(k==='Set-Cookie')cookie=v.split(';')[0]},end(){}});
  await action('pair');
  await assert.rejects(dial(host),/401/);
  await assert.rejects(dial(host,{cookie,origin:'https://wrong.invalid'}),/401/);
  await assert.rejects(dial(deviceHost,{authorization:'Bearer '+key()}),/401/);
  const phone=await dial(host,{cookie,origin});
  const board=await dial(deviceHost,{authorization:'Bearer '+env.FUNNEL_DEVICE_KEY});
  const state={boot:'abcdef0123456789',revision:3,mist:false,light:true,level:0,brightness:100,remoteMist:false,
    power:'usb',cellMv:0,notice:'ready',probeMa:0,wetMa:220,warnMa:165,warnAdjust:true,calStep:0,cycle:[0,0,0,0,0,0]};
  assert.match(await post(board,state),/keep$/);
  const pushed=read(board);
  const cmd={boot:state.boot,revision:3,command:'cycle 2 5 60 30'};
  assert.equal(JSON.parse(await post(phone,cmd))[1].pending,true);
  assert.match(await pushed,/cycle 2 5 60 30$/);
  assert.equal(JSON.parse(await post(phone,cmd))[0],409);
  await post(board,{...state,revision:4,cycle:[2,5,60,30,2,60],notice:'running',mist:true,level:30,remoteMist:true,probeMa:202});
  assert.equal(JSON.parse(await post(phone,{}))[1].state.level,30);
  await action('forget');
  assert.equal(JSON.parse(await post(phone,{}))[0],401);
  cache.clear();
  assert.equal(await post(board,state),'idle');
  console.log('PASS authenticated sockets across two instances, wake, duplicate guard, actual state, revocation and idle');
}finally{
  peers.forEach(s=>s.terminate());
  servers.forEach(s=>s.close());
}
