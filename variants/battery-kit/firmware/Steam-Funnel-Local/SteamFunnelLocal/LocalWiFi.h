#pragma once
#include <WiFi.h>
#include <DNSServer.h>
#include <WebServer.h>
#include <Preferences.h>
#include <esp_random.h>
#include "LocalProtocol.h"
#include "LocalPage.h"

namespace local {
static QueueHandle_t requests, replies;
static bool take(Request &r) { return requests && xQueueReceive(requests,&r,0)==pdTRUE; }
static void reply(const Snapshot &s) { xQueueOverwrite(replies,&s); }

// The Wi-Fi task may block. All output changes stay in the Arduino loop.
static bool transact(Request &r, Snapshot &result) {
  static uint32_t nextId=0;
  r.serial=++nextId;
  r.received=millis();
  if (xQueueSend(requests,&r,0)!=pdTRUE) return false;
  while (millis()-r.received < 1600) {
    if (xQueueReceive(replies,&result,pdMS_TO_TICKS(25)) && result.serial==r.serial) return true;
  }
  return false;
}

static void worker(void *) {
  const IPAddress ip(192,168,4,1);
  char nonce[33];
  snprintf(nonce,sizeof nonce,"%08lx%08lx%08lx%08lx",(unsigned long)esp_random(),
           (unsigned long)esp_random(),(unsigned long)esp_random(),(unsigned long)esp_random());
  DNSServer dns;
  dns.start(53,"*",ip);
  WebServer http(ip,80);
  const char *headers[]={"X-Funnel","Origin"};
  http.collectHeaders(headers,2);
  auto ownHost=[&](){ return http.hostHeader()=="192.168.4.1" || http.hostHeader()=="192.168.4.1:80"; };
  auto redirect=[&](){
    http.sendHeader("Location","http://192.168.4.1/");
    http.send(302,"text/plain","Open http://192.168.4.1/");
  };
  auto json=[&](int code,const char *data){
    http.sendHeader("Cache-Control","no-store");
    http.sendHeader("X-Content-Type-Options","nosniff");
    http.send(code,"application/json",data);
  };
  http.on("/", HTTP_GET, [&](){
    if (!ownHost()) { redirect(); return; }
    http.sendHeader("Cache-Control","no-store");
    http.sendHeader("Content-Encoding","gzip");
    http.sendHeader("Content-Security-Policy","default-src 'none'; connect-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    http.send_P(200,"text/html; charset=utf-8",(const char*)localPage,sizeof localPage);
  });
  auto state=[&](){
    if (!ownHost()) { json(403,"{}"); return; }
    Request r{};
    if (http.method()==HTTP_POST) {
      const String origin=http.header("Origin");
      if ((origin.length() && origin!="http://192.168.4.1") || http.header("X-Funnel")!=nonce) {
        json(403,"{}"); return;
      }
      const String cmd=http.arg("set");
      if (!cmd.length() || cmd.length()>32 || strlen(cmd.c_str())!=cmd.length() ||
          !number(http.arg("revision").c_str(),r.revision) || !number(http.arg("seen").c_str(),r.seen)) {
        json(400,"{}"); return;
      }
      r.command=funnel::parseCommand(cmd.c_str());
      if (r.command.action==funnel::Action::Invalid) { json(400,"{}"); return; }
    }
    Snapshot s{};
    if (!transact(r,s)) { json(503,"{}"); return; }
    char body[420];
    const int n=snprintf(body,sizeof body,
      "{\"nonce\":\"%s\",\"revision\":%lu,\"stamp\":%lu,\"mist\":%u,\"light\":%u,"
      "\"notice\":\"%s\",\"power\":\"%s\",\"low\":%u,\"probe\":%u,"
      "\"wet\":%u,\"warning\":%u,\"left\":%u,\"next\":%u}",
      nonce,(unsigned long)s.revision,(unsigned long)s.stamp,unsigned(s.mist),unsigned(s.light),
      s.notice,s.power,unsigned(s.low),unsigned(s.probe),unsigned(s.wet),unsigned(s.warning),
      unsigned(s.left),unsigned(s.next));
    if (n<0 || n>=int(sizeof body)) { json(500,"{}"); return; }
    json(s.accepted?200:409,body);
  };
  http.on("/state",HTTP_GET,state);
  http.on("/state",HTTP_POST,state);
  http.onNotFound([&](){
    if (http.method()==HTTP_GET) redirect();
    else json(404,"{}");
  });
  http.begin();
  Serial.println("Join Steam-Funnel-C6 and open http://192.168.4.1/");
  for (;;) { http.handleClient(); delay(4); }
}

static void radioOff() { WiFi.mode(WIFI_OFF); }

static void begin() {
  // Reuse the existing code 1 Wi-Fi credential, never the cloud or router keys.
  Preferences saved;
  char pin[21]={};
  if (saved.begin("steam",true)) {
    saved.getString("pin",pin,sizeof pin);
    saved.end();
  }
  if (strlen(pin)!=20 || strspn(pin,"0123456789abcdef")!=20) {
    Serial.println("Missing saved setup password. Local Wi-Fi disabled.");
    return;
  }
  requests=xQueueCreate(1,sizeof(Request));
  replies=xQueueCreate(1,sizeof(Snapshot));
  WiFi.persistent(false);
  const IPAddress ip(192,168,4,1);
  const bool up=requests && replies && WiFi.mode(WIFI_AP) &&
    WiFi.softAPConfig(ip,ip,IPAddress(255,255,255,0)) &&
    WiFi.softAP("Steam-Funnel-C6",pin,1,false,1,WIFI_AUTH_WPA2_PSK);
  memset(pin,0,sizeof pin);
  if (!up || xTaskCreate(worker,"DirectWiFi",12288,nullptr,1,nullptr)!=pdPASS) {
    WiFi.mode(WIFI_OFF);
    Serial.println("Could not start local Wi-Fi. Use the kit button.");
  }
}
} // namespace local
