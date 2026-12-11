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
| 01 · Fit test | Orange | Short neck, three snap heads, wick backplate and length gauge. Illuminated also includes a small sample of the production nOOd clips. |
| 02 · Body | Orange | Skirt, deck, foot tray, bridge, plunger, cup, head, backplate and both piezo gland halves. Remove the small support under the USB opening. |
| 03 · Tube parts | Orange | One base, three plain bands and one crown. Remove the two small supports in the base recesses and clear the drain. |
| 04 · Rings | White | Four shouldered rings. Use translucent natural or milky white for Illuminated. |
| 05 · Barricade | White | Two A-frames and one rail. Illuminated also includes the one-piece snap-in light wand. |

Use both colors in the same polymer. A single-spool printer needs one color change, after plate 03. With an AMS, map slot 1 to orange and slot 2 to white. For one of each build in PLA, the slicer estimates **174 g orange and 56 g white**, including the fit plates. Match the material presets to your actual spools and re-slice.

**Support settings.** Plates 01, 04 and 05 print support-free. Plates 02 and 03 keep support at the USB opening and two base recesses. The crown latch windows bridge about 6.5 mm. The four profiles deposit **0.25–0.26 g of support per enclosure**, about 67% less than the previous profiles. Check the bridges and remove the supports before fitting the head or USB cable.

**Already printed the enclosure?** For the light upgrade, open the Illuminated project and print only `nOOd_snap_fit_coupon` on plate 01 using the white wand filament, then only `10_Snap_in_nOOd_wand` on plate 05. In Prepare, mark the other objects on that plate unprintable, select **Slice plate**, and check the preview. Both parts print flat without generated support. For a retrofit, power off, disconnect USB and the cell, remove the head and cup, and withdraw the electronics tray. Reach the two tube screws through the open skirt to lift the tube off the wand. If the previous light was bonded in place, free the RTV without pulling on the jacket or solder tabs.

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

![CAD assembly and cross-section of the snap-in wand. Three clip pairs hold two legs of one filament. The coupon reproduces one pair and the deck detail shows the tongue orientation.](Shared/wand-and-barricade.png)

**Illuminated only, during step 4.**

