#pragma once
#include "Controls.h"

namespace local {
struct Request {
  funnel::Command command;
  uint32_t serial, received, revision, seen;
};
struct Snapshot {
  uint32_t serial, revision, stamp;
  uint8_t mist, light;
  const char *notice, *power;
  bool accepted;
  uint8_t low;
  uint16_t probe, wet, warning, left, next;
};

// The browser echoes a recent board clock and revision. Only a deliberate
// stop can override a concurrent button press or an intervening revision.
inline bool allowed(const Request &r, uint32_t now, uint32_t revision, bool busy, bool critical) {
  using funnel::Action;
  if (now - r.seen > 5000 || now - r.received >= 900) return false;
  const auto op = r.command.action;
  if (op == Action::Off || op == Action::Stop) return true;
  if (critical || busy || r.revision != revision) return false;
  return (op == Action::Start && r.command.percent > 0) || op == Action::SetLight || op == Action::Cycle;
}
inline bool number(const char *text, uint32_t &value) {
  if (!*text) return false;
  uint32_t n=0;
  for (; *text; ++text) {
    if (*text < '0' || *text > '9') return false;
    const unsigned digit=*text-'0';
    if (n > (UINT32_MAX-digit)/10) return false;
    n=n*10+digit;
  }
  value=n;
  return true;
}
}  // namespace local
