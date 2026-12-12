import type { Direction } from '../input/direction';
import type { StoryFlag } from '../state/gameState';

export type MapId =
  | 'town1'
  | 'home'
  | 'lab'
  | 'center1'
  | 'shop1'
  | 'route1'
  | 'town2'
  | 'center2'
  | 'shop2'
  | 'gym'
  | 'kinglair'
  | 'route2'
  | 'izumi'
  | 'town3'
  | 'center3'
  | 'shop3'
  | 'gym2'
  | 'route3'
  | 'cave'
  | 'town4'
  | 'center4'
  | 'shop4'
  | 'gym3'
  | 'route4'
  | 'hideout1'
  | 'hideout2'
  | 'town5'
  | 'center5'
  | 'shop5'
  | 'gym4'
  | 'sea'
  | 'island'
  | 'center6'
  | 'islandgym'
  | 'wreck'
  | 'wreck2'
  | 'route5'
  | 'cave2'
  | 'town6'
  | 'center7'
  | 'shop6'
  | 'gym6'
  | 'route6'
  | 'town7'
  | 'center8'
  | 'shop7'
  | 'gym7'
  | 'route7'
  | 'town8'
  | 'center9'
  | 'shop8'
  | 'hideout3'
  | 'gym8'
  | 'grove'
  | 'iceshrine'
  | 'takemountain'
  | 'route8'
  | 'vroad1'
  | 'vroad2'
  | 'leagueyard'
  | 'leaguetower'
  | 'league1'
  | 'league2'
  | 'league3'
  | 'league4'
  | 'champroom'
  | 'leaguehall'
  | 'islet'
  | 'queenroom'
  | 'champhouse'
  | 'champhouse2'
  | 'southsea'
  | 'bambooport'
  | 'center10'
  | 'shop9'
  | 'route9'
  | 'shionari'
  | 'sunakaze'
  | 'center11'
  | 'shop10'
  | 'route10'
  | 'ruins1'
  | 'ruins2'
  | 'kazantown'
  | 'center12'
  | 'shop11'
  | 'route11'
  | 'kazancave'
  | 'laketown'
  | 'center13'
  | 'shop12'
  | 'route12'
  | 'icelake'
  | 'icelakeb1'
  | 'bamboomiyako'
  | 'center14'
  | 'shop13'
  | 'route13'
  | 'riecastle1'
  | 'riecastle2'
  | 'riecastle3';

/** このマスに乗ると別のマップへ移動する */
export interface Warp {
  x: number;
  y: number;
  to: MapId;
  tx: number;
  ty: number;
  facing: Direction;
  /** このフラグが立つまで通れない（通ろうとすると blockedLines を表示） */
  requires?: StoryFlag;
  blockedLines?: string[];
  /** うずしお：ぐるぐる まわって とばされる */
  spin?: boolean;
  /** この フラグが たって いる ときだけ つかえる（しおが ひくと あらわれる うず など） */
  when?: StoryFlag;
}

export interface NpcDef {
  id: string;
  x: number;
  y: number;
  facing: Direction;
  /** 見た目（pixelArt.ts の PEOPLE のキー） */
  sprite: string;
  name: string;
  /** 話しかけたときのセリフ（1 要素 = 1 ページ） */
  lines: string[];
  /** トレーナー（trainers.ts の ID）。目が合うと勝負になる */
  trainer?: string;
  /** マップに 姿が 見えている 野生の タケモン（しらべると 勝負） */
  /** otherStarter：さいしょに えらばなかった ほうの あいぼう（species は その ときの かわり） */
  /** ending：たおすか つかまえると エンディング 2（たけキング） */
  /** thenShow：たおすか つかまえた あと この NPC を だす（afterLines を はなす） */
  symbol?: {
    species: string;
    level: number;
    flag: StoryFlag;
    otherStarter?: boolean;
    ending?: boolean;
    thenShow?: string;
    afterLines?: string[];
  };
  /** この フラグが たって いる ときだけ いる */
  showIf?: StoryFlag;
  /** この フラグが たったら いなくなる */
  hideIf?: StoryFlag;
}

/** いまの ストーリーで その NPC が マップに いるか */
/** シンボルの タケモンの しゅるい（えらばなかった あいぼう なら あいぼうで かわる） */
export function symbolSpecies(sym: NonNullable<NpcDef['symbol']>, starter: 'rikumon' | 'ritsumon' | undefined): string {
  if (!sym.otherStarter) return sym.species;
  return starter === 'ritsumon' ? 'rikumon' : starter === 'rikumon' ? 'ritsumon' : sym.species;
}

export function npcPresent(def: NpcDef, has: (f: StoryFlag) => boolean): boolean {
  if (def.symbol && has(def.symbol.flag)) return false;
  if (def.showIf && !has(def.showIf)) return false;
  if (def.hideIf && has(def.hideIf)) return false;
  return true;
}

export interface SignDef {
  x: number;
  y: number;
  lines: string[];
}

export interface GameMap {
  id: MapId;
  /** 入ったときに画面に出す名前 */
  name: string;
  rows: string[];
  warps: Warp[];
  npcs: NpcDef[];
  signs: SignDef[];
  /** ふねに のって すすむ マップ（主人公が ふねの 絵に なる） */
  boat?: boolean;
  /** しらべると イベント（events.ts の NPC_SCRIPTS）が おきる マス */
  inspects?: { x: number; y: number; script: string }[];
  /** ストーリーが すすむと 絵が かわる マス（ひらいた とびら など） */
  tileSwaps?: { x: number; y: number; flag: StoryFlag; texture?: string; tile?: string }[];
  /** おして うごかせる いわ（マップに はいる たびに もとの ばしょに もどる） */
  boulders?: { x: number; y: number }[];
  /** あつい ゆか（}）を ふんだ とき もどされる ばしょ */
  hotReturn?: { x: number; y: number; facing: Direction };
  /** いわを スイッチ（(）に のせると たつ フラグ（tileSwaps で とびらが ひらく） */
  switchFlag?: StoryFlag;
}

// 記号の意味は tiles.ts を参照
// 屋外: T=竹 .=草地 ,=草むら ==道 *=花 ~=池 F=柵 S=看板
// 建物: r/p/o/b/g/h=屋根(色違い) W=壁 O=窓 D=ドア
// 屋内: w=壁 f=床 m=出口マット c=カウンター k=本棚 t=机 x=機械 P=植木

/** 相棒をもらう前に村の外へ出ようとしたとき */
const TOWN1_GATE = [
  '「まちなさい！」\nうしろから こえが する……',
  'くさむらには やせいの\nタケモンが いて あぶない。\nタケモンを もたずに いくのは やめよう。',
  '（はかせの けんきゅうじょへ\nいってみよう）',
];

/** バッジを もらう前に たけのこシティの ひがしへ 出ようとしたとき */
const TOWN2_GATE = [
  '「おっと！」',
  'この さきは つよい タケモンが\nでる 2ばんどうろだ。',
  'ジムリーダー あらぞうに かって\nたけのこバッジを もらって こい！',
];

const TOWN3_GATE = [
  '「この さきは 3ばんどうろ。',
  'どうくつを ぬけた さきの\nうみべの まちへ つづいて いる。',
  'すみやきジムの あらごんに かって\nすみびバッジを もらってから いきな！」',
];

/** はかせの でんわの まえ：チャンピオンタウンの さんばし */
const RIE_GATE = ['ひがしの はずれに さんばしが ある。', '（いまは ふねが でて いない みたいだ）'];

const TOWN4_GATE = [
  '「この さきは 4ばんどうろ。',
  'さいきん タケモンどろぼうが\nでるって うわさだよ。\nいまは いかない ほうが いい。」',
];

const town1: GameMap = {
  id: 'town1',
  name: 'たけりょう村',
  rows: [
    'TTTTTTTTTT==TTTTTTTTTT',
    'T........S==.........T',
    'T.rrrr....==..pppppp.T',
    'T.rrrr....==..pppppp.T',
    'T.WDOW....==..WOWDOW.T',
    'T..=......==.....=...T',
    'T..=================.J',
    'T.........==.........G',
    'T.*.......==......*..T',
    'T.ooooo...==...bbbb..T',
    'T.ooooo...==...bbbb..T',
    'T.WODOW...==...WODW..T',
    'T...=.....==.....=...T',
    'T...==============...T',
    'T.....S...........*..T',
    'T..~~~~..............T',
    '=..~~~~..............T',
    'TTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 10, y: 0, to: 'route1', tx: 10, ty: 28, facing: 'up', requires: 'gotStarter', blockedLines: TOWN1_GATE },
    { x: 11, y: 0, to: 'route1', tx: 11, ty: 28, facing: 'up', requires: 'gotStarter', blockedLines: TOWN1_GATE },
    { x: 3, y: 4, to: 'home', tx: 4, ty: 6, facing: 'up' },
    { x: 17, y: 4, to: 'lab', tx: 5, ty: 8, facing: 'up' },
    { x: 4, y: 11, to: 'center1', tx: 5, ty: 6, facing: 'up' },
    { x: 17, y: 11, to: 'shop1', tx: 4, ty: 5, facing: 'up' },
    { x: 0, y: 16, to: 'kinglair', tx: 14, ty: 8, facing: 'left' },
    {
      x: 21,
      y: 7,
      to: 'grove',
      tx: 9,
      ty: 14,
      facing: 'up',
      requires: 'openedGrove',
      blockedLines: ['ふるい もんだ。', 'ふしぎな ちからで\nかたく とざされて いる……', '（となりの いしばんを\nしらべて みよう）'],
    },
  ],
  npcs: [
    {
      id: 'town1-girl',
      x: 7,
      y: 8,
      facing: 'down',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['きたの みちを すすむと\nくさむらが あるよ。', 'くさむらには やせいの\nタケモンが いるんだって！'],
    },
    {
      id: 'town1-oldman',
      x: 14,
      y: 14,
      facing: 'left',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['むらの ひだりしたの\nちくりんの おくは\nキングりょうの すみかじゃ。', 'とても つよいが ボールを\nなげれば なかまに なって\nくれるかも しれん。', 'でんきの タケモンは\nでんきの わざに つよい。\nきっと たよりに なるぞ！'],
    },
  ],
  signs: [
    { x: 9, y: 1, lines: ['きた： 1ばんどうろ\nその さき： たけのこシティ'] },
    { x: 6, y: 14, lines: ['たけりょう村\nタケモンと ひとが\nなかよく くらす むら', 'ひだり： キングりょうの すみか'] },
  ],
  // ひがしの ふるい いしばん（バッジ 8 つで でんせつの ちくりんへの もんが ひらく）
  inspects: [{ x: 21, y: 6, script: 'grove-panel' }],
  tileSwaps: [{ x: 21, y: 6, flag: 'openedGrove', texture: 'tile-badge-panel-full' }],
};

const home: GameMap = {
  id: 'home',
  name: 'じぶんの いえ',
  rows: [
    'wwwwwwwwww',
    'wkkffffffw',
    'wffffffffw',
    'wffttffffw',
    'wffttffffw',
    'wffffffPfw',
    'wffffffffw',
    'wwwwmwwwww',
  ],
  warps: [{ x: 4, y: 7, to: 'town1', tx: 3, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'mom',
      x: 6,
      y: 3,
      facing: 'left',
      sprite: 'mom',
      name: 'おかあさん',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
  ],
  signs: [],
};

const lab: GameMap = {
  id: 'lab',
  name: 'タケモンけんきゅうじょ',
  rows: [
    'wwwwwwwwwwww',
    'wkkkkffkkkkw',
    'wffffffffffw',
    'wffxxffttffw',
    'wffffffffffw',
    'wffffffffffw',
    'wttffffffttw',
    'wffffffffffw',
    'wffffffffffw',
    'wwwwwmwwwwww',
  ],
  warps: [{ x: 5, y: 9, to: 'town1', tx: 17, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'prof',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'prof',
      name: 'タケモンはかせ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'assistant',
      x: 2,
      y: 7,
      facing: 'right',
      sprite: 'assistant',
      name: 'じょしゅ',
      lines: ['はかせは タケモンの\nけんきゅうで いつも\nいそがしいんだ。'],
    },
  ],
  signs: [],
};

/** 回復センター（2 つの街で同じ間取り） */
function makeCenter(id: MapId, town: MapId, doorX: number, doorY: number): GameMap {
  return {
    id,
    name: 'タケモンかいふくセンター',
    rows: [
      'wwwwwwwwwww',
      'wPffxxxffPw',
      'wfffffffffw',
      'wfcccccccfw',
      'wffffffff@w',
      'wfffffffffw',
      'wfffffffffw',
      'wwwwwmwwwww',
    ],
    warps: [{ x: 5, y: 7, to: town, tx: doorX, ty: doorY + 1, facing: 'down' }],
    // タケモンを あずける ボックス
    inspects: [{ x: 9, y: 4, script: 'box-pc' }],
    npcs: [
      {
        id: `${id}-nurse`,
        x: 5,
        y: 2,
        facing: 'down',
        sprite: 'nurse',
        name: 'かいふくセンターの おねえさん',
        lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      },
    ],
    signs: [],
  };
}

/** ショップ（2 つの街で同じ間取り） */
function makeShop(id: MapId, town: MapId, doorX: number, doorY: number): GameMap {
  return {
    id,
    name: 'タケモンショップ',
    rows: [
      'wwwwwwwww',
      'wkkkkkkkw',
      'wfffffffw',
      'wcccffffw',
      'wfffffffw',
      'wfffffffw',
      'wwwwmwwww',
    ],
    warps: [{ x: 4, y: 6, to: town, tx: doorX, ty: doorY + 1, facing: 'down' }],
    npcs: [
      {
        id: `${id}-clerk`,
        x: 2,
        y: 2,
        facing: 'down',
        sprite: 'clerk',
        name: 'てんいん',
        lines: ['いらっしゃいませ！'],
      },
    ],
    signs: [],
  };
}

const route1: GameMap = {
  id: 'route1',
  name: '1ばんどうろ',
  rows: [
    'TTTTTTTTT==TTTTTTTTT',
    'T,,,,,,,.==.,,,,,,,T',
    'T,,,,,,,S==.,,,,,,,T',
    'T,,,,,,,,==,,,,,,,,T',
    'T,,,,,,,,==,,,,,,,,T',
    'T,,,,,,,,==,,,,,,,,T',
    'T,,,,....==..TT,,,,T',
    'TTTTTT,,,==,,TT,,,,T',
    'T,,,,,,,,,,,,,,,,,,T',
    'T,,,,,,,,,,,,,,,,,,T',
    'T,,,,,,,,,,,,,,,,,,T',
    'T,,,TTT,,==,,TTT,,,T',
    'T,,,.,,,====,,,,,,,T',
    'T,,,,,====,,,,,,,,,T',
    'T,,,,,==,,,,,,,,,,,T',
    'T,,,,,==,,,,,,,,,,,T',
    'T,,,,,==,,,,,,FFFF,T',
    'T,,,,,=====,,,,,,,,T',
    'T,,,,,,,,,==,,,,,,,T',
    'T,,,,,,,,,==,,,*,,,T',
    'T,,,,,,,,,==,,,,,,,T',
    'T,,,,,,,,,==,,TTT,,T',
    'T,,,,,,,,,==,,TTT,,T',
    'T,,*,,,,,,==,,,,,,,T',
    'T,,,,,,,,,==,.,,,,,T',
    'T,,,,,,,,S==,,,,,,,T',
    'T,,,,,,,,,==,,,,,,,T',
    'T,,,,,,,,,==,,,,,,,T',
    'T.........==.......T',
    'TTTTTTTTTT==TTTTTTTT',
  ],
  warps: [
    { x: 9, y: 0, to: 'town2', tx: 10, ty: 18, facing: 'up' },
    { x: 10, y: 0, to: 'town2', tx: 11, ty: 18, facing: 'up' },
    { x: 10, y: 29, to: 'town1', tx: 10, ty: 1, facing: 'down' },
    { x: 11, y: 29, to: 'town1', tx: 11, ty: 1, facing: 'down' },
  ],
  npcs: [
    {
      id: 'route1-trainer1',
      x: 4,
      y: 12,
      facing: 'right',
      sprite: 'boy',
      name: 'たんけんしょうねん ユウタ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route1-trainer1',
    },
    {
      id: 'route1-trainer2',
      x: 13,
      y: 24,
      facing: 'left',
      sprite: 'girl',
      name: 'ミニスカート アヤ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route1-trainer2',
    },
  ],
  signs: [
    { x: 8, y: 2, lines: ['1ばんどうろ\nきた： たけのこシティ'] },
    { x: 9, y: 25, lines: ['1ばんどうろ\nみなみ： たけりょう村'] },
  ],
};

const town2: GameMap = {
  id: 'town2',
  name: 'たけのこシティ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTT',
    'T.....gggggggg.......T',
    'T.....gggggggg.......T',
    'T.....gggggggg.......T',
    'T.....WOWWDWOW.......T',
    'T.......S.=..........T',
    'T.........==.........T',
    'T.ooooo...==...bbbb..T',
    'T.ooooo...==...bbbb..T',
    'T.WODOW...==...WODW..T',
    'T...=.....==.....=...T',
    'T...==================',
    'T.........==.........T',
    'T.hhhh....==....hhhh.T',
    'T.hhhh....==....hhhh.T',
    'T.WOOW....==....WOOW.T',
    'T..*......==......*..T',
    'T.........==.........T',
    'T.........==.........T',
    'TTTTTTTTTT==TTTTTTTTTT',
  ],
  warps: [
    { x: 10, y: 19, to: 'route1', tx: 9, ty: 1, facing: 'down' },
    { x: 11, y: 19, to: 'route1', tx: 10, ty: 1, facing: 'down' },
    { x: 10, y: 4, to: 'gym', tx: 5, ty: 12, facing: 'up' },
    { x: 4, y: 9, to: 'center2', tx: 5, ty: 6, facing: 'up' },
    { x: 17, y: 9, to: 'shop2', tx: 4, ty: 5, facing: 'up' },
    { x: 21, y: 11, to: 'route2', tx: 1, ty: 10, facing: 'right', requires: 'beatGymLeader1', blockedLines: TOWN2_GATE },
  ],
  npcs: [
    {
      id: 'town2-boy',
      x: 13,
      y: 12,
      facing: 'down',
      sprite: 'boy',
      name: 'しょうねん',
      lines: ['この まちの ジムリーダーは\nとっても つよいんだ！', 'でんきタイプの タケモンを\nつかうって うわさだよ。'],
    },
    {
      id: 'town2-guard',
      x: 20,
      y: 10,
      facing: 'down',
      sprite: 'oldman',
      name: 'みはりの おじさん',
      lines: ['ひがしの みちの さきは\nすみやきタウンだ。', 'たけのこバッジを もった\nトレーナーだけが とおれるぞ。'],
    },
  ],
  signs: [{ x: 8, y: 5, lines: ['たけのこシティ タケモンジム\nジムリーダー： あらぞう\n「いなずまの たけやり」'] }],
};

