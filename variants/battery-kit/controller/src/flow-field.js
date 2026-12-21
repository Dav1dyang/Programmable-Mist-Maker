import * as T from 'three';

// In metres, shared by the fine flow lines and the broader mist envelope.
// The outlet is fixed. All motion dissipates toward the top of the plume.
export const field=`
uniform float t, strength, wind, front, tail;
float spine(float y){
  float drift=smoothstep(.05,.92,y);
  float eddy=.008*sin(y*7.-t*2.1)+.004*sin(y*12.-t*3.3)+.007*sin(y*3.7-t*.8);
  return drift*(eddy+.026*wind);
}
float spread(float y){
  return .0022+(.012+.009*strength)*pow(y,1.27)*(1.+.23*sin(11.*y-2.7*t));
}
`;

// The close-up can be narrower than the plume. Fade just the vapor at
// both viewport edges, independently of the model and the moving barrier.
export const edgeFade=`
uniform vec2 viewport;
float mistEdge(){
  float distanceToSide=min(gl_FragCoord.x,viewport.x-gl_FragCoord.x);
  float feather=min(viewport.x*.18,viewport.y*.105);
  return smoothstep(.01,.99,distanceToSide/max(feather,1.));
}
`;

// One draw call for a sheaf of tapered ribbons. Each follows a different path
// around the axis, with soft moving highlights and depth-dependent opacity.
export function strands(uniforms){
  const positions=[],indices=[],steps=52,count=11;
  for(let k=0;k<count;k++){
    for(let i=0;i<=steps;i++){
      const j=positions.length/3;
      positions.push(-1,i/steps,k, 1,i/steps,k);
      if(i<steps)indices.push(j,j+1,j+2,j+1,j+3,j+2);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:field+`
      uniform float rise;
      varying vec3 ink;
      void main(){
        float k=position.z;
        float y=position.y;
        float a=k*2.39996+y*(2.8+.45*sin(k))+sin(y*6.-t*1.2+k)*.36+t*.28;
        float radius=spread(y)*(.26+.8*fract(k*.618+.2));
        float z=sin(a)*radius;
        float x=spine(y)+cos(a)*radius+.003*y*y*sin(y*13.-t*1.3+k);
        float streak=pow(.5+.5*cos(y*15.-t*6.+k*2.8),3.);
        float width=(.00035+.00036*streak)*(.66+.34*strength);
        float alpha=(.055+.29*streak)*(.73+.27*sin(a));
        ink=vec3(position.x,y,alpha);
        vec3 pos=vec3(x+position.x*width,rise*y,z*.56);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:edgeFade+`
      uniform float strength, front, tail;
      varying vec3 ink;
      void main(){
        float fade=smoothstep(0.,.055,ink.y)*(1.-smoothstep(.38,.98,ink.y));
        fade*=smoothstep(ink.y-.03,ink.y+.14,front)*(1.-smoothstep(ink.y-.16,ink.y+.01,tail));
        float edge=1.-smoothstep(.12,1.,abs(ink.x));
        gl_FragColor=vec4(.965,1.,1.,fade*edge*ink.z*strength*mistEdge());
      }`
  });
  const stream=new T.Mesh(geometry,material);
  stream.frustumCulled=false;
  stream.renderOrder=2;
  return stream;
}
