#include "SteamFunnel.ino"
void spin(uint32_t ms){uint32_t start=millis(); do {loop();}while(millis()-start < ms);}
void push(uint32_t ms=90){pins[D6]=true;spin(ms);pins[D6]=false;spin(90);}
void serial(std::string text){Serial.input=text+"\r\n";spin(20);}
void send(const char *text,uint32_t rev){
  linkwifi::waiting=true;
  linkwifi::reply={rev,millis(),parseCommand(text),!strcmp(text,"keep")};
  loop();
}
void quiet(){assert(!state.level && !pins[D3] && !pwm[D0] && !pins[D7]);}
int main(int argc,char**){
  pins[D8]=true;
  pins[D6]=true;
  if(argc>1) attachOK=false;
  setup(); spin(1600);
  quiet();assert(!pwm[D9]);
  if(!attachOK) {
    serial("mist on");serial("light 100");quiet();assert(!pwm[D9]&&!ready);
    puts("PASS PWM failure lockout");return 0;
  }
  assert(hz[D9]==1000 && hz[D0]==108700 && !slept && cellMv==0);
  pins[D6]=false;spin(100);
  puts("PASS boot with held button, separate PWM frequencies");
  linkwifi::portal=true;
  serial("mist 100");quiet();serial("test");quiet();
  serial("light 100");quiet();assert(pwm[D9]==255 && linkwifi::lampLevel==100);
  auto phone=[](LocalOp op, const char *line="", int age=0, int diff=0){
    linkwifi::request={op,parseCommand(line),10,millis()-age,state.revision-diff};
    linkwifi::pendingLocal=true;loop();return linkwifi::answer.accepted;
  };
  assert(!phone(LocalOp::Adjust,"mist 64",1200));
  assert(!phone(LocalOp::Adjust,"calibrate wet"));assert(!state.calibrating());
  assert(!phone(LocalOp::Adjust,"mist 64",0,1)); quiet();
  assert(phone(LocalOp::Adjust,"mist 64"));assert(state.level==64 && pwm[D0]==54 && pwm[D9]==255);
  assert(!phone(LocalOp::Join));spin(6200);assert(phone(LocalOp::Read));spin(6000);assert(state.level==64);
  assert(phone(LocalOp::Adjust,"light 14"));assert(pwm[D9]==35 && state.level==64);
  spin(135000);assert(pwm[D9]==35 && state.level==64 && pins[D3]);
  assert(phone(LocalOp::Read));assert(linkwifi::answer.level==64 && !linkwifi::answer.lowSeconds);
  loadMa=121;spin(17000);assert(phone(LocalOp::Read));
  assert(linkwifi::answer.lowSeconds>95 && linkwifi::answer.lowSeconds<=110);
  assert(!strcmp(state.notice,"water-low"));const auto firstAP=state.lowSince;
  assert(phone(LocalOp::Adjust,"mist 27"));assert(state.lowSince==firstAP);
  spin(109000);quiet();assert(pwm[D9]==35 && !strcmp(state.notice,"water-stop"));
  assert(!phone(LocalOp::Adjust,"mist 27",0,1));quiet();
  loadMa=85;assert(phone(LocalOp::Adjust,"mist 80"));quiet();assert(!strcmp(state.notice,"check-wick"));
  loadMa=175;assert(phone(LocalOp::Adjust,"mist 100"));assert(pwm[D0]==85);
  assert(phone(LocalOp::Close));quiet();assert(pwm[D9]==35);
  assert(phone(LocalOp::Join));assert(!phone(LocalOp::Adjust,"mist 1"));quiet();
  linkwifi::testingWiFi=false;
  puts("PASS direct Wi-Fi survives loss, low countdown, explicit finish, join guard, stale packet, wick");
  serial("off");quiet();assert(!pwm[D9]);
  linkwifi::portal=false;
  serial("mist 30");serial("wifi setup");assert(!linkwifi::setupAsked);serial("off");
  serial("light 50");serial("wifi setup");assert(linkwifi::setupAsked && pwm[D9]==127);
  serial("light 38");serial("off");quiet();puts("PASS phone setup interlock and independent lamp");
  push();spin(300);
  assert(state.level==30&&pwm[D0]==25&&pins[D3]&&pins[D7]&&pwm[D9]==96);
  push();spin(300);quiet();assert(!pwm[D9]);
  push();push();spin(320);quiet();assert(pwm[D9]==96);
  push(1100);quiet();assert(pwm[D9]>96);int high=pwm[D9];
  push(830);quiet();assert(pwm[D9]<high);
  push();push();spin(400);quiet();assert(!pwm[D9]);
  push(750);quiet();assert(pwm[D9]>0 && pwm[D9]<96);
  puts("PASS single, double, hold, reversal, lamp-only from off");
  serial("mist on");assert(state.level==30);
  for(int i=0;i<=100;i++){
    serial("light "+std::to_string(i));
    assert(pwm[D9]==(255*i/100) && pwm[D0]==25 && pins[D3]);
  }
  serial("light 0");assert(!pwm[D9]);
  serial("light on");assert(pwm[D9]==255);
  serial("light 65");serial("light off");serial("light on");
  assert(pwm[D9]==165);
  serial("mist off");quiet();assert(pwm[D9]==165);
  serial("mist 1");
  for(int i=1;i<=100;i++){
    serial("mist "+std::to_string(i));
    assert(state.level==i && pwm[D0]==(i*255/100+1)/3 && pins[D3] && pwm[D9]==165);
    assert(!state.lowSamples);
  }
  serial("mist 0");quiet();assert(pwm[D9]==165);
  serial("mist 1");loadMa=0;spin(380);
  assert(state.level==1&&pwm[D0]==1);
  spin(5300);quiet();
  loadMa=175;serial("mist 70");spin(5020);assert(checking&&pwm[D0]==64);
  serial("mist 43");assert(checking&&pwm[D0]==64);
  spin(400);assert(!checking&&state.level==43&&pwm[D0]==36&&pwm[D9]==165);
  serial("mist 0");quiet();
  puts("PASS PhoneDemo scale, 101 mist settings, low-level checks, level change during probe");
  serial("off");quiet();assert(!pwm[D9]);
  for(auto bad:{"light","light -1","light 101","light 20x","light 1 ","light 22222","mist onX","LIGHT 5","pass xxx","t "}){serial(bad);quiet();assert(!pwm[D9]);}
  serial("mist on"+std::string(256,'x'));quiet();
  for(auto bad:{"mist -1","mist 101","mist 2.2","mist","mist 1000","mist 7x"}){serial(bad);quiet();}
  puts("PASS 101 light settings, independent outputs, recall, malformed serial");
  for(int mA:{0,45,85,500}){
    loadMa=mA;serial("mist on");quiet();
  }
  loadMa=175;serial("light 50");serial("test");quiet();
  assert(!pwm[D9]&&!strcmp(state.notice,"probe-ok"));
  serial("light 50");serial("mist on");spin(5600);
  assert(pwm[D0]==25&&pwm[D9]==127);
  loadMa=85;spin(5500);quiet();assert(!strcmp(state.notice,"check-wick")&&pwm[D9]==127);
  loadMa=175;spin(6500);quiet();
  serial("mist on");loadMa=0;spin(380);quiet();
  loadMa=175;serial("mist on");loadMa=490;spin(380);quiet();
  loadMa=175;serial("mist on");spin(5020);assert(checking);
  serial("off");spin(500);quiet();assert(!pwm[D9]);
  puts("PASS dry, missing, and excessive current, active sampling, stop during a probe, no auto restart");
  Command cmd;bool lease=false;
  assert(decodeReply("abcd 7 1797381905 light 65","abcd",7,1797381900,cmd,lease)&&cmd.percent==65&&!lease);
  assert(decodeReply("abcd 7 1797381905 keep","abcd",7,1797381900,cmd,lease)&&lease);
  for(auto bad:{"","abcd 7 ","abcd 7 17973819","abcd 7 1807381905 mist on","abcd 7 1797381899 mist on","aaaa 7 1797381905 mist on","abcd 8 1797381905 mist on","abcd 7 1797381905 t","abcd 7 1797381905 save","abcd 7 1797381905 light 101"})
    assert(!decodeReply(bad,"abcd",7,1797381900,cmd,lease));
  send("mist on",state.revision-1);quiet();send("mist on",state.revision);assert(state.remoteMist);
  assert(decodeReply("abcd 7 1797381905 mist 100","abcd",7,1797381900,cmd,lease)&&cmd.percent==100&&!lease);
  send("mist 100",state.revision);assert(state.level==100&&pwm[D0]==85);
  send("light 100",state.revision);spin(8000);send("keep",state.revision);
  spin(620000);assert(state.level==100 && pwm[D9]==255 && !state.lowSamples && pins[D3]);
  // Align to a completed water check so the transient spans exactly two probes.
  const auto lastWet=lastCheck;
  while (lastCheck==lastWet && state.level) loop();
  loadMa=121;spin(11000);assert(state.level && state.lowSamples==2 && !state.lowSeconds(millis()));
  loadMa=175;spin(5500);assert(!state.lowSamples);
  loadMa=121;spin(16900);assert(state.lowSeconds(millis())>95);
  loadMa=175;spin(5500);assert(!state.lowSamples && !strcmp(state.notice,"running"));
  spin(125000);assert(state.level==100 && pwm[D9]==255);
  loadMa=121;spin(17000);assert(!strcmp(state.notice,"water-low"));
  const auto since=state.lowSince;
  send("mist 43",state.revision);send("light 96",state.revision);send("keep",state.revision);
  assert(!strcmp(state.notice,"water-low") && since==state.lowSince);
  spin(119950-(millis()-since));assert(state.level==43 && state.lowSeconds(millis())==1);
  const auto old=state.revision;
  spin(75);quiet();assert(pwm[D9]==244 && !strcmp(state.notice,"water-stop"));
  loadMa=175;send("mist 43",old);send("keep",state.revision);spin(130000);quiet();
  assert(pwm[D9]==244);send("mist 64",state.revision);loadMa=85;spin(5500);quiet();
  assert(!strcmp(state.notice,"check-wick") && pwm[D9]==244);
  loadMa=175;send("mist 64",state.revision);ticks+=10500;loop();quiet();
  assert(!strcmp(state.notice,"check-disc"));
  serial("off");loadMa=121;ticks=UINT32_MAX-20000;serial("t");
  spin(60000);serial("mist 65");spin(60100);
  quiet();assert(!pwm[D9]&&!strcmp(state.notice,"water-stop"));
  loadMa=175;
  puts("PASS 10+ min offline, transient and sustained low, recovery, no replay, dry stop, stalled probe and timer rollover");
  serial("light 100");loadMa=220;
  const auto beforeCal=state.revision;
  send("calibrate wet",beforeCal-1);assert(!state.calibrating());
  send("calibrate wet",beforeCal);assert(state.calibrating()&&state.calStep==1);quiet();
  send("mist on",state.revision);send("wifi setup",state.revision);serial("test");
  assert(state.calibrating()&&pwm[D9]==255);quiet();
  for (int reading:{212,224,216,228}) {
    const auto step=state.calStep;loadMa=reading;
    while (state.calibrating() && state.calStep==step) loop();
    quiet();assert(pwm[D9]==255);
  }
  assert(!strcmp(state.notice,"cal-saved") && state.wetMa==220 && state.warnMa()==165);
  assert(linkwifi::savedWet[1]==220 && !linkwifi::savedWet[0]);
  send("calibrate wet",beforeCal);assert(!state.calibrating());
  loadMa=152;serial("mist 60");serial("calibrate wet");spin(12000);
  assert(state.level==60 && !strcmp(state.notice,"water-low") && state.lowSeconds(millis()));
  loadMa=179;spin(6000);assert(!state.lowSeconds(millis()));
  loadMa=85;spin(6200);quiet();assert(!strcmp(state.notice,"check-wick"));
  for(int ma:{0,45,85,121,500}){
    loadMa=ma;serial("calibrate wet");spin(1100);
    assert(!state.calibrating()&&pwm[D9]==255&&state.wetMa==220);quiet();
  }
  loadMa=180;serial("calibrate wet");loadMa=250;spin(4500);
  assert(!strcmp(state.notice,"cal-unstable") && state.wetMa==220);quiet();
  serial("calibrate wet");push();spin(1500);quiet();assert(!strcmp(state.notice,"cal-cancel"));
  serial("calibrate wet");send("mist off",state.revision);spin(5000);
  quiet();assert(!strcmp(state.notice,"cal-cancel") && pwm[D9]==255);
  linkwifi::writeOK=false;serial("calibrate wet");spin(4600);
  assert(!strcmp(state.notice,"cal-storage") && state.wetMa==220);linkwifi::writeOK=true;
  serial("calibrate wet");pins[D8]=false;spin(600);quiet();
  assert(!strcmp(state.notice,"cal-power") && state.wetMa==0 && state.warnMa()==130);
  loadMa=160;serial("calibrate wet");spin(4400);
  assert(!strcmp(state.notice,"cal-saved")&&state.wetMa==160&&state.warnMa()==130);
  pins[D8]=true;spin(600);assert(state.wetMa==220 && state.warnMa()==165);
  profile=-1;powerOK();assert(state.wetMa==220 && pwm[D9]==255);quiet();
  for (const char *s:{"warn 129","warn 450","warn -1","warn 190.1","warn 176 ","warn 0180"})
    assert(parseCommand(s).action==Action::Invalid);
  assert(parseCommand("warn 444").warning==444);
  const auto oldRev=state.revision;
  send("warn 210",oldRev-1);send("warn 220",oldRev);assert(state.warnMa()==165);
  send("warn 180",oldRev);assert(state.warnMa()==180&&state.revision==oldRev+1);quiet();
  linkwifi::writeOK=false;send("warn 140",state.revision);linkwifi::writeOK=true;
  assert(state.warnMa()==180&&state.revision==oldRev+2);
  loadMa=174;serial("mist 60");spin(12000);
  assert(state.lowSeconds(millis())&&state.level==60);
  const auto warnSince=state.lowSince;
  send("warn 181",state.revision);assert(state.lowSince==warnSince&&state.lowSeconds(millis())&&state.level==60);
  send("warn 150",state.revision);assert(state.lowSeconds(millis())&&state.warnMa()==150);
  spin(6000);assert(!state.lowSeconds(millis())&&pwm[D9]==255);
  serial("mist off");quiet();
  pins[D8]=false;send("warn 145",state.revision);
  assert(state.wetMa==160&&state.warnMa()==130);
  send("warn 141",state.revision);assert(state.warnMa()==141);
  pins[D8]=true;spin(600);assert(state.warnMa()==150);
  loadMa=220;serial("calibrate wet");send("warn 132",state.revision);spin(4600);
  assert(state.wetMa==220&&state.warnMa()==165&&!state.warning);
  pins[D8]=false;spin(600);assert(state.warnMa()==141);
  pins[D8]=true;spin(600);assert(state.warnMa()==165&&pwm[D9]==255);
  puts("PASS adjustable warnings, both profiles, stale source, persistent low timer, write failure and recalibration");
  for (const char *s:{"cycle 2 5 60 0","cycle 2 5 60 101","cycle 5 5 60 15","cycle 1 5 60 30",
        "cycle 2 5 7201 5","cycle 2 5 60 010","cycle 2 5 60 1 extra","cycle 2 6000 7000 30"})
    assert(parseCommand(s).action==Action::Invalid);
  loadMa=215;
  const auto plan="cycle 2 5 60 38";
  send(plan,state.revision-1);assert(!state.timer.active());
  send(plan,state.revision);assert(state.timer.active()&&state.level==38&&pwm[D9]==255);
  spin(2200);quiet();assert(state.timer.active());
  send("calibrate wet",state.revision);assert(!state.calibrating());
  spin(3000);assert(state.level==38);spin(2200);quiet();
  send("mist off",state.revision);spin(5600);quiet();assert(!state.timer.active());
  send(plan,state.revision);spin(2300);loadMa=150;spin(3300);quiet();
  assert(!state.timer.active()&&!strcmp(state.notice,"check-wick"));
  loadMa=215;send(plan,state.revision);pins[D8]=false;spin(650);quiet();
  assert(!state.timer.active());pins[D8]=true;spin(600);
  ticks=UINT32_MAX-13000;send(plan,state.revision);assert(state.timer.active());
  spin(61500);quiet();assert(!state.timer.active()&&pwm[D9]==255);
  send(plan,state.revision);spin(2300);push();spin(5000);quiet();assert(!state.timer.active());
  puts("PASS offline timer, pause, stop, wick fault, power change, rollover, expiry and button");
  serial("off");loadMa=175;
  puts("PASS wet calibration, median, profile recall, power changes, lamp, cancel, active mist, stale command, unstable readings and storage failure");
  inputMv=1540;spin(2000);assert(!slept);
  serial("t");assert(state.level);pins[D8]=false;spin(550);quiet();assert(!pwm[D9]);
  spin(1500);assert(slept);
  puts("PASS USB gating, critical cell, outputs off before sleep");
}