const gym: GameMap = {
  id: 'gym',
  name: 'たけのこジム',
  rows: [
    'wwwwwwwwwww',
    'wPfffffffPw',
    'wfffffffffw',
    'wfffffffffw',
    'wPPPfffPPPw',
    'wfffffffffw',
    'wfffffffffw',
    'wPPPfffPPPw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wwwwwmwwwww',
  ],
  warps: [{ x: 5, y: 13, to: 'town2', tx: 10, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'gym-leader',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらぞう',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym-trainer1',
      x: 7,
      y: 5,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ゴウ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym-trainer1',
    },
    {
      id: 'gym-trainer2',
      x: 3,
      y: 9,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー マイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym-trainer2',
    },
  ],
  signs: [],
};

/** 村の ひだりしたの ちくりんの おく。キングりょうが すむ */
const kinglair: GameMap = {
  id: 'kinglair',
  name: 'キングりょうの すみか',
  rows: [
    'TTTTTTTTTTTTTTTT',
    'TTTT~~~~~~~TTTTT',
    'TTT~~~~~~~~~TTTT',
    'TT*~~~~~~~~~*TTT',
    'TT**.......**TTT',
    'TT*.........*TTT',
    'TT...........TTT',
    'TT.....=.....TTT',
    'TT....S=========',
    'TT...........TTT',
    'TTT*.......*TTTT',
    'TTTTTTTTTTTTTTTT',
  ],
  warps: [{ x: 15, y: 8, to: 'town1', tx: 1, ty: 16, facing: 'right' }],
  npcs: [
    {
      id: 'kinglair-kingryou',
      x: 7,
      y: 4,
      facing: 'down',
      sprite: 'takemon-kingryou',
      name: 'キングりょう',
      lines: ['ビリリッ……！'],
      symbol: { species: 'kingryou', level: 9, flag: 'metKingRyou' },
    },
  ],
  signs: [{ x: 6, y: 8, lines: ['キングりょうの すみか', 'ここに ちかづく ものは\nちからを しめせ'] }],
};


/** たけのこシティ → すみやきタウン。川ぞいの みち */
const route2: GameMap = {
  id: 'route2',
  name: '2ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTT==TTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTT..==TTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTT,,,,==,,TTTTTTTT',
    'TTTTTTTTTTTTTTTTTT,.,,==,,TTTTTTTT',
    'TTTTTTTTTTTTTTTTTT,,,,==,,TTTTTTTT',
    'TTTTTTTTTTTTTTTTTT,,,,==.,TTTTTTTT',
    'TTTTTTTTTTTTTTTTTT,,,.==,,TTTTTTTT',
    'T.,,,,,,,....,,,,,,,.T==,,TTTTTTTT',
    'T,,,,,,,......,,,,,,,T==,,TTTTTTTT',
    'T..............,,,,,.T==..,,,,,.TT',
    '========================..,,,,,.TT',
    'T....,,,,,,.....S.....TT..,,,,,.TT',
    'T...,,,,,,,,..........TT.....,,,TT',
    'T..,,,,,,,,,,....*....TTTTTTT,,,TT',
    'T~~~~~~~~..........~~~~~~~~~T,.,TT',
    'T~~~~~~~~~,,,,,,,,~~~~~~~~~~T,,,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT,,,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT.,,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT,,,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT,,.TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT,,,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT,*,TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTT...==',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 10, to: 'town2', tx: 20, ty: 11, facing: 'left' },
    { x: 22, y: 0, to: 'town3', tx: 11, ty: 16, facing: 'up' },
    { x: 23, y: 0, to: 'town3', tx: 11, ty: 16, facing: 'up' },
    { x: 33, y: 22, to: 'izumi', tx: 1, ty: 7, facing: 'right' },
  ],
  npcs: [
    {
      id: 'route2-trainer1',
      x: 8,
      y: 9,
      facing: 'down',
      sprite: 'boy',
      name: 'たんけんしょうねん リク',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route2-trainer1',
    },
    {
      id: 'route2-trainer2',
      x: 17,
      y: 11,
      facing: 'up',
      sprite: 'girl',
      name: 'ピクニックガール ハナ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route2-trainer2',
    },
    {
      id: 'route2-trainer3',
      x: 21,
      y: 4,
      facing: 'right',
      sprite: 'oldman',
      name: 'やまおとこ ゲン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route2-trainer3',
    },
  ],
  signs: [{ x: 16, y: 11, lines: ['2ばんどうろ', 'きた： すみやきタウン\nにし： たけのこシティ'] }],
};

/** 2ばんどうろの まがりかどから 右下へ ずっと よりみちした おく。コタローが すむ */
const izumi: GameMap = {
  id: 'izumi',
  name: 'コタローの いずみ',
  rows: [
    'TTTTTTTTTTTTTT',
    'TTT~~~~~~~~TTT',
    'TT~~~~~~~~~~TT',
    'TT~~~~~~~~~~TT',
    'TT*........*TT',
    'TT..........TT',
    'TT*.S.......TT',
    '====........TT',
    'TT*........*TT',
    'TT..........TT',
    'TTTTTTTTTTTTTT',
  ],
  warps: [{ x: 0, y: 7, to: 'route2', tx: 32, ty: 22, facing: 'left' }],
  npcs: [
    {
      id: 'izumi-kotarou',
      x: 6,
      y: 4,
      facing: 'down',
      sprite: 'takemon-kotarou',
      name: 'コタロー',
      lines: ['ピュルル……！'],
      symbol: { species: 'kotarou', level: 14, flag: 'metKotarou' },
    },
  ],
  signs: [{ x: 4, y: 6, lines: ['コタローの いずみ', 'すんだ みずの わく いずみ。\nちいさな りゅうが\nあそびに くるという。'] }],
};

/** たけずみを やく かまどの まち。2 つめの ジムが ある */
const town3: GameMap = {
  id: 'town3',
  name: 'すみやきタウン',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTT',
    'T......rrrrrrrr......T',
    'T......rrrrrrrr......T',
    'T......rrrrrrrr......T',
    'T......WOWWDWOW......T',
    'T.........S=.........T',
    'T..........=.........T',
    'T.ooooo....=...bbbb..T',
    'T.ooooo....=...bbbb..T',
    'T.WODOW....=...WODW..T',
    'T...=......=.....=...T',
    'T=====================',
    'T..........=.........T',
    'T..hhh.....=....hhh..T',
    'T..hhh.....=....hhh..T',
    'T..WOW....*=....WOW..T',
    'T....*.....=.*.......T',
    'TTTTTTTTTTT=TTTTTTTTTT',
  ],
  warps: [
    { x: 21, y: 11, to: 'route3', tx: 1, ty: 8, facing: 'right', requires: 'beatGym2Leader', blockedLines: TOWN3_GATE },
    { x: 11, y: 17, to: 'route2', tx: 22, ty: 1, facing: 'down' },
    { x: 11, y: 4, to: 'gym2', tx: 5, ty: 12, facing: 'up' },
    { x: 4, y: 9, to: 'center3', tx: 5, ty: 6, facing: 'up' },
    { x: 17, y: 9, to: 'shop3', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town3-oldman',
      x: 7,
      y: 13,
      facing: 'down',
      sprite: 'oldman',
      name: 'すみやき しょくにん',
      lines: ['この まちでは むかしから\nたけを やいて たけずみを\nつくって おるんじゃ。', 'かまどの ひの せいか\nほのおの タケモンが\nよく あつまって くるのう。'],
    },
    {
      id: 'town3-girl',
      x: 14,
      y: 12,
      facing: 'left',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['ジムリーダーの あらごんさんは\nちょうせんしゃの あいぼうが\nにがてな タイプで たたかうの。', 'くさの あいぼうなら ほのお、\nみずの あいぼうなら くさと でんき\nだって！', 'にがてを おぎなう なかまを\nそだてて いこう！'],
    },
  ],
  signs: [{ x: 10, y: 5, lines: ['すみやきタウン タケモンジム\nジムリーダー： あらごん\n「あいてに あわせて もえる ほのお」'] }],
};

const gym2: GameMap = {
  id: 'gym2',
  name: 'すみやきジム',
  rows: [
    'wwwwwwwwwww',
    'wPfffffffPw',
    'wfffffffffw',
    'wfffffffffw',
    'wfPPPfPPPfw',
    'wfffffffffw',
    'wfffffffffw',
    'wPPfffffPPw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wwwwwmwwwww',
  ],
  warps: [{ x: 5, y: 13, to: 'town3', tx: 11, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'gym2-leader',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらごん',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym2-trainer1',
      x: 3,
      y: 6,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー カズ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym2-trainer1',
    },
    {
      id: 'gym2-trainer2',
      x: 7,
      y: 9,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ミホ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym2-trainer2',
    },
  ],
  signs: [],
};

/** すみやきタウン → どうくつ。ずっと 草むらの みち */
const route3: GameMap = {
  id: 'route3',
  name: '3ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTRRRRRR',
    'T........,,,,,,,,,,,,,,...RRRRRR',
    'T.,,,,,..,,,,,,,,,,,,,,...RRRRRR',
    'T.,,,,,..,,,,,,,,,,,,,,...RRRRRR',
    'T.,,,,,..,,,,TTT,,,,,,,..*RRRRRR',
    'T.,,,,,..,,,,TTT,,,,,,,...RRRRRR',
    'T........,,,,,,,..,,,,,...RRRRRR',
    'T...*....,,,,,,,..,,,,,.....RRRR',
    '=========,,,..,,,,,,,,,=====HRRR',
    'T..S.....,,,..,,,,,,,,,.....RRRR',
    'T.....*..,,,,,,,,,TTT,,...RRRRRR',
    'T.,,,,,,.,,TT,,,,,TTT,,.,,RRRRRR',
    'T.,,,,,,.,,TT,,,,,,,,,,.,,RRRRRR',
    'T.,,,,,,.,,,,,,,,,,,,,,.,,RRRRRR',
    'T........,,,,,,,,,,,,,,...RRRRRR',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTRRRRRR',
  ],
  warps: [
    { x: 0, y: 8, to: 'town3', tx: 20, ty: 11, facing: 'left' },
    { x: 28, y: 8, to: 'cave', tx: 1, ty: 10, facing: 'right' },
  ],
  npcs: [
    {
      id: 'route3-trainer1',
      x: 5,
      y: 7,
      facing: 'down',
      sprite: 'boy',
      name: 'むしとりしょうねん ソウタ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route3-trainer1',
    },
    {
      id: 'route3-trainer2',
      x: 16,
      y: 6,
      facing: 'down',
      sprite: 'girl',
      name: 'ピクニックガール ミカ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route3-trainer2',
    },
    {
      id: 'route3-trainer3',
      x: 24,
      y: 5,
      facing: 'down',
      sprite: 'oldman',
      name: 'やまおとこ ダイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route3-trainer3',
    },
  ],
  signs: [{ x: 3, y: 9, lines: ['3ばんどうろ', 'ひがし： しおかぜどうくつ\nにし： すみやきタウン'] }],
};

/** 3ばんどうろ → しおさいタウン。おくには なぞの ドラゴンが かくれて いる */
const cave: GameMap = {
  id: 'cave',
  name: 'しおかぜどうくつ',
  rows: [
    'UUUUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UUUUuuuuvvvvvvvvvuuuuuUUUUUUUU',
    'UUUUuuuuvvvvvvvvvuuuuuUUUUuuuU',
    'UUUUuuuuvvvvvvvvvuuuuuUUUUuuuu',
    'UUUUuuuUUUUUUUUUUUUvvvUUUUuuuU',
    'UUUUuuuUUUUUUUUUUUUvvvUUUUuuuU',
    'UUUUuuuUUUUUUUUUUUUuuuvvvvuuuU',
    'UUUUuuuUUUUUUUUUUUUuuuvvvvuuuU',
    'UuuuuuuUUUUUUUUUUUUuuuvvvvuuuU',
    'uuuuuuuUUUUUUUUUUUUUUUUuuuUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUYUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUuuuuuUUU',
    'UUUUUUUUUUUUUUUUUUUUUuvuuuuuUU',
    'UUUUUUUUUUUUUUUUUUUUUUuuuvuUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUUUUUUUU',
  ],
  warps: [
    { x: 0, y: 10, to: 'route3', tx: 27, ty: 8, facing: 'left' },
    { x: 29, y: 4, to: 'town4', tx: 1, ty: 9, facing: 'right' },
  ],
  npcs: [
    {
      id: 'cave-trainer1',
      x: 12,
      y: 2,
      facing: 'down',
      sprite: 'assistant',
      name: 'たんけんか ケン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'cave-trainer1',
    },
    {
      id: 'cave-rtdragon',
      x: 24,
      y: 19,
      facing: 'up',
      sprite: 'takemon-rtdragon',
      name: 'RTドラゴン',
      lines: ['グルルル……！'],
      symbol: { species: 'rtdragon', level: 20, flag: 'metRTDragon' },
    },
  ],
  signs: [],
};

/** うみべの まち。3 つめの ジムが ある */
const town4: GameMap = {
  id: 'town4',
  name: 'しおさいタウン',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'T.......bbbbbbbb.......T',
    'T.......bbbbbbbb.......T',
    'T.......bbbbbbbb.......T',
    'T.......WOWWDWOW.......T',
    'T..........S=..........T',
    'T.ooooo.....=...gggg...T',
    'T.ooooo.....=...gggg...T',
    'T.WODOW.....=...WODW...T',
    '========================',
    'T.....................sT',
    'Tss..hhh.....ss.hhh..ssT',
    'Tss..hhh....sss.hhh.sssT',
    'Tsss.WOW...ssss.WOW.sssT',
    'Tsssssssssssssssssssss~T',
    'Tssssssssssssss~~~~~~~~T',
    '~~~~~~d~~~~~~~~~~~~~~~~~',
    '~~~~~~d~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { x: 0, y: 9, to: 'cave', tx: 28, ty: 4, facing: 'left' },
    { x: 12, y: 4, to: 'gym3', tx: 5, ty: 12, facing: 'up' },
    { x: 4, y: 8, to: 'center4', tx: 5, ty: 6, facing: 'up' },
    { x: 18, y: 8, to: 'shop4', tx: 4, ty: 5, facing: 'up' },
    { x: 6, y: 17, to: 'sea', tx: 6, ty: 1, facing: 'down', requires: 'gotBoat', blockedLines: ['さんばしの さきには\nうみが ひろがって いる。', '（ふねが あれば\nうみを わたれそうだ……）'] },
    { x: 23, y: 9, to: 'route4', tx: 1, ty: 9, facing: 'right', requires: 'beatThief1', blockedLines: TOWN4_GATE },
  ],
  npcs: [
    {
      id: 'town4-thief',
      x: 12,
      y: 7,
      facing: 'up',
      sprite: 'thief',
      name: 'タケモンどろぼう',
      lines: ['へっへっへ……'],
      showIf: 'beatGym3Leader',
      hideIf: 'beatThief1',
    },
    {
      id: 'town4-thief2',
      x: 10,
      y: 13,
      facing: 'left',
      sprite: 'thief',
      name: 'タケモンどろぼう',
      lines: ['へっへっへ……'],
      showIf: 'beatGym3Leader',
      hideIf: 'beatThief1',
    },
    {
      id: 'town4-fisher',
      x: 9,
      y: 13,
      facing: 'down',
      sprite: 'oldman',
      name: 'つりびと',
      lines: ['しおかぜどうくつの おくには\nなぞの ドラゴンが すんで おると\nいう うわさじゃ。', 'わしは みた ことが ないがの。\nどうくつの どこかの かべは\nすりぬけられると きいたぞ。'],
    },
    {
      id: 'town4-girl',
      x: 14,
      y: 10,
      facing: 'left',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['ジムリーダーの あらなみさんは\nうみの タケモン つかい！', 'でも あらなみさんの チームには\nあいての にがてな タケモンも\nまじって いるんだって。'],
    },
  ],
  signs: [{ x: 11, y: 5, lines: ['しおさいタウン タケモンジム\nジムリーダー： あらなみ\n「よせては かえす あらなみの ちから」'] }],
};

