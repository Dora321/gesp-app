export const IDE_NOTE = '这是仿真器的检查，真板子以 Arduino IDE 编译结果为准。';

export class ArduinoError extends Error {
  constructor(line, message) {
    super(`第 ${line} 行${message.startsWith('末尾') ? '' : '：'}${message}\n${IDE_NOTE}`);
    this.line = line;
  }
}

export function fail(at, message) {
  throw new ArduinoError(at.line, message);
}

export function unsupported(at, feature) {
  fail(at, `仿真器暂不支持 ${feature}。`);
}

function editDistance(left, right) {
  let row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 0; i < left.length; i++) {
    const next = [i + 1];
    for (let j = 0; j < right.length; j++) {
      next.push(Math.min(row[j + 1] + 1, next[j] + 1, row[j] + Number(left[i] !== right[j])));
    }
    row = next;
  }
  return row[right.length];
}

export function unknown(at, name, candidates, kind) {
  const matchingCase = candidates.find((candidate) => candidate.toLowerCase() === name.toLowerCase());
  if (matchingCase) fail(at, `Arduino 区分大小写，你是不是想写 ${matchingCase}？`);
  const near = name.length <= 40 && candidates.find((candidate) =>
    candidate.length >= 3 && editDistance(name, candidate) <= (candidate.length >= 7 ? 2 : 1));
  fail(at, `找不到${kind} ${name}。${near ? `是不是想写 ${near}？` : '请检查拼写和声明的位置。'}`);
}
