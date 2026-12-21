# Hosted controller test record, December 16, 2026

These results describe the hosted controller and earlier physical builds. For the Nested C prototype and the separate direct Wi-Fi sketch, see the [Steam Funnel handoff](../../STEAM-FUNNEL.md). The run instructions below use the repository paths.

The illuminated v15 guide and tool-free V2 use the same lamp sketch, piezo and controller. The revised controller targets both. The original enclosure, CAD, printable files and bring-up sketches are unchanged.

## Baseline

- [Board and kit contents](https://shop.byproductlab.com/kits/battery-kit) list V0.4.1 across all tiers. Board Only needs an added XIAO. The Maker Pack includes the C6. The plug-and-play enclosure and US 800 mAh battery differ from the custom printed funnel and its selected cell.
- [Production hardware](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/battery-kit/hardware) uses the V0-4 KiCad filename. The board review and production files identify the July V0.4.1 changes to R8, R22 and R7. Confirmed against the IPC netlist that D9 is J8 pin 3, ground is J8 pin 6, J2 pin 1 is battery positive and J3 is the piezo.
- [Enclosure branch at 96de9b6](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/96de9b6bd36df12fdd6257e29e8bd372e4d44b1e/variants/battery-kit/enclosure/nyc-steam-funnel) and the local V2 guide establish the 470 Ω lamp wiring. The assembled V2 CAD meshes supply the interactive model.
- [Arduino main at 487b25a](https://github.com/owochel/MistMaker/tree/487b25a56600277a5a718b6f133905e9d6c1cb05) identifies itself as 2.6.0. The latest [tagged GitHub release](https://github.com/owochel/MistMaker/releases/tag/v2.5.0) and installed library were 2.5.0 at review. The sketch sets the cap to 85 explicitly.

## Model controls and timer

Tested touch interactions in WebKit and Chromium at phone, landscape and desktop sizes. The opening and plume were tested in full, close-up and light views at 390×844, 320×568, 844×390 and 1440×900. WebKit with a local WebSocket relay and Chromium using the HTTPS fallback each controlled a simulated C6 with deliberately delayed acknowledgements. Both sent changes before release, skipped intermediate samples, handled a drag back to zero and prioritized a switch stop while a change was pending. A failed wick check, cancellation or reboot discarded queued movement. These tests involved no physical mist or light changes. The previous version also tested timer confirmation and cancellation. A loopback test used two separate WebSocket servers sharing a simulated command store. The firmware tests exercised offline repeats, cancellation, wick fault, source change, expiry and clock rollover on both versions. New timed mist bursts were simulated only. Earlier calibration and wet-run records below refer to the preceding releases.

## Deployment verification

The hosted app matched the production JS and CSS. Anonymous control and upgrade requests returned 401. A device-authenticated upgrade returned 101. The existing paired XIAO was updated over USB using the 2.5.0 build and the same partition layout. The board joined Wi-Fi, reported `relay=push` during a WebKit phone session and returned to `relay=idle` when it ended. The browser received nine successful replies on one socket. USB and the controller agreed on the 238 mA USB reference, 179 mA warning, mist off, timer off and 100% light. No new wick check was requested. The board had no fresh current reading after the reset.

A separate test set the existing lamp brightness to 100% once and saw the matching revision 271 ms later. This includes network and status-read time in one warm-session sample. Reopening the client preserved that revision. Both temporary pairings were removed. The updated version was tested on USB. Actual battery consumption, the battery profile on this release and visible timed mist are unverified. The video uses the local preview.

## Tests performed

| Check | Outcome |
| --- | --- |
| Arduino CLI 1.3.1, esp32 3.3.10, XIAO_ESP32C6, default partition | The controller used 1,299,488 bytes with 2.6.0 and 1,299,484 with 2.5.0. Static RAM was 44,544 bytes. The USB startup test used 273,768 and 273,764 bytes respectively, with 14,652 bytes of static RAM. |
| Host simulation against both library sources | Both sketches passed with address and undefined behavior sanitizers. The simulations checked all 101 [PhoneDemo](https://github.com/owochel/MistMaker/blob/487b25a56600277a5a718b6f133905e9d6c1cb05/examples/PhoneDemo/PhoneDemo.ino#L153-L160) mist percentages, the 85/255 ceiling, the startup timeout, all 101 lamp percentages, gestures, independent outputs, a level change during a probe, missing and dry disc, excessive current, low battery, timer rollover, stale messages and loss of contact. A simulated ten-minute disconnection preserved both outputs. A normal reading canceled the warning, sustained marginal readings stopped mist at two minutes, and a dry or stalled probe stopped mist sooner. |
| Browser interaction | Passed on Chromium and WebKit with touch input, drag separation, lamp recall and a simulated board. Tested 30% start, 1%, 100%, 65%, zero, 65% recall and independent 56% lamp brightness. |
| 3D interaction | Chromium and WebKit passed on the local site and offline copy. Checked close-up and wide framing, independent tower and barrier drags, reset, and base taps through the barrier opening. Chromium touch emulation also checked each of the four light bands and the top edge at 320×568, 390×844, 844×390 and 1440×900 with reduced motion. |
| Layout | Checked 320×568, 375×667, 390×844, 412×915, 844×390, 768×1024, 1024×768 and 1440×900. |
| Vite production and standalone HTML | Built locally. Verified 3D, tap controls, connection dialog, production content policy and fallback if the GLB fails. |
| Node tests | Twenty-seven passed, including live and retained wick readings, adjustable warning thresholds, calibration, legacy reports, the low-water countdown, credentials, command expiry, offline rejection, replay, idle polling and the Wi-Fi setup interlock. |
| Warning slider | WebKit and Chromium passed simulated drag, keyboard, reset, rejection, lost connection, profile change and older firmware tests. Chromium also passed touch dragging. The C6 simulation on both library versions confirmed that a warning edit preserves the low-water timer until a fresh probe, and that a successful calibration resets its profile’s warning. |
| Live warning adjustment | Uploaded the adjustable firmware with MistMaker 2.5.0. USB retained its 238 mA reference. The deployed site changed the warning from 179 to 180 mA by dragging and restored it to 179 mA with Reset. The C6 reported both changes with mist off and light at 100%. The battery profile was tested in simulation for this update. Adjust-Warning.png and Dragging-Warning.png use simulated probes. Warning-Reset.png shows the real board after the test. |
| Wick display | WebKit and Chromium passed simulated live, warning, idle, offline and missing-reading cases. A paired WebKit session on the production site showed 206 mA followed by 200 mA on battery power, with the C6 reporting 177 mA for the warning and 236 mA for the wet reference. The display matched the report. No output commands were sent. These values estimate wick contact and cannot indicate the volume of water remaining. |
| Vercel deployment and Redis | Deployed on steam-funnel.vercel.app. Verified the live pairing, session resumption, cross-origin rejection and revocation endpoints without sending commands. Tested authorization, a simulated board report and acknowledgement, and a stale command conflict. Keys and the private pairing card are excluded from the package. |
| Phone network changes | On the local HTTPS production build, Chromium and WebKit using a simulated C6 verified the private link flow, locked controls on first visit, rejection of setup during mist, the setup request without Wi-Fi credentials, reconnection on a new boot and the choice to stay paired or forget this phone. Tested low readings, offline display and resuming without duplicate commands in both browsers. Low-Water.png and Connection-Lost.png use a simulated board. |
| Setup form | Tested the actual compressed form in PortalPage.h with simulated responses, sliders and dummy credentials in WebKit and Chromium. Checked 320×568, 390×844, 412×915 and 844×390, input validation, special characters, local submission and cancel. Wi-Fi-Setup.png is the WebKit rendering. |
| USB hardware | The previous fixed-timer firmware was flashed with MistMaker 2.5.0 and its flash hashes verified. The C6 reported phone setup mode, USB power, mist off and D9 at 255/255. A serial reading confirms the commanded level, not the observed brightness or plume. |
| Wet calibration | Uploaded the calibration firmware with MistMaker 2.5.0 and verified the hashes. A single live request on USB yielded five readings from 235.5 to 240.0 mA. The board saved a 238 mA reference with a 179 mA threshold. On battery the production button triggered one test with five readings from 233 to 238 mA. The board saved a 236 mA reference with a 177 mA threshold. Both ended with light 100% and mist off. These are measurements from one assembled funnel. |
| Calibration UI | Tested start, progress, cancel, old firmware gating, active mist rejection and result screens on simulated devices in WebKit and Chromium. The battery result was verified on the production site with a real XIAO. |
| Wet-wick run | On the preceding firmware, after setup closed, the board accepted `mist 64` with the lamp at 100%. It reported running with an initial 225.4 mA probe and subsequent 280.4 and 291.9 mA probes. These are samples of the disc check, not continuous supply current. |

Run `bash checks/test-firmware.sh /path/to/MistMaker` from `controller/`. It compiles the real sketch and library against simulated pins, ADC, clock and network queue. For the relay run `npm ci && npm test && npm run build` in `controller`.

## Readability and timer checks

- WebKit and Chromium each passed 130 layout checks, with simulated connected, offline, timer, warning and fault states. Widths ranged from 280 to 1529 CSS pixels. The setup and network-change step badges have a measured contrast of 10.72 to 1 in both themes.
- Tested standard values, an active timer between presets, invalid option combinations, the last pause and a 29:58 countdown. Checked touch interaction on the plume, opening, light bands and barrier in both browsers.
- Tested 30 frames of full mist per size in close-up at 1529 × 1032, 810 × 975 and 390 × 844. Both browsers reported zero opacity in the outer two pixels on each side of the mist with no loss of peak opacity in the middle.

For an optional repeat check, install Playwright and its Chromium and WebKit browser engines in a local test environment. In `controller/`, run `npm run build`, `node tools/preview.js`, `node checks/readability.mjs webkit` and `node checks/mist-edges.mjs webkit`. Repeat with `chromium`. The checks use simulated reports and the generated offline preview. Screenshots go into `controller/output`.

## Pending

The wet references were measured on the actual board. Sensitivity to low water and false warnings during sustained use still need observation on the assembled funnel. Keep the wick wet and stop before it dries. Confirm visible mist across levels, brightness behind the print, running current, temperature, battery cutoff and router changes in person.
