// NYC Steam Funnel — illuminated Battery Kit V0.4.1, Seeed XIAO ESP32-C6.
// Built from BatteryKit_BringUp v1.1.0 in variants/battery-kit/firmware.
// Includes the kit pin definitions so the Arduino IDE can open this file alone.
//
// A short button press toggles mist. D9 lights the filament at 96/255 while
// normal mist is enabled with a nonzero setting. A 1.5-second hold starts
// the kit self-test with the filament off. Serial controls use 115200 baud.
// The kit reports battery and disc measurements. Stop mist before the wick dries.
//
// With power removed, wire J8 pin 3 (D9) through 470 ohms to the positive
// tab of one Adafruit #6154. Wire the other tab to J8 pin 6 (GND).
// Both tabs are together on the same end. Only the tab with a hole is positive.
#include <Arduino.h>

#if defined(ARDUINO_XIAO_ESP32C6)
  constexpr uint8_t PIN_MIST_PWM    = D0;
  constexpr uint8_t PIN_BATT_ADC    = D1;
  constexpr uint8_t PIN_CURRENT_ADC = D2;
  constexpr uint8_t PIN_BOOST_EN    = D3;
  constexpr uint8_t PIN_BUTTON      = D6;
  constexpr uint8_t PIN_STATUS_LED  = D7;
  // TPS2116 STATUS pin, level-shifted through R21/R22 onto net D8_ST (V0.4+).
  //   HIGH -> mux sourcing VIN1 = USB present; the cell is charging.
  //          (~2.6 V on V0.4 with R22=150k; ~3.1 V on V0.4.1 with R22=220k —
  //           the spin widened the logic-high margin from 0.2 V to 0.66 V.)
  //   LOW  (~0 V) -> mux sourcing VIN2 = running on the cell; Vbatt = true SoC.
  // Plain INPUT only: the external divider defines the level; an internal
  // pull-up/down would swamp it and flip the reading. (On V0.3, D8 is an
  // unconnected spare, so the USB/mux test is V0.4+ only.)
  constexpr uint8_t PIN_USB_SENSE   = D8;
#else
  #error "NYC Steam Funnel Illuminated requires the Seeed XIAO ESP32-C6. Select XIAO_ESP32C6 in Tools > Board."
#endif

// Piezo drive
constexpr uint32_t MIST_FREQ_HZ   = 108700;
constexpr uint8_t  MIST_PWM_RES   = 8;
constexpr uint8_t  MIST_DUTY_FULL = 127;     // 50% — resonant sweet spot

// INA180A3 current sense: V per A = gain (100 V/V) x shunt (30 mOhm)
constexpr float CURRENT_SENSE_FACTOR = 3.0f;

// Battery divider: Vbatt = Vpin x ratio. V0.3/V0.4 use equal 10k/10k -> 2.0.
// The battery read uses analogReadMilliVolts() for the C6's calibrated ADC
// (raw analogRead is nonlinear on C6 v3.x — arduino-esp32 #11324).
constexpr float BATT_DIVIDER_RATIO = 2.0f;

// LiPo guidance (under load): warn below LOW, shut down below CRITICAL.
constexpr float BATT_LOW_V      = 3.45f;
constexpr float BATT_CRITICAL_V = 3.20f;

constexpr uint16_t BUTTON_DEBOUNCE_MS = 50;
constexpr uint32_t SERIAL_BAUD = 115200;

// ---------------------------------------------------------------------------
// Automated self-test limits (long-press the button >= 1.5 s, or `a`).
// Provenance: the Battery Kit V0.4 acceptance test — the bands
// below are that protocol's measured pass windows,
// taken at the default 50% duty with THIS sketch's raw-ADC mA conversion.
// Deliberately NOT recalibrated to analogReadMilliVolts(): the bands and the
// conversion were measured together; changing one invalidates the other.
// The current bands are the same physical truth as the Extension Kit's (same
// disc, same drive + sense chain) and are duplicated there by design —
// standalone sketches. Re-characterize? Edit BOTH pins.h files together:
// this one and ExtensionKit_BringUp/pins.h.
// ---------------------------------------------------------------------------
constexpr uint16_t BTN_LONGPRESS_MS = 1500;  // hold this long -> self-test
constexpr uint16_t ST_BTN_WAIT_MS   = 5000;  // button-test window (serial start)

