import { Direction, DirectionStack } from './direction';

export type Button = 'A' | 'B';

/**
 * タッチパッドとキーボードの入力を 1 か所にまとめる。
 * ゲームのシーンは入力元を気にせず、ここだけを見ればよい。
 */
export class Controls {
  private keyDirs = new DirectionStack();
  private padDir: Direction | null = null;
  private held = new Set<Button>();
  private pressedQueue: Button[] = [];

  /** 今押されている方向（パッド優先） */
  get direction(): Direction | null {
    return this.padDir ?? this.keyDirs.current();
  }

  setPadDirection(dir: Direction | null): void {
    this.padDir = dir;
  }

  keyDown(dir: Direction): void {
    this.keyDirs.press(dir);
  }

  keyUp(dir: Direction): void {
    this.keyDirs.release(dir);
  }

  buttonDown(button: Button): void {
    if (!this.held.has(button)) this.pressedQueue.push(button);
    this.held.add(button);
  }

  buttonUp(button: Button): void {
    this.held.delete(button);
  }

  isHeld(button: Button): boolean {
    return this.held.has(button);
  }

  /** ボタンが「押された瞬間」があれば 1 回分を消費して true を返す */
  consume(button: Button): boolean {
    const i = this.pressedQueue.indexOf(button);
    if (i === -1) return false;
    this.pressedQueue.splice(i, 1);
    return true;
  }

  /** 新しいメッセージやメニューを出すとき、それより前に押されたボタンを捨てる（押しっぱなしの状態は残す） */
  clearPresses(): void {
    this.pressedQueue = [];
  }

  /** シーン切り替え時などに、残っている入力を捨てる */
  reset(): void {
    this.keyDirs.clear();
    this.padDir = null;
    this.held.clear();
    this.pressedQueue = [];
  }
}

/** ゲーム全体で共有する入力 */
export const controls = new Controls();
