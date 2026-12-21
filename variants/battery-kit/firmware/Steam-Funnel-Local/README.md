# Steam Funnel Local

See the [Steam Funnel handoff](../../STEAM-FUNNEL.md) for the matching hardware and both firmware choices. This sketch expects a setup password already saved by the [hosted firmware](../SteamFunnel/README.md#one-time-binding-for-a-fresh-xiao). On a fresh board the hotspot stays off.

A separate Arduino sketch for one XIAO ESP32-C6 on a MistMaker Battery Kit V0.4.1. The C6 creates a password-protected Wi-Fi network and serves the whole phone controller itself. The embedded page includes its fonts, interactive funnel illustration and controls. No internet, router, application install or cloud service is required.

## Preview without hardware

Open [web/index.html](web/index.html) directly from disk. The **Preview** badge means all values are simulated, including the wick readings. No requests go to the device. The [phone screenshot](checks/webkit-running.png) shows simulated controls.

## Arduino IDE

1. Keep the entire `SteamFunnelLocal` folder together and open [SteamFunnelLocal.ino](SteamFunnelLocal/SteamFunnelLocal.ino). The embedded header is ready to compile. No separate filesystem upload is needed.
2. Use **XIAO_ESP32C6** with Espressif esp32 **3.3.10** and MistMaker **2.5.0**. Select the XIAO's USB port.
3. Set **USB CDC On Boot** to **Enabled**, **Partition Scheme** to **Default 4MB with spiffs** and **Erase All Flash Before Sketch Upload** to **Disabled**. Keep those settings to retain existing NVS data.
4. If you choose to upload later, this replaces the running controller on the C6. It leaves both outputs off at boot. The Serial Monitor accepts `help`, `status` and `off` at 115200 baud with Newline.

## Connect the phone after upload

1. Use the original **code 1** Wi-Fi QR on your private pairing card or join **Steam-Funnel-C6** with its existing setup password. Keep that password private. The board accepts one Wi-Fi station at a time.
2. Stay connected when the phone says there is no internet. The local page may appear automatically. Otherwise open [http://192.168.4.1/](http://192.168.4.1/) in Safari or Chrome. Use the explicit HTTP address. **Direct Wi-Fi** appears after a real board response.
3. Try the light first. Before starting mist, fill the cup with power removed, fully soak and seat the wick, keep the electronics dry, and stand the funnel upright. Use the switches, sliders or drag vertically on the opening and light bands. Start with a low setting. **Stop all** ends mist, the timer and the lamp.
4. Tap **Wick** to see the latest disc current, warning threshold and wet reference for the active power source. The reading estimates wick contact. It does not measure remaining water volume. While idle, a displayed reading is historical.
5. To repeat bursts, turn mist off and select **Timer**. It requires a calibrated power source and adequate battery. The last active mist level is used, initially 50%. Check the displayed level and confirm the wet setup. The first burst starts immediately. Tap the timer again to cancel. A reset clears the timer.

**Stay nearby.** Disconnecting the phone or closing the tab leaves accepted settings running. If mist is running and the page is unreachable, tap the kit button once to stop. Do not run dry.

## Battery Kit button

Use the kit's D6 button. Leave the XIAO's BOOT and RESET buttons alone.

| Gesture | Result |
| --- | --- |
| Tap once while idle | Start at 50% mist with the lamp after the wick check. |
| Tap once during manual mist | Stop mist and turn off the lamp. |
| Tap once during a timer | Cancel the whole session, even between bursts. |
| Tap, then hold the second press during manual mist | Adjust mist from 1% to 100%. Release to keep that level. Repeat to reverse direction. |
| Double-tap and release | Toggle the nOOd lamp. |
| Hold without a first tap | Dim or brighten the lamp. Release to keep the brightness. |

To raise mist, start a quick double-tap and keep the second press down. Begin the second press within 275 ms of releasing the first. Adjustment starts after about half a second, at roughly one percentage point every 35 ms. It starts upward unless already at 100%. The phone shows the level. This gesture cannot start mist or change a timed session. Each new single-tap start uses 50%.

The sketch keeps the [XIAO user LED](https://files.seeedstudio.com/wiki/SeeedStudio-XIAO-ESP32C6/XIAO-ESP32-C6_v1.0_SCH_PDF_24028.pdf) and the kit's white D7 status LED off from setup onward, including during probes. Charging indicators and the kit's red 5 V indicator are wired to hardware. The red light can come on whenever the boost rail powers the mist disc. The sketch cannot control indicators before it starts.

## Scope and protections

- The Wi-Fi access point stays available while powered, including after the previous ten-minute setup limit. It uses more idle battery than a sleeping controller. Only people you trust should have the Wi-Fi password. Local HTTP relies on the private WPA2 network. The draft opens no service on a router or public network.
- The draft reads the existing setup password from `steam/pin` and the per-source profiles from `funnel-sense`, including legacy wet references. It never reads the home Wi-Fi or relay keys. It makes no application NVS writes. If the existing setup password is missing or invalid the hotspot stays off. No open or default-password fallback is provided.
- This is a standalone local version. There is no remote control through Vercel, router setup, profile editing or recalibration. The lightweight animated illustration replaces the larger hosted 3D assets. To resume hosted control, use the original Steam Funnel firmware with the same partition and erase settings.
- The browser uses same-origin requests. Only explicit actions issue commands. Requests carry a per-boot token, a recent device timestamp and a state revision. Stale adjustments are rejected. A valid fresh stop can take priority over a revision change. The HTTP worker uses a queue so network waits stay out of the control loop.
- The original 0–100% scale is retained. At 100% the level is 255 with the explicit 85/255 PWM cap at 108.7 kHz. The normal startup probe and roughly five-second fixed-duty checks are retained. Dry, disconnected, invalid, high-current and stalled checks stop mist. Three consecutive marginal readings arm the two-minute cutoff measured from the first low reading. A normal reading clears it. A timed session cancels on a low probe or power change. Critical battery stops outputs and sustained critical readings on the cell lead to deep sleep.

## Verification

The sketch was compiled for `esp32:esp32:XIAO_ESP32C6` using the installed board core and library. Hardware was not flashed or operated for this draft. Actual phone association, radio range, captive window behavior, battery runtime and physical mist still require a device test.

The safety harness in `checks` uses simulated pins, time, power, profile storage and request queues with the real MistMaker library. Run `bash checks/simulate.sh /path/to/MistMaker` with a C++17 compiler. The optional Playwright check `node checks/page.mjs webkit` or `node checks/page.mjs chromium` uses only a file preview and a simulated controller. To edit the embedded page, change `web/page.template.html`, `web/controls.js` or `web/funnel.svg` and run `python3 build_page.py` to regenerate both `web/index.html` and `SteamFunnelLocal/LocalPage.h`.

See the [Espressif ESP-NOW description](https://docs.espressif.com/projects/esp-idf/en/latest/esp32c6/api-reference/network/esp_now.html), [Arduino ESP32 Wi-Fi access point guide](https://docs.espressif.com/projects/arduino-esp32/en/latest/libraries/wifi.html) and [ByProduct Lab MistMaker library guide](https://docs.byproductlab.com/library/).
