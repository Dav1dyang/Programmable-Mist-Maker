# Mechanical review for Standard v11 and Illuminated v9

The two Fusion tube bodies have six R1.2 mm pad ends and three horizontal reservoir supports at Z = 212.50 mm. The support areas are 53.21, 51.71 and 51.71 mm². Both exported tubes span Z = 38 to 219 mm. The installed head reaches 224 mm. The default tube STL and the 20 mm mating-neck coupon were generated directly from the new assembly STEP exports. The print meshes for these two parts match between the builds. Each Fit plate retains its build-specific wick gauge.

## Fasteners and tool access

The following checks used the exported solids in assembly coordinates. A straight driver had 35 mm of exposed shaft and an 18 mm diameter handle. Shaft diameters in the table describe the outside of the driver near the screw. Choose the tip to match the drive recess of the screws you buy. Engagement is the nominal length inside the receiving printed pilot. Head shape, thread ends and print variation affect the actual joint.

| Joint | Hardware | Nominal engagement | How to reach it |
| --- | --- | ---: | --- |
| Backplate to piezo head | 2 × M1.6 × 5 | 3.0 mm | Fasten on the bench from the wick side. A 3 mm shaft clears the snap arms and guide. Tighten evenly to the molded stops. |
| Deck to skirt | 3 × M2 × 6 | 3.5 mm | Fit the plunger, leave the tube off and drive from above. A 5 mm shaft and the full handle clear all three positions. An 18 mm handle hits the tube if it is already installed. |
| Tube to deck | 2 × M2 × 6 | 3.5 mm | Lower the tube onto the deck. Drive upward through the empty skirt with a 5 mm shaft before inserting the electronics tray. |
| Bridge to tray | 2 × M2 × 6 | 4.2 mm | Install from above on the separate tray, before the board. Both positions cleared a 5 mm shaft. |
| PCB to bridge | 2 × M2.5 × 5 | 3.4 mm | Install from above on the separate tray. Use a shaft **4 mm in diameter or smaller**. A 4 mm shaft has at least 0.37 mm clearance to the populated board. A 5 mm shaft clips nearby components at both positions. |
| Foot to skirt | 4 × M2.5 × 8, 90° countersunk | 5.22 mm | Drive from below after the tray is seated. All four positions cleared a 5 mm shaft. The check used a 5.0 mm head recessed about 0.32 mm. |

All 15 axes matched the corresponding receiver pilots in each assembly. The PCB screw tips clear the modeled pouch by 4.45 mm in the standard build and 3.05 mm in the illuminated build. Use the specified length and check the actual pouch and board. For service, disconnect power, remove the four foot screws and withdraw the tray with the harness slack. Unplug the harness before separating the upper assembly. The two tube screws are reached from below.

The optional rod-fastened version of the two-color tube adds two 163 mm M2 threaded rods and four nuts. Load the crown nuts through the bore and tighten the two bottom nuts before fitting the tube to the deck. The revised orange base has **7.50 mm** socket openings, 4.25 mm of boss height above the nut seats and the original rod spacing. A 4 mm across-flats socket with a **7 mm outside nose diameter** cleared both positions. The outer reliefs are at the bottom of the base, inside the deck collar when assembled.

## Insertion, refill and printing

- The tray, bridge, PCB and pouch cleared the skirt at seven sampled insertion heights. The upper tube cleared the deck, plunger, glands and, on the lit build, the wand and filament at 13 sampled heights over 160 mm of travel.
- The cup cleared the new seat along its sampled 45 mm withdrawal path. The released hooks cleared the cup and tube at 0.55 mm inward deflection, and the rigid head cleared the tube during withdrawal. These are geometric checks. Printed snap force and fatigue depend on the spool and layer bond.
- The illuminated cup has 0.85 mm nominal clearance to the light after allowing 0.30 mm of seating movement. In the optional rod assembly the modeled red disc lead comes within 0.34 mm of a threaded rod. Dress the lead clear, then cycle the head through its full refill travel and inspect the insulation before closing the base.
- The [numbered print projects](Print/) were sliced on the X1 Carbon in PLA Basic and PETG HF. The tall tube prints upright with a brim. The loose head prints face down, the cups print upright, and the support is confined to the flared skirt and optional orange segmented parts. The white rings and standalone barricade slice without support. [Per-plate results](X1C_slice_results.csv)
- The barricade uses two A-frames and a slide-through rail. The 2.80 mm thick rail passes through 3.30 mm wide slots. Print the standalone plate once, or use the complete barricade included on the illuminated accessory plate.

## Physical acceptance checks

Print the fit plate first. Check actual driver access, screw purchase and button return. Cycle the wet head 30 times and inspect the hooks, wick and leads. With electronics removed, leave a full cup on dry paper for one hour and test the cured gland and lighting ferrule separately. Check mist at high and low fill, stability with USB attached and light diffusion with your chosen white spool. The files have passed the digital checks above. Physical fit, leakage, retention, mist output and light performance remain to be tested.
