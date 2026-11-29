# NYC steam funnel shopping list

Quantities build **one funnel with the two-color tube and one barricade**. For one Standard and one Illuminated, double the common hardware and buy the lighting parts once. The barricade is three printed pieces and assembles by hand.

## Start with the mist-maker kit

Use one **ByProduct Lab Programmable Mist Maker Battery Kit V0.4.1** per funnel. The Maker Pack (tier B) includes the PCB, XIAO ESP32-C6, two matching 108.7 kHz piezo discs and three wick sticks. One disc with its silicone carrier and one Ø5 mm wick serve one funnel. The Plug & Play kit (tier C) includes those parts assembled and adds an 800 mAh cell on US orders. Measure that cell against the envelopes below before ordering a second one. The kit can run from USB-C while you check the print. [Kit options](https://shop.byproductlab.com/kits/battery-kit) · [Board documentation](https://docs.byproductlab.com/boards/battery-kit/)

If you already have the board-only tier A, add one XIAO ESP32-C6 with mating headers, one kit-compatible Ø16 mm mesh disc in its nominal Ø20 mm silicone carrier with a 2-pin PH 2.0 mm plug, and one Ø5 mm wick. The fit plate checks your actual carrier. Set the soaked wick to 43.9 mm for Standard or 29.4 mm for Illuminated with the printed gauge. [XIAO on Amazon](https://www.amazon.com/s?k=Seeed+Studio+XIAO+ESP32C6+with+headers) · [Disc search](https://www.amazon.com/s?k=16mm+108kHz+humidifier+atomizer+disc+silicone+ring+JST+PH+2.0) · [Wick search](https://www.amazon.com/s?k=5mm+diameter+humidifier+cotton+wick+sticks)

## Amazon hardware and print supplies

The Amazon links below search the specified size or material. Check the selected size in the listing. All screw lengths are in millimeters. Pick drivers to match the head recesses you buy.

| Qty | Buy | Used for | Amazon |
| ---: | --- | --- | --- |
| 2 | M1.6 × 5 pan-head machine screw | Piezo backplate | [M1.6 × 5](https://www.amazon.com/s?k=M1.6+x+5mm+pan+head+machine+screws) |
| 7 | M2 × 6 pan-head machine screw | 3 deck, 2 tube, 2 battery bridge | [M2 × 6](https://www.amazon.com/s?k=M2+x+6mm+pan+head+machine+screws) |
| 2 | M2.5 × 5 pan-head machine screw | PCB to bridge | [M2.5 × 5](https://www.amazon.com/s?k=M2.5+x+5mm+pan+head+machine+screws) |
| 4 | M2.5 × 8 **90° flat-head** machine screw, nominal Ø5 mm head | Underside of foot. The 8 mm includes the head. | [M2.5 × 8 DIN 965](https://www.amazon.com/s?k=M2.5+x+8mm+DIN+965+90+degree+flat+head+machine+screws) |
| 2 | M2 × 0.4 fully threaded rod, 200 mm stock | Cut each rod to **163 mm** and deburr both ends | [M2 × 200 rod](https://www.amazon.com/s?k=uxcell+M2-0.4+200mm+fully+threaded+rod+stainless+steel) |
| 4 | M2 × 0.4 plain hex nut, **4 mm across flats × 1.6 mm thick** | Two nuts in the crown, two in the tube base | [M2 plain nuts](https://www.amazon.com/s?k=M2+0.4+hex+nut+4mm+across+flats+1.6mm+DIN+934) |
| 1 orange + 1 white supply | 1.75 mm filament, both colors in the same polymer | Opaque orange for both builds. Standard takes white. Illuminated needs light-transmitting milky white. | [PLA Basic orange and white](https://www.amazon.com/s?k=Bambu+Lab+PLA+Basic+orange+white+1.75mm) · [PETG HF orange and white](https://www.amazon.com/s?k=Bambu+Lab+PETG+HF+orange+white+1.75mm) |
| 1 small tube | Electronics-grade neutral-cure RTV, e.g. DOWSIL 3145 | Seal the wire gland and illuminated ferrule. Allow the manufacturer's full cure before the leak test. | [DOWSIL 3145](https://www.amazon.com/s?k=DOWSIL+3145+RTV+electronics+sealant) · [Dow specification](https://www.dow.com/en-us/pdp.dowsil-3145-rtv-mil-a-46146-adhesive--sealant.01059548z.html) |
| 1 short length | Thin nylon monofilament | Tie a lift loop through the water-cup eyelets | [Nylon line](https://www.amazon.com/s?k=clear+nylon+monofilament+0.3mm) |
| Optional, 1 | Orange paint marker | Add diagonal stripes to the white barricade rail | [Orange marker](https://www.amazon.com/s?k=orange+paint+marker+plastic+fine+point) |

Bambu Studio estimates **85–89 g orange and 27–29 g white** per complete five-plate build including its fit test. Allow extra for calibration and reprints. For the illuminated build, hold the powered filament behind a sample of your chosen white before printing four rings. If you buy a translucent filament sold with a different preset, select its matching preset in slot 2 and re-slice the white plates. [Translucent white PLA search](https://www.amazon.com/s?k=translucent+milky+white+PLA+1.75mm) · [Translucent white PETG search](https://www.amazon.com/s?k=translucent+milky+white+PETG+1.75mm)

## Power and wiring

| Build | Qty | Buy | Where |
| --- | ---: | --- | --- |
| Standard, if battery powered | 1 | Protected 3.7 V **500 mAh Adafruit #1578**, 36 × 29 × 4.75 mm, 2-pin JST-PH. Standard CAD envelope is 40 × 30 × 5 mm. | [Adafruit #1578](https://www.adafruit.com/product/1578) |
| Illuminated, if battery powered | 1 | Protected **EEMB LP603449**, 3.7 V, 1100 mAh, with 2-pin PH 2.0 mm plug. The illuminated tray was designed around a wrapped envelope of 51 × 34.5 × 6.3 mm. | [Amazon search for a single pack](https://www.amazon.com/s?k=EEMB+LP603449+1100mAh+JST+2.0+1+pack) · [EEMB dimensions](https://eemb.store/products/lp603449) |
| Either | 1, if needed | USB-C data/power cable and a 5 V USB supply. The linked cable uses a USB-A supply. | [Adafruit cable #4474](https://www.adafruit.com/product/4474) |
| Either | 1 m plus a few sleeves | Flexible, insulated stranded wire for the moving piezo lead and the illuminated pigtail. Separate conductors at the gland, identify both ends and insulate the solder joints with heat shrink. | [Adafruit 28 AWG wire #3891](https://www.adafruit.com/product/3891) · [Heat shrink #344](https://www.adafruit.com/product/344) |

With the cell disconnected, check the wrapped dimensions and lead exit, then verify polarity with a meter. Board J2 pin 1 is positive and pin 2 is negative. The pouch should sit flat without clamping pressure or contact with screw tips. Leave at least 45 mm of head travel in the piezo harness. Keep splices below the sealed deck gland.

## Illuminated build only

| Qty | Buy | Where |
| ---: | --- | --- |
| 1 | **Adafruit #6154**, single-ended 300 mm warm-white 3 V nOOd. Both contacts are at the same end to fit the wand routing. | [Adafruit #6154](https://www.adafruit.com/product/6154) |
| 1 | **AO3400A** logic-level N-channel MOSFET, SOT-23, for the PWM switch | [AO3400A on Amazon](https://www.amazon.com/s?k=AO3400A+N+channel+MOSFET+SOT-23) · [Alpha & Omega datasheet](https://www.aosmd.com/res/datasheets/AO3400A.pdf) |
| 1 each | **68 Ω, 100 Ω and 100 kΩ**, ¼ W resistors, for the LED series resistor, gate resistor and gate pulldown | [Amazon resistor assortment](https://www.amazon.com/s?k=1%2F4+watt+metal+film+resistor+assortment+68+ohm+100+ohm+100k) |

These are parts for a soldered lighting circuit. Insulate the small assembly in the dry base and check clearance with the tray and pouch before sealing. The illuminated build notes give the J8 connections and initial light test. [Lighting and wiring](https://github.com/Dav1dyang/Programmable-Mist-Maker/blob/enclosure/nyc-steam-funnel/variants/battery-kit/enclosure/nyc-steam-funnel/Illuminated/README.md#light-and-refill)

## Tools to have on hand

Use a precision driver with at least 35 mm of exposed shaft. The shaft near the tip must be **≤3 mm for the backplate** and **≤4 mm for the PCB**. For the two lower rod nuts use a **4 mm across-flats nut driver with nose OD ≤7 mm**. Check the actual tip and nose dimensions. Tweezers hold the crown nuts. A fine saw and file trim the rods. Wiring work uses a soldering iron, solder, cutters and a multimeter. [Precision drivers](https://www.amazon.com/s?k=precision+phillips+screwdriver+long+thin+shaft) · [4 mm nut driver](https://www.amazon.com/s?k=4mm+thin+wall+metric+nut+driver+precision)