// Row results. skip = could not run, info = no pass criterion,
// CHECK = needs the operator's eyes. Only FAIL rows fail the verdict.
enum TestResult : uint8_t { T_PASS, T_FAIL, T_SKIP, T_INFO, T_CHECK };

// Battery divider window. Covers a real cell (3.0-4.2 V) and the no-cell case
// on USB (divider tracks the charger output, ~4.1-4.2 V). Near-zero = divider
// open / ADC dead; above max = divider ratio wrong (check R18/R19).
constexpr float ST_VBAT_MIN_V  = 2.80f;
constexpr float ST_VBAT_MAX_V  = 4.40f;

// Current bands at 50% duty (protocol §C: water 130-200 mA, dry 70-100 mA,
// unplugged 0-10 mA; duty-sweep plateau reaches ~225 mA on a healthy V0.4).
// Margins widened for water-level / disc spread across production boards.
constexpr float ST_IDLE_MAX_MA  = 10.0f;   // rail off: INA180 zero + leakage
constexpr float ST_LOAD_MIN_MA  = 10.0f;   // below at full drive -> no disc
constexpr float ST_DRY_MIN_MA   = 60.0f;   // 60-115 = dry-disc band
constexpr float ST_WATER_MIN_MA = 115.0f;  // 115-450 = disc-in-water band
// Water-band ceiling: coupling varies with water level/disc seating — a
// well-coupled disc measured a stable ~372 mA WITH a strong plume (V0.4.1
// bench, 2026-07-18), vs ~180 mA lighter-coupled minutes earlier on the
// same board. Real drive-stage faults live much higher (sweep: 480 mA only
// at 62% duty, ~1.1 A at 75%), so the fault line sits above the healthy
// coupling range, not at the reference-bench 130-225 plateau.
constexpr float ST_LOAD_MAX_MA  = 450.0f;  // above at 50% duty -> investigate

#include <esp_system.h>   // esp_reset_reason(): brownout vs power-on at boot

// In this sketch the mist output is the first LEDC attachment (channel 0).
// Channel 2 uses a separate timer from channel 0 with the ESP32-C6 core.
constexpr uint8_t kLightPin = D9;
constexpr uint8_t kLightChannel = 2;
constexpr uint32_t kLightFrequencyHz = 1000;
constexpr uint8_t kLightDuty = 96;  // Of 255, independent of piezo duty.
static bool lightPwmReady = false;

static void tRow(const char* id, TestResult r, float val, const char* unit,
                 float lo, float hi, const char* note);

static const char FW_VERSION[] = "1.1.0+nyc-funnel.1";
static const char STOCK_VERSION[] = "1.1.0";  // BatteryKit_BringUp

static bool     g_on        = false;
static uint8_t  g_duty      = MIST_DUTY_FULL;
static bool     g_scope     = false;
static bool     g_btnDeb    = false;
static bool     g_btnRaw    = false;
static uint32_t g_btnEdgeMs = 0;
static uint32_t g_btnPressMs  = 0;     // when the debounced press began
static bool     g_btnLongFired = false; // long-press consumed (skip the toggle)
static uint32_t g_lastStatMs  = 0;
static uint32_t g_lastScopeMs = 0;

// Power-source handoff bookkeeping (survives USB unplug, unlike serial output):
// the mux switches USB<->cell in ~1.3 ms with the serial link down, so we count
// flips here and let `u` report them after the fact.
static bool     g_lastUsb    = false;
static uint16_t g_usbFlips   = 0;
static uint32_t g_lastFlipMs = 0;

static const char* resetReasonStr() {
  switch (esp_reset_reason()) {
    case ESP_RST_POWERON:   return "power-on";
    case ESP_RST_BROWNOUT:  return "BROWNOUT";   // mux handoff gap too deep
    case ESP_RST_SW:        return "software";
    case ESP_RST_PANIC:     return "panic";
    case ESP_RST_DEEPSLEEP: return "deep-sleep wake";
    case ESP_RST_WDT: case ESP_RST_INT_WDT: case ESP_RST_TASK_WDT:
                            return "watchdog";
    default:                return "other";
  }
}

static inline float adcToMa(uint16_t raw) {
  const float volts = (float(raw) * 3.3f) / 4095.0f;
  return (volts * 1000.0f) / CURRENT_SENSE_FACTOR;
}

static float readMa(uint16_t sampleMs = 50) {
  uint32_t sum = 0, n = 0;
  const uint32_t start = millis();
  while (millis() - start < sampleMs) { sum += analogRead(PIN_CURRENT_ADC); n++; }
  return n ? adcToMa(uint16_t(sum / n)) : 0.0f;
}

