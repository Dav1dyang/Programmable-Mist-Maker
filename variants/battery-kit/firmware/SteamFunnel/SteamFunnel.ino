// NYC Steam Funnel | Illuminated v15 and tool-free V2
// ByProduct Lab Battery Kit V0.4.1, XIAO ESP32-C6, Arduino-ESP32 3.3.10.
// Install MistMaker 2.5.0 or 2.6.0. No network setup needed to use the button.
// J8.3 (D9) -> 470 ohm -> #6154 tab with hole. Other tab -> J8.6 (GND).
// Keep the resistor in circuit even at low brightness. Use a wet wick for mist.
//
// One tap: mist + light. Double tap: lamp only. Hold: dim / brighten.
// Serial Monitor: 115200, Newline. Send help to see all controls.
#include <Arduino.h>
#include <math.h>
#include <MistMaker.h>
#include <esp_sleep.h>
#include "Controls.h"
#include "FunnelLink.h"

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

MistMaker kit(MistMakerBatteryKitV041(), 108700, 8, kMistMax);
State state;
Button button;
bool ready = false;
uint32_t lastPower = 0, lastCheck = 0, sampleStart = 0;
uint32_t lastSample = 0;
uint8_t samples = 0, criticalReads = 0;
float sumMa = 0, measuredMa = 0;
bool checking = false;
const char *source = "usb";
unsigned cellMv = 0;
int8_t profile = -1;
uint16_t wetSamples[5] = {};
uint32_t calStarted = 0, calLast = 0;

static void status() {
  Serial.printf("mist=%u%% light=%s brightness=%u%% D9=%u/255 state=%s power=%s ",
      unsigned(state.level), state.light ? "on" : "off", unsigned(state.brightness),
      unsigned(state.duty()), state.notice, source);
  if (cellMv) Serial.printf("cell=%umV ", cellMv);
  Serial.printf("cycle=%u probe=%.1fmA lowSeconds=%u wetMa=%u warnMa=%u warnAdjust=1 calStep=%u wifi=%s relay=%s\n",unsigned(state.timer.left(millis())),
      measuredMa, unsigned(state.lowSeconds(millis())),unsigned(state.wetMa),unsigned(state.warnMa()),unsigned(state.calStep),
      !linkwifi::enabled ? "disabled" : WiFi.status() == WL_CONNECTED ? "joined" : "joining",
      linkwifi::statusText());
}

static void showHelp() {
  Serial.printf("Steam Funnel / MistMaker %s / XIAO_ESP32C6\n", MISTMAKER_VERSION);
  Serial.println("mist 0..100 | mist on (30%) | mist off | light 0..100 | light on | light off | off");
  Serial.println("100% mist = 85/255 PWM. Disconnecting leaves both settings in effect.");
  Serial.println("t = both | test = wet-disc check with light off | status | help");
  Serial.println("calibrate wet = 5 brief checks with full cup and soaked wick. Cancel with mist off.");
  Serial.println("warn N = save warning in mA for this power source, 130 up to wetMa minus 1.");
  Serial.println("Optional Wi-Fi setup when off: ssid, pass, host, key, save. See README.");
  Serial.println("wifi setup = open the private phone setup network when mist is off.");
  Serial.println("Keep watch. 2 min of sustained low readings stops mist. Dry readings stop it sooner.");
}

static void stopMist(const char *reason) {
  kit.turnOff();
  checking = false;
  state.stop(reason);
  linkwifi::lampLevel = state.light ? state.brightness : 0;
  ledcWrite(D9, state.duty());
}

