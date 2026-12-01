// UNO R3 / AVR：int 为 16 位，long 为 32 位，float 与 double 都是 IEEE 754 单精度。
export const widths = new Map([
  ['bool', 1], ['char', 1], ['byte', 1], ['int', 2], ['unsigned int', 2],
  ['long', 4], ['unsigned long', 4], ['float', 4],
]);

export const truthy = (number) => number !== 0;

export function convert(number, type) {
  switch (type) {
    case 'bool': return Number(truthy(Number(number)));
    case 'char': return (number << 24) >> 24;
    case 'byte': return number & 255;
    case 'int': return (number << 16) >> 16;
    case 'unsigned int': return number & 65535;
    case 'long': return number | 0;
    case 'unsigned long': return number >>> 0;
    case 'float': return Math.fround(number);
    default: return number;
  }
}

export function promote(type) {
  return widths.get(type) === 1 ? 'int' : type;
}

export function commonType(left, right) {
  const types = [promote(left), promote(right)];
  return ['float', 'unsigned long', 'long', 'unsigned int', 'int'].find((type) => types.includes(type));
}

export function numericLiteral(text) {
  const integer = /^(0[xX][\da-fA-F]+|0[bB][01]+|\d+)([uU]?[lL]|[lL][uU]?|[uU])?$/.exec(text);
  if (!integer) return { value: Math.fround(Number(text.replace(/[fF]$/, ''))), type: 'float' };
  const [, digits, suffix = ''] = integer;
  const octal = /^0[0-7]+$/.test(digits);
  const nonDecimal = octal || /^0[xXbB]/.test(digits);
  const value = octal ? Number.parseInt(digits, 8) : Number(digits);
  const unsigned = /u/i.test(suffix);
  const wide = /l/i.test(suffix);
  let type;
  if (!wide && !unsigned && value <= 32767) type = 'int';
  else if (!wide && (unsigned || nonDecimal) && value <= 65535) type = 'unsigned int';
  else if (!unsigned && value <= 2147483647) type = 'long';
  else type = 'unsigned long';
  return { value: convert(value, type), type };
}
