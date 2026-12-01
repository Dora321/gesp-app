import { useEffect, useRef } from 'react';

const MIN_HZ = 80;
const MAX_HZ = 8000;
const VOLUME = 0.04; // 很小声：课堂上不能突然炸响

/**
 * 蜂鸣器发声（Web Audio，自己生成的方波，不加载任何音频文件）。默认静音：只有学生打开“声音”开关、
 * 并且代码真的让蜂鸣器响了才出声；关掉开关 / 蜂鸣器停了 / 停止仿真 / 离开页面，立刻静音。
 * buzzer：{ on, freq } 或 null。
 */
export default function useBuzzerAudio(buzzer, enabled) {
  const ref = useRef({ context: null, oscillator: null, gain: null });
  const sounding = enabled && Boolean(buzzer && buzzer.on);
  const freq = buzzer ? buzzer.freq : 0;

  useEffect(() => {
    const audio = ref.current;
    const silence = () => {
      if (audio.oscillator) {
        try { audio.oscillator.stop(); } catch { /* 已经停了 */ }
        try { audio.oscillator.disconnect(); } catch { /* 已经断开 */ }
        audio.oscillator = null;
      }
    };
    if (!sounding) { silence(); return undefined; }
    try {
      if (!audio.context) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return undefined;
        audio.context = new Context();
        audio.gain = audio.context.createGain();
        audio.gain.gain.value = VOLUME;
        audio.gain.connect(audio.context.destination);
      }
      if (audio.context.state === 'suspended') audio.context.resume();
      if (!audio.oscillator) {
        audio.oscillator = audio.context.createOscillator();
        audio.oscillator.type = 'square';
        audio.oscillator.connect(audio.gain);
        audio.oscillator.start();
      }
      audio.oscillator.frequency.value = Math.min(MAX_HZ, Math.max(MIN_HZ, freq || 2300));
    } catch { /* 浏览器不让出声就算了，画面照常 */ }
    return undefined;
  }, [sounding, freq]);

  useEffect(() => () => {
    const audio = ref.current;
    try { if (audio.oscillator) audio.oscillator.stop(); } catch { /* 忽略 */ }
    try { if (audio.context) audio.context.close(); } catch { /* 忽略 */ }
    audio.oscillator = null;
    audio.context = null;
  }, []);
}
