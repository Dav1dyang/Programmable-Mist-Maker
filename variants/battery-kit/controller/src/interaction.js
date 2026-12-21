import {stepBody,constrain,initBody} from './barrier.js';
import {Vector3,MathUtils} from 'three';

const {clamp,lerp}=MathUtils;
// Offsets in metres along the floor, as seen from the camera.
const right=new Vector3(.75,0,-.153).normalize();
const forward=new Vector3(-right.z,0,right.x);
const homePitch=Math.atan(.153/Math.hypot(.75,.153));
const origin=()=>({x:0,z:0,angle:0});

export function attachControls(canvas,camera,tower,street,funnel,reduce,schedule,toggleMist,onChange){
  const stage=canvas.parentElement;
  const plume=stage.querySelector('#plume');
  let gripHeight=0;
  function setGrip(value){
    const y=gripHeight*(.73-.55*value);
    plume.style.setProperty('--grip-y',Math.max(25,Math.min(gripHeight-24,y))+'px');
  }
  const top=stage.querySelector('#vent'), bands=stage.querySelector('#bands');
  const base=stage.querySelector('#model'), rail=stage.querySelector('#barrier');
  const reset=document.getElementById('reset-view');
  const pole=origin(), fence=initBody();
  const movingRail=street.children[0];
  let airborne=false,lastFrame=0;
  const limits=()=>({min:-fullWidth*cx+.054-.084,max:fullWidth*(1-cx)-.054-.084,top:.234});
  let w=0,h=0,fullHeight,fullWidth,cx,scale,pitch;
  let view='home',close=0,wide=0,transition=null,gesture=null,dirty=true;
  const aim=new Vector3(), point=new Vector3();

  function resize(width,height){
    w=width;h=height;
    fullHeight=Math.max(.306,.267*h/w);
    fullWidth=fullHeight*w/h;
    cx=clamp(.5-.034/fullWidth,.32,.40);
    // Preserve the arrangement when the screen rotates, within the new frame.
    bound(pole);
    bound(fence);
    dirty=true;
  }
  function bound(pose){
    const margin=pose===pole ? .043 : .055;
    const center=pose===pole?0:.084;
    pose.x=clamp(pose.x,-fullWidth*cx+margin-center,fullWidth*(1-cx)-margin-center);
    pose.z=clamp(pose.z,-.16,.034);
  }
  function move(pose,start,dx,dy,e){
    if(pose===fence){
      if(transition)transition.keepPositions=true;
      const ms=e?.timeStamp??performance.now();
      const dt=clamp((ms-(gesture?.ms||ms))/1000,.013,.075);
      const ox=fence.x,oy=fence.y;
      fence.x=start.x+dx/scale;
      fence.y=start.y-dy/(scale*Math.cos(pitch));
      constrain(fence,pole,limits(),false);
      fence.vx=lerp(fence.vx,clamp((fence.x-ox)/dt,-.84,.84),.53);
      fence.vy=lerp(fence.vy,clamp((fence.y-oy)/dt,-.85,.85),.6);
      fence.tilt=reduce.matches?0:-fence.vx*.13;
      if(gesture)gesture.ms=ms;
      else airborne=true;
      if(!e||reduce.matches)fence.vx=fence.vy=0;
      dirty=true;
      if(reset.hidden){reset.hidden=false;onChange()}
      schedule();
      return;
    }
    if(transition)transition.keepPositions=true;
    // A close-up keeps the opening centered while the user spins the tower.
    if(pose===pole)pose.angle=start.angle+dx*.013;
    if(view!=='top'){
      pose.x=start.x+dx/scale;
      pose.z=start.z+dy/(scale*Math.sin(pitch));
      bound(pose);
      // Slide the barrier behind the base when their footprints would overlap.
      const gap=Math.abs(.084+fence.x-pole.x);
      if(gap<.084){
        const clearance=Math.sqrt(.084**2-gap**2);
        if(Math.abs(fence.z-pole.z)<clearance){
          if(pose===fence)fence.z=pole.z-clearance;
          else pole.z=fence.z+clearance<=.034?fence.z+clearance:fence.z-clearance;
        }
      }
    }
    dirty=true;
    if(reset.hidden){reset.hidden=false;onChange()}
    schedule();
  }
  function frame(next){
    if(next===view && next!=='home')return;
    view=next;
    if(next==='home'){airborne=false;fence.spin=fence.vx=fence.vy=0}
    transition={time:performance.now(),close,wide,pole:{...pole},fence:{...fence}};
    reset.hidden=next==='home';
    stage.dataset.view=next;
    onChange();
    schedule();
  }
  function update(ms){
    const dt=(ms-lastFrame)/1000;
    lastFrame=ms;
    if(!w || (!dirty&&!transition&&!airborne))return false;
    if(airborne){
      if(reduce.matches){fence.y=fence.tilt=fence.spin=fence.vx=fence.vy=0;constrain(fence,pole,limits(),false);airborne=false}
      else airborne=stepBody(fence,pole,limits(),dt);
    }
    if(transition){
      const u=reduce.matches?1:clamp((ms-transition.time)/520,0,1);
      const ease=u*u*(3-2*u);
      close=lerp(transition.close,Number(view==='top'),ease);
      wide=lerp(transition.wide,Number(view==='lights'),ease);
      if(view==='home'&&!transition.keepPositions){
        fence.y=transition.fence.y*(1-ease);fence.tilt=transition.fence.tilt*(1-ease);
        for(const key of ['x','z','angle']){
          pole[key]=transition.pole[key]*(1-ease);
          if(key!=='angle')fence[key]=transition.fence[key]*(1-ease);
        }
      }
      if(u===1)transition=null;
    }
    dirty=false;
    tower.position.copy(right).multiplyScalar(pole.x).addScaledVector(forward,pole.z);
    street.position.copy(right).multiplyScalar(fence.x).addScaledVector(forward,fence.z);
    movingRail.rotation.z=fence.tilt;
    movingRail.position.y=fence.y-.073*Math.sin(fence.tilt);
    for(let i=1;i<street.children.length;i++)street.children[i].visible=fence.y<.012;
    funnel.rotation.y=pole.angle;
    // Tilt down over the outlet, leaving the first ring in reach. The wider,
    // more frontal view shows all four bands with the base and barrier.
    const height=lerp(fullHeight,.134,close)+wide*fullHeight*.105;
    const width=height*w/h;
    const horizon=.60-.016*close-.055*wide;
    scale=h/height;
    pitch=lerp(homePitch,.53,close)-wide*.079;
    aim.set(0,lerp(.112,.218,close),0)
      .addScaledVector(right,(.5-cx)*fullWidth*(1-close-.20*wide))
      .addScaledVector(tower.position,close);
    camera.position.copy(aim).addScaledVector(forward,.78*Math.cos(pitch));
    camera.position.y+=.78*Math.sin(pitch);
    camera.lookAt(aim);
    camera.left=-width/2; camera.right=width/2;
    camera.top=height*horizon; camera.bottom=camera.top-height;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    projectControls();
    return true;
  }

  // Project the physical band boundaries onto the screen. The same targets
  // work for touch, pointer and keyboard, even halfway through a camera move.
  function projectControls(){
    const proj=(parent,x,y,z)=>point.set(x,y,z).add(parent.position).project(camera);
    const x=(proj(tower,0,0,0).x+1)*w/2;
    const y=level=>(1-proj(tower,0,level,0).y)*h/2;
    const front=.016*scale*Math.sin(pitch);
    const bandTop=y(.184)+front,bandBottom=y(.044)+front;
    const depth=pole.z>=fence.z?2:1;
    place(top,x,y(.224)-front-7,bandTop,.037*scale,depth);
    // The mesh, hit area and grab point all follow the outlet when moved.
    point.set(-.0025,.224,0).applyAxisAngle(funnel.up,funnel.rotation.y).add(tower.position).project(camera);
    const ventX=(point.x+1)*w/2;
    const bottom=Math.max(44,Math.min(y(.224)-front-7,bandTop-44));
    const extent=clamp(.081*scale,72,Math.max(80,h*.66));
    gripHeight=Math.min(bottom,extent);
    const offset=clamp(.027*scale,41,Math.min(115,w*.32));
    // On short landscape screens the connection button occupies the upper right.
    const flip=ventX+offset+33>w || (w>=h && bottom-gripHeight<66 && ventX+offset>w-180 && ventX>offset+32);
    const center=ventX+(flip?-offset:offset);
    const left=Math.max(0,Math.min(ventX-offset*.85,center-34));
    const right=Math.min(w,Math.max(ventX+offset*.85,center+34));
    plume.hidden=y(.224)<12;
    Object.assign(plume.style,{left:left+'px',width:(right-left)+'px',top:(bottom-gripHeight)+'px',height:gripHeight+'px'});
    plume.style.setProperty('--core-x',(ventX-left)+'px');
    place(bands,x,bandTop,bandBottom,.037*scale,depth);
    place(base,x,bandBottom,y(0)+.037*scale*Math.sin(pitch)+5,.078*scale,depth);
    const railX=(proj(street,.087,0,.006).x+1)*w/2;
    const railY=(1-proj(street,.087,fence.y,.006).y)*h/2;
    const railTop=railY-.056*scale-5;
    place(rail,railX,railTop,railY+.007*scale+5,.098*scale+8,fence.y>.01?4:3-depth);
    if(fence.y<.01 && depth===1 && Math.abs(railX-x)<.09*scale+8){
      // When the fence crosses in front, leave the opening below the rail
      // free for the base. Project both ends because the rail is angled.
      const edge=x=>(1-proj(street,x,.041,.006).y)*h/2-Math.max(0,railTop)+2;
      rail.style.clipPath='polygon(0 0,100% 0,100% 100%,83% 100%,83% '+edge(.124)+
        'px,17% '+edge(.05)+'px,17% 100%,0 100%)';
    }
  }
  function place(el,x,start,end,width,layer){
    el.hidden=end<=0||start>=h;
    if(el.hidden)return;
    // Expand small targets away from the rings so a tap on the lowest light
    // can never land on the mist switch. Clip hidden parts of the close-up.
    if(el===top)start=Math.min(start,end-44);
    if(el===base)end=Math.max(end,start+44);
    start=Math.max(0,start);
    end=Math.min(h,end);
    el.style.cssText='left:'+x+'px;top:'+start+'px;width:'+Math.max(width,44)+
      'px;height:'+(end-start)+'px;z-index:'+layer;
  }

  function bind(el,pose,tap){
    let dragged=false;
    el.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0 || gesture)return;
      dragged=false;
      if(pose===fence){airborne=false;fence.vx=fence.vy=fence.spin=0}
      el.setPointerCapture(e.pointerId);
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,start:{...pose}};
    };
    el.onpointermove=e=>{
      if(gesture?.id!==e.pointerId)return;
      const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
      if(!dragged && Math.hypot(dx,dy)<6)return;
      dragged=true;
      if((el===bands||el===top)&&el.dataset.axis!=='move')return;
      stage.classList.add('moving');
      move(pose,gesture.start,dx,dy,e);
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
      if(gesture?.id!==e.pointerId)return;
      if(pose===fence){
        if(e.type!=='pointerup'||e.timeStamp-gesture.ms>95)fence.vx=fence.vy=0;
        airborne=true;schedule();
      }
      gesture=null;
      stage.classList.remove('moving');
    };
    el.onclick=e=>{if(!dragged||e.detail===0)tap?.()};
    el.onkeydown=e=>{
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!delta)return;
      e.preventDefault();
      move(pose,{...pose},delta[0]*10,delta[1]*10);
    };
  }
  bind(top,pole,()=>frame('top'));
  bind(bands,pole,()=>{if(view==='top')frame('lights')});
  bind(base,pole,toggleMist);
  bind(rail,fence);
  reset.onclick=()=>frame('home');
  stage.dataset.view='home';
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!reset.hidden&&!document.querySelector('dialog[open]'))frame('home');
  });
  return {resize,update,setGrip,moving:()=>Boolean(gesture),animating:()=>Boolean(transition||airborne),
    deflect:()=>{
      const dx=.084+fence.x-pole.x;
      const near=clamp((.065-Math.abs(dx))/.039,0,1)*clamp((fence.y-.168)/.033,0,1);
      return near*(dx>0?-1:1);
    },
    hint:()=>view==='top'?'Drag mist · Tap the light to zoom out':view==='lights'?'Tap a band or drag to dim':
      reset.hidden?'Drag mist or lights · Tap top to zoom':'Toss the barrier into the mist'};
}