const gym3: GameMap = {
  id: 'gym3',
  name: 'しおさいジム',
  rows: [
    'wwwwwwwwwww',
    'wPfffffffPw',
    'wfffffffffw',
    'wfffffffffw',
    'wPPfPPPfPPw',
    'wfffffffffw',
    'wfffffffffw',
    'wffPPfPPffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wwwwwmwwwww',
  ],
  warps: [{ x: 5, y: 13, to: 'town4', tx: 12, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'gym3-leader',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらなみ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym3-trainer1',
      x: 2,
      y: 9,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ナギ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym3-trainer1',
    },
    {
      id: 'gym3-trainer2',
      x: 8,
      y: 6,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー シオン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym3-trainer2',
    },
  ],
  signs: [],
};

/** しおさいタウン → いかずちシティ。とちゅうに どろぼうだんの アジト */
const route4: GameMap = {
  id: 'route4',
  name: '4ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T...,,,,,,,...........,,,,.TTTTT',
    'T...,,,,,,,.hhhhhhhh..,,,,.TTTTT',
    'T.*.,,,,,,,.hhhhhhhh..,,,,.TTTTT',
    'T...,,,,,,,.hhhhhhhh..,,,,.TTTTT',
    'T...,,,,,,,.WOWWDWOW..,,,,.TTTTT',
    'T...,,,,,,,.....=.....,,,,.TTTTT',
    'T...,,,,,,,..*..=..........TTTTT',
    'T...,,,,,,,.....=.........TT...T',
    '================================',
    'T.S.,,,,,,,.........,,,,,.TT...T',
    'T,,,,,,,,,,..,,,,,,.,,,,,..TTTTT',
    'T,,,,,,,,,,*.,,,,,,.,,,,,..TTTTT',
    'T,,,,,,,,,,..,,,,,,.,,,,,..TTTTT',
    'T,,,,,,,,,,..,,,,,,.,,,,,..TTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 9, to: 'town4', tx: 22, ty: 9, facing: 'left' },
    { x: 31, y: 9, to: 'town5', tx: 1, ty: 11, facing: 'right' },
    { x: 16, y: 5, to: 'hideout1', tx: 7, ty: 10, facing: 'up' },
  ],
  npcs: [
    {
      id: 'route4-trainer1',
      x: 8,
      y: 7,
      facing: 'down',
      sprite: 'boy',
      name: 'たんけんしょうねん ハル',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route4-trainer1',
    },
    {
      id: 'route4-trainer2',
      x: 21,
      y: 11,
      facing: 'up',
      sprite: 'girl',
      name: 'ピクニックガール サキ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route4-trainer2',
    },
  ],
  signs: [{ x: 2, y: 10, lines: ['4ばんどうろ', 'ひがし： いかずちシティ\nにし： しおさいタウン'] }],
};

/** どろぼうだんの アジト 1F。カードキーが ないと ちかへ おりられない */
const hideout1: GameMap = {
  id: 'hideout1',
  name: 'どろぼうだんの アジト 1F',
  rows: [
    'wwwwwwwwwwwwwww',
    'wxxffffkkkffmfw',
    'wfffffffffffffw',
    'wfkkkffffffkkkw',
    'wfffffffffffffw',
    'wfffffttfffffPw',
    'wfffffttffffffw',
    'wkkkffffffkkkfw',
    'wfffffffffffffw',
    'wPfffffffffffxw',
    'wfffffffffffffw',
    'wwwwwwwmwwwwwww',
  ],
  warps: [
    { x: 7, y: 11, to: 'route4', tx: 16, ty: 6, facing: 'down' },
    { x: 12, y: 1, to: 'hideout2', tx: 12, ty: 11, facing: 'left', requires: 'gotHideoutKey', blockedLines: ['ちかへの かいだんには\nシャッターが おりて いる。', '（カードキーが ひつようだ……）'] },
  ],
  npcs: [
    {
      id: 'hideout-grunt1',
      x: 3,
      y: 8,
      facing: 'right',
      sprite: 'thief',
      name: 'どろぼうだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'hideout-grunt1',
    },
    {
      id: 'hideout-grunt2',
      x: 12,
      y: 6,
      facing: 'left',
      sprite: 'thief',
      name: 'どろぼうだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'hideout-grunt2',
    },
    {
      id: 'hideout-keyman',
      x: 8,
      y: 2,
      facing: 'down',
      sprite: 'thief',
      name: 'どろぼうだんの かぎばん',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
  ],
  signs: [],
};

/** どろぼうだんの アジト B1F。おくに ボスが いる */
const hideout2: GameMap = {
  id: 'hideout2',
  name: 'どろぼうだんの アジト B1F',
  rows: [
    'wwwwwwwwwwwwwww',
    'wxxfffxwfffffkw',
    'wfffffxwfffffkw',
    'wfffffxwffkffkw',
    'wffffffwffkfffw',
    'wwwwfwwwffkfffw',
    'wffffffffffkkfw',
    'wfkkkkkkkfffffw',
    'wffffffffffffkw',
    'wfffffkkkkkfffw',
    'wfPfffffffffffw',
    'wffffffffffffmw',
    'wwwwwwwwwwwwwww',
  ],
  warps: [{ x: 13, y: 11, to: 'hideout1', tx: 12, ty: 2, facing: 'down' }],
  npcs: [
    {
      id: 'hideout-grunt4',
      x: 2,
      y: 6,
      facing: 'right',
      sprite: 'thief',
      name: 'どろぼうだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'hideout-grunt4',
    },
    {
      id: 'thief-boss',
      x: 3,
      y: 2,
      facing: 'down',
      sprite: 'boss',
      name: 'どろぼうだんの ボス クロマル',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      hideIf: 'beatThiefBoss',
    },
  ],
  signs: [],
};

/** 4 つめの ジムが ある まち */
const town5: GameMap = {
  id: 'town5',
  name: 'いかずちシティ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTT',
    'T.....LQQQQQQQQL.....T',
    'T.....KKKKKKKKKK.....T',
    'T.....KKVKKKKVKK.....T',
    'T.....KVKKJGKKVK.....T',
    'T........S.=.........T',
    'T..........=.........T',
    'T.ooooo....=...bbbb..T',
    'T.ooooo....=...bbbb..T',
    'T.WODOW....=...WODW..T',
    'T...=......=.....=...T',
    '======================',
    'T....*...............T',
    'T..hhh..........hhh..T',
    'T..WOW....*.....WOW..T',
    'TTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 11, to: 'route4', tx: 30, ty: 9, facing: 'left' },
    {
      x: 21,
      y: 11,
      to: 'route5',
      tx: 1,
      ty: 6,
      facing: 'right',
      requires: 'heardLegend',
      blockedLines: ['ひがしの いわおやまへ つづく みちだ。', '（いまは ようじが ない……）'],
    },
    {
      x: 11,
      y: 4,
      to: 'gym4',
      tx: 7,
      ty: 16,
      facing: 'up',
      requires: 'openedCastle',
      blockedLines: ['おおきな とびらは かたく\nとざされて いる。', '（とびらの ひだりの かべに\nなにかを はめる くぼみが\nある……）'],
    },
    { x: 4, y: 9, to: 'center5', tx: 5, ty: 6, facing: 'up' },
    { x: 17, y: 9, to: 'shop5', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town5-maniac',
      x: 13,
      y: 7,
      facing: 'down',
      sprite: 'boy',
      name: 'どうくつマニア',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'town5-boy',
      x: 8,
      y: 12,
      facing: 'down',
      sprite: 'boy',
      name: 'おとこのこ',
      lines: ['ジムリーダーの としおさんは\nさいきょうの トレーナー！\nあいぼうは さいきょうの タケモン\nとしぶー なんだって！', 'バッジを 4 つ もった\nトレーナーとしか たたかわない\nんだって。'],
    },
    {
      id: 'town5-oldman',
      x: 15,
      y: 12,
      facing: 'left',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['どろぼうだんを やっつけて\nくれたのは おまえさんか！', 'おかげで まちに へいわが\nもどったわい。'],
    },
  ],
  inspects: [{ x: 10, y: 4, script: 'castle-panel' }],
  tileSwaps: [
    { x: 10, y: 4, flag: 'openedCastle', texture: 'tile-badge-panel-full' },
    { x: 11, y: 4, flag: 'openedCastle', texture: 'tile-castle-gate-open' },
  ],
  signs: [{ x: 9, y: 5, lines: ['いかずちじょう（タケモンジム）\nあるじ： ジムリーダー としお\n「さいきょうの タケモン としぶーの つかいて」'] }],
};

const gym4: GameMap = {
  id: 'gym4',
  name: 'いかずちじょう',
  rows: [
    'ZZZZZNZZZNZZZZZ',
    'ZAXXXXXEXXXXXAZ',
    'ZXXXXXXCXXXXXXZ',
    'ZXXIXXXCXXXIXXZ',
    'ZXXXXXXCXXXXXXZ',
    'ZZZZZNXCXNZZZZZ',
    'ZAXXXXXCXXXXXAZ',
    'ZXXIXXXCXXXIXXZ',
    'ZXXXXXXCXXXXXXZ',
    'ZXXIXXXCXXXIXXZ',
    'ZXXXXXXCXXXXXXZ',
    'ZXXIXXXCXXXIXXZ',
    'ZZZZZNXCXNZZZZZ',
    'ZAXXXXXCXXXXXAZ',
    'ZXXIXXXCXXXIXXZ',
    'ZXXXXXXCXXXXXXZ',
    'ZXXXXXXCXXXXXXZ',
    'ZZZZZZZmZZZZZZZ',
  ],
  warps: [{ x: 7, y: 17, to: 'town5', tx: 11, ty: 5, facing: 'down' }],
  npcs: [
    {
      id: 'gym4-guard',
      x: 5,
      y: 15,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'しろの もんばん',
      lines: ['ようこそ いかずちじょうへ。', 'この しろの あるじ としおさまは\nこの ちほう さいきょうの\nトレーナー だ。', 'あかい じゅうたんの さき……\nたまざで まって おられる。\nこころして すすめ！'],
    },
    {
      id: 'gym4-leader',
      x: 7,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー としお',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym4-trainer1',
      x: 10,
      y: 10,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ライ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym4-trainer1',
    },
    {
      id: 'gym4-trainer2',
      x: 4,
      y: 7,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー カミナ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym4-trainer2',
    },
  ],
  signs: [],
};

/** しおさいタウンの みなみの うみ。いわの あいだを ふねで すすむ ダンジョン */
const sea: GameMap = {
  id: 'sea',
  name: 'うずしおの うみ',
  boat: true,
  rows: [
    'RRRRRRqRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRqqqRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRqqqRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRqqqRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRqqqRRRRsRRRRRRRRRRRRRRRRRRRRRRR',
    'RRRRRqqqqqqqqqqqqqqqqRRRqqqRRRRRqqqR',
    'RRRRRqqqqqqqqqqqqqqqqqqqqqq>>>>>qqqR',
    'RRRRRqqqqqqqqqqqqqqqqRRRqqqRRRRRqqqR',
    'RRRRRRRRRRRRRRRRRRqqqRRRR_RRRRRRR_RR',
    'RRRRRRRRRRRRRRRRRRqqqRRRR_RRRRRRR_RR',
    'RRRRRRRRRRRRRRRRRRqqqRRRR_RRRRRRR_RR',
    'RRRRRRRRRRRRRRRRRRqqqRRRR_RRRRRRR_RR',
    'RRRqqqqqqqqqqqqqqqqqqRRRqqqRRRRRqqqR',
    'RRRqqqqqqqqqqqqqqqqqqqqqqqq<<<<<qqqR',
    'RRRqqqqqqqqqqqqqqqqqqRRRqqqRRRRRqqqR',
    'RRRqqqRRRRsRRRRRRRqqqRRRRRRRRRRRR_RR',
    'RRRqqqRRRRRRRRRRRRqqqRRRRRRRRRRRR_RR',
    'RRRqqqRRRRRRRRRRRRqqqRRRRRRRRRRRR_RR',
    'RRRqqqRRRRRRRRRRRRqqqRRRRRRRRRRRR_RR',
    'RRRqqqRRRRRRRRRRRRRsRRRRRRRRRRRqqqqR',
    'RRRqqqqqqqqqqqqqqqqqqqq<<<<<<<<qqqqR',
    'RRRqqqqqqqqqqqqqqqqqqqqRRRRRRRRqqqqR',
    'RRRqqqqqqqqqqqqqqqqqqqqRRRRRRRRRRnRR',
    'RRRRqqqRRRRRRqqqRRRRqqqRRRRRRRRRRRRR',
    'RqqqqqqqqqRqqqqqqqqRqqqRRRRRRRRRRRRR',
    'RqqqqqqqqqRqqqqqqzqRqqqRRRRRRRRRRRRR',
    'RqqMMiMMqqRqzqqqqqqRqqqRRRRRRRRRRRRR',
    'RqqMMMMMqqRqqqqqqqqRqqqRRRRRRRRRRRRR',
    'RqqMMMMMqqRqqqqqqqqRqqqRRRRRRRRRRRRR',
    'RqqqqqqqqqRqqqqqyqqRqqqRRRRRRRRRRRRR',
    'RqqqqqqqqqRqzqqqqqqRqqqRRRRRRRRRRRRR',
    'RqqqqqqqqqRqqqqqqqqRqqqRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRqqqRRRRRRRRRRRRR',
    'RRRRRRRRRRRRRRRRRRRRRqRRRRRRRRRRRRRR',
  ],
  warps: [
    { x: 6, y: 0, to: 'town4', tx: 6, ty: 16, facing: 'up' },
    { x: 21, y: 33, to: 'island', tx: 10, ty: 1, facing: 'down' },
    // しおが ひくと しずんだ ふねの いりぐちが あらわれる
    {
      x: 5, y: 26, to: 'wreck', tx: 7, ty: 11, facing: 'up', requires: 'lowTide',
      blockedLines: ['うみの そこに ふねの かげが みえる。', '（しおが ひけば\nなかに はいれそうだ……）'],
    },
    // うずしお（すいこまれると べつの ばしょへ）
    { x: 12, y: 26, to: 'sea', tx: 6, ty: 1, facing: 'down', spin: true },
    { x: 17, y: 25, to: 'sea', tx: 25, ty: 6, facing: 'right', spin: true },
    { x: 12, y: 30, to: 'sea', tx: 2, ty: 30, facing: 'right', spin: true },
    // しおが ひいた ときだけ あらわれる うず
    { x: 16, y: 29, to: 'islet', tx: 7, ty: 11, facing: 'up', spin: true, when: 'lowTide' },
  ],
  inspects: [{ x: 33, y: 22, script: 'sea-lighthouse' }],
  npcs: [
    {
      id: 'sea-trainer1',
      x: 12,
      y: 4,
      facing: 'down',
      sprite: 'oldman',
      name: 'ふなのり ゴウ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'sea-trainer1',
    },
    {
      id: 'sea-trainer2',
      x: 10,
      y: 15,
      facing: 'up',
      sprite: 'girl',
      name: 'つりびと ナミ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'sea-trainer2',
    },
  ],
  signs: [],
};

/** うみの むこうの しま。4 つめの ジムが ある */
const island: GameMap = {
  id: 'island',
  name: 'うずしおじま',
  rows: [
    '~~~~~~~~~~d~~~~~~~~~~~',
    '~~~~ssssssdssssss~~~~~',
    '~~~sssssss=ssssssss~~~',
    '~~s..T....=.S..T...s~~',
    '~~s...bbbbbbbb.....s~~',
    '~~s...bbbbbbbb.....s~~',
    '~~s...bbbbbbbb.....s~~',
    '~~s...WOWWDWOW.....s~~',
    '~~s.......=...ooooos~~',
    '~~s..T....=...ooooos~~',
    '~~s.......=...WODOWs~~',
    '~~s.*.....=======..s~~',
    '~~s......T....*....s~~',
    '~~ssssssssssssssssss~~',
    '~~~~sssssssssssss~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { x: 10, y: 0, to: 'sea', tx: 21, ty: 32, facing: 'up' },
    { x: 10, y: 7, to: 'islandgym', tx: 5, ty: 12, facing: 'up' },
    { x: 16, y: 10, to: 'center6', tx: 5, ty: 6, facing: 'up' },
  ],
  npcs: [
    {
      id: 'island-girl',
      x: 7,
      y: 11,
      facing: 'down',
      sprite: 'girl',
      name: 'しまの おんなのこ',
      lines: ['うずしおじまへ ようこそ！', 'ジムリーダーの あらいそさんは\nいろんな タイプの タケモンを\nつかいこなすのよ。'],
    },
  ],
  signs: [{ x: 12, y: 3, lines: ['うずしおじま タケモンジム\nジムリーダー： あらいそ\n「うずまく なみの ように」'] }],
};

