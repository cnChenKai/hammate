// 倒计时器确定性测试（使用假时钟）

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

// 从环境变量获取编译后的模块路径
const modulePath = process.env.COUNTDOWN_MODULE;
if (!modulePath) {
  throw new Error('COUNTDOWN_MODULE environment variable not set');
}

const { createCountdown } = await import(pathToFileURL(modulePath).href);

class FakeClock {
  constructor() {
    this.currentTime = 0;
    this.intervals = new Map();
    this.nextId = 1;
  }

  now() {
    return this.currentTime;
  }

  setInterval(fn, ms) {
    const id = this.nextId++;
    this.intervals.set(id, { fn, ms });
    return id;
  }

  clearInterval(id) {
    this.intervals.delete(id);
  }

  // 推进时钟并触发到期的定时器
  advance(ms) {
    this.currentTime += ms;
    // 触发所有间隔定时器
    for (const { fn } of this.intervals.values()) {
      fn();
    }
  }

  // 检查是否有活跃的定时器
  hasActiveTimers() {
    return this.intervals.size > 0;
  }
}

describe('createCountdown', () => {
  it('emits sequence 3→2→1→0, expires once, stops interval at zero, no ticks after expiry', () => {
    const clock = new FakeClock();
    const tickValues = [];
    let expireCount = 0;

    const cleanup = createCountdown(
      3, // 3 秒倒计时
      {
        onTick: (remaining) => tickValues.push(remaining),
        onExpire: () => expireCount++,
      },
      clock
    );

    // 初始 tick 应该记录 3 秒
    assert.deepStrictEqual(tickValues, [3]);
    assert.strictEqual(expireCount, 0);
    assert.strictEqual(clock.hasActiveTimers(), true);

    // 推进 1 秒
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [3, 2]);
    assert.strictEqual(expireCount, 0);
    assert.strictEqual(clock.hasActiveTimers(), true);

    // 推进 1 秒
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [3, 2, 1]);
    assert.strictEqual(expireCount, 0);
    assert.strictEqual(clock.hasActiveTimers(), true);

    // 推进 1 秒，到期：应触发 onTick(0) 和 onExpire，并立即停止定时器
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [3, 2, 1, 0]);
    assert.strictEqual(expireCount, 1);
    assert.strictEqual(clock.hasActiveTimers(), false, 'Timer should stop immediately after expiry');

    // 再次推进时钟，不应再有新的 tick（定时器已停止）
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [3, 2, 1, 0], 'No more ticks after expiry');
    assert.strictEqual(expireCount, 1, 'onExpire invoked exactly once');

    // 清理后定时器应仍然停止（幂等）
    cleanup();
    assert.strictEqual(clock.hasActiveTimers(), false);

    // 再次清理（幂等检查）
    cleanup();
    assert.strictEqual(clock.hasActiveTimers(), false);
  });

  it('early cleanup stops timer immediately and is idempotent', () => {
    const clock = new FakeClock();
    const tickValues = [];
    let expireCount = 0;

    const cleanup = createCountdown(
      5,
      {
        onTick: (remaining) => tickValues.push(remaining),
        onExpire: () => expireCount++,
      },
      clock
    );

    assert.deepStrictEqual(tickValues, [5]);
    assert.strictEqual(clock.hasActiveTimers(), true);

    // 提前清理
    cleanup();
    assert.strictEqual(clock.hasActiveTimers(), false);

    // 推进时钟，不应再有新的 tick
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [5], 'No ticks after early cleanup');
    assert.strictEqual(expireCount, 0, 'onExpire not invoked after early cleanup');

    // 再次清理（幂等）
    cleanup();
    assert.strictEqual(clock.hasActiveTimers(), false);
  });

  it('handles durationSeconds <= 0 without leaving interval running', () => {
    const clock = new FakeClock();
    const tickValues = [];
    let expireCount = 0;

    const cleanup = createCountdown(
      0,
      {
        onTick: (remaining) => tickValues.push(remaining),
        onExpire: () => expireCount++,
      },
      clock
    );

    // 应立即触发 onTick(0) 和 onExpire，不启动定时器
    assert.deepStrictEqual(tickValues, [0]);
    assert.strictEqual(expireCount, 1);
    assert.strictEqual(clock.hasActiveTimers(), false, 'No interval for zero duration');

    // 推进时钟，不应再有变化
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [0]);
    assert.strictEqual(expireCount, 1);

    // 清理应安全（幂等）
    cleanup();
    assert.strictEqual(clock.hasActiveTimers(), false);
  });

  it('handles negative durationSeconds without leaving interval running', () => {
    const clock = new FakeClock();
    const tickValues = [];
    let expireCount = 0;

    const cleanup = createCountdown(
      -5,
      {
        onTick: (remaining) => tickValues.push(remaining),
        onExpire: () => expireCount++,
      },
      clock
    );

    // 应立即触发 onTick(0) 和 onExpire，不启动定时器
    assert.deepStrictEqual(tickValues, [0]);
    assert.strictEqual(expireCount, 1);
    assert.strictEqual(clock.hasActiveTimers(), false, 'No interval for negative duration');

    // 推进时钟，不应再有变化
    clock.advance(1000);
    assert.deepStrictEqual(tickValues, [0]);
    assert.strictEqual(expireCount, 1);

    cleanup();
  });
});
