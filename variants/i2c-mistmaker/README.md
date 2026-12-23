# I²C MistMaker · Single-piezo node

Rev G is a 48 × 38 mm board for one piezo mist disc. Each node takes its own 5 V supply through USB-C or the pluggable power bus. The two Qwiic sockets carry I²C between nodes.

**Prototype status** — The included firmware sets the EEPROM address and keeps the driver off. Mist control firmware and bench validation of the 5 A passthrough are still pending.

## Getting started

1. Review the [schematic PDF](I2CMistmaker.pdf) or download [PCB-review.html](PCB-review.html) and open it locally to inspect both faces.
2. Open the [KiCad 10 project](hardware/kicad/I2CMistmaker.kicad_pro). Keep the symbol and footprint libraries alongside it. The [schematic](hardware/kicad/I2CMistmaker.kicad_sch) and [PCB](hardware/kicad/I2CMistmaker.kicad_pcb) are editable.
3. Follow the [address provisioning instructions](#i²c-address-provisioning) before connecting multiple nodes to one bus.

The duck on the back is an isolated exposed copper pad (TP1) adapted from the Battery Kit. It has no paste opening and needs no assembly. See the [license](LICENSE-ByProductLab.txt).

## PCB layout

Open [I2CMistmaker.kicad_pcb](hardware/kicad/I2CMistmaker.kicad_pcb) for editing. The [interactive board review](PCB-review.html) shows each face from outside the board, with switchable copper, silkscreen and reference labels. The PDF shows the schematic. Refresh the review after any board changes.

The 48 × 38 mm, 1.6 mm two-layer layout uses 2 mm corner radii. It follows the [Extension Kit](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/xiao-extension-kit/hardware/kicad) and [Battery Kit](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/battery-kit/hardware/kicad) conventions with 45° routing and native KiCad arc fillets inspired by [OSH Park’s round tracks article](https://blog.oshpark.com/2019/12/31/kicad-round-tracks/), 0.30 mm signals where possible, 0.80 mm driver paths, stitched ground pours, and dedicated drain copper. Local fanout reaches 0.20 mm trace width. The design uses 0.15 mm minimum clearance, 0.60 mm vias with 0.30 mm drills, and tenting on both sides.

Viewed from the component side, the top edge carries J6 (5 V input), J7 (5 V passthrough) and J3 (USB-C) from left to right. EXT_5V runs between the header pins on both copper layers with a nominal 4.95 mm main span and narrower approaches at the pins. The return uses the ground planes and through-hole contacts. R7 senses the local driver only. The 5 A target is for the external bus, never the USB port or the local mux. Start the fabrication review with 35 µm finished copper per side and confirm stackup and spacing capability with the fabricator. Recheck the 0.15 mm clearance if changing copper weight.

H1–H4 use the [Battery Kit V0.4 mounting footprint](https://github.com/Dav1dyang/Programmable-Mist-Maker/blob/main/variants/battery-kit/hardware/kicad/MistMaker-Battery-Kit-V0-4.kicad_pcb) with 2.7 mm plated holes and 3.5 mm pads connected to local GND. This board uses four M2.5 holes, one at each corner, on a 43 × 33 mm center-to-center pattern. The 2.5 mm inset leaves 0.75 mm of nominal copper-to-edge clearance along the straight edges. Measured from the upper left of the outline, the centers are at x = 2.5 and 45.5 mm, y = 2.5 and 35.5 mm. The tightest fit is H3 near U1. Allow for the 2.34 mm screw-head radius shown in the footprint and check the actual head and standoff on a prototype. Conductive mounting hardware can bond the chassis to circuit ground. The holes are excluded from the BOM and placement files.

J4 (piezo) faces the bottom edge. With USB-C at the top and components facing you, J1 opens to the left and J2 opens to the right. Both Qwiic sockets are centered halfway up their respective edges, 19 mm from the top and bottom. For a straight chain, connect the host to J1 and run J2 to J1 on the next board. Both ports are electrically interchangeable. All components mount on the front. Use a front stencil only. J6 and J7 still require through-hole soldering. The rear has no paste apertures or placements. Leave J5 bare for the programming fixture and JP4 and JP5 open unless the host bus needs pull-ups. Check bottom-side clearance, USB shell, simultaneous fit of both pluggable headers and the Qwiic cable, cable strain relief and all alignment holes with real connectors. Some custom footprints lack 3D models.

KiCad 10.0.6 reported zero DRC violations, unconnected items and schematic parity issues after refilling zones. This is an electrical and geometry check only. Before release, test a current-limited chain with a downstream electronic load, raising the load to 5 A while operating the local node. Account for the combined current at J6. Log voltage at both headers and the last board, and record stabilized temperatures at contacts, solder joints and copper necks. Confirm the switch-node spacing, transients and EMI on a prototype.

## Connections

| Port | Pins | Use |
|---|---|---|
| J1, J2 | 1 GND, 2 Q_3V3, 3 SDA, 4 SCL | Parallel Qwiic ports for the existing 3.3 V host and next board |
| J3 | USB-C power only | Local 5 V supply for one node |
| J4 | 1 L1 leg 3, 2 switched leg 2 | One matching PH 2.0 mist disc |
| J5 | See fixture map below | Programming and electrical test |
| J6 | 1 EXT_5V, 2 GND | Regulated 5 V input, pluggable |
| J7 | 1 EXT_5V, 2 GND | Pluggable passthrough to J6 on the next board |

## Power selection

For a chain, connect **one regulated, current-limited 5 V supply** to the first J6. Wire J7 to the next J6, pin 1 to pin 1 and pin 2 to pin 2. J6 and J7 are directly connected ahead of the mux and remain live together. Never attach independent supplies to these two pairs. USB-C powers its own board only. Ground is common to all inputs and Qwiic.

The [TPS2116DRLR](https://www.ti.com/lit/ds/symlink/tps2116.pdf) at U6 selects external power on VIN1 ahead of USB on VIN2 and provides reverse-current blocking. R19 and R20 set a nominal 4.24 V switching threshold. Threshold tolerance and load transients matter. This threshold does not guarantee adequate voltage for the gate driver. The shared bus has no fuse, reverse-polarity protection or onboard current limit. Protect it upstream.

### Power connector procurement and wiring

| Assembly | Phoenix Contact part | Quantity |
|---|---|---|
| J6 and J7, right-angle through-hole headers | [1803277, MC 1,5/ 2-G-3,81](https://www.phoenixcontact.com/en-us/products/pcb-header-mc-15-2-g-381-1803277) | 2 per PCB |
| Removable two-pole screw-terminal plugs | [1803578, MC 1,5/ 2-ST-3,81](https://www.phoenixcontact.com/en-us/products/pcb-plug-mc-15-2-st-381-1803578) | 2 per inter-board cable, 1 per supply lead at the board end |

Both parts have 3.81 mm pitch and an 8 A nominal rating. Order plugs separately for the cable assemblies. Wire straight through with power off and check polarity before connecting. Mark pin 1 (+5 V) and pin 2 (GND) on both sides. Reserve edge clearance for plug removal, screw access and strain relief.

**5 A passthrough is a design target.** At 5 A out of J7, J6 and its supply lead carry 5 A plus the local board load. Size both power and return paths, wire, and upstream protection for the total current, including startup. Check connector derating, PCB temperature rise and voltage at the last board under full load before setting a chain rating. The passthrough bypasses U6. No maximum board count has been established for power distribution.

For standalone USB operation use a 5 V USB-C source advertising at least 1.5 A with a USB-C to USB-C cable. This is a provisional source requirement, not measured consumption. No USB data or PD negotiation. The two 5.1 kΩ resistors terminate CC1 and CC2 independently. When using USB, firmware must check the advertised current before and during operation and inhibit drive if insufficient. A legacy USB-A cable may only signal default current.

The selected +5V rail supplies the AP2112K regulator and driver. Qwiic supplies the A side of the TCA9517A buffer and optional bus pull-ups. The grounds are common. Leave JP4 and JP5 open if the bus already has pull-ups. Otherwise close both on one node to enable R9 (SDA) and R10 (SCL), each 4.7 kΩ to Q_3V3. R1 and R2 remain connected to local 3V3 behind the buffer. Start at 100 kHz. Verify rise time and independent power cycling on the full chain.

## Factory fixture

J5 uses the [Tag-Connect TC2050-IDC-NL](https://www.tag-connect.com/product/tc2050-idc-nl-10-pin-no-legs-cable-with-ribbon-connector). Its ten bare contacts and three alignment holes require no assembled header. Use a custom adapter wired by J5 contact number. Verify cable continuity and pin 1 orientation before applying power. The pinout is specific to this board.

| J5 contact | Net | Fixture connection |
|---|---|---|
| 1 | 3V3 | Local regulator sense only. Do not feed power here. |
| 2 | UPDI | 3.3 V programming data, programmer power output disconnected |
| 3 | GND | Common return |
| 4 | Q_SDA | Host-side I²C data |
| 5 | GND | Common return |
| 6 | Q_SCL | Host-side I²C clock |
| 7 | Q_3V3 | Supply 3.3 V to the Qwiic side of U2 with external host disconnected |
| 8 | CS | High-impedance monitor of filtered current-sense output |
| 9 | FIX_5V | Current-limited 5 V programming input via D3 with USB and external bus disconnected |
| 10 | PWM | High-impedance monitor of U1 output to U4 |

Attach the fixture unpowered, with J1, J2, J3, J6 and J7 disconnected. Connect both grounds. Apply 5 V on pin 9, verify pin 1, and program via pin 2. Power pin 7 for bus testing. Provide fixture pull-ups when JP4 and JP5 are open. Log the address response at 100 kHz. Keep pins 8 and 10 as inputs on the fixture.

D3 blocks current from the board toward the fixture. Allow for its forward drop during programming. Do not use the fixture to run the disc. Disconnect pin 9 power for wet-disc tests from J3 or J6.

J5 is on the underside with pin 1 marked. Check cable access and alignment-pin clearance on both faces. Check the [manufacturer drawing](https://www.tag-connect.com/wp-content/uploads/bsk-pdf-manager/TC2050-IDC-NL_Datasheet_8.pdf) before fabrication.

## Reused Extension Kit hardware

The project library contains seven land patterns exported from the [Extension Kit V0.1 board](https://github.com/Dav1dyang/Programmable-Mist-Maker/blob/main/variants/xiao-extension-kit/hardware/kicad/MistMaker-Seeed-Extension-V0.1.kicad_pcb). The original USB-powered XIAO circuit is replaced by the local controller and supply. Qwiic connectors are populated here. External 3D model paths were omitted.

| Board reference | Part or footprint | Extension reference |
|---|---|---|
| J1, J2 | Qwiic right angle | J1 |
| J4 | PH-2PWB right angle, MP1 and MP2 grounded | J3 |
| L1 | XRCD75-250K/801K, C49338546 | L1 |
| Q1 | DMT10H009LCG-7, C461105, nine physical pads grouped as G/S/D | Q3 |
| D2 | PMEG10010ELRX-TP, C7603319 | D1 |
| R12, R13, R14 | 10 Ω, 2.2 Ω and 22 Ω | R2, R3, R20 |
| R15, R7, R8 | Gate pull-down, shunt and filter | R4, R1, R5 |
| U3, U4 | INA180A3 and UCC27511A | U2, U3 |
| C4, C5 | Sense bypass and filter | C1, C2 |

## I²C address provisioning

The build output `firmware/provision.hex` is a standalone ATtiny1616 configuration image. It holds PB2 low and cannot run the mist driver. Flash via UPDI before testing. Use `make -C firmware` with avr-gcc and avr-objcopy to build it from the variant directory and `make -C firmware test` for the host-side address tests. See [source](firmware/provision.c) and [address handling](firmware/address.h).

1. Connect one unconfigured board to the XIAO at 100 kHz. Blank or invalid EEPROM selects the 7-bit address `0x30`. If a previously programmed board has an unknown address, scan `0x30` through `0x37` with that board alone.
2. Choose an unused address in that range. Send a raw I²C write to the active address containing `0xA5`, the desired 7-bit address and its 8-bit complement, then STOP. For example, write `A5 31 CE` to `0x30` to assign `0x31`. An ACK alone does not confirm a valid command.
3. Allow 50 ms for EEPROM programming. Read one byte at the **old** address in a separate transaction. Confirm the returned saved address matches the request. A repeated START in place of STOP does not save the change.
4. Power-cycle the board and verify the same byte at the new address. Assign each board individually before combining them. Reserve 0x30 for the last board if using all eight addresses. Address capacity is independent of power and bus loading limits.

The program reserves EEPROM offsets 0 and 1 for the address and complement. A partial write can cause fallback to 0x30. Recheck addresses after any chip erase or firmware replacement. Preserve these bytes and integrate the same configuration handler into the future mist-control firmware. The standalone image has been compiled and its address logic tested with simulated EEPROM. Verify the physical bus, write timing and cold boot on hardware.

## Pin assignments and planned mist control

| SOIC pin | Port | Function |
|---|---|---|
| 11, 10 | PB0, PB1 | SCL, SDA |
| 9 | PB2 | TCA0 WO2, active-high mist PWM |
| 2 | PA4 | ADC0 AIN4, filtered disc current |
| 19 | PA3 | EXT_OK, high when external power is selected |
| 4, 5 | PA6, PA7 | CC1, CC2 monitors |
| 12–14 | PC0–PC2 | Unused, unconnected |
| 16 | PA0 | UPDI |

Use PA3 as a high-impedance input with the internal pull-up off. R21/R22 derive the status high from EXT_5V (about 2.76 V at 5 V). Low can mean USB, no source or a disabled mux. Require stable external selection or a valid USB current advertisement before accepting an enable command. On a source change, stop PWM and requalify the new supply. Keep drive disabled on fixture power alone. These checks require firmware.

Configure a 10 MHz timer clock, single-slope PWM, PER 91 and CMP2 30 for nominal 108.70 kHz at 32.6% duty. Verify frequency and duty on a scope. Start disabled, require explicit enable and disable on faults or communication timeout. Use a watchdog. R11 pulls the driver input low during reset.

The 30 mΩ shunt and INA180A3 give nominal 3 V/A up to output clipping. Calibrate the ADC and determine wet and dry thresholds experimentally. Current sensing alone does not shut down the driver.

## Prototype validation

- C8 and C9 bypass U6 and C10 is on its output. Check hot-plug inrush, switchover dips, PA3 startup voltage, reverse leakage into each disconnected supply, and cable drop at the last board. Test both input connection orders and the external-only and USB-only cases.
- Verify USB4125 and right-angle connector clearances, L1 winding orientation and the MOSFET package against actual parts before fabrication.
- Review the separate R7 sense traces, bypassing at U4 and coupling from the switching loop into CS and I²C. Verify input inrush, rail droop, protection, switching peaks and thermal margins.
- Use a wet disc and keep the electronics dry. Both disc terminals carry elevated AC voltage. Disconnect power before handling. No independent hardware dry-run cutoff is provided.

See the [ATtiny1616 data sheet](https://ww1.microchip.com/downloads/en/DeviceDoc/ATtiny3216_ATtiny1616-data-sheet-40001997.pdf) and [ByProduct Lab Extension Kit](https://docs.byproductlab.com/boards/extension-kit/). Driver topology and custom symbols adapted from ByProduct Lab Extension Kit V0.1 by David Yang and shuang cai. See LICENSE-ByProductLab.txt for the MIT notice.
