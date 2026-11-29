// Light-only PWM trial on J8 pin 3 (D9). Wire the LED branch as shown in the enclosure README.
constexpr uint8_t kLightPin = D9;
constexpr uint8_t kDuty = 96;  // 0..255. Each filament also needs its own resistor.

void setup() {
  pinMode(D0, OUTPUT);
  digitalWrite(D0, LOW);
  pinMode(D3, OUTPUT);
  digitalWrite(D3, LOW);
  pinMode(kLightPin, OUTPUT);
  digitalWrite(kLightPin, LOW);
  analogWrite(kLightPin, kDuty);
}
void loop() {}
