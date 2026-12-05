import Phaser from 'phaser';
import { registerSW } from 'virtual:pwa-register';
import { GAME_WIDTH, computeGameHeight } from './config/layout';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { WorldScene } from './scenes/WorldScene';
import { StarterScene } from './scenes/StarterScene';
import { BattleScene } from './scenes/BattleScene';
import { EndingScene } from './scenes/EndingScene';
import { MenuScene } from './scenes/MenuScene';
import { DexScene } from './scenes/DexScene';
import { PvpScene } from './scenes/PvpScene';
import { UIScene } from './scenes/UIScene';
import { gameState } from './state/gameState';
import { unlockAudio } from './audio/sound';

const parent = document.getElementById('game')!;
const height = computeGameHeight(parent.clientWidth, parent.clientHeight);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent,
  backgroundColor: '#1b2a1b',
  // 文字をなめらかに表示するためアンチエイリアスは有効。ドット絵は個別に最近傍補間にしている
  antialias: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height,
  },
  input: { activePointers: 4 },
  // 音は src/audio で 自前で 鳴らす
  audio: { noAudio: true },
  // UIScene は最後に置き、常にいちばん手前に描画する
  scene: [BootScene, TitleScene, WorldScene, StarterScene, BattleScene, MenuScene, PvpScene, DexScene, EndingScene, UIScene],
});

// 動作確認（自動テスト）用に参照できるようにしておく
(window as unknown as { __game: Phaser.Game }).__game = game;
(window as unknown as { __state: () => typeof gameState }).__state = () => gameState;

// iOS は 画面に さわったあとでないと 音が 出せない（アプリに 戻ってきたときも 再開する）
for (const ev of ['touchend', 'pointerup', 'keydown'] as const) document.addEventListener(ev, unlockAudio, { passive: true });

// オフラインでも遊べるように Service Worker を登録する
registerSW({ immediate: true });

// 起動できたら「読み込み中…」を消す
game.events.once(Phaser.Core.Events.READY, () => document.getElementById('boot-msg')?.remove());

// iOS Safari のダブルタップ拡大・ピンチ拡大を防ぐ
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
