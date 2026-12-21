# NYC Steam Funnel handoff

**December 21, 2026 · [Nested C build guide](enclosure/nyc-steam-funnel/Nested-C/Build-Nested-C.pdf) · [Print projects](enclosure/nyc-steam-funnel/Nested-C/Bambu/) · [Fusion and STEP](enclosure/nyc-steam-funnel/Nested-C/CAD/)**

Nested C is the latest physical design on this branch. Both sizes use the [V0.4.1 Battery Kit](hardware/) and a XIAO ESP32-C6. The two phone controllers below are alternative sketches for that single board. You can try either interface from a downloaded checkout without a device or account.

| | Hosted 3D controller | Direct Wi-Fi controller |
| --- | --- | --- |
| Open from disk | [Interactive 3D preview](controller/preview/Steam-Funnel-Preview.html) | [Phone preview](firmware/Steam-Funnel-Local/web/index.html) |
| Firmware | [SteamFunnel](firmware/SteamFunnel/) | [SteamFunnelLocal](firmware/Steam-Funnel-Local/) |
| Edit | [Web app](controller/src/), [relay](controller/server/), [API](controller/api/funnel/) and [setup page](controller/setup/) | [Embedded page template, controls and illustration](firmware/Steam-Funnel-Local/web/) |
| Connection | The board joins Wi-Fi. The phone and board communicate through the hosted relay. The temporary hotspot is for setup. | The board serves the page at `http://192.168.4.1/` on its own network. It requires an existing setup password in board storage. |
| Controls | Button starts at 30%. Supports wet calibration, warning adjustment and timed mist. | Button starts at 50%. Tap then hold the second press to change manual mist. Reads saved calibration. |
| Evidence | [Earlier hosted tests](controller/checks/Build-notes.md) include a paired board. The models in those tests predate Nested C. | Compiled and simulated. Phone association, range, runtime and physical operation still need testing. |

Both sketches start with outputs off. A disconnected phone can leave accepted settings running. Keep the device supervised. The [USB test sketch](firmware/SteamFunnelTest/SteamFunnelTest.ino) is a separate diagnostic.

## Which model to edit

![Nested C exterior, cable routing and tank section](enclosure/nyc-steam-funnel/Nested-C/Section.png)

- **Enclosure** · Choose [Full or Short](enclosure/nyc-steam-funnel/Nested-C/README.md#pick-a-height-by-checking-your-hardware) using the actual J3 leads and wick. Use the corresponding F3D or STEP assembly for CAD and the Bambu 3MF projects for printing. Use this revision's wick dimensions. The earlier Illuminated cup uses a different wick.
- **Parametric sources** · Unpack [Source-C.zip](enclosure/nyc-steam-funnel/Nested-C/Source-C.zip) into an empty workspace. Start with `READ-ME.md`. The assembly scripts are in `C/`, including `nested.py` for the tank, `layout.py` for the light and `keyway.py` for the button. Keep the supplied reference geometry with them.
- **Web model** · The [viewer meshes](controller/tools/v2-meshes/) represent the earlier 224 mm V2. Full and Short are about 232 and 192 mm tall. If you change the viewer, check the four light targets, outlet, draggable barrier and camera framing against the chosen model. Short has three illuminated bands.
- **Earlier builds** · [Standard and Illuminated](enclosure/nyc-steam-funnel/) retain their original projects. The [archive](enclosure/nyc-steam-funnel/Archive/) keeps V2 through Nested B and the fit trials separate.

## Reproduce the checks

Start in `variants/battery-kit/`. Use Node 22.12 or newer, Python 3, a C++17 compiler with sanitizers, Arduino ESP32 core 3.3.10 and [MistMaker 2.5.0](https://github.com/owochel/MistMaker/tree/b2c12d692837a1c472847ff3e17f3d5dd5371721). Set `MISTMAKER` to the directory containing the library's `src/` folder.

```sh
(cd enclosure/nyc-steam-funnel/Nested-C && shasum -a 256 -c SHA256SUMS.txt)
(cd enclosure/nyc-steam-funnel/Archive && shasum -a 256 -c SHA256SUMS.txt)
(cd controller && npm ci && npm test && node tools/check-live.js && npm run build)
bash controller/checks/test-firmware.sh "$MISTMAKER"
bash firmware/Steam-Funnel-Local/checks/simulate.sh "$MISTMAKER"

board=esp32:esp32:XIAO_ESP32C6:CDCOnBoot=cdc,PartitionScheme=default,EraseFlash=none
for sketch in SteamFunnel SteamFunnelTest Steam-Funnel-Local/SteamFunnelLocal
do
  arduino-cli compile --fqbn "$board" --library "$MISTMAKER" "firmware/$sketch" || exit 1
done
```

The hosted sketch used **1,299,556 of 1,310,720 bytes** in the default app partition during the handoff build. Recheck the size after editing the portal or adding dependencies.

| After editing | Regenerate from the indicated folder |
| --- | --- |
| 3D assets | In `controller/`, run `node tools/mesh.js tools/v2-meshes` to write `public/funnel.glb`. |
| Hosted app or model | In `controller/`, run `node tools/preview.js preview/Steam-Funnel-Preview.html`. |
| Hosted setup page | In `controller/`, run `python3 tools/portal.py` with fonttools and brotli to update `PortalPage.h`. |
| Direct Wi-Fi page | In `firmware/Steam-Funnel-Local/`, run `python3 build_page.py` to update the preview and `LocalPage.h`. |

## What still needs a physical check

The two STEP assemblies each passed a 174-solid validity check. The [print record](enclosure/nyc-steam-funnel/Nested-C/Checks/Print.json) covers 12 projects and 22 plates. Start with the [button trial](enclosure/nyc-steam-funnel/Nested-C/Checks/Button.md). Check for a single click and full return through 20 presses with power disconnected. The [acceptance checklist](enclosure/nyc-steam-funnel/Nested-C/Checks/Methods.md#acceptance-tests-before-regular-use) covers lead clearance, water barriers, wick feed and further tests. Earlier board results do not establish physical performance in Nested C.

## Private configuration

The checkout contains the software and build inputs. Keep pairing QR codes, passwords, device and controller keys, environment files, database access and flash data outside Git. The [relay setup](controller/README.md#vercel-deployment) describes the required variable names. [First-time binding](firmware/SteamFunnel/README.md#one-time-binding-for-a-fresh-xiao) is for a fresh board. Confirm the intended hardware and firmware before any upload. The checks above run without opening a serial port or deploying a service.
