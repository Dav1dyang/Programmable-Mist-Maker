#!/bin/bash
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
source_dir="$here/../SteamFunnelLocal"
lib="${1:?Pass the path of an existing MistMaker library}"
work="$(mktemp -d)"
cp "$source_dir"/{SteamFunnelLocal.ino,LocalProtocol.h,Controls.h} "$work/"
cp "$here"/{Arduino.h,esp_sleep.h,safety.cpp} "$work/"
cp "$here/MockWiFi.h" "$work/LocalWiFi.h"
clang++ -std=c++17 -Wall -Wextra -fsanitize=address,undefined -g \
  -DARDUINO_XIAO_ESP32C6 -DARDUINO_USB_CDC_ON_BOOT=1 -DARDUINO_ARCH_ESP32 \
  -I"$work" -I"$lib/src" "$work/safety.cpp" "$lib/src/MistMaker.cpp" \
  "$lib/src/boards/board_xiao_esp32.cpp" -o "$work/simulate"
"$work/simulate"
"$work/simulate" fail
