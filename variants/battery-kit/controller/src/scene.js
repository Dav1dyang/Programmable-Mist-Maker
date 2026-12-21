import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { attachControls } from './interaction.js';
import {field,strands,edgeFade} from './flow-field.js';

const surfaceVertex = `
varying vec3 n, p;
void main(){
  n = normalize(normalMatrix * normal);
  p = position * 1000.;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;
// Studio lighting in display space. The CAD geometry supplies the actual edge
// normals. The light bands get an extra transmission term near their centers.
const surfaceFragment = `
varying vec3 n, p;
uniform float lamp;
uniform int part;
void main(){
  vec3 N=normalize(n);
  float side=N.x;
  float up=max(0.,N.y);
  float key=max(0.,dot(N,normalize(vec3(-.57,.72,.68))));
  float rim=pow(1.-max(0.,N.z),3.);
  float soft=pow(max(0.,dot(N,normalize(vec3(.52,.2,.84)))),12.);
  float narrow=pow(max(0.,dot(N,normalize(vec3(-.62,.16,.75)))),55.);
  float seam = 1.-.14*exp(-abs(p.y-219.)*3.);
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.54)-.5;
  vec3 color;
  if (part==1) {
    float mid=1.-pow(min(1.,abs(mod(p.y-44.,40.)-10.)/10.),3.);
    vec3 milk=vec3(.78,.795,.79)*(.74+.30*key+.12*soft+.1*rim);
    float power=pow(lamp,.82);
    vec3 glow=mix(vec3(1.,.67,.29),vec3(1.12,1.02,.79),
            (.49+.51*mid)*(.5+.5*max(0.,N.z))+.08*soft);
    color=mix(milk,glow,clamp(1.04*power,0.,1.)) + lamp*vec3(.08,.062,.07);
  } else if (part>=2) {
    float stripe=mod((p.x-.72*p.y+8.)/24.,1.);
    float paint=part==3 && p.y>52.3 && p.y<64.1 && p.x>43. && p.x<137. ?
                smoothstep(.0,.04,stripe)*(1.-smoothstep(.48,.52,stripe)) : 0.;
    color=mix(vec3(.986,.99,1.),vec3(1.,.38,.075),paint)
             *(.53+.48*key+.13*up+.14*max(N.z,0.)+.08*rim);
    color*=.74+.26*smoothstep(0.,8.,p.y);
  } else {
    float radius=length(p.xz);
    color=vec3(.97,.339,.073)*(.64+.49*key+.12*up);
    color+=vec3(.15,.105,.075)*soft+vec3(.14,.1,.06)*narrow+vec3(.30,.21,.115)*rim;
    color+=vec3(.11,.13,.11)*pow(up,5.);
    color+=vec3(.16,.087,.04)*pow(max(0.,dot(N,normalize(vec3(.94,.1,.33)))),28.);
    float seamLight=exp(-abs(mod(p.y-44.+10.,20.)-10.)*.68);
    if(p.y>40. && p.y<188.) color+=lamp*vec3(.09,.125,.032)*seamLight;
    if(p.y<44.) color*=.67+.33*smoothstep(0.,8.,p.y);
    if(p.y<37.) color*=1.-.24*exp(-abs(37.-p.y)*.52);
    if(p.y>190. && p.y<219. && radius<15.8) color*=.24+.62*max(0.,N.z);
    if(p.y<37. && p.y>8. && radius<25.) color*=.75;
    if(p.y>219. && length(p.xz-vec2(-2.5,0.))<4. && p.y<223.97)color*=.45;
    if(p.y>5. && p.y<35.) color+=vec3(.054,.044,.024)*exp(-18.*pow(abs(N.x+.37),2.));
    color*=seam;
  }
  gl_FragColor=vec4(color+grain*.014,1.);
}`;

const planeVertex=`
varying vec2 st;
void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const steamFragment=field+edgeFade+`
varying vec2 st;
float hash(vec2 v) {
  vec3 p=fract(vec3(v.xyx)*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec2 q){
  vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float cloud(vec2 q){
  float f=0.,a=.52;
  for(int i=0;i<4;i++){f+=a*noise(q);q=mat2(1.7,1.1,-1.1,1.7)*q+11.3;a*=.48;}
  return f;
}
void main(){
  float y=clamp(st.y,.0001,.9999);
  // The same columns of vapor accelerate out of the nozzle, then
  // decelerate and widen. Advect density through two rolling eddies.
  float x=(st.x-.5)*.130-spine(y);
  float w=spread(y);
  vec2 q=vec2(x*86.,1.9*y+1.7*y*y-t*1.18);
  float a=cloud(q+vec2(.41*t,.14*t));
  float b=cloud(q*1.57+vec2(2.8*a,.22*t));
  float spreadY=smoothstep(.025,.85,y);
  float u=x/w-(a-.5)*1.6*spreadY;
  // Small, expanding rolls travel with the jet, softening as they mix.
  vec2 roll=vec2(x*55.,y*1.95+y*y*1.35-t*.98);
  float swirl=sin(roll.y*6.28+3.*a);
  float detail=cloud(2.5*q+vec2(b*2.8,a*3.)+vec2(swirl,cos(roll.x*3.+swirl))*.62*spreadY);
  u/=1.+.23*swirl*spreadY;
  float jet=exp(-u*u*1.88)*(1.-smoothstep(.07,.48,y));
  float column=exp(-pow(abs(u+(b-.5)*1.4),1.7)*.87);
  float wisps=exp(-u*u*.38)*smoothstep(.25,.68,detail+.35*(b-.5));
  float density=.66*jet+column*(.16+1.38*b)*(.42+.93*detail)+wisps*(.15+.5*y);
  float envelope=(1.-smoothstep(.2,1.,y))*smoothstep(.0,.016,y);
  envelope*=smoothstep(y-.03,y+.14,front)*(1.-smoothstep(y-.16,y+.01,tail));
  float alpha=1.-exp(-density*envelope*strength*1.45);
  alpha*=mistEdge()*smoothstep(.005,.17,min(st.x,1.-st.x));
  gl_FragColor=vec4(mix(vec3(.83,.946,1.),vec3(1.),clamp(.34+jet+.56*b,0.,1.)),min(.95,alpha));
}`;

