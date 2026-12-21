// Both hit areas use the plume's height and the same fixed drag origin.
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export function pullLevel(start,dy,travel){
  return clamp(Math.round(start-dy*100/travel),0,100);
}
export function dragAxis(dx,dy){
  if(Math.hypot(dx,dy)<6)return '';
  return Math.abs(dx)>Math.abs(dy)?'move':'adjust';
}
export function levelOf(state,device){
  return device==='mist'?state.level:state.light?state.brightness:0;
}
// Only our exact next report can advance a live drag. A stop, fault, power
// change, reboot or another controller's change invalidates queued movement.
export function confirmsLevel(sent,state){
  return sent.boot===state.boot && ((sent.revision+1)>>>0)===state.revision &&
    sent.power===state.power && levelOf(state,sent.device)===sent.value &&
    (sent.device!=='mist' || (!state.cycle?.[0] &&
      (sent.value===0?state.notice==='ready':['running','water-low'].includes(state.notice))));
}
export function bindFlow(el,{read,draw,commit,restore,discard,light=false,opening}){
  let drag=null;
  const valid=s=>s.enabled && drag && s.boot===drag.boot && s.revision===drag.revision && s.power===drag.power;
  function clear(cancelled=false){
    const d=drag;
    drag=null;
    el.classList.remove('pulling');
    if(d?.surface.hasPointerCapture(d.id))d.surface.releasePointerCapture(d.id);
    if(cancelled && d?.moved)discard();
  }
  function cancel(){
    if(!drag)return;
    clear(true);
    restore();
  }
  function down(e){
    if(drag||!e.isPrimary||e.button!==0)return;
    const surface=e.currentTarget;
    const s=read();
    surface.dataset.axis=s.enabled?'':'move';
    if(!s.enabled)return;
    const bounds=el.getBoundingClientRect();
    const travel=clamp(bounds.height*.94,110,260);
    drag={...s,surface,top:bounds.top,height:bounds.height,id:e.pointerId,
      x:e.clientX,y:e.clientY,travel,value:s.level,moved:false};
    surface.setPointerCapture(e.pointerId);
    if(surface===el)el.classList.add('pulling');
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(!valid(read()))return cancel();
    const {surface}=drag;
    const dy=e.clientY-drag.y;
    if(light||surface===opening){
      // The model's move handler reads this same axis until pointerup.
      if(!surface.dataset.axis){
        const axis=dragAxis(e.clientX-drag.x,dy);
        if(!axis)return;
        surface.dataset.axis=axis==='move'?'move':light?'light':'mist';
      }
      if(surface.dataset.axis==='move')return;
    }else if(!drag.moved&&Math.abs(dy)<6)return;
    if(!drag.moved)el.classList.add('pulling');
    drag.moved=true;
    const value=pullLevel(drag.level,dy,drag.travel);
    if(value===drag.value)return;
    drag.value=value;
    if(light)el.style.setProperty('--glint',(100-value)+'%');
    draw(value);
  }
  function up(e){
    if(!drag||e.pointerId!==drag.id)return;
    if(!valid(read()))return cancel();
    const {level,value,moved}=drag;
    const tap=light&&!moved&&!el.dataset.axis && el.parentNode.dataset.view!=='top';
    const selected=tap?25*(4-clamp(Math.floor(4*(drag.y-drag.top)/drag.height),0,3)):value;
    clear();
    if((moved||tap)&&selected!==level)commit(selected);
    else restore();
  }
  for(const surface of opening?[el,opening]:[el]){
    surface.addEventListener('pointerdown',down);
    surface.addEventListener('pointermove',move);
    surface.addEventListener('pointerup',up);
    for(const type of ['pointercancel','lostpointercapture'])surface.addEventListener(type,e=>{
      if(e.pointerId===drag?.id)cancel();
    });
  }
  el.addEventListener('keydown',e=>{
    const s=read();
    if(!s.enabled||drag)return;
    const value={ArrowUp:s.level+1,ArrowRight:s.level+1,ArrowDown:s.level-1,
      ArrowLeft:s.level-1,PageUp:s.level+10,PageDown:s.level-10,Home:0,End:100}[e.key];
    if(!Number.isFinite(value))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(value!==s.level)commit(clamp(value,0,100));
  });
  window.addEventListener('blur',cancel);
  window.addEventListener('resize',cancel);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){cancel();e.preventDefault();e.stopPropagation()}},true);
  return {
    // Acknowledgements advance the version, never the pointer's starting level.
    confirm(revision){if(drag)drag.revision=revision},
    current(){
      const s=read();
      if(drag&&!valid(s))clear(true);
      el.setAttribute('aria-disabled',String(!s.enabled));
      el.tabIndex=s.enabled?0:-1;
      return drag?.moved?drag.value:null;
    },cancel
  };
}