const islandgym: GameMap = {
  id: 'islandgym',
  name: 'うずしおジム',
  rows: [
    'wwwwwwwwwww',
    'wPfffffffPw',
    'wfffffffffw',
    'wfffffffffw',
    'wffPfffPffw',
    'wfffffffffw',
    'wPfffffffPw',
    'wfffffffffw',
    'wfffPfPfffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wfffffffffw',
    'wwwwwmwwwww',
  ],
  warps: [{ x: 5, y: 13, to: 'island', tx: 10, ty: 8, facing: 'down' }],
  npcs: [
    {
      id: 'islandgym-leader',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらいそ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'islandgym-trainer1',
      x: 2,
      y: 9,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー イソベ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'islandgym-trainer1',
    },
    {
      id: 'islandgym-trainer2',
      x: 8,
      y: 5,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ウズ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'islandgym-trainer2',
    },
  ],
  signs: [],
};

/** うみの そこの しずんだ ふね（しおが ひいた ときだけ はいれる） */
const wreck: GameMap = {
  id: 'wreck',
  name: 'しずんだ ふね',
  rows: [
    'BBBBBBBBBBBBBBBB',
    'BeeteeeBjeeeeeaB',
    'BeeeeeeBeeeeeeeB',
    'BeeeeeeBeeeeeeeB',
    'BeeeeeeeeeeeeeeB',
    'BBBBeBBBBBBBeBBB',
    'BaeeeeeeeeeeeeeB',
    'BeeeeeeeeeeeeeeB',
    'BeeeeeeeeeeeeeeB',
    'BBBBBBBeBBBBBBBB',
    'BeeeeeeeeeeeeeeB',
    'BeeeeeeeeeeeeeeB',
    'BeeeeeemeeeeeeeB',
    'BBBBBBBBBBBBBBBB',
  ],
  warps: [
    { x: 7, y: 12, to: 'sea', tx: 5, ty: 25, facing: 'up' },
    // ふねの いちばん おくへ おりる ハッチ
    { x: 8, y: 1, to: 'wreck2', tx: 2, ty: 7, facing: 'right' },
  ],
  npcs: [
    {
      id: 'wreck-trainer1',
      x: 11,
      y: 7,
      facing: 'left',
      sprite: 'oldman',
      name: 'ダイバー カイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'wreck-trainer1',
    },
    {
      id: 'wreck-trainer2',
      x: 12,
      y: 2,
      facing: 'down',
      sprite: 'girl',
      name: 'トレジャーハンター サンゴ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'wreck-trainer2',
    },
  ],
  signs: [],
  inspects: [
    { x: 1, y: 6, script: 'wreck-chest-1' },
    { x: 14, y: 1, script: 'wreck-chest-2' },
    { x: 3, y: 1, script: 'wreck-diary' },
  ],
  tileSwaps: [
    { x: 1, y: 6, flag: 'openedWreckChest1', texture: 'tile-chest-open' },
    { x: 14, y: 1, flag: 'openedWreckChest2', texture: 'tile-chest-open' },
  ],
};

/** しずんだ ふねの いちばん おく（せんそこ）。えらばなかった あいぼうが かくれて いる */
const wreck2: GameMap = {
  id: 'wreck2',
  name: 'しずんだ ふねの おく',
  rows: [
    'BBBBBBBBBBBB',
    'BeeeBeeeeeeB',
    'BeBeBeBBBBeB',
    'BeBeeeBeeBeB',
    'BeBBBBBeBBeB',
    'BeeeeeeeeeeB',
    'BBBBBeBBBBBB',
    'BjeeeeeeeeeB',
    'BBBBBBBBBBBB',
  ],
  warps: [{ x: 1, y: 7, to: 'wreck', tx: 8, ty: 2, facing: 'down' }],
  npcs: [
    {
      // ふねに まよいこんだ、さいしょに えらばなかった ほうの あいぼう
      id: 'wreck-starter',
      x: 8,
      y: 3,
      facing: 'down',
      sprite: 'takemon-ritsumon',
      name: 'まよいこんだ タケモン',
      lines: ['キュイッ！'],
      symbol: { species: 'ritsumon', level: 25, flag: 'metWreckStarter', otherStarter: true },
    },
  ],
  signs: [],
};

/** うずしおの さきに ある ひみつの かざんじま。ゴツゴツした いわやに うみの ぬしが すんで いる */
const islet: GameMap = {
  id: 'islet',
  name: 'かざんじま',
  rows: [
    '~~~~~~~~~~~~~~~',
    '~~~~~#####~~~~~',
    '~~~##&&&&&##~~~',
    '~~##&&###&&##~~',
    '~~#%%#####%%#~~',
    '~##%%##%##%%##~',
    '~#%%%##%##%%%#~',
    '~#%#%%%%%%%#%#~',
    '~#%%%%%#%%%%%#~',
    '~##%#%%%%%#%##~',
    '~~##%%%%%%%##~~',
    '~~~##%%d%%##~~~',
    '~~~~~~z~~~~~~~~',
    '~~~~~~~~~~~~~~~',
  ],
  warps: [{ x: 6, y: 12, to: 'sea', tx: 14, ty: 24, facing: 'down', spin: true }],
  npcs: [
    {
      id: 'kaenryou',
      x: 7,
      y: 5,
      facing: 'down',
      sprite: 'takemon-kaenryou',
      name: 'かえんりょう',
      lines: ['ゴアアアアッ！'],
      symbol: { species: 'kaenryou', level: 30, flag: 'metUzuryu' },
    },
  ],
  signs: [],
};

// ================= だい 2 しょう：ちくりんの おう =================

/** いかずちシティの ひがしの やまみち */
const route5: GameMap = {
  id: 'route5',
  name: '5ばんどうろ',
  rows: [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'R,,,,,....RRRRR,,,,,,.....RRRR',
    'R,,,,,....RRRRR,,,,,,......HRR',
    'R....=========R.......=====.RR',
    'R....=...RRR..=...RR...,,,=.RR',
    'R,,..=...RRR..=...RR...,,,=.RR',
    '=====....,,,,.=====....,,,=.RR',
    'R...S....,,,,.....=RR.......RR',
    'R..RR....,,,,.....=RR..RRR...R',
    'R..RR.............=====RRR...R',
    'R......RRR....,,,,......,,,,.R',
    'R......RRR....,,,,......,,,,.R',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  warps: [
    { x: 0, y: 6, to: 'town5', tx: 20, ty: 11, facing: 'left' },
    { x: 27, y: 2, to: 'cave2', tx: 1, ty: 5, facing: 'right' },
  ],
  npcs: [
    {
      id: 'route5-trainer1',
      x: 12,
      y: 5,
      facing: 'left',
      sprite: 'oldman',
      name: 'やまおとこ ガンテツ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route5-trainer1',
    },
    {
      id: 'route5-trainer2',
      x: 17,
      y: 2,
      facing: 'down',
      sprite: 'girl',
      name: 'ピクニックガール ミドリ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route5-trainer2',
    },
    {
      id: 'route5-trainer3',
      x: 22,
      y: 7,
      facing: 'left',
      sprite: 'boy',
      name: 'たんけんしょうねん ケン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route5-trainer3',
    },
  ],
  signs: [{ x: 4, y: 7, lines: ['5ばんどうろ\n→ いわおやまの どうくつ\n← いかずちシティ'] }],
};

/** いわおやまの どうくつ：いわを おして みちを ひらく */
const cave2: GameMap = {
  id: 'cave2',
  name: 'いわおやまの どうくつ',
  rows: [
    'UUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvvvvvUUUUUUUUUUUUUUUUU',
    'UvvvvvvUUUUUUuUUUUUUUUUU',
    'UvvuuuuuuuuuuuuuuuuuuuUU',
    'UvvuvvvUUUUuUuUUUUUUUuUU',
    'uuuuvvvUUUUuuuUUUUUUUuUU',
    'UvvvvvvUUUUUUUUUUUUUUuUU',
    'UvvvvvvUUUUUUUUUUUUUUuuU',
    'UvvvvvvUUUUUUUUUUUUUUuuu',
    'UvvvvvvUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUUUUUUUUUUUU',
  ],
  warps: [
    { x: 0, y: 5, to: 'route5', tx: 27, ty: 3, facing: 'down' },
    { x: 23, y: 8, to: 'town6', tx: 1, ty: 10, facing: 'right' },
  ],
  boulders: [{ x: 13, y: 3 }],
  npcs: [
    {
      id: 'cave2-hiker',
      x: 3,
      y: 6,
      facing: 'up',
      sprite: 'oldman',
      name: 'やまのぼりの おじさん',
      lines: [
        'この さきの ほそい みちを\nおおきな いわが ふさいで いる。',
        'いわは うしろから おすと\n1 マス うごくんだ。',
        'でも おくまで おしこむと\nもう うごかせなく なるぞ。\nよこの ぬけみちを つかうと いい。',
        'うまく いかなかったら\nいちど どうくつを でて\nはいりなおせば もとに もどるよ。',
      ],
    },
    {
      id: 'cave2-grunt1',
      x: 4,
      y: 9,
      facing: 'up',
      sprite: 'thief',
      name: 'くろたけだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'cave2-grunt1',
    },
    {
      id: 'cave2-grunt2',
      x: 22,
      y: 7,
      facing: 'left',
      sprite: 'thief',
      name: 'くろたけだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'cave2-grunt2',
    },
  ],
  signs: [],
};

/** いわおやまの ふもとの まち */
const town6: GameMap = {
  id: 'town6',
  name: 'ごつごつタウン',
  rows: [
    'RRRRRRRRRRRRRRRRRRRRRR',
    'R....hhhhhhhh.......RR',
    'R....hhhhhhhh.......RR',
    'R....WWOWDWOW.......RR',
    'R........=.S.........R',
    'R........=...........R',
    'R.ooooo..=....bbbb...R',
    'R.ooooo..=....bbbb...R',
    'R.WODOW..=....WODW...R',
    'R...=....=......=....R',
    '======================',
    'R....*.........*.....R',
    'R..hhh...........hhh.R',
    'R..WOW...........WOW.R',
    'RRRRRRRRRRRRRRRRRRRRRR',
  ],
  warps: [
    { x: 0, y: 10, to: 'cave2', tx: 22, ty: 8, facing: 'left' },
    {
      x: 21,
      y: 10,
      to: 'route6',
      tx: 1,
      ty: 7,
      facing: 'right',
      requires: 'beatGym6Leader',
      blockedLines: ['ゆきやまへ つづく みちだ。', '「ふぶきが ひどい。\nごつごつバッジを もつ つよい\nトレーナーしか とおせないよ」'],
    },
    { x: 9, y: 3, to: 'gym6', tx: 6, ty: 11, facing: 'up' },
    { x: 4, y: 8, to: 'center7', tx: 5, ty: 6, facing: 'up' },
    { x: 16, y: 8, to: 'shop6', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town6-boy',
      x: 16,
      y: 1,
      facing: 'down',
      sprite: 'boy',
      name: 'おとこのこ',
      lines: ['7ばんどうろの たけやぶの どこかに\n「タケマウンテン」へ つづく\nかくれみちが あるんだって！', 'おくには いわの よろいを きた\nたけジャックが いるらしいよ。', 'でも みちが みえないから\nだれも たどりつけないんだ……'],
    },
    {
      id: 'town6-oldman',
      x: 12,
      y: 9,
      facing: 'down',
      sprite: 'oldman',
      name: 'いしやの おじいさん',
      lines: ['ここは いしの まち ごつごつタウン。', 'ジムリーダーの あらいわは\nいわの ように かたい おとこじゃ。', 'いわタイプには くさや みずの\nわざが よく きくぞい。'],
    },
    {
      id: 'town6-girl',
      x: 19,
      y: 10,
      facing: 'left',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['この さきは ゆきやまに\nつづいて いるの。', 'ふぶきが ひどいから\nごつごつバッジを もって いる\nひとしか とおれないんだって。'],
    },
  ],
  signs: [{ x: 11, y: 4, lines: ['ごつごつジム\nリーダー あらいわ\n「いわは くだけない！」'] }],
};

/** ごつごつジム：いわを どかして リーダーの へやへ */
const gym6: GameMap = {
  id: 'gym6',
  name: 'ごつごつジム',
  rows: [
    'UUUUUUUUUUUUU',
    'URuuuuuuuuuRU',
    'UuuuuuuuuuuuU',
    'UuuuuuuuuuuuU',
    'UUUUUUuUUUUUU',
    'UuuuuuuuuuuuU',
    'UuUUUUuUUUUuU',
    'UuUuuuuuuuUuU',
    'UuuuRuuuRuuuU',
    'UUUuuuuuuuUUU',
    'UuuuuuuuuuuuU',
    'UuuuuuuuuuuuU',
    'UUUUUUmUUUUUU',
  ],
  warps: [{ x: 6, y: 12, to: 'town6', tx: 9, ty: 4, facing: 'down' }],
  boulders: [{ x: 6, y: 5 }],
  npcs: [
    {
      id: 'gym6-guide',
      x: 4,
      y: 11,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムの あんないにん',
      lines: ['ようこそ ごつごつジムへ！', 'リーダーの へやの いりぐちは\nいわで ふさがれて いる。', 'まっすぐ おしあげると\nつまって しまうぞ。\nよこから おして どかすんだ！'],
    },
    {
      id: 'gym6-leader',
      x: 6,
      y: 2,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらいわ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym6-trainer1',
      x: 4,
      y: 7,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ガン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym6-trainer1',
    },
    {
      id: 'gym6-trainer2',
      x: 10,
      y: 3,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー セキ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym6-trainer2',
    },
  ],
  signs: [],
};

/** ゆきやまの みち：こおりの いけを すべって わたる */
const route6: GameMap = {
  id: 'route6',
  name: '6ばんどうろ',
  rows: [
    '!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!',
    '!::::;;;;::::!!!!!!!!!!!!!;;;;:::::::::!',
    '!::;;;;;;:!::!!!!!!!!!!!!!;;;;::!!:::::!',
    '!:::;;;;:::::!/////!//!!/!::::::!!::;;;!',
    '!!!:::::::;;;!!///////!!/!:::::::::::;;!',
    '!::::!!::;;;;:///!//////!!::;;;::::::;;!',
    '!::::!!::;;;;!//////!!///!::;;;::!!::::!',
    ':::::::::::::!/////!//!//::::::::!!:::::',
    '!;;;:::!!::::!!/!//////!/!!!:::::::::::!',
    '!;;;;::!!:;;;!///////!///!;;;;::::;;;::!',
    '!;;;;:::::;;;!!!!!!!!!!!!!;;;;::::;;;::!',
    '!::::::::::::!!!!!!!!!!!!!:::::::::::::!',
    '!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!',
  ],
  warps: [
    { x: 0, y: 7, to: 'town6', tx: 20, ty: 10, facing: 'left' },
    { x: 39, y: 7, to: 'town7', tx: 1, ty: 10, facing: 'right' },
  ],
  npcs: [
    {
      id: 'route6-trainer1',
      x: 8,
      y: 3,
      facing: 'down',
      sprite: 'boy',
      name: 'スキーヤー ユウキ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route6-trainer1',
    },
    {
      id: 'route6-trainer2',
      x: 10,
      y: 9,
      facing: 'left',
      sprite: 'girl',
      name: 'スノーガール ハル',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route6-trainer2',
    },
    {
      id: 'route6-hiker',
      x: 11,
      y: 6,
      facing: 'right',
      sprite: 'oldman',
      name: 'スキーの おじさん',
      lines: ['この さきは こおった いけだ。', 'こおりの うえでは なにかに\nぶつかるまで とまれないぞ。', 'いわに ぶつかって とまる ばしょを\nつないで むこうぎしを めざすんだ。', 'わからなく なったら\nいちど もどって やりなおせ！'],
    },
    {
      id: 'route6-kanbu',
      x: 28,
      y: 7,
      facing: 'left',
      sprite: 'boss',
      name: 'くろたけだん かんぶ フブキ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route6-kanbu',
    },
  ],
  signs: [],
};

/** ゆきに うもれた しずかな まち */
const town7: GameMap = {
  id: 'town7',
  name: 'ゆきみタウン',
  rows: [
    '!!!!!!!!!!!!!!!!!?!!!!',
    '!::::bbbbbbbb:+:::::!!',
    '!::::bbbbbbbb:::::::!!',
    '!::::WWOWDWOW:::::::!!',
    '!+:::::::=:S:::::::::!',
    '!::::::::=::::::::::+!',
    '!:ooooo::=::::hhhh:::!',
    '!:ooooo::=::::hhhh:::!',
    '!:WODOW::=::::WODW:::!',
    '!:::=::::=::::::=::::!',
    '::::::::::::::::::::::',
    '!::::;;;::::::::;;;::!',
    '!::bbb::::+::::::bbb:!',
    '!::WOW:::::::::::WOW:!',
    '!!!!!!!!!!!!!!!!!!!!!!',
  ],
  warps: [
    {
      x: 17,
      y: 0,
      to: 'iceshrine',
      tx: 6,
      ty: 12,
      facing: 'up',
      requires: 'openedIceShrine',
      blockedLines: ['ゆきの いわに ちいさな ひびが\nはいって いる。', 'むこうから つめたい かぜが\nふいて くる……'],
    },
    { x: 0, y: 10, to: 'route6', tx: 38, ty: 7, facing: 'left' },
    {
      x: 21,
      y: 10,
      to: 'route7',
      tx: 1,
      ty: 6,
      facing: 'right',
      requires: 'beatGym7Leader',
      blockedLines: ['ひがしの 7ばんどうろへ つづく みちだ。', '「ゆきくずれで あぶないよ。\nふぶきバッジを もつ つよい\nトレーナーしか とおせないんだ」'],
    },
    { x: 9, y: 3, to: 'gym7', tx: 5, ty: 13, facing: 'up' },
    { x: 4, y: 8, to: 'center8', tx: 5, ty: 6, facing: 'up' },
    { x: 16, y: 8, to: 'shop7', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town7-girl',
      x: 12,
      y: 10,
      facing: 'down',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['ゆきみジムの あらゆきさんは\nとっても クールなの。', 'ジムの なかは ぜんぶ こおり！\nすべって すべって たいへんよ。'],
    },
    {
      id: 'town7-oldman',
      x: 18,
      y: 5,
      facing: 'left',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['ひがしの 7ばんどうろを ぬけると\nたけのみやこが ある。', 'この ちほうで いちばん\nおおきな みやこじゃ。', 'ゆきくずれが あるから\nふぶきバッジが ないと\nとおして もらえんぞ。'],
    },
    {
      id: 'town7-granny',
      x: 13,
      y: 12,
      facing: 'up',
      sprite: 'oldman',
      name: 'おばあさん',
      lines: [
        'この まちには ゆきだるまが\n4 つ あるじゃろ。',
        'むかしから うたわれて いる\nこもりうたが あってのう……',
        '♪ いちばん はじめは\n  おひさま のぼる だるま',
        '♪ にばんめ さむい\n  きたかぜ ふく だるま',
        '♪ さいごは おひさま\n  しずむ ほうの だるま',
        '♪ そろえば ほこらの\n  こおりの じょおうが めをさます……',
        'ほっほっほ。ただの むかしばなしじゃよ。',
      ],
    },
  ],
  inspects: [
    { x: 20, y: 5, script: 'snowman-east' },
    { x: 14, y: 1, script: 'snowman-north' },
    { x: 1, y: 4, script: 'snowman-west' },
    { x: 10, y: 12, script: 'snowman-south' },
  ],
  tileSwaps: [{ x: 17, y: 0, flag: 'openedIceShrine', texture: 'tile-snow' }],
  signs: [{ x: 11, y: 4, lines: ['ゆきみジム\nリーダー あらゆき\n「こおりの ように つめたく つよく」'] }],
};

/** ゆきみジム：こおりの ゆかを すべって リーダーの もとへ */
const gym7: GameMap = {
  id: 'gym7',
  name: 'ゆきみジム',
  rows: [
    '!!!!!!!!!!!',
    '!:::::::::!',
    '!:::::::::!',
    '!!!!!:!!!!!',
    '!///!//!//!',
    '!////!////!',
    '!//!/////!!',
    '!///!!!/!/!',
    '!//!//////!',
    '!/////////!',
    '!///!/////!',
    '!!!!!:!!!!!',
    '!:::::::::!',
    '!:::::::::!',
    '!!!!!m!!!!!',
  ],
  warps: [{ x: 5, y: 14, to: 'town7', tx: 9, ty: 4, facing: 'down' }],
  npcs: [
    {
      id: 'gym7-leader',
      x: 5,
      y: 1,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらゆき',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym7-trainer1',
      x: 8,
      y: 13,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー コオリ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym7-trainer1',
    },
    {
      id: 'gym7-trainer2',
      x: 2,
      y: 2,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー ミゾレ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym7-trainer2',
    },
    {
      id: 'gym7-guide',
      x: 2,
      y: 12,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムの あんないにん',
      lines: ['ようこそ ゆきみジムへ！', 'この こおりの へやを すべって\nうえの リーダーの へやを めざせ！', 'すべって いる あいだは\nとまれないぞ。よく かんがえろ！'],
    },
  ],
  signs: [],
};

/** ゆきやまから たけのみやこへ */
const route7: GameMap = {
  id: 'route7',
  name: '7ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T::::::::::::......................T',
    'T::;;;;;:::::..,,,,,,...........TT.T',
    'T::;;;;;:::::..,,,,,,.....TT....TT.T',
    'T::::::::::::..,,,,,,..............T',
    'T::::::::::::......................T',
    ':::::::::::::=======================',
    'T::::::::::::......................T',
    'T:::;;;;;;:::...TT......,,,,,,,....T',
    'T:::;;;;;;:::...TT......,,,,,,,....T',
    'T:::;;;;;;:::...........,,,,,,,....T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT"""""""TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT"TTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT"TTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTT"""""TTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTT"TTTTTTTTTTTT',
  ],
  warps: [
    { x: 23, y: 17, to: 'takemountain', tx: 11, ty: 16, facing: 'up' },
    { x: 0, y: 6, to: 'town7', tx: 20, ty: 10, facing: 'left' },
    { x: 35, y: 6, to: 'town8', tx: 1, ty: 9, facing: 'right' },
  ],
  npcs: [
    {
      id: 'route7-trainer1',
      x: 9,
      y: 4,
      facing: 'down',
      sprite: 'boy',
      name: 'たんけんか ソラ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route7-trainer1',
    },
    {
      id: 'route7-trainer2',
      x: 20,
      y: 8,
      facing: 'up',
      sprite: 'girl',
      name: 'エリートトレーナー アオイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route7-trainer2',
    },
    {
      id: 'route7-trainer3',
      x: 28,
      y: 4,
      facing: 'down',
      sprite: 'oldman',
      name: 'やまおとこ ダイチ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route7-trainer3',
    },
  ],
  signs: [],
};

