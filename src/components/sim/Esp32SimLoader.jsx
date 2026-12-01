import React, { lazy, Suspense, useState } from 'react';
import { hasSim } from './simLessons';
import '../hardware/WiringDiagram.css';

const Esp32Sim = lazy(() => import('./Esp32Sim'));

/**
 * 课件页里的“仿真试一试”入口：默认收起，点开才加载仿真界面；wasm 要等学生点「启动仿真」才下载。
 * 没有仿真配置的课什么都不渲染。
 */
export default function Esp32SimLoader({ lessonId }) {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  if (!hasSim(lessonId)) return null;
  return (
    <section aria-label="仿真试一试" className="wd px-3 pt-3" data-testid="esp32-sim-section">
      <details
        className="wd-panel"
        onToggle={(event) => {
          setOpen(event.currentTarget.open);
          if (event.currentTarget.open) setEverOpened(true);
        }}
      >
        <summary>仿真试一试（没有开发板也能跑代码）</summary>
        <div className="wd-panel-body">
          {everOpened && (
            <Suspense fallback={<p className="sim-note">正在加载仿真界面…</p>}>
              <Esp32Sim lessonId={lessonId} active={open} />
            </Suspense>
          )}
        </div>
      </details>
    </section>
  );
}
