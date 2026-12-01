/**
 * machine.Timer 的调度器：纯逻辑，时钟和定时器都由调用方注入（node 测试里用假时钟，Worker 里用真的）。
 *
 * 真板子上 Timer 回调在“中断”里执行，主程序（while 循环 / sleep）照常跑。仿真里主程序在每次
 * sleep / 每圈 while 开头都会让出控制权（见 pyTransform.js），Timer 就趁这个空档触发。
 * 所以回调必须又快又短，里面不能 sleep —— 和真板子的要求一样。
 */

export const TIMER_ONE_SHOT = 0;
export const TIMER_PERIODIC = 1;
export const TIMER_IDS = [0, 1, 2, 3];

export function createTimers(runtime, { onError = () => {}, onChange = () => {} } = {}) {
  const clear = runtime.clearTimeout || ((handle) => clearTimeout(handle));
  const timers = new Map(); // id -> { id, mode, period, callback, handle, due, ticks }
  const finished = new Map(); // id -> 已经停掉的定时器的最后状态（页面还要显示“触发了几次”）
  let idleWaiters = [];
  let disposed = false;

  const settleIdle = () => {
    if (timers.size) return;
    const waiters = idleWaiters;
    idleWaiters = [];
    for (const resolve of waiters) resolve();
  };

  const snapshotOf = (timer) => ({ mode: timer.mode, period: timer.period, ticks: timer.ticks });

  const stop = (timer) => {
    if (timer.handle !== null) clear(timer.handle);
    timer.handle = null;
  };

  const arm = (timer) => {
    stop(timer);
    const wait = Math.max(0, timer.due - runtime.now());
    timer.handle = runtime.setTimeout(() => fire(timer), wait);
  };

  function fire(timer) {
    timer.handle = null;
    if (disposed || timers.get(timer.id) !== timer) return;
    timer.ticks += 1;
    if (timer.mode === TIMER_ONE_SHOT) { timers.delete(timer.id); finished.set(timer.id, snapshotOf(timer)); } else {
      timer.due += timer.period;
      // 主程序占着不放（落后超过一个周期）时不补发，免得一下子触发一大串。
      const now = runtime.now();
      if (timer.due < now) timer.due = now;
    }
    onChange();
    try {
      timer.callback();
    } catch (error) {
      dispose();
      onError(error);
      return;
    }
    if (timers.get(timer.id) === timer && timer.mode === TIMER_PERIODIC) arm(timer);
    settleIdle();
  }

  function dispose() {
    disposed = true;
    for (const timer of timers.values()) { stop(timer); finished.set(timer.id, snapshotOf(timer)); }
    timers.clear();
    settleIdle();
  }

  return {
    /** period 单位毫秒；callback 是无参函数（Python 一侧已经包好了 Timer 对象）。 */
    init(id, { mode = TIMER_PERIODIC, period, callback }) {
      if (disposed) return;
      const existing = timers.get(id);
      if (existing) stop(existing);
      finished.delete(id);
      const timer = { id, mode, period, callback, handle: null, due: runtime.now() + period, ticks: 0 };
      timers.set(id, timer);
      arm(timer);
      onChange();
    },
    deinit(id) {
      const timer = timers.get(id);
      if (!timer) return;
      stop(timer);
      timers.delete(id);
      finished.set(id, snapshotOf(timer));
      onChange();
      settleIdle();
    },
    /** 还有定时器没跑完吗？（周期定时器永远算“没跑完”，一次性定时器触发后就算跑完。） */
    pending: () => timers.size,
    /** 主程序结束后等定时器：所有定时器都停了 / 触发完了才 resolve。 */
    whenIdle: () => (timers.size ? new Promise((resolve) => { idleWaiters.push(resolve); }) : Promise.resolve()),
    info() {
      const out = {};
      for (const [id, state] of finished) out[id] = { ...state, active: false };
      for (const timer of timers.values()) out[timer.id] = { ...snapshotOf(timer), active: true };
      return out;
    },
    dispose,
  };
}
