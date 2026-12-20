# Licensing

Programmable Mist Maker is open source hardware. Three licenses apply, one for each
kind of file. The full texts are in [`LICENSES/`](LICENSES/).

| What | Where | License |
|---|---|---|
| **Hardware design files**: KiCad projects, schematic and board PDFs, BOMs, production files, enclosure CAD, Fritzing parts | `variants/*/hardware/`, `variants/*/enclosure/`, `fritzing/` | [CERN-OHL-W v2](LICENSES/CERN-OHL-W-2.0.txt) (`CERN-OHL-W-2.0`) |
| **Firmware and code**: bring-up sketches, test tools, ESPHome configs | `variants/*/firmware/`, `firmware-examples/`, `legacy/v1-4/example-code/` | [MIT](LICENSES/MIT.txt) (`MIT`) |
| **Documentation**: the docs site, READMEs, photos, diagrams | `docs/`, `assets/`, every `README.md` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) (`CC-BY-SA-4.0`) |
| **Legacy V1.4 hardware**, as certified under OSHWA US002742 | `legacy/v1-4/hardware/`, `legacy/v1-4/EnclosureDesignMaterials/` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) (`CC-BY-SA-4.0`) |

In plain words: build it, hack it, teach with it, and sell your own. Keep our notices
with the files, and if you share or sell a modified version of a board, publish your
changes to that board under the same license. A larger product that only contains
the board does not have to be open.

## Hardware notice

Copyright David Yang and shuang cai 2025-2026.

This source describes Open Hardware and is licensed under the CERN-OHL-W v2.

You may redistribute and modify this source and make products using it under the
terms of the CERN-OHL-W v2 (https://ohwr.org/cern_ohl_w_v2.txt).

This source is distributed WITHOUT ANY EXPRESS OR IMPLIED WARRANTY, INCLUDING OF
MERCHANTABILITY, SATISFACTORY QUALITY AND FITNESS FOR A PARTICULAR PURPOSE. Please
see the CERN-OHL-W v2 for applicable conditions.

Source location: https://github.com/Dav1dyang/Programmable-Mist-Maker

As per CERN-OHL-W v2 section 4, should You produce hardware based on this source,
You must where practicable maintain the Source Location visible on the external case
of the mist maker or other products you make using this source.

If you modify the hardware design files, add a note to the files you changed that
says you changed them and when, as section 3.3 of the license asks.

## Firmware and code

Copyright (c) 2025-2026 David Yang and shuang cai. Released under the
[MIT License](LICENSES/MIT.txt).

The [MistMaker Arduino library](https://github.com/owochel/MistMaker) lives in its own
repository and carries its own license.

## Documentation

Copyright David Yang and shuang cai 2025-2026. Released under
[Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/).
Credit "Programmable Mist Maker by shuang cai and David Yang, ByProduct Lab" with a
link to https://docs.byproductlab.com/.

## Names and logos

"ByProduct Lab", "Power Plane", "Programmable Mist Maker" and the duck logo on our
boards identify our studio and the boards we make and test. They are not licensed under
any of the licenses above. If you make or sell your own version, give it your own name
and remove our logos from the board, unless we have agreed otherwise in writing. You
are always welcome to say that your design is based on the Programmable Mist Maker.

The OSHWA certification mark and its UID apply only to the hardware versions that
OSHWA has certified. A modified design is not certified until its maker certifies it.

## Third-party material

Some files come from other projects and keep their own licenses, for example
KiCanvas in `docs/assets/vendor/` and vendor-supplied KiCad
symbols and footprints. The licenses above cover only the material we created.

## Earlier releases

Revisions of this repository published before this file was added carried a single MIT
license file, and the Legacy V1.4 board was certified with OSHWA under CC BY-SA 4.0.
Copies obtained under those terms remain under those terms.

## Questions

Email [contact@byproductlab.com](mailto:contact@byproductlab.com), including for
arrangements that these licenses do not cover.
