#pragma once
// Included inside linkwifi. The site requests a setup window, never a password.
// Only the board on its own WPA2 network serves the setup form.
static volatile uint8_t lampLevel=0;
static void resumeAfterSetup(){
  Preferences p;
  if(p.begin("steam",false)){
    if(lampLevel)p.putUChar("resume",lampLevel);
    p.end();
  }
  delay(80);ESP.restart();
}
static void openSetup(){
  if(!setupPin[0] || portal)return;
  Preferences p;
  const bool ok=p.begin("steam",false) && p.putBool("portal",true);
  p.end();
  if(ok)resumeAfterSetup();
}


#include "PortalPage.h"
static QueueHandle_t localInput, localOutput;
static bool takeLocal(funnel::LocalRequest &r) {
  return localInput && xQueueReceive(localInput,&r,0);
}
static void replyLocal(const funnel::LocalResult &r) {
  xQueueOverwrite(localOutput,&r);
}
static bool transact(funnel::LocalOp op, funnel::Command command, uint32_t revision,
                     funnel::LocalResult &result) {
  static uint32_t seq = 0;
  funnel::LocalRequest req{op,command,++seq,millis(),revision};
  if (xQueueSend(localInput,&req,0) != pdTRUE) return false;
  while (millis()-req.received < 1600) {
    if (xQueueReceive(localOutput,&result,pdMS_TO_TICKS(30)) && result.serial==seq) return true;
  }
  return false;
}

static bool validField(const String &s,size_t min,size_t max){
  if(s.length()<min || s.length()>max) return false;
  for(size_t i=0; i<s.length(); ++i) if((uint8_t)s[i]<32 || s[i]==127) return false;
  return true;
}

