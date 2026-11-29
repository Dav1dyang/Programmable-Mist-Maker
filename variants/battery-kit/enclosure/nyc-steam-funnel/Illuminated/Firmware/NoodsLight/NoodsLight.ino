// J8 pin 3 (D9) drives the gate of an external logic-level N-channel MOSFET.
constexpr uint8_t kGatePin = D9;
constexpr uint8_t kDuty = 96;  // 0..255. Each filament also needs its own resistor.

void setup() {
  pinMode(D0, OUTPUT);
  digitalWrite(D0, LOW);
  pinMode(D3, OUTPUT);
  digitalWrite(D3, LOW);
  pinMode(kGatePin, OUTPUT);
  digitalWrite(kGatePin, LOW);
  analogWrite(kGatePin, kDuty);
}
void loop() {}
