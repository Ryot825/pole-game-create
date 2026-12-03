import Phaser from 'phaser';
import { FONT_FAMILY } from '../config/layout';
import { dialog, wrapText } from './dialog';

const MAX_COLS = 18; // 1 行の最大文字数（全角）
const CHAR_MS = 28; // 1 文字を表示する間隔

/** 画面下（操作パッドのすぐ上）に出る会話ウィンドウ */
export class DialogBox {
  private container: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Text;
  private nameTag: Phaser.GameObjects.Text;
  private nameBg: Phaser.GameObjects.Graphics;
  private arrow: Phaser.GameObjects.Triangle;
  private fullText = '';
  private shown = 0;
  private elapsed = 0;

  constructor(
    scene: Phaser.Scene,
    bottom: number,
    width: number,
  ) {
    const margin = 16;
    const h = 230;
    const top = bottom - h - margin;
    const w = width - margin * 2;

    const bg = scene.add.graphics();
    bg.fillStyle(0x222034, 1).fillRoundedRect(margin - 6, top - 6, w + 12, h + 12, 22);
    bg.fillStyle(0xffffff, 1).fillRoundedRect(margin, top, w, h, 16);

    this.nameBg = scene.add.graphics();
    this.nameTag = scene.add
      .text(margin + 30, top - 2, '', { fontFamily: FONT_FAMILY, fontSize: '28px', color: '#ffffff' })
      .setOrigin(0, 1)
      .setResolution(2);

    this.body = scene.add
      .text(margin + 30, top + 26, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '36px',
        color: '#222034',
        lineSpacing: 14,
      })
      .setResolution(2);

    this.arrow = scene.add.triangle(margin + w - 40, top + h - 34, 0, 0, 28, 0, 14, 18, 0xd83a3a).setOrigin(0.5);
    scene.tweens.add({ targets: this.arrow, y: '+=8', duration: 400, yoyo: true, repeat: -1 });

    this.container = scene.add.container(0, 0, [bg, this.nameBg, this.nameTag, this.body, this.arrow]);
    this.container.setVisible(false);

    dialog.subscribe((state) => {
      this.container.setVisible(state.open);
      if (!state.open) return;
      this.fullText = wrapText(state.page, MAX_COLS);
      this.shown = 0;
      this.elapsed = 0;
      this.body.setText('');
      this.arrow.setVisible(false);
      this.setSpeaker(state.speaker, margin, top);
    });
  }

  get isTyping(): boolean {
    return this.shown < [...this.fullText].length;
  }

  /** 文字送りを最後まで一気に表示する */
  finishTyping(): void {
    this.shown = [...this.fullText].length;
    this.body.setText(this.fullText);
    this.arrow.setVisible(true);
  }

  update(delta: number): void {
    if (!this.container.visible || !this.isTyping) return;
    this.elapsed += delta;
    const chars = [...this.fullText];
    const target = Math.min(chars.length, Math.floor(this.elapsed / CHAR_MS));
    if (target !== this.shown) {
      this.shown = target;
      this.body.setText(chars.slice(0, target).join(''));
      if (!this.isTyping) this.arrow.setVisible(true);
    }
  }

  private setSpeaker(name: string | undefined, margin: number, top: number): void {
    this.nameBg.clear();
    this.nameTag.setText(name ?? '');
    if (!name) return;
    const w = this.nameTag.width + 36;
    this.nameBg.fillStyle(0x222034, 1).fillRoundedRect(margin + 12, top - 48, w, 52, { tl: 14, tr: 14, bl: 0, br: 0 });
    this.nameTag.setPosition(margin + 30, top - 4);
  }
}
