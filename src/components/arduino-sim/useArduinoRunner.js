import { useEffect, useRef, useState } from 'react';
import { IDE_NOTE } from './diagnostics.js';

const empty = { pins: {}, adc: {}, digital: {}, servos: {}, buzzers: {}, baud: 0 };

export default function useArduinoRunner(active) {
  const worker = useRef(null);
  const [status, setStatus] = useState('ready');
  const [snapshot, setSnapshot] = useState(empty);
  const [serial, setSerial] = useState('');
  const [error, setError] = useState(null);

  function stop() {
    if (!worker.current) return;
    worker.current.terminate();
    worker.current = null;
    setStatus('stopped');
  }

  useEffect(() => {
    if (!active) stop();
  }, [active]);

  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);

  function run(code, modules, inputs) {
    stop();
    setSnapshot(empty);
    setSerial('');
    setError(null);
    try {
      const next = new Worker(new URL('./arduinoWorker.js', import.meta.url), { type: 'module' });
      worker.current = next;
      const reportError = (message, line) => {
        if (worker.current !== next) return;
        stop();
        setError({ message, line });
        setStatus('error');
      };
      next.onmessage = ({ data }) => {
        if (worker.current !== next) return;
        if (data.type === 'update') {
          setSnapshot(data.snapshot);
          if (data.serial) setSerial((previous) => (previous + data.serial).slice(-8000));
        } else if (data.type === 'error') {
          reportError(data.message, data.line);
        }
      };
      next.onerror = (event) => {
        event.preventDefault();
        reportError(`仿真器无法启动，请刷新页面后重试。\n${IDE_NOTE}`, null);
      };
      next.postMessage({ type: 'run', code, modules, inputs });
      setStatus('running');
    } catch {
      stop();
      setError({ message: `仿真器无法启动，请刷新页面后重试。\n${IDE_NOTE}`, line: null });
      setStatus('error');
    }
  }

  function setInput(name, value) {
    worker.current?.postMessage({ type: 'input', name, value });
  }

  function reset() {
    stop();
    setSnapshot(empty);
    setSerial('');
    setError(null);
    setStatus('ready');
  }

  return { status, snapshot, serial, error, run, stop, setInput, reset, clearSerial: () => setSerial('') };
}
