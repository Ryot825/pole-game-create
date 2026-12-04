import Phaser from 'phaser';
import { FONT_FAMILY } from '../config/layout';
import { dialog, DialogState, wrapText } from './dialog';
import { controls } from '../input/Controls';

const MAX_COLS = 18; // 1 行の最大文字数（全角）
const CHAR_MS = 28; // 1 文字を表示する間隔

/** 画面下（操作パッドのすぐ上）に出る会話ウィンドウ */
export class DialogBox {
  private container: Phaser.GameObjects.Container;
  private body: Phaser.GameObjects.Text;
  private nameTag: Phaser.GameObjects.Text;
  private nameBg: Phaser.GameObjects.Graphics;
  private arrow: Phaser.GameObjects.Triangle;
  private choiceBox: Phaser.GameObjects.Container;
  private choiceBg: Phaser.GameObjects.Graphics;
  private choiceTexts: Phaser.GameObjects.Text[] = [];
  private cursorMark: Phaser.GameObjects.Text;
  private choices?: string[];
  private layout: { right: number; top: number };
  private fullText = '';
  private shown = 0;
  private elapsed = 0;

  constructor(
    private scene: Phaser.Scene,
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

    // 選択肢（会話ウィンドウの右上に出す）
    this.layout = { right: margin + w, top };
    this.choiceBg = scene.add.graphics();
    this.cursorMark = scene.add
      .text(0, 0, '▶', { fontFamily: FONT_FAMILY, fontSize: '32px', color: '#d83a3a' })
      .setOrigin(0, 0.5)
      .setResolution(2);
    this.choiceBox = scene.add.container(0, 0, [this.choiceBg, this.cursorMark]).setVisible(false);

    let lastPage = '';
    dialog.subscribe((state) => {
      this.container.setVisible(state.open);
      if (!state.open) {
        this.choiceBox.setVisible(false);
        lastPage = '';
        return;
      }
      // カーソル移動だけのときは文字送りをやり直さない
      if (state.page !== lastPage) {
        // アニメーション中などに押されたボタンで読み飛ばさない
        controls.clearPresses();
        this.fullText = wrapText(state.page, MAX_COLS);
        this.shown = 0;
        this.elapsed = 0;
        this.body.setText('');
        this.arrow.setVisible(false);
        this.setSpeaker(state.speaker, margin, top);
      }
      lastPage = state.page;
      this.updateChoices(state);
    });
  }

  /** 選択肢を出しているか（文字送りが終わってから表示する） */
  get showingChoices(): boolean {
    return this.choiceBox.visible;
  }

  /** タップで選択肢を選んだときの番号（当たっていなければ -1） */
  choiceAt(x: number, y: number): number {
    if (!this.choiceBox.visible) return -1;
    return this.choiceTexts.findIndex((t) => {
      const b = t.getBounds();
      return x >= b.x - 60 && x <= b.right + 40 && y >= b.y - 14 && y <= b.bottom + 14;
    });
  }

  private updateChoices(state: DialogState): void {
    if (!state.choices) {
      this.choices = undefined;
      this.choiceBox.setVisible(false);
      return;
    }
    if (this.choices !== state.choices) {
      this.choices = state.choices;
      for (const t of this.choiceTexts) t.destroy();
      this.choiceTexts = state.choices.map((c, i) =>
        this.scene.add
          .text(0, 40 + i * 64, c, { fontFamily: FONT_FAMILY, fontSize: '36px', color: '#222034' })
          .setOrigin(0, 0.5)
          .setResolution(2),
      );
      this.choiceBox.add(this.choiceTexts);
      // ながい せんたくし（タケモンの いちらん など）は 画面の ひだりはしから はみださないよう 文字を ちいさく する
      const maxW = this.layout.right - 20;
      for (let size = 34; Math.max(...this.choiceTexts.map((t) => t.width)) + 110 > maxW && size >= 20; size -= 2) {
        for (const t of this.choiceTexts) t.setFontSize(size);
      }
      const w = Math.max(...this.choiceTexts.map((t) => t.width)) + 110;
      const h = state.choices.length * 64 + 16;
      this.choiceBg.clear();
      this.choiceBg.fillStyle(0x222034, 1).fillRoundedRect(-6, -6, w + 12, h + 12, 20);
      this.choiceBg.fillStyle(0xffffff, 1).fillRoundedRect(0, 0, w, h, 14);
      for (const t of this.choiceTexts) t.x = 64;
      this.choiceBox.setPosition(this.layout.right - w, this.layout.top - h - 24);
    }
    this.cursorMark.setPosition(22, 40 + state.cursor * 64);
    this.choiceBox.setVisible(!this.isTyping);
  }

  get isTyping(): boolean {
    return this.shown < [...this.fullText].length;
  }

  /** 文字送りを最後まで一気に表示する */
  finishTyping(): void {
    this.shown = [...this.fullText].length;
    this.body.setText(this.fullText);
    this.onTypingDone();
  }

  private onTypingDone(): void {
    if (this.choices) this.choiceBox.setVisible(true);
    else this.arrow.setVisible(true);
  }

  update(delta: number): void {
    if (!this.container.visible || !this.isTyping) return;
    this.elapsed += delta;
    const chars = [...this.fullText];
    const target = Math.min(chars.length, Math.floor(this.elapsed / CHAR_MS));
    if (target !== this.shown) {
      this.shown = target;
      this.body.setText(chars.slice(0, target).join(''));
      if (!this.isTyping) this.onTypingDone();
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
