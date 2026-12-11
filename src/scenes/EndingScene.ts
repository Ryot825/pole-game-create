import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { playMusic } from '../audio/sound';
import { gameState, PLAYER_NAME } from '../state/gameState';
import { SPECIES } from '../data/takemon';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';

const CREDITS = [
  'タケモン',
  '',
  `${PLAYER_NAME}は どろぼうだんを たおし`,
  'つりびとの うみたけを とりもどした。',
  '',
  'そして あらぞう・あらごん・あらなみ・',
  'あらいそ・としお、',
  '5 人の ジムリーダーに かち',
  '5 つの バッジを てに いれた！',
  '',
  'たけりょう村から はじまった',
  'ちいさな ぼうけんは',
  'ここで いったん おわり。',
  '',
  'でも タケモンたちとの たびは',
  'まだまだ つづく……',
  '',
  '',
  '― とうじょう した タケモン ―',
  'りくもん  りつもん',
  'りくとーこんぐ  りつきーこんぐ',
  'ころもん  はっぱね  しずくも',
  'ひのたけ  ほむらん  ぴりたけ',
  'いなずもん  たけキング',
  'キングりょう  コタロー',
  'すみっこ  かわたけ',
  'もぐたけ  うみたけ',
  'ごろもん  おおはっぱね  あまぐもん',
  'すみごん  たきたけ  としぶー',
  'かえんりょう  りくぱんまん  りつぱんまん',
  'クイーンひと',
  '？？？',
  '',
  '― ジムリーダー ―',
  'あらぞう（たけのこジム）',
  'あらごん（すみやきジム）',
  'あらなみ（しおさいジム）',
  'あらいそ（うずしおジム）',
  'としお（いかずちじょう）',
  '',
  '― どろぼうだん ―',
  'ボス クロマル と したっぱたち',
  '',
  '',
  'おわり',
  '',
  'プレイしてくれて ありがとう！',
];

/** 5 つめの バッジ（いかずちバッジ）を もらったあとの エンディング */
/** だい 2 しょう（たけキング）の スタッフロール */
const CREDITS2 = [
  'タケモン だい 2 しょう',
  'ちくりんの おう',
  '',
  `${PLAYER_NAME}は くろたけだんを たおし`,
  'でんせつの ちくりんで',
  'たけキングに みとめられた。',
  '',
  'かれかけた ちくりんは みどりを とりもどし',
  'たけりょう村に また',
  'やさしい かぜが ふきはじめた。',
  '',
  '8 つの バッジを あつめた',
  `${PLAYER_NAME}と タケモンたちの たびは`,
  'でんせつに なった。',
  '',
  '',
  '― あたらしく とうじょう した タケモン ―',
  'ごろいし  ごろいわ  いわたけ',
  'ゆきたけ  つららたけ  こおりもん',
  'くろたけ',
  'たけキング',
  '',
  '― ジムリーダー ―',
  'あらいわ（ごつごつジム）',
  'あらゆき（ゆきみジム）',
  'あらたけ（たけのみやこジム）',
  '',
  '― くろたけだん ―',
  'ボス クロマル',
  'かんぶ フブキ と したっぱたち',
  '',
  '',
  'おわり……？',
  '',
  'プレイしてくれて ありがとう！',
];

/** しんの くろまく エンペラーりょうに かった あとの スタッフロール */
const CREDITS3 = [
  'タケモン だい 2 しょう',
  'ちくりんの おう ― しんの エンディング ―',
  '',
  'くろたけだんを うらで あやつって いた',
  'しんの くろまく エンペラーりょう。',
  '',
  `${PLAYER_NAME}は たけキング・たけクイーン・`,
  'たけジャック・RTドラゴンと たたかい',
  'たけの おうけに みとめられた。',
  '',
  'そして タケモンとの きずなで',
  'エンペラーりょうを うちやぶった。',
  '',
  'ちくりんは ほんとうの へいわを とりもどした。',
  '',
  '',
  '― たけの おうけ ―',
  'たけキング（でんせつの ちくりん）',
  'たけクイーン（こおりの ほこら）',
  'たけジャック（タケマウンテン）',
  'RTドラゴン（どうくつの おく）',
  '',
  '― しんの くろまく ―',
  'エンペラーりょう',
  'さいきょうの タケモン エンペラードラゴン',
  '',
  '',
  'ほんとうの おわり',
  '',
  'プレイしてくれて ありがとう！',
];

/** だい 3 しょう：でんどういり（チャンピオンに かった） */
/** だい 4 しょう：じょおう りえを たおした */
export const CREDITS5 = [
  'だい 4 しょう',
  'バンブーちほうの じょおう りえ',
  '',
  '',
  'りえの ぶか',
  'サンド',
  'フレア',
  'アクア',
  '',
  'じょおう',
  'りえ',
  '',
  '',
  'バンブーちほうの タケモンたちは',
  'それぞれの まちへ かえって いった',
  '',
  '「タケモンは もの では なく なかま」',
  '',
  '',
  'しろの てっぺんで',
  'エスパーあだが まって いる……',
  '',
  '',
  'プレイしてくれて ありがとう！',
];

const CREDITS4 = [
  'だい 3 しょう',
  'タケモンリーグ',
  '',
  '',
  'してんのう',
  'たけりつ',
  'たけりく',
  'たけりえ',
  'たけりょ',
  '',
  'チャンピオン',
  'Maxたけ',
  '',
  '',
  'リーグタワーの てんいんさん',
  '（と ゴーストたけ）',
  '',
  '',
  'あたらしい チャンピオン',
  'たけお',
  '',
  '',
  'でんどういり おめでとう！',
  '',
  'プレイしてくれて ありがとう！',
];

