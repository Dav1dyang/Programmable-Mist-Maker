# NYC Steam Funnel • Nested C

**[Illustrated build and refill guide](Build-Nested-C.pdf)** · [Light and water calculator](Light-and-water.html) · [Engineering checks](Checks/Methods.md)

This is the complete **Nested C prototype** for the V0.4.1 Battery Kit. It has a removable long tank, a separate catch well, a stationary light, a curved outlet and a three-piece street barricade. It uses ten hand-assembled enclosure parts, with no screws, glue or support material. Preparing and insulating the electrical connections, sizing cotton and testing polarity are separate jobs.

## Try the button first

**[Print the button in PLA](Bambu/Button/C-Button-PLA.3mf)** · **[Print the button in PETG HF](Bambu/Button/C-Button-PETG.3mf)** · [See the cutaway](Button.png) · [Fit tests](Checks/Button.md)

1. Print **plate 01 only** to try the white tray and ribbed button. Both are production parts. This takes about 29 minutes in PLA or 34 in PETG HF. Set the tray on a flat surface. With USB and the cell disconnected, seat the board on its locating pins. Brace the board edges and drop the button into the guide, ribs up and lower arm inward over S2.
2. Press from the outer edge. Check for a clear click and full return through 20 presses including slow releases. Do this again with the skirt fitted. Stop for sticking, a second unintended click, board movement or a button held down by the cover. Never force the stop.
3. For **an existing Nested B build**, print plate 02 of the button project for the matching orange skirt. Keep the original foot, light, tower and wet parts. Switch off, unplug, empty and dry. Release the foot and unplug J2 first. Take off the head, reverse the ring turn on page 7, and rest the bare disc on the empty tank. Lift the old skirt over the tube. Support the shelf while unplugging J3. Shift the tower toward USB to free the old tray. Keep J8 slack and lift the board only by its edges. The contact arm cannot lift through the shelf. Keep the three new parts together. Earlier V2 and screw-fastened builds use different assemblies.
4. For a **new build**, print either main project below. Omit any tray, key or matching skirt you already printed. See pages 5 and 6 for the handoff from the tray to the tower. The full projects and the smaller button projects share the same tray, button and skirt meshes.

![White button on the orange base](Button-detail.png)

The three white ribs echo a little crosswalk. The current SteamFunnel sketch already handles a tap for mist with light, a double tap for light alone, and a hold to dim or brighten. With mist running, double-tapping toggles the light and leaves the mist running. Try the controls only after the checks on page 11.

**Optional head rehearsal.** It takes about 90 minutes in PLA. Try the lamp clips, wire groove, head connection and refill motion. The short stand and open test rim are for dry handling only. The actual head, turn ring and wick bridge share their geometry with both full builds. Keep the ring and bridge if they fit. The rehearsal prints the head white so you can try it in one color.

## Bambu Studio projects

| Project | PLA Basic | PETG HF | When to use |
| --- | --- | --- | --- |
| **Head rehearsal** | [1 h 30](Bambu/Practice/B-Rehearsal-PLA.3mf) | [1 h 34](Bambu/Practice/B-Rehearsal-PETG.3mf) | Optional, one white plate |
| **Short** | [6 h 21](Bambu/Nested-C-Short-PLA.3mf) | [7 h 57](Bambu/Nested-C-Short-PETG.3mf) | Lower wick lift, 192 mm tall |
| **Full** | [7 h 08](Bambu/Nested-C-Full-PLA.3mf) | [9 h 12](Bambu/Nested-C-Full-PETG.3mf) | Four glowing windows, 232 mm tall |
| Short diffuser samples | [55 min](Bambu/One-band/One-Band-Short-PLA.3mf) | [55 min](Bambu/One-band/One-Band-Short-PETG.3mf) | Optional, requires matching carrier |
| Full diffuser samples | [58 min](Bambu/One-band/One-Band-Full-PLA.3mf) | [59 min](Bambu/One-band/One-Band-Full-PETG.3mf) | Optional, requires matching carrier |

Table times are Bambu estimates for all included plates on an X1 Carbon with a 0.4 mm nozzle, 0.20 mm layers and textured PEI. Open as a project, select your printer, keep groups intact and re-slice. Use orange in slot 1 and milky or translucent white in slot 2. Keep the same polymer across both slots. Supports stay off. Let the plates cool before peeling the brims.

1. **White** holds both water barriers, wick bridge, disc ring, setup strip, barricade frames, control tray and ribbed button. The strip is a measuring aid only.
2. **Striped** starts white. The tower and rail share nine changes in Short or eleven in Full. Keeping the wet walls on plate 01 preserves single-material walls and keeps the striping off the carrier.
3. **Orange** holds the foot, skirt and curved head. Keeping this separate avoids stripes through the skirt. If you use the white practice head, skip its orange duplicate.