static float readBatteryVolts() {
  // analogReadMilliVolts() applies the C6's factory eFuse calibration, so the
  // reading is linear millivolts (raw analogRead is nonlinear — #11324).
  uint32_t sum_mV = 0;
  for (uint8_t i = 0; i < 16; i++) sum_mV += analogReadMilliVolts(PIN_BATT_ADC);
  return (float(sum_mV) / 16.0f) / 1000.0f * BATT_DIVIDER_RATIO;
}

// Mux status on D8 (V0.4+): HIGH = load on USB (VIN1), LOW = load on the cell
// (VIN2). Vbatt is a trustworthy state-of-charge only when this is false.
static inline bool onUsbPower() {
  return digitalRead(PIN_USB_SENSE) == HIGH;
}

static void setLight(bool enabled) {
  if (lightPwmReady) ledcWrite(kLightPin, enabled ? kLightDuty : 0);
}

static void applyOutput() {
  if (g_on) {
    digitalWrite(PIN_BOOST_EN, HIGH);
    delayMicroseconds(500);                       // 5V5 rail settle
    ledcWrite(PIN_MIST_PWM, g_duty);
    digitalWrite(PIN_STATUS_LED, HIGH);
    setLight(g_duty > 0);
    Serial.printf("[OUT] ON  boost=HIGH duty=%u led=ON\n", g_duty);
  } else {
    ledcWrite(PIN_MIST_PWM, 0);
    digitalWrite(PIN_MIST_PWM, LOW);              // safety belt
    digitalWrite(PIN_BOOST_EN, LOW);
    digitalWrite(PIN_STATUS_LED, LOW);
    setLight(false);
    Serial.println("[OUT] OFF boost=LOW  duty=0 led=off");
  }
}

static void printHelp() {
  Serial.printf("[HELP] NYC Steam Funnel Illuminated v%s (XIAO_ESP32C6)\n", FW_VERSION);
  Serial.println("[HELP] short press or t toggles mist and light. D9 lights at nonzero mist duty.");
  Serial.println("[HELP] c=current  b=battery  u=usb/mux  s=scope");
  Serial.println("[HELP] 0..9 = output 0..90% of full drive (full = the 50%-duty sweet spot)");
  Serial.println("[HELP] a (or hold button 1.5 s) = kit self-test with the funnel light off");
  Serial.println("[HELP] handoff test: cell in -> unplug USB -> replug -> u");
}

// ===========================================================================
// AUTOMATED SELF-TEST
//
// The automatable slice of V04-Acceptance-Test_2026-07-04.md, run end-to-end
// in ~10 s: §A power/boot (reset reason, source ID, Vbatt window), §C current
// bands at 50% duty, §D1 ST read, §E1 charge-tag gating — plus a boost-gate
// check the manual protocol gets implicitly by scoping the rail. Each test
// prints one aligned row; the run ends with a verdict, one machine-parseable
// summary line (grep "^SELFTEST,"), and the list of steps that still need
// hands (multimeter cross-check, USB-unplug handoff, phone/app, duty sweep).
//
// Runs blocking on purpose: a bench checkout is a fixed sequence, and linear
// code here reads exactly like the protocol document it implements. Serial
// commands, [STAT], and the scope stream pause while it runs (~10 s worst
// case: disc drive burst + the 5 s button window on serial-started runs).
// ===========================================================================

static const char* T_NAMES[] = { "PASS", "FAIL", "skip", "info", "CHECK" };
static uint8_t g_tCount[5];

// One report row. Tests with no numeric value pass NAN; noteOnly rows keep
// the table aligned without inventing fake limits.
static void tRow(const char* id, TestResult r, float val, const char* unit,
                 float lo, float hi, const char* note) {
  g_tCount[r]++;
  Serial.printf("[TEST] %-10s %-5s", id, T_NAMES[r]);
  if (!isnan(val)) Serial.printf(" %7.2f %-3s", val, unit ? unit : "");
  else             Serial.print("             ");
  if (!isnan(lo))  Serial.printf(" [%g..%g]", lo, hi);
  if (note && note[0]) Serial.printf("  %s", note);
  Serial.println();
}

