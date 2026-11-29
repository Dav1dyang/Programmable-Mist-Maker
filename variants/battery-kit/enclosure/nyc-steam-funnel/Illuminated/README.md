# Slim illuminated NYC steam funnel
ByProduct Lab · Programmable Mist Maker Battery Kit V0.4.1 by David Yang and shuang cai.

The funnel is 224 mm high with a 32 mm outside stack and a 73.6 mm foot. The separate white barricade has two identical end frames and a single slide-through rail. Its 114.30 × 44.45 × 66.675 mm envelope combines a 6 ft rail assumption and a 42 × 28 in reference A-frame at 1:16. The scale is an estimate from the street photograph and manufacturer proportions. [Barricade reference dimensions](https://assets.northerntool.com/products/400/documents/manuals/40088.pdf).

## Print

For the segmented orange-and-white tube and complete barricade, open the [five-plate Illuminated project](../Print/README.md). The individual projects below include the one-piece tube option.

Open the [illuminated print projects](../Print/Illuminated/) in Bambu Studio at 100%. Select the PLA Basic or PETG HF set for the stock 0.4 mm nozzle and 0.16 mm layers. Each material has four build plates. A standalone [barricade plate](../Print/Barricade/) is also available.

| Plate | What to do |
| --- | --- |
| 02_Body | Print the base, shallow cup, cap, wick guide and cable glands. The skirt prints deck face down and uses light support. The revised cup prints upright and support free. |
| 03_Tube | Print the slim 181 mm stack upright in translucent milky white. An unpigmented or sparsely pigmented spool transmits more light. Apply opaque orange vinyl around the orange spans, leaving the four recessed 20 mm windows white. Their starts are 12, 52, 92 and 132 mm above the printed tube base. Keep the drain and cap release windows open. |
| 04_Light_wand_and_barricade | Print the white center wand, two barricade frames and one rail. Slide the rail through both frames. The rail has nominal side clearance of 0.25 mm. A small dab of glue can set the end positions, 98 mm center to center. Add diagonal orange stripes with a paint marker on the flat faces. |
| Barricade | Prints the three barricade pieces on their own. The same three pieces are on plate 04. |
| 01_Fit | Three piezo heads offer rubber gaps of 2.88, 3.04 and 3.20 mm for your nominal 3 mm carrier. Use the fit ring and gauge first to check your disc and soaked wick. |

PETG HF is the starting choice for repeat snap use. Use the profile that matches the translucent spool you actually buy. The slices are digital checks. Disc damping, snap force, weight balance, brightness, water retention and leak tightness still need a physical build.

## Light and refill
Drape one [Adafruit #6154 single-ended 300 mm warm-white nOOd](https://www.adafruit.com/product/6154) on the dry center wand. Both electrical contacts are together at one end. Put that end near the small lighting hole in the deck. The model gives the filament a 6 mm centerline radius over the top and turns the two bottom ends inward along the deck. Fit the actual filament before gluing. Use small dots of compatible neutral-cure silicone on the wand crossbars and at the saddle. Run only the insulated low-voltage pigtail through the little ferrule. Seal around its wires and allow a full cure. Seat the wand tongue in its blind slot before fitting the tube. Wind the insulated disc-lead service loops out near the inner perimeter, with a roughly 20 mm winding diameter, clear of the filament. Two modeled disc routes are about 312 and 332 mm. Measure the actual lead and allow at least 45 mm refill travel at the head. Keep splices below the sealed gland.

For a dim first test, use J8 pin 5 (XIAO 3V3) through **68 Ω, ¼ W** to the filament anode. Connect its cathode to the drain of an AO3400A, source to J8 pin 6 (GND). Drive its gate from J8 pin 3 (D9) through 100 Ω with a 100 kΩ gate-to-ground pulldown. Only the gate uses GPIO current. The lighting-only sketch starts at 96/255 duty. Measure the actual branch current, rail voltage and temperature with mist enabled before setting brightness. This is a PWM filament. The current and brightness will depend on the individual part. [MOSFET datasheet](https://www.aosmd.com/res/datasheets/AO3400A.pdf) · [Kit documentation](https://docs.byproductlab.com/boards/battery-kit/).

The closed-bottom cup hangs above the visible white bands. Its small central sump dips down to the wick. Working volume after displacement is about **4.45 mL**. The regular funnel uses an 8.64 mL cup. Use a nominal Ø5 mm cotton wick. The supplied gauge sets **29.4 mm soaked length** between its end stops. On the reverse side, bridge the gauge across the annular seat to set the wick tip 1.2 mm proud. This leaves approximately 0.6 mm below the modeled wick. Check actual mesh contact and wet retention without bending the disc.

Keep the kit silicone carrier around the disc. Place the disc lead in its relief, then fasten the backplate evenly with two M1.6 × 5 screws. Add a nylon loop through the cup eyelets for removal. To refill, turn power off, press both snap tabs, lift the head with the wick, and lift the cup by the loop. Fill it separately. Leak-test the cup and both cured wire passages with the electronics removed before powering the assembly. The vented unit is intended to stand upright.

## Proposed snap-in light holder

One single-ended 300 mm nOOd can light all four white rings from the center. In the current print the straight legs run 12 mm apart, leaving about 7.5 mm of air between the nearer LED surface and the inner wall at mid-band. Winding one full loop inside each ring would take roughly 340 mm of light even before connecting the four heights.

For a snap-in version, use three pairs of short C-shaped retainers on the removable wand, centered behind the orange bands at assembly heights of 80, 120 and 160 mm. Press both straight legs in from the open side on the bench. Round the entry lips and give the silicone jacket room once seated. Keep the top saddle smooth and bend the nOOd along its easy axis. Both solder tabs stay at the bottom, with strain relief on the insulated pigtail. [Adafruit bend guidance](https://learn.adafruit.com/noods-uberguide?view=all)

A 16.4 × 4.4 × 3 mm envelope around each proposed pair clears the modeled stack hardware by at least 6.06 mm and the nominal piezo leads by at least 1.04 mm. The existing cup-to-filament clearance is 0.85 mm after allowing for cup settling. The section shows the proposed clip locations. The shipping wand uses the RTV attachment described above. Before adopting clips in the print files, measure the actual silicone jacket, try a single clip in the chosen material and check full refill travel with the wiring installed.

![Section through four rings and proposed snap-in light holder](Light_wand_clip_concept.png)

## Battery and hardware
The revised tray has 52 × 36.5 mm between stops and 8 mm of height under the bridge. The outer foot stays 73.6 mm. The EEMB LP603449 is a 3.7 V 1100 mAh single-cell pack for 4.2 V charging. EEMB lists 50 × 34.5 × 6.3 mm. A listing for the linked four-pack reports 51 mm length, so the CAD uses a **51 × 34.5 × 6.3 mm** envelope. Check the actual protection wrap and route the wires between the end stops. Confirm red/positive matches J2 pin 1 and black/negative matches J2 pin 2 with a meter. The V0.4.1 nominal charge setting is about 196 mA. The print and electrical load have yet to be bench-tested together. [Amazon four-pack](https://www.amazon.com/dp/B08VRYS8FT) · [EEMB pack dimensions](https://eemb.store/products/lp603449) · [EEMB cell specification](https://datasheets.ibselectronics.com/LP603449-EEMB-datasheet-151953061.pdf).

Fasten the deck to the empty skirt with the tube off. With the top accessible, fit the wand and glands, route and seal the wiring, and allow the RTV to cure. Lower the tube over the wand. Reach up through the skirt to secure the tube before installing the electronics tray. The board uses 2 × M2.5 × 5 screws with a driver shaft of 4 mm diameter or smaller. Mount the bridge with 2 × M2 × 6, the stack with 2 × M2 × 6, and the deck with 3 × M2 × 6. Use 4 × M2.5 × 8, 90° flat-head screws from the underside. Check the pouch is clear of screw tips and does not need to be squeezed into place.

## Review the light
Open NYC_Funnel_Lighting_v9.blend in Blender. In the 3D viewport use the Rendered shading mode (Z, then Rendered). Under Scene Properties → Custom Properties, set **Filament strength** to 0 for off or 15 for the saved on view. F12 renders the camera. Both PNGs use the same exposure, camera, material parameters and studio lights. Only the single internal filament emits. The 2700 K appearance and the diffusion shader are assumptions for visual comparison. Real pigment, wall transmission and PWM current need a sample print. Warm White On and Warm White Off are also packed as images in the Blender file. The USDZ is a true-size layout preview for iPhone.


## Reviewed assembly

Use the illustrated [assembly guide](../NYC_Funnel_Assembly_Guide.pdf) for the build order and hardware. Orient the head’s index rib toward the notch in the wire-side shelf. Keep the leads in the open portion of the notch. The reversed head stops about 5 mm proud. The keyed head retains the existing two snaps. The free-standing reservoir lifts out using a nylon loop after the head and wick are withdrawn. Keep power off when refilling.

The orange top measures 34 mm from the upper edge of the last white band to the outlet rim. Each white and intervening orange band measures 20 mm. The four white bands, center filament and battery base retain their earlier positions. The outlet, latch shelf, cup rim and fill line rise by 6 mm. Extra water is stored in the longer cup wall. Use the included gauge to cut the correspondingly longer wetted wick.
