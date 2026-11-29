# NYC Steam Funnel

Miniature enclosure for the Programmable Mist Maker Battery Kit V0.4.1 by David Yang and shuang cai, ByProduct Lab. Fusion version 11, November 29, 2026. All CAD dimensions are in millimeters.

The funnel stands 224 mm tall with a Ø32 mm stack and a Ø73.6 mm foot. From the top of the pedestal deck to the lip, the pipe is 186 mm, giving a 5.81:1 height to diameter ratio. The head and reservoir sit 98 mm higher than in version 4. A removable water cup hangs just under the snap head. The cotton wick, rubber mounted piezo and disc lead travel with the head. The cell sits horizontally under the PCB on the opposite side of the pedestal deck from the cup.

The included USDZ was generated from this saved Fusion revision. Its floor is at zero in a Y-up scene and its dimensions are authored in meters. Open it in iPhone Quick Look to preview the assembled device at full size.

## Print the fit plate first

Open the Fit project in the [Standard print folder](../Print/Standard/) for your chosen material as a project in Bambu Studio. It contains three complete heads, one common wick backplate, a short section of the mating stack and a two sided wick gauge. Use your own kit disc and silicone carrier.

| Head, left to right on plate | Silicone seat bore | Installed gap | Fit for nominal 3.00 mm carrier |
| --- | ---: | ---: | --- |
| Standard, installed in Fusion | 20.00 | 2.88 | 0.12 mm nominal squeeze |
| Medium | 20.00 | 3.04 | 0.04 mm nominal axial clearance |
| Wide | 20.20 | 3.20 | 0.20 mm nominal axial clearance |

The earlier Mist Maker Fusion design specifies Ø20 mm with rubber, a 3 mm piezo assembly, a Ø6 mm outlet and a Ø5 mm cotton stick. Its measured counterbore is 4 mm deep and uses an adjustable threaded retainer. The enclosure tolerance parameter is 0.30 mm. The V0.5 head and bottle stick holder print projects were also checked. The new fixed gaps are prototype values. Choose a head that gently retains your actual wet carrier and mists reliably. A loose carrier that rattles or leaks needs a shallower gap.

The Ø16.70 mm relief clears the nominal Ø16 mm ceramic. The rear annular land is Ø19.28 mm outside. Route the lead through the side slot before seating the rubber. Tighten both M1.6 screws evenly until the backplate rests on its two bosses. The minimum outlet diameter is 6 mm. Check that the ceramic and solder joints clear all hard surfaces and that the lead has slack. Check both snap tabs in the supplied neck before committing to the full stack.

## Set the wick

1. Use a nominal Ø5 mm cotton humidifier stick. Use the two end stops along the long edge of the setting gauge to mark 43.90 mm. Cut the wick square. Soak it fully and check the wet length against the gauge.
2. Before fitting the disc, slide the wick from the slotted, flared end of the backplate toward its three spokes. Turn the gauge pad side down. Set the two small pads on opposite edges of the annular rubber land and center the flat bridge across the wick. Slide the wet wick until its tip just meets the bridge. This sets 1.20 mm above the land. Remove the gauge before installing the disc. Use this as a starting position for the actual mesh and gasket.
3. The straight guide is Ø5.12 mm. Its lower end has three 8.6 mm long compliant fingers with 1.10 mm slots and a short Ø4.80 mm grip. Nominal engagement is 0.10 mm per side with Ø5.00 mm cotton. The small grip area leaves most of the wick open for capillary flow. The grip carries the wick's weight when you lift the cap. No metal spring is required.
4. With the standard head, the modeled wet tip touches the center of the mesh and the lower end sits 0.60 mm above the modeled cup floor (about 0.9 mm if the lip settles the nominal 0.3 mm onto the seat). About 21.6 mm of the cotton extends below the guide. Lift and reinsert the soaked assembly a few times to confirm the stick stays at the set height. If the actual stick slides, use a consistent Ø5 mm stick and check the printed bead diameter. If the tip bows or lifts the disc, retract it slightly. Alternate heads may need the tip reset.
5. Leak test the cup outside the device. With the cap lifted, lift the empty cup out by its pull loop, then meter about 8.6 mL into it away from the battery. The lower edge of the internal ridge corresponds to 8.64 mL of working liquid **with the guide and wick installed**. Filling an empty cup all the way to that ridge would add excess water. Reinstall the cup, orient the wires toward the gland, then lower the wick and snap the head home. Test briefly on USB with the battery disconnected, first full and again with a low water level. Stop before the wick dries. Compare mist with the same wet disc in the reference holder if output is weak.

## X1 Carbon print projects

For the segmented orange-and-white tube and complete barricade, open the [five-plate Standard project](../Print/README.md). The individual projects below include the one-piece tube option.


Choose the PLA Basic or PETG HF project set. All rigid parts, including the split cable feedthrough, use the chosen filament. A separate TPU spool is optional for other projects and is not required here. Use a stock 0.4 mm nozzle, textured PEI, 0.16 mm layers and four requested wall loops. Thin walls use fewer paths where the width requires it. The 181 mm upright stack has a 6 mm outer brim and a 75 mm/s outer wall speed limit. Only the flared skirt uses build plate supports. The cap prints face down and the cable feedthrough halves print with their upper flanges on the bed.

