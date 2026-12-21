'use strict';
const $=id=>document.getElementById(id);
const preview=location.protocol==='file:';
const names=['mist','light'],last={mist:50,light:65};
const faults={
 'check-wick':'Mist stopped. Refill the cup and reseat the soaked wick.',
 'water-stop':'Mist stopped after low readings. Check the wick and refill.',
 'check-disc':'Mist stopped. Check the disc and its plug.',
 'high-current':'High current. Power down and inspect the disc.',
 'cycle-power':'Timer stopped. Check the power source.',
 'battery':'Battery cutoff. Connect USB power.'
};
let state=null, pending=null, queued=null, poll, controller, drag, received=0, locked=false;
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function show(name,value){
  const input=$(name), n=value??0;
  $(name+'Value').textContent=value==null?'—':n+'%';
  input.value=n;
  input.style.setProperty('--pos',n+'%');
  $(name+'Switch').setAttribute('aria-checked',String(n>0));
  if(name==='mist'){
    $('plume').style.opacity=n ? .36+.0064*n : 0;
    $('plume').style.transform='scale(' + (.4+.006*n) + ')';
  }else $('lit').style.opacity=Math.sqrt(n/100);
}
function render(note=''){
  const s=state, active=!!s?.left;
  $('status').textContent=preview?'Preview':s?'Direct Wi-Fi':'Offline';
  for(const name of names){
    const value=[queued,pending].find(x=>x?.name===name)?.value??s?.[name];
    show(name,value);
    $(name).disabled=!s||(active&&name==='mist');
    $(name+'Switch').disabled=!s;
    if(s?.[name]) last[name]=s[name];
  }
  const fault=s && faults[s.notice];
  const warn=s?.low?'Check water. Mist stops in '+clock(s.low)+' if readings stay low.':'';
  $('probe').textContent=s?.probe?(s.mist?'':'Last · ')+s.probe+' mA':'No reading';
  $('warning').textContent=s?s.warning+' mA':'—';
  $('wet').textContent=s?(s.wet?s.wet+' mA':'Uncalibrated'):'—';
  $('power').textContent=({usb:'USB',cell:'Battery',low:'Low battery',critical:'Critical'})[s?.power]||'—';
  $('off').disabled=!s;
  $('timeLabel').textContent=active?'End '+clock(s.left):'Timer';
  $('timer').disabled=!s||(!active&&(!s.wet||s.mist>0||!['usb','cell'].includes(s.power)));
  $('timer').setAttribute('aria-label',active?'Stop timer, '+clock(s.left)+' remaining':'Set a mist timer');
  const stage=active?(s.next>=s.left?'Timer ends':s.mist?'Mist pauses':'Next burst')+' in '+clock(s.next)+'.':'';
  const info=!s?'Reconnect to Steam-Funnel-C6. Mist may still be on. Use the kit button to stop it.':
    s.power==='low'?'Low battery. Connect USB power.':s.mist?'Stay nearby. Mist stays on if disconnected.':
    !s.wet?'Wet the wick first. Timer needs a saved calibration.':'Fill the cup and soak the wick before misting.';
  $('message').textContent=warn||fault||note||stage||info;
  $('message').classList.toggle('warn',!!(!s||warn||fault||note||s.power==='low'));
  if(!s||active||s.mist||!s.wet||!['usb','cell'].includes(s.power)) $('plan').close();
}

// A file opened on the computer is an isolated demo. It never sends requests.
const mock={nonce:'preview',revision:1,stamp:0,mist:0,light:0,notice:'ready',power:'usb',
            low:0,probe:0,wet:238,warning:179,left:0,next:0};
