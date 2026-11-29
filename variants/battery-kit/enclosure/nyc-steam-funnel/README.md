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

1. Select a build above. Open its material-specific **Fit** project in Bambu Studio and print it first. Test the head and carrier with your disc, then use that build’s gauge to set the soaked wick.
2. Print **Body** in orange. For a one-piece tube, print **Stack**. For separate colored parts, follow the [stacked tube assembly](Stacked/#assembly) and use those two plates in place of **Stack**. The illuminated build also uses **White_parts**, which includes the light wand and the optional barricade.
3. Follow the [illustrated assembly guide](NYC_Funnel_Assembly_Guide.pdf) for the fasteners, wire routing, cup, wick and first mist test. Check the cup and sealed wire passages for leaks with the electronics removed.
4. For a one-piece tube with the revised cup ledge, use the [rounded-seat CAD and replacement Fit and Stack projects](Rounded-seat/). The two native Fusion assemblies above document the original seat.

## Design files and checks

Each build contains Fusion, STEP, full-size USDZ, individual STLs and X1C print projects. The [PCB reference models](Battery_Kit_V0.4.1/) include the populated board and a fitted XIAO assembly. The illuminated build also includes an [editable Blender scene and on/off renders](Illuminated/Blender/), [barricade CAD](Illuminated/CAD/) and a [lighting-only sketch](Illuminated/Firmware/NoodsLight/).

The [slice results](X1C_slice_results.csv) cover 28 Bambu Studio plate and material combinations on the X1 Carbon with a 0.4 mm nozzle and 0.16 mm layers. All passed the plate warning check. Times and deposited support masses are slicer estimates. Fit, leak tightness, mist output, light diffusion and snap life still require a physical build.

![Comparison of the 28 mm and 34 mm orange tops](Top_Proportion_Comparison.png)
