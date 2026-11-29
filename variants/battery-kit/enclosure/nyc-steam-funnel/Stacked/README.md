# Print the tube in two colors

This nine-piece tube fits the standard and illuminated enclosures. Print each color as its own job, then join the pieces with two threaded rods. The short shoulder on each end of a white ring centers it in the adjacent orange part. The rod hardware clamps the joints. The removable water cup holds the water.

| Load this spool | PLA Basic | PETG HF | Parts on the plate |
| --- | --- | --- | --- |
| Orange | [Orange plate](X1C/X1C_PLA_Orange.3mf) | [Orange plate](X1C/X1C_PETG_Orange.3mf) | Base × 1, plain ring × 3, crown × 1 |
| White | [White plate](X1C/X1C_PLA_White.3mf) | [White plate](X1C/X1C_PETG_White.3mf) | Piloted ring × 4 |

Use the same material family for both jobs. Choose translucent milky white for the illuminated build. Print the [rounded-seat Fit project](../Rounded-seat/) for your build first, then print the **Body** project and, for the illuminated build, **White_parts**. The head from **Body** completes the orange top.

## Print support and first fit

Print the supplied plates upright. The four white rings generated zero support in both X1C profiles. The orange plate generated about 0.37 g total in either material. The [rounded one-piece tube](../Rounded-seat/) also sliced with zero support. Choose the stacked version for separate spool jobs and replaceable bands. [Slice results](../X1C_slice_results.csv)

The cup sits on three ledge pads. Each exposed end has a 1.2 mm radius. The two rods clamp the colored stack during handling and cap removal. Before committing to the full set, print the short rounded neck, fit your actual head and cup, and cycle the release 30 times. Check for chipping around the pads, cracks near the release windows and any change in retention. The CAD clearance and slicer results are digital checks. [Seat detail](Reservoir_seat.png)

## Hardware

- Two M2 fully threaded rods, **163 mm** long, trimmed square and deburred.
- Four standard M2 hex nuts, **4 mm across flats × 1.6 mm thick**. Thicker locknuts have a different fit.
- Tweezers for loading the upper nuts and a driver that can reach the bottom nuts in the **5.68 mm diameter** recesses. Check driver access before fitting the deck.

## Assembly

1. Clean the lead-ins, nut slots and rod holes. Dry-fit one white ring into an orange ring. The pilot has 0.25 mm nominal radial clearance at its straight section.
2. Slide one M2 nut outward from the bore into each of the two side-entry pockets in the orange crown. Thread a rod into each nut so it engages the full nut thickness. Check that both rods run parallel.
3. Work downward from the **crown**. Add **white, orange, white, orange, white, orange, white**, then the orange **base**. Seat every shoulder flush. Align the base’s offset rod holes with the rods and keep the drain opening clear.
4. Install the remaining two nuts in the underside of the base. Snug them evenly until the joints close. Check that both rod ends sit inside their recesses and the base lies flat on the deck.
5. Dry-fit the cup, head and wires before mounting the tube. The modeled cup clearance is 2.20 mm to a rod and 0.92 mm to a nut. The illuminated red disc lead passes within **0.34 mm** of a rod in CAD. Route its insulation clear and lift the head through its 45 mm refill travel while watching the lead. Recheck on the actual print.
6. Attach the assembled tube to the deck with the two M2 × 6 screws listed in the [main guide](../NYC_Funnel_Assembly_Guide.pdf). For the illuminated variant, fit the wand and filament to the deck before attaching the tube.

The [assembled STEP](CAD/Stacked_assembly.step) includes the rods and nuts in position. The [individual solids](CAD/) and [loose print meshes](Print_STLs/) are available for editing and printing. The four visible white sections measure 20 mm high. The 29 mm orange crown plus 5 mm of the fitted head gives the 34 mm orange top.
