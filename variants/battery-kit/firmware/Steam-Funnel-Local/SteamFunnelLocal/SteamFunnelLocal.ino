// Steam Funnel Local | Battery Kit V0.4.1 | XIAO ESP32-C6
// Use the original private Wi-Fi QR, then http://192.168.4.1/.
// Mist and lamp start off. Always wet the wick before requesting mist.
// Kit button: tap to start/stop. During manual mist, tap then hold the
// second press to adjust mist. Double-tap toggles the lamp. Hold to dim.
// USB CDC on boot enabled, default 4 MB partition, erase all flash disabled.
#include <Arduino.h>
#include <math.h>
#include <MistMaker.h>
#include <esp_sleep.h>
#include "Controls.h"
#include "LocalWiFi.h"

#if !defined(ARDUINO_XIAO_ESP32C6)
#error "Choose XIAO_ESP32C6 from the Espressif esp32 boards."
#endif
#if !ARDUINO_USB_CDC_ON_BOOT
#error "Enable USB CDC On Boot. D6 and D7 are in use by the button and status LED."
#endif

using namespace funnel;
constexpr uint8_t kMistMax = 85;   // Explicit 2.6 default even with the 2.5 library
constexpr uint8_t kLampChannel = 2;
constexpr uint32_t kLampHz = 1000;
constexpr float kHighMa = 450.0f;
// V0.4.1 bring-up notes at duty 64 put the typical wet band at 130–200 mA.
// A calibration can raise the warning threshold. Dry/disc cutoffs stay fixed.
constexpr uint16_t kMinimumWetMa = kWarningFloor;
static_assert(kMinimumWetMa > MistMakerDefaults::TH_WATER_LOW_MA, "Check water thresholds");
constexpr uint32_t kCheckEvery = 5000;
constexpr uint32_t kPowerEvery = 500;

static MistMakerPins quietKitPins() {
  auto pins = MistMakerBatteryKitV041();
  pins.led = -1;  // Don't let setLevel() or a probe turn the D7 status LED on.
  return pins;
}
MistMaker kit(quietKitPins(), 108700, 8, kMistMax);
State state;
Button button;
bool ready = false;
uint32_t lastPower = 0, lastCheck = 0, sampleStart = 0;
uint32_t lastSample = 0;
uint8_t samples = 0, criticalReads = 0;
float sumMa = 0, measuredMa = 0;
bool checking = false;
const char *source = "usb";
int8_t profile = -1;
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

static void reportStatus() {
  Serial.printf("mist=%u%% light=%u%% state=%s power=%s probe=%.1fmA wet=%u warn=%u timer=%us\n",
    unsigned(state.level), unsigned(state.light ? state.brightness : 0), state.notice, source,
    measuredMa, unsigned(state.wetMa), unsigned(state.warnMa()), unsigned(state.timer.left(millis())));
}

static void stopMist(const char *reason) {
  kit.turnOff();
  checking = false;
  state.stop(reason);
  ledcWrite(D9, state.duty());
}

static bool powerOK() {
  lastPower = millis();
  const MistBatteryState b = kit.batteryState();  // D8 gates the D1 reading
  const bool usb = b == MIST_BATT_CHARGING;
  if (profile != int(usb)) {
    if (state.timer.active()) stopMist("cycle-power");
    profile = usb;
    loadProfile(usb,state);
    ++state.revision;
  }
  source = usb ? "usb" : b == MIST_BATT_LOW ? "low" : "cell";
  if (b == MIST_BATT_CRITICAL || b == MIST_BATT_UNKNOWN) {
    source = "critical";
    state.light = false;
    stopMist("battery");
    if (++criticalReads >= 3 && !kit.usbPresent()) {
      Serial.println("Battery cutoff. Connect USB and press reset.");
      local::radioOff();
      kit.shutdown();
      esp_deep_sleep_start();
    }
    return false;
  }
  criticalReads = 0;
  if (state.timer.active() && b == MIST_BATT_LOW) stopMist("cycle-power");
  return true;
}

// Initial or manual check uses the library's two calibrated probe duties.
// Its short burst ends with D3 disabled, even when no disc was found.
static bool wetCheck() {
  if (!powerOK()) return false;
  const auto sense = kit.probe();
  measuredMa = kit.lastProbeMa();
  kit.turnOff();
  if (!powerOK()) return false;
  if (!isfinite(measuredMa)) stopMist("check-disc");
  else if (measuredMa > kHighMa) stopMist("high-current");
  else if (sense == MIST_WATER_OK) return true;
  else stopMist(sense == MIST_WATER_LOW ? "check-wick" : "check-disc");
  return false;
}


