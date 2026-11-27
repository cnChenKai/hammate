// 纯倒计时辅助工具，支持注入时钟与调度器（便于测试）

export interface CountdownCallbacks {
  onTick: (remaining: number) => void;
  onExpire: () => void;
}

export interface CountdownClock {
  now: () => number;
  setInterval: (fn: () => void, ms: number) => number;
  clearInterval: (id: number) => void;
}

/**
 * 创建一个倒计时器
 * @param durationSeconds 倒计时总秒数
 * @param callbacks 回调函数
 * @param clock 时钟实现（默认用浏览器全局对象）
 * @returns 清理函数（可重复调用，安全幂等）
 */
export function createCountdown(
  durationSeconds: number,
  callbacks: CountdownCallbacks,
  clock: CountdownClock = {
    now: () => Date.now(),
    setInterval: (fn, ms) => window.setInterval(fn, ms),
    clearInterval: (id) => window.clearInterval(id),
  }
): () => void {
  // 处理 durationSeconds <= 0：立即触发 onTick(0) 和 onExpire，不启动定时器
  if (durationSeconds <= 0) {
    callbacks.onTick(0);
    callbacks.onExpire();
    return () => {}; // 空清理函数
  }

  const startTime = clock.now();
  const endTime = startTime + durationSeconds * 1000;
  let intervalId: number | null = null;
  let expired = false;

  const cleanup = () => {
    if (intervalId !== null) {
      clock.clearInterval(intervalId);
      intervalId = null;
    }
  };

  const tick = () => {
    if (expired) return; // 已到期，不再处理

    const now = clock.now();
    const remaining = Math.max(0, Math.ceil((endTime - now) / 1000));

    callbacks.onTick(remaining);

    if (remaining === 0) {
      expired = true;
      cleanup(); // 立即停止定时器
      callbacks.onExpire(); // 触发到期回调（仅一次）
    }
  };

  // 立即触发第一次 tick
  tick();

  // 如果第一次 tick 就到期（边界情况），不启动定时器
  if (!expired) {
    intervalId = clock.setInterval(tick, 1000);
  }

  // 返回幂等清理函数
  return cleanup;
}
