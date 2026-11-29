# NYC steam funnel

A 224 mm tabletop enclosure for the ByProduct Lab Programmable Mist Maker Battery Kit V0.4.1. Choose **Standard** for the deeper reservoir or **Illuminated** for four glowing rings. Each Bambu Studio project prints one complete enclosure and one barricade.

| Build | PLA Basic · X1 Carbon | PETG HF · X1 Carbon | Soaked Ø5 mm wick | Working fill |
| --- | --- | --- | ---: | ---: |
| Standard | [Standard PLA project](Standard/Standard-PLA.3mf) | [Standard PETG project](Standard/Standard-PETG.3mf) | 43.9 mm | 8.64 mL |
| Illuminated | [Illuminated PLA project](Illuminated/Illuminated-PLA.3mf) | [Illuminated PETG project](Illuminated/Illuminated-PETG.3mf) | 29.4 mm | 4.45 mL |

**[Download the complete enclosure ZIP](https://raw.githubusercontent.com/Dav1dyang/Programmable-Mist-Maker/refs/heads/enclosure/nyc-steam-funnel/variants/battery-kit/enclosure/nyc-steam-funnel/NYC-Steam-Funnel.zip)** for the four projects, Fusion and STEP files, illustrations and this guide. [Parts to buy for both builds](#parts-to-buy-for-both-builds)

![Matching cutaways show the deep standard reservoir and the shallow illuminated reservoir above the LED wand. Both have a removable wick and a separate battery tray.](Shared/section.png)

## Print the five plates

Open your chosen **3MF as a project** in Bambu Studio. Select **X1 Carbon, 0.4 mm nozzle, textured PEI, 0.16 mm layers, 100% scale**. Select plate **01**, choose **Slice plate**, inspect the preview, then **Print plate**. Check the fit before starting plate 02. To reprint a part later, reopen the same project and select its plate.

| Plate | Spool | What to print |
| --- | --- | --- |
| 01 · Fit test | Orange | Short neck, three snap heads, a wick backplate and the correct length gauge for this build. |
| 02 · Body | Orange | Skirt, deck, foot tray, bridge, plunger, cup, head, backplate and both piezo gland halves. Remove skirt supports before assembly. |
| 03 · Tube parts | Orange | One base, three plain bands and one crown. Clear the local supports and drain. |
| 04 · Rings | White | Four shouldered rings. Use translucent natural or milky white for Illuminated. |
| 05 · Barricade | White | Two A-frames and one rail. Illuminated also includes the light wand. |

Use both colors in the same polymer. A single-spool printer needs one color change, after plate 03. With an AMS, map slot 1 to orange and slot 2 to white. For one of each build in PLA, the slicer estimates **175 g orange and 56 g white**, including the fit plates. Match the material presets to your actual spools and re-slice.

## Assemble the head and tube

![Exploded head with piezo, wick guide and cotton. Top view of the three reservoir supports. Separated orange and white tube parts show their mating shoulders.](Shared/head-and-tube.png)

1. **Choose a head on plate 01.** Try the actual piezo in its silicone carrier, then check both snap tabs in the short neck. The three axial gaps are **2.88, 3.04 and 3.20 mm**. The first two bores are Ø20.00 mm and the widest is Ø20.20 mm. Start with 2.88 mm. Choose the head that holds the rubber gently, releases cleanly and produces stable mist.
2. **Set the wick.** Cut Ø5 mm cotton square, soak it and check its wet length against the build’s gauge. Feed it through the backplate fingers. Rest the two gauge pads on the annular land and advance the wick until its tip just touches the bridge, **1.2 mm proud**. Remove the gauge, put the piezo lead in the side slot and seat the rubber in the head. Tighten **2 × M1.6 × 5** evenly to the backplate stops with a driver shaft **≤3 mm**. Check that the wet wick touches the mesh gently and lifts out with the head.
3. **Glue the nine tube pieces on the bench.** Dry-stack from the bottom. **orange base → white → orange → white → orange → white → orange → white → orange crown**. Seat the tube on the deck, check the drain and latch orientation and mark alignment. Lift the tube off again. Apply a thin film of non-fogging superglue to one hidden flat per joint and seat each shoulder flush. Leave the rod holes and nut pockets empty. Keep glue off the cup, the three rounded support pads, the release windows and the deck. Allow the glue to reach full strength before cycling the head. [Glue application and cure time](https://www.bsi-inc.com/hobby/super_gold_plus.html)

## Assemble the base

![Exploded skirt and deck show the screw installation order. Top view identifies the illuminated wire bore and wand socket. Exploded dry tray shows the board, bridge, pouch and foot.](Shared/base-and-light.png)

4. **Fasten the deck first.** Insert the button plunger from below. With the tube off and the skirt empty, install **3 × M2 × 6** through the deck from above. Feed the piezo lead through the loose tube. Place the lead in the split gland, then seal the wire grooves, mating seam and flange with electronics-grade neutral-cure RTV. Leave the spill outlet open and at least **45 mm of head-lift travel**. Keep any insulated extension splice below the gland. On Illuminated, [install the light](#illuminated-light-and-barricade) before lowering the tube.
5. **Fasten the tube from below.** Lower the cured tube onto the deck. Reach up through the empty skirt to drive **2 × M2 × 6** into the tube base. A straight driver with **35 mm of exposed shaft** and a shaft diameter **≤5 mm** clears these screws. Use the matching Phillips or hex tip. Tie a short 0.3 mm nylon loop through the cup eyelets so you can lift it out.
6. **Leak-test before adding electronics.** Let the RTV cure fully. Leave the filled cup on dry paper for an hour and test the deck passages separately with the electronics out. Check the outlet drains freely. Seat the cup lip on the three pads, align the head’s index rib with the wire-side notch and snap it home. Lift and refit the wet head 30 times and inspect both hooks, all eight tube seams and the lead insulation.
7. **Build and install the dry tray.** Lay the disconnected pouch flat in the foot with its leads clear of screw tips. Fasten the bridge to the tray with **2 × M2 × 6**, then the PCB to the bridge with **2 × M2.5 × 5**. Use a **≤4 mm driver shaft** beside the board components. Face USB toward the opening. Connect the piezo to **J3** and check button return and mist on USB with a wet wick and the cell disconnected. Meter the battery plug before connecting it to **J2** (pin 1 positive, pin 2 negative). Slide the tray into the skirt and install **4 × M2.5 × 8, 90° countersunk** from underneath. These lengths include the screw head.

### Illuminated light and barricade

![The single-ended filament runs up and back along the removable wand. The barricade rail slides through both end frames. Colors distinguish the pieces in these drawings.](Shared/wand-and-barricade.png)

**Illuminated only, during step 4.** Bench-fit one 300 mm single-ended warm-white nOOd on the white wand. Fold it along its easy bend axis over the smooth saddle, with both contacts at the deck end. Secure it with small dots of neutral-cure RTV at the saddle and crossbars. The four white rings act as diffusers. Test brightness through one ring before gluing the tube. [Adafruit filament handling](https://learn.adafruit.com/noods-uberguide?view=all)

Seat the wand tongue in the blind socket. Feed the two insulated **28 AWG** light leads through the separate **Ø3.6 mm** bore and seal around them with RTV. The boss is Ø6.0 mm, leaving **1.2 mm of wall**. Check the actual insulation with a dry fit. Route the longer piezo lead around the inside perimeter so it can rise with the cap without snagging the light. Leave the solder joints strain-relieved in the dry base.

| Light control | Wiring |
| --- | --- |
| Simple, low-brightness PWM | **D9 (J8 pin 3) → 470 Ω, ¼ W → nOOd anode. Cathode → GND (J8 pin 6).** One resistor is sufficient for this direct-pin trial. At 3.3 V it bounds the pulse current to 7 mA even before the LED voltage drop. Test the visible brightness with your ring. |
| Optional transistor drive | **3V3 (J8 pin 5) → 68 Ω, ¼ W → anode. Cathode → AO3400A drain.** Source to GND, D9 through 100 Ω to gate, 100 kΩ from gate to GND. Measure LED current, rail voltage and temperature while mist runs before increasing brightness. |

The included [D9 PWM test sketch](Illuminated/NoodsLight/NoodsLight.ino) drives the light at 96/255 duty and holds the mist outputs off. Use it to test the light separately, then add D9 PWM to your mist firmware for combined operation. [Battery Kit firmware and pinout](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/enclosure/nyc-steam-funnel/variants/battery-kit)

**Barricade, both builds.** Slide the rail through both A-frames and space them about **98 mm center to center**. All three pieces print together on plate 05. Add orange marker stripes to the rail if desired.

**Refill.** Power down, press both release tabs, lift the head and wet wick, then remove the cup by its loop. Fill the cup away from the base using the working volume above. The fill ridge corresponds to the installed wick and guide. Return the cup and head with the lead in its notch. Keep the funnel upright and stop misting before the wick dries.

## Parts to buy for both builds

Quantities cover **one Standard, one Illuminated and two barricades** with glued tubes.

| Buy | Product | Quantity used |
| --- | --- | --- |
| 1 screw box | [Amazon · 750-piece Phillips pan-head assortment](https://www.amazon.com/dp/B09D93RW6L) | 4 × M1.6 × 5, 14 × M2 × 6, 4 × M2.5 × 5 |
| 1 screw pack | [Amazon · 80 M2.5 × 8, 90° countersunk hex screws](https://www.amazon.com/dp/B0DKY65GFM) | 8 foot screws total |
| 1 bottle + 1 tube | [Amazon · BSI Super-Gold+ medium, 1 oz](https://www.amazon.com/dp/B0000DD1QM) · [Amazon · ASI 388 clear neutral-cure RTV, 2.8 oz](https://www.amazon.com/dp/B0063U2RT8) | Glue for 16 tube seams. RTV for two piezo glands, one LED gland and one wand |
| 1 spool per color for PLA | [Amazon · ELEGOO orange PLA, 1 kg](https://www.amazon.com/dp/B0BS6T5LCH) · [Amazon · Panchroma translucent natural PLA, 1 kg](https://www.amazon.com/dp/B0H1MCGTJ8) | Both 1.75 mm. For PETG use matching PETG spools and the PETG projects |
| 2 kits if starting from scratch | [ByProduct Lab · Battery Kit Maker Pack B](https://shop.byproductlab.com/kits/battery-kit) | 1 controller with XIAO, 1 piezo with silicone carrier and 1 wick per funnel |
| 1 LED + 1 resistor pack | [Adafruit · #6154 warm-white single-ended nOOd](https://www.adafruit.com/product/6154) · [Adafruit · #2781, 25 × 470 Ω](https://www.adafruit.com/product/2781) | 1 filament and 1 resistor for direct PWM |
| 1 length each if needed | [Adafruit · #3891, 1 m four-wire 28 AWG ribbon](https://www.adafruit.com/product/3891) · [Adafruit · #344 heat-shrink assortment](https://www.adafruit.com/product/344) | Separate conductors for light and piezo extensions. Insulate each splice |
| 1 spool if needed | [Amazon · nylon monofilament set](https://www.amazon.com/dp/B0CPSXMCS6) | Two short lengths from the 0.3 mm spool for cup lift loops |
| 1 cell per portable build | [Adafruit · #1578 protected 500 mAh for Standard](https://www.adafruit.com/product/1578) · [Amazon · EEMB LP603449 1100 mAh for Illuminated](https://www.amazon.com/dp/B08FD39Y5R) | Check wrapped size, lead exit and polarity. CAD envelopes are **40 × 30 × 5 mm** and **51 × 34.5 × 6.3 mm**, respectively |
| Optional for transistor drive | [Amazon · 25 AO3400A](https://www.amazon.com/dp/B0DJ1PPF88) · [Amazon · ¼ W resistor assortment](https://www.amazon.com/dp/B07P3MFG5D) | 1 MOSFET and 1 each of 68 Ω, 100 Ω and 100 kΩ |

For USB-only operation, use an existing 5 V USB supply and cable, or buy up to two [USB-A to USB-C cables](https://www.adafruit.com/product/4474). Check the contents of any kit you already own before adding a battery. Bench tools include precision Phillips and metric hex drivers, flush cutters, a soldering iron, a meter and a small graduated syringe for filling.

## Editable CAD and verification

| Assembly | Fusion | STEP |
| --- | --- | --- |
| Standard · Fusion v12 | [Standard.f3d](Standard/Standard.f3d) | [Standard.step](Standard/Standard.step) |
| Illuminated · Fusion v11 | [Illuminated.f3d](Illuminated/Illuminated.f3d) | [Illuminated.step](Illuminated/Illuminated.step) |
| Shared barricade | [Barricade.f3d](Shared/Barricade.f3d) | [Barricade.step](Shared/Barricade.step) |

The two full assemblies contain the nine printed tube pieces and the rounded three-pad seat. The STEP solids were checked against the segmented tube source geometry. Bambu Studio sliced all **20 plates** with the specified filament slots and no plate warnings. The CAD tool-access review covered all 15 screw positions per build in the assembly order above. Printed fit, glue strength, water sealing, sustained mist output and light diffusion still need a physical build.

Designed for the Programmable Mist Maker Battery Kit by David Yang and shuang cai, ByProduct Lab.
