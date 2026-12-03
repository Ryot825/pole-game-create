export type Direction = 'up' | 'down' | 'left' | 'right';

export const DIR_VECTORS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/**
 * 十字キー中心からの指の位置 (dx, dy) を 4 方向に変換する。
 * 中心付近（deadZone 以内）は「入力なし」とする。
 */
export function directionFromVector(dx: number, dy: number, deadZone: number): Direction | null {
  if (Math.hypot(dx, dy) < deadZone) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/**
 * 押されている方向を「後から押したものを優先」で管理する。
 * キーボードで ← を押したまま ↑ を押したら ↑、↑ を離したら ← に戻る、という挙動になる。
 */
export class DirectionStack {
  private stack: Direction[] = [];

  press(dir: Direction): void {
    this.release(dir);
    this.stack.push(dir);
  }

  release(dir: Direction): void {
    this.stack = this.stack.filter((d) => d !== dir);
  }

  clear(): void {
    this.stack = [];
  }

  current(): Direction | null {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  }
}
