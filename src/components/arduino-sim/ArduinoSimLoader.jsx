import React, { lazy, Suspense, useState } from 'react';
import '../hardware/WiringDiagram.css';

const ArduinoSim = lazy(() => import('./ArduinoSim'));

export default function ArduinoSimLoader({ lessonId }) {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  return (
    <section className="wd px-4 pt-3" aria-label="Arduino 仿真试一试" data-testid="arduino-sim-section">
      <details className="wd-panel" onToggle={(event) => {
        setOpen(event.currentTarget.open);
        if (event.currentTarget.open) setEverOpened(true);
      }}>
        <summary>仿真试一试（Arduino UNO）</summary>
        <div className="wd-panel-body">
          {everOpened && (
            <Suspense fallback={<p>正在加载仿真界面…</p>}>
              <ArduinoSim lessonId={lessonId} active={open} />
            </Suspense>
          )}
        </div>
      </details>
    </section>
  );
}
