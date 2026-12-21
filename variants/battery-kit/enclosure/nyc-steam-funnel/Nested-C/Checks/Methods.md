# Nested C • engineering record

[Back to the trial guide](../README.md) · [Interactive comparison](../Light-and-water.html)

The study uses the local V4 solid bodies and the original [Battery Kit enclosure geometry](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/03023dd5af2f538c601a128d5fe386af504af0d5/variants/battery-kit/enclosure/nyc-steam-funnel). The previous loose-lamp observation came from a screw-fastened print. There is no measured V4 or nested prototype baseline. No electrical output or firmware settings changed.

The ten enclosure pieces include the original V4 foot. C changes the control tray, skirt opening and button. [See switch checks and acceptance criteria](Button.md). The [three-piece barricade](Inherited-Barricade.json) and the narrow winding from the first nested study carry over. The prior B revision added positioning features to the dry sleeve, four pairs of staggered wire lips, a loop hook, a vent path, a pickup tab and a guided rest for refills. The printed setup strip comes out before assembly. The [illustrated guide](../Build-Nested-C.pdf) is the operating reference.

## Why the tank has a narrow lower section

The V4 cable guide occupied the center. Removing that guide frees the space. A flat down one side of the new 13.2 mm stem indexes the removable tank. There is a 10.2 mm circular bore before the flat is cut. The nominal wall is 1.5 mm and the bottom is 1.8 mm. It flares to a 17.1 mm bore under the upper stripe. A separate, blind secondary sleeve provides 0.40 mm nominal side clearance. The lower printed sleeve has an 8.5 mm radius. Both solids widen upward over 6.5 mm, with outward growth of up to 5.7 mm. Upright printing puts no support material in the water channel. There is no seal, valve or joint below the waterline.

A larger round core brings the lamp closer to the visible windows. Keeping the narrow lower section, expanding the top and shifting the wire storage above the light allows most of the tube height to store water. Keeping the wick with the tank avoids requiring 178 mm of extra electrical lead during a refill.

| Full-size optical comparison | Variation around the tube | Local variation | Dimmest direction / mean |
| --- | ---: | ---: | ---: |
| V4 spiral | 24.8% | 39.7% | 40% |
| Wide core with new pitch | 38.3% | 63.3% | 22% |
| Narrow core, constant pitch over new span | 23.1% | 39.1% | 54% |
| Narrow core, tuned pitch | 10.1% | 28.8% | 61% |

The wide option is a comparison of source placement only. It would need new hardware geometry. The selected design gives more space for light to spread while still increasing the stored volume.

## Light model

