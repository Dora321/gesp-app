/**
 * 写进 MicroPython 虚拟文件系统 /lib 的外设驱动模块：课件里学生是把 ssd1306.py 传到板上的，
 * 仿真里内置等价模块，所以 `import ssd1306`、`from ssd1306 import SSD1306_I2C`、`import dht`、
 * `import neopixel` 都直接能用。它们只是薄薄一层：显存用 MicroPython 自带的 framebuf 画，
 * 最后经 I2C 垫片写给 simOled.js；DHT11 / 灯带通过 _simhw 桥读写 simDevices.js。
 */

export const SSD1306_PY = String.raw`
import framebuf

SET_CONTRAST = 0x81
SET_ENTIRE_ON = 0xA4
SET_NORM_INV = 0xA6
SET_DISP = 0xAE
SET_MEM_ADDR = 0x20
SET_COL_ADDR = 0x21
SET_PAGE_ADDR = 0x22
SET_DISP_START_LINE = 0x40
SET_SEG_REMAP = 0xA0
SET_MUX_RATIO = 0xA8
SET_COM_OUT_DIR = 0xC0
SET_DISP_OFFSET = 0xD3
SET_COM_PIN_CFG = 0xDA
SET_DISP_CLK_DIV = 0xD5
SET_PRECHARGE = 0xD9
SET_VCOM_DESEL = 0xDB
SET_CHARGE_PUMP = 0x8D


class SSD1306(framebuf.FrameBuffer):
    def __init__(self, width, height, external_vcc):
        self.width = width
        self.height = height
        self.external_vcc = external_vcc
        self.pages = self.height // 8
        self.buffer = bytearray(self.pages * self.width)
        super().__init__(self.buffer, self.width, self.height, framebuf.MONO_VLSB)
        self.init_display()

    def init_display(self):
        for cmd in (
            SET_DISP,
            SET_MEM_ADDR, 0x00,
            SET_DISP_START_LINE,
            SET_SEG_REMAP | 0x01,
            SET_MUX_RATIO, self.height - 1,
            SET_COM_OUT_DIR | 0x08,
            SET_DISP_OFFSET, 0x00,
            SET_COM_PIN_CFG, 0x02 if self.width > 2 * self.height else 0x12,
            SET_DISP_CLK_DIV, 0x80,
            SET_PRECHARGE, 0x22 if self.external_vcc else 0xF1,
            SET_VCOM_DESEL, 0x30,
            SET_CONTRAST, 0xFF,
            SET_ENTIRE_ON,
            SET_NORM_INV,
            SET_CHARGE_PUMP, 0x10 if self.external_vcc else 0x14,
            SET_DISP | 0x01,
        ):
            self.write_cmd(cmd)
        self.fill(0)
        self.show()

    def poweroff(self):
        self.write_cmd(SET_DISP)

    def poweron(self):
        self.write_cmd(SET_DISP | 0x01)

    def contrast(self, contrast):
        self.write_cmd(SET_CONTRAST)
        self.write_cmd(contrast)

    def invert(self, invert):
        self.write_cmd(SET_NORM_INV | (invert & 1))

    def show(self):
        self.write_cmd(SET_COL_ADDR)
        self.write_cmd(0)
        self.write_cmd(self.width - 1)
        self.write_cmd(SET_PAGE_ADDR)
        self.write_cmd(0)
        self.write_cmd(self.pages - 1)
        self.write_data(self.buffer)


class SSD1306_I2C(SSD1306):
    def __init__(self, width, height, i2c, addr=0x3C, external_vcc=False):
        self.i2c = i2c
        self.addr = addr
        super().__init__(width, height, external_vcc)

    def write_cmd(self, cmd):
        self.i2c.writeto(self.addr, bytes((0x80, cmd)))

    def write_data(self, buf):
        self.i2c.writeto(self.addr, b"\x40" + buf)
`;

export const DHT_PY = String.raw`
import _simhw
from machine import _c, _pin_id


class DHT11:
    def __init__(self, pin):
        self._pin = _pin_id(pin)
        self._t = 0
        self._h = 0

    def measure(self):
        packed = _c(_simhw.dht_measure(self._pin))
        self._t = packed // 1000
        self._h = packed % 1000

    def temperature(self):
        return self._t

    def humidity(self):
        return self._h
`;

export const NEOPIXEL_PY = String.raw`
import _simhw
from machine import Pin, _c, _pin_id


class NeoPixel:
    def __init__(self, pin, n, bpp=3, timing=0):
        if bpp != 3:
            raise NotImplementedError("仿真器暂不支持 NeoPixel 的 RGBW 灯珠（bpp=4）：这节课的灯带是 RGB 三色")
        self._pin = _pin_id(pin)
        self.n = n
        self.bpp = 3
        Pin(self._pin, Pin.OUT)
        self.buf = bytearray(n * 3)
        _c(_simhw.np_init(self._pin, n))

    def __len__(self):
        return self.n

    def __setitem__(self, index, value):
        offset = index * 3
        if index < 0 or index >= self.n:
            raise IndexError("灯珠编号 " + str(index) + " 超出范围：这条灯带只有 " + str(self.n) + " 颗灯，编号是 0~" + str(self.n - 1))
        self.buf[offset] = value[0]
        self.buf[offset + 1] = value[1]
        self.buf[offset + 2] = value[2]

    def __getitem__(self, index):
        offset = index * 3
        if index < 0 or index >= self.n:
            raise IndexError("灯珠编号 " + str(index) + " 超出范围：这条灯带只有 " + str(self.n) + " 颗灯，编号是 0~" + str(self.n - 1))
        return (self.buf[offset], self.buf[offset + 1], self.buf[offset + 2])

    def fill(self, value):
        for index in range(self.n):
            self[index] = value

    def write(self):
        _c(_simhw.np_write(self._pin, self.buf.hex()))
`;
