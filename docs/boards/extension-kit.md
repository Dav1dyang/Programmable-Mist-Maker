# Extension Kit — V0.1

The simplest way to drive mist from a
[Seeed XIAO ESP32-C6](https://www.seeedstudio.com/Seeed-Studio-XIAO-ESP32C6-Pre-Soldered-p-6328.html):
an expansion PCB that mounts directly on the XIAO. USB-C powered, no battery, no boost
converter — just the piezo drive stage and an INA180 current-sense amp so your code can
*feel* the disc working.

**Great for:** desks, breadboard experiments, classrooms, and anyone's first mist build.

!!! tip "Buy it assembled"
    [Extension Kit at shop.byproductlab.com](https://shop.byproductlab.com/kits/extension-kit) —
    every board arrives assembled and tested.

![The Extension Kit board held on a stand, showing the tapped inductor and the PH-2.0 piezo connector](../assets/photos/extension-kit-board-studio.jpg)

*The whole board: a gate driver, a MOSFET, a current-sense amp, and that tapped
inductor. No boost converter, no charger — the XIAO's USB-C 5 V goes straight to work.*

## The board

<div class="photo-grid" markdown>

![Extension Kit V0.1, top side: tapped inductor bottom-left, PH-2.0 piezo connector on the right, header rows top and bottom](../assets/photos/extension-kit-v01-top.jpg)

![Extension Kit V0.1, bottom side: net labels, the V0.1 revision mark, and the OSHWA US002742 logo](../assets/photos/extension-kit-v01-bottom.jpg)

</div>

<!-- PHOTO: Extension Kit V0.1 with a XIAO ESP32-C6 mounted, straight-on — assets/photos/extension-kit-v01-xiao.jpg -->

*Both sides of V0.1. The bottom silkscreen names the three pins you need — `D0 PWM`,
`D2 CS`, and the `QWIIC` I2C breakout — beside the OSHWA `US002742` stamp.*

## Interactive schematic

Explore the actual KiCad schematic right here — scroll to zoom, drag to pan:

<script type="module" src="../../assets/vendor/kicanvas.js"></script>
<kicanvas-embed src="../../assets/hardware/MistMaker-Seeed-Extension-V0.1.kicad_sch" controls="basic"></kicanvas-embed>

[KiCad project & production files on GitHub →](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/xiao-extension-kit/hardware)

## How it works

```
XIAO USB-C 5V ──┬─► UCC27511 gate driver ─► DMT10H009 MOSFET ─► 3-leg inductor ─► piezo disc
                │         ▲ D0: 108.7 kHz PWM                     (LC resonance boosts
                └─► 30 mΩ shunt ─► INA180A3 ─► D2 (analog)          5 V to ~80 Vpp)
```

- The ESP32 outputs a **108.7 kHz PWM** (the disc's resonant frequency) at 33% duty by
  default — the thermal sweet spot, not a hard ceiling
  ([why](../how-it-works.md#the-resonant-drive-5-v-in-80-vpp-out)).
- The MOSFET switches the tapped-inductor + piezo loop; LC resonance boosts the 5 V
  rail to the ~80 Vpp the disc needs (measured on the V1.4 circuit; same topology here).
- The **INA180A3** (100 V/V) reads the voltage across a 30 mΩ shunt — 3.0 V per amp
  into D2. A dry disc draws visibly less than a wet one, which is how disc-presence
  and water-level detection work.

## Pin map

| XIAO pin | Net | Function |
|---|---|---|
| D0 | `MIST_PWM_3V3` | 108.7 kHz PWM to gate driver |
| D2 | `CS` | INA180A3 current-sense output (3.0 V/A) |
| D4 / D5 | SDA / SCL | I2C breakout — free for your sensors |

## Key components

[Full BOM on GitHub](https://github.com/Dav1dyang/Programmable-Mist-Maker/blob/main/variants/xiao-extension-kit/hardware/production/bom.csv)

| Part | Role |
|---|---|
| UCC27511A gate driver | Clean, fast MOSFET gate edges at 108.7 kHz |
| DMT10H009LCG MOSFET | Switches the resonant loop |
| 3-legged tapped inductor (CD75) | LC voltage boost to ~80 Vpp |
| INA180A3 + 30 mΩ shunt | Analog current sense (3.0 V/A) |
| PH-2.0 connector | Piezo disc |

## Build your own

![The Extension Kit maker pack laid out: three cotton sticks, a XIAO ESP32-C6, four header strips, the Extension Kit board, and two atomizing discs on JST leads](../assets/photos/extension-kit-maker-pack.jpg)

*Everything the maker pack puts in the box — two discs, because discs are consumables.
Bring a container.*

1. Order PCBs with the JLCPCB production files in
   [`hardware/`](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/xiao-extension-kit/hardware)
   (SMT assembly recommended — everything except the connectors can be machine-placed).
2. Solder the PH-2.0 piezo connector and XIAO headers.
3. Mount a XIAO ESP32-C6.
4. Flash
   [`ExtensionKit_BringUp`](https://github.com/Dav1dyang/Programmable-Mist-Maker/tree/main/variants/xiao-extension-kit/firmware/ExtensionKit_BringUp)
   and walk its serial checklist (`h` for help).
5. Install the [MistMaker library](../library.md) (v2.2+) and try the examples:
   `Blink` → `Breath` → `WaterDetect` → `PhoneDemo`.

In library examples select the board with:

```cpp
MistMaker mist(MistMakerExtensionV01());
```

## USB power

On one M4 MacBook Air connected directly by USB-C, `Blink` lost serial when mist
started. Even `setLevel(64)` produced a small plume on one run and lost serial on
another. The same kit ran `Blink` and made mist on an external 5 V supply.
For standalone use at the default setting, try a regulated **5 V USB charger rated
for 1 A or more**. A 1.5 A charger gives extra headroom.

For Serial Monitor on a Mac or Windows laptop, use a data cable and try a
self-powered USB hub if the port drops. The XIAO uses USB 2.0 data with either
USB-A or USB-C on the laptop. Available current depends on the port and device,
and a worn cable can cause a voltage drop under load.
[USB-IF power modes, slide 17](https://www.usb.org/sites/default/files/D1T1-2%20-%20USB%20Type-C%20System%20Overview.pdf)

## Notes

- Safety, cleaning, and known-issues notes live in [How It Works](../how-it-works.md).
