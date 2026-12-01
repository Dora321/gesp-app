import { useCallback, useEffect, useRef, useState } from 'react';
import { createBoard, DEFAULT_BOARD } from './simCore';
import { transformForSim } from './pyTransform';
import { describeError } from './pyErrors';

const MAX_SERIAL_CHARS = 6000;

export const freshSnapshot = (inputs, config = DEFAULT_BOARD) => createBoard(config, inputs).snapshot();

/**
 * 仿真会话的生命周期：每次“运行”新建一个 Worker（MicroPython wasm 在里面跑），
 * “停止 / 重新运行 / 页面卸载”一律 worker.terminate()——忙等、sleep、死循环都能立刻消失，
 * 旧会话不会残留，连续运行也不会泄漏。wasm 只在第一次运行时才被 Worker 加载。
 */
export default function useSimRunner(inputs, config = DEFAULT_BOARD) {
  const workerRef = useRef(null);
  const inputsRef = useRef(inputs);
  const configRef = useRef(config);
  configRef.current = config;
  const [state, setState] = useState(() => ({ status: 'idle', snapshot: freshSnapshot(inputs, config), error: null }));
  const [serial, setSerial] = useState('');

  useEffect(() => {
    inputsRef.current = inputs;
    if (workerRef.current) workerRef.current.postMessage({ type: 'input', inputs });
  }, [inputs]);

  const terminate = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    if (!workerRef.current) return;
    terminate();
    setState((current) => ({ ...current, status: 'stopped' }));
  }, [terminate]);

  const run = useCallback((code) => {
    terminate();
    setSerial('');
    const result = transformForSim(code);
    if (result.errors.length) {
      setState({ status: 'error', snapshot: freshSnapshot(inputsRef.current, configRef.current), error: { kind: 'unsupported', messages: result.errors } });
      return;
    }
    setState({ status: 'loading', snapshot: freshSnapshot(inputsRef.current, configRef.current), error: null });
    let worker;
    try {
      worker = new Worker(new URL('./simWorker.js', import.meta.url), { type: 'module' });
    } catch (error) {
      setState((current) => ({ ...current, status: 'error', error: { kind: 'load', message: String(error && error.message) } }));
      return;
    }
    workerRef.current = worker;
    const live = () => workerRef.current === worker;
    worker.onmessage = (event) => {
      if (!live()) return;
      const message = event.data || {};
      if (message.type === 'ready') {
        worker.postMessage({ type: 'run', code: result.code, config: configRef.current, inputs: inputsRef.current });
      } else if (message.type === 'started') {
        setState((current) => ({ ...current, status: 'running' }));
      } else if (message.type === 'snapshot') {
        setState((current) => ({ ...current, snapshot: message.snapshot }));
      } else if (message.type === 'serial') {
        setSerial((current) => (current + message.text).slice(-MAX_SERIAL_CHARS));
      } else if (message.type === 'finished') {
        terminate();
        setState((current) => ({ ...current, status: 'finished' }));
      } else if (message.type === 'error') {
        terminate();
        setState((current) => ({ ...current, status: 'error', error: { kind: message.phase === 'load' ? 'load' : 'python', ...(message.phase === 'load' ? { message: message.message } : describeError(message.message)) } }));
      }
    };
    worker.onerror = (event) => {
      if (!live()) return;
      terminate();
      setState((current) => ({ ...current, status: 'error', error: { kind: 'load', message: event.message || '仿真器脚本没能加载' } }));
    };
  }, [terminate]);

  useEffect(() => terminate, [terminate]);

  return { status: state.status, snapshot: state.snapshot, error: state.error, serial, run, stop, clearSerial: () => setSerial('') };
}
