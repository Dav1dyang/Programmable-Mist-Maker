#pragma once
#include "LocalProtocol.h"
struct Preferences {
  bool begin(const char* name,bool readOnly) {
    assert(!strcmp(name,"funnel-sense") && readOnly);
    return true;
  }
  uint32_t getUInt(const char* key,uint32_t) {
    if(!strcmp(key,"senseUsb")) return 238u;
    assert(!strcmp(key,"senseCell"));
    return 236u | (180u<<16);
  }
  uint16_t getUShort(const char*,uint16_t) { return 0; }
  void end() {}
};
namespace local {
inline Request request;
inline Snapshot answer;
inline bool present=false, started=false;
inline bool take(Request &r) {
  if(!present) return false;
  present=false; r=request; return true;
}
inline void reply(Snapshot s){ answer=s; }
inline void begin(){ started=true; }
inline void radioOff(){ started=false; }
}
