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
  | 'gym3';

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
  symbol?: { species: string; level: number; flag: StoryFlag };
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
    'T..=================.T',
    'T.........==.........T',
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
      'wfffffffffw',
      'wfffffffffw',
      'wfffffffffw',
      'wwwwwmwwwww',
    ],
    warps: [{ x: 5, y: 7, to: town, tx: doorX, ty: doorY + 1, facing: 'down' }],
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
    'uuuuuuuUUUUUUUUUUUUUUUUUUUUUUU',
    'UuuuuuuUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvUUUUUUUUUUUUUUUUUUUUUUUUUUU',
    'UvvUUUUUUUUUUUUUUUUUUUuuuuuUUU',
    'UvvUUUUUUUUUUUUUUUUUUuuuuuuuUU',
    'UvvvvvuuuuvvvvuuuvvvvvvuuuuuUU',
    'UvvvvvuuuuvvvvuuuvvvvvvuuuuuUU',
    'UUUUUUUUUUUUUUUUUUUUUuuuuuuuUU',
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
      x: 25,
      y: 18,
      facing: 'left',
      sprite: 'takemon-rtdragon',
      name: 'RTドラゴン',
      lines: ['グルルル……！'],
      symbol: { species: 'rtdragon', level: 26, flag: 'metRTDragon' },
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
    '======================.T',
    'T.....................sT',
    'Tss..hhh.....ss.hhh..ssT',
    'Tss..hhh....sss.hhh.sssT',
    'Tsss.WOW...ssss.WOW.sssT',
    'Tsssssssssssssssssssss~T',
    'Tssssssssssssss~~~~~~~~T',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { x: 0, y: 9, to: 'cave', tx: 28, ty: 4, facing: 'left' },
    { x: 12, y: 4, to: 'gym3', tx: 5, ty: 12, facing: 'up' },
    { x: 4, y: 8, to: 'center4', tx: 5, ty: 6, facing: 'up' },
    { x: 18, y: 8, to: 'shop4', tx: 4, ty: 5, facing: 'up' },
  ],
  npcs: [
    {
      id: 'town4-fisher',
      x: 9,
      y: 13,
      facing: 'down',
      sprite: 'oldman',
      name: 'つりびと',
      lines: ['しおかぜどうくつの おくには\nなぞの ドラゴンが すんで おると\nいう うわさじゃ。', 'わしは みた ことが ないがの。\nいりぐちの ちかくに ほそい\nわきみちが あったような……'],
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
};

/** ゲーム開始地点：自分の家 */
export const START_POSITION = { mapId: 'home' as MapId, x: 3, y: 2, facing: 'down' as Direction };

export function tileAt(map: GameMap, x: number, y: number): string | undefined {
  return map.rows[y]?.[x];
}
