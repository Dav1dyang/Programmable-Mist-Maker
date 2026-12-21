#pragma once

// Only the private setup network accepts inbound HTTP. Normal control uses TLS.
// The Wi-Fi task can block on DNS or TLS without blocking the physical button,
// the battery checks, or either of the hardware timers.
#include <Arduino.h>
#include <WiFi.h>
#include <DNSServer.h>
#include <WebServer.h>
#include <Preferences.h>
#include <esp_crt_bundle.h>
#include <esp_http_client.h>
#include <esp_transport_ws.h>
#include <esp_transport_ssl.h>
#include <esp_random.h>
#include <time.h>
#include "Controls.h"

namespace linkwifi {
struct Config {
  char ssid[33], pass[65], host[96], key[65];
};
struct Reply {
  uint32_t revision;
  uint32_t received;
  funnel::Command command;
  bool lease;
};
struct Report {
  uint32_t revision;
  uint16_t interval;
  char json[448];
};
static QueueHandle_t toNetwork, toBoard;
static char bootId[17];
static Config config = {};
static bool enabled = false;
static char setupPin[21] = {};
static volatile bool portal = false;
static volatile bool testingWiFi = false;
// One atomic NVS value per power source. Low word = wet reference, high
// word = warning override (zero uses the default). Read old profiles in place.
static void loadProfile(bool usb,funnel::State &s) {
  s.wetMa=s.warning=0;
  Preferences p;
  if (!p.begin("funnel-sense",true)) return;
  const uint32_t value=p.getUInt(usb?"senseUsb":"senseCell",0);
  const uint16_t reading=value ? uint16_t(value) : p.getUShort(usb?"wetUsb":"wetCell",0);
  p.end();
  if (reading>=funnel::kWarningFloor && reading<=450) {
    s.wetMa=reading;
    if (funnel::validWarning(reading,value>>16)) s.warning=value>>16;
  }
}
static bool saveProfile(bool usb,uint16_t wet,uint16_t warning) {
  Preferences p;
  if (!p.begin("funnel-sense",false)) return false;
  const char *key=usb?"senseUsb":"senseCell";
  const uint32_t value=(uint32_t(warning)<<16)|wet;
  const bool ok=p.putUInt(key,value)==sizeof value && p.getUInt(key,0)==value;
  p.end();
  return ok;
}
#include "PhoneSetup.h"
// Written by the Wi-Fi task, read by USB status. No credentials in diagnostics.
static volatile int relayStatus = 0;
static volatile bool socketLive=false;
static volatile uint32_t lastResponse = 0;
static const char *statusText() {
  if (portal) return testingWiFi ? "testing-wifi" : "phone-setup";
  if (!enabled) return "disabled";
  if (WiFi.status() != WL_CONNECTED) return "joining";
  if (time(nullptr) < 1700000000) return "clock";
  if (relayStatus == 401 || relayStatus == 403) return "auth-error";
  if (relayStatus < 0) return "https-error";
  if (!relayStatus || millis() - lastResponse > 25000) return "waiting";
  if (socketLive) return "push";
  return relayStatus == 204 ? "idle" : relayStatus == 200 ? "connected" : "server-error";
}

// Stage all four values in RAM, then save as one record. Changing only the
// host must never send an existing credential to a different endpoint.
static bool configCommand(const char *line) {
  static Config draft = {};
  auto set = [](char *dest, size_t size, const char *value) {
    memset(dest, 0, size);
    if (!*value || strlen(value) >= size) { Serial.println("Invalid length."); return; }
    strcpy(dest, value);
    Serial.println("Staged in RAM.");
  };
  if (!strncmp(line, "ssid ", 5)) set(draft.ssid, sizeof draft.ssid, line + 5);
  else if (!strncmp(line, "pass ", 5)) set(draft.pass, sizeof draft.pass, line + 5);
  else if (!strncmp(line, "host ", 5)) set(draft.host, sizeof draft.host, line + 5);
  else if (!strncmp(line, "key ", 4)) set(draft.key, sizeof draft.key, line + 4);
  else if (!strncmp(line, "provision ", 10)) {
    // First-time USB binding, with no home network name or password.
    const char *pin=line+10;
    if (enabled || portal || config.ssid[0] || strlen(pin)!=20 || strlen(draft.key)<32 ||
        strcmp(draft.host,"steam-funnel.vercel.app") || strspn(pin,"0123456789abcdef")!=20 ||
        strspn(draft.key,"0123456789abcdefABCDEF")!=strlen(draft.key)) {
      Serial.println("Check first-time setup values."); return true;
    }
    draft.ssid[0]=draft.pass[0]=0;
    Preferences p;
    bool ok=p.begin("steam",false) && p.putString("pin",pin)==20 &&
            p.putBytes("wifi",&draft,sizeof draft)==sizeof draft;
    p.end();
    memset(&draft,0,sizeof draft);
    if (ok) { Serial.println("Phone setup ready."); delay(150); ESP.restart(); }
    else Serial.println("Storage failed.");
  }
  else if (!strcmp(line, "save") || !strcmp(line, "forget")) {
    const bool save = !strcmp(line, "save");
    if (save) {
      const size_t n = strlen(draft.key);
      bool valid = draft.ssid[0] && strlen(draft.pass) >= 8 && strlen(draft.pass) <= 63
        && strchr(draft.host, '.') && n >= 32;
      for (const char *p = draft.key; *p; ++p) valid &= isxdigit((unsigned char)*p) != 0;
      for (const char *p = draft.host; *p; ++p)
        valid &= isalnum((unsigned char)*p) || *p == '-' || *p == '.';
      if (!valid) {
        Serial.println("Stage ssid, pass (8-63), host (DNS name) and key (32-64 hex) before save.");
        return true;
      }
    }
    Preferences prefs;
    bool ok = prefs.begin("steam", false);
    if (ok) {
      ok = save ? prefs.putBytes("wifi", &draft, sizeof draft) == sizeof draft : prefs.clear();
      prefs.end();
    }
    memset(&draft, 0, sizeof draft);
    if (ok) { Serial.println("Restarting."); delay(60); ESP.restart(); }
    else Serial.println("Storage failed. Settings unchanged.");
  } else return false;
  return true;
}

struct Body {
  char text[96];
  size_t used;
  bool invalid;
};

static esp_err_t receive(esp_http_client_event_t *event) {
  if (event->event_id == HTTP_EVENT_ON_DATA) {
    auto &body = *static_cast<Body *>(event->user_data);
    if (event->data_len < 0 || body.used + event->data_len >= sizeof body.text
        || memchr(event->data, 0, event->data_len)) {
      body.invalid = true;
      return ESP_FAIL;
    }
    memcpy(body.text + body.used, event->data, event->data_len);
    body.used += event->data_len;
    body.text[body.used] = '\0';
  }
  return ESP_OK;
}

// Called only with an active viewer. Never block the main control loop or
// keep two TLS sessions open. A missed heartbeat falls back to HTTPS.
static bool streamLoop(esp_transport_handle_t ws) {
  uint32_t sentAt=0, seenAt=millis(), lastRev=0;
  bool first=true;
  Report report;
  while(WiFi.status()==WL_CONNECTED && millis()-seenAt<6400) {
    if (!xQueuePeek(toNetwork,&report,0)) return false;
    if(first||lastRev!=report.revision||millis()-sentAt>=report.interval) {
      const int len=strlen(report.json);
      if(esp_transport_ws_send_raw(ws,ws_transport_opcodes_t(WS_TRANSPORT_OPCODES_TEXT|WS_TRANSPORT_OPCODES_FIN),
             report.json,len,1400)!=len) return false;
      sentAt=millis(); lastRev=report.revision;first=false;
    }
    const int n=esp_transport_poll_read(ws,65);
    if(n<0)return false;
    if(!n)continue;
    char line[96]={};
    const int count=esp_transport_read(ws,line,sizeof(line)-1,1000);
    if(count<=0 || count!=esp_transport_ws_get_read_payload_len(ws) ||
       esp_transport_ws_get_read_opcode(ws)!=WS_TRANSPORT_OPCODES_TEXT ||
       !esp_transport_ws_get_fin_flag(ws)||memchr(line,0,count))return false;
    if(!strcmp(line,"idle"))return true;
    Reply r={report.revision,millis(),{},false};
    if(!funnel::decodeReply(line,bootId,report.revision,time(nullptr),r.command,r.lease)) {
      // A delayed acknowledgement of the previous revision can be ignored.
      continue;
    }
    lastResponse=seenAt=millis();socketLive=true;relayStatus=200;
    if(!r.lease)xQueueOverwrite(toBoard,&r);
  }
  return false;
}
static bool stream(const char *auth){
  auto tls=esp_transport_ssl_init();
  if(!tls)return false;
  esp_transport_ssl_crt_bundle_attach(tls,esp_crt_bundle_attach);
  auto ws=esp_transport_ws_init(tls);
  bool idle=false;
  if(ws){
    esp_transport_ws_config_t opts={};
    opts.ws_path="/api/funnel/live";
    opts.auth=auth;
    if(esp_transport_ws_set_config(ws,&opts)==ESP_OK&&esp_transport_connect(ws,config.host,443,3400)==0)
      idle=streamLoop(ws);
    socketLive=false;
    esp_transport_close(ws);
    esp_transport_destroy(ws);
  }
  esp_transport_destroy(tls);
  return idle;
}

static void worker(void *) {
  WiFi.persistent(false);
  WiFi.setAutoReconnect(false);
  if (!portal) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(config.ssid, config.pass);
    const uint32_t start = millis();
    while (WiFi.status() != WL_CONNECTED && millis()-start < 20000) delay(150);
    if (WiFi.status() != WL_CONNECTED && setupPin[0] && localInput && localOutput) {
      WiFi.disconnect(true);
      portal = true;
    }
  }
  if (portal) {
    setupWorker();
    testingWiFi = false;
    if (!config.ssid[0]) {
      WiFi.mode(WIFI_OFF);
      enabled = false;
      portal = false;
      Serial.println("Setup closed. Send wifi setup to retry.");
      vTaskDelete(nullptr);
      return;
    }
    if (WiFi.status() != WL_CONNECTED) {
      WiFi.mode(WIFI_STA);
      WiFi.begin(config.ssid, config.pass);
    }
    portal = false;
  }
  WiFi.setSleep(WIFI_PS_MIN_MODEM);
  WiFi.setAutoReconnect(true);
  configTime(0, 0, "pool.ntp.org", "time.cloudflare.com");
  char url[150], auth[80];
  snprintf(url, sizeof url, "https://%s/api/funnel/sync", config.host);
  snprintf(auth, sizeof auth, "Bearer %s", config.key);
  Body body = {};
  esp_http_client_config_t options = {};
  options.url = url;
  options.method = HTTP_METHOD_POST;
  options.timeout_ms = 3500;
  options.crt_bundle_attach = esp_crt_bundle_attach;
  options.disable_auto_redirect = true;
  options.user_data = &body;
  options.event_handler = receive;
  auto client = esp_http_client_init(&options);
  if (!client) {
    Serial.println("Wi-Fi client unavailable. Local control only.");
    vTaskDelete(nullptr);
    return;
  }
  esp_http_client_set_header(client, "Content-Type", "application/json");
  esp_http_client_set_header(client, "Authorization", auth);
  Report report;
  uint32_t lastTry = millis();
  bool active = false;
  uint32_t failedAt=0,backoff=0,errors=0;
  for (;;) {
    if (WiFi.status() != WL_CONNECTED || time(nullptr) < 1700000000 ||
        !xQueuePeek(toNetwork, &report, 0)) {
      if (WiFi.status() != WL_CONNECTED && millis() - lastTry >= 20000) {
        lastTry = millis();
        WiFi.reconnect();
      }
      delay(500);
      continue;
    }
    if (active && (!backoff||millis()-failedAt>=backoff)) {
      esp_http_client_close(client);
      const uint32_t started=millis();
      if(stream(auth)){
        active=false;backoff=0;relayStatus=204;lastResponse=millis();
        delay(15000);
      }else{
        failedAt=millis();
        backoff=millis()-started>30000?1500:!backoff?15000:backoff>=60000?120000:backoff*2;
      }
      continue;
    }
    body = {};
    esp_http_client_set_header(client, "X-Funnel-Mode", active ? "live" : "idle");
    esp_http_client_set_post_field(client, report.json, strlen(report.json));
    const uint32_t sent = millis();
    const esp_err_t result = esp_http_client_perform(client);
    const int code = result == ESP_OK && !body.invalid ? esp_http_client_get_status_code(client) : -1;
    relayStatus = code;
    lastResponse = millis();
    if (result != ESP_OK || body.invalid || (code != 200 && code != 204)) {
      esp_http_client_close(client);
      if(++errors>=3)active=false;
      delay(code == 401 || code == 403 ? 60000 : active ? 2200 : errors>=5 ? 60000 : 15000);
      continue;
    }
    errors=0;
    // A 204 or a keep reply changes only polling. A 200 is fresh only for this boot and
    // this exact revision. The relay can only issue whitelisted operations.
    active = false;
    if (code == 200 && millis() - sent < 4000) {
      Reply r = {report.revision, millis(), {}, false};
      if (funnel::decodeReply(body.text, bootId, report.revision, time(nullptr), r.command, r.lease)) {
        if (!r.lease) xQueueOverwrite(toBoard, &r);
        active = true;
      } else relayStatus = -1;
    }
    // Sleep between idle checks, but report a button press or acknowledgement
    // promptly. Neither sleep nor a network failure blocks the control loop.
    const uint32_t rest = millis(), interval = active ? (!backoff||millis()-failedAt>=backoff ? 1 : 750) : 15000;
    Report next;
    do {
      delay(active ? 40 : 250);
      if (active && xQueuePeek(toNetwork, &next, 0) && next.revision != report.revision) break;
    } while (millis() - rest < interval);
  }
}

