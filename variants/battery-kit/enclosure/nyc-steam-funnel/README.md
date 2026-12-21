# NYC steam funnel · Standard and Illuminated

**For the latest prototype, use the [Nested C guide](Nested-C/).** The instructions below cover the earlier screw-fastened builds. See the [hardware and software handoff](../../STEAM-FUNNEL.md) for the matching firmware, or the [design archive](Archive/) for earlier tool-free prototypes.

**Building one Standard and one Illuminated?** Open [Both · PLA](Shared/Both-PLA.3mf) or [Both · PETG](Shared/Both-PETG.3mf) in Bambu Studio. **Print 01 in orange, then 02 in white.** The two jobs include both funnels, both barricades, wick gauges, the light wand and a clip sample. The projects use one color per plate, with supports off. No AMS needed.

[Download the complete ZIP](https://raw.githubusercontent.com/Dav1dyang/Programmable-Mist-Maker/refs/heads/enclosure/nyc-steam-funnel/variants/battery-kit/enclosure/nyc-steam-funnel/NYC-Steam-Funnel.zip) · [Assembly](#assemble-the-head-and-tube) · [Light wiring](#illuminated-light-and-barricade) · [Parts](#parts-to-buy-for-both-builds) · [CAD](#editable-cad-and-verification)

| Choose one project | PLA Basic | PETG HF | Production plates |
| --- | --- | --- | --- |
| **Both funnels** | [8 h 55 min](Shared/Both-PLA.3mf) | [9 h 02 min](Shared/Both-PETG.3mf) | 01 orange → 02 white |
| Standard only | [4 h 33 min](Standard/Standard-PLA.3mf) | [4 h 40 min](Standard/Standard-PETG.3mf) | 02 orange → 03 white |
| Illuminated only | [4 h 40 min](Illuminated/Illuminated-PLA.3mf) | [4 h 42 min](Illuminated/Illuminated-PETG.3mf) | 02 orange → 03 white |

Each funnel stands 224 mm tall and uses one ByProduct Lab Programmable Mist Maker Battery Kit V0.4.1. Standard has a deeper reservoir. Illuminated has four glowing rings and a removable light wand. Both use the same screws, tube adhesive and neutral-cure RTV as the previous build.

![Cutaways of the Standard and Illuminated funnels with reservoir, wick, light and dry tray.](Shared/section.png)

## Print in two colors

1. **Open as a project.** Use the saved X1 Carbon profile, 0.4 mm nozzle, textured PEI, 0.16 mm layers, 100% scale and supports off. Choose orange and white in the same polymer. Use milky or translucent white for the light. Match the presets to your spools. Leave the orientations and spacing as saved.
2. **Choose the orange plate.** Select **Slice plate**, inspect the preview and choose **Print plate**. On the combined plate, keep Standard on the left and Illuminated on the right as you unload. The shorter cup and the deck with the extra wire opening belong to Illuminated.
3. **Switch to white.** Slice and print the white plate. For an AMS, assign orange to filament 1 and white to filament 2. Each plate uses one spool throughout. The combined PLA project uses about **140 g orange and 56 g white**. PETG uses about **138 g orange and 55 g white**. Times above are slicer estimates and exclude optional tests.

**Already passed the fit test?** Go straight to production. Each single-funnel project includes an optional orange fit test on plate 01. If you need it, print that plate first. The production plates include the 2.88 mm head. If another test head fit better, keep that head and disable the matching production snap head in Prepare. You can also reuse a good backplate.

![Combined plate map with Standard on the left and Illuminated on the right. Below, the skirt prints wide end up, the tube base has two screw pilots and the crown carries three rounded pads.](Shared/print-check.png)

**Check before gluing.** Use the v15 deck and orange tube base as a pair. Dry-fit your cable with the tray seated. The USB opening is sized for a centered plug housing up to **13 × 8 mm**. The drain sits 45° away from USB. A tube base from before v14 will block this channel. Keep the four sloped ribs in the skirt. Check that the drain, USB port and latch windows printed cleanly. The top of the USB opening as printed spans about 11.4 mm. Both combined projects slow this section to 10 mm/s. If a bridge sags, review the [bridge settings](https://help.prusa3d.com/article/poor-bridging_1802) and reprint only that object.

**Replacing a part?** In Prepare, mark all other objects on its plate unprintable. Slice that plate and check the preview. For a light upgrade on an older Illuminated enclosure, print only the wand and white test clip from the white plate. Power down, unplug USB and disconnect the cell. Remove the head and cup, withdraw the tray and undo the two tube screws from below. Lift the tube off the wand. If the previous light was bonded in place, free the RTV without pulling on the jacket or solder tabs.

## Assemble the head and tube

| Build | Wet Ø5 mm cotton wick | Working fill |
| --- | ---: | ---: |
| Standard | 43.9 mm | 8.64 mL |
| Illuminated | 29.4 mm | 4.45 mL |

![Exploded head with piezo, wick guide and cotton. Top view of the three reservoir supports. Separated orange and white tube parts show their mating shoulders.](Shared/head-and-tube.png)

1. **Check the head.** Try the actual piezo in its silicone carrier, then check both snap tabs in the crown or the optional short test neck. The optional fit plate offers three gaps of **2.88, 3.04 and 3.20 mm**. The first two bores are Ø20.00 mm and the widest is Ø20.20 mm. Start with 2.88 mm. Choose the head that holds the rubber gently, releases cleanly and produces stable mist.
2. **Set the wick.** Cut Ø5 mm cotton square, soak it and check its wet length against the build’s gauge. Feed it through the backplate fingers. Rest the two gauge pads on the annular land and advance the wick until its tip just touches the bridge, **1.2 mm proud**. Remove the gauge, put the piezo lead in the side slot and seat the rubber in the head. Tighten **2 × M1.6 × 5** evenly to the backplate stops with a driver shaft **≤3 mm**. Check that the wet wick touches the mesh gently and lifts out with the head.
3. **Glue the nine tube pieces on the bench.** Dry-stack the parts from the bottom up in this order. **Orange base → white → orange → white → orange → white → orange → white → orange crown**. Set the base on the deck. Line up the base notch with the sloped channel between the two raised rails. Look through the outlet to check the path is clear. Align the crown’s wire notch over the piezo gland, check the head tabs and mark the stack before separating it. Lift the stack off the deck. Apply a thin film of non-fogging superglue to one hidden flat per joint and seat each shoulder flush. The two small holes underneath receive the deck screws in step 5. Keep glue out of both holes and off the cup, the three rounded support pads, the release windows and the deck. Allow the glue to reach full strength before cycling the head. [Glue application and cure time](https://www.bsi-inc.com/hobby/super_gold_plus.html)

## Assemble the base

![Exploded skirt and deck, drain alignment and electronics tray. The top view marks the drain, LED wire bore and socket. The close-up shows the centered USB-C connector.](Shared/base-and-light.png)

4. **Fasten the deck first.** Insert the button plunger from below. With the tube off and the skirt empty, install **3 × M2 × 6** through the deck from above. Feed the piezo lead through the loose tube. Place the lead in the split gland, then seal the wire grooves, mating seam and flange with electronics-grade neutral-cure RTV. Leave the spill outlet open and at least **45 mm of head-lift travel**. Keep any insulated extension splice below the gland. On Illuminated, [install the light](#illuminated-light-and-barricade) before lowering the tube.
5. **Fasten the tube from below.** Lower the cured tube onto the deck. Reach up through the empty skirt to drive **2 × M2 × 6** into the tube base. A straight driver with **35 mm of exposed shaft** and a shaft diameter **≤5 mm** clears these screws. Use the tip that matches the screw head. Tie a short loop of 0.3 mm nylon through the cup eyelets so you can lift it out.
6. **Leak-test before adding electronics.** Let the RTV cure fully. Leave the filled cup on dry paper for an hour and test the deck passages separately with the electronics out. Check the outlet drains freely. Seat the cup lip on the three pads, align the head’s index rib with the wire-side notch and snap it home. Lift and refit the wet head 30 times and inspect both hooks, all eight tube seams and the lead insulation.
7. **Build and install the dry tray.** Lay the disconnected pouch flat in the foot with its leads clear of screw tips. Fasten the bridge to the tray with **2 × M2 × 6**, then the PCB to the bridge with **2 × M2.5 × 5**. Use a **≤4 mm driver shaft** beside the board components. Face USB toward the opening. Connect the piezo to **J3** and check button return and mist on USB with a wet wick and the cell disconnected. On Illuminated, connect the [light leads](#illuminated-light-and-barricade) with power off and load the [light firmware](Illuminated/NoodsLight/NoodsLight.ino) over USB before testing. Meter the battery plug before connecting it to **J2** (pin 1 positive, pin 2 negative). Slide the tray into the skirt and install **4 × M2.5 × 8, 90° countersunk** from underneath. These lengths include the screw head.

### Illuminated light and barricade

![CAD assembly and cross-section of the snap-in wand. Three clip pairs hold two legs of one filament. The coupon reproduces one pair and the deck detail shows the tongue orientation.](Shared/wand-and-barricade.png)

**Illuminated only.** Fit the wand during step 4. Run the powered test after steps 6 and 7.

1. Use the small white test clip printed beside the wand. Support a straight part of the silicone jacket, hook one edge under the fixed lip and roll it past the flexible outer finger. It should stay seated when you turn the coupon over and release without tearing the jacket. If it slides out, needs force, or whitens the finger, stop and check the jacket size before fitting the wand.
2. On the bench, fold **one 300 mm single-ended nOOd** over the smooth saddle along its easy bend axis. Bring its two straight legs down the open face of the wand. Starting at the saddle, seat each leg at all three clip pairs. The clips sit behind orange bands and the four white rings diffuse the light. Keep the terminal tabs clear of the clips. The purchased filament can vary in cross-section. [Adafruit #6154](https://www.adafruit.com/product/6154) · [Filament handling](https://learn.adafruit.com/noods-uberguide/physical-properties)
3. Solder the two insulated leads to the two contacts at the **same end** of the filament. The tab with a small hole is positive. Heat-shrink each joint separately and leave a gentle bend before the deck entry. The other end of the filament is free. Seat the tongue in the blind socket and pass the insulated **28 AWG pair** through the adjacent **Ø3.6 mm** bore. Secure the insulation at the opening with the neutral-cure RTV already used for the piezo gland. The clips alone hold the jacket. Keep the joint and exposed tabs out of the wet path. Keep the resistor in the dry base.
4. Route the piezo leads along the tube perimeter. Lift the head through its full **45 mm** refill travel and check that the wire loops clear the outer fingers and the wand stays seated. Test brightness through a white ring and mist output on USB, with the wet wick installed and the cell disconnected, after the RTV cures and the leak test passes.

| Light control | Wiring |
| --- | --- |
| Two-wire direct PWM | **D9 (J8 pin 3) → 470 Ω, ¼ W → nOOd anode. Cathode → GND (J8 pin 6).** Use one resistor for this low-brightness wiring. At 3.3 V it bounds the pulse current to 7 mA even before the LED voltage drop. Test the visible brightness with one ring. With the 470 Ω direct wiring, you can raise `kLightDuty` toward 255 for a brighter test. |
| Optional transistor drive | **3V3 (J8 pin 5) → 68 Ω, ¼ W → anode. Cathode → AO3400A drain.** Source to GND, D9 through 100 Ω to gate, 100 kΩ from gate to GND. Measure LED current, rail voltage and temperature while mist runs before increasing brightness. |

**Illuminated firmware for the USB test.** Open [NoodsLight.ino](Illuminated/NoodsLight/NoodsLight.ino) in Arduino IDE. Select **XIAO_ESP32C6** from the Espressif ESP32 board package (verified with 3.3.10), select the USB port and upload. A short button press toggles mist and light together. The lamp uses D9 at 1 kHz and 96/255 duty. Holding the button for 1.5 seconds runs the kit self-test with the light off. The sketch reports battery and disc current over serial at 115200 baud. Stop misting before the wick dries. Standard uses the [stock Battery Kit firmware](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/enclosure/nyc-steam-funnel/variants/battery-kit/firmware/BatteryKit_BringUp).

**Barricade, both builds.** Slide the rail through both A-frames and space them about **98 mm center to center**. Each barricade uses two white frames and one white rail. Add orange marker stripes to the rail if desired.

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
| Standard · Fusion v15 | [Standard.f3d](Standard/Standard.f3d) | [Standard.step](Standard/Standard.step) |
| Illuminated · Fusion v15, snap-in wand | [Illuminated.f3d](Illuminated/Illuminated.f3d) | [Illuminated.step](Illuminated/Illuminated.step) |
| Shared barricade | [Barricade.f3d](Shared/Barricade.f3d) | [Barricade.step](Shared/Barricade.step) |

**Verified digitally.** Each Fusion v15 assembly retains the three rounded cup pads, all 15 screw locations and the original head and cup fits. The 14.7 × 9.7 mm USB port has 2.15 mm corner radii and a 0.42 mm chamfer. The port is centered on the XIAO connector face. A 13 × 8 mm plug body clears the closest corners by 0.31 mm along its insertion path. The orange base and crown no longer have threaded-rod mounts. The two deck pilots remain. The STEP checks covered tray insertion, screw access and cup travel. Bambu Studio 2.9.2.65 sliced all 16 plates across six projects with no plate warnings or support extrusion. The paired projects match the individual production parts in geometry, orientation, color and quantity.

**Check on the bench.** The earlier enclosure passed a physical fit test. The new parts have only been checked digitally. Dry-fit the new skirt with your USB cable, tray and screws. Test the drain, head release and cup seal before powering up. The Illuminated wand clears the tube by 5.48 mm in CAD. Test the clip grip on your actual nOOd, then check wire travel, brightness behind a ring and sustained mist output. Keep the base dry.

Designed for the Programmable Mist Maker Battery Kit by David Yang and shuang cai, ByProduct Lab.
