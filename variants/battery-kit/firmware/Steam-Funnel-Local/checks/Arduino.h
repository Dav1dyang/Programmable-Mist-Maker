#pragma once
#include <cstdint>
#include <cassert>
#include <cstdio>
#include <string>
#include <cstring>
#include <algorithm>
constexpr int D0=0,D1=1,D2=2,D3=21,D6=16,D7=17,D8=19,D9=20;
constexpr int INPUT=0, OUTPUT=1, INPUT_PULLUP=5, HIGH=1, LOW=0, LED_BUILTIN=15;
#define F(x) x
#define constrain(v,lo,hi) std::clamp(v,lo,hi)
inline bool pins[32], slept, attachOK = true;
inline int pwm[32], hz[32], mode[32], inputMv=1950, loadMa=175;
inline uint32_t ticks;
inline uint32_t millis() {return ticks;}
inline void delay(uint32_t ms){ ticks+=ms; }
inline void digitalWrite(int pin,int v){
  // Catch even short indicator pulses during a probe or level change.
  assert(pin!=LED_BUILTIN && (pin!=D7 || v==LOW));
  pins[pin]=v;
}
inline void pinMode(int pin,int m) {
  if (pin==LED_BUILTIN) assert(m==INPUT_PULLUP);
  if (pin==D7) assert(m==OUTPUT);
  mode[pin]=m;
}
inline bool digitalRead(int pin) { return pins[pin]; }
inline bool ledcAttach(int pin, int freq,int res){
  assert(pin==D0 && freq==108700 && res==8); hz[pin]=freq; return true;
}
inline bool ledcAttachChannel(int pin,int freq,int res,int ch){
  assert(pin==D9 && freq==1000 && res==8 && ch==2); hz[pin]=freq; return attachOK;
}
inline bool ledcWrite(int pin,int v) {
  assert(v>=0 && v<=255);
  if(pin==D0) assert(v<=85);
  pwm[pin]=v; return true;
}
inline int analogReadMilliVolts(int pin){assert(pin==D1);return inputMv;}
inline int analogRead(int pin){
  assert(pin==D2);
  ++ticks;
  return pins[D3] && pwm[D0] ? (pwm[D0]==10 ? std::min(25,loadMa):loadMa)*4095*3/3300 : 0;
}
struct MockSerial {
  std::string input;
  explicit operator bool() const {return true;}
  void begin(int) {}
  void flush() {}
  int available() const {return input.size();}
  int read() {int c=input[0];input.erase(0,1);return c;}
  template<class... T> void print(T...) {}
  template<class... T> void println(T...) {}
  template<class... T> void printf(T...) {}
};
inline MockSerial Serial;