static void begin() {
  Preferences prefs;
  if (!prefs.begin("steam", false)) return;
  const bool configured = prefs.getBytesLength("wifi") == sizeof config &&
                          prefs.getBytes("wifi", &config, sizeof config) == sizeof config;
  prefs.getString("pin",setupPin,sizeof setupPin);
  const bool requested=prefs.getBool("portal",false);
  if(requested)prefs.remove("portal");
  const uint8_t previousLamp=prefs.getUChar("resume",0);
  if(previousLamp)prefs.remove("resume");
  // Restore only a deliberate Wi-Fi setup restart, never a normal power-up.
  if(esp_reset_reason()==ESP_RST_SW && previousLamp<=100)lampLevel=previousLamp;
  prefs.end();
  if (!configured) return;
  // Holding the button across reset also works when the previous router is gone.
  if (setupPin[0]) {
    localInput = xQueueCreate(1, sizeof(funnel::LocalRequest));
    localOutput = xQueueCreate(1, sizeof(funnel::LocalResult));
    portal = localInput && localOutput && (!config.ssid[0] || requested || digitalRead(D6)==HIGH);
  }
  if (!config.ssid[0] && !portal) return;
  snprintf(bootId, sizeof bootId, "%08lx%08lx", (unsigned long)esp_random(), (unsigned long)esp_random());
  toNetwork = xQueueCreate(1, sizeof(Report));
  toBoard = xQueueCreate(1, sizeof(Reply));
  enabled = toNetwork && toBoard &&
            xTaskCreate(worker, "FunnelWiFi", 16384, nullptr, 1, nullptr) == pdPASS;
  if (!enabled) { portal=false; Serial.println("Wi-Fi task failed. Local control only."); }
}