// Quiet output control (applyOutput() narrates; the test wants silence).
static void tDrive(bool boostOn, uint8_t duty) {
  digitalWrite(PIN_BOOST_EN, boostOn ? HIGH : LOW);
  ledcWrite(PIN_MIST_PWM, duty);
}

static void runSelfTest(bool startedByButton) {
  memset(g_tCount, 0, sizeof(g_tCount));
  const bool wasOn = g_on;
  g_on = false;
  setLight(false);  // Keep diagnostic current measurements independent of the lamp.
  tDrive(false, 0);
  digitalWrite(PIN_STATUS_LED, LOW);

  Serial.println();
  Serial.println("[TEST] ==== NYC Steam Funnel Illuminated self-test (XIAO_ESP32C6) ====");
  Serial.printf("[TEST] funnel v%s, BatteryKit_BringUp v%s, build %s\n",
                FW_VERSION, STOCK_VERSION, __DATE__);
  if (wasOn) Serial.println("[TEST] (mist was on — switched off for the test)");

  // 1. RESET — a BROWNOUT here means the last reset was a power collapse:
  //    bad cable/supply, or a failed mux handoff. Power cleanly and re-run.
  const bool cleanReset = esp_reset_reason() != ESP_RST_BROWNOUT;
  tRow("RESET", cleanReset ? T_PASS : T_FAIL, NAN, nullptr, NAN, NAN,
       resetReasonStr());

  // 2. PWR_SRC — 40 reads over ~80 ms must agree. A split vote = D8 floating
  //    or the R21/R22 divider misloaded (the one V0.4 bench-marginal net).
  uint8_t highs = 0;
  for (uint8_t i = 0; i < 40; i++) { if (digitalRead(PIN_USB_SENSE)) highs++; delay(2); }
  const bool srcUsb = highs >= 20;
  if (highs == 0 || highs == 40)
    tRow("PWR_SRC", T_PASS, NAN, nullptr, NAN, NAN,
         srcUsb ? "USB (D8 HIGH)" : "cell (D8 LOW)");
  else
    tRow("PWR_SRC", T_FAIL, float(highs), "/40", NAN, NAN,
         "D8 unstable — check R21/R22 divider");

  // 3. VBAT — window covers a real cell and the no-cell-on-USB case (divider
  //    then tracks the charger, ~4.1-4.2 V). Only unambiguous BOARD faults
  //    fail: near-0 (divider open / ADC dead) or over-window (ratio wrong).
  //    Below-window is usually a deeply discharged cell — a battery state,
  //    not a board defect — so it reports info, not a false reject.
  const float vbat = readBatteryVolts();
  if (vbat < 0.5f)
    tRow("VBAT", T_FAIL, vbat, "V", ST_VBAT_MIN_V, ST_VBAT_MAX_V,
         "divider open / ADC dead?");
  else if (vbat > ST_VBAT_MAX_V)
    tRow("VBAT", T_FAIL, vbat, "V", ST_VBAT_MIN_V, ST_VBAT_MAX_V,
         "over window — check divider ratio (R18/R19)");
  else if (vbat < ST_VBAT_MIN_V)
    tRow("VBAT", T_INFO, vbat, "V", ST_VBAT_MIN_V, ST_VBAT_MAX_V,
         "below window: deeply discharged cell? charge and re-run");
  else
    tRow("VBAT", T_PASS, vbat, "V", ST_VBAT_MIN_V, ST_VBAT_MAX_V, "");

  // 4. IDLE — rail off, PWM off: the INA180 zero. Anything above the limit is
  //    offset drift or a sneak path into the sense node.
  delay(50);
  const float idleMa = readMa(100);
  tRow("IDLE_MA", idleMa <= ST_IDLE_MAX_MA ? T_PASS : T_FAIL,
       idleMa, "mA", 0, ST_IDLE_MAX_MA, "");

  // 5. GATE_OFF — full PWM with the boost DISABLED must draw nothing: proves
  //    D3 really gates the rail (and on V0.4.1, that R8's pull-down holds it).
  tDrive(false, MIST_DUTY_FULL);
  delay(250);
  const float gateMa = readMa(150);
  tDrive(false, 0);
  tRow("GATE_OFF", gateMa <= ST_IDLE_MAX_MA ? T_PASS : T_FAIL,
       gateMa, "mA", 0, ST_IDLE_MAX_MA,
       gateMa > ST_IDLE_MAX_MA ? "rail alive with EN low!" : "");

  // 6. LOAD — the real drive: boost on, 50% duty, ~1 s. Bands from the
  //    acceptance protocol; "no load" is a skip, not a fail — the board may
  //    be fine with no disc plugged in, the drive stage just went unproven.
  Serial.println("[TEST] driving disc at 50% duty (~1 s burst)...");
  tDrive(true, 0);
  delay(150);                                   // 5V5 rail settle
  tDrive(true, MIST_DUTY_FULL);
  delay(300);                                   // let the plume establish
  const float loadMa  = readMa(500);
  const float vbatLoad = readBatteryVolts();    // still under load
  tDrive(false, 0);
  if (loadMa < ST_LOAD_MIN_MA)
    tRow("LOAD_MA", T_SKIP, loadMa, "mA", NAN, NAN,
         "no load — disc unplugged? attach disc in water and re-run");
  else if (loadMa > ST_LOAD_MAX_MA)
    tRow("LOAD_MA", T_FAIL, loadMa, "mA", ST_LOAD_MIN_MA, ST_LOAD_MAX_MA,
         "overcurrent at 50% duty");
  else if (loadMa < ST_DRY_MIN_MA)
    tRow("LOAD_MA", T_FAIL, loadMa, "mA", ST_DRY_MIN_MA, ST_LOAD_MAX_MA,
         "below the dry band — disc seating / drive stage");
  else if (loadMa < ST_WATER_MIN_MA)
    tRow("LOAD_MA", T_PASS, loadMa, "mA", ST_DRY_MIN_MA, ST_WATER_MIN_MA,
         "dry-disc band — add water for the full check");
  else
    tRow("LOAD_MA", T_PASS, loadMa, "mA", ST_WATER_MIN_MA, ST_LOAD_MAX_MA,
         "disc-in-water band");
  // Voltage sag under the burst: informative on USB (charger holds it up),
  // the honest number on the cell.
  if (loadMa >= ST_LOAD_MIN_MA)
    tRow("VBAT_SAG", T_INFO, vbat - vbatLoad, "V", NAN, NAN,
         srcUsb ? "on USB (charger-held)" : "on cell, under load");

  // 7. GAUGE — the V0.4 headline behavior: on USB the divider tracks the
  //    charger, so SoC must report as gated; on the cell it's the real gauge.
  if (srcUsb)
    tRow("GAUGE", T_PASS, NAN, nullptr, NAN, NAN,
         "on USB: cell charging, SoC N/A (gating correct)");
  else
    tRow("GAUGE", T_PASS, vbat, "V", NAN, NAN,
         vbat < BATT_CRITICAL_V ? "cell CRITICAL" :
         vbat < BATT_LOW_V      ? "cell LOW" : "cell OK");

  // 8. LED — the one eyes-required step: three blinks on LED1 (D7).
  tRow("LED", T_CHECK, NAN, nullptr, NAN, NAN, "watch LED1 blink 3x now");
  for (uint8_t i = 0; i < 3; i++) {
    digitalWrite(PIN_STATUS_LED, HIGH); delay(160);
    digitalWrite(PIN_STATUS_LED, LOW);  delay(160);
  }

  // 9. BUTTON — proven by the trigger itself when the run started from the
  //    long-press; otherwise a 5 s press window (skipping is fine unattended).
  if (startedByButton)
    tRow("BUTTON", T_PASS, NAN, nullptr, NAN, NAN, "long-press started this run");
  else {
    Serial.printf("[TEST] press the button within %u s...\n", ST_BTN_WAIT_MS / 1000);
    const uint32_t t0 = millis();
    bool pressed = false;
    while (millis() - t0 < ST_BTN_WAIT_MS) {
      if (digitalRead(PIN_BUTTON) == HIGH) { pressed = true; break; }
      delay(5);
    }
    tRow("BUTTON", pressed ? T_PASS : T_SKIP, NAN, nullptr, NAN, NAN,
         pressed ? "press seen" : "no press — skipped");
    while (digitalRead(PIN_BUTTON) == HIGH) delay(5);   // swallow the release
  }

  // 10. HANDOFF — reportable, not automatable: flips need a physical unplug.
  if (g_usbFlips >= 2 && cleanReset)
    tRow("HANDOFF", T_PASS, float(g_usbFlips), "x", NAN, NAN,
         "handoffs survived, no brownout");
  else
    tRow("HANDOFF", T_INFO, float(g_usbFlips), "x", NAN, NAN,
         "manual: cell in -> unplug USB -> replug -> u");

  // ---- verdict ----
  const bool pass = g_tCount[T_FAIL] == 0;
  Serial.println("[TEST] ----------------------------------------------");
  Serial.printf("[TEST] VERDICT: %s  (%u pass, %u fail, %u skip, %u info, %u check)\n",
                pass ? "PASS" : "FAIL", g_tCount[T_PASS], g_tCount[T_FAIL],
                g_tCount[T_SKIP], g_tCount[T_INFO], g_tCount[T_CHECK]);
  Serial.printf("SELFTEST,BATTERY_KIT,%s,%s,%u,%u,%u,%u,%u\n",
                FW_VERSION, pass ? "PASS" : "FAIL", g_tCount[T_PASS],
                g_tCount[T_FAIL], g_tCount[T_SKIP], g_tCount[T_INFO],
                g_tCount[T_CHECK]);
  Serial.println("[TEST] not covered here (see V04-Acceptance-Test protocol):");
  Serial.println("[TEST]   multimeter Vbatt cross-check | USB-unplug mux handoff (u)");
  Serial.println("[TEST]   charge-LED behavior | PhoneDemo radio test | duty sweep (DutySweep_Test)");
  Serial.println();
}

