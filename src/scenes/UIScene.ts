import Phaser from 'phaser';
import { controls, Button } from '../input/Controls';
import { Direction } from '../input/direction';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { VirtualPad } from '../ui/VirtualPad';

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
  }

  showToast(message: string): void {
    if (!this.toastText) return;
    this.toastText.setText(message).setVisible(true);
    this.toastTimer?.remove();
    this.toastTimer = this.time.delayedCall(1600, () => this.toastText?.setVisible(false));
  }
}