static bool powerOK() {
  lastPower = millis();
  const MistBatteryState b = kit.batteryState();  // D8 gates the D1 reading
  const bool usb = b == MIST_BATT_CHARGING;
  if (profile != int(usb)) {
    if (state.timer.active()) stopMist("cycle-power");
    if (state.calibrating()) stopMist("cal-power");
    else if (!strncmp(state.notice,"cal-",4)) state.notice="ready";
    profile = usb;
    linkwifi::loadProfile(usb,state);
    ++state.revision;
  }
  cellMv = usb ? 0 : unsigned(kit.readBatteryVolts() * 1000 + 0.5f);
  source = usb ? "usb" : b == MIST_BATT_LOW ? "low" : "cell";
  if (b == MIST_BATT_CRITICAL || b == MIST_BATT_UNKNOWN) {
    source = "critical";
    state.light = false;
    stopMist("battery");
    if (++criticalReads >= 3 && !kit.usbPresent()) {
      Serial.println("Battery cutoff. Connect USB and press reset.");
      if (linkwifi::enabled) WiFi.mode(WIFI_OFF);
      kit.shutdown();
      esp_deep_sleep_start();
    }
    return false;
  }
  criticalReads = 0;
  if (state.calibrating() && b == MIST_BATT_LOW) stopMist("cal-power");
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

// Bounded local job. Each probe releases the disc before the next loop.
// Never learn from the user's chosen mist duty or from a dry test.
static void calibrateTick() {
  if (!state.calibrating()) return;
  const uint32_t now = millis();
  if (linkwifi::portal || now-calStarted >= 8000) { stopMist("cal-cancel"); return; }
  if (state.calStep && now-calLast < 900) return;
  calLast = now;
  if (!powerOK() || !state.calibrating() || !wetCheck() || !state.calibrating()) return;
  if (kit.buttonPressed()) { button=Button{}; stopMist("cal-cancel"); return; }
  if (measuredMa < kMinimumWetMa) { stopMist("check-wick"); return; }
  // Sort as we go. The median limits outliers, and unstable sets are rejected.
  const uint16_t ma = uint16_t(measuredMa + .5f);
  unsigned i = state.calStep;
  while (i && wetSamples[i-1] > ma) {wetSamples[i]=wetSamples[i-1]; --i;}
  wetSamples[i]=ma;
  if (++state.calStep < 5) return;
  const uint16_t median=wetSamples[2];
  if ((wetSamples[4]-wetSamples[0])*100u > median*20u) {
    stopMist("cal-unstable"); return;
  }
  if ((median!=state.wetMa || state.warning) && !linkwifi::saveProfile(profile==1,median,0)) {
    stopMist("cal-storage"); return;
  }
  state.wetMa=median;
  state.warning=0;
  stopMist("cal-saved");
}

// Repeat just the working-duty part of MistMaker::probe() in short slices.
// 192/255 of 85 gives 64, the library's WATER_PROBE_DUTY. Reusing the wet
// threshold directly at 85 would compare readings from different drives.
static void monitorMist() {
  const uint32_t now = millis();
  if (!state.level) return;
  if (state.lowExpired(now)) { stopMist("water-stop"); status(); return; }
  // Stop if the fixed-duty check stalls, even with the phone disconnected.
  if (now - lastCheck >= 2 * kCheckEvery) { stopMist("check-disc"); status(); return; }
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
        status();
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
  status();
}

// A gap never authorizes a later start by itself. Check the actual wick
// before each burst and drop the whole schedule on a fault or power change.
static void cycleTick(){
  const auto plan=state.timer;
  if(!plan.active())return;
  const uint32_t now=millis();
  if(!plan.left(now)||linkwifi::portal){stopMist("ready");return;}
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

static void executeCommand(Command cmd, bool remote, bool direct = false) {
  if (!ready || cmd.action == Action::Invalid) return;
  if (state.calibrating()) {
    if (cmd.action==Action::Off) state.light=false;
    if (cmd.action==Action::Stop || cmd.action==Action::Off) stopMist("cal-cancel");
    return;
  }
  bool pair = cmd.action == Action::Pair;
  if(pair && state.timer.active()){stopMist("ready");return;}
  if (pair) cmd.action = state.level ? Action::Off : Action::Start;
  if (linkwifi::portal && cmd.action==Action::Start && (!direct || linkwifi::testingWiFi)) return;
  switch (cmd.action) {
    case Action::Cycle: {
      const auto rev=state.revision;
      if (linkwifi::portal||button.busy()||kit.buttonPressed()||!powerOK()||state.revision!=rev||
          !state.wetMa||!strcmp(source,"low")||state.lowSamples) return;
      state.pairedLight=false;
      stopMist("ready");
      state.timer=cmd.cycle;
      state.timer.start=millis();
      cycleTick();
      return;
    }
    case Action::SetWarning: {
      // A cable change invalidates a pending command for the other profile.
      const uint32_t before=state.revision;
      if (linkwifi::portal || !powerOK() || state.revision!=before) return;
      if (!strcmp(source,"low") || !validWarning(state.wetMa,cmd.warning)) return;
      const uint16_t overrideMa=cmd.warning==defaultWarning(state.wetMa) ? 0 : cmd.warning;
      if (overrideMa!=state.warning) {
        if (linkwifi::saveProfile(profile==1,state.wetMa,overrideMa)) state.warning=overrideMa;
        else Serial.println("Could not save warning. Previous value retained.");
      }
      // Echo the actual value even on failure. Only a new probe can clear low water.
      ++state.revision;
      return;
    }
    case Action::Calibrate:
      if (state.level || state.timer.active() || linkwifi::portal || button.busy() || kit.buttonPressed()) return;
      if (!powerOK()) return;
      if (!strcmp(source,"low")) { stopMist("cal-power"); return; }
      state.calStep=0;
      state.notice="calibrating";
      calStarted=millis();
      ++state.revision;
      return;
    case Action::SetupWiFi:
      if (!state.level && !state.timer.active() && !criticalReads) linkwifi::openSetup();
      return;
    case Action::Off:
      state.light = false;
      stopMist("ready");
      break;
    case Action::Stop:
      state.pairedLight = false;  // a dedicated mist switch leaves the lamp alone
      stopMist("ready");
      break;
    case Action::Start: {
      state.timer={};
      const uint8_t percent = cmd.percent ? cmd.percent : (state.level ? state.level : kDefaultMist);
      const bool starting = !state.level;
      if (starting) {
        if (!wetCheck()) break;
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
  linkwifi::lampLevel = state.light ? state.brightness : 0;
  ledcWrite(D9, state.duty());
}

static void serialLine(const char *line) {
  if (!strcmp(line, "help") || !strcmp(line, "?")) { showHelp(); return; }
  if (!strcmp(line, "status")) { status(); return; }
  if (state.calibrating()) {
    executeCommand(parseCommand(line),false);
    status();
    return;
  }
  if (linkwifi::portal) {
    const Command cmd=parseCommand(line);
    if(cmd.action==Action::LightOn || cmd.action==Action::LightOff || cmd.action==Action::SetLight ||
       cmd.action==Action::Off || cmd.action==Action::Stop)executeCommand(cmd,false);
    else Serial.println("Use the direct phone sliders to test mist in setup.");
    status();
    return;
  }
  if (!ready) { Serial.println("PWM initialization failed. Check board and reset."); return; }
  if (!strcmp(line, "test")) {
    executeCommand({Action::Off}, false);
    if (wetCheck()) stopMist("probe-ok");
  } else {
    const Command cmd = !strcmp(line, "t") ? Command{Action::Pair} : parseCommand(line);
    if (cmd.action == Action::Invalid) {
      if (state.level || state.light || state.timer.active()) Serial.println("Invalid command. Send help for controls.");
      else if (!linkwifi::configCommand(line)) Serial.println("Unknown command. Send help.");
      return;
    }
    executeCommand(cmd, false);
  }
  status();
}

static void readSerial() {
  static char line[112];
  static unsigned length = 0;
  static bool invalid = false;
  for (unsigned budget = 0; budget < 64 && Serial.available(); ++budget) {
    const int ch = Serial.read();
    if (ch == '\n' || ch == '\r') {
      line[length] = 0;
      if (invalid) Serial.println("Line rejected.");
      else if (length) serialLine(line);
      memset(line, 0, sizeof line);
      invalid = false;
      length = 0;
    } else if (ch < 32 || length >= sizeof line - 1) invalid = true;
    else line[length++] = char(ch);
  }
}

// Reading status never changes the outputs or the water timer.
static void directPhone() {
  LocalRequest req;
  if (!linkwifi::takeLocal(req)) return;
  bool ok = millis() - req.received < 900;
  if (ok) switch (req.op) {
    case LocalOp::Read: break;
    case LocalOp::Adjust: {
      const Action a = req.command.action;
      ok = !linkwifi::testingWiFi && !criticalReads && !button.busy() &&
           req.revision == state.revision && (a == Action::Start || a == Action::Stop ||
           a == Action::SetLight || a == Action::LightOff);
      if (ok) executeCommand(req.command, true, true);
      break;
    }
    case LocalOp::Join:
      ok = !state.level && !criticalReads && !button.busy();
      if (ok) linkwifi::testingWiFi = true;
      break;
    case LocalOp::Close:
      if (state.remoteMist) stopMist("ready");
      break;
  }
  linkwifi::replyLocal({req.serial, state.revision, state.level,
      uint8_t(state.light ? state.brightness : 0), state.notice, ok, state.lowSeconds(millis())});
}

void setup() {
  pinMode(D3, OUTPUT); digitalWrite(D3, LOW);
  pinMode(D9, OUTPUT); digitalWrite(D9, LOW);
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
  if (powerOK()) linkwifi::begin();
  if (linkwifi::lampLevel) executeCommand({Action::SetLight,linkwifi::lampLevel},false);
  showHelp();
  status();
}

void loop() {
  readSerial();
  if (!ready) { delay(10); return; }
  if (millis() - lastPower >= kPowerEvery) powerOK();
  monitorMist();
  cycleTick();
  if (state.calibrating() && kit.buttonPressed()) {
    button=Button{};
    stopMist("cal-cancel");
  }
  const Command local = button.update(kit.buttonPressed(), millis(), state);
  if (local.action != Action::Invalid) {
    executeCommand(local, false);
    if (local.action != Action::SetLight) status();
  }
  if (linkwifi::portal) {
    if (state.calibrating()) stopMist("cal-cancel");
    directPhone(); delay(5); return;
  }
  linkwifi::Reply r;
  if (linkwifi::take(r) && r.revision == state.revision && millis() - r.received < 1000
      && !button.busy() && !criticalReads) {
    if (!r.lease) { executeCommand(r.command, true); status(); }
  }
  if (state.calibrating()) {
    const uint8_t previous=state.calStep;
    calibrateTick();
    if (previous!=state.calStep || !state.calibrating()) status();
  }
  static uint32_t published = 0, reportTime = 0;
  if (published != state.revision || millis() - reportTime >= 1000) {
    linkwifi::publish(state, source, cellMv, unsigned(measuredMa + 0.5f));
    published = state.revision;
    reportTime = millis();
  }
  delay(3);
}