void setup() {
  pinMode(kLightPin, OUTPUT);
  digitalWrite(kLightPin, LOW);
  Serial.begin(SERIAL_BAUD);
#if defined(ARDUINO_USB_CDC_ON_BOOT) && ARDUINO_USB_CDC_ON_BOOT
  // USB plugged in but no port open: the CDC TX buffer fills and every print
  // blocks ~100 ms waiting for a host that isn't reading — the loop turns
  // sluggish and button taps get eaten. Drop output instead of blocking; with
  // a port open and draining, nothing is lost.
  Serial.setTxTimeoutMs(0);
#endif
  delay(1000);

  pinMode(PIN_CURRENT_ADC, INPUT);   // raw analogRead for current sense; do NOT
  pinMode(PIN_BATT_ADC, INPUT);      // call analogReadResolution() on C6 (v3.x
                                     // bug) — battery uses analogReadMilliVolts.
  pinMode(PIN_BUTTON, INPUT);        // PCB has its own 10k pull-down
  pinMode(PIN_USB_SENSE, INPUT);     // mux ST via external divider — no pull!
  pinMode(PIN_BOOST_EN, OUTPUT);
  pinMode(PIN_STATUS_LED, OUTPUT);
  // V0.4 (R8 pull-up): the ~5 V boost rail is LIVE from power-on until this
  // line runs (piezo stays off — R11 holds Q4's gate down). V0.4.1 (R8
  // pull-down): the rail is DEAD at power-on and LED2 stays off until the
  // sketch raises D3. Either way, this line pins the rail off deliberately.
  digitalWrite(PIN_BOOST_EN, LOW);

  const bool mistPwmReady = ledcAttach(PIN_MIST_PWM, MIST_FREQ_HZ, MIST_PWM_RES);
  ledcWrite(PIN_MIST_PWM, 0);
  if (mistPwmReady) {
    lightPwmReady = ledcAttachChannel(kLightPin, kLightFrequencyHz, 8, kLightChannel);
  }
  setLight(false);
  if (!lightPwmReady) Serial.println("[LIGHT] D9 PWM unavailable. Filament stays off.");


  Serial.println("==============================================");
  Serial.printf(" NYC Steam Funnel Illuminated v%s | XIAO_ESP32C6\n", FW_VERSION);
  Serial.printf(" Battery Kit V0.4.1 | based on BatteryKit_BringUp v%s\n", STOCK_VERSION);
  Serial.println("==============================================");
  Serial.printf("[BOOT] reset: %s\n", resetReasonStr());
  g_lastUsb = onUsbPower();
  Serial.printf("[USB] boot source: %s\n",
                g_lastUsb ? "USB (VIN1)" : "battery (VIN2)");
  Serial.printf("[BATT] %.2f V at boot\n", readBatteryVolts());
  printHelp();
}

