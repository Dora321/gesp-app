/**
 * 写进 MicroPython 虚拟文件系统的两个 Python 模块（ssd1306 / dht / neopixel 在 pyModules.js）：
 *   - machine.py：课件用到的 Pin / ADC / PWM / I2C / SoftI2C / Timer（薄薄一层，真正的硬件逻辑在
 *     simCore.js / simDevices.js，经 _simhw 桥调用）。
 *   - _sim.py：协作式等待。改写后的代码把 time.sleep(...) 换成 `await _sim_sleep(...)`，
 *     每个 while 循环开头换成 `await _sim_yield()`，让 Worker 有机会收到按键 / 光线滑块的最新状态。
 *
 * 桥函数从不抛 JS 异常（JS 异常 Python 接不住，会直接把整次运行打断）：出错时返回
 * "ValueError:中文说明" 这样的字符串，由 machine._c 在 Python 里还原成真正的异常，
 * 这样学生看到的是带行号的普通 Python 报错。
 */

export const UNSUPPORTED_PREFIX = '仿真器暂不支持';

// 仿真器已实现的 machine 成员；其余在 import 时就会被静态检查拦下，运行时再由 __getattr__ 兜底。
export const SUPPORTED_MACHINE_NAMES = ['Pin', 'ADC', 'PWM', 'I2C', 'SoftI2C', 'Timer', 'freq'];

