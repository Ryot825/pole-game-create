import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { DIR_VECTORS, Direction } from '../input/direction';
import { PAD_AREA_HEIGHT, TILE_SIZE, WORLD_ZOOM } from '../config/layout';

/**
 * 土台の動作確認用フィールド。
 * 十字キーで 1 マスずつ歩き、竹（T）には入れない。A/B を押すとお知らせが出る。
 * M2 で本番のマップ（街・草むら）と WorldScene に置き換える。
 *
 * 記号: T=竹(通れない) .=草地 ,=草むら ==道 *=花
 */
const MAP = [
  'TTTTTTTTTTTTTTTTTTTT',
  'T..........,,,,,,,.T',
  'T.*........,,,,,,,.T',
  'T..........,,,,,,,.T',
  'T....==========....T',
  'T....=........=....T',
  'T.TT.=..*.....=..*.T',
  'T.TT.=........=....T',
  'T....=...TT...=....T',
  'T....=...TT...=....T',
  'T....==========....T',
  'T........=.........T',
  'T,,,,....=....*....T',
  'T,,,,....=.........T',
  'T,,,,....=......TT.T',
  'T........=......TT.T',
  'T..*.....=.........T',
  'T........=.....*...T',
  'T........=.........T',
  'TTTTTTTTTTTTTTTTTTTT',
];

const TILE_TEXTURES: Record<string, string> = {
  T: 'tile-bamboo',
  '.': 'tile-grass',
  ',': 'tile-tallgrass',
  '=': 'tile-path',
  '*': 'tile-flower',
};
const BLOCKING = new Set(['T']);
const STEP_MS = 180;

export class FieldTestScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Sprite;
  private tileX = 9;
  private tileY = 12;
  private facing: Direction = 'down';
  private moving = false;
  private stepCount = 0;

  constructor() {
    super('FieldTestScene');
  }

  create(): void {
    const { width, height } = this.scale;
    this.moving = false;

    MAP.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        this.add.image(x * TILE_SIZE, y * TILE_SIZE, TILE_TEXTURES[ch]).setOrigin(0);
      });
    });

    this.player = this.add.sprite(0, 0, 'trainer-down');
    this.placePlayer();

    const cam = this.cameras.main;
    cam.setViewport(0, 0, width, height - PAD_AREA_HEIGHT);
    cam.setZoom(WORLD_ZOOM);
    cam.setRoundPixels(true);
    cam.setBounds(0, 0, MAP[0].length * TILE_SIZE, MAP.length * TILE_SIZE);
    cam.startFollow(this.player, true);
    cam.setBackgroundColor('#000000');
    cam.fadeIn(300);

    this.toast('テストフィールド：十字キーで歩いてみよう');
  }

  update(): void {
    if (controls.consume('A')) this.toast(`Aボタン：しらべる（${dirLabel(this.facing)}を向いている）`);
    if (controls.consume('B')) this.toast('Bボタン：メニュー（あとで実装）');

    if (this.moving) return;
    const dir = controls.direction;
    if (dir) this.tryMove(dir);
  }

  private tryMove(dir: Direction): void {
    this.setFacing(dir);
    const v = DIR_VECTORS[dir];
    const nx = this.tileX + v.x;
    const ny = this.tileY + v.y;
    const tile = MAP[ny]?.[nx];
    if (tile === undefined || BLOCKING.has(tile)) return;

    this.moving = true;
    this.tileX = nx;
    this.tileY = ny;
    this.stepCount++;
    // 歩いている感じを出すため、上下向きは 1 歩ごとに左右反転する
    if (dir === 'up' || dir === 'down') this.player.setFlipX(this.stepCount % 2 === 0);

    this.tweens.add({
      targets: this.player,
      x: nx * TILE_SIZE + TILE_SIZE / 2,
      y: ny * TILE_SIZE + TILE_SIZE / 2,
      duration: STEP_MS,
      onComplete: () => {
        this.moving = false;
        if (tile === ',') this.toast('ガサガサ…（ここで野生のタケモンが出る予定）');
      },
    });
  }

  private setFacing(dir: Direction): void {
    this.facing = dir;
    const key = dir === 'left' || dir === 'right' ? 'trainer-right' : `trainer-${dir}`;
    this.player.setTexture(key);
    this.player.setFlipX(dir === 'left');
  }

  private placePlayer(): void {
    this.player.setPosition(this.tileX * TILE_SIZE + TILE_SIZE / 2, this.tileY * TILE_SIZE + TILE_SIZE / 2);
  }

  private toast(message: string): void {
    this.game.events.emit('ui:toast', message);
  }
}

function dirLabel(dir: Direction): string {
  return { up: '上', down: '下', left: '左', right: '右' }[dir];
}