// Serve only on the private AP. STA is enabled for scans but joins a router
// only after both the form server and captive DNS have been shut down.
static void setupWorker(){
  using namespace funnel;
  const IPAddress ip(192,168,4,1);
  bool retry=false;
  for (;;) {
    testingWiFi=false;
    WiFi.mode(WIFI_AP_STA);
    if(!WiFi.softAP("Steam-Funnel-C6",setupPin,1,false,1)) break;
    Config candidate=config;
    bool submit=false, cancel=false;
    {
      DNSServer dns;
      dns.start(53,"*",ip);
      WebServer http(ip,80);
      char nonce[33];
      snprintf(nonce,sizeof nonce,"%08lx%08lx%08lx%08lx",
        (unsigned long)esp_random(),(unsigned long)esp_random(),
        (unsigned long)esp_random(),(unsigned long)esp_random());
      uint32_t activity=millis();
      auto ownHost=[&](){return http.hostHeader()=="192.168.4.1" || http.hostHeader()=="192.168.4.1:80";};
      auto redirect=[&](){
        http.sendHeader("Location","http://192.168.4.1/");
        http.send(302,"text/plain","Open 192.168.4.1");
      };
      auto reply=[&](int code,const String &body) {
        http.sendHeader("Cache-Control","no-store");
        http.sendHeader("X-Content-Type-Options","nosniff");
        http.send(code,"application/json; charset=utf-8",body);
      };
      auto authorized=[&]() {
        if(ownHost() && http.hasArg("nonce") && http.arg("nonce")==nonce) return true;
        reply(403,"{}");return false;
      };
      http.on("/",HTTP_GET,[&](){
        if(!ownHost()){redirect();return;}
        http.sendHeader("Cache-Control","no-store");
        http.sendHeader("Content-Encoding","gzip");
        http.sendHeader("Content-Security-Policy","default-src 'none'; script-src 'unsafe-inline'; font-src data:; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
        http.send_P(200,"text/html; charset=utf-8",(const char*)portalGz,sizeof portalGz);
      });
      http.on("/info",HTTP_GET,[&](){
        if(!ownHost()){reply(403,"{}");return;}
        activity=millis();
        reply(200,String("{\"nonce\":\"")+nonce+"\",\"retry\":"+(retry?"true":"false")+"}");
      });
      http.on("/scan",HTTP_POST,[&](){
        if(!authorized()) return;
        int n=WiFi.scanComplete();
        if (http.arg("refresh")=="1" && n!=WIFI_SCAN_RUNNING) {
          WiFi.scanDelete(); n=WiFi.scanNetworks(true,false,false,180);
        }
        if(n==WIFI_SCAN_RUNNING){reply(202,"{}");return;}
        String nets="[";
        for (int i=0;i<n && i<40;i++) {
          const String s=WiFi.SSID(i);
          if (!validField(s,1,32)) continue;
          if (nets.length()>1) nets+=',';
          nets+='"';
          for (size_t j=0;j<s.length();j++){
            if (s[j]=='"' || s[j]=='\\') nets+='\\';
            nets+=s[j];
          }
          nets+='"';
        }
        reply(200,nets+"]");
      });
      http.on("/state",HTTP_POST,[&](){
        if(!authorized()) return;
        const String value=http.arg("set");
        const Command cmd=parseCommand(value.c_str());
        const bool adjust=value.length()!=0;
        if (adjust && cmd.action!=Action::SetLight && cmd.action!=Action::LightOff &&
            cmd.action!=Action::Start && cmd.action!=Action::Stop) {reply(400,"{}");return;}
        LocalResult r{};
        const LocalOp op=adjust?LocalOp::Adjust:LocalOp::Read;
        if(!transact(op,cmd,strtoul(http.arg("revision").c_str(),nullptr,10),r)) {reply(503,"{}");return;}
        if (adjust || r.level || http.arg("touch")=="1") activity=millis();
        char out[144];
        snprintf(out,sizeof out,"{\"revision\":%lu,\"mist\":%u,\"light\":%u,\"notice\":\"%s\",\"lowSeconds\":%u}",
                 (unsigned long)r.revision,unsigned(r.level),unsigned(r.lamp),r.notice,unsigned(r.lowSeconds));
        reply(r.accepted?200:409,out);
      });
      http.on("/join",HTTP_POST,[&](){
        if(!authorized())return;
        activity=millis();
        const String ssid=http.arg("ssid"), pass=http.arg("pass");
        if(!validField(ssid,1,32) || !validField(pass,8,63)){
          reply(422,"{}");return;
        }
        LocalResult r{};
        if (!transact(LocalOp::Join,{},0,r) || !r.accepted) {
          testingWiFi=false;reply(409,"{}");return;
        }
        ssid.toCharArray(candidate.ssid,sizeof candidate.ssid);
        pass.toCharArray(candidate.pass,sizeof candidate.pass);
        submit=true;
        reply(200,"{}");
      });
      http.on("/cancel",HTTP_POST,[&](){
        if(!authorized())return;
        LocalResult closed{};
        if(!transact(LocalOp::Close,{},0,closed) || !closed.accepted) {reply(503,"{}");return;}
        cancel=true;reply(200,"{}");
      });
      http.onNotFound(redirect);
      http.begin();
      WiFi.scanNetworks(true,false,false,180);
      Serial.println("Phone setup active at 192.168.4.1. 10 minute idle limit.");
      while(!submit && !cancel && millis()-activity<600000){
        http.handleClient(); delay(4);
      }
      // Idle expiry only closes Wi-Fi. Explicit finish stopped mist in /cancel.
      delay(750);
      http.stop();
      dns.stop();
      WiFi.scanDelete();
    }
    WiFi.softAPdisconnect(true);
    if (!submit) break;
    WiFi.mode(WIFI_STA);
    WiFi.begin(candidate.ssid,candidate.pass);
    const uint32_t attempt=millis();
    while(WiFi.status()!=WL_CONNECTED && millis()-attempt<20000) delay(150);
    if(WiFi.status()==WL_CONNECTED){
      Preferences p;
      const bool ok=p.begin("steam",false) && p.putBytes("wifi",&candidate,sizeof candidate)==sizeof candidate;
      p.end();
      if(ok){
        config=candidate;
        memset(&candidate,0,sizeof candidate);
        Serial.println("Wi-Fi joined. Starting controller.");
        return;
      }
    }
    WiFi.disconnect(true);
    memset(&candidate,0,sizeof candidate);
    retry=true;
    Serial.println("Join failed. Reopening setup. Saved network unchanged.");
  }
}

