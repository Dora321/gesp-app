import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { extractFromHtml } from '../extract-courseware-code.mjs';
import { arduinoLessons } from '../../src/components/arduino-sim/simConfig.js';

// 同一份课件提供默认程序，避免维护一份独立的抄本。
export function extractArduinoDefaults(repoRoot) {
  return Object.fromEntries(Object.entries(arduinoLessons).map(([id, lesson]) => {
    const file = `arduino/${lesson.file}`;
    const path = join(repoRoot, 'public/courseware', file);
    const blocks = extractFromHtml(readFileSync(path, 'utf8'), file).filter((block) => block.source === 'pre');
    const fromPage = (page) => {
      const parts = blocks.filter((block) => block.slide === page).map((block) => block.code);
      if (!parts.length) throw new Error(`${file} 第 ${page} 页没有找到仿真程序`);
      return parts;
    };
    const [first, second, third] = lesson.codePages;
    let parts;
    switch (Number(id)) {
      case 2: {
        const [blink] = fromPage(first);
        const setup = blink.slice(0, blink.indexOf('void loop'));
        parts = [setup.trimEnd(), `void loop() {\n${fromPage(second).join('\n\n')}\n}`];
        break;
      }
      case 9: parts = [fromPage(first)[0].split('\n')[0], ...fromPage(second)]; break;
      case 11: {
        // 第 10 页接线注明 LAMP 是 D9 黄灯，第 4 页已有 LIGHT 的常量声明。
        parts = [fromPage(first)[0].split('\n').find((line) => line.includes('const int LIGHT')), 'const int LAMP = 9;     // 交通灯黄灯：9 号', ...fromPage(third)];
        break;
      }
      default: parts = lesson.codePages.flatMap(fromPage);
    }
    if (parts.some((part) => !part)) throw new Error(`${file} 的仿真程序缺少代码块`);
    return [id, `${parts.join('\n\n')}\n`];
  }));
}

const ID = 'virtual:arduino-sim-code';
const RESOLVED_ID = `\0${ID}`;

export function arduinoSimCode(repoRoot) {
  return {
    name: 'arduino-sim-code',
    resolveId(id) { if (id === ID) return RESOLVED_ID; },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      for (const { file } of Object.values(arduinoLessons)) this.addWatchFile(join(repoRoot, 'public/courseware/arduino', file));
      return `export default ${JSON.stringify(extractArduinoDefaults(repoRoot))};`;
    },
  };
}
