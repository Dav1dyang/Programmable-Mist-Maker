#include "SteamFunnelTest.ino"
void spin(uint32_t ms){uint32_t start=millis(); do {loop();}while(millis()-start < ms);}
void send(std::string text, std::string ending="\r\n"){
  Serial.input=text+ending;
  while(Serial.available())loop();
  if(ending.empty())spin(110);
}
void quiet(){assert(mode=='0' && !pwm[D9] && !pins[D3] && !pwm[D0] && !pins[D7]);}
int main(int argc,char**){
  pins[D8]=true;
  if(argc>1)attachOK=false;
  setup();spin(400);quiet();
  if(!attachOK){
    send("both 100");quiet();assert(!ready);
    puts("PASS startup PWM failure lockout");return 0;
  }
  send("1");assert(!pwm[D0]&&pwm[D9]==96);
  spin(testMs/2+10);assert(!pwm[D0]&&pwm[D9]==255);spin(testMs/2);quiet();
  send("2","");assert(pwm[D0]==25&&!pwm[D9]);spin(testMs+10);quiet();
  send("3","\n");assert(pwm[D0]==25&&pwm[D9]==96);
  send("0");quiet();
  for(auto bad:{"100","mist 101","mist -5","mist 2.4","both 101","both 5x","mist 1000000000000000000000"}){send(bad);quiet();}
  for(int i=1;i<=100;i++){
    send("mist "+std::to_string(i));
    assert(pwm[D0]==(i*255/100+1)/3 && pins[D3] && !pwm[D9]);
  }
  send("mist 0");quiet();
  send("both 100");assert(pwm[D0]==85&&pwm[D9]==96);
  spin(testMs/2+10);assert(pwm[D0]==85&&pwm[D9]==255);
  spin(testMs/2);quiet();
  for(int ma:{0,45,85,500}){loadMa=ma;send("both 100");quiet();}
  puts("PASS startup commands, 101 mist settings, probe rejection and automatic stop");
}
