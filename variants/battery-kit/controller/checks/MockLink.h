#include "Controls.h"
constexpr int WIFI_OFF=0, WL_CONNECTED=1;
struct { int status(){return WL_CONNECTED;} void mode(int){} } WiFi;
namespace linkwifi {
struct Reply {uint32_t revision; uint32_t received; funnel::Command command; bool lease;};
inline bool enabled=false, waiting=false;
inline bool portal=false, setupAsked=false;
inline bool testingWiFi=false, pendingLocal=false;
inline funnel::LocalRequest request;
inline funnel::LocalResult answer;
inline bool takeLocal(funnel::LocalRequest &r){ if(!pendingLocal)return false; pendingLocal=false; r=request;return true; }
inline void replyLocal(funnel::LocalResult r){answer=r;}
inline uint8_t lampLevel=0;
inline uint16_t savedWet[2]={};
inline bool writeOK=true;
inline uint16_t savedWarning[2]={};
inline void loadProfile(bool usb,funnel::State &s){s.wetMa=savedWet[usb];s.warning=savedWarning[usb];}
inline bool saveProfile(bool usb,uint16_t v,uint16_t w){if(!writeOK)return false;savedWet[usb]=v;savedWarning[usb]=w;return true;}
inline void openSetup(){setupAsked=true;}
inline const char *statusText(){return "disabled";}
inline Reply reply;
inline bool configCommand(const char*){return false;}
inline void begin(){}
inline void publish(const funnel::State &,const char *,unsigned,unsigned){}
inline bool take(Reply &r){ if(!waiting) return false; r=reply; waiting=false; return true; }
}
