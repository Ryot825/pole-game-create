import { describe, expect, it } from 'vitest';
import { DirectionStack, directionFromVector } from '../src/input/direction';
import { Controls } from '../src/input/Controls';

describe('directionFromVector（十字キーの方向判定）', () => {
  it('中心付近は入力なし', () => {
    expect(directionFromVector(5, -5, 20)).toBeNull();
  });
  it('大きい方の軸で4方向を決める', () => {
    expect(directionFromVector(50, 10, 20)).toBe('right');
    expect(directionFromVector(-50, 10, 20)).toBe('left');
    expect(directionFromVector(10, 50, 20)).toBe('down');
    expect(directionFromVector(10, -50, 20)).toBe('up');
  });
});

describe('DirectionStack（後から押した方向を優先）', () => {
  it('押した順に上書きされ、離すと前の方向に戻る', () => {
    const s = new DirectionStack();
    s.press('left');
    s.press('up');
    expect(s.current()).toBe('up');
    s.release('up');
    expect(s.current()).toBe('left');
    s.release('left');
    expect(s.current()).toBeNull();
  });
});

describe('Controls', () => {
  it('パッドの方向がキーボードより優先される', () => {
    const c = new Controls();
    c.keyDown('left');
    expect(c.direction).toBe('left');
    c.setPadDirection('down');
    expect(c.direction).toBe('down');
    c.setPadDirection(null);
    expect(c.direction).toBe('left');
  });
  it('ボタンは押した瞬間を1回だけ消費できる', () => {
    const c = new Controls();
    c.buttonDown('A');
    c.buttonDown('A'); // 押しっぱなし中の重複は無視
    expect(c.isHeld('A')).toBe(true);
    expect(c.consume('A')).toBe(true);
    expect(c.consume('A')).toBe(false);
    c.buttonUp('A');
    expect(c.isHeld('A')).toBe(false);
  });
  it('clearPresses は押した瞬間だけ捨て、押しっぱなしは残す', () => {
    const c = new Controls();
    c.buttonDown('A');
    c.clearPresses();
    expect(c.consume('A')).toBe(false);
    expect(c.isHeld('A')).toBe(true);
  });
  it('reset で入力が全部消える', () => {
    const c = new Controls();
    c.keyDown('up');
    c.buttonDown('B');
    c.reset();
    expect(c.direction).toBeNull();
    expect(c.consume('B')).toBe(false);
  });
});
