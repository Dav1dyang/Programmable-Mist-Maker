# NYC steam funnel

A 224 mm tabletop enclosure for the Programmable Mist Maker Battery Kit V0.4.1 by David Yang and shuang cai, ByProduct Lab. The standard build holds more water. The illuminated build uses a warm-white filament inside the tube to light four white bands. Both use the kit piezo, a removable cup and a lift-out wick.

| Choose a build | Working water volume in CAD | Soaked wick length | Cell envelope in CAD |
| --- | ---: | ---: | ---: |
| [Standard · Fusion v10](Standard/) | 8.64 mL | 43.9 mm | 40 × 30 × 5 mm |
| [Illuminated · Fusion v8](Illuminated/) | 4.45 mL | 29.4 mm | 51 × 34.5 × 6.3 mm |

## Print the orange and white bands

| Tube construction | How to get the colors |
| --- | --- |
| Separate colored parts, either build | Print the [orange and white plates](Stacked/) one at a time. The white plate contains four rings. The orange plate contains a base, three rings and a crown. Two M2 threaded rods hold the nine pieces together. A single-spool X1C can print the entire build. |
| One-piece standard | Print the tube in orange and apply white reflective tape to the four recessed bands. For filament stripes, use the layer-change heights in the [standard build notes](Standard/#x1-carbon-print-projects). |
| One-piece illuminated | Print the tube in translucent milky white and wrap the orange spans with opaque orange vinyl. Leave the four light bands, drain and cap-release openings clear. See the [illuminated build notes](Illuminated/#print). |

For the separate pieces, use two colors of the same polymer. Choose opaque orange and either opaque white for the standard build or translucent milky white for the illuminated build. Use the PLA Basic or PETG HF project that matches your spools and check the loaded filament in Bambu Studio. A 3MF preview color does not change the physical spool.

## Build order

1. Choose standard or illuminated and print the corresponding [rounded-seat Fit project](Rounded-seat/) in your intended material. Check both release tabs, the real piezo carrier and the soaked wick with the included gauge.
2. Print **Body**. For the one-piece build, use the matching **Stack** project in [Rounded-seat](Rounded-seat/). For separate colored bands, use the two [Stacked plates](Stacked/) and follow their assembly order. The illuminated build also uses **White_parts** for the wand and optional white barricade.
3. Follow the [illustrated assembly guide](NYC_Funnel_Assembly_Guide.pdf) for fasteners, wire routing, cup and wick. Leak-test the cup and sealed wire passages with the electronics removed before the first mist test.

The rounded seat is included in both tube choices above. The native standard v10 and illuminated v8 Fusion archives are the earlier complete assemblies. The [replacement tube STEP](Rounded-seat/CAD/Rounded_tube.step) and the [nine-piece assembly STEP](Stacked/CAD/Stacked_assembly.step) carry the revised shelf.

## Design files and checks

Each build contains Fusion, STEP, full-size USDZ, individual STLs and X1C print projects. The [PCB reference models](Battery_Kit_V0.4.1/) include the populated board and a fitted XIAO assembly. The illuminated build also includes an [editable Blender scene and on/off renders](Illuminated/Blender/), [barricade CAD](Illuminated/CAD/) and a [lighting-only sketch](Illuminated/Firmware/NoodsLight/).

The [slice results](X1C_slice_results.csv) cover 28 Bambu Studio plate and material combinations on the X1 Carbon with a 0.4 mm nozzle and 0.16 mm layers. All passed the plate warning check. Times and deposited support masses are slicer estimates. Fit, leak tightness, mist output, light diffusion and snap life still require a physical build.

![Comparison of the 28 mm and 34 mm orange tops](Top_Proportion_Comparison.png)