1. Print the small clip coupon in the same spool and orientation as the wand. Support a straight part of the silicone jacket, hook one edge under the fixed lip and roll it past the flexible outer finger. It should stay seated when you turn the coupon over and release without tearing the jacket. If it slides out, needs force, or whitens the finger, stop and measure the jacket before printing the full wand.
2. On the bench, fold **one 300 mm single-ended nOOd** over the smooth saddle along its easy bend axis. Bring its two straight legs down the open face of the wand. Starting at the saddle, seat each leg at all three clip pairs. The clips sit behind orange bands and the four white rings diffuse the light. Keep the terminal tabs clear of the clips. The purchased filament can vary in cross-section. [Adafruit #6154](https://www.adafruit.com/product/6154) · [Filament handling](https://learn.adafruit.com/noods-uberguide/physical-properties)
3. Solder the two insulated leads to the two contacts at the **same end** of the filament. The tab with a small hole is positive. Heat-shrink each joint separately and leave a gentle bend before the deck entry. The other end of the filament is free. Seat the tongue in the blind socket and pass the insulated **28 AWG pair** through the adjacent **Ø3.6 mm** bore. Secure the insulation at the opening with the neutral-cure RTV already used for the piezo gland. The clips alone hold the jacket. Keep the resistor in the dry base and only pass insulated wire through the bore.
4. Route the piezo leads along the tube perimeter. Lift the head through its full **45 mm** refill travel and check that the wire loops clear the outer fingers and the wand stays seated. Test brightness through a white ring and mist output on USB, with the wet wick installed and the cell disconnected, after the RTV cures and the leak test passes.

| Light control | Wiring |
| --- | --- |
| Two-wire direct PWM | **D9 (J8 pin 3) → 470 Ω, ¼ W → nOOd anode. Cathode → GND (J8 pin 6).** Use one resistor for this low-brightness wiring. At 3.3 V it bounds the pulse current to 7 mA even before the LED voltage drop. Test the visible brightness with one ring. With the 470 Ω direct wiring, you can raise `kLightDuty` toward 255 for a brighter test. |
| Optional transistor drive | **3V3 (J8 pin 5) → 68 Ω, ¼ W → anode. Cathode → AO3400A drain.** Source to GND, D9 through 100 Ω to gate, 100 kΩ from gate to GND. Measure LED current, rail voltage and temperature while mist runs before increasing brightness. |

**Flash the Illuminated firmware.** Open [NoodsLight.ino](Illuminated/NoodsLight/NoodsLight.ino) in Arduino IDE. Select **XIAO_ESP32C6** from the Espressif ESP32 board package (verified with 3.3.10), select the USB port and upload. A short button press toggles mist and light together. The lamp uses D9 at 1 kHz and 96/255 duty. Holding the button for 1.5 seconds runs the kit self-test with the light off. The sketch reports battery and disc current over serial at 115200 baud. Stop misting before the wick dries. Standard uses the [stock Battery Kit firmware](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/enclosure/nyc-steam-funnel/variants/battery-kit/firmware/BatteryKit_BringUp).

**Barricade, both builds.** Slide the rail through both A-frames and space them about **98 mm center to center**. All three pieces print together on plate 05. Add orange marker stripes to the rail if desired.

**Refill.** Power down, press both release tabs, lift the head and wet wick, then remove the cup by its loop. Fill the cup away from the base using the working volume above. The fill ridge corresponds to the installed wick and guide. Return the cup and head with the lead in its notch. Keep the funnel upright and stop misting before the wick dries.

## Parts to buy for both builds

Quantities cover **one Standard, one Illuminated and two barricades** with glued tubes. The snap wand and fit coupon use the existing filament. The light uses two wires and one series resistor in the direct-PWM setup.

| Buy | Product | Quantity used |
| --- | --- | --- |
| 1 screw box | [Amazon · 750-piece Phillips pan-head assortment](https://www.amazon.com/dp/B09D93RW6L) | 4 × M1.6 × 5, 14 × M2 × 6, 4 × M2.5 × 5 |
| 1 screw pack | [Amazon · 80 M2.5 × 8, 90° countersunk hex screws](https://www.amazon.com/dp/B0DKY65GFM) | 8 foot screws total |
| 1 bottle + 1 tube | [Amazon · BSI Super-Gold+ medium, 1 oz](https://www.amazon.com/dp/B0000DD1QM) · [Amazon · ASI 388 clear neutral-cure RTV, 2.8 oz](https://www.amazon.com/dp/B0063U2RT8) | Glue for 16 tube seams. RTV for two piezo glands and one LED wire opening |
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
| Illuminated · Fusion v12, snap-in wand | [Illuminated.f3d](Illuminated/Illuminated.f3d) | [Illuminated.step](Illuminated/Illuminated.step) |
| Shared barricade | [Barricade.f3d](Shared/Barricade.f3d) | [Barricade.step](Shared/Barricade.step) |

The two full assemblies contain the nine printed tube pieces and the rounded three-pad seat. The STEP solids were checked against the segmented tube source geometry. Bambu Studio sliced all **20 plates** with the specified filament slots and no plate warnings. The CAD tool-access review covered all 15 screw positions per build in the assembly order above. The builder reported good fit on the previous full enclosure. The clip coupon and production wand have matching sliced throats of approximately 1.60–1.71 mm across the first two printed layers and a 2.30 mm seat for the nominal Ø1.8 mm filament. The deck and tube interfaces carry forward. The new wand clears the nominal tube by 5.48 mm and the closest modeled piezo lead by 1.02 mm. Its physical clip grip, repeated release, routing with real wires, waterproofing, brightness through the rings and sustained mist performance still need a bench check.

Designed for the Programmable Mist Maker Battery Kit by David Yang and shuang cai, ByProduct Lab.
