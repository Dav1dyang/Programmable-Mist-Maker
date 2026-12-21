# The ribbed button on Nested C

[Button test sheet](../Button.png) · [All assembly steps](../Build-Nested-C.pdf) · [Main build](../README.md)

The printed key rests over S2. The board tray guides the lower arm and supports its stop. The lamp shelf keeps the loose key from lifting out. The skirt opening gives the stem room to slide. Three raised white ribs make it easier to find by touch.

## What was wrong with the old button

The local V0.4.1 [production board](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/96de9b6bd36df12fdd6257e29e8bd372e4d44b1e/variants/battery-kit/hardware) places S2 at 146.4658, 93.587652 in KiCad. With the board center at 136.332, 104.207752 and Y reversed, the assembly target is X 10.1338, Y 10.6201 mm. The previous stem reached the correct spot when straight. Its 9.11 mm offset arm could turn 14° without a collision in the skirt. That displaced its round contact 2.22 mm. The 2.20 mm contact could miss the 1.70 mm actuator. The older flat underside might still touch later. This is a potential failure mode in CAD. No physical failure of this assembly has been reported.

The hardware list identifies [XUNPU TS-1088-AR02016, C720477](https://www.lcsc.com/product-detail/Pushbutton-Switches_XUNPU-TS-1088-AR02016_C720477.html). The [switch drawing](https://robu-prod-media.s3.ap-south-1.amazonaws.com/uploads/2025/03/C720477.pdf#page=1) gives 2.0 mm for height code 020 and 1.6 ± 0.5 N operating force for code 16. It lists 0.4 N minimum return. The drawing shows 0.15 ± 0.05 mm travel. The broader 0.15 ± 0.10 mm on the summary was used here. The electronic reference solid in Fusion is the supplied rectangular envelope. The diagram and press calculations use a separate actuator representation.

## What changed in C

- The contact pad is 3.80 × 2.36 mm centered at X 10.134, Y 10.620. The ribbed top spans 3.80 × 3.48 mm, about 1.96 times the previous top envelope. Its peaks stand 2.26 mm above the rim at nominal rest. The grooves are 0.51 mm deep.
- The 4.32 mm guide leaves 0.26 mm nominal clearance on each side. A 4.76 × 4.44 mm rounded opening leaves 0.48 mm per side at the stem. The key goes in heel first with the long arm toward the switch. Reversing it blocks seating. The shelf lies 0.65 mm above its short retaining ear. There is no loose cap, metal spring, glue or new hardware.
- The guide is 0.521 mm from the PCB edge and 0.506 mm from the skirt at its nearest checked location. Use the locating pins and check board stability after closing. A loose or tilted board changes the switch height.

[Solid checks](Button-motion.json) cover 30 vertical positions during insertion, 21 positions over the first 0.94 mm of rigid travel, and 33 combinations of stem offset, twist and stroke. With a straight key, the little stop under the arm reaches its ledge at 0.94 mm. The deeper heel reaches the floor at 1.20 mm if the arm yields. These are emergency limits. **Press only to the click.** The switch itself has a much shorter stroke. S2 is excluded from rigid motion beyond contact and is treated separately in the travel budget.

[Contact calculations](Contact.json) use ideal, parallel walls. A long guided face limits pure twist to about 3.7° in the simplified model. A separate sample used two guide stations, rotations in 0.05° steps, limiting translations at each angle and an extra ±0.20 mm PCB displacement in X and Y. All 2,768 combinations left the actuator center on the flat pad. The smallest modeled margin to its edge was 0.72 mm. Some cases place the edge of the circular actuator beyond the pad. Print shrinkage, roll and worn rails can change this margin.

## Reach and click

The switch envelope ends at 19.695 mm. Adding 2.00 mm to the PCB solid instead gives 19.51 mm. Both were tested along with 19.41 and 19.895 mm as sensitivity cases. For a rectangular arm, the end stiffness estimate is Ebt³/(4L³). Width is 3.80 mm and flexing thickness is 1.34 mm. The spans 6.46 and 7.16 mm bracket the root radius. The assumed effective moduli 1.3, 2.1 and 3.2 GPa are sensitivity values. The arm prints on its side. Real layers, the fillet and the small stop change the stiffness.

At the reference height, the nominal switch travel plus estimated flex under 1.6 N is about 0.21–0.35 mm. The corner check combines the four heights, two lengths, three stiffness values, three switch forces, three strokes and three lean angles up to 1.91°. It adds the full arm deflection to the switch stroke and the vertical loss at each stop from lean. The first 0.78 mm heel budget ran out of travel in 77 of 648 combinations. The revised stepped underside clears all 648 in that model. **The smallest reserve is only 0.046 mm**, well within ordinary print variation. At the reference switch height the minimum modeled reserve is 0.331 mm. These cases are a sensitivity screen. They do not establish a success rate, safe overload, creep, switch force at the fingertip or durability. The simple sliding estimate ignores seam snags and dimensional error. Confirm full return by hand.

There is about 6 mm between the key axis and the tube. A large fingertip pushed straight down on the center can hit the tower. Approach the outside ridge from the edge of the skirt. The full-height cylinder test used rigid spherical tips with radii 5–12 mm at four depths. Moving the center outward as needed by 0–6.61 mm cleared the tower and left at least 0.47 mm at the skirt. This is a reach check only. Use the full-height results in Contact.json.

## Assembly and print evidence

[Assembly order](Assembly-order.json) covers a 16 mm offset toward USB with the shelf raised 3 mm, then 17 positions back to center. This leaves the switch visible for the handoff. There is 1.38 mm above the top of the locating pins and 5.645 mm above the board envelope while shifting. The staged lead chords fit within the available modeled lengths. Chords do not prove bend radius or plug insertion. Keep the lamp tails loose and plug J3 in near center. Stop if a conductor is taut. Slide the skirt on after seating the shelf and before fitting the head.

[Identical part meshes and colors](Button-identity.json) · [Sliced dimensions](Button-paths.json) · [All print results](Print.json) · [Source rebuild](Source-check.json)

Both material presets and both production heights have the same three meshes as the button kit. The sampled guide width reads 4.32 mm at seven levels. The key prints 19 layers high on its side. Its sliced heel-to-crest span reads 24.76 mm for each of the three crests. The contact and secondary stop read 19.695 and 19.85 mm in assembly coordinates at mid-width. These figures describe the extrusion paths. Check the physical drop, press and release before fitting the lamp. The electronics, firmware and wet assembly are unchanged.
