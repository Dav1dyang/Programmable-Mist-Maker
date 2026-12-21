// Keep the complete adjustment range on screen, regardless of the selected mark.
export function warningAxis(wet,probe){
  const pad=Math.max(12,(wet-130)*.15);
  const lo=Math.min(130,probe??130)-pad, hi=Math.max(wet,probe??wet)+pad;
  return ma=>Math.max(0,Math.min(100,100*(ma-lo)/(hi-lo)));
}
export const autoWarning=wet=>Math.max(130,Math.round(.75*wet));

// The board retains the last disc current while idle. Neither a fresh
// relay report nor a change of power source implies a new measurement.
export function wickReading(state,online){
  const {notice,probeMa,wetMa,warnMa,calStep,mist}=state;
  const testing=notice==='calibrating';
  const fault={'check-wick':'Check wick','check-disc':'Check disc','high-current':'Overcurrent','water-stop':'Low reading'}[notice];
  const hasValue=Number.isInteger(probeMa) && (probeMa>0||Boolean(fault)) && !(testing&&!calStep);
  const value=hasValue?probeMa+' mA':'—';
  const threshold=Number.isInteger(warnMa)&&warnMa>0;
  const result=(label,detail,tone='quiet',compare=false)=>({label,detail,tone,value,compare});
  if(!online)return result('Offline',hasValue?'Last reported value. Waiting for the funnel.':'Waiting for the funnel.');
  if(testing)return result('Calibrating',calStep?'Calibration pulse '+calStep+' of 5':'Waiting for the first pulse.');
  if(fault)return result(fault,'Mist stopped. '+fault+'.','warning');
  if(!hasValue)return result('No reading',mist?'Waiting for a wick check.':'No check yet this session.');
  if(!mist)return result('Last check','Mist is off. This reading is from an earlier check.');
  if(!threshold)return result('Latest check','No warning threshold reported.');
  // Current is rounded for the UI. The board compares unrounded samples
  // and confirms a low wick over three probes, so its warning takes priority.
  const diff=probeMa-warnMa;
  if(notice==='water-low')return result('Low reading','Low readings confirmed. Check water now.','warning',true);
  if(diff<0)return result('Below mark',-diff+' mA below warning. Check the wick.','warning',true);
  if(!diff)return result('At mark','At the warning threshold.','warning',true);
  return result(wetMa?'In range':'Above mark',diff+' mA above '+(wetMa?'warning':'the default warning')+'.','wet',true);
}
