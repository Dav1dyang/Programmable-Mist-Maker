import test from 'node:test';
import assert from 'node:assert/strict';
import {wickReading,autoWarning,warningAxis} from '../src/wick.js';

test('the warning scale covers all permitted values, even when the probe is outside the wet band',()=>{
  for(const [wet,expected] of [[132,130],[236,177],[238,179],[450,338]]){
    assert.equal(autoWarning(wet),expected);
    for(const probe of [null,115,186,450]){
      const scale=warningAxis(wet,probe);
      assert.ok(scale(130)>0 && scale(wet)<100 && scale(wet-1)<scale(wet));
      assert.ok(scale(130)<scale(wet-1));
      if(probe)assert.ok(scale(probe)>0 && scale(probe)<100);
    }
  }
});

const active={mist:true,notice:'running',level:60,probeMa:207,wetMa:236,warnMa:177};
const reading=changes=>wickReading({...active,...changes},true);

test('wick display uses the reported mA and the current profile, independent of mist output',()=>{
  assert.deepEqual(reading({}),{value:'207 mA',label:'In range',tone:'wet',compare:true,detail:'30 mA above warning.'});
  assert.equal(reading({level:1,wetMa:238,warnMa:179}).detail,'28 mA above warning.');
  assert.equal(reading({wetMa:0,warnMa:130}).detail,'77 mA above the default warning.');
  assert.equal(reading({warnMa:undefined,wetMa:undefined}).compare,false);
});
test('an early low sample, a confirmed warning and a stop have distinct labels',()=>{
  assert.equal(reading({probeMa:170}).label,'Below mark');
  assert.equal(reading({probeMa:177}).label,'At mark');
  assert.equal(reading({probeMa:177,notice:'water-low'}).label,'Low reading');
  assert.equal(reading({mist:false,probeMa:171,notice:'water-stop'}).tone,'warning');
  assert.equal(reading({mist:false,probeMa:0,notice:'check-disc'}).value,'0 mA');
  assert.equal(reading({mist:false,probeMa:94,notice:'check-wick'}).label,'Check wick');
});
test('held or missing readings never suggest current water conditions',()=>{
  const idle=reading({mist:false,notice:'ready'});
  assert.equal(idle.value,'207 mA');
  assert.equal(idle.label,'Last check');
  assert.equal(idle.compare,false);
  const stale=wickReading(active,false);
  assert.equal(stale.value,'207 mA');
  assert.equal(stale.label,'Offline');
  assert.equal(stale.compare,false);
  assert.equal(reading({mist:false,notice:'ready',probeMa:0}).value,'—');
  assert.equal(reading({mist:false,notice:'calibrating',calStep:0}).value,'—');
  assert.equal(reading({mist:false,notice:'calibrating',calStep:3}).detail,'Calibration pulse 3 of 5');
});
