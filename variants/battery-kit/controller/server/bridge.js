import {timingSafeEqual,createHash,randomBytes} from 'node:crypto';

const keyPattern = /^[a-f0-9]{32,64}$/i;
const commandPattern = /^(?:(?:mist|light) (?:on|off|100|[1-9]?\d)|off|wifi setup|calibrate wet|warn [1-4]\d\d)$/;
export function validPlan(a){
  if(!Array.isArray(a)||a.length!==4||!a.every(Number.isInteger))return false;
  const [on,gap,total,level]=a;
  return on>=2&&on<=60&&gap>=5&&gap<=1800&&on<gap&&total>=60&&total<=7200&&total>gap&&level>0&&level<=100;
}
function validCycle(s){
  const a=s.cycle;
  if(a===undefined)return true;
  if(!s.warnAdjust||!Array.isArray(a)||a.length!==6||!a.every(Number.isInteger))return false;
  if(a.every(n=>!n))return true;
  return validPlan(a.slice(0,4))&&a[4]>=0&&a[4]<=a[1]&&a[5]>=a[4]&&a[5]<=a[2]&&
    !!s.wetMa&&['usb','cell'].includes(s.power)&&['running','ready'].includes(s.notice)&&s.level===(s.mist?a[3]:0);
}
const cycleCommand=s=>/^cycle [1-9]\d? [1-9]\d{0,3} [1-9]\d{0,3} [1-9]\d{0,2}$/.test(s)&&validPlan(s.split(' ').slice(1).map(Number));
const calNotices=['calibrating','cal-saved','cal-power','cal-storage','cal-unstable','cal-cancel'];
function validCalibration(s){
  const {wetMa, warnMa, calStep, warnAdjust}=s;
  if(warnAdjust!==undefined && warnAdjust!==true)return false;
  if(wetMa===undefined && warnMa===undefined && calStep===undefined)return !warnAdjust&&!calNotices.includes(s.notice);
  return Number.isInteger(wetMa) && (wetMa===0 || wetMa>=130 && wetMa<=450) &&
    (warnMa===Math.max(130,Math.round(wetMa*.75)) ||
      (warnAdjust===true && Number.isInteger(warnMa) && warnMa>=130 && warnMa<wetMa)) &&
    Number.isInteger(calStep) && calStep>=0 && calStep<5 &&
    (s.notice==='calibrating'||!calStep) && (!calNotices.includes(s.notice)||!s.mist) &&
    (s.notice!=='cal-saved'||wetMa>0);
}
const versionOK = s => /^[0-9a-f]{16}$/.test(s?.boot) && Number.isInteger(s.revision)
  && s.revision >= 0 && s.revision <= 4294967295;
const isReport = s => versionOK(s) && typeof s.mist === 'boolean' && typeof s.light === 'boolean'
  && Number.isInteger(s.level) && s.level >= 0 && s.level <= 100 && s.mist === (s.level > 0)
  && typeof s.remoteMist === 'boolean' && Number.isInteger(s.brightness) && s.brightness >= 1 && s.brightness <= 100
  && ['ready','running','battery','check-wick','check-disc','probe-ok','high-current','timer','link-lost','water-low','water-stop','cycle-power',...calNotices].includes(s.notice)
  && validCalibration(s) && validCycle(s)
  && (s.notice==='water-low'
    ? s.mist && Number.isInteger(s.lowSeconds) && s.lowSeconds>=0 && s.lowSeconds<=120
    : s.lowSeconds===undefined || s.lowSeconds===0)
  && (s.notice!=='water-stop'||!s.mist)
  && ['cell','usb','critical','low'].includes(s.power) && Number.isInteger(s.cellMv) && s.cellMv >= 0
  && s.cellMv < 7000 && Number.isInteger(s.probeMa) && s.probeMa >= 0 && s.probeMa < 2000;

export function topic(key){return 'funnel:'+createHash('sha256').update(key).digest('hex').slice(0,24)+':'}
export function authorize(req, key) {
  const actual = req.headers.authorization || '';
  const expected = 'Bearer '+key;
  return Buffer.byteLength(actual) === Buffer.byteLength(expected) &&
    timingSafeEqual(Buffer.from(actual),Buffer.from(expected));
}

