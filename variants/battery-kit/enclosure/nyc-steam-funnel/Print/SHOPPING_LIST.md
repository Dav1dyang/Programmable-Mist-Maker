# Shopping list for two funnels with glued segmented tubes

These quantities cover one Standard and one Illuminated funnel, two barricades and one warm-white light. One bottle of superglue joins all 16 seams across the two nine-piece tubes. Each link opens the chosen product. The quantities in the first column are the number of packs to buy.

## Hardware for both funnels

| Buy | Product | Use across both funnels |
| --- | --- | --- |
| 1 box | [750-piece Phillips pan-head micro screw assortment](https://www.amazon.com/dp/B09D93RW6L) | Use **4 × M1.6×5** for the piezo backplates, **14 × M2×6** for the decks, tubes and bridges, and **4 × M2.5×5** for the PCBs. The box contains 50 of each size. |
| 1 pack | [80 M2.5×8 DIN 7991 countersunk screws](https://www.amazon.com/dp/B0DKY65GFM) | Use **8** under the two feet. The 90° head sits in the recess. The 8 mm length includes the head. Use the matching metric hex key. |
| 1 bottle | [Bob Smith Industries Super-Gold+ medium superglue, 1 oz / 28.4 g](https://www.amazon.com/dp/B0000DD1QM) | Buy one for both builds. Apply a thin film to the hidden flat seating faces. The non-fogging formula suits the translucent rings. [Manufacturer’s application and cure instructions](https://www.bsi-inc.com/hobby/super_gold_plus.html) |
| 1 tube | [ASI 388 clear neutral-cure electronics silicone, 2.8 oz](https://www.amazon.com/dp/B0063U2RT8) | Seal both piezo wire glands, the illuminated wire ferrule and the current light-wand attachments. Follow the manufacturer's full cure time. |
| 1 pack, if needed | [Clear nylon monofilament set](https://www.amazon.com/dp/B0CPSXMCS6) | Use two short pieces from the **0.3 mm** spool for the reservoir lift loops. Existing thin fishing line works. |

Use a precision Phillips driver with a shaft no wider than 3 mm at the backplate and 4 mm at the PCB. Allow at least 35 mm of exposed shaft. Leave the printed rod holes and nut pockets empty. Keep the two M2×6 tube-to-deck screws per funnel, included in the count above. The barricades assemble by hand.

Dry-stack each tube, check the drain and snap-head orientation, and mark the alignment before gluing. Keep the cup, removable head, latch windows and light wand clear of the superglue. The attached tube should still unbolt from the deck for service. Allow the glue to reach full strength before testing the head. The glue-only stack still needs a physical cap-removal test.

## Filament

For one pair in PLA including their fit tests, the slicer estimates **174.9 g orange and 56.0 g white**. Allow extra for calibration or a reprint. One spool of each color covers both builds.

| Buy | Product | Use |
| --- | --- | --- |
| 1 spool | [ELEGOO orange PLA, 1.75 mm, 1 kg](https://www.amazon.com/dp/B0BS6T5LCH) | Plates 01–03 for both builds. |
| 1 spool | [Polymaker Panchroma Translucent PLA, Natural, 1.75 mm, 1 kg](https://www.amazon.com/dp/B0H1MCGTJ8) | Plates 04–05 for both builds. Natural gives the illuminated rings a light-transmitting finish. For an opaque white standard funnel or barricade, use opaque white PLA you already have. |

Open each **PLA** project, choose presets suitable for the linked spools and re-slice. The shipping projects were verified with Bambu PLA Basic. Test one white ring with the actual light before committing to the set.

## Electronics, power and cable

| Buy | Product | Use |
| --- | --- | --- |
| 2 kits, if starting from scratch | [ByProduct Lab Battery Kit V0.4.1, Maker Pack B](https://shop.byproductlab.com/kits/battery-kit) | One board and XIAO per funnel. Each Maker Pack includes two matching piezos and three wicks. Each funnel uses one piezo with its silicone carrier and one Ø5 mm wick. |
| 1 pack | [Adafruit #6154, single-ended warm-white 3 V nOOd, 300 mm](https://www.adafruit.com/product/6154) | One filament supplies all four rings of the illuminated funnel. |
| 1 pack for direct PWM | [Adafruit #2781, 25 through-hole 470 Ω, ¼ W resistors](https://www.adafruit.com/product/2781) | Use **one** resistor for the low-brightness direct-pin trial below. |
| 1 length, if extending the leads | [Adafruit #3891, 1 m of four-conductor 28 AWG silicone ribbon](https://www.adafruit.com/product/3891) | Separate the conductors and mark their polarity. This provides 4 conductor-metres for the two piezo extensions and light pigtail. Allow at least 45 mm of head travel. |
| 1 pack, if needed | [Adafruit #344 heat-shrink assortment](https://www.adafruit.com/product/344) | Insulate soldered splices in the dry base. |
| 1 cell for portable Standard | [Adafruit #1578, protected 3.7 V 500 mAh LiPo](https://www.adafruit.com/product/1578) | 36 × 29 × 4.75 mm, two-pin JST-PH, within the 40 × 30 × 5 mm modeled envelope. |
| 1 cell for portable Illuminated | [EEMB LP603449, 3.7 V 1100 mAh, JST 2.0 mm, one-pack](https://www.amazon.com/dp/B08FD39Y5R) | The illuminated tray was modeled around a wrapped 51 × 34.5 × 6.3 mm envelope. |
| 0–2 cables | [Adafruit #4474, USB-A to USB-C data/power cable](https://www.adafruit.com/product/4474) | Use existing cables or buy one per funnel for simultaneous USB operation on two 5 V USB outputs. USB operation also lets you skip both cells. |

The US Plug & Play kit includes a cell. Check its wrapped size and lead exit against the printed tray before ordering another. Verify battery polarity with a meter before connecting. Board J2 pin 1 is positive and pin 2 is negative. The pouch should sit flat, clear of screw tips.

## Choose the illuminated circuit

**Simplest PWM trial.** Wire D9 (J8 pin 3) → 470 Ω → nOOd anode. Wire its cathode to GND (J8 pin 6). The resistor limits current during every PWM pulse. At 3.3 V, the nominal 470 Ω gives a conservative upper bound of 7 mA before accounting for the LED voltage. Actual current is lower. Check brightness through one printed ring, since a visible bare filament can look much dimmer behind the wall. This wiring is a low-current alternative to the MOSFET circuit in the illustrated guide. [Adafruit nOOd guide](https://learn.adafruit.com/noods-uberguide?view=all)

**Published MOSFET circuit.** If building the rail-powered version, buy [one 25-piece AO3400A SOT-23 pack](https://www.amazon.com/dp/B0DJ1PPF88) and [one ¼ W resistor assortment](https://www.amazon.com/dp/B07P3MFG5D). Use **one AO3400A, one 68 Ω, one 100 Ω and one 100 kΩ**. This resistor kit also includes 470 Ω if you want to try both circuits. Both nOOd contacts are at one end. Provide strain relief on the insulated pigtail. The assembly guide's sketch demonstrates the light only. [Kit wiring and PWM sketch notes](https://github.com/Dav1dyang/Programmable-Mist-Maker/blob/enclosure/nyc-steam-funnel/variants/battery-kit/enclosure/nyc-steam-funnel/Illuminated/README.md#light-and-refill)