void loop() {
  // ---- button (active HIGH, debounced) ----
  // Short press = toggle (on release, so a long-press doesn't also toggle);
  // hold >= BTN_LONGPRESS_MS = automated self-test, fired while still held.
  const bool raw = digitalRead(PIN_BUTTON) == HIGH;
  if (raw != g_btnRaw) { g_btnRaw = raw; g_btnEdgeMs = millis(); }
  if (millis() - g_btnEdgeMs > BUTTON_DEBOUNCE_MS && g_btnDeb != g_btnRaw) {
    g_btnDeb = g_btnRaw;
    if (g_btnDeb) { g_btnPressMs = millis(); g_btnLongFired = false; }
    else if (!g_btnLongFired) { g_on = !g_on; applyOutput(); }
  }
  if (g_btnDeb && !g_btnLongFired &&
      millis() - g_btnPressMs >= BTN_LONGPRESS_MS) {
    g_btnLongFired = true;
    runSelfTest(true);
  }

  // ---- power-source handoff counter (ST settles in us; 50 ms rate-limit) ----
  const bool usbNow = onUsbPower();
  if (usbNow != g_lastUsb && millis() - g_lastFlipMs > 50) {
    g_lastUsb = usbNow;
    g_usbFlips++;
    g_lastFlipMs = millis();
    // Often unseen live (unplugging USB drops serial) — `u` replays it.
    Serial.printf("[USB] source now %s (handoff #%u)\n",
                  usbNow ? "USB" : "BATTERY", g_usbFlips);
  }

  // ---- serial commands ----
  while (Serial.available()) {
    const char ch = Serial.read();
    if (ch == 't')      { g_on = !g_on; applyOutput(); }
    else if (ch == 'a') { runSelfTest(false); }
    else if (ch == 'c') { Serial.printf("[CUR] %.1f mA\n", readMa()); }
    else if (ch == 'b') {
      const float v = readBatteryVolts();
      const char* tag = v < BATT_CRITICAL_V ? "CRITICAL"
                       : v < BATT_LOW_V     ? "LOW" : "OK";
      // Always show the tag — USB is the serial link, so the bench is always on
      // USB — and flag it: on USB the divider reads the charger, not SoC.
      Serial.printf("[BATT] %.2f V (%s)%s\n", v, tag,
                    onUsbPower() ? "  [USB - charging, SoC N/A]" : "");
    }
    else if (ch == 'u') {
      const bool usb = onUsbPower();
      Serial.printf("[USB] %s  ->  battery reading is %s\n",
                    usb ? "present : mux on VIN1 (USB)"
                        : "absent  : mux on VIN2 (battery)",
                    usb ? "charging / not SoC" : "a valid SoC");
      if (g_usbFlips) {
        Serial.printf("[USB] handoffs since boot: %u (last at %lu ms); "
                      "boot reset was \"%s\" -> %s\n",
                      g_usbFlips, (unsigned long)g_lastFlipMs, resetReasonStr(),
                      esp_reset_reason() == ESP_RST_BROWNOUT
                          ? "handoff BROWNED OUT the MCU"
                          : "handoff survived, no reset");
      } else {
        Serial.println("[USB] no handoffs seen yet - with the cell in, unplug "
                       "and replug USB, then press u again");
      }
    }
    else if (ch == 's') { g_scope = !g_scope;
                          Serial.printf("[CUR] scope %s\n", g_scope ? "ON" : "OFF"); }
    else if (ch == 'h') { printHelp(); }
    else if (ch >= '0' && ch <= '9') {
      g_duty = uint8_t((ch - '0') * MIST_DUTY_FULL / 10);
      if (g_on) applyOutput();
      Serial.printf("[CFG] duty=%u\n", g_duty);
    }
  }

  // ---- scope stream for Serial Plotter ----
  if (g_scope && millis() - g_lastScopeMs >= 10) {
    g_lastScopeMs = millis();
    Serial.printf("mA:%.1f\tVbatt:%.2f\tUSB:%d\n",
                  adcToMa(analogRead(PIN_CURRENT_ADC)), readBatteryVolts(),
                  onUsbPower() ? 1 : 0);
  }

  // ---- periodic status ----
  if (!g_scope && millis() - g_lastStatMs >= 2000) {
    g_lastStatMs = millis();
    const bool usb = onUsbPower();
    const float v  = readBatteryVolts();
    const char* batt = v < BATT_CRITICAL_V ? "CRIT" : v < BATT_LOW_V ? "low" : "ok";
    Serial.printf("[STAT] mist=%s duty=%u current=%.1f mA src=%s batt=%.2f V (%s)\n",
                  g_on ? "ON" : "off", g_on ? g_duty : 0,
                  readMa(20), usb ? "USB" : "BATT", v, batt);
  }
}

/*
MIT License

Copyright (c) 2025 dav1dyang

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
