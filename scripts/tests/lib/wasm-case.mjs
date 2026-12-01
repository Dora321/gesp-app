// 在独立的 worker 线程里跑一个 case：每个 case 都有全新的 JS 全局环境。
//   主线程：runWasmCase('esp32-sim-cases-core.mjs', 'legacyCase1')
//   worker：import 这个文件的兄弟模块，执行导出的函数，把成功 / 失败发回主线程。
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

export function runWasmCase(file, name, timeoutMs = 60000, arg) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { file, name, arg } });
    const timer = setTimeout(() => { worker.terminate(); reject(new Error(`case ${name} 超过 ${timeoutMs}ms`)); }, timeoutMs);
    worker.once('message', (message) => {
      clearTimeout(timer);
      worker.terminate();
      if (message.ok) resolve();
      else reject(Object.assign(new Error(message.message), { stack: message.stack }));
    });
    worker.once('error', (error) => { clearTimeout(timer); reject(error); });
  });
}

if (!isMainThread) {
  const { file, name, arg } = workerData;
  process.on('unhandledRejection', (error) => {
    parentPort.postMessage({ ok: false, message: `unhandledRejection: ${error && error.message}`, stack: String(error && error.stack) });
  });
  try {
    const module = await import(pathToFileURL(join(here, file)).href);
    await module[name](arg);
    parentPort.postMessage({ ok: true });
  } catch (error) {
    parentPort.postMessage({ ok: false, message: String(error && error.message), stack: String(error && error.stack) });
  }
}
