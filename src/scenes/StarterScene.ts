import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { SPECIES, STARTERS } from '../data/takemon';
import { TYPE_COLORS, TYPE_NAMES } from '../data/types';
import { ask, dialog, wrapText } from '../ui/dialog';

export interface StarterSceneData {
  onDone: (speciesId: string) => void;
}

/** 最初の相棒（りくもん／りつもん）を選ぶ画面。マップ画面の上に重ねて表示する */
export class StarterScene extends Phaser.Scene {
  private onDone!: (speciesId: string) => void;
  private selected = 0;
  private cards: Phaser.GameObjects.Container[] = [];
  private frames: Phaser.GameObjects.Graphics[] = [];
  private desc!: Phaser.GameObjects.Text;
  private confirming = false;
  private lastDir: string | null = null;

  constructor() {
    super('StarterScene');
  }

  init(data: StarterSceneData): void {
    this.onDone = data.onDone;
    this.selected = 0;
    this.cards = [];
    this.frames = [];
    this.confirming = false;
    this.lastDir = controls.direction;
  }

  create(): void {
    const { width, height } = this.scale;
    const viewH = height - PAD_AREA_HEIGHT;
    const text = (x: number, y: number, s: string, size: number, color = '#ffffff') =>
      this.add.text(x, y, s, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setResolution(2);

    this.add.rectangle(0, 0, width, viewH, 0x14200f, 0.92).setOrigin(0);
    text(width / 2, 50, 'あいぼうを えらぼう', 46, '#ffe066').setOrigin(0.5, 0);

    const cardW = 310;
    const cardH = 400;
    const cardY = 140;
    STARTERS.forEach((id, i) => {
      const sp = SPECIES[id];
      const x = width / 2 + (i === 0 ? -cardW / 2 - 14 : cardW / 2 + 14);
      const frame = this.add.graphics();
      const typeColor = TYPE_COLORS[sp.type];
      const badge = this.add.graphics();
      badge.fillStyle(typeColor, 1).fillRoundedRect(-70, 300, 140, 46, 23);
      const card = this.add.container(x, cardY, [
        frame,
        this.add.image(0, 150, `takemon-${id}`).setScale(7),
        text(0, 250, sp.name, 40, '#222034').setOrigin(0.5, 0),
        badge,
        text(0, 323, TYPE_NAMES[sp.type], 28).setOrigin(0.5),
      ]);
      card.setSize(cardW, cardH);
      card.setInteractive(new Phaser.Geom.Rectangle(-cardW / 2, 0, cardW, cardH), Phaser.Geom.Rectangle.Contains);
      card.on('pointerdown', () => {
        if (this.confirming) return;
        if (this.selected === i) this.confirm();
        else this.select(i);
      });
      this.cards.push(card);
      this.frames.push(frame);
    });

    this.desc = text(width / 2, cardY + cardH + 30, '', 30).setOrigin(0.5, 0).setAlign('center').setLineSpacing(10);
    text(width / 2, viewH - 60, '◀ ▶ で えらんで　A で きめる', 28, '#b8d0b0').setOrigin(0.5);

    this.select(0);
  }

  update(): void {
    if (this.confirming || dialog.isOpen) return;
    const dir = controls.direction;
    if (dir !== this.lastDir) {
      if (dir === 'left') this.select(0);
      if (dir === 'right') this.select(1);
    }
    this.lastDir = dir;
    if (controls.consume('A')) this.confirm();
    controls.consume('B'); // ここでは B は何もしない
  }

  private select(i: number): void {
    this.selected = i;
    this.frames.forEach((g, k) => {
      const on = k === i;
      g.clear();
      g.fillStyle(on ? 0xffe066 : 0x3a4a34, 1).fillRoundedRect(-161, -6, 322, 412, 26);
      g.fillStyle(0xf8f4e8, 1).fillRoundedRect(-150, 6, 300, 388, 20);
      this.cards[k].setScale(on ? 1 : 0.92).setAlpha(on ? 1 : 0.75);
    });
    const sp = SPECIES[STARTERS[i]];
    this.desc.setText(wrapText(sp.description, 20));
    this.tweens.killTweensOf(this.cards[i].list[1]);
    this.tweens.add({ targets: this.cards[i].list[1], y: 140, duration: 160, yoyo: true });
  }

  private async confirm(): Promise<void> {
    if (this.confirming) return;
    this.confirming = true;
    const sp = SPECIES[STARTERS[this.selected]];
    const choice = await ask([`${TYPE_NAMES[sp.type]}タイプの ${sp.name}に きめる？`], ['はい', 'いいえ']);
    if (choice === 0) {
      this.scene.stop();
      this.onDone(sp.id);
      return;
    }
    this.confirming = false;
    this.lastDir = controls.direction;
  }
}
