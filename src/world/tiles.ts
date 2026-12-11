import type { Direction } from '../input/direction';
import type { StoryFlag } from '../state/gameState';

/** マップの 1 文字が何のタイルかを表す */
export interface TileDef {
  texture: string;
  /** 通れない */
  blocking: boolean;
  /** 野生のタケモンが出る草むら */
  tallGrass?: boolean;
  /** 草むら いがいで 野生の タケモンが 出る（どうくつの ごつごつした ゆか） */
  encounter?: boolean;
  /** カウンター：向こう側の人と話せる */
  counter?: boolean;
  /** うみの ながれ：のると この むきへ ながされる */
  current?: Direction;
  /** こおりの ゆか：のると とまれる ところまで すべる */
  ice?: boolean;
  /** いわを おしこめない（こおり・ゆき） */
  noBoulder?: boolean;
  /** あつい ゆか：ふむと マップの いりぐち（GameMap.hotReturn）へ もどされる */
  hot?: boolean;
  /** この フラグが たつと べつの マス（tile）に かわる（しおが ひくと あらわれる いわ など） */
  alt?: { flag: StoryFlag; tile: string };
}

export const TILES: Record<string, TileDef> = {
  // 屋外
  '.': { texture: 'tile-grass', blocking: false },
  ',': { texture: 'tile-tallgrass', blocking: false, tallGrass: true },
  '=': { texture: 'tile-path', blocking: false },
  '*': { texture: 'tile-flower', blocking: false },
  T: { texture: 'tile-bamboo', blocking: true },
  '~': { texture: 'tile-water', blocking: true },
  F: { texture: 'tile-fence', blocking: true },
  S: { texture: 'tile-sign', blocking: true },
  // 建物の外観
  r: { texture: 'tile-roof-red', blocking: true },
  p: { texture: 'tile-roof-purple', blocking: true },
  o: { texture: 'tile-roof-orange', blocking: true },
  b: { texture: 'tile-roof-blue', blocking: true },
  g: { texture: 'tile-roof-green', blocking: true },
  h: { texture: 'tile-roof-brown', blocking: true },
  W: { texture: 'tile-wall', blocking: true },
  O: { texture: 'tile-window', blocking: true },
  D: { texture: 'tile-door', blocking: false },
  // 建物の中
  f: { texture: 'tile-floor', blocking: false },
  w: { texture: 'tile-inwall', blocking: true },
  m: { texture: 'tile-mat', blocking: false },
  c: { texture: 'tile-counter', blocking: true, counter: true },
  k: { texture: 'tile-shelf', blocking: true },
  t: { texture: 'tile-table', blocking: true },
  x: { texture: 'tile-machine', blocking: true },
  // タケモンを あずける ボックス（パソコン）
  '@': { texture: 'tile-pc', blocking: true },
  P: { texture: 'tile-plant', blocking: true },
  // うみべ・どうくつ
  s: { texture: 'tile-sand', blocking: false },
  R: { texture: 'tile-rock', blocking: true },
  H: { texture: 'tile-cavemouth', blocking: false },
  u: { texture: 'tile-cavefloor', blocking: false },
  v: { texture: 'tile-caverough', blocking: false, encounter: true },
  U: { texture: 'tile-cavewall', blocking: true },
  // いわを おしこめない どうくつの ゆか（タケマウンテンの いわの へやの でぐち）
  '|': { texture: 'tile-cavefloor', blocking: false, noBoulder: true },
  // ふねで すすむ うみ（野生の タケモンが 出る）
  q: { texture: 'tile-water', blocking: false, encounter: true },
  d: { texture: 'tile-dock', blocking: false },
  // しずかな うみ（野生の タケモンは 出ない）
  $: { texture: 'tile-water', blocking: false },
  // いかずちじょう（としおの しろ）
  Q: { texture: 'tile-castle-battlement', blocking: true },
  K: { texture: 'tile-castle-wall', blocking: true },
  V: { texture: 'tile-castle-window', blocking: true },
  G: { texture: 'tile-castle-gate', blocking: false },
  L: { texture: 'tile-castle-tower', blocking: true },
  // バッジを 4 つ はめる かべ（しらべると イベント）
  J: { texture: 'tile-badge-panel', blocking: true },
  X: { texture: 'tile-castle-floor', blocking: false },
  C: { texture: 'tile-carpet', blocking: false },
  I: { texture: 'tile-pillar', blocking: true },
  Z: { texture: 'tile-castle-inwall', blocking: true },
  E: { texture: 'tile-throne', blocking: true },
  N: { texture: 'tile-banner', blocking: true },
  A: { texture: 'tile-torch', blocking: true },
  // うずしおの うみの しかけ
  '>': { texture: 'tile-current-right', blocking: false, current: 'right' },
  '<': { texture: 'tile-current-left', blocking: false, current: 'left' },
  '^': { texture: 'tile-current-up', blocking: false, current: 'up' },
  _: { texture: 'tile-current-down', blocking: false, current: 'down' },
  z: { texture: 'tile-whirlpool', blocking: false },
  // かくれた うず：しおが ひくと うずが あらわれる
  y: { texture: 'tile-water', blocking: false, encounter: true, alt: { flag: 'lowTide', tile: 'z' } },
  // あさせ：しおが ひくと いわに なって とおれない
  l: { texture: 'tile-shoal', blocking: false, alt: { flag: 'lowTide', tile: 'R' } },
  // しずんだ ふね：しおが みちて いると かげだけ（うえを とおれる）、ひくと ふねが あらわれる
  M: { texture: 'tile-wreck-shadow', blocking: false, alt: { flag: 'lowTide', tile: 'B' } },
  i: { texture: 'tile-wreck-shadow', blocking: false, alt: { flag: 'lowTide', tile: 'j' } },
  B: { texture: 'tile-wreck-hull', blocking: true },
  j: { texture: 'tile-wreck-hatch', blocking: false },
  n: { texture: 'tile-lighthouse', blocking: true },
  // かざんじま
  '#': { texture: 'tile-volcano-rock', blocking: true },
  '%': { texture: 'tile-volcano-ground', blocking: false },
  '&': { texture: 'tile-lava', blocking: true },
  // しずんだ ふねの なか
  e: { texture: 'tile-wreck-floor', blocking: false },
  a: { texture: 'tile-chest', blocking: true },
  // かくし通路：かべに 見えるが とおれる
  Y: { texture: 'tile-cavewall', blocking: false },
  // ゆきやま（だい 2 しょう）
  ':': { texture: 'tile-snow', blocking: false, noBoulder: true },
  ';': { texture: 'tile-snowrough', blocking: false, encounter: true },
  '/': { texture: 'tile-ice', blocking: false, ice: true, noBoulder: true },
  '!': { texture: 'tile-snowrock', blocking: true },
  '+': { texture: 'tile-snowman', blocking: true },
  // こおりの ほこらの いりぐち（ふさがって いる あいだは ワープの requires で とめる）
  '?': { texture: 'tile-snowrock', blocking: false },
  // かくし通路：たけやぶに 見えるが とおれる（7ばんどうろ → タケマウンテン）
  '"': { texture: 'tile-bamboo-hidden', blocking: false },
  // タケモンリーグ タワーの かいだん（してんのうの へやへ）
  '[': { texture: 'tile-stairs', blocking: false },
  // じょおうの へや：おとの でる いし（1 ド・2 レ・3 ミ・4 ソ・5 ラ）
  '1': { texture: 'tile-crystal-1', blocking: true },
  '2': { texture: 'tile-crystal-2', blocking: true },
  '3': { texture: 'tile-crystal-3', blocking: true },
  '4': { texture: 'tile-crystal-4', blocking: true },
  '5': { texture: 'tile-crystal-5', blocking: true },
  // チャンピオンタウンの いえの オルゴール
  '7': { texture: 'tile-musicbox', blocking: true },
  // ---- エピソード 4：バンブーちほう ----
  // さばくの すなじ（やせいが でる）
  '{': { texture: 'tile-dune', blocking: false, encounter: true },
  // さばくの いせき：かべ・ゆか・やせいが でる ゆか
  '0': { texture: 'tile-ruins-wall', blocking: true },
  '8': { texture: 'tile-ruins-floor', blocking: false },
  '9': { texture: 'tile-ruins-rough', blocking: false, encounter: true },
  // かざんどうくつ：あつい ゆか（ふむと いりぐちへ もどされる）・ごつごつ（やせい）
  '}': { texture: 'tile-hotfloor', blocking: false, hot: true },
  '6': { texture: 'tile-volcano-rough', blocking: false, encounter: true },
  // いわを のせる スイッチ と ひらく とびら（GameMap.switchFlag・tileSwaps）
  '(': { texture: 'tile-switch', blocking: false },
  ')': { texture: 'tile-gate', blocking: true },
};

/** 野生の タケモンが 出る マスか */
export function isEncounterTile(ch: string | undefined): boolean {
  return ch !== undefined && (TILES[ch]?.tallGrass === true || TILES[ch]?.encounter === true);
}
