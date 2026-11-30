// 原创课堂练习；等级表示当前课程位置，不作为官方考纲的逐项认定。
// 每条样例同时用于学生本机验收和 C++ 参考程序回归验证。
export const referenceCode = (code, helpers) => {
  const source = `${helpers}\n${code}`;
  const headers = ['iostream'];
  for (const [header, pattern] of [
    ['iomanip', /setprecision/], ['string', /\bstring\b/], ['vector', /\bvector\b/],
    ['cstdio', /\b(printf|scanf)\b/], ['cstdlib', /\b(abs|rand|srand)\b/],
    ['algorithm', /\b(sort|stable_sort|reverse|max|min|max_element|count)\b/],
    ['queue', /\b(queue|priority_queue)\b/], ['stack', /\bstack\b/],
    ['functional', /\b(function|greater)\b/], ['utility', /\b(pair|swap|make_pair)\b/],
    ['sstream', /\bistringstream\b/], ['map', /\bmap\b/], ['set', /\bset\b/],
  ]) {
    if (pattern.test(source)) headers.push(header);
  }
  return `${headers.map(header => `#include <${header}>`).join('\n')}\nusing namespace std;\n\n${helpers ? `${helpers}\n\n` : ''}int main() {\n${code}\n    return 0;\n}\n`;
};

export const exercise = (level, lesson, title, focus, statement, input, output, samples, hint, boundary, code, helpers = '') => ({
  id: `cpp-${level}-${lesson}`, level, lesson, title, focus, statement, input, output,
  samples: samples.map(([input, output]) => ({ input, output })), hint, boundary,
  referenceCode: referenceCode(code, helpers),
});
