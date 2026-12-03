import Phaser from 'phaser';
import { controls, Button } from '../input/Controls';
import { Direction } from '../input/direction';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { VirtualPad } from '../ui/VirtualPad';
import { DialogBox } from '../ui/DialogBox';
import { dialog } from '../ui/dialog';

const KEY_DIRS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};
const KEY_BUTTONS: Record<string, Button> = {
  KeyZ: 'A',
  Enter: 'A',
  Space: 'A',
  KeyX: 'B',
  Escape: 'B',
  Backspace: 'B',
};

/** 画面下部の操作パッドと、短いお知らせ表示を担当する。ほかのシーンの上に常に重ねて表示する。 */
export class UIScene extends Phaser.Scene {
  private toastText?: Phaser.GameObjects.Text;
  private toastTimer?: Phaser.Time.TimerEvent;
  private dialogBox?: DialogBox;
  private mapName?: Phaser.GameObjects.Container;
  private mapNameText?: Phaser.GameObjects.Text;
  private mapNameBg?: Phaser.GameObjects.Graphics;

  constructor() {
    super('UIScene');
  }

  create(): void {
    const { width, height } = this.scale;
    const padTop = height - PAD_AREA_HEIGHT;
    new VirtualPad(this, padTop, width, PAD_AREA_HEIGHT);

    // PC での確認用キーボード操作
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      if (KEY_DIRS[e.code]) controls.keyDown(KEY_DIRS[e.code]);
      if (KEY_BUTTONS[e.code] && !e.repeat) controls.buttonDown(KEY_BUTTONS[e.code]);
    });
    this.input.keyboard?.on('keyup', (e: KeyboardEvent) => {
      if (KEY_DIRS[e.code]) controls.keyUp(KEY_DIRS[e.code]);
      if (KEY_BUTTONS[e.code]) controls.buttonUp(KEY_BUTTONS[e.code]);
    });

    this.toastText = this.add
      .text(width / 2, padTop - 24, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '30px',
        color: '#ffffff',
        backgroundColor: '#000000aa',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5, 1)
      .setResolution(2)
      .setVisible(false);

    this.game.events.on('ui:toast', this.showToast, this);

    this.dialogBox = new DialogBox(this, padTop, width);

    // マップに入ったときの地名表示
    const nameBg = (this.mapNameBg = this.add.graphics());
    this.mapNameText = this.add
      .text(24, 38, '', { fontFamily: FONT_FAMILY, fontSize: '34px', color: '#ffffff' })
      .setOrigin(0, 0.5)
      .setResolution(2);
    this.mapName = this.add.container(20, -100, [nameBg, this.mapNameText]);
    this.game.events.on('ui:mapname', this.showMapName, this);
  }

  update(_time: number, delta: number): void {
    if (!this.dialogBox) return;
    this.dialogBox.update(delta);
    if (!dialog.isOpen) return;
    // 会話中は A / B で文字送り・ページ送り
    if (controls.consume('A') || controls.consume('B')) {
      if (this.dialogBox.isTyping) this.dialogBox.finishTyping();
      else dialog.next();
    }
  }

  private showMapName(name: string): void {
    if (!this.mapName || !this.mapNameText) return;
    this.mapNameText.setText(name);
    this.mapNameBg?.clear().fillStyle(0x222034, 0.85).fillRoundedRect(0, 0, this.mapNameText.width + 48, 76, 14);
    this.tweens.killTweensOf(this.mapName);
    this.mapName.y = -100;
    this.tweens.chain({
      targets: this.mapName,
      tweens: [
        { y: 20, duration: 250, ease: 'Quad.easeOut' },
        { y: -100, duration: 250, delay: 1400, ease: 'Quad.easeIn' },
      ],
    });
  }

  showToast(message: string): void {
    if (!this.toastText) return;
    this.toastText.setText(message).setVisible(true);
    this.toastTimer?.remove();
    this.toastTimer = this.time.delayedCall(1600, () => this.toastText?.setVisible(false));
  }
}
