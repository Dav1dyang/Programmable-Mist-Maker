# Steam Funnel for XIAO ESP32-C6

**Building Nested C?** This is the firmware for the [hosted controller](../../controller/). Use the [Nested C guide](../../enclosure/nyc-steam-funnel/Nested-C/) for assembly, wick length and filling. The short wick and cup dimensions in step 5 below apply only to the earlier Illuminated enclosure. See the [software comparison](../../STEAM-FUNNEL.md) before choosing a sketch.

The sketch runs on the [Battery Kit V0.4.1](https://shop.byproductlab.com/kits/battery-kit) with either the [Illuminated v15 enclosure](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/96de9b6bd36df12fdd6257e29e8bd372e4d44b1e/variants/battery-kit/enclosure/nyc-steam-funnel) or the tool-free Illuminated V2. The button and USB serial controls work offline. The optional Wi-Fi client requires a configured controller service.

## First run

1. Unplug USB and disconnect the cell. Wire **J8 pin 3 (D9) → 470 Ω, ¼ W → the positive tab with a hole** on one [Adafruit #6154 warm-white nOOd](https://www.adafruit.com/product/6154). Wire the other tab at that same end to **J8 pin 6 (GND)**. Insulate the two joints separately. Keep the resistor in the dry base. Leave it in circuit at every brightness. This is the guide's dim, direct-drive configuration.
2. Keep the cell disconnected for initial USB testing. In Arduino IDE install **esp32 by Espressif Systems 3.3.10** and **MistMaker 2.5.0** or the [2.6.0 source ZIP](https://github.com/owochel/MistMaker/archive/487b25a56600277a5a718b6f133905e9d6c1cb05.zip). Use **Sketch → Include Library → Add .ZIP Library** for the library archive only.
3. Keep `SteamFunnel.ino`, `Controls.h`, `FunnelLink.h`, `PhoneSetup.h` and `PortalPage.h` together. Open **SteamFunnel.ino**. Select **XIAO_ESP32C6**, **USB CDC On Boot → Enabled**, and the default 4 MB partition. Leave full flash erase disabled to preserve existing settings. Connect a USB data cable, select the port and upload. Both outputs start off on a cold boot. No network credentials are needed for button control.
4. First test the lamp by double-tapping the kit button or sending `light 38` from Serial Monitor at **115200 baud, Newline**. Try `light 10`, `light 65` and `light off`. Do not run mist or the disc test with a dry wick.
5. With power removed, plug the factory piezo into **J3**. Leak-test the cup and base away from electronics. For Illuminated use a soaked **Ø5 mm wick, 29.4 mm wet length, tip 1.2 mm proud**. Start with 4 mL, below the 4.45 mL working fill. Dry the outside and keep it upright. Reconnect USB, send `test` and look for `probe-ok`. Then try a short mist run. Stop before the wick dries.
6. Before battery use, disconnect USB, check the protected 1S cell's connector polarity with a meter and confirm **J2 pin 1 positive, pin 2 negative**. Follow the [Battery Kit guide](https://docs.byproductlab.com/boards/battery-kit/). Check light visibility, current, heat, manual stop and power handoff on your actual assembly.

## Quick serial test

For an initial USB check, open the separate `SteamFunnelTest/SteamFunnelTest.ino` in the full download. It uses the same board, wiring, library and Serial Monitor settings. Both outputs start off. Send one line at a time and keep the wick wet. Each test runs for ten seconds, with a brief disc check before mist starts. Send `0` at any time to stop both outputs.

| Test command | What to look for |
| --- | --- |
| `1` | The nOOd lights at 96/255 PWM and brightens to full PWM after five seconds. |
| `2` or `mist 30` | Mist alone at 30%. |
| `3` or `both 30` | Mist at 30% with the same lamp test. |
| `mist 60` or `both 100` | Start a new test at any whole percentage from 1 to 100. The monitor prints the commanded D0 PWM. |
| `0`, `mist 0`, `both 0` | End the test and switch off both outputs. |

## Full controller controls

| Action | Result |
| --- | --- |
| Tap once | Start 30% mist with the light at the remembered brightness, or stop both if mist is running. Allow a short pause for double-tap detection and the disc check. |
| Tap twice quickly | Toggle the lamp without changing the mist. |
| Hold for about half a second | Ramp brightness. Release at the desired level. Hold again to reverse. From off the lamp begins near minimum. |
| `light 1` through `light 100` | Set lamp brightness from 1 to 100%. |
| `light off` or `light 0`, then `light on` | Turn off and recall the last nonzero level. Resets to 38% on reboot. |
| `mist 1` through `mist 100` | Start or change mist in one-point steps. The lamp stays at its current setting. |
| `mist on`, `mist off` or `mist 0` | Start at 30% from off, or stop only the mist. Sending `mist on` during a run keeps the current setting. |
| `t`, `off` | Single-tap action or unconditional all-off. |
| `cycle 5 300 1800 30` | With a full cup and a soaked, calibrated wick, mist for 5 seconds at 30% every 5 minutes for 30 minutes. Starts immediately. |
| `status`, `help` | Show outputs, latest measured probe current, power source and Wi-Fi association, or list the controls. |
| `calibrate wet` | With a full cup and soaked wick, take five short wet readings while mist is off. Leave the lamp unchanged. Cancel with `mist off` or the kit button. |
| `warn N` | Save a warning in whole mA for this power source. N must be at least 130 and below the calibrated wet reference. Check `warnMa` in the response. |
| `test` | Turn both outputs off, briefly probe the wet disc with the lamp off and leave everything off. |
| `wifi setup` | On a board with a setup password, open the temporary phone network when mist is off. |

Holding the button now dims the lamp. For the original full board acceptance test, use [BatteryKit_BringUp](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/battery-kit/firmware/BatteryKit_BringUp). This sketch's `test` is a shorter disc check.

## Repeating mist

Use **Timer** in the paired controller. Choose a burst length, interval between starts and total session length. The C6 drives each burst locally. Serial syntax is `cycle ON EVERY TOTAL LEVEL`, with seconds for the first three values. ON is 2–60, EVERY is 5–1800 and TOTAL is 60–7200. ON must be shorter than EVERY and EVERY must be shorter than TOTAL. LEVEL is 1–100. The serial field `cycle` shows seconds remaining.

Use only with a full cup, a soaked wick and a verified wet calibration for the connected power source. Stay nearby. The C6 probes before each burst. A reading under the warning threshold, power change, low battery or fault cancels the whole session. This is stricter than continuous mist. In a session a single button tap or `mist off` cancels even during a pause. The lamp stays independent. Manual mist commands replace the session. A reset clears it. Stop the timer before calibration or Wi-Fi setup.

## Behavior and limits

- D9 uses a separate [LEDC](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html) channel at 1 kHz. A 38% setting reproduces 96/255 PWM. Percentages are electrical duty. The filament, resistor and translucent print determine visible brightness.
- Both sketches follow [PhoneDemo](https://github.com/owochel/MistMaker/blob/487b25a56600277a5a718b6f133905e9d6c1cb05/examples/PhoneDemo/PhoneDemo.ino#L153-L160). They pass the integer part of `percent × 255 / 100` to `setLevel`. D0 drives the piezo at 108.7 kHz with [MistMaker 2.6's normal cap](https://github.com/owochel/MistMaker/blob/487b25a56600277a5a718b6f133905e9d6c1cb05/src/MistMaker.cpp#L64-L80) even with 2.5 installed. At 30%, 50% and 100%, the PWM settings are 25, 42 and 85 out of 255. Adjacent percentages sometimes share the same PWM setting. Visible mist depends on the disc and wick and may be faint or absent at low settings. D3 enables the boost converter, D6 reads the button and D7 indicates drive.
- **Stay with the funnel.** It holds its last accepted light and mist levels when the phone sleeps, the tab closes or Wi-Fi drops. With normal probe readings there is no fixed run limit. Tap the kit button once during mist to stop both outputs. The separate mist switch leaves an independently set lamp alone. A deliberate power cycle always starts with both outputs off.
- At the fixed 64/255 water probe, three consecutive readings at or above 110 mA but below the current warning threshold indicate possible low water. The two-minute clock runs from the first such reading. A probe at or above the active warning threshold clears the warning. Sliders, status requests and reconnecting leave the countdown alone. A reading below 110 mA may already mean a dry wick. It stops mist on that check. Missing disc, high current, stalled checks and critical battery still stop operation. A stop requires a new start.
- The default 130 mA warning threshold comes from the [kit bring-up notes](../BatteryKit_BringUp/README.md). [MistMaker measures current](https://docs.byproductlab.com/library/#disc-water-detection), so the wick can dry out even with a normal reading. Verify the boundary on this assembly. Check serial `status` for `probe`, `state=water-low`, `lowSeconds` and `state=water-stop`. Stop before the wick dries and refill with power off.
- D2 reads disc current. The initial check uses brief drive pulses. The full sketch checks for high current and repeats a fixed 64/255 measurement every five seconds, then restores the latest requested level. You may see a brief change in the plume. Below the presence-test drive, disc detection relies on these periodic checks. Current only indicates wick contact indirectly. Watch the water and stop before the wick dries. A bad reading stops mist and requires another deliberate start.
- For `check-wick`, refill and reseat the soaked wick. For `check-disc`, turn off power and check J3 and seating. For `high-current`, disconnect power and inspect the disc and board. If a properly wetted head still fails, record the probe current and check the assembly against the kit firmware before changing thresholds.
- D8 identifies USB power. The board uses D1 for cell readings only on battery. Below the critical threshold of 3.20 V, both outputs stop. Repeated critical readings put the C6 into deep sleep. Connect USB and press reset to restart.

## Calibrate water detection

1. Stop mist. With power off, fill to the working mark and seat the soaked wick against the disc. Dry the outside and keep the funnel upright. Use the power source you want to calibrate.
2. On the paired [controller](https://steam-funnel.vercel.app/), open **Connected → Calibrate water detection**. Confirm the wet setup and tap **Start calibration**. You can also send `calibrate wet` from Serial Monitor while the phone hotspot is closed.
3. Leave the funnel still during the five short pulses. The lamp keeps its setting and mist ends off. The button or **Stop calibration** cancels the checks. Closing the browser leaves the bounded test running on the C6.
4. Look for **Calibration saved** or `state=cal-saved`. The board stores the median of five rounded fixed-duty readings in its nonvolatile memory. USB and battery have independent references. Repeat after replacing or reseating the wick or disc.

The [MistMaker calibration code](https://github.com/owochel/MistMaker/blob/487b25a56600277a5a718b6f133905e9d6c1cb05/src/MistMaker.cpp#L246-L248) uses 75% of a wet reading. This controller uses that ratio for the warning, rounded to whole mA with a 130 mA floor. The 110 mA possible-dry cutoff, missing-disc checks and high-current stop remain separate. A spread greater than 20% of the median, invalid samples, a power change or a canceled test cannot replace the previous reference. A low battery blocks calibration. Never calibrate dry.

Tap **Wick** and drag the gold divider to adjust the warning while mist is on or off. The C6 stores each power source’s wet reading and warning together in flash. It reads the previous firmware’s saved references on upgrade. **Reset** and successful recalibration restore the 75% default for the current source. Changing this threshold leaves the low-water countdown running until a fresh probe clears it. The separate dry-wick and disc cutoffs are fixed.

Serial `wetMa` is the stored reference for the current power source, or zero if unset. `warnMa` is the warning threshold, `warnAdjust=1` indicates adjustable firmware, `calStep` counts completed checks during the test, and `probe` is the latest reading. The board has no direct measurement of remaining water volume. A wet reference alone cannot prove that a nearly empty cup will be detected.

## Phone setup on a bound board

1. With no saved network the board opens **Steam-Funnel-C6**. Hold the kit button across reset to request setup again. If a previously saved network is unreachable at boot, setup opens after 20 seconds. The private network closes after ten minutes of inactivity.
2. Scan code 1 and join even without internet. Open [192.168.4.1](http://192.168.4.1/) if the setup screen does not appear. Use the independent 0–100% light and mist sliders directly, with a soaked wick and the funnel upright. This works offline. The same water checks apply if the phone leaves. Closing the page or idle hotspot expiry leaves the outputs at their last settings. Choosing **Stop mist & finish without saving** explicitly ends a direct mist test. The physical button and serial can stop mist. For a new start in setup, use the phone.
3. Stop mist before connecting. Select or type a 2.4 GHz network name and enter the password. Tap **Save & connect**. The XIAO closes its setup page and joins in station mode. It saves the new network only if it connects within 20 seconds. If the private network returns, reconnect and try again. **Finish without saving** keeps the previous settings.
4. Return to normal Wi-Fi and scan code 2 to pair the hosted 3D controller. The same browser remembers this funnel for up to 90 days. To switch networks, use **Connected → Change Wi-Fi → Start Wi-Fi setup**. Rejoin the hotspot with code 1 if needed. Starting a new setup session can briefly interrupt the lamp. Its last setting returns automatically. A cold boot leaves both outputs off.

Check the serial `relay` field for `phone-setup`, `testing-wifi`, `idle`, `push` (WebSocket) or `connected` (HTTPS). A radio in setup can also say `wifi=joining`. The private network supports one phone at a time. Only the board receives the home password. In normal operation the C6 connects outward over HTTPS and opens a verified TLS WebSocket when a viewer is active. The board handles mist and the low-water timer locally, even if the relay is unreachable. A browser must reconnect to send new commands.

## One-time binding for a fresh XIAO

Skip this step on an already paired board. The firmware download contains no credentials. Use a private USB console at 115200 baud with both outputs off. For the existing deployment, use the matching device key and a randomly generated 20-character lowercase hex setup password. On a separate deployment, first change the allowed host in `FunnelLink.h` to your own verified controller hostname, then compile and use that same host below.

```text
host steam-funnel.vercel.app
key YOUR_DEVICE_KEY
provision YOUR_SETUP_PASSWORD
```

The board restarts into phone setup. Keep the setup password for the first QR code. The second code uses the separate browser control key. See the [controller guide](../../controller/README.md) in the full source download.

## Network and power

The C6 uses [minimum modem sleep](https://docs.espressif.com/projects/esp-idf/en/latest/esp32c6/api-guides/wifi-driver/wifi-performance-and-power-save.html) in station mode. An idle device checks for viewers every 15 seconds. The active WebSocket sends changes and periodic reports. If it drops, HTTPS takes over and socket retries back off. The radio remains associated. Actual runtime depends on the access point, battery, lamp and mist settings. The direct setup page uses system text alongside subset display fonts to fit the existing app partition.

## Optional USB network entry

With both outputs off, use a private USB console at 115200 baud. Send each line separately, substituting your own values. Use a 2.4 GHz network. The host is a DNS name with no scheme or path.

```text
ssid YOUR_NETWORK
pass YOUR_NETWORK_PASSWORD
host YOUR_CONTROLLER_HOST
key YOUR_DEVICE_KEY
save
```

The device key must be 32–64 hexadecimal characters. Use a separate key in the browser. Settings go into the board's flash on `save`, which restarts the device. No credentials are part of this sketch. Serial input may remain in terminal history, and ordinary board flash is not a secure vault. Run `off`, then `forget` before sharing the board. A joined Wi-Fi network alone does not confirm a working HTTPS connection.

## Build check

```sh
arduino-cli compile --fqbn esp32:esp32:XIAO_ESP32C6 SteamFunnel
```

Verified with Arduino-ESP32 3.3.10 and MistMaker 2.5.0 and 2.6.0 on the default partition. Use the serial status and the physical assembly to confirm wick contact, light and mist output, power and connectivity on each build.
