CFLAGS = -mmcu=attiny1616 -std=gnu11 -Os -Wall -Wextra -Werror

provision.hex: provision.c address.h
	avr-gcc $(CFLAGS) provision.c -o provision.elf
	avr-size provision.elf
	avr-objcopy -O ihex -j .text -j .data provision.elf $@

.PHONY: test
test:
	cc -std=c11 -Wall -Wextra -Werror test_address.c -o test_address
	./test_address
