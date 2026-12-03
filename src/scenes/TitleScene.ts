import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { newGame } from '../state/gameState';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';

export class TitleScene extends Phaser.Scene {
  private started = false;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.started = false;
    const { width, height } = this.scale;
    const viewH = height - PAD_AREA_HEIGHT;
    this.cameras.main.setBackgroundColor('#1b2a1b');

    // 背景の竹林
    for (let i = 0; i < 14; i++) {
      const x = (i * 57 + 20) % width;
      this.add
        .image(x, viewH - 40 - (i % 3) * 20, 'tile-bamboo')
        .setScale(6)
        .setAlpha(0.35 + (i % 3) * 0.15);
    }

    this.add
      .text(width / 2, viewH * 0.3, 'タケモン', {
        fontFamily: FONT_FAMILY,
        fontSize: '128px',
        fontStyle: 'bold',
        color: '#ffe066',
        stroke: '#2f6e25',
        strokeThickness: 16,
      })
      .setOrigin(0.5)
      .setResolution(2);

    this.add.image(width / 2, viewH * 0.52, 'trainer-down').setScale(10);

    const prompt = this.add
      .text(width / 2, viewH * 0.7, 'タップ または Aボタンで スタート', {
        fontFamily: FONT_FAMILY,
        fontSize: '34px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setResolution(2);
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 700, yoyo: true, repeat: -1 });

    this.add
      .text(width / 2, viewH * 0.79, 'v0.5 そだてる版', { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#8fb08a' })
      .setOrigin(0.5)
      .setResolution(2);

    // 画面上部のタップでも開始できる（iOS はユーザー操作があって初めて音が鳴らせる）
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < viewH) this.begin();
    });
  }

  update(): void {
    if (controls.consume('A')) this.begin();
  }

  private begin(): void {
    if (this.started) return;
    this.started = true;
    this.sound.unlock();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      controls.reset();
      newGame();
      this.scene.start('WorldScene');
    });
  }
}
