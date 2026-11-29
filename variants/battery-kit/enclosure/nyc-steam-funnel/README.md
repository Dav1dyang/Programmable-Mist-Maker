# NYC steam funnel

A 224 mm tabletop enclosure for the Programmable Mist Maker Battery Kit V0.4.1 by David Yang and shuang cai, ByProduct Lab. The standard build holds more water. The illuminated build uses a warm-white filament inside the tube to light four white bands. Both use the kit piezo, a removable cup and a lift-out wick.

| Choose a build | Working water volume in CAD | Soaked wick length | Cell envelope in CAD |
| --- | ---: | ---: | ---: |
| [Standard · Fusion v11](Standard/) | 8.64 mL | 43.9 mm | 40 × 30 × 5 mm |
| [Illuminated · Fusion v9](Illuminated/) | 4.45 mL | 29.4 mm | 51 × 34.5 × 6.3 mm |

**[Download the X1C print kit](Downloads/NYC_Steam_Funnel_X1C_Print_Only.zip?raw=1)** · [Open a five-plate Bambu project](Print/README.md) · [Amazon and Adafruit shopping list](Print/SHOPPING_LIST.md) · [Assembly guide](NYC_Funnel_Assembly_Guide.pdf) · [Fastener and tool access](Mechanical_review.md)

Both native assemblies and their default print projects use the rounded three-pad reservoir seat. The [one-piece tube STEP](Rounded-seat/CAD/Rounded_tube.step) and [nine-piece assembly STEP](Stacked/CAD/Stacked_assembly.step) show both tube choices.

## Print the orange and white bands

| Tube construction | How to get the colors |
| --- | --- |
| Separate colored parts, either build | Open one [five-plate project](Print/README.md) and print its labeled plates in order. The white plate contains four rings. The orange plate contains a base, three rings and a crown. The glue build joins eight seams with non-fogging superglue. A single-spool X1C can print the entire build. |
| One-piece standard | Print the tube in orange and apply white reflective tape to the four recessed bands. For filament stripes, use the layer-change heights in the [standard build notes](Standard/#x1-carbon-print-projects). |
| One-piece illuminated | Print the tube in translucent milky white and wrap the orange spans with opaque orange vinyl. Leave the four light bands, drain and cap-release openings clear. See the [illuminated build notes](Illuminated/#print). |

For the separate pieces, use two colors of the same polymer. Choose opaque orange and either opaque white for the standard build or translucent milky white for the illuminated build. Use the PLA Basic or PETG HF project that matches your spools and check the loaded filament in Bambu Studio. A 3MF preview color does not change the physical spool.

## Build order

1. Open the multi-plate 3MF for your build and material. Print **01 Fit test** first. Test the release tabs and the real piezo carrier in the short neck, then set the soaked wick length with the included gauge.
2. Print **02 Body** and **03 Tube parts** in orange. Switch to white for **04 Rings** and **05 Barricade**. The illuminated project includes the light wand on plate 05. Follow the [glued tube assembly steps](Print/README.md) while the cup, head and wiring are out.
3. Follow the [assembly guide](NYC_Funnel_Assembly_Guide.pdf). Fasten the deck to the empty skirt while the tube is off, then reach up through the open skirt to fasten the tube. Install the electronics tray after checking the cup and seals.

## Design files and checks

Each build contains Fusion, STEP, full-size USDZ, individual STLs and X1C print projects. The [PCB reference models](Battery_Kit_V0.4.1/) include the populated board and a fitted XIAO assembly. The illuminated build also includes an [editable Blender scene and on/off renders](Illuminated/Blender/), [barricade CAD](Illuminated/CAD/) and a [lighting-only sketch](Illuminated/Firmware/NoodsLight/).

Bambu Studio sliced [all five plates in each of the four multi-plate projects](X1C_multi_plate_results.csv) for the X1 Carbon with a 0.4 mm nozzle and 0.16 mm layers. Each plate used its assigned color and returned zero plate warnings. The [single-plate results](X1C_slice_results.csv) also cover the one-piece tube option. Times and deposited support masses are slicer estimates. Fit, leak tightness, mist output, light diffusion and snap life still require a physical build.

![Comparison of the 28 mm and 34 mm orange tops](Top_Proportion_Comparison.png)