function panel(width,height,fragmentShader,uniforms,additive=false) {
  const material=new T.ShaderMaterial({vertexShader:planeVertex,fragmentShader,uniforms,
    transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending});
  return new T.Mesh(new T.PlaneGeometry(width,height),material);
}
export async function mountScene(canvas,toggleMist,onChange) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  const fullRatio=Math.min(devicePixelRatio,2);
  renderer.setPixelRatio(fullRatio);
  const world=new T.Scene();
  const camera=new T.OrthographicCamera(-.18,.18,.18,-.18,.01,2);
  const {scene}=await new GLTFLoader().loadAsync('/funnel.glb');
  const funnel=new T.Group(), barrier=new T.Group();
  const tower=new T.Group(), street=new T.Group();
  tower.add(funnel);
  street.add(barrier);
  world.add(tower,street);
  const lamp={value:0}, strength={value:0}, t={value:0};
  for(const [part,name] of ['shell','rings','feet','rail'].entries()){
    const mesh=scene.getObjectByName(name);
    mesh.material=new T.ShaderMaterial({vertexShader:surfaceVertex,fragmentShader:surfaceFragment,
      uniforms:{lamp,part:{value:part}}});
    (part<2?funnel:barrier).add(mesh);
  }
  barrier.scale.setScalar(.795);
  barrier.position.set(.015,0,-.003);
  // Elliptical contact shadows meet the base and each foot, all in model space.
  function shadow(parent,x,z,w,h,opacity) {
    const sheet=panel(w,h,`varying vec2 st;uniform float a;void main(){
      float r=length(st-.5)*2.;gl_FragColor=vec4(.024,.042,.061,a*exp(-r*r*4.)*(1.-smoothstep(.78,1.,r)));}`,
      {a:{value:opacity}});
    sheet.rotation.x=-Math.PI/2;
    sheet.position.set(x,-.0001,z);
    parent.add(sheet);
  }
  shadow(tower,-.008,0,.24,.215,.35);
  shadow(tower,0,0,.16,.168,.8);
  shadow(street,.083,.008,.196,.12,.32);
  for(const x of [.0478,.1257]) for(const z of [-.011,.022])shadow(street,x,z,.036,.05,.75);
  const halos=[];
  for (const y of [.054,.094,.134,.174]) {
    const halo=panel(.093,.077,`varying vec2 st;uniform float lamp;
      void main(){vec2 uv=(st-.5)*2.;float a=exp(-dot(uv,uv)*5.)*lamp*.42;
      gl_FragColor=vec4(1.,.56,.15,a);}`,{lamp},true);
    halo.position.y=y;
    halos.push(halo);
    tower.add(halo);
  }
  const rise={value:.05},wind={value:0},front={value:1.2},tail={value:-.2};
  const viewport={value:new T.Vector2()};
  const vapor={strength,t,wind,front,tail,viewport};
  const steam=panel(.130,1,steamFragment,vapor);
  const flow=strands({...vapor,rise});
  tower.add(steam,flow);
  const vent=new T.Vector3(-.0025,.224,0);
  steam.geometry.translate(0,.5,0);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let desiredLamp=0,desiredMist=0,frame=0,last=0,fastUntil=0,selection=0;
  let samples=0,seconds=0,restoreDetail;
  // Spend less time on subpixels when the device can't sustain 60 draws/s.
  // This changes the WebGL buffer only. CSS, pointer precision and the model
  // coordinates are unaffected. Restore full resolution after interaction.
  function budget(ms,dt){
    if(ms>fastUntil||reduce.matches||dt>.055||dt<=0){samples=seconds=0;return}
    seconds+=dt;
    if(++samples<10)return;
    if(seconds>.185 && renderer.getPixelRatio()>1.25){
      renderer.setPixelRatio(Math.max(1.25,renderer.getPixelRatio()*.78));
      if(!restoreDetail)restoreDetail=setTimeout(restore,1200);
    }
    samples=seconds=0;
  }
  function restore(){
    if(performance.now()<fastUntil+450){
      restoreDetail=setTimeout(restore,800);
      return;
    }
    restoreDetail=0;
    renderer.setPixelRatio(fullRatio);
    schedule();
  }
  const controls=attachControls(canvas,camera,tower,street,funnel,reduce,schedule,toggleMist,onChange);
  function render(ms){
    frame=0;
    if(document.hidden||canvas.hidden)return;
    const dt=Math.min(.09,Math.max(0,(ms-last)/1000));
    if(ms>fastUntil && dt<.029 && !controls.moving() && !controls.animating() && !reduce.matches){schedule();return}
    last=ms;
    budget(ms,dt);
    const approach=(a,b)=>reduce.matches||Math.abs(a-b)<.002?b:a+(b-a)*(1-Math.exp(-dt*14));
    lamp.value=approach(lamp.value,desiredLamp);
    // Propagate the leading edge and let the last puff drift clear of the rim.
    if(desiredMist){
      front.value=reduce.matches?1.2:Math.min(1.2,front.value+dt*(1.45+.65*selection));
      tail.value=-.2;
      strength.value=approach(strength.value,desiredMist);
    }else{
      tail.value=reduce.matches?1:Math.min(1,tail.value+dt*1.65);
      front.value=Math.min(1.2,front.value+dt*1.8);
      strength.value=tail.value===1?0:strength.value*Math.exp(-dt*2.3);
    }
    const moving=controls.update(ms);
    if(moving){
      for(const halo of halos)halo.quaternion.copy(camera.quaternion);
      steam.quaternion.copy(camera.quaternion);
      steam.position.copy(vent).applyAxisAngle(funnel.up,funnel.rotation.y);
      flow.position.copy(steam.position);
      flow.quaternion.copy(camera.quaternion);
      controls.setGrip(selection);
    }
    wind.value=approach(wind.value,controls.deflect());
    flow.visible=steam.visible=strength.value>0;
    if(selection)rise.value=steam.scale.y=.029+.051*selection;
    t.value=reduce.matches?1.8:t.value+dt*(.72+.66*selection);
    // gl_FragCoord uses drawing-buffer pixels, including dynamic resolution.
    if(steam.visible)renderer.getDrawingBufferSize(viewport.value);
    renderer.render(world,camera);
    if(!reduce.matches && (steam.visible||controls.animating()||lamp.value!==desiredLamp||strength.value!==desiredMist))schedule();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(render)}
  function resize() {
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w || !h)return;
    renderer.setSize(w,h,false);
    controls.resize(w,h);
    schedule();
  }
  new ResizeObserver(resize).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  reduce.addEventListener('change',schedule);
  resize();
  return {
    set(mist,level,immediate=false){
      // Keep a low setting visible in the preview. This is not a flow meter.
      const was=selection;
      selection=mist/100;
      desiredMist=mist ? .38+.62*Math.sqrt(selection) : 0;
      if(was!==selection)controls.setGrip(selection);
      if(immediate||was!==selection||level/100!==desiredLamp)fastUntil=performance.now()+220;
      if(!was&&selection)front.value=immediate?1.2:0;
      if(immediate){strength.value=desiredMist;lamp.value=level/100}
      desiredLamp=level/100;
      schedule();
    },
    hint:controls.hint
  };
}