[Results](Optics.json) · [Reproducible calculation](Light-model/report_light.py) · [Lamp references](https://learn.adafruit.com/noods-uberguide/physical-properties) · [Printed PLA optical variability](https://pmc.ncbi.nlm.nih.gov/articles/PMC8208549/) · [FFF parameters and translucency](https://pmc.ncbi.nlm.nih.gov/articles/PMC11511128/)

The [single-ended 300 mm filament](https://www.adafruit.com/product/6154) follows a 7.5 mm straight tangent and a 292.5 mm winding. The centerline radius is 9.5 mm and the test jacket radius is 0.95 mm. At the center of a lit white window the air gap is 14.82 − 9.50 − 0.95 = **4.37 mm**. It falls to 2.17 mm at the 11.7 mm comparison radius. Full has four powered windows, Short has three. The top marking sits over the wet section and may catch stray light.

The axial path is z = z₀ + Hs/L + A sin(2πNs/L), with arc length s between 0 and L = 292.5 mm. Integrating the remaining tangential speed at constant radius preserves length. Full uses z₀ = 43.5, H = 124.8, A = 5.0 and N = 4. Short uses 40.2, 87.5, 2.0 and 3. The winding makes 4.09 turns for Full and 4.65 for Short. The modeled minimum centerline bend radii are 9.35 and 9.78 mm. Follow the broad face through the turn. This geometric check cannot establish internal strip strain or solder tab fatigue.

The calculation distributes 2,400 source points along the assumed glowing span, 3–288 mm. Radiant exchange uses distance, receiving angle, direct obstruction by the cylindrical core and up to eight diffuse reflections. A 320-position angular grid and 0.3 mm axial steps resolve the windows. A Gaussian spread within each white stripe approximates the printed shell. The end boundaries absorb escaping light. The straight start is approximated at the nominal radius for the light calculation. Geometry checks use its actual tangent.

| Assumption | Nominal | Less scatter | More scatter |
| --- | ---: | ---: | ---: |
| Core reflectance | 0.65 | 0.35 | 0.80 |
| White inside reflectance | 0.48 | 0.25 | 0.65 |
| Orange inside reflectance | 0.32 | 0.20 | 0.48 |
| Lateral spread, standard deviation | 1.0 mm | 0.3 mm | 2.0 mm |

These are sensitivity inputs, with no calibration for the actual PLA or PETG. Additional cases vary source direction, reduce local output at each modeled grip by 40%, shorten the luminous section to 10–280 mm or remove all reflection and scatter. The clip case applies the same station rule to both windings. It is an approximate loss model. The groove, wire colors, individual diodes, print seams, end reflections, fluid optics, surface finish and view angle are not resolved.

Variation is the standard deviation divided by the mean. The around-tube statistic first averages over the height of each band. The local statistic retains all sampled positions. In the two scattering extremes, Full changes from 21.7–27.1% around the tube in V4 to 9.3–10.9% with the new spiral. The shorter-glow case raises that last number to 16.2%. Short changes from 13.0% to 8.1% nominal, with local variation falling from 23.9% to 18.0%. A residual spiral is expected. No brightness or runtime guarantee follows from an improvement in distribution.

To reproduce the optical figures, run report_light.py in the Light-model folder with Python, NumPy and SciPy. It writes local comparison arrays and Optics.json. The interactive page includes the precomputed results. Each map has its own mean.

## Water and motion

[Full volumes](Full-wet.json) · [Short volumes](Short-wet.json) · [Wick pressure cases](Service.json) · [Full fit](Full-fit.json) · [Short fit](Short-fit.json) · [Full routes](Full-paths.json) · [Short routes](Short-paths.json)

Solid intersection with a horizontal plane subtracts the Ø5 wick as if solid and the immersed bridge. At 5.6 mm freeboard, Full has 13.41 mL and Short has 11.41 mL. The 13 and 11 mL targets give about 7.9 mm of installed freeboard and leave about 0.056 mL below a tip 0.8 mm above the floor. The wet cotton itself can hold water. Close fit of the external well is a secondary barrier for an upright leak only. Neither a printed wall nor an open cup is a waterproof enclosure.

An ideal saturated vertical wick needs pressure roughly h × (ρg + μQ / kA) in SI units. At zero flow, 43.9, 137.8 and 177.8 mm require about 0.43, 1.35 and 1.74 kPa. At 10 mL/h and an illustrative permeability of 10⁻¹¹ m² the same figures become 1.05, 3.30 and 4.26 kPa. The actual wick permeability, wetting, packing, swelling, flow demand and capillary pressure are unknown. The model cannot establish that a long wick can keep up. See [the kit's wick path](https://docs.byproductlab.com/boards/battery-kit-enclosure/), [cotton wicking experiments](https://www.tandfonline.com/doi/full/10.1080/23311916.2024.2328825) and [wicking characterization](https://journals.sagepub.com/doi/10.1177/004051759406400206).

The tank measures 174.1 mm to the rim in Full and 134.1 mm in Short. The tab adds 1.54 mm. With the wet Ø5 wick seated 0.8 mm above the floor, minimum side clearance is 0.52 mm, up from 0.10 mm in the previous study. Its modeled interference with the soft grip is 1.347 mm³. The free wet lengths to trial are **178.2 mm and 138.2 mm** respectively. Use this revision's gauge for a **5.2 mm** free tip above the bridge. The installed distance from bridge to disc is 220 − 215.2 = 4.8 mm in Full and 180 − 175.2 = 4.8 mm in Short. The extra 0.4 mm allows light contact. Swelling, bridge lift, compression or a sliding wick could consume that allowance. If the wick bows, the cap rises or the disc loses contact, stop and check the stack.

## How two hands can assemble it

Two earlier text reviews with Claude Fable 5.2 High covered the Nested B tank, head assembly order and failure modes. The C button revision was checked locally against the production board, the switch drawing, the solid models and sliced paths. The reviewer did not inspect the CAD. The first review questioned wick contact, flow at low water, wire retention, disc rotation and handling during refill. The second identified a handoff that could need a third hand. A proposed shortcut of placing the turn ring on the tank early gave one off-center contact at a raised guard near X −10.77, Y +7.19 in the entry position. The following sequence keeps the tank under the bare silicone first.

1. **Support the bare disc on the empty tank.** Tuck one conductor at a time into each staggered opening of about 1.63 mm. Form the free loop before winding the lamp. Keep the cord below the winding. The bare Ø19.96 mm envelope at X −2.50 leaves 2.07 mm through the sleeve and about 0.29 mm at the temporary guides. The assembled cap and ring would obstruct this sequence.
2. **Lower the striped shell. Leave the bell off.** Seat the board and drop the key into its tray while the shelf is slightly offset toward USB. Check S2, slide the shelf to center, plug in J3 and seat the shelf. Lower the bell over the loose disc and tube. Check the button again with USB and the cell disconnected. The dry assembly now stands on its own foot. The shell descent was checked at 77 positions in Full and 64 in Short. The tab clears the closed head by 0.435 mm.
3. **Pass the disc to the ring.** Lift the tank tab in the scoop. Hold the silicone rim with one hand, let the tank settle, then raise the disc about 20 mm above the tube. Slide the ridged ring in from the scoop side with the second hand. Keep ridges down and along the wires. Carry the silicone and ring together. Use the free hand for the dish. Watch the leads and rotate only the ring 26° clockwise as seen from below. Reset if the silicone turns. The model sampled 15 lateral positions, 18 dish positions and 40 bayonet poses. The lateral path leaves at least 17.08 mm over the tube and 1.00 mm to a lead. Turning leaves about 0.82 mm to a lead. A 0.23 mm press can consume the 0.16 mm gap and require about 0.07 mm of silicone travel. Real friction, preload and torque remain unknown.
4. **Steady the head while withdrawing the tank.** With USB and scoop left and wires right, pinch both releases. Lift 20 mm, move away 27.56 mm and lower 16.78 mm. The near latch goes just inside the far rim and the two toes outside. Keep one finger on the head while bracing the tube. Pull the tab with the other hand, then grip the wall. The bridge stays loose in the cup. If the long cup tilts and sticks, lower it and straighten it. Extraction cleared the parked head and sleeve at 33 positions in Full and 28 in Short.

The rest is open. Its nominal bearing area is 4.385 mm² at 0.012 mm above the rim. The modeled cap center at Y 27.48 is outside the 16 mm rim radius. Inward tilt about the outer edge clears through 2.25°, contacts the rim by 2.5° and reaches the well by 2.75°. This gives a locating surface. It cannot guarantee balance with cable tension or wet fingers. **Keep the head supported.** During release, each unpressed latch shows 1.116 mm³ of retention at 1.35 mm lift. A 3° deflected proxy clears. Printed force and fatigue still require testing.

[Full handoff and rest](Full-hands.json) · [Short handoff and rest](Short-hands.json) · [Full motion](Full-fit.json) · [Short motion](Short-fit.json)

## Lead clearance and power

[Full piezo paths](Full-leads.json) · [Short piezo paths](Short-leads.json) · [Upper bend samples](Upper-bends.json) · [Full base](Full-base.json) · [Short base](Short-base.json) · [USB angle sweep](Inherited-USB.json)

Each height has 41 sampled cable poses including initial assembly, the closed position and the move to the rest. The modeled Full J3 paths are 303.72 and 304.38 mm. Short removes 40 mm from each. The 2.75 mm radius free loop accommodates up to about 22.69 mm of vertical travel in the length model. The upper exit uses a smooth 2.4 mm radius quarter turn. The minimum estimated upper bend radius was about 2.398 mm on short chords. These checks cover the free upper region and modeled slack. They do not establish a bend rating or cable life. Too much cable can snag as readily as too little. Verify the actual plug, flexible length, insulation and strain relief before closing.

The wire model uses radii of 0.51 mm for J3 and 0.45 mm for J8. J3 leaves 0.24 mm between leads, at least 0.187 mm at the core and 0.582 mm at the shell. The parked pair clears the swept tank by about 1.44 mm. The near-terminal gaps of about 0.049 mm at the gasket and 0.02 mm at J8 are reference geometry only. Solder and heat shrink need a physical trial. The lamp's small seat clearances of about 0.03 and 0.05 mm make the actual jacket sample important.

A 13 × 8 mm USB body centered at Y 0.0028 and Z 27.99 from X −42 to −20.306 clears by 0.546 mm. The board edge springs intentionally overlap their relaxed shape by 0.4923 mm in the base model. The hard stops and springs need a dry cable test for movement and actual loading on the headers. Never use a live plug to force the board into alignment.

Follow [the kit guide](https://docs.byproductlab.com/boards/battery-kit/), [Adafruit's electrical guidance](https://learn.adafruit.com/noods-uberguide/electrical-properties-2) and the [ESP32-C6 datasheet](https://documentation.espressif.com/esp32-c6_datasheet_en.pdf). The hand assembly assumes prepared leads and a cut wick. Keep the 470 Ω series resistor. A measured 220 Ω bench trial requires a steady full-duty reading at or below 1.76 V across that resistor, equivalent to an 8 mA design target. This is a conservative project target, independent of device absolute ratings. Leave out the 120 Ω option, direct jumper and additional strings on D9. Do not infer current from average voltage during dimming.

## File and print checks

[STEP solids](Step.json) · [Full Fusion reopen](Reopen-Full.json) · [Short Fusion reopen](Reopen-Short.json) · [Bambu settings, times and hashes](Print.json) · [Project saves](Reread.json) · [Layer starts](All-islands.json) · [Diffuser width](Band-width.json) · [Head releases](Release-windows.json)

Both STEP assemblies reopened with 174 valid solids each. The native Fusion files reopened with 19 components, 174 solids and no reported timeline faults apiece. Counts include the kit references. Each production print contains 14 objects across three plates, grouped 9, 2 and 3. This includes the three barricade parts and setup strip. The shared tower and striped rail use 11 color changes in Full or 9 in Short. Each two-plate button kit has three production pieces. The separate head rehearsal has nine objects. Each optional diffuser project includes three sample widths.

Bambu Studio 02.09.02.65 imported, saved and sliced twelve projects covering 22 plates for an X1 Carbon with a 0.4 mm nozzle and 0.20 mm layers. The checks screened 502 labels, mesh edges, color groups and object counts. The slices reported no warnings and contained no generated support. A separate check rasterized 32,402 connected regions at 0.1 mm resolution and found no isolated starts above layer one. This screen cannot predict bridging, warping or leakage. The two release windows measure 7 × 5.4 mm in both production sizes. Both widths read 7 mm on the sampled paths. After accounting for the slicer's 2 mm Y offset, the three diffuser samples span about 0.90, 1.18 and 1.45 mm. The center sample matches the respective production slice within 0.001 mm.

## Acceptance tests before regular use

- Rehearse empty and disconnected. Check ten sleeve passes, twenty ring cycles with a visible reference on the silicone edge, the switch return and a disconnected USB plug. Reject wires that move onto a lug or lift out of a groove.
- Test the tank and secondary well separately over dry paper for 24 hours away from the electronics. Reject seepage. Rehearse five wet wick reseats and fifty supported refill cycles off the powered base. Check the catch area after every cycle.
- Start at 4 mL. Under supervision verify feed at the target, half level and the last 2 mL. Stop immediately at weak or intermittent mist. Never deliberately run dry. Weigh the removed tank before and after use to establish drawable volume. Repeat with the actual filament and real lamp to judge uniformity.

[Source reproduction check](Source-check.json) · [Engineering sources](../Source-C.zip). A rebuild from the bundled inputs reproduced every internal file in the four main projects, two button projects and two head rehearsal projects. The four optional diffuser projects were checked separately by slicing.