static void publish(const funnel::State &s, const char *power, unsigned mv, unsigned ma) {
  if (!enabled) return;
  Report r = {};
  r.revision = s.revision;
  const auto &plan=s.timer;
  const auto now=millis();
  r.interval=s.calibrating()?500:plan.active()||s.lowSamples?950:2300;
  snprintf(r.json, sizeof r.json,
    "{\"boot\":\"%s\",\"revision\":%lu,\"mist\":%s,\"level\":%u,\"light\":%s,\"brightness\":%u,"
    "\"remoteMist\":%s,\"notice\":\"%s\",\"power\":\"%s\",\"cellMv\":%u,\"probeMa\":%u,\"lowSeconds\":%u,"
    "\"wetMa\":%u,\"warnMa\":%u,\"calStep\":%u,\"warnAdjust\":true,\"cycle\":[%u,%u,%u,%u,%u,%u]}",
    bootId, (unsigned long)s.revision, s.level ? "true" : "false", unsigned(s.level), s.light ? "true" : "false",
    unsigned(s.brightness), s.remoteMist ? "true" : "false", s.notice, power, mv, ma, unsigned(s.lowSeconds(millis())),
    unsigned(s.wetMa),unsigned(s.warnMa()),unsigned(s.calStep),unsigned(plan.on),unsigned(plan.every),
    unsigned(plan.total),unsigned(plan.level),unsigned(plan.next(now)),unsigned(plan.left(now)));
  xQueueOverwrite(toNetwork, &r);
}

static bool take(Reply &r) {
  return enabled && xQueueReceive(toBoard, &r, 0) == pdTRUE;
}
}  // namespace linkwifi
