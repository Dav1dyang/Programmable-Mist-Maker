// Battery Kit V0.4.1 + XIAO ESP32-C6. MistMaker library 2.5.0 or 2.6.0.
// J8 pin 3 (D9) -> 470 ohm -> nOOd tab with hole. Other tab -> J8 pin 6 (GND).
// Use USB with the battery disconnected. Soak the wick before any mist test.
// Serial Monitor at 115200 baud, Newline. Try "mist 30", "mist 100" or "both 50".
#include <MistMaker.h>

#if !defined(ARDUINO_XIAO_ESP32C6) || !ARDUINO_USB_CDC_ON_BOOT
#error "Select XIAO_ESP32C6 and enable USB CDC On Boot."
#endif

// Match PhoneDemo with the v2.6 cap even if the installed library is v2.5.
const uint8_t maxDuty = 85;
MistMaker kit(MistMakerBatteryKitV041(), 108700, 8, maxDuty);
const uint8_t defaultMist = 30;
const uint32_t testMs = 10000;
uint32_t started;
char mode = '0';
bool ready, wasConnected, bright;

void menu() {
  Serial.println("Steam Funnel | 115200 baud | 10 seconds per test");
  Serial.println("1 = light   2 = mist 30%   3 = both 30%   0 = stop   ? = help");
  Serial.println("mist 0..100 | both 0..100 | e.g. both 65 (send with Newline)");
  Serial.println("Use a wet wick. 100% = 85/255 piezo PWM.");
  if (!ready) Serial.println("PWM setup failed. Check board selection and reset.");
}

void stopTest() {
  kit.turnOff();
  ledcWrite(D9, 0);
  mode = '0';
}

void setup() {
  Serial.begin(115200);
  pinMode(D3, OUTPUT);
  digitalWrite(D3, LOW);
  pinMode(D9, OUTPUT);
  digitalWrite(D9, LOW);
  // Mist on D0 first. D9 uses its own 1 kHz PWM channel.
  ready = kit.begin() && ledcAttachChannel(D9, 1000, 8, 2);
  if (ready) stopTest();
}

void startTest(char command, uint8_t percent) {
  stopTest();
  if (command == '0') { Serial.println("Stopped. Both off."); return; }
  if (command != '1') {
    Serial.println("Checking piezo and wet wick...");
    MistSenseState sense = kit.probe();
    Serial.printf("Probe current: %.1f mA\n", kit.lastProbeMa());
    if (kit.lastProbeMa() > 450) {
      Serial.println("High current. Disconnect power and inspect the disc.");
      return;
    }
    if (sense != MIST_WATER_OK) {
      Serial.println(sense == MIST_WATER_LOW ? "Check wet wick contact." : "Check piezo plug at J3.");
      return;
    }
    // PhoneDemo truncates the percentage to an 8-bit level before setLevel.
    const uint8_t level = uint16_t(percent) * 255 / 100;
    kit.setLevel(level);
    // Match the library's rounding. This is the setting, not measured output.
    const unsigned duty = (unsigned(level) * maxDuty + 127) / 255;
    Serial.printf("Mist %u%% (D0 PWM %u/255, max %u/255)\n", unsigned(percent), duty, unsigned(maxDuty));
  }
  if (command != '2') ledcWrite(D9, 96);
  mode = command;
  bright = false;
  started = millis();
  Serial.println(mode == '1' ? "Look for light." : mode == '2' ? "Look for mist." : "Look for mist and light.");
}

void handleLine(const char *s) {
  if (!ready || !strcmp(s, "?")) { menu(); return; }
  if (!s[1] && s[0] >= '0' && s[0] <= '3') {
    startTest(s[0], defaultMist);
    return;
  }
  const bool both = !strncmp(s, "both ", 5);
  if ((both || !strncmp(s, "mist ", 5)) && strlen(s) >= 6 && strlen(s) <= 8) {
    unsigned pct = 0;
    for (const char *p = s + 5; *p; ++p) {
      if (*p < '0' || *p > '9') { menu(); return; }
      pct = pct * 10 + (*p - '0');
    }
    if (pct <= 100) {
      startTest(pct == 0 ? '0' : (both ? '3' : '2'), pct);
      return;
    }
  }
  Serial.println("Try mist 30 or both 100. Use a whole number from 0 to 100.");
}

void readCommand() {
  // Parse a complete percentage. Never treat the digits of 100 as shortcuts.
  static char line[16];
  static unsigned used = 0;
  static bool invalid = false;
  static uint32_t lastByte = 0;
  if (Serial.available()) {
    int c = Serial.read();
    lastByte = millis();
    if (c != '\r' && c != '\n') {
      if (c < 32 || used >= sizeof line - 1) invalid = true;
      else line[used++] = char(c);
      return;
    }
  } else if (millis() - lastByte < 100) return;  // also accept "No line ending"
  if (invalid) menu();
  else if (used) { line[used] = '\0'; handleLine(line); }
  used = 0;
  invalid = false;
}

void loop() {
  bool connected = bool(Serial);
  if (connected && !wasConnected) menu();
  wasConnected = connected;
  readCommand();
  if (mode == '0') { delay(2); return; }
  uint32_t elapsed = millis() - started;
  if (elapsed >= testMs) {
    stopTest();
    Serial.println("Done. Both off.");
  } else if (mode != '2' && !bright && elapsed >= testMs / 2) {
    ledcWrite(D9, 255);
    bright = true;
    Serial.println("Light now at full PWM.");
  }
  delay(2);
}