/** ちほうで いちばん おおきな みやこ */
/** たけのみやこの きた。タケモンリーグへ つづく 8ばんどうろ（だい 3 しょう） */
const route8: GameMap = {
  id: 'route8',
  name: '8ばんどうろ',
  rows: [
    'TTTTTTTTTT=TTTTTTTTT',
    'T,,,,TTTTT=TTTT,,,,T',
    'T,,,,,,,,,=,,,,,,,,T',
    'T,TTTT,,,,=,,,,TTT,T',
    'T,T,,,,,..=...,,,T,T',
    'T,T,,TTTTT=TTTTT,,,T',
    'T,,,,T,,,,=,,,,T,,,T',
    'TTTT,T,,,,=,,,,T,TTT',
    'T,,,,,,,..=,,,,,,,,T',
    'T,TTTTTT,,=,TTTTTT,T',
    'T,,,,,,T,,=,T,,,,,,T',
    'TTTT,,,T,,=,T,,TTTTT',
    'T,,,,,,,,,=,,,,,,,,T',
    'T,,TTTTT,.=..TTTT,,T',
    'T,,,,,,,,,=,,,,,,,,T',
    'TTTTTT,,,,=,,,,TTTTT',
    'T,,,,,,,S.=.,,,,,,,T',
    'TTTTTTTTTT=TTTTTTTTT',
  ],
  warps: [
    { x: 10, y: 17, to: 'town8', tx: 21, ty: 1, facing: 'down' },
    { x: 10, y: 0, to: 'vroad1', tx: 7, ty: 17, facing: 'up' },
  ],
  npcs: [
    {
      id: 'route8-trainer1',
      x: 12,
      y: 13,
      facing: 'left',
      sprite: 'boy',
      name: 'エリートトレーナー カイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route8-trainer1',
    },
    {
      id: 'route8-trainer2',
      x: 8,
      y: 8,
      facing: 'right',
      sprite: 'girl',
      name: 'エリートトレーナー ミオ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route8-trainer2',
    },
    {
      id: 'route8-trainer3',
      x: 12,
      y: 4,
      facing: 'left',
      sprite: 'oldman',
      name: 'やまおとこ ゴウ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'route8-trainer3',
    },
  ],
  signs: [{ x: 8, y: 16, lines: ['8ばんどうろ\n「この さき チャンピオンロード\nタケモンリーグ」'] }],
};

/** チャンピオンロード 1F：バッジの もん 8 つ と いわの へや */
const vroad1: GameMap = {
  id: 'vroad1',
  name: 'チャンピオンロード',
  rows: [
    'UUUUUUUuUUUUUUU',
    'UvUvvvvvvvvvUvU',
    'UUUvvvvvUUvvvvU',
    'UvvUvUvUvvvUvvU',
    'UuuuUuUuuuUuuuU',
    'UuuUuUuuuuuuuuU',
    'UuuuuuuuuUuuUuU',
    'UuuuuuuuUuuuuuU',
    'UUUUUUU|UUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
    'UUUUUUUuUUUUUUU',
  ],
  warps: [
    { x: 7, y: 18, to: 'route8', tx: 10, ty: 1, facing: 'down' },
    { x: 7, y: 0, to: 'vroad2', tx: 7, ty: 15, facing: 'up' },
  ],
  boulders: [
    { x: 8, y: 5 },
    { x: 13, y: 1 },
    { x: 4, y: 6 },
    { x: 8, y: 1 },
  ],
  npcs: [
    {
      id: 'vroad-gate1',
      x: 7,
      y: 16,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate1',
    },
    {
      id: 'vroad-gate2',
      x: 7,
      y: 15,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate2',
    },
    {
      id: 'vroad-gate3',
      x: 7,
      y: 14,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate3',
    },
    {
      id: 'vroad-gate4',
      x: 7,
      y: 13,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate4',
    },
    {
      id: 'vroad-gate5',
      x: 7,
      y: 12,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate5',
    },
    {
      id: 'vroad-gate6',
      x: 7,
      y: 11,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate6',
    },
    {
      id: 'vroad-gate7',
      x: 7,
      y: 10,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate7',
    },
    {
      id: 'vroad-gate8',
      x: 7,
      y: 9,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'もんばん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'passedGate8',
    },
  ],
  signs: [],
};

/** チャンピオンロード 2F：かくしつうろ と こおりの へや */
const vroad2: GameMap = {
  id: 'vroad2',
  name: 'チャンピオンロード 2F',
  rows: [
    'UUUUUUUuUUUUUUU',
    'UUUUUUuuuUUUUUU',
    'UUUUUUuuuUUUUUU',
    'UUUUUUUuUUUUUUU',
    'U///////U//U//U',
    'U///U/UU/////UU',
    'U/////U///////U',
    'UUU///U///////U',
    'UU/U//////////U',
    'U/////////U///U',
    'U////////U//UUU',
    'UUUUUUUuUUUUYUU',
    'UUUUUUUYYYYYYYU',
    'UvvvvvvUUUUUUvU',
    'UvvvvvvvvvvvvvU',
    'UvvvvvvuvvvvvvU',
    'UUUUUUUuUUUUUUU',
  ],
  warps: [
    { x: 7, y: 16, to: 'vroad1', tx: 7, ty: 1, facing: 'down' },
    { x: 7, y: 0, to: 'leagueyard', tx: 9, ty: 14, facing: 'up' },
    // かくしつうろの なかで もう いちど きたへ：じょおうの へや
    { x: 12, y: 11, to: 'queenroom', tx: 5, ty: 7, facing: 'up' },
  ],
  npcs: [
    {
      id: 'vroad-trainer1',
      x: 3,
      y: 14,
      facing: 'right',
      sprite: 'boy',
      name: 'エリートトレーナー レン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'vroad-trainer1',
    },
    {
      id: 'vroad-trainer2',
      x: 10,
      y: 15,
      facing: 'left',
      sprite: 'girl',
      name: 'エリートトレーナー ユイ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'vroad-trainer2',
    },
    {
      id: 'vroad-trainer3',
      x: 6,
      y: 2,
      facing: 'right',
      sprite: 'boy',
      name: 'ドラゴンつかい ゲン',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'vroad-trainer3',
    },
  ],
  signs: [],
};

/** タケモンリーグの まえ。おおきな タワーが たつ */
const leagueyard: GameMap = {
  id: 'leagueyard',
  name: 'チャンピオンタウン',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTLQQQLTTTTTTTTT',
    'TTTTTTTKVKVKTTTTTTTTT',
    'TTTTTTTKKVKKTTTTTTTTT',
    'T...LQQKVKVKQQL.....T',
    'T...KVKKKKKKKVK.....T',
    'T...KKKKKGKKKKK.....T',
    'T...................T',
    'T.rrrrr......hhhhh..T',
    'T.rrrrr......hhhhh..T',
    'T.WODOW......WODOW..T',
    'T..........S........T',
    'T...................=',
    'T...................T',
    'RRRRRRRRR.RRRRRRRRRRR',
    'RRRRRRRRRHRRRRRRRRRRR',
  ],
  warps: [
    { x: 9, y: 15, to: 'vroad2', tx: 7, ty: 1, facing: 'down' },
    { x: 9, y: 6, to: 'leaguetower', tx: 8, ty: 6, facing: 'up' },
    { x: 4, y: 10, to: 'champhouse', tx: 4, ty: 6, facing: 'up' },
    { x: 15, y: 10, to: 'champhouse2', tx: 4, ty: 6, facing: 'up' },
    { x: 20, y: 12, to: 'southsea', tx: 1, ty: 1, facing: 'right', requires: 'heardRie', blockedLines: RIE_GATE },
  ],
  npcs: [
    {
      id: 'leagueyard-sailor',
      x: 18,
      y: 13,
      facing: 'up',
      sprite: 'oldman',
      name: 'ふなのり',
      lines: ['ひがしの さんばしから\nバンブーちほうへ ふねを だして おる。', 'じょおう りえの うわさ……\nわしも しんぱいじゃ。'],
      showIf: 'heardRie',
    },
  ],
  signs: [{ x: 11, y: 11, lines: ['チャンピオンタウン\nえらばれし トレーナーが あつまる まち', 'きた： タケモンリーグ タワー'] }],
};

