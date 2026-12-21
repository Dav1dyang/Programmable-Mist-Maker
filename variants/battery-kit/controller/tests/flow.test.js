import test from 'node:test';
import assert from 'node:assert/strict';
import {bindFlow,pullLevel,dragAxis,confirmsLevel} from '../src/flow-control.js';

test('a tap has a dead zone and the initial direction selects move or level',()=>{
  assert.equal(dragAxis(2,-4),'');
  assert.equal(dragAxis(0,6),'adjust');
  assert.equal(dragAxis(5,-11),'adjust');
  assert.equal(dragAxis(-7,3),'move');
});

test('only a matching device acknowledgement carries newer drag samples forward',()=>{
  const sent={device:'mist',value:42,boot:'a',revision:30,power:'usb'};
  const ok={boot:'a',revision:31,power:'usb',level:42,notice:'running',light:true,brightness:65};
  assert.ok(confirmsLevel(sent,ok));
  assert.ok(confirmsLevel(sent,{...ok,notice:'water-low'}));
  for(const changed of [{boot:'b'},{revision:32},{revision:30},{power:'cell'},
    {notice:'check-wick',level:0},{level:0,notice:'ready'},{cycle:[5,60,300,42,5,300]}])
    assert.equal(confirmsLevel(sent,{...ok,...changed}),false);
  assert.ok(confirmsLevel({...sent,value:0},{...ok,level:0,notice:'ready'}));
  assert.ok(confirmsLevel({...sent,device:'light',value:65},ok));
  assert.ok(confirmsLevel({...sent,device:'light',value:0},{...ok,light:false}));
  assert.ok(confirmsLevel({...sent,revision:4294967295},{...ok,revision:0}));
});

test('plume gestures map vertical movement to absolute whole mist percentages',()=>{
  assert.equal(pullLevel(30,0,120),30);
  assert.equal(pullLevel(30,-60,120),80);
  assert.equal(pullLevel(30,24,120),10);
  for(let n=0;n<=100;n++)assert.equal(pullLevel(50,2*(50-n),200),n);
});
test('captured movement outside the scene stays inside hardware limits',()=>{
  assert.equal(pullLevel(30,900,150),0);
  assert.equal(pullLevel(30,-900,150),100);
  assert.equal(pullLevel(30,-7.5,190),34);
});

import {sample,countdown,timerChoices} from '../src/pulse.js';
test('timer pickers keep exact active values without changing future presets',()=>{
  assert.deepEqual(timerChoices('duration',7).slice(1,4),[['5 sec',5],['7 sec',7],['10 sec',10]]);
  assert.equal(timerChoices('duration',5).length,6);
  assert.ok(timerChoices('interval',125).some(([text,n])=>text==='2m 5s'&&n===125));
  assert.deepEqual(timerChoices('session',7199).slice(-2),[['119m 59s',7199],['2 hr',7200]]);
});
import {stepBody,initBody} from '../src/barrier.js';
test('pulse preview uses the same start-to-start time and finite duration as the XIAO',()=>{
  const plan=[5,60,300,30];
  for(const [at,next] of [[0,5],[5,55],[59,1],[60,5],[299,1],[300,0]])
    assert.equal(sample(plan,at)[4],next);
});
test('the last pause counts down to the timer ending, with no extra burst',()=>{
  const plan=[2,1800,7200,100];
  assert.equal(countdown(sample(plan,1),true),'Mist pauses in 0:01');
  assert.equal(countdown(sample(plan,2),false),'Next burst in 29:58');
  assert.equal(countdown(sample(plan,7198),false),'Timer ends in 0:02');
});
test('barrier bounces away from the vent and settles on the ground',()=>{
  const b={...initBody(),x:-.084,y:.23,vy:-1};
  const pole={x:0,z:0},bounds={min:-.2,max:.12,top:.31};
  stepBody(b,pole,bounds,.01);
  assert.ok(b.vy>0&&b.vx!==0);
  for(let i=0;i<500;i++)stepBody(b,pole,bounds,.016);
  assert.ok(!stepBody(b,pole,bounds,.016));
  assert.ok(b.y===0&&b.x<=bounds.max&&b.x>=bounds.min);
});

test('opening keeps a fixed origin across replies and drops queued input on an external stop',t=>{
  class Surface extends EventTarget {
    dataset={};
    setAttribute(){}
    classList={add(){},remove(){}};
    getBoundingClientRect(){return {top:10,height:100}}
    setPointerCapture(id){this.id=id}
    hasPointerCapture(id){return this.id===id}
    releasePointerCapture(){this.id=null}
    fire(type,x,y){
      this.dispatchEvent(Object.assign(new Event(type),{
        isPrimary:true,button:0,pointerId:4,clientX:x,clientY:y
      }));
    }
  }
  globalThis.window=new EventTarget();
  globalThis.document=new EventTarget();
  t.after(()=>{delete globalThis.window;delete globalThis.document});
  const opening=new Surface(),plume=new Surface(),events=[];
  const report={enabled:true,boot:'c6',power:'usb',revision:1,level:0};
  const control=bindFlow(plume,{
    opening,read:()=>report,draw:n=>events.push(n),commit:n=>events.push('end '+n),
    restore(){},discard:()=>events.push('cancel')
  });
  opening.fire('pointerdown',0,100);
  opening.fire('pointermove',1,98);
  assert.deepEqual(events,[]);
  opening.fire('pointermove',1,78);
  assert.deepEqual(events,[20]);
  Object.assign(report,{revision:2,level:20});
  control.confirm(report.revision);
  opening.fire('pointermove',4,45);
  assert.equal(control.current(),50);
  Object.assign(report,{revision:3,level:0});
  assert.equal(control.current(),null);
  opening.fire('pointermove',3,17);
  opening.fire('pointerup',3,17);
  assert.deepEqual(events,[20,50,'cancel']);
  opening.fire('pointerdown',0,100);
  opening.fire('pointermove',30,95);
  opening.fire('pointermove',32,40);
  opening.fire('pointerup',32,40);
  assert.equal(opening.dataset.axis,'move');
  assert.deepEqual(events,[20,50,'cancel']);
});