// Repeat just the working-duty part of MistMaker::probe() in short slices.
// 192/255 of 85 gives 64, the library's WATER_PROBE_DUTY. Reusing the wet
// threshold directly at 85 would compare readings from different drives.
static void monitorMist() {
  const uint32_t now = millis();
  if (!state.level) return;
  if (state.lowExpired(now)) { stopMist("water-stop"); reportStatus(); return; }
  // Stop if the fixed-duty check stalls, even with the phone disconnected.
  if (now - lastCheck >= 2 * kCheckEvery) { stopMist("check-disc"); reportStatus(); return; }
  if (!checking && now - lastCheck >= kCheckEvery) {
    checking = true;
    sampleStart = lastSample = now;
    samples = 0;
    sumMa = 0;
    kit.setLevel(3 * MistMakerDefaults::WATER_PROBE_DUTY);
  }
  if (!checking) {
    if (now - lastSample >= 250) {
      lastSample = now;
      const float ma = kit.readCurrentMa(8);
      // Very low levels can draw less than the presence-test current. At those
      // levels the fixed-duty probe below still checks for a missing or dry disc.
      const bool canCheck = mistDrive(state.level) >= 3 * MistMakerDefaults::PROBE_DUTY;
      if (!isfinite(ma) || ma > kHighMa || (canCheck && ma < MistMakerDefaults::TH_DISC_PRESENT_MA)) {
        measuredMa = ma;
        stopMist(ma > kHighMa ? "high-current" : "check-disc");
        reportStatus();
      }
    }
    return;
  }
  if (now - sampleStart < 80 || now - lastSample < 10) return;
  lastSample = now;
  sumMa += kit.readCurrentMa(8);
  if (++samples < 15) return;
  measuredMa = sumMa / samples;
  checking = false;
  lastCheck = now;
  if (!isfinite(measuredMa)) stopMist("check-disc");
  else if (measuredMa > kHighMa) stopMist("high-current");
  else if (measuredMa < MistMakerDefaults::TH_DISC_DISCONN_MA) stopMist("check-disc");
  else if (measuredMa < MistMakerDefaults::TH_WATER_LOW_MA) stopMist("check-wick");
  else {
    if (state.timer.active() && measuredMa<state.warnMa()) {stopMist("check-wick");return;}
    state.waterSample(now, measuredMa < state.warnMa());
    kit.setLevel(mistDrive(state.level));
    return;
  }
  reportStatus();
}

// A gap never authorizes a later start by itself. Check the actual wick
// before each burst and drop the whole schedule on a fault or power change.
static void cycleTick(){
  const auto plan=state.timer;
  if(!plan.active())return;
  const uint32_t now=millis();
  if(!plan.left(now)){stopMist("ready");return;}
  if(plan.age(now)%plan.every>=plan.on){
    if(state.level){
      stopMist("ready");
      state.timer=plan;
    }
    return;
  }
  if(state.level||button.busy())return;
  if(!wetCheck()||!state.timer.active())return;
  if(!state.wetMa||measuredMa<state.warnMa()){stopMist("check-wick");return;}
  if(kit.buttonPressed()||!plan.left(millis())||plan.age(millis())%plan.every>=plan.on){stopMist("ready");return;}
  state.start(true,false,plan.level);
  lastCheck=lastSample=millis();
  kit.setLevel(mistDrive(plan.level));
}

