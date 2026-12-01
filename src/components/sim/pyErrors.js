/**
 * 把 MicroPython 抛出的 traceback 文本整理成学生看得懂的中文提示 + 学生代码里的行号。
 *
 *   Traceback (most recent call last):
 *     File "<stdin>", line 7, in <module>
 *     File "/lib/machine.py", line 10, in _c      ← 仿真器自己的垫片，行号不算学生的
 *   ValueError: GPIO34 只能做输入...
 *
 * 学生代码的文件名是 "<stdin>"（改写只改行内记号，行号与编辑框一致）。
 */
import { UNSUPPORTED_PREFIX } from './pyShim.js';

const USER_FILE = '<stdin>';

export function parseTraceback(text) {
  const raw = String(text || '').replace(/\r/g, '').trim();
  const frames = [];
  for (const match of raw.matchAll(/File "([^"]+)", line (\d+)(?:, in (\S+))?/g)) {
    frames.push({ file: match[1], line: Number(match[2]), fn: match[3] || null });
  }
  const lines = raw.split('\n').filter(Boolean);
  const last = lines[lines.length - 1] || '';
  const typed = /^([A-Za-z_][A-Za-z0-9_.]*)(?::\s*(.*))?$/.exec(last);
  const type = typed && !last.startsWith('Traceback') && !last.trimStart().startsWith('File') ? typed[1] : 'Error';
  const message = typed && typed[2] !== undefined ? typed[2] : (type === 'Error' ? last : '');
  const userFrames = frames.filter((frame) => frame.file === USER_FILE);
  // 最深的一层学生代码就是“出错的那一行”
  const line = userFrames.length ? userFrames[userFrames.length - 1].line : null;
  return { raw, frames, type, message, line };
}

const quoted = (message) => (/'([^']+)'/.exec(message) || [])[1];

function explain({ type, message }) {
  if (message.startsWith(UNSUPPORTED_PREFIX)) return { title: message, hint: '这个功能仿真器暂时没有，换成课件里出现过的写法试试；真板子上它是能用的。' };
  switch (type) {
    case 'SyntaxError':
      return { title: '语法错误：这一行写得不符合 Python 的规则', hint: '常见原因：行尾少了冒号 :、括号或引号没配对、缩进不对、把 = 和 == 写混了。' };
    case 'IndentationError':
      return { title: '缩进不对', hint: '同一段代码前面的空格数要一样；冒号后面的下一行要多缩进 4 个空格。' };
    case 'NameError': {
      const name = quoted(message);
      const modules = { time: 'import time', ssd1306: 'import ssd1306', dht: 'import dht', neopixel: 'import neopixel' };
      const hint = modules[name]
        ? `代码里用到了 ${name}，但前面没有写 ${modules[name]}。在文件开头补上这一行。`
        : '检查拼写和大小写；变量要先写 变量 = ... 才能用；Pin、ADC、PWM 要先 from machine import ...，time 要先 import time。';
      return { title: `用到了还没定义的名字${name ? ` “${name}”` : ''}`, hint };
    }
    case 'AttributeError': {
      const name = (/attribute '([^']+)'/.exec(message) || [])[1];
      return { title: `这个对象没有叫${name ? ` “${name}” ` : ' '}的功能`, hint: '多半是方法名拼错了，比如 value 写成了 vlue；也可能是仿真器还没支持它。' };
    }
    case 'TypeError':
      return { title: '数据类型不对，或者括号里的参数个数不对', hint: message ? `原因：${message}` : '检查函数需要几个参数、每个参数该是数字还是文字。' };
    case 'ValueError':
      return { title: '给的数值不合法', hint: message || '检查引脚号、亮度、频率这些数是不是在允许的范围里。' };
    case 'ZeroDivisionError':
      return { title: '除数不能是 0', hint: '检查除号 / 或 // 后面的数有没有可能是 0。' };
    case 'ImportError': {
      const name = quoted(message);
      return { title: `找不到模块${name ? ` “${name}”` : ''}`, hint: `名字拼错了，或者这个库在 MicroPython 里根本不存在（AI 常常随口编一个库名）。换成课件里出现过的库：machine、time、ssd1306、dht、neopixel。` };
    }
    case 'KeyError':
    case 'IndexError':
      return { title: '取值的位置超出了范围', hint: '列表 / 字典里没有你要的那一项，检查下标或名字。' };
    case 'OSError':
      if (/ENODEV/.test(message)) return { title: 'I2C 设备没有回应（ENODEV）', hint: '总线上找不到 OLED：检查 SoftI2C(scl=..., sda=...) 里的引脚号和接线对不对（scl 接 SCL、sda 接 SDA，不能接反），OLED 的地址是 0x3C。' };
      if (/ETIMEDOUT/.test(message)) return { title: '传感器没有回应（ETIMEDOUT）', hint: '读不到 DHT11：检查 dht.DHT11(Pin(...)) 里的引脚号和 S 线有没有接对、接牢。' };
      return { title: '硬件或系统操作失败', hint: message || '' };
    case 'MemoryError':
      return { title: '内存不够了', hint: '程序占用的内存太多，试试减少列表 / 字符串的长度。' };
    case 'RuntimeError':
      return { title: '程序运行时出错', hint: message || '' };
    default:
      return { title: `运行出错（${type}）`, hint: message || '' };
  }
}

/** 返回给页面的结构：{ line, title, hint, type, traceback } */
export function describeError(text) {
  const parsed = parseTraceback(text);
  const { title, hint } = explain(parsed);
  return { line: parsed.line, type: parsed.type, title, hint, detail: parsed.message, traceback: parsed.raw };
}
