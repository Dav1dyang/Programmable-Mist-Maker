// Standalone ATtiny1616 address provisioning target. Never enables mist.
#include <avr/io.h>
#include <avr/eeprom.h>
#include <stdbool.h>

static uint8_t read_byte(uint8_t index) {
    return eeprom_read_byte((const uint8_t *)(uintptr_t)index);
}
static void update_byte(uint8_t index, uint8_t value) {
    eeprom_update_byte((uint8_t *)(uintptr_t)index, value);
    eeprom_busy_wait();
}
#include "address.h"

int main(void) {
    PORTB.OUTCLR = PIN2_bm;
    PORTB.DIRSET = PIN2_bm;
    uint8_t saved = boot_address();
    uint8_t frame[3], count = 0;
    bool writing = false, sent = false;
    TWI0.SADDR = saved << 1;
    // Poll flags, with global interrupts disabled. PIEN enables STOP detection.
    TWI0.SCTRLA = TWI_ENABLE_bm | TWI_PIEN_bm | TWI_APIEN_bm | TWI_DIEN_bm;
    for (;;) {
        uint8_t status = TWI0.SSTATUS;
        if (status & (TWI_BUSERR_bm | TWI_COLL_bm)) {
            writing = false;
            TWI0.SSTATUS = TWI_BUSERR_bm | TWI_COLL_bm | TWI_APIF_bm | TWI_DIF_bm;
            TWI0.SCTRLB = TWI_SCMD_COMPTRANS_gc;
        } else if (status & TWI_APIF_bm) {
            if (status & TWI_AP_bm) {
                // A repeated START discards a pending write.
                count = 0;
                sent = false;
                writing = !(status & TWI_DIR_bm);
                TWI0.SCTRLB = TWI_SCMD_RESPONSE_gc;
            } else {
                TWI0.SSTATUS = TWI_APIF_bm;
                if (writing) {
                    configure(frame, count);
                    saved = boot_address();
                }
                writing = false;
            }
        } else if (status & TWI_DIF_bm) {
            if (status & TWI_DIR_bm) {
                if (sent && (status & TWI_RXACK_bm)) {
                    TWI0.SCTRLB = TWI_SCMD_COMPTRANS_gc;
                } else {
                    TWI0.SDATA = saved;
                    sent = true;
                    TWI0.SCTRLB = TWI_SCMD_RESPONSE_gc;
                }
            } else {
                uint8_t data = TWI0.SDATA;
                if (writing && count < sizeof frame) {
                    frame[count++] = data;
                    TWI0.SCTRLB = TWI_SCMD_RESPONSE_gc;
                } else {
                    writing = false;
                    TWI0.SCTRLB = TWI_ACKACT_bm | TWI_SCMD_COMPTRANS_gc;
                }
            }
        }
    }
}