Print the fit project first. It contains the 20 mm neck, the three snap heads, the backplate and the wick gauge. Follow it with 02_Body and 03_Tube. See the assembly guide and the slice results at the top of the package.

The CAD uses four ivory bands. The 03_Tube project defaults to orange for a single spool print. Apply four 20 mm wide strips of white reflective tape in the recessed grooves, about 101 mm long each. Alternatively, use Bambu Studio's layer slider to make white filament changes at the first printable layers near 12, 52, 92 and 132 mm, returning to orange near 32, 72, 112 and 152 mm above the stack's print bed.

## Base assembly

| Joint | Hardware |
| --- | --- |
| Board to bridge | 2 × M2.5 × 5 |
| Bridge to foot tray | 2 × M2 × 6 |
| Foot tray to flared pedestal | 4 × M2.5 × 8, 90° countersunk DIN 965 or equivalent, head Ø5.0 nominal; countersunk screw length includes the head |
| Stack to deck from below | 2 × M2 × 6 |
| Deck to skirt from above | 3 × M2 × 6 |
| Wick backplate to head | 2 × M1.6 × 5 |

1. Prepare the head and wick on the bench. Fit the button plunger from the underside of the deck and hold it in its guide while assembling the base.
2. Fasten the deck to the **empty skirt first**. Feed the insulated disc lead through the loose tube and the deck opening. Seal the split gland with electronics-grade neutral-cure RTV while the flange, wire grooves and seam are accessible. Keep the spill outlet open and allow the sealant to cure fully.
3. Seat the tube and install its two screws **from below through the open skirt**. Allow at least 45 mm of head travel without loading the solder joints. The two modeled lead paths are about 284 and 305 mm. Allow around 311 to 321 mm of usable insulated conductor, confirm with the actual harness, and keep an insulated extension joint below the gland if required.
4. Leak-test the cup and deck with electronics removed. Set the disconnected cell flat in the 42 × 32 mm tray. There is 8 mm under the bridge. Route the pouch leads away from the screw tips, fasten the bridge, then install the board with USB facing the opening. Use a driver shaft of **4 mm diameter or smaller** at both PCB screws.
5. Check the button return, cable fit and mist on USB. Verify J2 pin 1 is positive before connecting the cell. J3 takes the disc. Tuck the wiring clear, insert the electronics tray from below and fasten the foot. To refill, power off, release the head by its two tabs and lift the cup by its nylon loop.

## PCB and cell references

The raw STEP reproduces the populated Battery Kit CAD from public main. The fitted STEP adds Seeed's XIAO ESP32-C6, uses the BOM's 5.0 mm female socket height in place of the stock 8.5 mm KiCad model, removes duplicate IC model alternatives, and assumes 2.54 mm male header spacers. Verify the fitted stack height against your soldered kit. The PCB outline is 38.0 × 25.08 mm. The LiPo and silicone/ceramic bodies in the enclosure CAD are fit envelopes.

* [Battery Kit hardware snapshot](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/96cceefaf2093382d6b556c056d797b9af4d51ee/variants/battery-kit/hardware). PCB Git blob 322d644080edb87a753b5560fbb90e8ee53f277e.
* [ByProduct Lab's original Battery Kit assembly and wick placement](https://docs.byproductlab.com/boards/battery-kit-enclosure/).
* [AKZYTUE 503040 on Amazon US, ASIN B0FL28ND1Z](https://www.amazon.com/dp/B0FL28ND1Z). Listed 3.7 V, 600 mAh, protected, 40 × 30 × 5 mm, PH2.0 plug and 50 mm wire. Listed at $8.29 when checked. The seller lists charge current with an inconsistent unit. Continuous discharge rating and an exact pack datasheet were unconfirmed. The board's 5.1 kΩ charge resistor sets about 196 mA. Confirm charge/discharge ratings, connector polarity and peak load with the chosen pack.
* [Adafruit 1578](https://www.adafruit.com/product/1578), also fits. Listed at 3.7 V, 500 mAh, 36 × 29 × 4.75 mm. [PKCELL pack datasheet](https://cdn-shop.adafruit.com/product-files/1578/Datasheet.pdf).

The rigid parts and material-specific X1C print projects were checked. See the [X1C slice results](../X1C_slice_results.csv). The feedthrough has 0.30 mm side clearance for sealant. The three wick fingers have intentional cotton contact. Actual spring force, wet retention, leakage, mist output and battery runtime require a physical build.


## Reviewed assembly

Use the illustrated [assembly guide](../NYC_Funnel_Assembly_Guide.pdf) for the build order and hardware. Orient the head’s index rib toward the notch in the wire-side shelf. Keep the leads in the open portion of the notch. The reversed head stops about 5 mm proud. The keyed head retains the existing two snaps. The free-standing reservoir lifts out using a nylon loop after the head and wick are withdrawn. Keep power off when refilling.

The orange top measures 34 mm from the upper edge of the last white band to the outlet rim. Each white and intervening orange band measures 20 mm. The four white bands, center filament and battery base retain their earlier positions. The outlet, latch shelf, cup rim and fill line rise by 6 mm. Extra water is stored in the longer cup wall. Use the included gauge to cut the correspondingly longer wetted wick.
