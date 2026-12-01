import React from 'react';
import { isLit } from './simColors';
import { PASSIVE_BUZZER_CLICK_HINT } from './simDevices';

function describeBrightness(level) {
  if (level <= 0.005) return '灭';
  if (level >= 0.995) return '亮';
  return `亮度 ${Math.round(level * 100)}%`;
}

/** 当前状态的文字版：读屏器友好，也是自动检查读数的地方。 */
export default function SimReadouts({ lesson, scene, snapshot, inputs, oledView }) {
  const led = snapshot.pins[2] ? snapshot.pins[2].brightness : 0;
  const wave = snapshot.pwm[2];
  const adc = snapshot.adc[34];
  const roles = new Set(scene.modules.map((module) => module.role));
  const ledModule = scene.modules.some((module) => module.role === 'led' && module.signalPin === 2);
  const buzzers = Object.entries(snapshot.buzzers);
  const timers = Object.entries(snapshot.timers);
  const strips = Object.entries(snapshot.strips);
  const dht = snapshot.dht;
  return (
    <dl className="sim-readouts" aria-label="当前状态">
      <div><dt>{ledModule ? 'LED 模块（GPIO2）' : '板载 LED（GPIO2）'}</dt><dd data-testid="sim-read-led">{describeBrightness(led)}{wave ? `（PWM ${wave.freq} Hz，duty ${wave.duty}/1023）` : ''}</dd></div>
      {lesson.controls.boot && <div><dt>BOOT 键（GPIO0）</dt><dd data-testid="sim-read-boot">{inputs.boot ? '按下，引脚读到 0' : '松开，引脚读到 1'}</dd></div>}
      {lesson.controls.button && <div><dt>按钮模块</dt><dd data-testid="sim-read-button">{inputs.button ? '按下，引脚读到 0' : '松开，引脚读到 1'}</dd></div>}
      {lesson.controls.light && <div><dt>光敏模块（GPIO34）</dt><dd data-testid="sim-read-adc">光线 {inputs.light}%，代码最近读到 {adc === undefined ? '—' : adc}</dd></div>}
      {roles.has('dht') && (
        <div>
          <dt>DHT11</dt>
          <dd data-testid="sim-read-dht" data-read={dht.measures ? `${dht.temp},${dht.humidity}` : ''}>
            环境 {Math.round(inputs.temp)} ℃ / {Math.round(inputs.humidity)} %；代码最近测到 {dht.measures ? `${dht.temp} ℃ / ${dht.humidity} %` : '—（还没 measure()）'}
          </dd>
        </div>
      )}
      {roles.has('oled') && <div><dt>OLED</dt><dd data-testid="sim-read-oled">{oledView.on ? `亮着，点亮了 ${oledView.lit} 个像素` : '黑屏（程序还没把内容 show() 出来）'}</dd></div>}
      {buzzers.map(([pin, buzzer]) => (
        <div key={pin}>
          <dt>无源蜂鸣器（GPIO{pin}）</dt>
          <dd data-testid="sim-read-buzzer" data-on={buzzer.on ? '1' : '0'} data-click={buzzer.clicks > 0 ? '1' : '0'}>{buzzer.on ? `正在响 · 频率 ${buzzer.freq} Hz` : buzzer.clicks > 0 ? PASSIVE_BUZZER_CLICK_HINT : '安静'}</dd>
        </div>
      ))}
      {strips.map(([pin, strip]) => (
        <div key={pin}><dt>灯带（GPIO{pin}）</dt><dd data-testid="sim-read-strip">{strip.n} 颗灯珠，亮着 {Array.from({ length: strip.n }).filter((_, index) => isLit(strip.rgb, index)).length} 颗</dd></div>
      ))}
      {timers.map(([id, timer]) => (
        <div key={id}>
          <dt>Timer {id}</dt>
          <dd data-testid="sim-read-timer" data-ticks={timer.ticks}>{timer.mode === 1 ? `每 ${timer.period} ms 触发一次` : `${timer.period} ms 后触发一次`}，已触发 {timer.ticks} 次{timer.active ? '' : '（已结束）'}</dd>
        </div>
      ))}
    </dl>
  );
}
