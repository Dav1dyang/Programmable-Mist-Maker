#include <assert.h>
#include <stdint.h>
#include <stdio.h>
static uint8_t memory[2];
static uint8_t read_byte(uint8_t i) { return memory[i]; }
static void update_byte(uint8_t i, uint8_t v) { memory[i] = v; }
#include "address.h"

int main(void) {
    for (int a = 0; a < 256; a++) {
        for (int b = 0; b < 256; b++) {
            memory[0] = a;
            memory[1] = b;
            int valid = a >= 48 && a <= 55 && a + b == 255;
            assert(boot_address() == (valid ? a : 48));
            memory[0] = 0x31;
            memory[1] = 0xCE;
            uint8_t command[] = {0xA5, a, b, 0};
            configure(command, 3);
            assert(boot_address() == (valid ? a : 49));
            if (!valid) assert(memory[0] == 49 && memory[1] == 206);
        }
    }
    uint8_t command[] = {0xA5, 0x37, 0xC8, 0};
    for (int n = 0; n <= 4; n++) if (n != 3) configure(command, n);
    command[0] = 0;
    configure(command, 3);
    assert(boot_address() == 0x31);
    puts("Address validation and simulated EEPROM boot tests passed");
}
