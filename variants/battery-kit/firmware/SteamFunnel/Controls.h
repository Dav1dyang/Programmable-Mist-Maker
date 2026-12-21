#pragma once

#include <stdint.h>
#include <string.h>
#include <stdio.h>

namespace funnel {
constexpr uint32_t kLowWaterLimitMs = 120000;
constexpr uint8_t kLowConfirmations = 3;
constexpr uint8_t kDefaultLight = 38;  // floor(38 * 255 / 100) = guide's 96
constexpr uint8_t kDefaultMist = 30;   // PhoneDemo button and manual slider
constexpr uint8_t mistDrive(uint8_t percent) {
  return uint16_t(percent) * 255 / 100;
}

constexpr uint16_t kWarningFloor = 130;
constexpr uint16_t defaultWarning(uint16_t wet) {
  const uint16_t scaled = (3u * wet + 2u) / 4u;
  return scaled > kWarningFloor ? scaled : kWarningFloor;
}
constexpr bool validWarning(uint16_t wet, uint16_t warning) {
  return wet <= 450 && warning >= kWarningFloor && warning < wet;
}

enum class Action : uint8_t { Invalid, Start, Stop, LightOn, LightOff, SetLight, Off, Pair, SetupWiFi, Calibrate, SetWarning, Cycle };
struct Cycle {
  uint16_t on=0, every=0, total=0;
  uint8_t level=0;
  uint32_t start=0;
  bool active() const {return on!=0;}
  uint32_t age(uint32_t now) const {return (now-start)/1000u;}
  uint16_t left(uint32_t now) const {return age(now)>=total?0:total-age(now);}
  uint16_t next(uint32_t now) const {
    if (!every) return 0;
    const auto phase=age(now)%every;
    const uint16_t seconds=(phase<on?on:every)-phase;
    return seconds<left(now)?seconds:left(now);
  }
};
struct Command {
  Action action = Action::Invalid;
  uint8_t percent = 0;
  uint16_t warning = 0;
  Cycle cycle={};
};

// The HTTP task never touches the outputs. Only loop() can apply a request.
enum class LocalOp : uint8_t { Read, Adjust, Join, Close };
struct LocalRequest {
  LocalOp op;
  Command command;
  uint32_t serial, received, revision;
};
struct LocalResult {
  uint32_t serial, revision;
  uint8_t level, lamp;
  const char *notice;
  bool accepted;
  uint8_t lowSeconds;
};

// The network accepts only absolute settings. Toggle is local and never replayed.
inline Command parseCommand(const char *s) {
  if (!strncmp(s,"cycle ",6)) {
    const char *p=s+6;
    uint16_t args[4]={};
    for(int i=0;i<4;++i){
      if (*p<'1'||*p>'9') return {};
      while (*p>='0'&&*p<='9') {
        if (args[i]>=1000) return {};
        args[i]=args[i]*10+(*p++-'0');
      }
      if (*p++!=(i==3?'\0':' ')) return {};
    }
    if(args[0]<2||args[0]>60||args[1]<5||args[1]>1800||args[0]>=args[1]||
       args[2]<60||args[2]>7200||args[2]<=args[1]||args[3]>100)return {};
    return {Action::Cycle,0,0,{args[0],args[1],args[2],uint8_t(args[3]),0}};
  }
  if (!strcmp(s, "mist on"))   return {Action::Start};
  if (!strcmp(s, "mist off"))  return {Action::Stop};
  if (!strcmp(s, "light on"))  return {Action::LightOn};
  if (!strcmp(s, "light off")) return {Action::LightOff};
  if (!strcmp(s, "off"))       return {Action::Off};
  if (!strcmp(s, "wifi setup")) return {Action::SetupWiFi};
  if (!strcmp(s, "calibrate wet")) return {Action::Calibrate};
  const bool mist = !strncmp(s, "mist ", 5);
  const bool warn = !strncmp(s, "warn ", 5);
  if (!mist && !warn && strncmp(s, "light ", 6)) return {};
  const char *p = s + (mist || warn ? 5 : 6);
  if (!*p || strlen(p) > 3) return {};
  unsigned value = 0;
  for (; *p; ++p) {
    if (*p < '0' || *p > '9') return {};
    value = 10 * value + (*p - '0');
  }
  if (warn) {
    if (value < kWarningFloor || value >= 450) return {};
    return {Action::SetWarning, 0, uint16_t(value)};
  }
  if (value > 100) return {};
  if (mist) return {value ? Action::Start : Action::Stop, uint8_t(value)};
  return {Action::SetLight, uint8_t(value)};
}

// "boot revision unix-expiry operation" with no trailing whitespace.
inline bool decodeReply(const char *line, const char *boot, uint32_t revision, int64_t now,
                        Command &cmd, bool &lease) {
  char prefix[40];
  const int n = snprintf(prefix, sizeof prefix, "%s %lu ", boot, (unsigned long)revision);
  if (n <= 0 || n >= int(sizeof prefix) || strncmp(line, prefix, n)) return false;
  const char *p = line + n;
  int64_t expires = 0;
  for (int i = 0; i < 10; ++i, ++p) {
    if (*p < '0' || *p > '9') return false;
    expires = 10 * expires + (*p - '0');
  }
  if (*p++ != ' ' || expires < now || expires > now + 10) return false;
  lease = !strcmp(p, "keep");
  cmd = parseCommand(p);
  return lease || cmd.action != Action::Invalid;
}

struct State {
  Cycle timer={};
  uint8_t level = 0;  // active mist percentage, zero is off
  bool light = false;
  uint8_t brightness = kDefaultLight;
  bool remoteMist = false;
  bool pairedLight = false;
  uint32_t lowSince = 0;
  uint8_t lowSamples = 0;
  uint16_t wetMa = 0;
  uint16_t warning = 0;
  uint8_t calStep = 0;
  uint32_t revision = 1;
  const char *notice = "ready";

