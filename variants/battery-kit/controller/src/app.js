import {wickReading,autoWarning,warningAxis} from './wick.js';
import {bindFlow,levelOf,confirmsLevel} from './flow-control.js';
import {initTimer,initTheme,sample,countdown} from './pulse.js';
import {liveLink} from './live.js';
initTheme();
const live=liveLink();
const $ = s => document.querySelector(s);
const model=$('#model'), mist=$('#mist'), light=$('#light');
const levels={mist:$('#mistLevel'),light:$('#brightness')};
const link=$('#link'), dialog=$('dialog'), welcome=$('#welcome');
const preview={mist:true,level:30,light:true,brightness:65,notice:'ready'};
let lastMist=preview.level;
const faults={
  'cycle-power':'Timer stopped. Check the power source.',
  'check-wick':'Mist stopped. Refill the cup and wet the wick.',
  'check-disc':'Mist stopped. Check the piezo and its plug.',
  'high-current':'Mist stopped. Power down and check the disc.',
  battery:'Low battery. Connect USB power.',
  'link-lost':'Mist stopped when the connection was lost.',
  'water-stop':'Mist stopped after two minutes of low readings. Check the water and wick.',
  timer:'Two minutes elapsed. Check the water before restarting.',
};
let state={...preview}, paired=false, online=false, pending=null, target=null;
let scene, polling=0, epoch=0, requesting=false, notice='';
const hosted=location.protocol==='https:';
let demo=!hosted,wakeUntil=0;
let setupPin='', setupBoot='', setupSince=0;
const network=$('#network'), changeWiFi=$('#change-network'), beginWiFi=$('#start-network'), copyPin=$('#copy-pin');
const simulated=()=>demo&&!paired;
const locked=()=>!demo&&!paired;
const available=()=>simulated() || online;
const waterMenu=$('#water-menu'), waterPanel=$('#water-panel'), wetConfirm=$('#wet-confirm'), wetAction=$('#wet-action');
const sampling=()=>state.notice==='calibrating';
const calErrors={
  'cal-cancel':'Calibration canceled. The previous setting is unchanged.',
  'cal-unstable':'Readings varied too much. Reseat the soaked wick and try again.',
  'cal-power':'Power changed or the battery is low. Check power and try again.',
  'cal-storage':'Couldn’t save on the funnel. The previous setting is still active.'
};
let calAttempt=null, calDone=false;
const wick=$('#wick');
const warning=$('#warning'), resetWarning=$('#warning-reset'), helpWarning=$('#warning-help');
let edit=null, keyDelay, feedback=null, pointerRevision=null;
function warningSource(){return state.power==='usb'?'USB':'battery'}
function canAdjust(){
  return paired && online && state.warnAdjust===true && state.wetMa>131 &&
    ['usb','cell'].includes(state.power) && !sampling() && !setupBoot;
}
function editMatches(e){
  return canAdjust() && e.boot===state.boot && e.source===state.power && e.wet===state.wetMa;
}
function cancelEdit(){
  clearTimeout(keyDelay);
  edit=null;
}
function checkEdit(){
  if(feedback && (!editMatches(feedback)||feedback.rev!==state.revision))feedback=null;
  if(!edit)return;
  const sent=edit.phase==='sent';
  if(sent && pending)return;
  if(!sent && editMatches(edit) && edit.rev===state.revision && !pending)return;
  if(sent && editMatches(edit) && state.revision!==edit.rev && state.warnMa===edit.ma){
    feedback={...edit,rev:state.revision,message:'Saved on '+warningSource()+' · '+edit.ma+' mA'};
  } else if(canAdjust()){
    feedback={boot:state.boot,rev:state.revision,source:state.power,wet:state.wetMa,
      error:true,message:'Change unconfirmed. Check the current setting.'};
  }
  cancelEdit();
}
function beginEdit(){
  if(!canAdjust()||pending||edit||waterPanel.hidden||!dialog.open)return;
  feedback=null;
  const probe=wickReading(state,true).compare?state.probeMa:null;
  edit={boot:state.boot,rev:state.revision,source:state.power,wet:state.wetMa,
    ma:state.warnMa,phase:'drag',axis:warningAxis(state.wetMa,probe)};
}
function sendEdit(){
  if(edit?.phase!=='waiting'||requesting||pending||document.hidden)return;
  checkEdit();
  if(!edit)return;
  edit.phase='sent';
  sync('warn '+edit.ma);
}
function finishEdit(){
  if(edit?.phase!=='drag')return;
  clearTimeout(keyDelay);
  if(edit.ma===state.warnMa)cancelEdit();
  else edit.phase='waiting';
  render();
  sendEdit();
}
function cancelDrag(){
  if(edit?.phase==='drag'){cancelEdit();render()}
}
// A new report can arrive while a finger is still down. Do not resume
// a cancelled gesture on a different power profile or after a restart.
warning.onpointerdown=()=>{pointerRevision={boot:state.boot,rev:state.revision,power:state.power}};
warning.oninput=()=>{
  if(pointerRevision && (pointerRevision.boot!==state.boot||pointerRevision.rev!==state.revision||
     pointerRevision.power!==state.power)){
    warning.value=state.warnMa;
    return;
  }
  beginEdit();
  if(edit?.phase!=='drag')return;
  edit.ma=warning.valueAsNumber;
  renderCalibration();
};
// Range inputs issue change on release, or on each keyboard step.
// Briefly coalesce key repeats, and never persist intermediate drag positions.
warning.onchange=()=>{
  clearTimeout(keyDelay);
  keyDelay=setTimeout(finishEdit,240);
};
warning.onpointercancel=()=>{pointerRevision=null;cancelDrag()};
warning.onpointerup=()=>{pointerRevision=null;finishEdit()};
warning.onkeydown=e=>{
  pointerRevision=null;
  if(e.key==='Escape'&&edit?.phase==='drag'){e.preventDefault();cancelDrag()}
};
resetWarning.onclick=()=>{
  beginEdit();
  if(edit?.phase!=='drag')return;
  edit.ma=autoWarning(state.wetMa);
  finishEdit();
};
dialog.addEventListener('close',()=>{pointerRevision=null;feedback=null;cancelDrag()});
function drawWarning(busy,saved){
  const {wetMa,probeMa,warnMa}=state;
  const {detail,tone,compare}=wickReading(state,online);
  const scale=$('#probe-scale'), note=$('#probe-note');
  const eligible=canAdjust()&&!busy&&!saved;
  const ma=edit?.ma??warnMa;
  const preview=Boolean(edit && ma!==warnMa);
  $('#wet-summary').toggleAttribute('data-preview',preview);
  $('#wet-limit').textContent=ma+' mA';
  $('#wick-detail').dataset.tone=tone;
  note.textContent=detail;
  if(preview && compare){
    const diff=probeMa-ma;
    note.textContent=diff===0?'At the selected warning.':Math.abs(diff)+' mA '+(diff<0?'below':'above')+' selected warning.';
    $('#wick-detail').dataset.tone=diff>0?'wet':'warning';
  }
  scale.hidden=!(eligible||compare&&wetMa>warnMa);
  warning.hidden=!eligible;
  $('#warning-tools').hidden=!eligible;
  if(scale.hidden)return;
  const axis=edit?.axis??warningAxis(wetMa,compare?probeMa:null);
  const pos={start:130,end:wetMa-1,wetMa,warnMa:ma,probeMa};
  for(const [key,n] of Object.entries(pos))scale.style.setProperty('--'+key,axis(n)+'%');
  scale.querySelector('i').hidden=!compare;
  scale.toggleAttribute('data-near',eligible && compare && Math.abs(axis(ma)-axis(probeMa))*scale.clientWidth<1600);
  if(!eligible)return;
  warning.max=wetMa-1;
  if(warning.valueAsNumber!==ma)warning.value=ma;
  warning.setAttribute('aria-valuetext',ma+' milliamps on '+warningSource());
  warning.disabled=Boolean(pending||edit?.phase==='waiting');
  const standard=autoWarning(wetMa);
  resetWarning.disabled=Boolean(pending||edit||ma===standard);
  resetWarning.setAttribute('aria-label','Reset warning to '+standard+' mA');
  helpWarning.toggleAttribute('data-error',Boolean(feedback?.error));
  const msg=edit?(edit.phase==='drag'?'Release to save on ':'Saving on ')+warningSource()+'…':
    feedback?.message||'Drag to set the '+warningSource()+' warning';
  if(helpWarning.textContent!==msg)helpWarning.textContent=msg;
}
function renderWick(){
  checkEdit();
  wick.hidden=!paired||Boolean(setupBoot);
  if(wick.hidden)return;
  const {label,tone,value}=wickReading(state,online);
  wick.dataset.tone=tone;
  $('#wick-label').textContent=label;
  $('#wick-value').textContent=value;
  wick.setAttribute('aria-label','Wick sensor, '+label+', '+value+'. View water detection');
  if(!dialog.open||waterPanel.hidden)return;
  $('#wick-detail').hidden=false;
  $('#wick-detail').dataset.tone=tone;
  $('#probe-caption').textContent=!online?'Last report':sampling()?'Test reading':state.mist?'Latest wick check':'Last wick check';
  $('#probe-value').textContent=value;
}
function renderCalibration(){
  const supported=Number.isInteger(state.wetMa), source=state.power==='usb'?'USB':'Battery';
  const testing=sampling(), starting=pending?.command==='calibrate wet';
  waterMenu.hidden=!paired||!network.hidden||!$('#forget-check').hidden;
  changeWiFi.disabled=testing||starting;
  $('#water-source').textContent=!online?'Waiting for the funnel':!supported?'Firmware update needed':testing?
    (state.calStep?'Reading '+state.calStep+' of 5':'Waiting for the first reading…'):source+' · '+$('#wick-label').textContent+' · '+$('#wick-value').textContent;
  if(waterPanel.hidden)return;
  if(testing && !calAttempt)calAttempt={boot:state.boot,revision:state.revision};
  const stopped=calAttempt&&online&&!testing&&!starting&&state.revision!==calAttempt.revision;
  const saved=stopped&&state.boot===calAttempt.boot&&state.notice==='cal-saved';
  calDone=Boolean(saved);
  const blocked=!online?'Waiting for the funnel. Check its status before trying again.':
    !supported?'Update the C6 firmware over USB to enable calibration.':
    hasTimer()?'Stop the timer to calibrate.':state.mist?'Turn mist off to calibrate.':!['usb','cell'].includes(state.power)?'Connect USB power first.':'';
  const busy=testing||starting;
  if(blocked||busy||saved)wetConfirm.checked=false;
  $('#dialogTitle').textContent=saved?'Calibration saved':busy?'Checking the wick':'Water detection';
  $('#water-copy').textContent=saved?
    'Saved on your funnel for '+(source==='USB'?'USB':'battery')+' power. This estimates wick contact. Keep an eye on the water.':
    busy?'Keep the funnel upright. Each check makes a brief pulse of mist.':
    !online?'':state.mist?'The funnel checks the wick about every 5 seconds on '+(source==='USB'?'USB':'battery')+' power. Disc current estimates wick contact. It can’t measure how much water is left.':
    'Five brief mist pulses measure the wet wick in about five seconds. The light stays at its current setting.';
  $('#water-status').textContent=online&&state.notice==='water-low'?'Check water now. Mist stops in '+state.lowSeconds+' s if readings stay low.':blocked||notice||(testing&&state.calStep?'Reading '+state.calStep+' of 5 · '+source:
    testing||starting?'Waiting for the first reading…':saved?'Five readings complete. Mist is off.':
    stopped?(calErrors[state.notice]||faults[state.notice]||'Test interrupted. Check the funnel before trying again.'):
    source+' power · '+(state.wetMa?'Previously calibrated':'No saved reference'));
  $('#wet-track').hidden=!online||!(busy||saved);
  const step=saved?5:state.calStep||0;
  [...$('#wet-track').children].forEach((bar,i)=>bar.className=i<step?'done':i===step?'current':'');
  $('#wet-summary').hidden=!online||busy||!supported;
  $('#wet-value').textContent=state.wetMa?state.wetMa+' mA':'Not set';
  drawWarning(busy,saved);
  $('#wet-ready').hidden=Boolean(blocked||busy||saved);
  wetAction.hidden=Boolean(blocked);
  wetAction.textContent=testing?'Stop calibration':starting?'Starting…':saved?'Done':'Start calibration';
  wetAction.disabled=Boolean(blocked||pending||edit||(!testing&&!saved&&!wetConfirm.checked));
  $('#wet-back').hidden=busy||saved;
}
function connectionNote(){
  if(!online)return 'Waiting for the funnel to confirm its settings.';
  return Number.isInteger(state.lowSeconds)
    ? 'Your settings stay on if the phone disconnects. Stay nearby and stop mist before the wick dries.'
    : 'Keep this tab visible while mist is running. The light keeps its setting when you leave.';
}
const plume=$('#plume'),bands=$('#bands');
let simulationTimer=0;
const hasTimer=()=>Boolean(state.cycle?.[0]);
function cancelPreviewTimer(){
  clearInterval(simulationTimer);
  simulationTimer=0;
  delete state.cycle;
}
function startTimer(plan){
  if(!simulated())return command('cycle '+plan.join(' '));
  cancelPreviewTimer();
  const began=performance.now();
  const tick=()=>{
    if(!simulated()){cancelPreviewTimer();return}
    const age=Math.floor((performance.now()-began)/1000);
    state.cycle=sample(plan,age);
    state.mist=hasTimer()&&age%plan[1]<plan[0];
    state.level=state.mist?plan[3]:0;
    if(!hasTimer())cancelPreviewTimer();
    render();
  };
  simulationTimer=setInterval(tick,1000);tick();
}
const updateTimer=initTimer(()=>{
  const reason=simulated()?'':!online?'Reconnect to your funnel.':sampling()?'Wait for calibration.':
    !state.wetMa?'Calibrate the wick on this power source first.':
    !['cell','usb'].includes(state.power)?'Check battery power.':
    !['ready','running','cal-saved','probe-ok'].includes(state.notice)||(state.mist&&state.probeMa<state.warnMa)?
    'Check the wick and stop mist before setting a timer.':'';
  return {supported:simulated()||Boolean(state.cycle),active:hasTimer(),cycle:state.cycle,
    running:state.mist,level:state.level||lastMist,online:available()&&!setupBoot,demo:simulated(),
    enabled:!reason&&!pending&&!setupBoot,canStop:available()&&!pending,reason};
},startTimer,()=>command('mist off'));
function mark(el,level){
  el.setAttribute('aria-valuenow',level);
  el.setAttribute('aria-valuetext',level+' percent');
}
function setting(device){
  const enabled=available() && !sampling() && !setupBoot && !dialog.open && !document.hidden &&
    !(device==='mist'&&hasTimer()) && (!pending||pending.change?.device===device) &&
    (!target||target.device===device);
  return {enabled,level:target?.device===device?target.value:levelOf(state,device),
    boot:state.boot,revision:state.revision,power:state.power};
}
// One immutable in-flight change, one replaceable destination. A fast swipe
// never becomes a queue of old levels to play back after the finger lifts.
function setLevel(device,value){
  target={device,value,boot:state.boot,revision:state.revision,power:state.power};
  flushLevel();
}
function commit(device,value){
  setLevel(device,value);
  render();
}
function paint(device,level){
  mark(device==='mist'?plume:bands,level);
  levels[device].textContent=level+'%';
  $('#instruction').textContent=(device==='mist'?'Mist':'Light')+' · '+level+'%';
  scene?.set(device==='mist'?level:state.level,device==='light'?level:state.light?state.brightness:0,true);
  if(!simulated())setLevel(device,level);
}
function control(el,device,options){
  return bindFlow(el,{...options,read:()=>setting(device),draw:v=>paint(device,v),
    commit:v=>commit(device,v),restore:render,
    discard(){if(target?.device===device)target=null}});
}
const flow=control(plume,'mist',{opening:$('#vent')});
const lamp=control(bands,'light',{light:true});
const controls={mist:flow,light:lamp};
// Let a switch override its own unfinished drag, even during the first
// wick check. A stop replaces any unsent level and waits for the same ack.
function adjusting(device){
  return (target??pending?.change)?.device===device;
}
function toggle(device){
  if(locked())return showConnection();
  if(!available())return;
  if(adjusting(device)){
    controls[device].cancel();
    commit(device,0);
    return;
  }
  if(device==='mist')command(state.mist||hasTimer()?'mist off':'mist '+lastMist);
  else command(state.light?'light off':'light on');
}
function render(){
  welcome.hidden=!locked();
  $('#outputs').hidden=locked();
  renderWick();updateTimer();
  const active=available(), busy=Boolean(pending)||sampling();
  // The last report is useful during a dropout, but never enables a command.
  const lastReading=paired&&!online&&!setupBoot&&Boolean(state.boot);
  const running=(active||lastReading)&&state.mist, lit=(active||lastReading)&&state.light;
  if(running)lastMist=state.level;
  const pull=flow.current();
  const mistPct=pull??(target?.device==='mist'?target.value:(running?state.level:0));
  const dim=lamp.current();
  const percent=dim??(target?.device==='light'?target.value:(lit?state.brightness:0));
  const waking=paired&&!online&&Date.now()<wakeUntil;
  $('#link span').textContent=locked()?'Connect':simulated()?'Preview':setupBoot?'Wi-Fi setup':online?'Connected':waking?'Waiting':'Offline';
  link.classList.toggle('online',online);
  mist.setAttribute('aria-checked',running||adjusting('mist'));
  mist.setAttribute('aria-label',hasTimer()?'Stop mist and timer':'Mist, '+mistPct+' percent');
  model.setAttribute('aria-pressed',running||adjusting('mist'));
  light.setAttribute('aria-checked',lit||adjusting('light'));
  mist.disabled=!active||(busy&&!adjusting('mist'));
  light.disabled=!active||(busy&&!adjusting('light'));
  model.setAttribute('aria-disabled',String(mist.disabled));
  levels.mist.textContent=mistPct+'%';
  levels.light.textContent=percent+'%';
  mark(plume,mistPct);mark(bands,percent);
  scene?.set(mistPct,percent,pull!==null||dim!==null);
  $('.fallback .vapor').hidden=!running;
  $('.fallback .vapor').style.opacity=Math.sqrt(mistPct/100);
  $('.fallback').style.setProperty('--glow','hsl(40 '+percent+'% '+(78+percent*.13)+'%)');
  $('#instruction').textContent=locked()?($('.scene').dataset.view==='lights'?'Tap the base to pair':scene?.hint()||'Connect to your funnel'):setupBoot?'Join Steam-Funnel-C6 to set up Wi-Fi':lastReading?'Last reading · Reconnecting…':waking?'Waiting for the C6 · Up to 15 seconds':
    !active?'Funnel offline · Reconnecting…':!running && pending?.command.startsWith('mist ')?'Checking the wick…':
    sampling()?(state.calStep?'Calibrating · '+state.calStep+' of 5':'Starting calibration…'):busy?'Updating the funnel…':scene?.hint() || ($('canvas').hidden?'Drag the opening or the lights':'Tap the top to zoom · Drag to move');
  if(pull!==null||dim!==null)$('#instruction').textContent=(pull!==null?'Mist · '+mistPct:'Light · '+percent)+'%';
  else if(target)$('#instruction').textContent=target.value===0?'Turning '+target.device+' off…':
    (target.device==='mist'?'Mist':'Light')+' · '+target.value+'%';
  else if(hasTimer()&&active&&!busy)$('#instruction').textContent=countdown(state.cycle,running);
  else if(active && !busy && scene && !mistPct)$('#instruction').textContent='Drag up from the opening for mist';
  const water=online&&state.notice==='water-low'?'Check water now. Mist stops in '+state.lowSeconds+' s if readings stay low.':'';
  const disconnected=lastReading&&running?'If mist is still running, tap the kit button once to stop both outputs.':'';
  $('#notice').textContent=water || disconnected || notice || (active && (faults[state.notice] || (state.power==='low'?'Low battery. Connect USB power.':''))) || '';
  if(dialog.open&&paired){
    renderCalibration();
    if(network.hidden && $('#forget-check').hidden)$('#about').textContent=water||disconnected||connectionNote();
    $('#reading').textContent=setupBoot?'':!online?'Waiting for the funnel…':state.power==='usb'?'USB power':
      'Battery · '+(state.cellMv/1000).toFixed(2)+' V';
    if(online)$('#reading').textContent+=' · Mist '+state.level+'% · Light '+(state.light?state.brightness:0)+'%';
    beginWiFi.disabled=!online||hasTimer()||state.mist||busy||requesting;
    beginWiFi.hidden=Boolean(setupBoot)||!online;
    $('#switch-steps').hidden=online&&!setupBoot;
    $('#disconnect').hidden=!network.hidden||!$('#forget-check').hidden;
    if(!network.hidden){
      $('#dialogTitle').textContent=setupBoot?'Switch networks':'Change Wi-Fi';
      $('#about').textContent=setupBoot?'':setupPin?'Copy the setup password before switching networks.':'Your phone may remember the setup network. Otherwise scan code 1.';
      $('#network-note').textContent=setupBoot?'Setup closes after 10 minutes of inactivity.':
        !online?'If your router changed, hold the kit button while resetting the XIAO to reopen setup.':
        state.mist?'Turn mist off before starting setup.':'The funnel will restart briefly. If it can’t join, it will keep its previous network.';
    }
  }
}
function applyPreview(command){
  const [device,arg]=command.split(' ');
  if(device==='mist'){
    cancelPreviewTimer();
    state.level=arg==='off'?0:Number(arg);
    state.mist=state.level>0;
  }else if(device==='light' && /^\d+$/.test(arg)){
    if(+arg)state.brightness=+arg;
    state.light=+arg>0;
  }else state[device]=arg==='on';
  target=null;
  render();
}
async function request(body,token=''){
  const headers={'X-Funnel-Client':'phone','Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(paired&&!body.action)live.connect();
  const socket=paired&&!body.action?live.send(body):null;
  const r=await (socket??fetch('/api/funnel/control',{
    method:'POST',headers,credentials:'same-origin',
    body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(4500)
  }));
  const data=await r.json();
  if(!r.ok && r.status!==409)throw Object.assign(Error(data.error||'Connection failed.'),{status:r.status});
  return data;
}
function schedule(delay){
  clearTimeout(polling);
  if(!document.hidden && paired)polling=setTimeout(()=>sync(),delay);
}
function nextReadDelay(){
  if(pending){
    // Check quickly during a drag, then back off for a slow board or wet check.
    if(!pending.change||!live.active())return live.active()?170:300;
    const age=Date.now()-pending.since;
    return age<220?60:age<600?120:300;
  }
  if(!online)return 2600;
  if(sampling())return 400;
  if(hasTimer()||state.notice==='water-low')return 850;
  return live.active()?2100:1500;
}
async function sync(command,change=null){
  if(!paired || requesting || document.hidden)return;
  const generation=epoch;
  requesting=true;
  clearTimeout(polling);
  if(command){
    pending={command,change,revision:state.revision,boot:state.boot,since:Date.now()};
    notice='';
    render();
  }
  try{
    const data=await request(command?{command,revision:state.revision,boot:state.boot}:{});
    if(epoch!==generation)return;
    if(data.error){
      if(pending?.change)controls[pending.change.device].cancel();
      pending=null;
      target=null;
      notice=data.error;
      if(data.state)state=data.state;
    } else if(!data.online){
      online=false;pending=null;target=null;notice='';
    } else {
      if(!online)notice='';
      if(setupBoot && data.state.boot===setupBoot){
        // A queued setup request can expire before delivery. Re-enable retry
        // only on fresh reports, after both command and report TTLs have elapsed.
        if(Date.now()-setupSince<15500){online=false;return}
        setupBoot='';
        $('#pairError').textContent='Setup did not start. Check the funnel and try again.';
      }
      if(setupBoot){
        setupBoot='';
        network.hidden=true;
        changeWiFi.hidden=false;
        $('#dialogTitle').textContent='Your funnel';
        $('#about').textContent='Your funnel is back online.';
      }
      online=true;
      state=data.state;
      const sent=pending?.change;
      if(sent && confirmsLevel(sent,state)){
        controls[sent.device].confirm(state.revision);
        if(target)target=target.value===sent.value?null:{...target,revision:state.revision};
      }else if(target && (target.boot!==state.boot||target.revision!==state.revision||
          target.power!==state.power||sampling())){
        target=null;
      }
      if(pending && (state.boot!==pending.boot||state.revision!==pending.revision)){
        if(pending.command.startsWith('cycle ')&&!hasTimer()&&!faults[state.notice])notice='Timer did not start. Check the funnel.';
        if(['mist off','mist 0'].includes(pending.command)&&(state.mist||hasTimer()))notice='Mist did not stop. Tap Stop again or press the kit button.';
        pending=null;
      }
      if(pending && Date.now()-pending.since>7200){
        if(pending.change)controls[pending.change.device].cancel();
        pending=null;target=null;notice='No confirmation. Check the funnel before trying again.';
      }
    }
  }catch(error){
    if(epoch!==generation)return;
    if(error.status===401){clearSession();notice='Pairing expired. Scan code 2 to reconnect.';render();return}
    online=false;pending=null;target=null;notice='Connection interrupted. Reconnecting…';
  }finally{
    if(epoch===generation){
      requesting=false;
      render();
      schedule(nextReadDelay());
      if(online&&!pending)sendEdit();
      if(online&&!pending&&target!==null)flushLevel();
    }
  }
}
let waitingAction=null;
function command(text){
  if(!available()||pending||(sampling()&&text!=='mist off'))return;
  if(simulated())return applyPreview(text);
  if(requesting){
    // Finish the current status read before sending an absolute change.
    const generation=epoch, revision=state.revision, boot=state.boot;
    clearInterval(waitingAction);
    waitingAction=setInterval(()=>{
      if(requesting && epoch===generation)return;
      clearInterval(waitingAction);
      if(epoch===generation&&online&&!pending){
        if(boot===state.boot&&(revision===state.revision||text==='mist off'))sync(text);
        else {notice='The funnel changed. Check the setting and try again.';render()}
      }
    },50);
  } else sync(text);
}
function flushLevel(){
  if(!target||!available()||pending||requesting||document.hidden)return;
  const {device,value}=target;
  if(levelOf(state,device)===value){target=null;return}
  const text=device+' '+value;
  if(simulated())applyPreview(text);
  else sync(text,target);
}
function toggleMist(){toggle('mist')}
mist.onclick=toggleMist;
light.onclick=()=>toggle('light');
for(const [device,el] of [['mist',mist],['light',light]]){
  el.onkeydown=e=>{
    const s=setting(device);
    if(!s.enabled||!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    commit(device,Math.max(0,Math.min(100,s.level+(e.key==='ArrowUp'?5:-5))));
  };
}

function showConnection(){
  if(simulated()&&!hosted){
    $('#dialogTitle').textContent='Preview mode';
    $('#about').textContent='Drag the opening, mist or lights up and down. Tap a band for a preset, the top to zoom or the base to switch mist. Toss the barrier into the plume. The timer only runs in this preview.';
    $('#steps').hidden=true;$('#help').hidden=true;$('#try-demo').hidden=true;
    dialog.showModal();return;
  }
  waterPanel.hidden=true;waterMenu.hidden=!paired;wetConfirm.checked=false;
  $('#forget-check').hidden=true;
  $('#help').hidden=paired;
  $('#help').open=false;
  network.hidden=!setupBoot;
  changeWiFi.hidden=!paired||Boolean(setupBoot);
  copyPin.hidden=!setupPin;
  copyPin.textContent='Copy setup password';
  $('#dialogTitle').textContent=paired?'Your funnel':'Set up your funnel';
  $('#about').textContent=paired?connectionNote():'';
  $('#steps').hidden=paired;
  $('#reading').textContent='';
  $('#pairError').textContent='';
  $('#disconnect').hidden=!paired;
  $('#try-demo').hidden=!locked();
  dialog.showModal();
  dialog.scrollTop=0;
  render();
}
link.onclick=showConnection;
$('#guide').onclick=showConnection;
let fromWick=false;
function openWater(direct=false){
  if(!paired)return;
  fromWick=direct;
  $('#wet-back').textContent=direct?'Close':'Back';
  calAttempt=null;
  waterPanel.hidden=false;
  wetConfirm.checked=false;
  render();
  dialog.scrollTop=0;
  $('#dialogTitle').focus();
}
waterMenu.onclick=()=>openWater();
wick.onclick=()=>{
  if(!paired||setupBoot)return;
  showConnection();
  openWater(true);
};
wetConfirm.onchange=renderCalibration;
wetAction.onclick=()=>{
  if(!paired||!online||pending||waterPanel.hidden||wetAction.disabled)return;
  if(sampling()){command('mist off');return}
  if(calDone){dialog.close();return}
  if(!wetConfirm.checked||state.mist||!Number.isInteger(state.wetMa))return;
  wetConfirm.checked=false;
  calAttempt={boot:state.boot,revision:state.revision};
  target=null;
  command('calibrate wet');
  renderCalibration();
};
$('#wet-back').onclick=()=>{
  cancelDrag();
  if(fromWick){dialog.close();return}
  waterPanel.hidden=true;wetConfirm.checked=false;$('#dialogTitle').textContent='Your funnel';
  render();waterMenu.focus();
};
changeWiFi.onclick=()=>{
  network.hidden=false;changeWiFi.hidden=true;
  render();
  $('#dialogTitle').focus();
};
copyPin.onclick=async()=>{
  if(!setupPin)return;
  try{await navigator.clipboard.writeText(setupPin);copyPin.textContent='Setup password copied'}
  catch{copyPin.textContent='Use the first QR code on your pairing card'}
};
beginWiFi.onclick=async()=>{
  if(!online||state.mist||pending||requesting||!paired||setupBoot)return;
  clearTimeout(polling);
  const current=epoch;
  requesting=true;beginWiFi.disabled=true;
  $('#pairError').textContent='';
  try{
    const result=await request({boot:state.boot,revision:state.revision,command:'wifi setup'});
    if(current!==epoch)return;
    if(!result.pending)throw Error(result.error||'The funnel is offline.');
    setupBoot=state.boot;setupSince=Date.now();online=false;target=null;
  }catch(error){if(current===epoch)$('#pairError').textContent=error.message}
  finally{if(current===epoch){requesting=false;render();schedule(1200)}}
};
$('.close').onclick=()=>dialog.close();
function clearSession(){
  live.close();cancelPreviewTimer();
  cancelEdit();feedback=null;
  waterPanel.hidden=waterMenu.hidden=true;calAttempt=null;wetConfirm.checked=false;
  setupPin='';setupBoot='';
  epoch++;clearTimeout(polling);clearInterval(waitingAction);
  paired=false;pending=null;online=false;requesting=false;target=null;notice='';
  demo=!hosted;state={...preview};dialog.close();render();
}
function previewMode(){
  if(paired)return;
  epoch++;demo=true;state={...preview};notice='';dialog.close();render();
}
$('#try-demo').onclick=$('#demo-now').onclick=previewMode;
$('#disconnect').onclick=()=>{
  $('#forget-check').hidden=false;
  $('#disconnect').hidden=changeWiFi.hidden=true;
  $('#dialogTitle').textContent='Forget this phone?';
  $('#about').textContent='';
  $('#keep-phone').focus();
};
$('#keep-phone').onclick=()=>{
  $('#forget-check').hidden=true;
  $('#disconnect').hidden=changeWiFi.hidden=false;
  $('#dialogTitle').textContent='Your funnel';
  $('#about').textContent=connectionNote();
  $('#disconnect').focus();
};
$('#confirm-forget').onclick=async()=>{
  $('#confirm-forget').disabled=$('#keep-phone').disabled=true;
  try{await request({action:'forget'});clearSession()}
  catch{$('#pairError').textContent='Could not forget this phone. Check your connection and retry.'}
  finally{$('#confirm-forget').disabled=$('#keep-phone').disabled=false}
};
async function restore(){
  const attempt=++epoch;
  const fragment=new URLSearchParams(location.hash.slice(1));
  let token=fragment.get('connect');
  if(token!==null)history.replaceState(null,'',location.pathname+location.search);
  try{
    if(token!==null){
      if(!/^[0-9a-f]{32,64}$/i.test(token))throw Error('Scan code 2 again.');
      await request({action:'pair'},token);
      token='';
      if(/^[0-9a-f]{20}$/.test(fragment.get('setup')))setupPin=fragment.get('setup');
    }
    const data=await request({action:'resume'});
    if(attempt!==epoch)return;
    if(data.paired===false){
      if(token!==null)throw Error('Allow cookies in this browser and scan code 2 again.');
      return;
    }
    paired=true;demo=false;online=data.online;wakeUntil=online?0:Date.now()+17500;
    lastMist=preview.level;
    state=data.state??{mist:false,level:0,light:false,brightness:38};
    dialog.close();render();schedule(700);
  }catch(error){
    if(attempt===epoch){notice=token!==null?'Pairing failed. Rejoin your normal Wi-Fi and scan code 2 again.':'Check your internet connection and reload.';render()}
  }
}
document.addEventListener('visibilitychange',()=>{
  if(!paired)return;
  if(document.hidden){clearTimeout(polling);clearInterval(waitingAction);target=null}
  else {online=false;wakeUntil=Date.now()+17500;render();schedule(0)}
});

render();
if(hosted)restore();
function fallback(){
  flow.cancel();lamp.cancel();
  plume.hidden=false;
  scene=null;
  $('canvas').hidden=true;
  $('.fallback').hidden=false;
  $('.scene').classList.add('flat');
  for(const part of document.querySelectorAll('.part'))part.hidden=part!==model&&part!==bands;
  for(const part of [plume,bands])part.removeAttribute('style');
  $('#reset-view').hidden=true;
  model.removeAttribute('style');
  model.onclick=toggleMist;
  render();
}
$('canvas').addEventListener('webglcontextlost',fallback);
import('./scene.js').then(async ({mountScene})=>{
  scene=await mountScene($('canvas'),toggleMist,render);
  render();
  if(simulated() && location.hash==='#flow')$('#vent').click();
}).catch(fallback);
