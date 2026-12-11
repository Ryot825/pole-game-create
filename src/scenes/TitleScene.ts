import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { newGame } from '../state/gameState';
import { loadGame, peekSave, SavePosition } from '../state/save';
import { startTestMode, testModeFromUrl, TEST_MODES } from '../state/testMode';
import { playMusic, unlockAudio, sfx, stopMusic } from '../audio/sound';
import { ButtonGrid } from '../ui/ButtonGrid';
import { ask } from '../ui/dialog';
import { MAPS } from '../world/maps';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { APP_VERSION } from '../version';

export class TitleScene extends Phaser.Scene {
  private started = false;
  private grid?: ButtonGrid;
  private prompt!: Phaser.GameObjects.Text;

  constructor() {
    super('TitleScene');
  }

  create(): void {
    this.started = false;
    this.grid = undefined;
    playMusic('title');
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
    // タケモンマスター（ずかんを ぜんぶ うめた）の ★
    const flags = peekSave()?.flags ?? [];
    if (flags.includes('takemonMaster')) {
      // レアも ぜんぶ つかまえると ★ が 2 つ
      const label = flags.includes('trueMaster') ? '★★ しんの タケモンマスター ★★' : '★ タケモンマスター ★';
      this.add
        .text(width / 2, viewH * 0.635, label, { fontFamily: FONT_FAMILY, fontSize: '34px', fontStyle: 'bold', color: '#ffe066', stroke: '#2f6e25', strokeThickness: 8 })
        .setOrigin(0.5)
        .setResolution(2);
    }

    const prompt = (this.prompt = this.add
      .text(width / 2, viewH * 0.7, 'タップ または Aボタンで スタート', {
        fontFamily: FONT_FAMILY,
        fontSize: '34px',
        color: '#ffffff',
      })
      .setOrigin(0.5)
      .setResolution(2));
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 700, yoyo: true, repeat: -1 });

    // テストモード（?test=…）の とき
    const test = testModeFromUrl();
    if (test) {
      this.add
        .text(width / 2, viewH * 0.75, `テストモード：${TEST_MODES[test].label}（セーブ されません）`, {
          fontFamily: FONT_FAMILY,
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#ffe066',
        })
        .setOrigin(0.5)
        .setResolution(2);
    }

    // バージョン（スタートの せつめいの した）
    this.add
      .text(width / 2, viewH * 0.8, `バージョン ${APP_VERSION}`, {
        fontFamily: FONT_FAMILY,
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#2f6e25',
        padding: { x: 14, y: 4 },
      })
      .setOrigin(0.5)
      .setResolution(2);

    // 画面上部のタップでも開始できる（iOS はユーザー操作があって初めて音が鳴らせる）
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < viewH) this.begin();
    });
  }

  update(): void {
    if (this.grid) {
      this.grid.update();
      return;
    }
    if (controls.consume('A')) this.begin();
  }

  private async begin(): Promise<void> {
    if (this.started) return;
    this.started = true;
    unlockAudio();
    playMusic('title');
    sfx('select');
    const test = testModeFromUrl();
    if (test) {
      this.startGame(startTestMode(test));
      return;
    }
    const save = peekSave();
    if (!save) {
      this.startGame(null);
      return;
    }
    // つづきから / さいしょから
    this.prompt.setVisible(false);
    const { width, height } = this.scale;
    const viewH = height - PAD_AREA_HEIGHT;
    const lead = save.party[0] ? `Lv${save.party[0].level}` : '';
    const sub = `${MAPS[save.position.mapId].name}${lead ? '　' + lead : ''}`;
    for (;;) {
      this.grid = new ButtonGrid(this, [{ label: 'つづきから', sub }, { label: 'さいしょから' }], { x: 24, y: viewH * 0.64, w: width - 48, h: 120 }, false);
      const i = await this.grid.choose();
      this.grid.destroy();
      this.grid = undefined;
      sfx('select');
      if (i === 0) {
        this.startGame(loadGame());
        return;
      }
      const ok = await ask(['さいしょから はじめると\nいままでの レポートは\nつぎに きろくしたとき きえます。', 'さいしょから はじめますか？'], ['はい', 'いいえ']);
      if (ok === 0) {
        this.startGame(null);
        return;
      }
    }
  }

  private startGame(pos: SavePosition | null): void {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    stopMusic();
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      controls.reset();
      if (pos) this.scene.start('WorldScene', pos);
      else {
        newGame();
        this.scene.start('WorldScene');
      }
    });
  }
}
