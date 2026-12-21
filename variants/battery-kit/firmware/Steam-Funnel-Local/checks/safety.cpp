#include "SteamFunnelLocal.ino"
void spin(uint32_t ms) { auto start=millis(); do loop(); while (millis()-start<ms); }
void stopped() { assert(!state.level && !pwm[D0] && !pins[D3] && !pins[D7] && !state.timer.active()); }
bool send(const char *s, unsigned stale=0, unsigned age=0, unsigned lag=0) {
  local::request={parseCommand(s),1,millis()-lag,state.revision-stale,millis()-age};
  local::present=true;
  loop();return local::answer.accepted;
}
void press(uint32_t ms=90) {
  pins[D6]=true;spin(ms);pins[D6]=false;spin(90);
}
void tapHold(uint32_t ms) { press();press(ms);spin(300); }
void buttonChecks() {
  tapHold(1200);stopped();assert(!state.light);
  press();spin(300);
  assert(state.level==50 && state.light && state.pairedLight);
  const int lamp=pwm[D9];
  tapHold(1100);
  const int raised=state.level;
  assert(raised>50 && raised<100 && pwm[D9]==lamp && state.pairedLight);
  assert(send("") && local::answer.mist==raised);
  tapHold(900);assert(state.level<raised && state.level>1);
  tapHold(4500);assert(state.level==100 && pwm[D0]==85);
  tapHold(5000);assert(state.level==1 && pwm[D0]==1 && pwm[D9]==lamp);
  press();spin(300);stopped();assert(!state.light);

  press();press();spin(300);stopped();assert(state.light);
  press(1100);spin(300);stopped();assert(pwm[D9]>lamp);
  press();press();spin(300);stopped();assert(!state.light);
  assert(send("cycle 2 5 60 65"));
  tapHold(900);assert(state.timer.active() && state.level==65 && !state.light);
  spin(900);assert(state.timer.active() && !state.level);
  press();spin(300);stopped();

  // Neither a pending tap nor a held adjustment may restart stopped mist.
  assert(send("mist 50"));press();assert(send("mist 0"));spin(400);stopped();
  assert(send("mist 50"));press();pins[D6]=true;spin(950);
  assert(state.level>50 && !send("mist 90"));
  loadMa=510;spin(400);stopped();assert(!strcmp(state.notice,"high-current"));
  loadMa=225;spin(700);pins[D6]=false;spin(400);stopped();
  assert(!strcmp(state.notice,"high-current"));
  puts("PASS indicator pins, tap/hold level and bounds, lamp, timer, stop and fault during gestures");
}
int main(int argc,char**){
  if (argc>1) attachOK=false;
  pins[D8]=true;
  loadMa=225;
  pins[D6]=true;setup();spin(1500);pins[D6]=false;spin(450);stopped();assert(!pwm[D9]);
  assert(mode[LED_BUILTIN]==INPUT_PULLUP && mode[D7]==OUTPUT);
  if (!attachOK) { assert(!ready&&!local::started);puts("PASS PWM failure stays off");return 0; }
  assert(local::started && state.wetMa==238 && state.warnMa()==179);
  assert(send("") && !local::answer.mist && !local::answer.light);
  buttonChecks();
  for(auto invalid:{"mist 400","mist -1","cycle 60 60 3600 1","calibrate wet","wifi setup","warn 170","forget"})
    assert(parseCommand(invalid).action==Action::Invalid);
  assert(!send("mist 10",1));assert(!send("mist 10",0,5001));assert(!send("mist 10",0,0,900));stopped();
  uint32_t n;
  assert(!local::number("4294967296",n)&&!local::number("4a",n));
  assert(local::number("4294967295",n)&&n==UINT32_MAX);
  assert(send("light 100")&&pwm[D9]==255);stopped();
  for(int i=1;i<=100;++i){
    assert(send(("mist "+std::to_string(i)).c_str()));
    assert(pwm[D0]==(i*255/100+1)/3 && pwm[D9]==255);
  }
  assert(pwm[D0]==85); spin(145000);assert(state.level==100);
  puts("PASS boot, read-only profiles, revision and timeout checks, all mist levels, independent lamp, offline hold");
  loadMa=122;spin(18000);
  assert(state.lowSamples==3 && !strcmp(state.notice,"water-low"));
  const auto first=state.lowSince;
  tapHold(1000);
  assert(state.level<100 && state.lowSince==first && state.lowSamples==3 && pwm[D9]==255);
  assert(send("mist 65")&&state.lowSince==first);
  loadMa=223;spin(6000);assert(!state.lowSamples);
  loadMa=123;spin(130000);stopped();
  assert(!strcmp(state.notice,"water-stop")&&pwm[D9]==255);
  loadMa=0;send("mist 100");stopped();assert(!strcmp(state.notice,"check-disc"));
  loadMa=85;send("mist 100");stopped();assert(!strcmp(state.notice,"check-wick"));
  loadMa=511;send("mist 100");stopped();assert(!strcmp(state.notice,"high-current"));
  for(int fault:{0,90,500}){
    loadMa=240;send("mist 100");assert(state.level==100);
    loadMa=fault;spin(fault==90?5600:350);stopped();
  }
  loadMa=222;send("mist 70");ticks+=10500;loop();stopped();
  puts("PASS persistent low warning, recovery, dry and missing disc, high current and stalled check");
  assert(send("cycle 2 5 60 65"));assert(state.timer.active()&&state.level==65);
  spin(2250);assert(!state.level&&state.timer.active());
  assert(send("mist 0"));spin(6500);stopped();
  assert(send("cycle 2 5 60 65"));spin(2200);loadMa=155;spin(3400);stopped();
  loadMa=222;assert(send("cycle 2 5 60 50"));
  pins[D8]=false;spin(620);stopped();assert(state.wetMa==236&&state.warnMa()==180);
  assert(send("mist 70"));assert(send("off",1));stopped();assert(pwm[D9]==0);
  assert(send("mist 70"));pins[D6]=true;spin(100);pins[D6]=false;spin(400);stopped();
  ticks=UINT32_MAX-2400;spin(650);
  assert(send("mist 100"));spin(7200);assert(state.level==100);send("off");stopped();
  assert(send("light 100"));assert(send("mist 100"));inputMv=1540;
  spin(580);stopped();assert(!pwm[D9]);spin(1200);assert(slept&&!local::started);
  puts("PASS timer phases, cutoff, button stop, source switching, rollover and battery shutdown");
}