// The only long-lived entries are hashed, expiring browser sessions.
// Each command targets one boot and revision. Nothing survives a restart.
export function createBridge(env, store, now=Date.now) {
  const device=env.FUNNEL_DEVICE_KEY, control=env.FUNNEL_CONTROL_KEY;
  const configured = store && keyPattern.test(device) && keyPattern.test(control) && device!==control;
  const prefix = configured ? topic(device) : '';
  const stateKey=prefix+'state', activeKey=prefix+'viewer';
  const commandKey=s=>prefix+s.boot+':'+s.revision;
  return async function handle(role,req,res) {
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    function send(status,data) {
      res.statusCode=status;
      res.setHeader('Content-Type',typeof data==='string'?'text/plain; charset=utf-8':'application/json');
      res.end(data==null?undefined:typeof data==='string'?data:JSON.stringify(data));
    }
    if(req.method!=='POST')return send(405,{error:'POST required.'});
    if(!configured)return send(503,{error:'Device control is not configured on this preview.'});
    const bearer=authorize(req,role==='sync'?device:control);
    const phone=role==='control' && req.headers['x-funnel-client']==='phone' &&
      req.headers.host && req.headers.origin==='https://'+req.headers.host &&
      (!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site']==='same-origin');
    if(!bearer && (!phone || req.headers.authorization))return send(401,{error:'Scan your private pairing code.'});
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(415,{error:'Use JSON.'});
    const body=req.body;
    if(!body || typeof body!=='object' || Array.isArray(body) || JSON.stringify(body).length>1024)
      return send(400,{error:'Invalid message.'});
    try {
      if(role==='sync') {
        if(!isReport(body))return send(400,{error:'Invalid device state.'});
        // Idle check-ins cost one read. Only offer fresh state to a waiting phone.
        const mode=req.headers['x-funnel-mode'];
        if(mode==='idle'){
          const [viewer]=await store([['GET',activeKey]]);
          if(!viewer)return send(204);
        }
        // Earlier firmware has a fixed timer and omits lowSeconds.
        const {boot,revision,mist,level,light,brightness,remoteMist,power,cellMv,probeMa,notice,lowSeconds,wetMa,warnMa,calStep,warnAdjust,cycle}=body;
        const report={boot,revision,mist,level,light,brightness,remoteMist,power,cellMv,probeMa,notice,lowSeconds,wetMa,warnMa,calStep,warnAdjust,cycle};
        const [,pending,active]=await store([
          ['SET',stateKey,JSON.stringify(report),'EX',8],
          ['GET',commandKey(report)], ['GET',activeKey]
        ]);
        if(!active){
          if(mode==='live'||mode==='idle')await store([['DEL',stateKey]]);
          return send(204);
        }
        const [operation,expires]=pending?JSON.parse(pending):['keep',Math.floor(now()/1000)+5];
        return send(200,boot+' '+revision+' '+expires+' '+operation);
      }
      if(phone){
        const name='__Host-funnel';
        const current=(req.headers.cookie||'').split(/;\s*/).find(p=>p.startsWith(name+'='))?.slice(name.length+1);
        const sessionKey=id=>prefix+'phone:'+createHash('sha256').update(control+':'+id).digest('hex');
        const signedIn=/^[a-f0-9]{64}$/.test(current||'');
        const cookie=(value,ttl)=>res.setHeader('Set-Cookie',name+'='+value+
          '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+ttl);
        if(body.action==='pair'){
          if(!bearer || Object.keys(body).length!==1)return send(401,{error:'Scan code 2 again.'});
          const token=randomBytes(32).toString('hex'), ttl=90*86400;
          const ops=[['SET',sessionKey(token),'1','EX',ttl]];
          if(signedIn)ops.push(['DEL',sessionKey(current)]);
          await store(ops);
          cookie(token,ttl);
          return send(200,{paired:true});
        }
        if(body.action==='forget'){
          if(signedIn)await store([['DEL',sessionKey(current)]]);
          cookie('',0);
          return send(200,{paired:false});
        }
        if(!bearer && (!signedIn || !(await store([['GET',sessionKey(current)]]))[0])){
          if(body.action==='resume')return send(200,{paired:false});
          return send(401,{error:'Scan code 2 again.'});
        }
      }
      if(body.action && !(phone && body.action==='resume'))return send(400,{error:'Invalid action.'});
      const hasCommand=Object.hasOwn(body,'command');
      if(hasCommand && (!versionOK(body)||typeof body.command!=='string'||(!commandPattern.test(body.command)&&!cycleCommand(body.command))))
        return send(400,{error:'Invalid command.'});
      const [json]=await store([['GET',stateKey],['SET',activeKey,'1','EX',5]]);
      if(!json)return send(200,{online:false});
      const state=JSON.parse(json);
      if(hasCommand){
        if(state.notice==='calibrating' && !['mist off','mist 0','off'].includes(body.command))
          return send(409,{error:'Wait for the wet test to finish or stop it first.',state});
        if(body.command.startsWith('cycle ') && (!state.cycle || !state.wetMa || !['usb','cell'].includes(state.power) ||
          !['ready','running','probe-ok','cal-saved'].includes(state.notice) || (state.mist&&state.probeMa<state.warnMa)))
          return send(409,{error:'Stop mist, check power and calibrate the wet wick before starting a timer.',state});
        if(state.cycle?.[0] && ['calibrate wet','wifi setup'].includes(body.command))
          return send(409,{error:'Stop the timer first.',state});
        if(body.command.startsWith('warn ')){
          const ma=Number(body.command.slice(5));
          if(!state.warnAdjust)return send(409,{error:'Update the C6 to adjust the warning.',state});
          if(!['usb','cell'].includes(state.power)||!state.wetMa)
            return send(409,{error:'Check power and calibrate the wick first.',state});
          if(ma<130 || ma>=state.wetMa)return send(400,{error:'Warning must be at least 130 mA and below the wet reference.'});
        }
        if(body.command==='calibrate wet'){
          if(state.wetMa===undefined)return send(409,{error:'Update the funnel firmware to calibrate.',state});
          if(state.mist || !['usb','cell'].includes(state.power))
            return send(409,{error:'Stop mist and check power before calibration.',state});
        }
        if(body.command==='wifi setup' && state.mist)
          return send(409,{error:'Stop mist before changing Wi-Fi.',state});
        if(state.boot!==body.boot || state.revision!==body.revision)
          return send(409,{error:'Device changed. Check its state and try again.',state});
        const data=JSON.stringify([body.command,Math.floor(now()/1000)+6]);
        const [queued]=await store([['SET',commandKey(state),data,'EX',6,'NX']]);
        if(!queued)return send(409,{error:'Another change is pending.',state});
        // A notification carries no authority. Readers fetch the accepted slot.
        if(state.cycle && store.notify)await store.notify(prefix+'wake').catch(()=>{});
      }
      return send(200,{online:true,state,pending:hasCommand});
    }catch{return send(503,{error:'Device service unavailable. Try again.'})}
  };
}

export function redisStore(env) {
  // Keep Vercel Marketplace and standalone Upstash credential pairs distinct.
  const useKV=Boolean(env.KV_REST_API_URL);
  const url=useKV?env.KV_REST_API_URL:env.UPSTASH_REDIS_REST_URL;
  const token=useKV?env.KV_REST_API_TOKEN:env.UPSTASH_REDIS_REST_TOKEN;
  if(!url?.startsWith('https://')||!token)return null;
  const store=async commands=>{
    const response=await fetch(url.replace(/\/$/,'')+'/pipeline',{
      method:'POST',headers:{'Authorization':'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(commands),signal:AbortSignal.timeout(2400),redirect:'error'
    });
    if(!response.ok)throw Error('Storage unavailable');
    const results=await response.json();
    if(results.length!==commands.length||results.some(x=>x.error))throw Error('Storage operation failed');
    return results.map(x=>x.result);
  };
  store.notify=channel=>store([['PUBLISH',channel,'read']]);
  store.subscribe=async(channel,wake,signal)=>{
    const response=await fetch(url.replace(/\/$/,'')+'/subscribe/'+encodeURIComponent(channel),{
      method:'POST',headers:{Authorization:'Bearer '+token,Accept:'text/event-stream'},redirect:'error',signal
    });
    if(!response.ok)throw Error('Subscription unavailable');
    let pending='';
    for await(const chunk of response.body){
      pending+=Buffer.from(chunk).toString();
      const lines=pending.split('\n');pending=lines.pop();
      if(pending.length>2048)throw Error('Bad notification');
      for(const line of lines)if(line.trim()==='data: message,'+channel+',read')await wake();
    }
  };
  return store;
}