## Pick a height by checking your hardware

| Check | Short | Full |
| --- | ---: | ---: |
| Tube outside diameter | 32 mm | 32 mm |
| Lit white windows plus one passive stripe | 3 + 1 | 4 + 1 |
| Tank with lift tab | 135.64 mm | 175.64 mm |
| Continuous Ø5 wick, wet free length | 138.2 mm | 178.2 mm |
| Modeled supple J3 lead lengths, plug to silicone | 263.7 / 264.4 mm | 303.7 / 304.4 mm |
| J8 path including resistor / return | 48.4 / 60.0 mm | 45.7 / 58.5 mm |
| Upper fill target after testing | 11 mL | 13 mL |

Try **Short** if the parts match. A harness sized for Full has about 40 mm of spare lead in Short with no verified storage route. If your factory pair is around 304 mm, favor Full provided the wick can feed it. Test the routing with the actual leads before altering anything. Do not coil excess against the LED or splice the cotton. A mismatched harness or short wick could require another part. The 11 and 13 mL numbers describe stored water. At 100 mm of sustained lift the model estimates only about 9.1 mL drawable in either. [Try other wick lifts offline.](Light-and-water.html)

Retain the XIAO ESP32-C6, EEMB LP603449 protected cell, supplied piezo and silicone holder, and one [300 mm single-ended Adafruit #6154](https://www.adafruit.com/product/6154). Check the [kit guide](https://docs.byproductlab.com/boards/battery-kit/) and prepare the two insulated 28 AWG lamp leads. Keep a series resistor on J8 pin 3, D9, to the tab with a hole. The other tab returns to J8 pin 6, GND. Use 470 Ω by default. Page 11 explains the measured 220 Ω trial. Never bypass the resistor. The existing local sketch at `Programmable-Mist-Maker/variants/battery-kit/firmware/SteamFunnel/SteamFunnel.ino` provides the controls. Keep its companion headers in the same folder. This mechanical package leaves your local firmware unchanged and does not include a copy. Use this revision's wick gauge and filling directions.

## The order that keeps the leads accessible

- **Before assembly** read pages 2, 3 and 11. Test both water barriers separately over dry paper for 24 hours, away from electronics. Reject any seepage. Empty and dry. Rehearse with power disconnected. Prepare the foot, unplugged cell and white control tray on a table beside the carrier.
- **Pages 4–5** use the empty tank to hold the bare silicone rim. Lay both piezo wires in the groove under the staggered lips. Form the free loop, then wind the LED over the recessed wires. If comparing diffuser samples, do that now, before the shell. Slide the tube down over the disc, scoop toward USB, then lower the skirt over the tube.
- **Page 6** keep the skirt off. Hold the tower slightly toward USB. Seat the board and lower the white button into its tray guide. Check the click before covering S2. Bring the tower to center, connect J3, locate the shelf and lower the skirt while J2 and USB stay disconnected. Confirm the switch returns, both boards stay seated and a disconnected USB plug clears the port.
- **Page 7** lift the tank tab to expose the silicone. Hold the disc level by its rim. Slide the ring underneath from the scoop side, ridges down, and use it as a tray. Lower the dish with the free hand. Watch the lead exit and turn only the ring. If the disc turns with it or the leads pull, stop.
- **Page 8** set the head on the far rim, keeping a finger on it. Pull the tank by its outer tab. Fit the soaked wick in the loose bridge with the strip, then remove the strip. Keep the bridge with the tank when the head lifts. Do not pull on cotton, the loose bridge or the leads.
- **Pages 10–11** fill only the removed tank, starting at 4 mL. Dry its exterior before insertion. Fit the flat toward the cable and the tab toward USB. Check that the slack returns as the head lowers. Empty and dry the unit before opening the foot or charging. Never fill through the dish. Keep upright and supervised.

The head rehearsal retains the B filename because the head is unchanged. The rehearsal and simulation cannot establish real grip force, flexibility, leakage, continuous wicking, brightness or long-term reliability. Check these before routine use. The open parking rest requires support until verified with the actual cable. No previous V2, V4 or original nested tank parts should be mixed into the upper assembly.

![Nested C exterior, dry lamp carrier, section and removable tank](Section.png)

## Local design files

| Size | Native Fusion | STEP |
| --- | --- | --- |
| Short | [Nested C Short](CAD/Nested-C-Short.f3d) | [Short assembly](CAD/Nested-C-Short.step) |
| Full | [Nested C Full](CAD/Nested-C-Full.f3d) | [Full assembly](CAD/Nested-C-Full.step) |

Both assemblies include reference hardware, wiring and the barricade. Print from the 3MFs. The [source bundle](Source-C.zip) includes local inputs, build instructions and checks. The [engineering record](Checks/Methods.md) distinguishes geometry, model assumptions and physical tests still needed.
