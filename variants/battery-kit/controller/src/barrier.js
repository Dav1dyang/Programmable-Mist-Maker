// World-space metres. The crossbar sits 46 mm above the moving feet.
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
export function initBody(){
  return {x:0,y:0,vx:0,vy:0,z:0,tilt:0,spin:0};
}
export function constrain(b,pole,bounds,free){
  if(b.x<bounds.min||b.x>bounds.max){
    b.x=clamp(b.x,bounds.min,bounds.max);
    if(free)b.vx*=-.46;
  }
  if(b.y>bounds.top){b.y=bounds.top;b.vy=Math.min(b.vy,0)}
  if(b.y<=0){
    b.y=0;
    if(free&&b.vy<-.095){b.vy*=-.33;b.vx*=.71;b.spin+=b.vx*3}
    else b.vy=0;
  }
  const dx=b.x+.084-pole.x,dz=b.z-pole.z;
  const gap=b.y<.037?.084:.066;
  const clearance=Math.sqrt(Math.max(0,gap*gap-dz*dz));
  if(Math.abs(dx)>=clearance||b.y>=.224)return;
  let side=dx>=0?1:-1;
  if(b.y>.19&&free&&b.vy<0){
    if(pole.x-.084+side*gap>bounds.max||pole.x-.084+side*gap<bounds.min)side=-side;
    b.y=.224;b.vy=-.30*b.vy;b.vx=side*.37;b.spin=-side*1.9;
    return;
  }
  const hit=pole.x-.084+side*clearance;
  if(hit<bounds.min||hit>bounds.max)b.z=pole.z-gap;
  else b.x=hit;
  if(free&&b.vx*side<0){b.spin=side*clamp(-b.vx*side*4,0,2);b.vx*=-.5}
}
export function stepBody(b,pole,bounds,dt){
  for(let rew=Math.min(dt,.06);rew>0;){
    const h=Math.min(rew,1/120);rew-=h;
    b.vy-=1.75*h;
    b.vx*=Math.exp(-h*(b.y>0?.85:8));
    b.x+=b.vx*h;b.y+=b.vy*h;
    b.spin+=(-110*b.tilt-12*b.spin)*h;
    b.tilt=clamp(b.tilt+b.spin*h,-.20,.20);
    constrain(b,pole,bounds,true);
  }
  if(Math.abs(b.vx)<.002)b.vx=0;
  if(Math.abs(b.spin)<.025&&Math.abs(b.tilt)<.003)b.tilt=b.spin=0;
  return Boolean(b.y||b.vx||b.vy||b.tilt||b.spin);
}
