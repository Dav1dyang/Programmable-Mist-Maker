const $=s=>document.querySelector(s);
const options={duration:[2,5,10,15,30,60],interval:[5,10,15,30,60,120,300,600,900,1800],session:[60,300,900,1800,3600,7200]};
// A timer started by another client may use values between the presets.
export function timerChoices(id,selected){
  const presets=options[id];
  const values=selected&&!presets.includes(selected)?[...presets,selected].sort((a,b)=>a-b):presets;
  return values.map(n=>{
    const text=n<60?n+' sec':n%60?Math.floor(n/60)+'m '+n%60+'s':
      n%3600?n/60+' min':n/3600+' hr';
    return [text,n];
  });
}
const time=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
export function countdown(cycle,running){
  const [,,,,next,left]=cycle;
  const event=next>=left?'Timer ends':running?'Mist pauses':'Next burst';
  return event+' in '+time(next);
}
export function sample(plan,age){
  const [on,gap,total,level]=plan;
  if(age>=total)return [0,0,0,0,0,0];
  const phase=age%gap;
  return [on,gap,total,level,Math.min(total-age,(phase<on?on:gap)-phase),total-age];
}
export function initTimer(read,start,stop){
  const modal=$('#timer-dialog'), button=$('#timer'), end=$('#timer-stop'), go=$('#timer-start');
  const duration=$('#duration'),interval=$('#interval'),session=$('#session');
  const summary=$('#schedule-summary');
  const fields=[duration,interval,session],defaults=[5,300,1800];
  for(const field of fields)field.onchange=()=>describe(true);
  function describe(reset=false){
    const {active,enabled,level,demo,reason,cycle}=read();
    const choose=(select,min)=>{
      for(const opt of select.options)opt.disabled=Number(opt.value)<=min;
      if(Number(select.value)<=min)select.value=[...select.options].find(o=>!o.disabled).value;
    };
    choose(interval,+duration.value);choose(session,+interval.value);
    const duty=+duration.value/+interval.value;
    $('.burst-line').style.setProperty('--burst',100*duty+'%');
    $('#timing-description').textContent=demo?'Preview repeating bursts on the model.':'Repeats on the funnel even if your phone disconnects.';
    if(reset)$('#timer-check').checked=false;
    $('#timer-ready').hidden=demo;
    const first=cycle?.[3]||level;
    const msg=reason||(active?'Timer running. Restart to use new settings.':'First burst starts now at '+first+'%.');
    if(summary.textContent!==msg)summary.textContent=msg;
    go.textContent=active?'Restart timer':'Start timer';
    go.disabled=!enabled||(!demo&&!$('#timer-check').checked);
    end.hidden=!active;end.disabled=!read().canStop;
  }
  $('#timer-check').onchange=()=>describe();
  button.onclick=()=>{
    const {active,cycle}=read();
    fields.forEach((field,i)=>{
      const last=Number(field.value);
      const selected=active?cycle[i]:options[field.id].includes(last)?last:defaults[i];
      field.replaceChildren(...timerChoices(field.id,selected).map(([text,n])=>new Option(text,n)));
      field.value=selected;
    });
    describe(true);modal.showModal();modal.scrollTop=0;
  };
  $('#timer-close').onclick=()=>modal.close();
  end.onclick=()=>{if(read().canStop){modal.close();stop()}};
  go.onclick=()=>{
    const r=read();
    if(!r.enabled||go.disabled)return;
    modal.close();start([+duration.value,+interval.value,+session.value,r.cycle?.[3]||r.level]);
  };
  return ()=>{
    const {supported,active,cycle,online,running}=read();
    button.hidden=!supported;
    button.disabled=!online;
    button.dataset.active=String(active);
    $('#timer-value').textContent=!online?'—':active?time(cycle[4]):'Off';
    button.setAttribute('aria-label',!online?'Mist timer unavailable':active?'Mist timer, '+countdown(cycle,running):'Set a mist timer');
    if(modal.open)describe();
  };
}
export function initTheme(){
  const preference=matchMedia('(prefers-color-scheme: dark)');
  const trigger=$('#theme');
  let saved;
  try{saved=localStorage.getItem('funnel-theme')}catch{}
  function paint(){
    const dark=saved?saved==='dark':preference.matches;
    document.documentElement.dataset.theme=dark?'dark':'light';
    trigger.setAttribute('aria-pressed',String(dark));
    trigger.title=dark?'Use light mode':'Use dark mode';
    $('meta[name=theme-color]').content=dark?'#092536':'#a8e5f2';
  }
  trigger.onclick=()=>{
    saved=document.documentElement.dataset.theme==='dark'?'light':'dark';
    try{localStorage.setItem('funnel-theme',saved)}catch{}
    paint();
  };
  preference.addEventListener('change',paint);paint();
}