  uint8_t duty() const { return light ? (brightness * 255u) / 100u : 0; }
  bool calibrating() const { return !strcmp(notice, "calibrating"); }
  uint16_t warnMa() const {
    return validWarning(wetMa,warning) ? warning : defaultWarning(wetMa);
  }

  void stop(const char *reason) {
    timer={};
    if (pairedLight) light = false;
    level = 0;
    remoteMist = pairedLight = false;
    calStep = 0;
    lowSamples = 0;
    notice = reason;
    ++revision;
  }

  // An adjustment during a run must preserve any low-water warning.
  void start(bool remote, bool pair, uint8_t percent) {
    if (!level) {
      lowSamples = 0;
      notice = "running";
      pairedLight = pair;
      if (pair) light = true;
    }
    // A same-level echo must not take over a button-started run.
    if (level != percent) remoteMist = remote;
    level = percent;
    ++revision;
  }

  void lamp(Command c) {
    // Changing the lamp explicitly makes it independent of the auto-off timer.
    pairedLight = false;
    if (c.action == Action::SetLight && c.percent) brightness = c.percent;
    light = c.action == Action::LightOn || (c.action == Action::SetLight && c.percent > 0);
    ++revision;
  }

  // Only compare fixed-duty probes. A normal probe breaks the low streak.
  // Count from the first low reading, including time spent confirming it.
  void waterSample(uint32_t now, bool marginal) {
    if (!level) return;
    const bool wasLow = lowSamples == kLowConfirmations;
    if (!marginal) lowSamples = 0;
    else if (lowSamples < kLowConfirmations) {
      if (!lowSamples) lowSince = now;
      ++lowSamples;
    }
    const bool isLow = lowSamples == kLowConfirmations;
    // This is telemetry only. Keep a pending stop valid across a warning.
    if (wasLow != isLow) notice = isLow ? "water-low" : "running";
  }

  bool lowExpired(uint32_t now) const {
    return level && lowSamples == kLowConfirmations && now - lowSince >= kLowWaterLimitMs;
  }

  uint8_t lowSeconds(uint32_t now) const {
    if (!level || lowSamples != kLowConfirmations) return 0;
    const uint32_t age = now - lowSince;
    return age >= kLowWaterLimitMs ? 0 : (kLowWaterLimitMs - age + 999) / 1000;
  }
};

// Active-high D6. A held button at power-up must be released before use.
class Button {
  bool raw = false, down = false, armed = false, pending = false, holding = false;
  bool brighter = true;
  uint32_t edge = 0, pressed = 0, released = 0, step = 0;
public:
  Command update(bool value, uint32_t now, const State &state) {
    if (raw != value) { raw = value; edge = now; }
    if (!armed) {
      if (!raw && now - edge >= 40) armed = true;
      return {};
    }
    if (raw != down && now - edge >= 35) {
      down = raw;
      if (down) {
        pressed = now;
      } else if (holding) {
        holding = false;
        brighter = !brighter;
      } else if (pending) {
        pending = false;
        return {state.light ? Action::LightOff : Action::LightOn};
      } else {
        pending = true;
        released = now;
      }
    }
    if (down && !holding && now - pressed >= 550) {
      holding = true;
      pending = false;
      step = now;
      if (!state.light || state.brightness <= 1) brighter = true;
      if (state.brightness == 100 && state.light) brighter = false;
      if (!state.light) return {Action::SetLight, 1};
    }
    if (holding && down && now - step >= 35) {
      step = now;
      if (brighter && state.brightness < 100) return {Action::SetLight, uint8_t(state.brightness + 1)};
      if (!brighter && state.brightness > 1) return {Action::SetLight, uint8_t(state.brightness - 1)};
    }
    if (pending && !down && !raw && now - released >= 275) {
      pending = false;
      return {Action::Pair};
    }
    return {};
  }
  bool busy() const { return down || pending || raw; }
};
}  // namespace funnel
