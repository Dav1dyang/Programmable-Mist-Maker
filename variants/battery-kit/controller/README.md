# Steam Funnel controller

This Vite site controls one illuminated [NYC Steam Funnel](../STEAM-FUNNEL.md) with [SteamFunnel.ino](../firmware/SteamFunnel/README.md) on a Battery Kit V0.4.1. The [hosted controller](https://steam-funnel.vercel.app/) starts locked. Choose **Connect → Try the 3D preview** to explore the model. In Preview, nothing you do changes the physical funnel.

For offline review, open [Steam-Funnel-Preview.html](preview/Steam-Funnel-Preview.html) from disk. The interactive illustration shows V2. Use [Nested C](../enclosure/nyc-steam-funnel/Nested-C/) for current dimensions and printing. The [standalone Wi-Fi sketch](../firmware/Steam-Funnel-Local/) serves a separate page from the board.

## Pair a phone

1. On the bound XIAO, scan code **1** and join **Steam-Funnel-C6**. Stay connected even without internet. If setup does not open, visit [192.168.4.1](http://192.168.4.1/) on that network. The private hotspot closes after ten minutes of inactivity. With no saved network, reset the board to reopen it.
2. Try **Light** and **Mist** directly. Each slider accepts 0–100%. The switches recall the last nonzero level, starting at 30% for mist. Use a wet wick. The board keeps both settings if the phone disconnects. Stay nearby. Check the cup frequently and use the kit button to stop both while mist runs. Choosing **Stop mist & finish without saving** stops mist deliberately.
3. Stop mist. Pick a 2.4 GHz network or choose **Enter network name**. Enter the password, then tap **Save & connect**. The XIAO closes its private page and tests the new network for up to 20 seconds. A failed attempt restores setup without overwriting the previous network. **Finish without saving** leaves the saved network unchanged.
4. Return your phone to its usual internet connection. Scan code **2** to pair Safari or Chrome. Wait up to 15 seconds for a check-in. Bookmark [the controller](https://steam-funnel.vercel.app/) once the pairing link has cleared. Later visits in the same browser reconnect for up to 90 days, unless the browser clears its cookies or you choose **Forget this phone**.
5. To change networks, stop mist and choose **Connected → Change Wi-Fi**. Your phone may already know the setup network. Copy the setup password if offered or scan code 1 again. **Start Wi-Fi setup** briefly restarts the board and restores the previous lamp level. If the old router is gone, hold the kit button while resetting the XIAO and release it afterward.

Both codes are private. The phone sends the home network name and password only to the board. The local sliders work without the hosted site. The interactive 3D model runs in the hosted controller and the offline preview.

## Check the wick

On a paired phone, tap **Wick** below Light to see the latest disc current in milliamps (mA), the warning threshold and the wet reference for the current power source. The funnel checks about every five seconds while mist runs. This estimates contact with the wet wick. It cannot measure the volume of water in the cup.

**Last check** means mist is off. **Offline** shows the last value received, if available. The board may retain that value across a power source change. A dash means no reading is available. Opening the panel leaves both outputs unchanged.

## Adjust the warning

Tap **Wick** and drag the gold handle where the two colors meet. The number under **Warn below** previews the change in 1 mA steps. Release to send it once and wait for **Saved**. With a keyboard, focus the slider and use the arrow keys. The dark blue line shows the current check while mist runs. Green marks the wet reference.

The warning works with mist on or off. It needs a calibrated, connected board with adjustable warnings and normal battery or USB power. Each power source keeps its own setting. The range starts at 130 mA and ends 1 mA below the wet reference. Moving right gives earlier warnings. **Reset** returns to the calibrated default of 75%, rounded to whole mA with a 130 mA minimum. Recalibrating also resets the warning for that power source.

Changing the setting does not restart the low-water timer. The next probe uses the new value. The separate dry-wick and disc checks stay active. On a disconnect, check the confirmed value once the controller reconnects.

## Calibrate water detection

On a paired phone, stop mist and tap **Connected → Calibrate water detection**. Prepare a full cup with a soaked wick against the disc, keep the electronics dry and set the funnel upright. Check the confirmation box and tap **Start calibration**. Five short pulses take about five seconds. The board keeps the lamp setting. **Stop calibration** or the physical button cancels the test. Closing the page does not cancel an accepted test.

The result shows the measured wet reference and the warning threshold for the current power source. The board stores USB and battery readings separately. Repeat on the other power source or after a wick or disc change. This is an estimate of wick contact. Watch the cup and stop before it runs dry. See [firmware details](../firmware/SteamFunnel/README.md#calibrate-water-detection).

A compatible device reports `wetMa`, `warnMa` and `calStep`. Adjustable firmware also reports `warnAdjust: true`. Older boards retain their original readout. Only an authenticated controller can request `calibrate wet` or `warn N` through the relay. Both are bound to one boot and revision and expire after six seconds. Calibration is blocked during mist or low power. A warning edit requires a value in the current profile’s range.

## Direct setup preview

Open `/setup/` on the Vite dev server. The preview uses sample networks and simulated controls. Enter only dummy information there. The actual board serves a compressed copy of `setup/index.html` at 192.168.4.1. Run `python3 tools/portal.py` with fonttools and brotli installed after editing it, then rebuild the Arduino sketch. The generated `PortalPage.h` is included. Normal Arduino builds need no extra font tools.

## Try it locally

Use Node 22.12 or newer.

```sh
npm ci
npm test
npm run dev
```

Open the local URL. Tap the orange top to zoom in on the opening. In close-up tap a light band to pull back and see all four bands. These camera moves leave the outputs unchanged. Tap the base to start or stop mist.

Drag the orange tower to move and rotate it. In the close-up it rotates in place. Lift and toss the barrier into the plume to deflect the animated mist. The curved arrow or Escape resets the camera and both positions. The arrow keys move the focused object. Arrow keys also adjust focused mist and light levels. The moon button switches the color theme. Connecting replaces the demonstration with the state reported by the board.

- **Mist** starts at 30% in the preview. Start on the opening itself or in the plume. Drag up for more mist and down for less, in one-point steps from 0 to 100. A tap zooms and a sideways drag moves the funnel. Zero stops mist. Tap the base or switch to resume the last nonzero level from this session. The first tap on a newly connected idle board starts at 30%. The [PhoneDemo](https://github.com/owochel/MistMaker/blob/487b25a56600277a5a718b6f133905e9d6c1cb05/examples/PhoneDemo/PhoneDemo.ino#L153-L160) scale reaches the normal 85/255 piezo PWM cap at 100%. Three consecutive borderline readings start a warning. Mist stops two minutes after the first low reading unless a normal probe clears it. Possible dry readings stop mist on that check. A level change never renews the countdown.
- **Light** starts at 65% in the preview. In the full view tap one of the four bands for 25%, 50%, 75% or 100% from bottom to top. Drag vertically on a band to fine-tune. Zero turns the nOOd off, and the switch recalls its previous brightness.

- **Timer** starts with the current or last mist level. Choose how long each burst lasts, how often to start one and how long to repeat. The default is 5 seconds every 5 minutes for 30 minutes. The first burst starts immediately. A wet calibration on the current power source is required. Stay with the funnel. A warning, low battery or power change stops scheduled operation. Tap Timer → Stop timer or the kit button once to cancel even between bursts. A restart clears the schedule.

During a vertical drag the model responds immediately. The phone sends the first mist or brightness change as you move, then keeps just the latest selection until the C6 confirms the preceding command. A switch tap can replace an unfinished adjustment with zero. A canceled gesture drops unsent movement. Values already sent may take effect. An unexpected device change, fault or dropped connection cancels queued adjustments. The water warning is still saved once on release.

Use the matching firmware and relay together. The relay expects the board's integer `level` from 0 to 100 alongside `mist`, which is true when the level is positive. A browser must be connected to send a change. Once the C6 has accepted it, the setting survives loss of phone, Wi-Fi or relay contact until a deliberate change, local cutoff or reset. Disconnecting and reopening the page only reads the current settings.

For a local production build use `npm run build` and `npm run preview`. The static site and the iPhone-friendly layout also work without an account. Local Vite runs a temporary in-memory relay only when both keys are present in the server environment. It never connects to the hosted Redis database. The separate single-file HTML preview includes the model and requires no running server.

## Vercel deployment

Use this folder as the project root, or `variants/battery-kit/controller` from the repository root. Use Vite, the included lockfile, the `npm run build` command and `dist` as the output. Keep the three Node endpoints under `api/funnel` with the project. A static-only upload cannot relay device commands.

For hardware control, provision an isolated Upstash Redis database and set these four **server-only** variables. Never prefix them with `VITE_`. Use separate credentials and storage for test and production.

| Variable | Purpose |
| --- | --- |
| `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL` | HTTPS REST endpoint |
| `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_TOKEN` | Read/write token matching the chosen URL prefix |
| `FUNNEL_DEVICE_KEY` | A random 32–64 character hex key for the board |
| `FUNNEL_CONTROL_KEY` | A different random 32–64 character hex key for the operator |

Generate each key in a password manager. The device key belongs on the board and server. The private pairing URL is the HTTPS origin followed by `/#connect=CONTROLLER_KEY&setup=SETUP_PASSWORD`. The optional setup password lets the owner copy the private hotspot password during that visit. Never put a home Wi-Fi password or device key in a QR code. Generate codes offline and keep them private.

On first scan the site removes the URL fragment and sends the control credential to its own server in an authorization header. The server returns a random 90-day Secure, HttpOnly, SameSite=Strict cookie. Redis holds a hash identifying the session, with the same expiration. Session requests require a matching HTTPS origin and custom header. The app does not save the controller key or hotspot password to browser storage. Choose **Forget this phone** and confirm to delete the current browser session. Choose **Stay paired** to cancel. Scan the private code again to pair it. If the control code is exposed, rotate the server control key and regenerate the card. Rotation invalidates all previously issued sessions.

Keep a stable HTTPS hostname that serves both the site and API without redirects or a login challenge. For a new board follow the [one-time binding instructions](../firmware/SteamFunnel/README.md).

## Device communication

The board initiates certificate-checked connections to the service. No inbound port is required. Both sides need internet access for the hosted relay. An HTTPS page calling an HTTP device on the LAN can hit [mixed content restrictions](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Mixed_content).

1. The C6 posts its boot ID, revision, output states, probe result and power source to `/api/funnel/sync`. Reports expire in eight seconds. The operator's browser sends authenticated status requests and commands to `/api/funnel/control`.
2. Each action is an absolute setting bound to one boot and revision. A six-second, single-command slot prevents duplicate starts and stale replay. The board accepts a short text reply with the boot ID, revision, Unix expiry and command. An empty 204 response sends no command. The next board report confirms the change.
3. An active browser sends a heartbeat. Its record expires after five seconds. This determines whether the C6 keeps the active link open. A new C6 report includes `lowSeconds`, the remaining confirmed low-water countdown, or zero when inactive. The controller still recognizes older reports with no such field and shows the previous stay-connected guidance. The new behavior requires the matching firmware. The service rejects `wifi setup` while mist is running.
4. The C6 checks in every 15 seconds while idle. When a paired tab is visible, both sides can upgrade to [WebSockets](https://vercel.com/docs/functions/websockets) at `/api/funnel/live`. The phone uses its existing secure cookie and origin check. The device uses its own bearer key. [Redis notifications](https://upstash.com/docs/redis/features/restapi) wake a different server instance if needed. Commands still require a valid short-lived slot. The board sends updates on revision changes and normally every 2.3 seconds. During a timer or low reading it reports every 950 ms and during calibration every 500 ms. If the link fails, HTTPS resumes with bounded retries. An uncertain write is never replayed. With no viewer the relay returns 204. Leaving Wi-Fi enabled continuously uses battery, function requests and Redis operations. Monitor usage. Local-only operation sends no requests.

## Verification and assets

- `node tools/check-live.js` checks separate phone and C6 server instances on loopback. `npm test` covers authorization, offline behavior, command lifetimes, replay, disconnection, setup and the sketch's command vocabulary. These tests use local storage. Check the live path separately by comparing the phone controls with the C6's serial `status` report.
- The [Three.js](https://threejs.org/docs/pages/GLTFLoader.html) model uses the [assembled V2 render meshes](tools/v2-meshes/). Run `node tools/mesh.js tools/v2-meshes` to rebuild `public/funnel.glb`. These STLs are oriented for the viewer. The 224 mm funnel retains its dimensions. The separate barricade is displayed at 79.5% scale.
- Run `node tools/preview.js preview/Steam-Funnel-Preview.html` to regenerate the standalone file after changing the app or model. See [the test record](checks/Build-notes.md) for the simulated controller and layout checks.
- The plume and warm rings are visual state indicators. They do not measure mist volume or actual light output. Reduced-motion mode freezes the plume. A simple fallback keeps switch and slider controls usable if WebGL is unavailable.
- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Node.js functions](https://vercel.com/docs/functions/runtimes/node-js) · [Upstash REST](https://upstash.com/docs/redis/features/restapi) · [C6 HTTPS client](https://docs.espressif.com/projects/esp-idf/en/stable/esp32c6/api-reference/protocols/esp_http_client.html)
