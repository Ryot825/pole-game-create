import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { FONT_FAMILY } from '../config/layout';

export interface GridItem {
  label: string;
  sub?: string;
  color?: number;
  disabled?: boolean;
}

/**
 * ボタンの ならび（ふつうは 2 列）（バトルのコマンド・技えらび）。
 * 十字キー＋A／B でも、タップでも選べる。choose() は選んだ番号（B なら -1）を返す。
 */
export class ButtonGrid {
  private container: Phaser.GameObjects.Container;
  private bgs: Phaser.GameObjects.Graphics[] = [];
  private cursor = 0;
  private lastDir: string | null;
  private resolve?: (i: number) => void;
  private cells: { x: number; y: number; w: number; h: number }[] = [];

  constructor(
    scene: Phaser.Scene,
    private items: GridItem[],
    rect: { x: number; y: number; w: number; h: number },
    private allowCancel: boolean,
    private colCount = 2,
  ) {
    const cols = this.colCount;
    const rows = Math.ceil(items.length / cols);
    const gap = 14;
    const w = (rect.w - gap * (cols - 1)) / cols;
    const h = (rect.h - gap * (rows - 1)) / rows;
    this.container = scene.add.container(0, 0);
    items.forEach((item, i) => {
      const x = rect.x + (i % cols) * (w + gap);
      const y = rect.y + Math.floor(i / cols) * (h + gap);
      this.cells.push({ x, y, w, h });
      const bg = scene.add.graphics();
      this.bgs.push(bg);
      const subLines = item.sub ? item.sub.split('\n').length : 0;
      const label = scene.add
        .text(x + w / 2, y + h / 2 - (subLines > 1 ? 23 : subLines ? 12 : 0), item.label, {
          fontFamily: FONT_FAMILY,
          fontSize: subLines > 1 ? '28px' : '34px',
          color: item.disabled ? '#9a9a9a' : '#222034',
        })
        .setOrigin(0.5)
        .setResolution(2);
      this.container.add([bg, label]);
      if (item.sub) {
        this.container.add(
          scene.add
            .text(x + w / 2, subLines > 1 ? y + h / 2 - 7 : y + h / 2 + 22, item.sub, {
              fontFamily: FONT_FAMILY,
              fontSize: subLines > 1 ? '18px' : '22px',
              color: '#5a5a6a',
              align: 'center',
              lineSpacing: -2,
            })
            .setOrigin(0.5, subLines > 1 ? 0 : 0.5)
            .setResolution(2),
        );
      }
      const zone = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
      zone.on('pointerdown', () => {
        if (item.disabled) return;
        this.cursor = i;
        this.draw();
        this.finish(i);
      });
      this.container.add(zone);
    });
    this.lastDir = controls.direction;
    controls.clearPresses();
    this.draw();
  }

  choose(): Promise<number> {
    return new Promise((resolve) => (this.resolve = resolve));
  }

  /** 毎フレーム呼ぶ（キー入力の処理） */
  update(): void {
    if (!this.resolve) return;
    const dir = controls.direction;
    if (dir && dir !== this.lastDir) {
      const n = this.items.length;
      const move = { left: -1, right: 1, up: -this.colCount, down: this.colCount }[dir];
      const next = this.cursor + move;
      if (next >= 0 && next < n) this.cursor = next;
      this.draw();
    }
    this.lastDir = dir;
    if (controls.consume('A') && !this.items[this.cursor].disabled) this.finish(this.cursor);
    else if (controls.consume('B') && this.allowCancel) this.finish(-1);
  }

  destroy(): void {
    this.container.destroy();
  }

  private finish(i: number): void {
    const r = this.resolve;
    this.resolve = undefined;
    r?.(i);
  }

  private draw(): void {
    this.items.forEach((item, i) => {
      const { x, y, w, h } = this.cells[i];
      const g = this.bgs[i];
      const on = i === this.cursor;
      g.clear();
      g.fillStyle(on ? 0xd83a3a : 0x222034, 1).fillRoundedRect(x - 4, y - 4, w + 8, h + 8, 18);
      g.fillStyle(item.disabled ? 0xe4e4e4 : on ? 0xfff3c8 : 0xffffff, 1).fillRoundedRect(x, y, w, h, 14);
      if (item.color !== undefined) g.fillStyle(item.color, 1).fillRoundedRect(x + 10, y + 12, 10, h - 24, 5);
    });
  }
}