static void executeCommand(Command cmd, bool remote) {
  if (!ready || cmd.action == Action::Invalid) return;
  bool pair = cmd.action == Action::Pair;
  if(pair && state.timer.active()){stopMist("ready");return;}
  if (pair) cmd.action = state.level ? Action::Off : Action::Start;
  switch (cmd.action) {
    case Action::Cycle: {
      const auto rev=state.revision;
      if (state.level||state.timer.active()||button.busy()||kit.buttonPressed()||!powerOK()||state.revision!=rev||
          !state.wetMa||!strcmp(source,"low")||state.lowSamples) return;
      state.pairedLight=false;
      stopMist("ready");
      state.timer=cmd.cycle;
      state.timer.start=millis();
      cycleTick();
      return;
    }
    case Action::Off:
      state.light = false;
      stopMist("ready");
      break;
    case Action::Stop:
      state.pairedLight = false;  // a dedicated mist switch leaves the lamp alone
      stopMist("ready");
      break;
    case Action::AdjustMist:
      // A held button may only adjust a live manual run, never start one.
      if (remote || !state.level || state.timer.active() || !cmd.percent || cmd.percent > 100) return;
      [[fallthrough]];
    case Action::Start: {
      state.timer={};
      const uint8_t percent = cmd.percent ? cmd.percent : (state.level ? state.level : kDefaultMist);
      const bool starting = !state.level;
      if (starting) {
        if (!wetCheck()) break;
        if (kit.buttonPressed()) { stopMist("ready"); break; }
        lastSample = lastCheck = millis();
      }
      state.start(remote, pair, percent);
      if (starting) state.waterSample(lastCheck, measuredMa < state.warnMa());
      // If a fixed-duty check is running, it restores the newest setting.
      if (!checking) kit.setLevel(mistDrive(state.level));
      break;
    }
    case Action::LightOn:
    case Action::LightOff:
    case Action::SetLight:
      if (!criticalReads) state.lamp(cmd);
      break;
    default: return;
  }
  ledcWrite(D9, state.duty());
}

// Only this loop drives hardware. A slow HTTP client cannot stall the safety checks.
static void servePhone() {
  local::Request r;
  if (!local::take(r)) return;
  const uint32_t now = millis();
  const auto action = r.command.action;
  const bool change = action != Action::Invalid;
  bool accepted = now - r.received < 900;
  if (change) {
    accepted = accepted && local::allowed(r, now, state.revision, button.busy(), criticalReads);
    if (accepted) {
      const uint32_t before = state.revision;
      executeCommand(r.command, true);
      accepted = state.revision != before;
    }
  }
  const uint32_t stamp = millis();
  local::reply({r.serial, state.revision, stamp, state.level,
    uint8_t(state.light ? state.brightness : 0), state.notice, source, accepted, state.lowSeconds(stamp),
    uint16_t(isfinite(measuredMa) && measuredMa > 0 ? measuredMa + 0.5f : 0),
    state.wetMa, state.warnMa(), state.timer.left(stamp), state.timer.next(stamp)});
}

// Status and emergency stop only. No USB provisioning or mist starts.
static void readSerial() {
  static char line[8];
  static unsigned used=0;
  for (int i=0; i<32 && Serial.available(); ++i) {
    const int c=Serial.read();
    if (c=='\n' || c=='\r') {
      if (used && used < sizeof line) {
        line[used]=0;
        if (!strcmp(line,"off")) executeCommand({Action::Off},false);
        if (!strcmp(line,"help")) Serial.println("Steam Funnel Local / XIAO_ESP32C6 / status or off");
        if (!strcmp(line,"status") || !strcmp(line,"off")) reportStatus();
      }
      used=0;
      return;
    }
    if (used<sizeof line) line[used++]=char(c);
    if (used==sizeof line) return;
  }
}

void setup() {
  pinMode(D3, OUTPUT); digitalWrite(D3, LOW);
  pinMode(D9, OUTPUT); digitalWrite(D9, LOW);
  // The XIAO's yellow LED sinks current on GPIO15. Leave it pulled high
  // without briefly enabling a low output. LED3 on the kit is active high.
  pinMode(LED_BUILTIN, INPUT_PULLUP);
  pinMode(D7, OUTPUT); digitalWrite(D7, LOW);
  Serial.begin(115200);
  // Let MistMaker allocate the first LEDC channel, then attach the lamp
  // separately. D9 is GPIO20 on this board, not the literal pin number 9.
  ready = kit.begin() && ledcAttachChannel(D9, kLampHz, 8, kLampChannel) && ledcWrite(D9, 0);
  if (!ready) {
    digitalWrite(D3, LOW);
    state.notice = "pwm-failed";
    Serial.println("PWM initialization failed. Both outputs disabled.");
    return;
  }
  kit.turnOff();
  if (powerOK()) local::begin();
  reportStatus();
}

void loop() {
  if (!ready) { delay(10); return; }
  if (millis() - lastPower >= kPowerEvery) powerOK();
  monitorMist();
  cycleTick();
  const Command press = button.update(kit.buttonPressed(), millis(), state);
  if (press.action != Action::Invalid) executeCommand(press, false);
  readSerial();
  servePhone();
  delay(3);
}