let cycle;
function simulate(op){
  if(op){
    mock.revision++;
    if(op.name==='cycle')cycle={...op,begin:Date.now()};
    if(op.name==='off'||op.name==='mist'){
      cycle=null; mock.left=mock.next=0;
      mock.mist=op.value;
    }
    if(op.name==='off'||op.name==='light')mock.light=op.value;
  }
  if(cycle){
    const {begin,on,gap,total,value}=cycle,age=Math.floor((Date.now()-begin)/1000);
    const phase=age%gap;
    mock.left=Math.max(total-age,0);
    mock.mist=mock.left&&phase<on?value:0;
    mock.next=Math.min(mock.left,(phase<on?on:gap)-phase);
    if(!mock.left)cycle=null;
  }
  if(mock.mist)mock.probe=226;
  return {...mock};
}
async function exchange(op,signal){
  if(preview)return {data:simulate(op),ok:true};
  if(location.origin!=='http://192.168.4.1')throw Error('Wrong host');
  const options={signal,cache:'no-store',redirect:'error'};
  if(op){
    const set=op.name==='cycle'?['cycle',op.on,op.gap,op.total,op.value].join(' '):
              op.name==='off'?'off':op.name+' '+op.value;
    options.method='POST';
    options.headers={'X-Funnel':state.nonce};
    options.body=new URLSearchParams({set,revision:state.revision,seen:state.stamp});
  }
  const response=await fetch('/state',options);
  if(!response.ok&&response.status!==409)throw Error('Request failed');
  const data=await response.json();
  if(!/^[a-f0-9]{32}$/.test(data.nonce)||!Number.isInteger(data.revision)||!Number.isInteger(data.stamp)||
     !names.every(k=>Number.isInteger(data[k])&&data[k]>=0&&data[k]<=100))throw Error('Invalid state');
  return {data,ok:response.ok};
}
function cancelInput(){
  queued=drag=null;
  locked=true;
}
async function pump(){
  if(controller||document.hidden)return;
  clearTimeout(poll);
  const op=queued;
  queued=null;
  pending=op;
  const request=controller=new AbortController();
  const limit=setTimeout(()=>request.abort(),2600);
  let note='';
  try{
    const {data,ok}=await exchange(op,request.signal);
    if(controller!==request)return;
    const changed=state&&(state.nonce!==data.nonce||data.revision!==((state.revision+(op?1:0))>>>0));
    const mismatch=op&&names.includes(op.name)&&data[op.name]!==op.value;
    if(!ok||changed||mismatch){
      const stop=queued && (queued.name==='off'||(queued.name==='mist'&&!queued.value)) && data.nonce===state?.nonce?queued:null;
      cancelInput(); queued=stop;
      if(!ok)note='Settings changed. Check the current values.';
    }
    state=data;
    received=performance.now();
  }catch{
    if(controller!==request)return;
    cancelInput();state=null;
  }finally{
    clearTimeout(limit);
    if(controller===request){
      pending=controller=null;
      render(note);
      poll=setTimeout(pump,queued?24:state?.mist||state?.left?850:1500);
    }
  }
}
function send(op){
  if(!state||document.hidden||performance.now()-received>4500){
    cancelInput();render('Checking connection. Try again.');pump();return;
  }
  if(queued?.name==='off' || pending?.name==='off')return;
  if(queued?.name==='mist' && !queued.value && op.name!=='off')return;
  if(op.name==='off'||(op.name==='mist'&&op.value===0))cancelInput();
  queued=op;
  if(names.includes(op.name))show(op.name,op.value);
  pump();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelInput();clearTimeout(poll);controller?.abort();
    controller=pending=state=null;
    $('plan').close();
    render();
  }else pump();
});
for(const name of names){
  const input=$(name);
  input.onpointerdown=input.onkeydown=()=>{locked=false};
  input.oninput=()=>{if(!locked)send({name,value:Number(input.value)});else render()};
  input.onchange=()=>{locked=false;render()};
  $(name+'Switch').onclick=()=>{
    const on=Number(input.value)>0||(name==='mist'&&state?.left);
    send({name,value:on?0:last[name]});
  };
  const part=$(name==='mist'?'top':'bands');
  part.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||input.disabled)return;
    part.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,y:e.clientY,from:Number(input.value)};
  };
  part.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id||input.disabled)return;
    const dy=drag.y-e.clientY;
    if(!drag.moved&&Math.abs(dy)<6)return;
    drag.moved=true;
    const value=Math.min(100,Math.max(0,Math.round(drag.from+dy*.8)));
    if(value!==Number(input.value))send({name,value});
  };
  part.onpointerup=part.onpointercancel=part.onlostpointercapture=()=>{drag=null};
}
$('off').onclick=()=>send({name:'off',value:0});
const fields=['duration','interval','session'];
const choices=[[2,5,10,15,30,60],[5,10,15,30,60,120,300,600,900,1800],[60,300,900,1800,3600,7200]];
function schedule(){
  let previous=0;
  fields.forEach(id=>{
    const sel=$(id);
    for(const opt of sel.options)opt.disabled=Number(opt.value)<=previous;
    if(+sel.value<=previous)sel.value=[...sel.options].find(opt=>!opt.disabled).value;
    previous=+sel.value;
  });
  $('confirm').checked=false;$('start').disabled=true;
}
fields.forEach((id,i)=>{
  for(const n of choices[i])$(id).add(new Option(n<60?n+' sec':n<3600?n/60+' min':n/3600+' hr',n));
  $(id).value=[5,300,1800][i];
  $(id).onchange=schedule;
});
$('timer').onclick=()=>{
  if(state?.left){send({name:'mist',value:0});return}
  schedule();
  $('description').textContent='First burst at '+last.mist+'%. '+(preview?'Preview only.':'Runs even when the phone disconnects.');
  $('plan').showModal();
};
$('confirm').onchange=()=>{$('start').disabled=!$('confirm').checked};
$('close').onclick=()=>$('plan').close();
$('start').onclick=()=>{
  if(!$('confirm').checked||!state||state.left||state.mist)return;
  const [on,gap,total]=fields.map(id=>+$(id).value);
  $('plan').close();
  send({name:'cycle',on,gap,total,value:last.mist});
};
pump();
