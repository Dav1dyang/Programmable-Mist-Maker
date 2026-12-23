#ifndef MISTMAKER_ADDRESS_H
#define MISTMAKER_ADDRESS_H
#include <stdint.h>

// Offsets 0 and 1 in the ATtiny1616's internal EEPROM.
// The storage backend supplies read_byte() and update_byte().
static uint8_t address_valid(uint8_t a, uint8_t check) {
    return a >= 0x30 && a <= 0x37 && (uint8_t)(a ^ check) == 0xFF;
}

static uint8_t boot_address(void) {
    uint8_t a = read_byte(0);
    return address_valid(a, read_byte(1)) ? a : 0x30;
}

// Only call after STOP on a write, with no mist output active.
static void configure(const uint8_t *frame, uint8_t length) {
    if (length != 3 || frame[0] != 0xA5 || !address_valid(frame[1], frame[2]))
        return;
    update_byte(0, frame[1]);
    update_byte(1, frame[2]);
}
#endif
