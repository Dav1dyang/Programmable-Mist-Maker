// Run from controller/ after npm run build. Playwright is only needed for this check.
// No device credentials or external services are used.
import {webkit,chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const [name,tag='test']=process.argv.slice(2);
assert.ok(['webkit','chromium'].includes(name),'Choose webkit or chromium');
assert.match(tag,/^[a-z0-9_-]+$/i);
mkdirSync('output',{recursive:true});
const preview='dist/Steam-Funnel-Preview.html';
const b=await (name==='webkit'?webkit:chromium).launch();
try{
 const p=await b.newPage({viewport:{width:1529,height:1032},deviceScaleFactor:1,colorScheme:'dark',reducedMotion:'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,110))});
 await p.addInitScript(()=>{
   let callbacks=new Map(),clock=0,last=0;
   window.requestAnimationFrame=fn=>{callbacks.set(++last,fn);return last};
   window.cancelAnimationFrame=id=>callbacks.delete(id);
   performance.now=()=>clock;
   window.frame=()=>{
    clock+=86;
    const batch=[...callbacks.values()];callbacks.clear();for(const f of batch)f(clock);
   };
 });
 await p.goto(pathToFileURL(resolve(preview)).href+'#flow');
 await p.waitForFunction(()=>document.querySelector('.scene').dataset.view==='top',{},{polling:100,timeout:6000});
 await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(()=>{for(let i=0;i<8;i++)frame()});
 await p.locator('#plume').focus();await p.keyboard.press('End');await p.locator('#plume').blur();
 const measure=()=>p.evaluate(()=>{
   const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl2');
   frame();
   const w=canvas.width,h=canvas.height,low=Math.floor(h*.55),size=Math.floor(h*.43);
   const data=new Uint8Array(w*size*4);
   gl.readPixels(0,low,w,size,gl.RGBA,gl.UNSIGNED_BYTE,data);
   let edge=0,center=0,line=0;
   for(let i=3;i<data.length;i+=4){
     const x=(i>>2)%w,d=Math.min(x,w-x-1);
     if(d<2)edge=Math.max(edge,data[i]);
     if(d<6)line=Math.max(line,data[i]);
     center=Math.max(center,data[i]);
   }
   return {edge,center,line,w,h}
 });
 for(const [width,height] of [[1529,1032],[810,975],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120);
  let edge=0,center=0,line=0;
  for(let n=0;n<30;n++){
   const r=await measure();
   if(r.edge>edge||n===9&&edge===0)await p.screenshot({path:'output/'+name+'-'+tag+'-mist'+width+'.png',clip:await p.locator('.scene').boundingBox(),scale:'css'});
   edge=Math.max(edge,r.edge);line=Math.max(line,r.line);center=Math.max(center,r.center);
  }
  console.log(width,{edge,line,center});
  if(center<50||edge>1)errors.push('edge '+edge+' center '+center);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
