#!/bin/bash
# Run from the controller directory with an explicit path to a MistMaker library.
set -eu
checks="$(cd "$(dirname "$0")" && pwd)"
lib="${1:?Supply the path to a MistMaker library folder}"
sketch="${2:-$checks/../../firmware/SteamFunnel}"
work="$(mktemp -d)"
cp "$sketch/SteamFunnel.ino" "$sketch/Controls.h" "$work/"
cp "$sketch"Test/SteamFunnelTest.ino "$checks/startup.cpp" "$work/"
cp "$checks/Arduino.h" "$checks/esp_sleep.h" "$checks/test.cpp" "$work/"
cp "$checks/MockLink.h" "$work/FunnelLink.h"
for target in test startup; do
  clang++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined -g \
    -DARDUINO_XIAO_ESP32C6 -DARDUINO_USB_CDC_ON_BOOT=1 -DARDUINO_ARCH_ESP32 \
    -I"$work" -I"$lib/src" "$work/$target.cpp" "$lib/src/MistMaker.cpp" \
    "$lib/src/boards/board_xiao_esp32.cpp" -o "$work/simulate"
  "$work/simulate"
  "$work/simulate" fail
done