/** チャンピオンタウンの みぎの いえ（ワープのはねを くれる） */
const champhouse2: GameMap = {
  id: 'champhouse2',
  name: 'チャンピオンタウンの いえ',
  rows: [
    'wwwwwwwwww',
    'wPfffffkkw',
    'wffffffffw',
    'wffffttffw',
    'wffffttffw',
    'wffffffffw',
    'wffffffffw',
    'wwwwmwwwww',
  ],
  warps: [{ x: 4, y: 7, to: 'leagueyard', tx: 15, ty: 11, facing: 'down' }],
  npcs: [
    {
      id: 'champhouse2-man',
      x: 3,
      y: 3,
      facing: 'right',
      sprite: 'oldman',
      name: 'たびの おじいさん',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
  ],
  signs: [],
};

/** チャンピオンタウンの いえ（ふるい オルゴールが ある） */
const champhouse: GameMap = {
  id: 'champhouse',
  name: 'チャンピオンタウンの いえ',
  rows: [
    'wwwwwwwwww',
    'wkkff7fffw',
    'wffffffffw',
    'wffttffffw',
    'wffttffffw',
    'wffffffPfw',
    'wffffffffw',
    'wwwwmwwwww',
  ],
  warps: [{ x: 4, y: 7, to: 'leagueyard', tx: 4, ty: 11, facing: 'down' }],
  npcs: [],
  signs: [],
  inspects: [{ x: 5, y: 1, script: 'house-musicbox' }],
};

/** リーグタワー 1F：かいふくセンター と ショップ。まんなかの かいだんで してんのうへ */
/**
 * じょおうの へや（チャンピオンロード 2F の かくしつうろの おく）。
 * 5 つの おとの でる いしを じょおうの うた（チャンピオンタウンの オルゴール）の じゅんに しらべると
 * クイーンひと（Lv70）が めざめる。
 */
const queenroom: GameMap = {
  id: 'queenroom',
  name: 'じょおうの へや',
  rows: [
    'UUUUUUUUUUU',
    'UuuuuuuuuuU',
    'Uuu1uuu2uuU',
    'UuuuuuuuuuU',
    'Uu5uuuuu3uU',
    'UuuuuuuuuuU',
    'Uuuuu4uuuuU',
    'UuuuuuuuuuU',
    'UUUUUuUUUUU',
  ],
  warps: [{ x: 5, y: 8, to: 'vroad2', tx: 12, ty: 12, facing: 'down' }],
  npcs: [
    {
      id: 'queenhito',
      x: 5,
      y: 1,
      facing: 'down',
      sprite: 'takemon-queenhito',
      name: 'クイーンひと',
      lines: ['ラ～～♪'],
      showIf: 'queenAwake',
      symbol: { species: 'queenhito', level: 70, flag: 'metQueen' },
    },
  ],
  signs: [],
  inspects: [
    { x: 3, y: 2, script: 'queen-crystal-1' },
    { x: 7, y: 2, script: 'queen-crystal-2' },
    { x: 8, y: 4, script: 'queen-crystal-3' },
    { x: 5, y: 6, script: 'queen-crystal-4' },
    { x: 2, y: 4, script: 'queen-crystal-5' },
  ],
};

const leaguetower: GameMap = {
  id: 'leaguetower',
  name: 'リーグタワー 1F',
  rows: [
    'wwwwwwwwwwwwwwwww',
    'wxffxPww[wwPkkkkw',
    'wfffffwwCwwfffffw',
    'wcccccwwCwwcccccw',
    'wffff@ffCfffffffw',
    'wfffffffCfffffffw',
    'wPffffffCffffffPw',
    'wwwwwwwwmwwwwwwww',
  ],
  warps: [
    { x: 8, y: 7, to: 'leagueyard', tx: 9, ty: 7, facing: 'down' },
    { x: 8, y: 1, to: 'league1', tx: 5, ty: 8, facing: 'up' },
  ],
  inspects: [{ x: 5, y: 4, script: 'box-pc' }],
  npcs: [
    {
      id: 'tower-nurse',
      x: 3,
      y: 2,
      facing: 'down',
      sprite: 'nurse',
      name: 'かいふくセンターの おねえさん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
    },
    {
      id: 'tower-clerk',
      x: 13,
      y: 2,
      facing: 'down',
      sprite: 'clerk',
      name: 'てんいん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
    },
    {
      // じつは ゴーストたけが ばけて いる（3 かい つづけて はなしかけると しょうたいを あらわす）
      id: 'tower-challenger3',
      x: 4,
      y: 6,
      facing: 'up',
      sprite: 'boy',
      name: 'ちょうせんしゃの しょうねん',
      lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      hideIf: 'baketakeRevealed',
    },
    {
      id: 'baketake',
      x: 4,
      y: 6,
      facing: 'up',
      sprite: 'takemon-baketake',
      name: 'ゴーストたけ',
      lines: ['ケケケケッ！'],
      showIf: 'baketakeRevealed',
      symbol: {
        species: 'baketake',
        level: 75,
        flag: 'metBaketake',
      },
    },
    {
      id: 'tower-guard',
      x: 9,
      y: 4,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'リーグの かかりいん',
      lines: ['この かいだんの うえが\nしてんのうの へやです。', 'いちど のぼったら\nチャンピオンに かつまで\nおりられません！', 'あいだで かいふくは できません。\nどうぐを たっぷり もって いきましょう。', 'まけたら してんのうは\nさいしょから ですよ！'],
    },
    // してんのうに いどむ じゅんびを して いる ちょうせんしゃ 3 にん（ひとりは ゴーストたけ）
    {
      id: 'tower-challenger1',
      x: 12,
      y: 5,
      facing: 'left',
      sprite: 'girl',
      name: 'ちょうせんしゃの おねえさん',
      lines: [
        'わたしも これから\nしてんのうに いどむの。',
        'まんたんのくすりと\nげんきのかけらを\nたっぷり かいこんだわ！',
        '……ねえ、あそこの おとこのこ\nことばの おわりに\n「ケケ」って いうのよ。',
        'なんども はなしかけたら\nどうなるのかしら……？',
      ],
    },
    {
      id: 'tower-challenger2',
      x: 14,
      y: 6,
      facing: 'up',
      sprite: 'oldman',
      name: 'ちょうせんしゃの おじいさん',
      lines: [
        'わしも してんのうに\nいどむ じゅんびちゅうじゃ。',
        'さいしょの たけりつは\nみずと こおり。\nでんきや くさが ききそうじゃ。',
        'たけりくは くさと いわ、\nたけりえは ほのおと でんき……',
        'のぼったら もどれん。\nレベルを あげて から いくのじゃぞ。',
      ],
    },
  ],
  signs: [],
};

/** リーグタワーの うえの へや（してんのう・チャンピオン）。かつと うえの かいだんが つかえる */
function makeLeagueRoom(id: MapId, name: string, npcId: string, sprite: string, npcName: string, requires: StoryFlag, next: MapId): GameMap {
  return {
    id,
    name,
    rows: [
      'ZZZZZ[ZZZZZ',
      'ZANXXCXXNAZ',
      'ZXXXXCXXXXZ',
      'ZIXXXCXXXIZ',
      'ZXXXXCXXXXZ',
      'ZXXXXCXXXXZ',
      'ZIXXXCXXXIZ',
      'ZXXXXCXXXXZ',
      'ZXXXXCXXXXZ',
      'ZZZZZZZZZZZ',
    ],
    warps: [
      {
        x: 5,
        y: 0,
        to: next,
        tx: 5,
        ty: next === 'leaguehall' ? 6 : 8,
        facing: 'up',
        requires,
        blockedLines: ['かいだんの まえに みえない かべが ある……', `${npcName}に かたないと\nうえへは いけない！`],
      },
    ],
    npcs: [
      {
        id: npcId,
        x: 5,
        y: 2,
        facing: 'down',
        sprite,
        name: npcName,
        lines: ['（events.ts の NPC_SCRIPTS で はなす）'],
      },
    ],
    signs: [],
  };
}

/** でんどういりの へや：チャンピオンに かった トレーナーと タケモンを きろくする */
const leaguehall: GameMap = {
  id: 'leaguehall',
  name: 'でんどういりの へや',
  rows: [
    'ZZZZZZZZZZZ',
    'ZANZxxxZNAZ',
    'ZXXXXCXXXXZ',
    'ZIXXXCXXXIZ',
    'ZXXXXCXXXXZ',
    'ZIXXXCXXXIZ',
    'ZXXXXCXXXXZ',
    'ZZZZZmZZZZZ',
  ],
  warps: [{ x: 5, y: 7, to: 'leaguetower', tx: 8, ty: 4, facing: 'down' }],
  inspects: [{ x: 5, y: 1, script: 'hall-machine' }],
  npcs: [],
  signs: [],
};

const town8: GameMap = {
  id: 'town8',
  name: 'たけのみやこ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTT=TTTT',
    'T.....LQQQQQQQQQL....=...T',
    'T.....KKKKKKKKKKK........T',
    'T.....KKVKKGKKVKK........T',
    'T..........=.S...........T',
    'T..........=.............T',
    'T.ooooo....=....bbbbb....T',
    'T.ooooo....=....bbbbb....T',
    'T.WODOW....=....WWODW....T',
    '========================.T',
    'T...=......=.....=.......T',
    'T........................T',
    'T..hhhhh.......pppp......T',
    'T..WWDWW.......WOOW......T',
    'T..........*.........*...T',
    'T......,,,,..............T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 9, to: 'route7', tx: 34, ty: 6, facing: 'left' },
    {
      x: 21,
      y: 0,
      to: 'route8',
      tx: 10,
      ty: 16,
      facing: 'up',
      requires: 'heardLeague',
      blockedLines: ['きたの もんは かたく とざされて いる。', '「この さき タケモンリーグ。\nしょうたいじょうの ない ものは\nとおれません」'],
    },
    {
      x: 11,
      y: 3,
      to: 'gym8',
      tx: 6,
      ty: 17,
      facing: 'up',
      requires: 'beatKuromaru2',
      blockedLines: ['とびらは かたく とざされて いる。', '「リーダーの あらたけさまは\nちかの くろたけだんを\nおいかけて いかれた……」'],
    },
    { x: 4, y: 8, to: 'center9', tx: 5, ty: 6, facing: 'up' },
    { x: 19, y: 8, to: 'shop8', tx: 4, ty: 5, facing: 'up' },
    { x: 5, y: 13, to: 'hideout3', tx: 13, ty: 10, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town8-guard',
      x: 10,
      y: 4,
      facing: 'down',
      sprite: 'gymtrainer',
      name: 'ジムの もんばん',
      lines: ['たけのみやこジムへ ようこそ……\nと いいたい ところだが。', 'くろたけだんが みやこの ちかに\nアジトを つくって いるらしい。', 'リーダーの あらたけさまは\nやつらを おいかけて いかれた。', 'みなみの ふるい そうこが\nあやしいぞ……'],
      hideIf: 'beatKuromaru2',
    },
    {
      id: 'town8-oldman',
      x: 20,
      y: 11,
      facing: 'left',
      sprite: 'oldman',
      name: 'ものしりの おじいさん',
      lines: ['たけりょう村の むかしばなしを\nしって おるか？', 'むらの ひがしの ふるい いしばんに\n8 つの あかしを はめると\nちくりんの みちが ひらく……', 'その おくには ちくりんの おう\nたけキングが ねむって いるそうじゃ。'],
    },
    {
      id: 'town8-girl',
      x: 8,
      y: 14,
      facing: 'right',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['この まちの ジムリーダー\nあらたけさんは としおさんの\nししょう なんだって！'],
    },
  ],
  signs: [{ x: 13, y: 4, lines: ['たけのみやこジム\nリーダー あらたけ\n「さいごの あかしを えらばれし ものへ」'] }],
};

/** たけのみやこの ちかに ある くろたけだんの アジト */
const hideout3: GameMap = {
  id: 'hideout3',
  name: 'くろたけだんの アジト',
  rows: [
    'wwwwwwwwwwwwwww',
    'wxxfffxwfffffkw',
    'wfffffxwfffffkw',
    'wfffffxwffkfffw',
    'wffffffwffkfffw',
    'wwwwfwwwffkfffw',
    'wffffffffffkkfw',
    'wfkkkkkkkfffffw',
    'wffffffffffffkw',
    'wfffffkkkkkfffw',
    'wfPfffffffffffw',
    'wffffffffffffmw',
    'wwwwwwwwwwwwwww',
  ],
  warps: [{ x: 13, y: 11, to: 'town8', tx: 5, ty: 14, facing: 'down' }],
  npcs: [
    {
      id: 'hideout3-grunt1',
      x: 12,
      y: 8,
      facing: 'left',
      sprite: 'thief',
      name: 'くろたけだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'hideout3-grunt1',
    },
    {
      id: 'hideout3-grunt2',
      x: 2,
      y: 6,
      facing: 'right',
      sprite: 'thief',
      name: 'くろたけだんの したっぱ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'hideout3-grunt2',
    },
    {
      id: 'kuromaru2',
      x: 3,
      y: 2,
      facing: 'down',
      sprite: 'boss',
      name: 'くろたけだん ボス クロマル',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      hideIf: 'beatKuromaru2',
    },
  ],
  signs: [],
};

/** たけのみやこジム：いわおし と こおりの さいごの めいろ */
const gym8: GameMap = {
  id: 'gym8',
  name: 'たけのみやこジム',
  rows: [
    'ZZZZZZZZZZZZZ',
    'ZXXXXXXXXXXXZ',
    'ZXXXXXXXXXXXZ',
    'Z!!!!!:!!!!!Z',
    'Z!/!///!//!!Z',
    'Z!////!////!Z',
    'Z!/////!!//!Z',
    'Z!//!//////!Z',
    'Z!//!//!///!Z',
    'Z!////////!!Z',
    'Z!///!/////!Z',
    'Z!!!!!:!!!!!Z',
    'ZXXZZXXXXXXXZ',
    'ZZXXZXZXXXXXZ',
    'ZXXXXXXXXXXXZ',
    'ZZZXZZXXXXXXZ',
    'ZZXXZXXXZXXZZ',
    'ZZXXXXXXXXXXZ',
    'ZZZZZZmZZZZZZ',
  ],
  warps: [{ x: 6, y: 18, to: 'town8', tx: 11, ty: 4, facing: 'down' }],
  boulders: [{ x: 7, y: 15 }, { x: 6, y: 16 }, { x: 7, y: 14 }],
  npcs: [
    {
      id: 'gym8-leader',
      x: 6,
      y: 1,
      facing: 'down',
      sprite: 'leader',
      name: 'ジムリーダー あらたけ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'gym8-trainer1',
      x: 1,
      y: 2,
      facing: 'right',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー タケル',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym8-trainer1',
    },
    {
      id: 'gym8-trainer2',
      x: 11,
      y: 2,
      facing: 'left',
      sprite: 'gymtrainer',
      name: 'ジムトレーナー カグヤ',
      lines: ['（trainers.ts のセリフを使う）'],
      trainer: 'gym8-trainer2',
    },
  ],
  signs: [],
};

/** たけりょう村の ひがしの おく：でんせつの ちくりん */
/** 7ばんどうろの かくれみちの さき。タケマウンテン（どうくつの めいろ → いわおし → おくの たけジャック） */
const takemountain: GameMap = {
  id: 'takemountain',
  name: 'タケマウンテン',
  rows: [
    'UUUUUUUUUUUUU',
    'UUUUUuuuUUUUU',
    'UUUUUuuuUUUUU',
    'UUUUUU|UUUUUU',
    'UuUuUuuuuuuuU',
    'UUUuuUUUUuuuU',
    'UUuuUUuuuuUUU',
    'UUuuuuuuuuuuU',
    'UuuuUUuuuuUuU',
    'UuUuuuuuuuuuU',
    'UUUUUU|UUUUUU',
    'UUUvvvuvvvUUU',
    'UUUvUUUUUUUUU',
    'UvvvUvvvUvvvU',
    'UvUUUvUvUUUvU',
    'UvvvvvUvvvvvU',
    'UUUUUUUUUUUvU',
    'UUUUUUUUUUUuU',
  ],
  warps: [{ x: 11, y: 17, to: 'route7', tx: 23, ty: 16, facing: 'up' }],
  boulders: [
    { x: 9, y: 7 },
    { x: 9, y: 6 },
    { x: 7, y: 7 },
  ],
  npcs: [
    {
      id: 'takejack',
      x: 6,
      y: 1,
      facing: 'down',
      sprite: 'takemon-takejack',
      name: 'たけジャック',
      lines: ['ガキィィン！'],
      symbol: { species: 'takejack', level: 50, flag: 'metTakeJack' },
    },
  ],
  signs: [],
};

/** ゆきみタウンの きた。こおりの ほこら（こおりの ゆかを すべって おくの たけクイーンへ） */
const iceshrine: GameMap = {
  id: 'iceshrine',
  name: 'こおりの ほこら',
  rows: [
    '!!!!!!!!!!!!!',
    '!!!!!:::!!!!!',
    '!!!!!:::!!!!!',
    '!!!!!!:!!!!!!',
    '!/!/!!///!//!',
    '!//!////!///!',
    '!/////!!////!',
    '!///////////!',
    '!///!/!/////!',
    '!/////!/////!',
    '!////!////!/!',
    '!!!!!!:!!!!!!',
    '!::::S::::::!',
    '!!!!!!:!!!!!!',
  ],
  warps: [{ x: 6, y: 13, to: 'town7', tx: 17, ty: 1, facing: 'down' }],
  npcs: [
    {
      id: 'takequeen',
      x: 6,
      y: 1,
      facing: 'down',
      sprite: 'takemon-takequeen',
      name: 'たけクイーン',
      lines: ['キュオオオオン……！'],
      symbol: { species: 'takequeen', level: 50, flag: 'metTakeQueen' },
    },
  ],
  signs: [{ x: 5, y: 12, lines: ['こおりの ほこら\n「こおりの じょおう ここに ねむる」'] }],
};

const grove: GameMap = {
  id: 'grove',
  name: 'でんせつの ちくりん',
  rows: [
    'TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTT******TTTTTTT',
    'TTTTTT*......*TTTTTT',
    'TTTTTTT*....*TTTTTTT',
    'TTTTTTTTT==TTTTTTTTT',
    'T,,,,,TTT==T,,,,,,,T',
    'T,TTT,,,,,,,,TTTT,,T',
    'T,T,,,,TTTTT,,,,T,,T',
    'T,T,TTTT,,,TTT,,T,TT',
    'T,,,T,,,,T,,,T,,,,,T',
    'TTT,T,TTTT,T,TTTTT,T',
    'T,,,,,T,,,,T,,,,,,,T',
    'T,TTTTT,TTTTTTT,TTTT',
    'T,,,,,,,S=,,,,,,,,,T',
    'TTTTTTTTT=TTTTTTTTTT',
    'TTTTTTTTT=TTTTTTTTTT',
  ],
  warps: [{ x: 9, y: 15, to: 'town1', tx: 20, ty: 7, facing: 'left' }],
  npcs: [
    {
      id: 'takeking',
      x: 9,
      y: 2,
      facing: 'down',
      sprite: 'takemon-takeking',
      name: 'たけキング',
      lines: ['ゴゴゴゴゴ……！！'],
      symbol: { species: 'takeking', level: 70, flag: 'metTakeKing', ending: true },
    },
    {
      id: 'emperor',
      x: 9,
      y: 2,
      facing: 'down',
      sprite: 'emperor',
      name: 'エンペラーりょう',
      lines: ['……。'],
      showIf: 'emperorAppeared',
      hideIf: 'beatEmperor',
    },
  ],
  signs: [{ x: 8, y: 13, lines: ['ふるい いしぶみだ。', '「すがたを みせて まつ\n4 たいの でんせつ……', 'たけキング たけクイーン\nたけジャック\nそして いにしえの RTドラゴン', 'その すべてと たたかいし もの\nあらわれる とき', 'ちくりんの おくに\nまことの こうてい めざめん」'] }],
};


// ==================== エピソード 4：バンブーちほう ====================

/** チャンピオンタウン → バンブーちほうの うみ */
const southsea: GameMap = {
  id: 'southsea',
  name: 'みなみの うみ',
  boat: true,
  rows: [
    'RRRRRRRRRRRRRRRRRRRRRRRR',
    'qqqqqqqqqRRRRRRRRRRRRRRR',
    'RqqqqqqqqqqqqRRRRRRRRRRR',
    'RqqqqRRRqqqqqq>>>>>qqqRR',
    'RqqqqRRRqqqqqqRRRRRqqqRR',
    'RRRqqqqqqqqRRRRRRRRqqqRR',
    'RRRqqqqqqqqqqqqqqqqqqqRR',
    'RRRRRRRqqqqRRRRRqqqqqqRR',
    'RRRRRRRqqqqRRRRRqqqqqqqq',
    'RRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  warps: [
    { x: 0, y: 1, to: 'leagueyard', tx: 19, ty: 12, facing: 'left' },
    { x: 23, y: 8, to: 'bambooport', tx: 1, ty: 12, facing: 'right' },
  ],
  npcs: [],
  signs: [],
};

