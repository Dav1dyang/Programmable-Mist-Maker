// Run from controller/ after npm run build. Playwright is only needed for this check.
// No device credentials or external services are used.
import {chromium, webkit} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [name,stage='test']=process.argv.slice(2);
assert.ok(['webkit','chromium'].includes(name),'Choose webkit or chromium');
assert.match(stage,/^[a-z0-9_-]+$/i);
mkdirSync('output',{recursive:true});
const b=await (name==='webkit'?webkit:chromium).launch();
const p=await b.newPage({viewport:{width:1529,height:1032},deviceScaleFactor:1,colorScheme:'dark',hasTouch:true,reducedMotion:'reduce'});
const site='https://preview.invalid/';
const device={boot:'abcdabcd12345678',revision:11,light:true,brightness:100,mist:true,level:100,remoteMist:true,cellMv:3752,power:'cell',notice:'running',probeMa:449,wetMa:450,warnMa:449,warnAdjust:true,lowSeconds:0,calStep:0,cycle:[0,0,0,0,0,0]};
let reported={paired:false},errors=[],checks=0;
p.on('pageerror',e=>errors.push('page '+e.message));
p.setDefaultTimeout(3500);
await p.route('**/*',async r=>{
 const url=new URL(r.request().url());
 if(!url.href.startsWith(site)){errors.push('unexpected request');return r.abort()}
 if(url.pathname.startsWith('/api/')){
   if(r.request().postDataJSON()?.command)errors.push('unexpected write');
   return r.fulfill({json:reported});
 }
 const path='dist'+(url.pathname==='/'?'/index.html':url.pathname);
 return r.fulfill({path});
});
const q=id=>p.locator('#'+id);
const wait=n=>p.waitForTimeout(n);
const go=async data=>{
 reported=data;
 await p.goto(site);
 await q(data.paired===false?'guide':'wick').waitFor();
 await p.evaluate(()=>document.fonts.ready);await wait(130);
};
const setSize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await wait(75)};
const shot=tag=>p.screenshot({path:'output/'+name+'-'+stage+'-'+tag+'.png',scale:'css'});
async function check(label){
 const report=await p.evaluate(()=>{
  const issues=[],page=document.documentElement,dialog=document.querySelector('dialog[open]');
  const scope=dialog||document, rect=e=>e.getBoundingClientRect();
  const visible=e=>e&&rect(e).height>0&&rect(e).width>0;
  if(!dialog&&page.scrollWidth>innerWidth+1)issues.push('page '+page.scrollWidth);
  if(dialog&&dialog.scrollWidth>dialog.clientWidth+1)issues.push('dialog '+dialog.scrollWidth+'>'+dialog.clientWidth);
  for(const el of scope.querySelectorAll('button,.name,.value,.controls,li,dd,dt,p,h1,h2,.probe-line,.timer-fields label,#wick-label,#warning-help,#reading,#water-status')){
    if(!visible(el))continue;
    if(el.scrollWidth>el.clientWidth+1 && el.clientWidth>0)issues.push((el.id||el.className||el.tagName)+' overflows '+(el.scrollWidth-el.clientWidth));
    if(!dialog&&(rect(el).left<-1||rect(el).right>innerWidth+1))issues.push((el.id||el.className||el.tagName)+' offscreen');
  }
  for(const sel of ['.value','.name']){
    for(const el of scope.querySelectorAll(sel)){
     if(!visible(el))continue;
     const a=rect(el),box=rect(el.closest('button'));
     if(a.left<box.left+2||a.right>box.right-2)issues.push(el.parentNode.id+' '+sel+' margin '+Math.round((box.width-a.width)*.5));
    }
  }
  for(const sel of ['#probe-value','#wet-limit','#wet-value','#mistLevel','#brightness','#timer-value','#wick-value']){
   const el=scope.querySelector(sel);
   if(visible(el)&&rect(el).height>1.7*parseFloat(getComputedStyle(el).fontSize))issues.push(sel+' wraps');
  }
  for(const [left,right] of [['.brand','#theme'],['header','h1'],['h1','.controls'],['h2','.close'],['.scene-tools','.controls']]){
    const a=scope.querySelector(left),b=scope.querySelector(right);
    if(!visible(a)||!visible(b))continue;
    const x=rect(a),y=rect(b);
    if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1){
     if(left==='h2'){
      const r=document.createRange();r.selectNodeContents(a);
      if([...r.getClientRects()].every(t=>t.right<y.left-1||t.top>y.bottom+1))continue;
     }
     issues.push(left+' overlaps '+right);
    }
  }
  const ssid=scope.querySelector('#steps li:first-child strong');
  if(visible(ssid)){
    const period=document.createRange();
    period.setStart(ssid.nextSibling,0);period.setEnd(ssid.nextSibling,1);
    if(Math.abs(period.getBoundingClientRect().top-rect(ssid).top)>5)issues.push('orphaned period');
  }
  const reset=scope.querySelector('#warning-reset');
  if(visible(reset)&&reset.clientHeight>45)issues.push('Reset wraps');
  const notice=scope.querySelector('#notice'),wick=scope.querySelector('#wick');
  if(visible(notice)&&visible(wick)&&rect(notice).top-rect(wick).bottom<4)issues.push('notice touches wick');
  for(const s of scope.querySelectorAll('select')){
    if(!visible(s))continue;
    const arrow=getComputedStyle(s.closest('label'),'::after'),css=getComputedStyle(s);
    if(css.appearance!=='none'||Number.parseInt(arrow.marginRight)<12||rect(s).height<44)issues.push('picker geometry '+s.id);
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
    const avail=s.clientWidth-parseInt(css.paddingLeft)-parseInt(css.paddingRight);
    for(const o of s.options)if(ctx.measureText(o.textContent).width>avail+.25)issues.push(s.id+' '+o.textContent+' clipped '+avail);
  }
  if(!dialog&&rect(document.querySelector('.scene')).height<85)issues.push('scene height '+rect(document.querySelector('.scene')).height);
  if(!dialog&&rect(document.querySelector('.controls')).bottom>innerHeight+1)issues.push('controls too low '+Math.ceil(rect(document.querySelector('.controls')).bottom-innerHeight));
  return issues;
 });
 checks++;
 if(report.length)errors.push(label+' '+report.join(', '));
}
const viewports=[[1529,1032],[1024,1366],[1024,768],[280,640],[640,360],[740,740],[820,1180],[911,680],[912,680],[768,900],[844,390],[667,375],[568,320],[480,600],[390,844],[375,667],[320,568]];
async function sweep(what,shots=[]){
 for(const [w,h] of viewports){
  await setSize(w,h);await check(what+' '+w);if(shots.includes(w))await shot(what+w);
 }
}
async function contrast(sel,after=''){
 return p.locator(sel).first().evaluate((el,after)=>{
  function luminance(s){
   const [r,g,b]=s.match(/[0-9.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
   return r*.2126+g*.7152+b*.0722;
  }
  const css=getComputedStyle(el,after||null);
  let bg=css.backgroundColor,ancestor=after?el:el.parentElement;
  while(bg==='rgba(0, 0, 0, 0)'&&ancestor){bg=getComputedStyle(ancestor).backgroundColor;ancestor=ancestor.parentElement}
  const a=luminance(css.color),b=luminance(bg);
  return [css.color,bg,Math.round((Math.max(a,b)+.05)/(Math.min(a,b)+.05)*100)/100];
 },after);
}
async function steps(which,label){
 const values=await contrast(which+' li','::before');
 console.log(label,values);
 if(values[2]<4.5)errors.push(label+' step contrast '+values[2]);
}
try{
 await go({paired:false});await sweep('welcome',[320,568]);
 await setSize(1529,1032);await q('guide').click();
 await steps('#steps','dark');await sweep('steps',[320,1529]);
 await p.locator('#help summary').click();await check('help open');
 await p.keyboard.press('Escape');await q('theme').click();await q('guide').click();
 await steps('#steps','light');await check('light setup');await shot('light');
 await p.keyboard.press('Escape');await q('theme').click();
 await go({online:true,state:device});
 await sweep('full',[320,375,768]);await q('wick').click();
 await check('wet');await shot('wet');await p.keyboard.press('Escape');
 await q('link').click();await check('connect');await shot('paired');
 await p.keyboard.press('Escape');await q('timer').click();
 await q('duration').selectOption('60');await q('interval').selectOption('1800');await q('session').selectOption('7200');
 await check('timer narrow');await shot('timer');
 await q('duration').selectOption('30');await q('interval').selectOption('120');
 await sweep('fields',[1529,390,320,280]);
 const c=await contrast('#duration');console.log('timer',c);if(c[2]<4.5)errors.push('timer contrast');await p.keyboard.press('Escape');
 await go({online:true,state:{...device,cycle:[2,1800,7200,100,1798,7198],mist:false,level:0,notice:'ready'}});
 await sweep('count',[320,375,768,844]);await q('timer').click();await check('active timer');await p.keyboard.press('Escape');
 await go({online:true,state:{...device,cycle:[13,1799,7199,100,102,103],mist:false,level:0,notice:'ready'}});
 await q('timer').click();await check('custom timer');await shot('custom');
 for(const [id,n] of Object.entries({duration:13,interval:1799,session:7199}))assert.equal(await q(id).inputValue(),String(n));
 await q('timer-check').check();assert.ok(await q('timer-start').isEnabled());
 await q('interval').selectOption('300');assert.ok(await q('timer-start').isDisabled());
 await p.keyboard.press('Escape');await q('theme').click();await q('timer').click();
 await check('light timer');await shot('lightTimer');await p.keyboard.press('Escape');await q('theme').click();
 await go({online:true,state:{...device,notice:'water-low',lowSeconds:117,probeMa:173}});
 await sweep('warning',[320,568]);await q('wick').click();await check('low');await p.keyboard.press('Escape');
 await go({online:true,state:{...device,notice:'high-current',probeMa:1999,mist:false,level:0}});
 await sweep('fault',[320,568]);await q('wick').click();await check('high current');await shot('fault');await p.keyboard.press('Escape');
 await go({online:false});await q('link').click();await q('change-network').click();
 await steps('#switch-steps','network change');await check('switch steps');await shot('switch');
 console.log('layouts',checks,'issues',errors.length);console.log(errors.join('\n'));
 writeFileSync('output/'+name+'-'+stage+'.json',JSON.stringify(errors,null,2));
 if(errors.length)process.exitCode=1;
}finally{await b.close()}
