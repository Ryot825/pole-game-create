import Phaser from 'phaser';
import { controls, Button } from '../input/Controls';
import { Direction, directionFromVector } from '../input/direction';
import { FONT_FAMILY } from '../config/layout';

interface Circle {
  x: number;
  y: number;
  r: number;
}

const DPAD_ARM = 100; // 十字キーの腕の長さ（中心から）
const DPAD_WIDTH = 84; // 十字キーの腕の太さ
const DPAD_TOUCH_RADIUS = 200; // 十字キーとして反応する範囲
const DPAD_DEAD_ZONE = 22; // 中心付近は入力なし

/**
 * 画面下部の仮想十字キーと A/B ボタン。
 * 複数の指で同時に操作できる（十字キーで歩きながら A を押す等）。
 */
export class VirtualPad {
  private gfx: Phaser.GameObjects.Graphics;
  private dpad: Circle;
  private buttons: Record<Button, Circle>;

  private dpadPointerId: number | null = null;
  private dpadDir: Direction | null = null;
  private buttonPointers = new Map<number, Button>();

  constructor(
    scene: Phaser.Scene,
    private top: number,
    width: number,
    height: number,
  ) {
    const midY = top + height / 2;
    this.dpad = { x: 190, y: midY, r: DPAD_TOUCH_RADIUS };
    this.buttons = {
      A: { x: width - 120, y: midY - 60, r: 76 },
      B: { x: width - 270, y: midY + 60, r: 66 },
    };

    // 背景パネル
    const bg = scene.add.graphics();
    bg.fillStyle(0x23331f, 1).fillRect(0, top, width, height);
    bg.fillStyle(0x3d5a34, 1).fillRect(0, top, width, 6);

    this.gfx = scene.add.graphics();

    for (const b of ['A', 'B'] as const) {
      const c = this.buttons[b];
      scene.add
        .text(c.x, c.y, b, { fontFamily: FONT_FAMILY, fontSize: '56px', color: '#ffffff', fontStyle: 'bold' })
        .setOrigin(0.5)
        .setResolution(2);
    }

    scene.input.addPointer(3);
    scene.input.on('pointerdown', this.onDown, this);
    scene.input.on('pointermove', this.onMove, this);
    scene.input.on('pointerup', this.onUp, this);
    scene.input.on('pointerupoutside', this.onUp, this);
    scene.game.events.on(Phaser.Core.Events.BLUR, this.releaseAll, this);

    this.draw();
  }

  private onDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.y < this.top) return;

    if (dist(pointer, this.dpad) <= this.dpad.r && pointer.x < this.buttons.B.x - this.buttons.B.r) {
      this.dpadPointerId = pointer.id;
      this.updateDpad(pointer);
      return;
    }
    for (const b of ['A', 'B'] as const) {
      const c = this.buttons[b];
      if (dist(pointer, c) <= c.r + 24) {
        this.buttonPointers.set(pointer.id, b);
        controls.buttonDown(b);
        this.draw();
        return;
      }
    }
  }

  private onMove(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.dpadPointerId) this.updateDpad(pointer);
  }

  private onUp(pointer: Phaser.Input.Pointer): void {
    if (pointer.id === this.dpadPointerId) {
      this.dpadPointerId = null;
      this.setDpadDir(null);
    }
    const b = this.buttonPointers.get(pointer.id);
    if (b) {
      this.buttonPointers.delete(pointer.id);
      if (![...this.buttonPointers.values()].includes(b)) controls.buttonUp(b);
      this.draw();
    }
  }

  private releaseAll(): void {
    this.dpadPointerId = null;
    this.setDpadDir(null);
    for (const b of this.buttonPointers.values()) controls.buttonUp(b);
    this.buttonPointers.clear();
    this.draw();
  }

  private updateDpad(pointer: Phaser.Input.Pointer): void {
    this.setDpadDir(directionFromVector(pointer.x - this.dpad.x, pointer.y - this.dpad.y, DPAD_DEAD_ZONE));
  }

  private setDpadDir(dir: Direction | null): void {
    if (dir === this.dpadDir) return;
    this.dpadDir = dir;
    controls.setPadDirection(dir);
    this.draw();
  }

  private draw(): void {
    const g = this.gfx;
    const { x, y } = this.dpad;
    g.clear();

    // 十字キー
    const half = DPAD_WIDTH / 2;
    g.fillStyle(0x111a10, 1);
    g.fillRoundedRect(x - half - 6, y - DPAD_ARM - 6, DPAD_WIDTH + 12, DPAD_ARM * 2 + 12, 18);
    g.fillRoundedRect(x - DPAD_ARM - 6, y - half - 6, DPAD_ARM * 2 + 12, DPAD_WIDTH + 12, 18);
    g.fillStyle(0x4a4f5a, 1);
    g.fillRoundedRect(x - half, y - DPAD_ARM, DPAD_WIDTH, DPAD_ARM * 2, 14);
    g.fillRoundedRect(x - DPAD_ARM, y - half, DPAD_ARM * 2, DPAD_WIDTH, 14);

    // 押している方向を明るく
    if (this.dpadDir) {
      g.fillStyle(0x9aa3b5, 1);
      const arm = DPAD_ARM - half;
      if (this.dpadDir === 'up') g.fillRoundedRect(x - half, y - DPAD_ARM, DPAD_WIDTH, arm, 14);
      if (this.dpadDir === 'down') g.fillRoundedRect(x - half, y + half, DPAD_WIDTH, arm, 14);
      if (this.dpadDir === 'left') g.fillRoundedRect(x - DPAD_ARM, y - half, arm, DPAD_WIDTH, 14);
      if (this.dpadDir === 'right') g.fillRoundedRect(x + half, y - half, arm, DPAD_WIDTH, 14);
    }

    // 矢印
    g.fillStyle(0x2a2e36, 1);
    const t = 18;
    const a = DPAD_ARM - 30;
    g.fillTriangle(x, y - a - t, x - t, y - a + t / 2, x + t, y - a + t / 2);
    g.fillTriangle(x, y + a + t, x - t, y + a - t / 2, x + t, y + a - t / 2);
    g.fillTriangle(x - a - t, y, x - a + t / 2, y - t, x - a + t / 2, y + t);
    g.fillTriangle(x + a + t, y, x + a - t / 2, y - t, x + a - t / 2, y + t);

    // A / B ボタン
    const colors: Record<Button, [number, number]> = { A: [0xd83a3a, 0xff7a7a], B: [0x3a6fd8, 0x7aa6ff] };
    for (const b of ['A', 'B'] as const) {
      const c = this.buttons[b];
      const pressed = controls.isHeld(b);
      g.fillStyle(0x111a10, 1).fillCircle(c.x, c.y + 6, c.r);
      g.fillStyle(pressed ? colors[b][1] : colors[b][0], 1).fillCircle(c.x, c.y + (pressed ? 4 : 0), c.r);
    }
  }
}

function dist(p: { x: number; y: number }, c: Circle): number {
  return Math.hypot(p.x - c.x, p.y - c.y);
}