/** バンブーちほうの いりぐちの みなとまち */
const bambooport: GameMap = {
  id: 'bambooport',
  name: 'バンブーポート',
  rows: [
    'TTTTTTTTTT=TTTTTTTTTTT',
    'T.........=..........T',
    'T.rrrrr...=...bbbbb..T',
    'T.rrrrr...=...bbbbb..T',
    'T.WODOW...=...WODOW..T',
    'T...=.....=.....=....T',
    'T...=======S=====....T',
    'T.........=..........T',
    'T..hhh....=...*****..T',
    'T..WOW....=...*****..T',
    'TssssssssssssssssssssT',
    'Tssssssssssssssssssss~',
    'ddssssssssssssssssss~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { x: 0, y: 12, to: 'southsea', tx: 22, ty: 8, facing: 'left' },
    { x: 10, y: 0, to: 'route9', tx: 9, ty: 15, facing: 'up' },
    { x: 4, y: 4, to: 'center10', tx: 5, ty: 6, facing: 'up' },
    { x: 16, y: 4, to: 'shop9', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'bambooport-sailor',
      x: 3,
      y: 11,
      facing: 'down',
      sprite: 'oldman',
      name: 'ふなのり',
      lines: ['ようこそ バンブーちほうへ！', 'ふねは いつでも だせるぞ。\nさんばしから のれば\nチャンピオンタウンへ もどれる。'],
    },
    {
      id: 'bambooport-girl',
      x: 8,
      y: 8,
      facing: 'right',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['じょおう りえさまの ぶかが\nきて、 まちの つよい タケモンを\nつれて いっちゃったの……', 'ぶかは 3にん いるんだって。\nみんな とても つよいのよ。'],
    },
    {
      id: 'bambooport-man',
      x: 17,
      y: 7,
      facing: 'left',
      sprite: 'boy',
      name: 'おにいさん',
      lines: ['きたの 9ばんどうろの さきに\nしおなりの どうくつが ある。', 'なかの ながれに のると\nぐいぐい はこばれて いくんだ。'],
    },
  ],
  signs: [{ x: 11, y: 6, lines: ['バンブーポート\nたけと しおかぜの みなとまち', 'きた： 9ばんどうろ'] }],
};

const route9: GameMap = {
  id: 'route9',
  name: '9ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTHTTTT',
    'T..,,,,,......=....T',
    'T..,,,,,......=....T',
    'T..,,,,,..=====....T',
    'T.........=........T',
    'TTTTTT....=...TTTTTT',
    'T,,,,,....=...,,,,,T',
    'T,,,,,....=...,,,,,T',
    'T,,,,,....=...,,,,,T',
    'T.........=........T',
    'T...=======........T',
    'T...=.....TTTTTTTTTT',
    'T...=.....,,,,,,,,.T',
    'T...=.....,,,,,,,,.T',
    'T...=..............T',
    'T...======.........T',
    'TTTTTTTTT=TTTTTTTTTT',
  ],
  warps: [
    { x: 9, y: 16, to: 'bambooport', tx: 10, ty: 1, facing: 'down' },
    { x: 15, y: 0, to: 'shionari', tx: 5, ty: 11, facing: 'up' },
  ],
  npcs: [
    { id: 'bamboo-trainer1', x: 2, y: 14, facing: 'right', sprite: 'boy', name: 'エリートトレーナー ソウ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer1' },
    { id: 'bamboo-trainer2', x: 15, y: 9, facing: 'left', sprite: 'girl', name: 'エリートトレーナー ユイ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer2' },
    { id: 'bamboo-trainer3', x: 17, y: 2, facing: 'left', sprite: 'assistant', name: 'たんけんか ゴウキ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer3' },
  ],
  signs: [],
};

/** ながれの ある みずたまりの どうくつ。どこかに かくし べやが ある */
const shionari: GameMap = {
  id: 'shionari',
  name: 'しおなりの どうくつ',
  rows: [
    'UUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UuuuUUUUUUUUUUUUUUUUUuuuuu',
    'UuuuUUUUUUUUUUUUUUUUUuvvuU',
    'UUYUUUUUUuuuuUUUUUUUUuvvuU',
    'UUYUUUUUUuvvvUUUUUUUUuuuuU',
    'UUYUUUUUUuvvv>>>>>>>>uvvuU',
    'UUYUUUUUUuvvv>>>>>>>>uvvuU',
    'UUYUUUUUUuvvv<<<<<<<<uuuuU',
    'UuuuuuuuuuuuuUUUUUUUUUUUUU',
    'UuvvvvvuuuuuuUUUUUUUUUUUUU',
    'UuvvvvvuuUUUUUUUUUUUUUUUUU',
    'UuuuuuuuuUUUUUUUUUUUUUUUUU',
    'UUUUUHUUUUUUUUUUUUUUUUUUUU',
  ],
  warps: [
    { x: 5, y: 12, to: 'route9', tx: 15, ty: 1, facing: 'down' },
    { x: 25, y: 1, to: 'sunakaze', tx: 1, ty: 7, facing: 'right' },
  ],
  npcs: [
    {
      id: 'shionari-toshibu',
      x: 2,
      y: 1,
      facing: 'down',
      sprite: 'takemon-toshibu',
      name: 'としぶー',
      lines: ['…………。'],
      symbol: { species: 'toshibu', level: 105, flag: 'metToshibu' },
    },
  ],
  signs: [],
};

/** さばくの いりぐちの まち */
const sunakaze: GameMap = {
  id: 'sunakaze',
  name: 'すなかぜタウン',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTT',
    'Tsssssssssssssssssssss.T',
    'Ts.rrrrr....bbbbb....s.T',
    'Ts.rrrrr....bbbbb....s.T',
    'Ts.WODOW....WODOW....s.T',
    'Tssss=ssssssss=sssssss.T',
    'Tssss==========S====sssT',
    '=======sssss=ssssssssss=',
    'Tsssss.sssss=ssshhhhsssT',
    'Ts***s.sssss=ssshhhhsssT',
    'Ts***s.sssss=sssWOOWsssT',
    'Tsssssssssss=ssssssssssT',
    'TTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 7, to: 'shionari', tx: 24, ty: 1, facing: 'left' },
    { x: 23, y: 7, to: 'route10', tx: 1, ty: 6, facing: 'right' },
    { x: 5, y: 4, to: 'center11', tx: 5, ty: 6, facing: 'up' },
    { x: 14, y: 4, to: 'shop10', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'sunakaze-oldman',
      x: 9,
      y: 9,
      facing: 'down',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['ひがしの さばくには\nふるい いせきが ある。', 'よるに なると いせきの おくで\nすなが うずを まいて おるんじゃ。\nなにか いるのかのう……'],
    },
    {
      id: 'sunakaze-boy',
      x: 19,
      y: 11,
      facing: 'up',
      sprite: 'boy',
      name: 'おとこのこ',
      lines: ['りえさまの ぶかが\nさばくの ほうへ あるいて いったよ。', 'ひがしの さばくの いせきは\nめいろに なって いるんだって。'],
    },
  ],
  signs: [{ x: 15, y: 6, lines: ['すなかぜタウン\nすなと かぜの まち', 'ひがし： 10ばんどうろ'] }],
};


