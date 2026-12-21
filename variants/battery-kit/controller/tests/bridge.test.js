import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {createBridge,redisStore} from '../server/bridge.js';
const device=randomBytes(24).toString('hex'), control=randomBytes(24).toString('hex');
const env={FUNNEL_DEVICE_KEY:device,FUNNEL_CONTROL_KEY:control};
const state={boot:'1234abcd5678ef90', revision:5, mist:false,level:0,light:true,brightness:65,
  remoteMist:false,notice:'ready',power:'usb',cellMv:0,probeMa:0};
const change={boot:state.boot,revision:5,command:'mist on'};
function fixture(config=env) {
  let time=1800000000000;
  const cache=new Map();
  const store=async commands=>commands.map(([op,k,v,,ttl,nx])=>{
    if(cache.get(k)?.until<=time)cache.delete(k);
    if(op==='GET')return cache.get(k)?.value??null;
    if(op==='DEL')return Number(cache.delete(k));
    if(nx&&cache.has(k))return null;
    cache.set(k,{value:v,until:time+1000*ttl});
    return 'OK';
  });
  const bridge=createBridge(config,store,()=>time);
  const call=async (role,body,key=role==='sync'?device:control,mode='')=>{
    const res={setHeader(){},end(text){this.body=text && text[0]==='{'?JSON.parse(text):text}};
    await bridge(role,{method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json','x-funnel-mode':mode},body},res);
    return res;
  };
  const phone=async(body,headers={})=>{
    const res={setHeader(k,v){if(k==='Set-Cookie')this.cookie=v},end(t){this.body=JSON.parse(t)}};
    await bridge('control',{method:'POST',headers:{'content-type':'application/json',
      'x-funnel-client':'phone',origin:'https://funnel.example',host:'funnel.example',...headers},body},res);
    return res;
  };
  return {call,phone,advance:ms=>{time+=ms}};
}
test('scan once, cookie-only resume, same-origin control and phone revocation',async()=>{
  const {phone,call}=fixture();
  assert.equal((await phone({action:'resume'})).body.paired,false);
  for(const auth of [device,'invalid','']){
    assert.equal((await phone({action:'pair'},{authorization:'Bearer '+auth})).statusCode,401);
  }
  const session=await phone({action:'pair'},{authorization:'Bearer '+control});
  assert.equal(session.body.paired,true);
  assert.ok(!session.cookie.includes(control));
  assert.match(session.cookie,/^__Host-funnel=[a-f0-9]{64}; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=7776000$/);
  const cookie=session.cookie.split(';')[0];
  assert.equal((await phone({action:'resume'},{cookie})).body.online,false);
  await call('sync',state);
  for(const bad of [{origin:'https://evil.example'},{'sec-fetch-site':'cross-site'},{'x-funnel-client':''},{cookie:cookie+'0'}])
    assert.equal((await phone(change,{cookie,...bad})).statusCode,401);
  assert.equal((await phone(change,{cookie})).body.pending,true);
  assert.match((await phone({action:'forget'},{cookie})).cookie,/Max-Age=0/);
  assert.equal((await phone({},{cookie})).statusCode,401);
});
test('paired phone expires after 90 days and rescanning retires the previous session',async()=>{
  const {phone,advance}=fixture();
  const pair=async(cookie='')=>(await phone({action:'pair'},{authorization:'Bearer '+control,cookie})).cookie.split(';')[0];
  const first=await pair(),cookie=await pair(first);
  assert.equal((await phone({},{cookie:first})).statusCode,401);
  assert.equal((await phone({},{cookie})).statusCode,200);
  advance(90*86400000+1);
  assert.equal((await phone({},{cookie})).statusCode,401);
});
test('device and controller credentials are distinct and required',async()=>{
  const {call}=fixture();
  assert.equal((await call('sync',state,control)).statusCode,401);
  assert.equal((await call('control',{},device)).statusCode,401);
  assert.equal((await call('control',{},'')).statusCode,401);
  assert.equal((await fixture({}).call('sync',state)).statusCode,503);
  assert.equal((await fixture({...env,FUNNEL_CONTROL_KEY:device}).call('sync',state)).statusCode,503);
});
test('no offline queue, no duplicates, no replay after acknowledgement or restart',async()=>{
  const {call}=fixture();
  assert.equal((await call('control',change)).body.online,false);
  assert.match((await call('sync',state)).body,/ keep$/);
  assert.equal((await call('control',change)).body.pending,true);
  assert.equal((await call('control',change)).statusCode,409);
  assert.equal((await call('sync',state)).body,state.boot+' 5 1800000006 mist on');
  assert.match((await call('sync',{...state,revision:6,mist:true,level:30})).body,/ 6 .* keep$/);
  assert.equal((await call('control',change)).statusCode,409);
  assert.match((await call('sync',{...state,boot:'0011abcd5678ef90'})).body,/ keep$/);
});
test('sleeping browser, stale command and disconnected board all expire',async()=>{
  const {call,advance}=fixture();
  assert.equal((await call('sync',state)).statusCode,204);
  await call('control',change);
  advance(6100);
  assert.equal((await call('sync',state)).statusCode,204);
  advance(8100);
  assert.equal((await call('control',{})).body.online,false);
});
test('reject bad levels and never pass setup or diagnostic commands through Wi-Fi',async()=>{
  const {call}=fixture();
  for(const command of ['t','test','pass abc','light 101','light -1','mist on\n','mist on extra','mist -1','mist 101','mist 0.5','light','save'])
    assert.equal((await call('control',{...change,command})).statusCode,400);
  for(const invalid of [{brightness:101},{boot:null},{revision:-1},{remoteMist:1},{mist:'no'},{power:'xyz'},
      {level:-1},{mist:true,level:101},{mist:true,level:1.5},{level:1},{mist:true,level:0},{level:undefined}])
    assert.equal((await call('sync',{...state,...invalid})).statusCode,400);
});
test('absolute light and mist commands match the sketch grammar',async()=>{
  const levels=Array.from({length:101},(_,i)=>'mist '+i);
  for(const command of [...levels,'light 0','light 1','light 65','light 100','light on','light off','mist on','mist off','off']){
    const {call}=fixture();
    await call('sync',state);
    await call('control',{...change,command});
    assert.ok((await call('sync',state)).body.endsWith(' '+command));
  }
});
test('idle check, wake, command, acknowledgement and return to idle',async()=>{
  const {call,advance}=fixture();
  const report=(mode,s=state)=>call('sync',s,device,mode);
  assert.equal((await report('idle')).statusCode,204);
  assert.equal((await call('control',{})).body.online,false);
  assert.match((await report('idle')).body,/ keep$/);
  assert.equal((await call('control',change)).body.pending,true);
  assert.match((await report('live')).body,/ mist on$/);
  const running={...state,revision:6,mist:true,level:30,remoteMist:true,notice:'running'};
  assert.match((await report('live',running)).body,/ keep$/);
  assert.equal((await call('control',{})).body.state.level,30);
  advance(5200);
  assert.equal((await report('live',running)).statusCode,204);
  assert.equal((await call('control',change)).body.online,false);
});
test('water countdown survives viewer loss without restarting mist, legacy reports stay compatible',async()=>{
  const {call,advance}=fixture();
  const report=s=>call('sync',s,device,'live');
  await call('control',{});
  await report(state);
  assert.equal((await call('control',{})).body.state.lowSeconds,undefined);
  const low={...state,revision:6,mist:true,level:64,remoteMist:true,notice:'water-low',lowSeconds:107};
  for(const lowSeconds of [undefined,null,121,-1,46.5,'80'])
    assert.equal((await report({...low,lowSeconds})).statusCode,400);
  assert.equal((await report({...state,lowSeconds:23})).statusCode,400);
  assert.equal((await report({...low,notice:'water-stop',lowSeconds:0})).statusCode,400);
  assert.match((await report(low)).body,/ keep$/);
  assert.equal((await call('control',{})).body.state.lowSeconds,107);
  advance(31000);
  assert.equal((await report({...low,lowSeconds:76})).statusCode,204);
  assert.equal((await call('control',{})).body.online,false);
  assert.match((await report({...low,lowSeconds:76})).body,/ keep$/);
  assert.equal((await call('control',{})).body.state.lowSeconds,76);
  const stopped={...state,revision:7,notice:'water-stop',lowSeconds:0};
  assert.match((await report(stopped)).body,/ keep$/);
  assert.deepEqual((await call('control',{})).body.state,stopped);
});
test('wet calibration requires a supported idle board and one fresh authenticated command',async()=>{
  const {call,phone}=fixture();
  const start={...change,command:'calibrate wet'};
  const ready={...state,lowSeconds:0,wetMa:0,warnMa:130,calStep:0};
  const sampling={...ready,revision:6,notice:'calibrating',calStep:2};
  assert.equal((await phone(start)).statusCode,401);
  assert.equal((await call('control',start)).body.online,false);
  for(const report of [state,{...ready,mist:true,level:24},{...ready,power:'low'}]){
    await call('sync',report);
    assert.equal((await call('control',start)).statusCode,409);
  }
  for(const bad of [{calStep:5},{calStep:1},{wetMa:65},{wetMa:225},{warnMa:105},{notice:'cal-saved'}])
    assert.equal((await call('sync',{...ready,...bad})).statusCode,400);
  await call('sync',ready);
  for(const cmd of ['calibrate dry','calibrate','calibrate wet 200','save 250'])
    assert.equal((await call('control',{...start,command:cmd})).statusCode,400);
  assert.equal((await call('control',start)).body.pending,true);
  assert.equal((await call('control',start)).statusCode,409);
  assert.match((await call('sync',ready)).body,/ calibrate wet$/);
  assert.match((await call('sync',sampling)).body,/ keep$/);
  for(const command of ['mist 70','light 0','wifi setup','calibrate wet'])
    assert.equal((await call('control',{...start,revision:6,command})).statusCode,409);
  assert.equal((await call('control',{...start,revision:6,command:'mist off'})).body.pending,true);
  assert.match((await call('sync',sampling)).body,/ mist off$/);
  const saved={...ready,revision:7,notice:'cal-saved',wetMa:230,warnMa:173};
  await call('sync',saved);
  assert.deepEqual((await call('control',{})).body.state,saved);
  assert.equal((await call('control',start)).statusCode,409);
});
test('warning edits are authenticated and bound to a compatible calibrated profile',async()=>{
  const {call,phone}=fixture();
  const set={...change,command:'warn 186'};
  const old={...state,wetMa:236,warnMa:177,calStep:0,lowSeconds:0};
  const active={...old,warnAdjust:true,notice:'running',level:60,mist:true};
  assert.equal((await phone(set)).statusCode,401);
  assert.equal((await call('control',set)).body.online,false);
  for(const bad of [{...old,warnMa:180},{...active,warnAdjust:1},{...state,warnAdjust:true},
    {...active,warnMa:129},{...active,warnMa:236},{...active,warnMa:131.5}]){
    assert.equal((await call('sync',bad)).statusCode,400);
  }
  for(const report of [old,{...active,power:'low'},{...active,wetMa:0,warnMa:130},
    {...old,warnAdjust:true,notice:'calibrating',calStep:2}]){
    await call('sync',report);
    assert.equal((await call('control',set)).statusCode,409);
  }
  await call('sync',active);
  for(const arg of ['129','236','450','175.0','-1','wet','177\n','177 1','0177'])
    assert.equal((await call('control',{...set,command:'warn '+arg})).statusCode,400);
  assert.equal((await call('control',set)).body.pending,true);
  assert.match((await call('sync',active)).body,/ warn 186$/);
  const changed={...active,revision:6,warnMa:186};
  assert.match((await call('sync',changed)).body,/ keep$/);
  assert.deepEqual((await call('control',{})).body.state,changed);
  assert.equal((await call('control',set)).statusCode,409);
});
test('production Redis variables stay in matching URL and token pairs',()=>{
  assert.equal(typeof redisStore({KV_REST_API_URL:'https://redis.example',KV_REST_API_TOKEN:'token'}),'function');
  assert.equal(typeof redisStore({UPSTASH_REDIS_REST_URL:'https://redis.example',UPSTASH_REDIS_REST_TOKEN:'token'}),'function');
  assert.equal(redisStore({KV_REST_API_URL:'https://redis.example',UPSTASH_REDIS_REST_TOKEN:'token'}),null);
});
test('Wi-Fi setup requires mist off and accepts no network credentials',async()=>{
  const {call}=fixture();
  const setup={...change,command:'wifi setup'};
  await call('sync',{...state,mist:true,level:30});
  assert.equal((await call('control',setup)).statusCode,409);
  await call('sync',state);
  for(const command of ['wifi setup extra','ssid example','pass example','provision value'])
    assert.equal((await call('control',{...change,command})).statusCode,400);
  assert.equal((await call('control',setup)).statusCode,200);
  assert.match((await call('sync',state)).body,/ wifi setup$/);
});

test('timers are bounded, need compatible calibrated hardware and stop before setup',async()=>{
  const {call}=fixture();
  await call('control',{});
  const ready={...state,cycle:[0,0,0,0,0,0],warnAdjust:true,wetMa:236,warnMa:177,calStep:0};
  const cmd=command=>call('control',{...change,command});
  await call('sync',state);
  assert.equal((await cmd('cycle 5 60 300 30')).statusCode,409);
  await call('sync',{...ready,wetMa:0,warnMa:130});
  assert.equal((await cmd('cycle 5 60 300 30')).statusCode,409);
  await call('sync',ready);
  for(const plan of ['2 5 60 0','0 5 60 1','2 5 60 101','5 5 60 90','5 60 60 1','2 5 7201 1','5 60 600 2 more']){
    assert.equal((await cmd('cycle '+plan)).statusCode,400);
  }
  assert.equal((await cmd('cycle 5 60 300 30')).body.pending,true);
  assert.match((await call('sync',ready)).body,/cycle 5 60 300 30$/);
  const pause={...ready,revision:7,cycle:[5,60,300,30,55,295]};
  assert.equal((await call('sync',{...pause,power:'low'})).statusCode,400);
  assert.equal((await call('sync',pause)).statusCode,200);
  for(const command of ['wifi setup','calibrate wet','mist off']){
    const result=await call('control',{...change,command,revision:7});
    assert.equal(result.statusCode,command==='mist off'?200:409);
  }
});