export interface EndingSceneData {
  /** 2 なら だい 2 しょうの エンディング */
  chapter?: number;
}

export class EndingScene extends Phaser.Scene {
  private chapter = 1;
  private canLeave = false;
  private leaving = false;

  constructor() {
    super('EndingScene');
  }

  init(data: EndingSceneData): void {
    this.chapter = data?.chapter === 5 ? 5 : data?.chapter === 4 ? 4 : data?.chapter === 3 ? 3 : data?.chapter === 2 ? 2 : 1;
  }

  create(): void {
    this.canLeave = false;
    this.leaving = false;
    controls.reset();
    playMusic('ending');
    const { width, height } = this.scale;
    const viewH = height - PAD_AREA_HEIGHT;
    const cam = this.cameras.main;
    cam.setBackgroundColor('#10203a');
    cam.fadeIn(800, 255, 255, 255);

    // 星
    for (let i = 0; i < 40; i++) {
      const star = this.add.rectangle((i * 97) % width, (i * 53) % viewH, 4, 4, 0xffffff).setAlpha(0.3 + (i % 4) * 0.15).setDepth(-2);
      this.tweens.add({ targets: star, alpha: 0.1, duration: 600 + (i % 5) * 200, yoyo: true, repeat: -1 });
    }

    this.add
      .text(width / 2, 70, this.chapter === 5 ? 'へいわが もどった！' : this.chapter === 4 ? 'でんどういり！' : this.chapter === 3 ? 'しんの エンディング！' : this.chapter === 2 ? 'でんせつ たっせい！' : 'おめでとう！', {
        fontFamily: FONT_FAMILY,
        fontSize: '64px',
        fontStyle: 'bold',
        color: '#ffe066',
        stroke: '#7a4a10',
        strokeThickness: 10,
      })
      .setOrigin(0.5)
      .setResolution(2);

    this.add
      .text(width / 2, 138, badgeText(gameState.badges), { fontFamily: FONT_FAMILY, fontSize: gameState.badges.length > 2 ? '21px' : '26px', align: 'center', color: '#ffe066' })
      .setOrigin(0.5)
      .setResolution(2);

    // 主人公と パーティ
    this.add.image(width / 2, 222, 'trainer-down').setScale(7);
    const party = gameState.party;
    const gap = Math.min(200, (width - 40) / Math.max(1, party.length));
    const nameSize = Math.min(22, Math.floor(gap / 7.2));
    party.forEach((mon, i) => {
      const x = width / 2 + (i - (party.length - 1) / 2) * gap;
      const img = this.add.image(x, 382, `takemon-${mon.species}`).setScale(3).setOrigin(0.5, 1);
      this.tweens.add({ targets: img, y: 370, duration: 400, yoyo: true, repeat: -1, delay: i * 120, ease: 'Sine.easeInOut' });
      this.add
        .text(x, 388, `${SPECIES[mon.species].name}\nLv${mon.level}`, { fontFamily: FONT_FAMILY, fontSize: `${nameSize}px`, color: '#ffffff', align: 'center' })
        .setOrigin(0.5, 0)
        .setResolution(2);
    });

    // 下から流れるスタッフロール
    const top = 450;
    const credits = this.add
      .text(width / 2, viewH, (this.chapter === 5 ? CREDITS5 : this.chapter === 4 ? CREDITS4 : this.chapter === 3 ? CREDITS3 : this.chapter === 2 ? CREDITS2 : CREDITS).join('\n'), {
        fontFamily: FONT_FAMILY,
        fontSize: '30px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 12,
      })
      .setOrigin(0.5, 0)
      .setResolution(2)
      .setDepth(-1);
    // 上の部分は 背景色の板で かくし、スタッフロールが その下に すべりこむ
    this.add.rectangle(0, 0, width, top, 0x10203a).setOrigin(0).setDepth(-0.5);
    this.add.rectangle(0, viewH, width, height - viewH, 0x10203a).setOrigin(0).setDepth(-0.5);
    const endY = top + (viewH - top) / 2 - credits.height + 60;
    this.tweens.add({
      targets: credits,
      y: endY,
      duration: Math.max(4000, (viewH - endY) * 13),
      onComplete: () => this.showPrompt(width, viewH),
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < viewH) this.leave();
    });
  }

  private showPrompt(width: number, viewH: number): void {
    this.canLeave = true;
    const t = this.add
      .text(width / 2, viewH - 40, 'Aボタンで タイトルへ', { fontFamily: FONT_FAMILY, fontSize: '28px', color: '#ffe066' })
      .setOrigin(0.5)
      .setResolution(2);
    this.tweens.add({ targets: t, alpha: 0.2, duration: 700, yoyo: true, repeat: -1 });
  }

  update(): void {
    if (controls.consume('A')) this.leave();
  }

  private leave(): void {
    if (!this.canLeave || this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      controls.reset();
      this.scene.start('TitleScene');
    });
  }
}

/** バッジの ならび（5 こまでは 3 こずつ、それより おおいと みじかい なまえで 4 こずつ） */
export function badgeText(badges: string[]): string {
  const many = badges.length > 5;
  const per = many ? 4 : 3;
  const names = badges.map((b) => `★${many ? b.replace(/バッジ$/, '') : b}`);
  const lines: string[] = [];
  for (let i = 0; i < names.length; i += per) lines.push(names.slice(i, i + per).join('  '));
  return lines.join('\n');
}