/** さばくの みち */
const route10: GameMap = {
  id: 'route10',
  name: '10ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'Tss{{{{{sssss{{{{{ss00000T',
    'Tss{{{{{sssss{{{{{ss00000T',
    'Tsssssssssssssssssss00H00T',
    'Ts{{{{sssRRsss{{{{sssssssT',
    'Ts{{{{sssRRsss{{{{sssssssT',
    '=ssssssssssss{{{{{{ssssssT',
    'Tss{{{{{sssss{{{{{{ssssssT',
    'Tss{{{{{sssssssssssssssssT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { x: 0, y: 6, to: 'sunakaze', tx: 22, ty: 7, facing: 'left' },
    { x: 22, y: 3, to: 'ruins1', tx: 11, ty: 13, facing: 'up' },
  ],
  npcs: [
    { id: 'bamboo-trainer4', x: 10, y: 6, facing: 'down', sprite: 'boy', name: 'たんけんか ジン', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer4' },
    { id: 'bamboo-trainer5', x: 19, y: 2, facing: 'left', sprite: 'girl', name: 'エリートトレーナー サラ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer5' },
  ],
  signs: [],
};

/** さばくの いせき B1（めいろ） */
const ruins1: GameMap = {
  id: 'ruins1',
  name: 'さばくの いせき B1',
  rows: [
    '00000000000000000000000',
    '09880889989988888988880',
    '00080900000008080000000',
    '09980888888888089998880',
    '09000000000008000000080',
    '08088888888988888988090',
    '09080809000000080000080',
    '09980898980988088998990',
    '08000000000809090000080',
    '09888808888808880899080',
    '00000808000000000900080',
    '08980809888888998809880',
    '09080908000008000908000',
    '0[098809989908890998880',
    '00000000000H00000000000',
  ],
  warps: [
    { x: 11, y: 14, to: 'route10', tx: 22, ty: 4, facing: 'down' },
    { x: 1, y: 13, to: 'ruins2', tx: 1, ty: 2, facing: 'down' },
  ],
  boulders: [{ x: 10, y: 5 }],
  npcs: [],
  signs: [],
};

/** さばくの いせき B2（めいろの おくに すなりょう・でぐちに ぶか 1） */
const ruins2: GameMap = {
  id: 'ruins2',
  name: 'さばくの いせき B2',
  rows: [
    '0000000000000000000000000',
    '0[09899888890899998888990',
    '0800080000080800000908080',
    '0809890888980888088808090',
    '0908000900000000090800090',
    '0808980989898898890909880',
    '0900090000000000000908090',
    '088888998888088998980809H',
    '0000000909000900000008000',
    '0899880909998909898988880',
    '0800090800000009000000080',
    '0988080909999899880888080',
    '0808000809000900000808080',
    '0908888888098898889809880',
    '0000000000000000000000000',
  ],
  warps: [
    { x: 1, y: 1, to: 'ruins1', tx: 1, ty: 12, facing: 'up' },
    { x: 24, y: 7, to: 'kazantown', tx: 1, ty: 6, facing: 'right' },
  ],
  npcs: [
    {
      id: 'ruins-sunaryou',
      x: 15,
      y: 3,
      facing: 'down',
      sprite: 'takemon-sunaryou',
      name: 'すなりょう',
      lines: ['ザザザザ……！'],
      symbol: { species: 'sunaryou', level: 105, flag: 'metSunaryou' },
    },
    {
      id: 'ruins-aide1',
      x: 23,
      y: 7,
      facing: 'left',
      sprite: 'aide',
      name: 'りえの ぶか サンド',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      hideIf: 'beatAide1',
    },
  ],
  signs: [],
};

/** かざんの ふもとの まち（ぬすまれる イベント） */
const kazantown: GameMap = {
  id: 'kazantown',
  name: 'かざんの ふもと まち',
  rows: [
    '######################',
    '#%%%%%%%%%%%%%%%%%%%%#',
    '#%.rrrrr....bbbbb...%#',
    '#%.rrrrr....bbbbb...%#',
    '#%.WODOW....WODOW...%#',
    '#%...=........=.....%#',
    '======================',
    '#%........S.........%#',
    '#%..hhhh......***...%#',
    '#%..WOOW......***...%#',
    '#%%%%%%%%%%%%%%%%%%%%#',
    '######################',
  ],
  warps: [
    { x: 0, y: 6, to: 'ruins2', tx: 23, ty: 7, facing: 'left' },
    { x: 21, y: 6, to: 'route11', tx: 1, ty: 4, facing: 'right' },
    { x: 5, y: 4, to: 'center12', tx: 5, ty: 6, facing: 'up' },
    { x: 14, y: 4, to: 'shop11', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'kazantown-aide2',
      x: 9,
      y: 5,
      facing: 'down',
      sprite: 'aide',
      name: 'りえの ぶか フレア',
      lines: ['ふふふ……'],
      showIf: 'beatAide1',
      hideIf: 'stoleMon',
    },
    {
      id: 'kazantown-woman',
      x: 17,
      y: 8,
      facing: 'left',
      sprite: 'girl',
      name: 'おねえさん',
      lines: ['ひがしの かざんどうくつは\nゆかが あかく ひかって いる\nところが あるの。', 'ふむと あつくて とびあがって\nいりぐちまで にげかえっちゃうのよ。'],
    },
    {
      id: 'kazantown-oldman',
      x: 3,
      y: 7,
      facing: 'right',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['この まちの タケモンも\nりえさまの ぶかに\nつれて いかれて しもうた……'],
    },
  ],
  signs: [{ x: 10, y: 7, lines: ['かざんの ふもと まち\nゆけむりの たつ まち', 'ひがし： 11ばんどうろ・かざんどうくつ'] }],
};

const route11: GameMap = {
  id: 'route11',
  name: '11ばんどうろ',
  rows: [
    '########################',
    '#%%%666%%%%%&&&%%%%%%%H#',
    '#%%%666%%%%%&&&%%666%%%#',
    '#%%%666%%%%%%%%%%666%%%#',
    '%%%%%%%%&&&%%%%%%666%%%#',
    '#%666%%%&&&%%%666%%%%%%#',
    '#%666%%%%%%%%%666%%%%%%#',
    '########################',
  ],
  warps: [
    { x: 0, y: 4, to: 'kazantown', tx: 20, ty: 6, facing: 'left' },
    { x: 22, y: 1, to: 'kazancave', tx: 11, ty: 11, facing: 'up' },
  ],
  npcs: [
    { id: 'bamboo-trainer6', x: 9, y: 2, facing: 'down', sprite: 'boy', name: 'エリートトレーナー ホムラ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer6' },
    { id: 'bamboo-trainer7', x: 18, y: 5, facing: 'left', sprite: 'girl', name: 'エリートトレーナー ライカ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer7' },
  ],
  signs: [],
};

/** あつい ゆかの めいろ。おくに ぶか 2 */
const kazancave: GameMap = {
  id: 'kazancave',
  name: 'かざんどうくつ',
  rows: [
    '########################',
    '#%%%%%%6%%%%6%6%%666%%##',
    '#}}}}6}}}}}}}}}}}}}%}6##',
    '#%66%6}6%%6%%%6%%%}%}6##',
    '#%}6}}}6}}}}}[}}}6}%}%##',
    '#6}%%%%%}%%%}6%6}%%6}%##',
    '#%}}}}}}}%}6}}}6}}}}}6##',
    '#%6%%%}%%%}%6%}%%6}%6%##',
    '#%}}}%}%}}}}}%}%}%}%}}##',
    '#666}%}%}66%}%}%6%}%%%##',
    '#}}6}%}6}%}}}%}6}%}%}%##',
    '#%6%}6%6%%}%%%}%}%%6%6##',
    '###########H############',
  ],
  hotReturn: { x: 11, y: 11, facing: 'up' },
  warps: [
    { x: 11, y: 12, to: 'route11', tx: 22, ty: 2, facing: 'down' },
    { x: 13, y: 4, to: 'laketown', tx: 10, ty: 1, facing: 'down', requires: 'beatAide2', blockedLines: ['かいだんの まえに\nフレアが たちふさがって いる！'] },
  ],
  npcs: [
    {
      id: 'kazancave-aide2',
      x: 13,
      y: 5,
      facing: 'down',
      sprite: 'aide',
      name: 'りえの ぶか フレア',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      showIf: 'stoleMon',
      hideIf: 'beatAide2',
    },
  ],
  signs: [],
};


/** みずうみの まち */
const laketown: GameMap = {
  id: 'laketown',
  name: 'みずうみの まち',
  rows: [
    'TTTTTTTTTTHTTTTTTTTTTT',
    'T.........=..........T',
    'T.rrrrr...=...bbbbb..T',
    'T.rrrrr...=...bbbbb..T',
    'T.WODOW...=...WODOW..T',
    'T...=.....=.....=....T',
    'T...=======S=====....T',
    'T.........=..........T',
    'T..ggg....=....***...T',
    'T..WOW....=....***...T',
    'Tsssssssss=ssssssssssT',
    '~~~~~~~~~~d~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { x: 10, y: 0, to: 'kazancave', tx: 13, ty: 5, facing: 'down' },
    { x: 10, y: 11, to: 'route12', tx: 10, ty: 1, facing: 'down', requires: 'gotBoat', blockedLines: ['さんばしの さきには\nみずうみが ひろがって いる。'] },
    { x: 4, y: 4, to: 'center13', tx: 5, ty: 6, facing: 'up' },
    { x: 16, y: 4, to: 'shop12', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'laketown-girl',
      x: 7,
      y: 7,
      facing: 'down',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['みずうみの まんなかの しまに\nこおりの どうくつが あるの。', 'さいごの ぶか アクアが\nそこに いるって うわさよ。'],
    },
    {
      id: 'laketown-man',
      x: 15,
      y: 10,
      facing: 'left',
      sprite: 'boy',
      name: 'りょうし',
      lines: ['みずうみには うずしおが あってな。\nのみこまれると さんばしまで\nもどされちまうんだ。'],
    },
  ],
  signs: [{ x: 11, y: 6, lines: ['みずうみの まち\nしずかな みずうみの ほとりの まち', 'みなみ： 12ばんすいどう'] }],
};

/** みずうみの うえを ふねで すすむ（うずしお・ながれ） */
const route12: GameMap = {
  id: 'route12',
  name: '12ばんすいどう',
  boat: true,
  rows: [
    'RRRRRRRRRRqRRRRRRRRRRRRR',
    'RqqqqqqqqqqqqqqqqqqqqqqR',
    'Rqqqqqqqqqzqqqq>>>>>qqqR',
    'RqqqzqqqqqqqqqqRRRRRqqqR',
    'RqqqqqqqqRsRqqqqqqqqqqqR',
    'RqqqqqqqqRRRqqqqqqzqqqqR',
    'Rqq<<<<<<qqqqqqqqqqqqqqR',
    'RqqRRRRRRqqqqzqqqqqRRqqR',
    'RqqqqqqqqqqqqqqqqqqRsRqR',
    'RqqqqzqqqqqqqqqqqqqqqqqR',
    'RqqqqqqqqqqqqqqqqqqqqqqR',
    'RRRRRRRRRRRRHRRRRRRRRRRR',
  ],
  warps: [
    { x: 10, y: 0, to: 'laketown', tx: 10, ty: 10, facing: 'up' },
    { x: 12, y: 11, to: 'icelake', tx: 13, ty: 13, facing: 'up' },
    // うずしお：のみこまれると さんばしの まえへ
    { x: 10, y: 2, to: 'route12', tx: 10, ty: 1, facing: 'down', spin: true },
    { x: 4, y: 3, to: 'route12', tx: 10, ty: 1, facing: 'down', spin: true },
    { x: 18, y: 5, to: 'route12', tx: 10, ty: 1, facing: 'down', spin: true },
    { x: 13, y: 7, to: 'route12', tx: 10, ty: 1, facing: 'down', spin: true },
    { x: 5, y: 9, to: 'route12', tx: 10, ty: 1, facing: 'down', spin: true },
  ],
  npcs: [
    { id: 'bamboo-trainer8', x: 10, y: 4, facing: 'up', sprite: 'girl', name: 'スイマー ミナモ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer8' },
    { id: 'bamboo-trainer9', x: 20, y: 8, facing: 'down', sprite: 'oldman', name: 'ふなのり ハヤト', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer9' },
  ],
  signs: [],
};

/** こおりの みずうみ どうくつ（こおりの ゆか・かくしみち・いわの スイッチ） */
const icelake: GameMap = {
  id: 'icelake',
  name: 'こおりの みずうみ どうくつ',
  rows: [
    'UUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUHUUUUUUUUUUUUUU',
    'UUUUUUUUUUUuuuuuUUUUUUUUUUUU',
    'UUYYYY//!//////!/////UUUUUUU',
    'UUYUUU///////!/!/////UUUUUUU',
    'UUYUUU//////!////////UUUUUUU',
    'UUUUUU//!//!////!////UUUUUUU',
    'UUUUUU/////!////!//!/UUUUUUU',
    'UUUUUU//!/!//////////UYYYYYU',
    'UUUUUU////!/!////////UYYYYYU',
    'UUUUUU////!///!//!/!/UYYYYYU',
    'UUUUUU///!///!/////!/UYYYYYU',
    'UUUUUUUUu;;uuuu+;+u+uUYYYYYU',
    'UUUUUUUUUUUUUuUUUUUUUUUUUUUU',
    'UUUUUUUUUUUUUHUUUUUUUUUUUUUU',
  ],
  warps: [
    { x: 13, y: 14, to: 'route12', tx: 12, ty: 10, facing: 'up' },
    { x: 13, y: 1, to: 'bamboomiyako', tx: 14, ty: 11, facing: 'up' },
    // かべに みえる みちの おくに かくれた かいだん
    { x: 2, y: 5, to: 'icelakeb1', tx: 2, ty: 2, facing: 'down' },
  ],
  // ちかの スイッチを ぜんぶ おすと かべに みえる みちが とおれる ように なる
  tileSwaps: [{ x: 21, y: 12, flag: 'iceSwitch', tile: 'Y' }],
  npcs: [
    {
      id: 'icelake-aide3',
      x: 13,
      y: 2,
      facing: 'down',
      sprite: 'aide',
      name: 'りえの ぶか アクア',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
      hideIf: 'beatAide3',
    },
    {
      id: 'icelake-blizzaleo',
      x: 24,
      y: 9,
      facing: 'down',
      sprite: 'takemon-blizzaleo',
      name: 'ブリザレオ',
      lines: ['グルルル……ガオォォン！'],
      symbol: { species: 'blizzaleo', level: 110, flag: 'metBlizzaleo' },
      showIf: 'iceSwitch',
    },
  ],
  signs: [],
  // ミスリード：しらべても なにも おこらない ゆきだるま
  inspects: [
    { x: 15, y: 12, script: 'icelake-snowman1' },
    { x: 17, y: 12, script: 'icelake-snowman2' },
    { x: 19, y: 12, script: 'icelake-snowman3' },
  ],
};

/** こおりの みずうみ どうくつ ちか（いわと こおりの パズル。スイッチ 2 つ ぜんぶで うえの とびらが ひらく） */
const icelakeb1: GameMap = {
  id: 'icelakeb1',
  name: 'こおりの みずうみ どうくつ ちか',
  rows: [
    'UUUUUUUUUUUUUUU',
    'UU[UuuuuuuuuuuU',
    'Uu|uuuuuuuuuuuU',
    'Uuuu/uUUUU/u/uU',
    'UuUuuu//Uuuu//U',
    'UuuuUUUuuuuuuUU',
    'Uu//u/uuuU/uuuU',
    'Uu/(///uu///uuU',
    'UuuuUuuu/u/UuuU',
    'UuuuuuuUuU/U/uU',
    'U(uUu/u/uuu/uUU',
    'UUUUUUUUUUUUUUU',
  ],
  warps: [{ x: 2, y: 1, to: 'icelake', tx: 2, ty: 4, facing: 'up' }],
  boulders: [{ x: 4, y: 4 }, { x: 3, y: 5 }, { x: 10, y: 10 }],
  switchFlag: 'iceSwitch',
  npcs: [],
  signs: [],
};

/** バンブーちほうの みやこ（りえの しろの ふもと） */
const bamboomiyako: GameMap = {
  id: 'bamboomiyako',
  name: 'バンブーみやこ',
  rows: [
    'TTTTTTTTTTTT=TTTTTTTTTTTTT',
    'T...........=............T',
    'T.rrrrr.....=.....bbbbb..T',
    'T.rrrrr.....=.....bbbbb..T',
    'T.WODOW.....=.....WODOW..T',
    'T...=.......=.......=....T',
    'T...=================....T',
    'T.......*.....=S....*....T',
    'T..hhhh.......=......ppp.T',
    'T..WOOW.......=......WOW.T',
    'T.............=..........T',
    'T**...........=........**T',
    'TTTTTTTTTTTTTTHTTTTTTTTTTT',
  ],
  warps: [
    { x: 14, y: 12, to: 'icelake', tx: 13, ty: 2, facing: 'down' },
    { x: 12, y: 0, to: 'route13', tx: 12, ty: 15, facing: 'up' },
    { x: 4, y: 4, to: 'center14', tx: 5, ty: 6, facing: 'up' },
    { x: 20, y: 4, to: 'shop13', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'bamboomiyako-oldman',
      x: 9,
      y: 10,
      facing: 'down',
      sprite: 'oldman',
      name: 'おじいさん',
      lines: ['きたの たけやぶの おくに\nじょおう りえの しろが ある。', 'むかしは やさしい じょおうさま\nだったんじゃが……'],
    },
    {
      id: 'bamboomiyako-girl',
      x: 18,
      y: 10,
      facing: 'left',
      sprite: 'girl',
      name: 'おんなのこ',
      lines: ['りえさまの エースは\nエスパーあだ って いう\nタケモンなんだって。', 'いろんな タイプの わざを\nつかうから きを つけてね。'],
    },
  ],
  signs: [{ x: 15, y: 7, lines: ['バンブーみやこ\nたけの くにの みやこ', 'きた： 13ばんどうろ・りえの しろ'] }],
};


/** たけやぶの めいきゅう（りえの しろへ） */
const route13: GameMap = {
  id: 'route13',
  name: '13ばんどうろ',
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTT=TT',
    'TT,.,T.,,.,....T,.,T,,,TT',
    'TT.T.T.T,TT,T.,T.T.T.TTTT',
    'TT,T.T.T.T..,,.T.T,T...TT',
    'TT.TTT,T.TTT.TTT,T.TTT,TT',
    'TT.....T,,.T.,...T,,,T,TT',
    'TT,TTTTTTT.TT.TTTTTT.T.TT',
    'TT,T.,..,T.T,,.T,,.,.T.TT',
    'TT.T.,TT,T,T,T.TTTTT.T.TT',
    'TT.T..,T,T,T.T....,T.T,TT',
    'TT.TTTTT,T.T.TT.TT.T,T.TT',
    'TT.,...T,T,..T,..T.T.T.TT',
    'TTTTTT.T,TTTTT,T.T,T.T.TT',
    'TT.T,..T,..T..,T,T.T.T.TT',
    'TT,T.TTT.T.T.TTT.T,T,T.TT',
    'TT.......T.T,T.,...T,,.TT',
    'TTTTTTTTTTTT=TTTTTTTTTTTT',
  ],
  warps: [
    { x: 12, y: 16, to: 'bamboomiyako', tx: 12, ty: 1, facing: 'down' },
    { x: 22, y: 0, to: 'riecastle1', tx: 9, ty: 9, facing: 'up' },
  ],
  npcs: [
    { id: 'bamboo-trainer10', x: 6, y: 9, facing: 'left', sprite: 'girl', name: 'エリートトレーナー カグヤ', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer10' },
    { id: 'bamboo-trainer11', x: 10, y: 15, facing: 'up', sprite: 'oldman', name: 'たけやぶの せんにん', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer11' },
    { id: 'bamboo-trainer12', x: 2, y: 13, facing: 'down', sprite: 'boy', name: 'エリートトレーナー タケル', lines: ['（trainers.ts のセリフを使う）'], trainer: 'bamboo-trainer12' },
  ],
  signs: [],
};

/** りえの しろ 1F（いわを スイッチに のせると かいだんの とびらが ひらく） */
const riecastle1: GameMap = {
  id: 'riecastle1',
  name: 'りえの しろ 1F',
  rows: [
    'ZZZZZZZZZZZZZZZZZZZ',
    'ZX(XXXXZZ[ZZXXXXXXZ',
    'ZXXXXXXZZ)ZZXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXIXXXXXCXXXXXIXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXIXXXXXCXXXXXIXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZNXXXXXXXCXXXXXXXNZ',
    'ZZZZZZZZZGZZZZZZZZZ',
  ],
  warps: [
    { x: 9, y: 10, to: 'route13', tx: 22, ty: 1, facing: 'down' },
    { x: 9, y: 1, to: 'riecastle2', tx: 9, ty: 9, facing: 'up' },
  ],
  boulders: [{ x: 4, y: 5 }],
  switchFlag: 'castleSwitch1',
  tileSwaps: [{ x: 9, y: 2, flag: 'castleSwitch1', tile: 'X' }],
  npcs: [],
  signs: [],
};

/** りえの しろ 2F */
const riecastle2: GameMap = {
  id: 'riecastle2',
  name: 'りえの しろ 2F',
  rows: [
    'ZZZZZZZZZZZZZZZZZZZ',
    'ZXXXXXXXZ[ZXXXXXXXZ',
    'ZXXXXXXXZ)ZXXXXXXXZ',
    'ZXXXXXXXXCXXXXXX(XZ',
    'ZXXIXXXXXCXXXXIXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXIXXXXXCXXXXIXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZZZZZZZZZ[ZZZZZZZZZ',
  ],
  warps: [
    { x: 9, y: 10, to: 'riecastle1', tx: 9, ty: 2, facing: 'down' },
    { x: 9, y: 1, to: 'riecastle3', tx: 9, ty: 8, facing: 'up' },
  ],
  boulders: [{ x: 12, y: 6 }],
  switchFlag: 'castleSwitch2',
  tileSwaps: [{ x: 9, y: 2, flag: 'castleSwitch2', tile: 'X' }],
  npcs: [],
  signs: [],
};

/** りえの しろ 3F（ぎょくざの ま） */
const riecastle3: GameMap = {
  id: 'riecastle3',
  name: 'りえの しろ ぎょくざの ま',
  rows: [
    'ZZZZZZZZZZZZZZZZZZZ',
    'ZNXXAXXXXXXXXXAXXNZ',
    'ZXXXXXXXXEXXXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXIXXXXXCXXXXXIXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXIXXXXXCXXXXXIXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZXXXXXXXXCXXXXXXXXZ',
    'ZZZZZZZZZ[ZZZZZZZZZ',
  ],
  warps: [{ x: 9, y: 9, to: 'riecastle2', tx: 9, ty: 2, facing: 'down' }],
  npcs: [
    {
      id: 'rie',
      x: 9,
      y: 3,
      facing: 'down',
      sprite: 'rie',
      name: 'じょおう りえ',
      lines: ['（events.ts の NPC_SCRIPTS で話す内容を決める）'],
    },
    {
      id: 'riecastle-esperada',
      x: 5,
      y: 2,
      facing: 'down',
      sprite: 'takemon-esperada',
      name: 'エスパーあだ',
      lines: ['…………！'],
      symbol: { species: 'esperada', level: 130, flag: 'metEsperAda' },
      showIf: 'beatRie',
    },
  ],
  signs: [],
};

export const MAPS: Record<MapId, GameMap> = {
  town1,
  home,
  lab,
  center1: makeCenter('center1', 'town1', 4, 11),
  shop1: makeShop('shop1', 'town1', 17, 11),
  route1,
  town2,
  center2: makeCenter('center2', 'town2', 4, 9),
  shop2: makeShop('shop2', 'town2', 17, 9),
  gym,
  kinglair,
  route2,
  izumi,
  town3,
  center3: makeCenter('center3', 'town3', 4, 9),
  shop3: makeShop('shop3', 'town3', 17, 9),
  gym2,
  route3,
  cave,
  town4,
  center4: makeCenter('center4', 'town4', 4, 8),
  shop4: makeShop('shop4', 'town4', 18, 8),
  gym3,
  route4,
  hideout1,
  hideout2,
  town5,
  center5: makeCenter('center5', 'town5', 4, 9),
  shop5: makeShop('shop5', 'town5', 17, 9),
  gym4,
  sea,
  island,
  center6: makeCenter('center6', 'island', 16, 10),
  islandgym,
  wreck,
  wreck2,
  route5,
  cave2,
  town6,
  center7: makeCenter('center7', 'town6', 4, 8),
  shop6: makeShop('shop6', 'town6', 16, 8),
  gym6,
  route6,
  town7,
  center8: makeCenter('center8', 'town7', 4, 8),
  shop7: makeShop('shop7', 'town7', 16, 8),
  gym7,
  route7,
  town8,
  center9: makeCenter('center9', 'town8', 4, 8),
  shop8: makeShop('shop8', 'town8', 19, 8),
  hideout3,
  gym8,
  grove,
  iceshrine,
  takemountain,
  route8,
  vroad1,
  vroad2,
  leagueyard,
  leaguetower,
  league1: makeLeagueRoom('league1', 'してんのう たけりつの へや', 'elite1', 'elite1', 'してんのう たけりつ', 'beatElite1', 'league2'),
  league2: makeLeagueRoom('league2', 'してんのう たけりくの へや', 'elite2', 'elite2', 'してんのう たけりく', 'beatElite2', 'league3'),
  league3: makeLeagueRoom('league3', 'してんのう たけりえの へや', 'elite3', 'elite3', 'してんのう たけりえ', 'beatElite3', 'league4'),
  league4: makeLeagueRoom('league4', 'してんのう たけりょの へや', 'elite4', 'elite4', 'してんのう たけりょ', 'beatElite4', 'champroom'),
  champroom: makeLeagueRoom('champroom', 'チャンピオンの へや', 'champion', 'champion', 'チャンピオン Maxたけ', 'beatChampionRun', 'leaguehall'),
  leaguehall,
  islet,
  queenroom,
  champhouse,
  champhouse2,
  southsea,
  bambooport,
  center10: makeCenter('center10', 'bambooport', 4, 4),
  shop9: makeShop('shop9', 'bambooport', 16, 4),
  route9,
  shionari,
  sunakaze,
  center11: makeCenter('center11', 'sunakaze', 5, 4),
  shop10: makeShop('shop10', 'sunakaze', 14, 4),
  route10,
  ruins1,
  ruins2,
  kazantown,
  center12: makeCenter('center12', 'kazantown', 5, 4),
  shop11: makeShop('shop11', 'kazantown', 14, 4),
  route11,
  kazancave,
  laketown,
  center13: makeCenter('center13', 'laketown', 4, 4),
  shop12: makeShop('shop12', 'laketown', 16, 4),
  route12,
  icelake,
  icelakeb1,
  bamboomiyako,
  center14: makeCenter('center14', 'bamboomiyako', 4, 4),
  shop13: makeShop('shop13', 'bamboomiyako', 20, 4),
  route13,
  riecastle1,
  riecastle2,
  riecastle3,
};

/** ゲーム開始地点：自分の家 */
export const START_POSITION = { mapId: 'home' as MapId, x: 3, y: 2, facing: 'down' as Direction };

export function tileAt(map: GameMap, x: number, y: number): string | undefined {
  return map.rows[y]?.[x];
}