export const MACHINE_PY = String.raw`
import _simhw

_EXC = {"ValueError": ValueError, "TypeError": TypeError, "NotImplementedError": NotImplementedError, "OSError": OSError}


def _c(r):
    if isinstance(r, str):
        kind, _, text = r.partition(":")
        if kind == "OSError" and text == "ENODEV":
            raise OSError(19, "ENODEV")
        if kind == "OSError" and text == "ETIMEDOUT":
            raise OSError(110, "ETIMEDOUT")
        raise _EXC.get(kind, RuntimeError)(text)
    return r


def _unsupported(what):
    raise NotImplementedError("${UNSUPPORTED_PREFIX} " + what)


def __getattr__(name):
    _unsupported("machine." + name)


def _pin_id(p):
    if isinstance(p, Pin):
        return p._id
    if isinstance(p, int):
        return p
    raise TypeError("这里需要一个 Pin，例如 Pin(34)")


class Pin:
    IN = 1
    OUT = 3
    OPEN_DRAIN = 7
    PULL_DOWN = 1
    PULL_UP = 2
    IRQ_RISING = 1
    IRQ_FALLING = 2

    def __init__(self, id, mode=-1, pull=-1, *, value=None, drive=None, hold=None):
        self._id = _pin_id(id)
        self.init(mode, pull, value=value)

    def init(self, mode=-1, pull=-1, *, value=None, drive=None, hold=None):
        if mode == 7:
            _unsupported("Pin.OPEN_DRAIN（开漏输出）")
        _c(_simhw.pin_init(self._id, mode, pull, value))

    def value(self, x=None):
        if x is None:
            return _c(_simhw.pin_read(self._id))
        _c(_simhw.pin_write(self._id, 1 if x else 0))

    def __call__(self, x=None):
        return self.value(x)

    def on(self):
        self.value(1)

    def off(self):
        self.value(0)

    def toggle(self):
        self.value(0 if self.value() else 1)

    def irq(self, *args, **kwargs):
        _unsupported("Pin.irq（中断）；请先用 while 循环里反复读 value() 的办法")

    def __str__(self):
        return "Pin(" + str(self._id) + ")"


class ADC:
    ATTN_0DB = 0
    ATTN_2_5DB = 1
    ATTN_6DB = 2
    ATTN_11DB = 3
    WIDTH_9BIT = 0
    WIDTH_10BIT = 1
    WIDTH_11BIT = 2
    WIDTH_12BIT = 3

    def __init__(self, pin, *, atten=None):
        self._id = _pin_id(pin)
        _c(_simhw.adc_config(self._id, atten, None))

    def atten(self, atten):
        _c(_simhw.adc_config(self._id, atten, None))

    def width(self, width):
        _c(_simhw.adc_config(self._id, None, width))

    def read(self):
        return _c(_simhw.adc_read(self._id, 0))

    def read_u16(self):
        return _c(_simhw.adc_read(self._id, 1))

    def read_uv(self):
        return _c(_simhw.adc_read(self._id, 2))


class PWM:
    def __init__(self, dest, *, freq=None, duty=None, duty_u16=None, duty_ns=None):
        self._id = _pin_id(dest)
        self.init(freq=freq, duty=duty, duty_u16=duty_u16, duty_ns=duty_ns)

    def init(self, *, freq=None, duty=None, duty_u16=None, duty_ns=None):
        if duty_ns is not None:
            _unsupported("PWM.duty_ns")
        _c(_simhw.pwm_init(self._id, freq, duty, duty_u16))

    def deinit(self):
        _c(_simhw.pwm_deinit(self._id))

    def freq(self, value=None):
        if value is None:
            return _c(_simhw.pwm_get(self._id, 0))
        _c(_simhw.pwm_init(self._id, value, None, None))

    def duty(self, value=None):
        if value is None:
            return _c(_simhw.pwm_get(self._id, 1))
        _c(_simhw.pwm_init(self._id, None, value, None))

    def duty_u16(self, value=None):
        if value is None:
            return _c(_simhw.pwm_get(self._id, 2))
        _c(_simhw.pwm_init(self._id, None, None, value))

    def duty_ns(self, value=None):
        _unsupported("PWM.duty_ns")


class SoftI2C:
    def __init__(self, scl, sda, *, freq=400000, timeout=50000):
        self._scl = _pin_id(scl)
        self._sda = _pin_id(sda)
        _c(_simhw.pin_init(self._scl, -1, -1, None))
        _c(_simhw.pin_init(self._sda, -1, -1, None))

    def scan(self):
        found = _c(_simhw.i2c_scan(self._scl, self._sda))
        return [found] if found else []

    def writeto(self, addr, buf, stop=True):
        data = bytes(buf)
        _c(_simhw.i2c_write(self._scl, self._sda, addr, data.hex()))
        return len(data)

    def writevto(self, addr, vector, stop=True):
        data = b"".join(vector)
        _c(_simhw.i2c_write(self._scl, self._sda, addr, data.hex()))
        return len(data)

    def readfrom(self, addr, nbytes, stop=True):
        _unsupported("I2C.readfrom（读 I2C 设备）")

    def readfrom_mem(self, addr, memaddr, nbytes, *, addrsize=8):
        _unsupported("I2C.readfrom_mem（读 I2C 设备）")

    def writeto_mem(self, addr, memaddr, buf, *, addrsize=8):
        _unsupported("I2C.writeto_mem")


class I2C(SoftI2C):
    def __init__(self, id=0, *, scl=None, sda=None, freq=400000):
        if id not in (0, 1):
            raise ValueError("I2C 的编号要是 0 或 1，例如 I2C(0, scl=Pin(22), sda=Pin(21))")
        if scl is None:
            scl = 18 if id == 0 else 25
        if sda is None:
            sda = 19 if id == 0 else 26
        SoftI2C.__init__(self, scl, sda, freq=freq)


class _Gen:
    def __iter__(self):
        yield


_GENERATOR = type(_Gen().__iter__())


class Timer:
    ONE_SHOT = 0
    PERIODIC = 1

    def __init__(self, id=-1, **kwargs):
        if id not in (0, 1, 2, 3):
            raise ValueError("Timer 的编号要是 0~3，例如 Timer(0)")
        self._id = id
        if kwargs:
            self.init(**kwargs)

    def init(self, *, mode=1, period=-1, callback=None, freq=-1, tick_hz=None, hard=None):
        if freq != -1:
            if freq <= 0:
                raise ValueError("freq 要大于 0")
            period = 1000 / freq
        if period <= 0:
            raise ValueError("Timer 需要 period=毫秒数，例如 tim.init(period=1000, callback=...)")
        if callback is None or not callable(callback):
            raise TypeError("Timer 需要 callback=一个函数，例如 callback=blink（blink 要接收一个参数 t）")
        if mode not in (0, 1):
            raise ValueError("mode 要用 Timer.ONE_SHOT 或 Timer.PERIODIC")
        timer = self

        def _fire():
            result = callback(timer)
            if type(result) is _GENERATOR:
                raise RuntimeError("Timer 的回调函数里不能 time.sleep，也不要用会等待的写法：回调要又快又短，等待请放到主循环里")

        _c(_simhw.timer_init(self._id, mode, period, _fire))

    def deinit(self):
        _c(_simhw.timer_deinit(self._id))


def freq():
    return 240000000
`;

export const SIM_PY = String.raw`
import _simhw


def _num(x, name):
    if not isinstance(x, (int, float)):
        raise TypeError(name + " 的参数要是数字，例如 " + name + "(0.5)")
    if x < 0:
        raise ValueError(name + " 的时间不能是负数")
    return x


async def _sim_sleep(seconds):
    await _simhw.sleep_ms(_num(seconds, "sleep") * 1000)


async def _sim_sleep_ms(ms):
    await _simhw.sleep_ms(_num(ms, "sleep_ms"))


async def _sim_sleep_us(us):
    await _simhw.sleep_ms(_num(us, "sleep_us") / 1000)


async def _sim_yield():
    if _simhw.need_yield():
        await _simhw.yield_now()
`;
