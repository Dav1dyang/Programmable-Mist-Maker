import {chromium,webkit} from 'playwright';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const engine=process.argv[2],b=await ({webkit,chromium})[engine].launch(),issues=[];
try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 const id=x=>p.locator('#'+x),wait=n=>p.waitForTimeout(n);
 p.setDefaultTimeout(3500);
 p.on('pageerror',e=>issues.push(e.message));
 const shot=async tag=>{await wait(225);await p.screenshot({path:'checks/'+engine+'-'+tag+'.png',fullPage:true})};
 await p.goto(pathToFileURL(resolve('web/index.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 assert.equal(await id('status').innerText(),'Preview');
 await shot('start');
 assert.equal(await id('mistValue').innerText(),'0%');
 await id('timer').tap();
 assert.match(await id('description').innerText(),/First burst at 50%/);
 await id('close').tap();
 await id('mistSwitch').tap();
 assert.equal(await id('mistValue').innerText(),'50%');
 await id('lightSwitch').tap();
 await id('mist').focus();await p.keyboard.press('End');
 await id('mist').blur();
 assert.equal(await id('mistValue').innerText(),'100%');
 assert.equal(await id('lightValue').innerText(),'65%');
 await shot('running');
 await p.emulateMedia({colorScheme:'dark'});
 await p.locator('summary').tap();await shot('dark');
 await p.locator('summary').tap();
 await id('off').tap();
 await id('timer').tap();await shot('timer');
 await id('duration').selectOption('30');await id('interval').selectOption('120');
 await id('session').selectOption('7200');
 await id('confirm').check();await id('start').tap();await wait(100);
 assert.ok((await id('timeLabel').innerText()).includes('End'));
 await id('timer').tap();await wait(100);assert.equal(await id('mistValue').innerText(),'0%');
 await id('lightSwitch').tap();
 for(const [w,h] of [[320,568],[375,667],[430,932],[820,1180],[844,390],[1440,900]]){
  await p.setViewportSize({width:w,height:h});await wait(100);
  const result=await p.evaluate(()=>({width:document.body.scrollWidth,height:document.body.scrollHeight,scene:document.querySelector('.stage').clientHeight}));
  console.log(w,h,result);
  if(result.width>w+1||result.scene<110)issues.push('overflow '+w);
  if([320,844,1440].includes(w))await shot('layout'+w);
 }
 await p.setViewportSize({width:390,height:844});
 const page=readFileSync('web/index.html','utf8');
 // Keep all browser traffic isolated. No requests reach a physical board.
 const writes=[];
 const device={nonce:'a'.repeat(32),revision:3,stamp:4200,mist:0,light:0,notice:'ready',power:'usb',low:0,probe:0,wet:238,warning:179,left:0,next:0};
 let reject=false,lost=false;
 await p.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url());
   if(url.origin!=='http://funnel.invalid'){issues.push('external request');return r.abort()}
   if(url.pathname==='/')return r.fulfill({contentType:'text/html',body:page.replace("location.origin!=='http://192.168.4.1'","location.origin!=='http://funnel.invalid'")});
   if(url.pathname!=='/state')return r.abort();
   if(lost)return r.abort();
   if(req.method()==='POST'){
    const body=new URLSearchParams(req.postData()),cmd=body.get('set');
    assert.equal(req.headers()['x-funnel'],device.nonce);
    assert.equal(+body.get('seen'),device.stamp);
    assert.equal(+body.get('revision'),device.revision);
    writes.push(cmd);await wait(80);
    device.revision++;
    if(reject){device.mist=0;device.notice='check-wick';return r.fulfill({status:409,json:device})}
    if(cmd==='off')device.light=device.mist=0;
    else {const [name,val]=cmd.split(' ');device[name]=Number(val)}
   }
   return r.fulfill({json:device});
 });
 await p.goto('http://funnel.invalid/');
 await p.waitForFunction(()=>document.querySelector('#status').textContent==='Direct Wi-Fi');
 assert.equal(writes.length,0);
 const drag=async(name,delta)=>{
   const a=await id(name).boundingBox();
   const x=a.x+a.width/2,y=a.y+a.height*.78;
   await p.mouse.move(x,y);await p.mouse.down();
   await p.mouse.move(x,y+delta,{steps:10});await p.mouse.up();await wait(580);
 };
 await drag('top',-60);assert.ok(device.mist>40);
 await drag('bands',-80);assert.ok(device.light>=60);
 await id('off').tap();await wait(300);assert.equal(device.mist+device.light,0);
 reject=true;await drag('top',-90);assert.equal(await id('mistValue').innerText(),'0%');
 assert.match(await id('message').innerText(),/wick/);
 const count=writes.length;lost=true;
 await p.waitForFunction(()=>document.querySelector('#status').textContent==='Offline');
 assert.ok(await id('light').isDisabled());
 lost=false;await p.waitForFunction(()=>document.querySelector('#status').textContent==='Direct Wi-Fi');
 assert.equal(writes.length,count);
 assert.deepEqual(issues,[]);console.log('PASS isolated preview, timer, drag, acknowledgement, conflict, disconnect, no replay');
}finally{await b.close()}
