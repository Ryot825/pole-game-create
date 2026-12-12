import { SPECIES } from '../data/takemon';
import { gameState, GYM_BADGES, PLAYER_NAME } from '../state/gameState';
import { ask, pickFromList, say } from '../ui/dialog';
import { ITEMS } from '../data/items';
import { commonComplete, dexCount, masterComplete, trueMasterComplete } from '../state/dex';
import { playNotes, sfx } from '../audio/sound';
import type { MapId } from './maps';
import type { Direction } from '../input/direction';
import type { StoryFlag } from '../state/gameState';

/** イベントの中でマップ画面に頼むこと */
export interface EventContext {
  /** 相棒選びの画面を開き、選ばれたタケモンの ID を返す */
  chooseStarter(): Promise<string>;
  /** トレーナー（trainers.ts の ID）と戦い、結果を返す */
  battleTrainer(id: string): Promise<'win' | 'lose' | 'run' | 'caught'>;
  /** エンディングへ（2 なら だい 2 しょう、3 なら しんの エンディング） */
  ending(chapter?: number): Promise<void>;
  /** その NPC を マップから けす（にげた どろぼう など） */
  hideNpc(id: string): void;
  /** ストーリーで あらわれた NPC を マップに だす */
  showNpc(id: string): void;
  /** NPC を あるかせる */
  moveNpc(id: string, path: Direction[]): Promise<void>;
  /** ストーリーで かわる マスの 絵を かきなおす（ひらいた とびら など） */
  refreshTiles(): void;
  /** いまの じょうたいを セーブする（バッジを もらった すぐ あと など） */
  save(): void;
}

/** いかずちじょうの かべに はめる 4 つの バッジ */
export const CASTLE_BADGES = ['たけのこバッジ', 'すみびバッジ', 'しおさいバッジ', 'うずしおバッジ'] as const;

type NpcScript = (ctx: EventContext, speaker: string) => Promise<void>;

const starterName = () => (gameState.party[0] ? SPECIES[gameState.party[0].species].name : 'タケモン');

/**
 * 話しかけたときに特別なことが起きる住人（ID ごと）。
 * ここにない住人は maps.ts の lines をそのまま話す。
 */
async function nurse(mapId: MapId, speaker: string, at: { x: number; y: number } = { x: 5, y: 4 }): Promise<void> {
  const i = await ask(['タケモンかいふくセンターへ\nようこそ！', 'ここでは タケモンの\nたいりょくを かいふく します。\nあなたの タケモンを やすませますか？'], ['はい', 'いいえ'], speaker);
  if (i !== 0) {
    await say(['また どうぞ！'], speaker);
    return;
  }
  if (gameState.party.length === 0) {
    await say(['あら？ タケモンを\nもって いないようですね。'], speaker);
    return;
  }
  gameState.healParty();
  sfx('heal');
  gameState.respawn = { mapId, x: at.x, y: at.y, facing: 'up' };
  await say(['それでは おあずかり します！', '……………', 'おまちどうさま！\nあなたの タケモンは\nみんな げんきに なりましたよ！', 'また どうぞ！'], speaker);
}

/** フレンドリィショップ */
/** ショップごとの しなもの */
export const SHOP_STOCK: Record<string, string[]> = {
  shop1: ['takeball', 'potion', 'spray-100', 'spray-150', 'teleport'],
  shop2: ['takeball', 'potion', 'super-potion', 'spray-100', 'spray-150', 'teleport'],
  shop3: ['takeball', 'good-ball', 'potion', 'super-potion', 'spray-100', 'spray-150', 'teleport'],
  shop4: ['takeball', 'good-ball', 'potion', 'super-potion', 'revive', 'spray-100', 'spray-150', 'teleport'],
  shop5: ['takeball', 'good-ball', 'super-ball', 'potion', 'super-potion', 'revive', 'spray-100', 'spray-150', 'teleport'],
  shop6: ['good-ball', 'super-ball', 'super-potion', 'hyper-potion', 'revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop7: ['good-ball', 'super-ball', 'hyper-ball', 'super-potion', 'hyper-potion', 'revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop8: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop9: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop11: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop12: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop13: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  shop10: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
  tower: ['super-ball', 'hyper-ball', 'hyper-potion', 'max-potion', 'revive', 'max-revive', 'pp-restore', 'spray-100', 'spray-150', 'teleport'],
};

export const SHOP_COUNTS = [1, 5, 10];
/** ショップの いちらんは 1 ページ 5 こまで（がめんから はみださない） */
export const SHOP_PER_PAGE = 5;
/** かいものを した ときは true */
async function shop(stock: string[], speaker: string): Promise<boolean> {
  let first = true;
  let bought = false;
  for (;;) {
    const greet = first ? 'いらっしゃいませ！\nなにを おもとめですか？' : 'ほかにも なにか いかがですか？';
    first = false;
    const i = await pickFromList(`${greet}\n（おかね ${gameState.money}えん）`, (stock = stock.filter((id) => !ITEMS[id].shopFlag || gameState.has(ITEMS[id].shopFlag!))).map((id) => `${ITEMS[id].name}　${ITEMS[id].price}えん`), speaker, SHOP_PER_PAGE);
    if (i < 0) break;
    const item = ITEMS[stock[i]];
    const n = await ask(
      [`${item.name}ですね。\n${item.description}`, 'いくつ おもとめですか？'],
      [...SHOP_COUNTS.map((c) => `${c}こ（${item.price * c}えん）`), 'やめる'],
      speaker,
    );
    if (n < 0 || n >= SHOP_COUNTS.length) continue;
    const count = SHOP_COUNTS[n];
    if (!gameState.buy(item.id, count)) {
      await say(['おかねが たりない みたいです……'], speaker);
      continue;
    }
    sfx('money');
    bought = true;
    await say([`${item.name}を ${count}こ かった！\n（のこり ${gameState.money}えん）`]);
  }
  await say(['まいど ありがとう ございました！'], speaker);
  return bought;
}

/** つりびとから ふねを もらう */
async function giveBoat(speaker: string): Promise<void> {
  await say(['それと…… わしの ふねも\nつかって くれ！', 'みなみの さんばしから のれば\nうみの むこうの うずしおじまへ\nいける。 しまにも ジムが あるぞ！'], speaker);
  gameState.set('gotBoat');
  sfx('heal');
  await say([`${PLAYER_NAME}は ふねを もらった！`, '（しおさいタウンの みなみの\nさんばしから うみへ でられる！）']);
}


/** リーグタワーの ちょうせんしゃの しょうねん（じつは ゴーストたけ）に つづけて はなしかけた かいすう。タワーに はいると 0 */
// ---- じょおうの うた（クイーンひと） ----
/** クリスタルの おと（1 ド・2 レ・3 ミ・4 ソ・5 ラ） */
export const CRYSTAL_NOTES: Record<number, { name: string; pitch: string }> = {
  1: { name: 'ド', pitch: 'C5' },
  2: { name: 'レ', pitch: 'D5' },
  3: { name: 'ミ', pitch: 'E5' },
  4: { name: 'ソ', pitch: 'G5' },
  5: { name: 'ラ', pitch: 'A5' },
};
/** チャンピオンタウンの いえの オルゴールが ならす じょおうの うた */
export const QUEEN_SONG = [4, 3, 5, 4, 2, 1];
/** じょおうの へやでは うたの とおりに いしを ならす */
export const QUEEN_ORDER = [...QUEEN_SONG];
let queenStep = 0;
export function resetQueenSong(): void {
  queenStep = 0;
}

async function queenCrystal(ctx: EventContext, n: number): Promise<void> {
  const note = CRYSTAL_NOTES[n];
  playNotes([note.pitch], 0.5);
  if (gameState.has('queenAwake') || gameState.has('metQueen')) {
    await say([`${note.name}の おとが しずかに ひびいた……`]);
    return;
  }
  if (QUEEN_ORDER[queenStep] !== n) {
    const wasPlaying = queenStep > 0;
    queenStep = 0;
    await say(
      wasPlaying
        ? [`${note.name}の おとが ひびいた……`, 'ひびきが どうくつの おくへ\nきえて いった……', '（うたが とぎれて しまった。\nはじめから かなでなおそう）']
        : [`いしを たたくと\n${note.name}の おとが ひびいた……`],
    );
    return;
  }
  queenStep++;
  if (queenStep < QUEEN_ORDER.length) {
    await say([`${note.name}の おとが ひびいた……`, 'いしが かすかに ひかって いる。']);
    return;
  }
  queenStep = 0;
  await say([`${note.name}の おとが ひびいた……`]);
  playNotes(QUEEN_SONG.map((i) => CRYSTAL_NOTES[i].pitch), 0.45);
  await say(['5 つの いしが\nいっせいに かがやきだした！', 'どこからか うたごえが\nきこえて くる……']);
  gameState.set('queenAwake');
  ctx.showNpc('queenhito');
  sfx('evolve');
  await say(['おくの だいざに\nだれかが あらわれた！']);
  ctx.save();
}

let fanTalks = 0;
export const TOWER_REVEAL_COUNT = 3;
export function resetTowerFan(): void {
  fanTalks = 0;
}

/** はかせが ずかんを みて くれる（いっぱん ぜんぶ・タケモンマスターで ごほうび） */
export async function profDex(speaker: string): Promise<void> {
  const c = dexCount(gameState, 'common');
  const sub = dexCount(gameState, 'sub');
  const leg = dexCount(gameState, 'legend');
  if (commonComplete(gameState) && !gameState.has('dexCommonReward')) {
    await say(['おお！ ずかんを みせて おくれ……', `なんと！ いっぱんの タケモンを\n${c.total}しゅるい ぜんぶ\nつかまえたのか！`, 'これは すばらしい！\nわしから しょうじょうを おくろう！'], speaker);
    sfx('evolve');
    gameState.set('dexCommonReward');
    gameState.addItem('hyper-ball', 10);
    await say([`${PLAYER_NAME}は\n「いっぱん ずかん かんせい」の\nしょうじょうを もらった！`, `${PLAYER_NAME}は ハイパーたけボールを\n10こ もらった！`]);
    await say(['のこるは じゅんでんせつと でんせつ……\nどこかに ひそんで いるはずじゃ！'], speaker);
  }
  if (masterComplete(gameState) && !gameState.has('takemonMaster')) {
    await say(['……！！ じゅんでんせつも でんせつも\nすべて つかまえたと いうのか！', `${PLAYER_NAME}こそ\nほんものの タケモンマスターじゃ！`], speaker);
    sfx('evolve');
    gameState.set('takemonMaster');
    await say([`${PLAYER_NAME}は\n「タケモンマスター」の\nしょうじょうを もらった！`, '（タイトル がめんに ★が つくように なった！）']);
    return;
  }
  if (gameState.has('takemonMaster') && trueMasterComplete(gameState) && !gameState.has('trueMaster')) {
    await say(['な、なんと……！\nまぼろしの としぶーまで……！', 'この せかいの タケモンを\nほんとうに ぜんぶ つかまえたのか！', `${PLAYER_NAME}こそ\nしんの タケモンマスターじゃ！`], speaker);
    sfx('evolve');
    gameState.set('trueMaster');
    await say([`${PLAYER_NAME}は\n「しんの タケモンマスター」の\nしょうじょうを もらった！`, '（タイトル がめんの ★が\n2 つに なった！）']);
    return;
  }
  if (!gameState.has('dexCommonReward')) {
    await say([`ずかんは どうじゃ？\nいっぱんの タケモンは\n${c.caught} / ${c.total} しゅるいじゃな。`, 'ぜんぶ つかまえたら\nわしに みせに くるのじゃぞ！'], speaker);
  } else if (!gameState.has('takemonMaster')) {
    await say([`じゅんでんせつ ${sub.caught} / ${sub.total}\nでんせつ ${leg.caught} / ${leg.total}\nまだまだ これからじゃ！`], speaker);
  }
}

/** チャンピオンロードの バッジの もん（n = 1〜8） */
const GATE_FLAGS: StoryFlag[] = ['passedGate1', 'passedGate2', 'passedGate3', 'passedGate4', 'passedGate5', 'passedGate6', 'passedGate7', 'passedGate8'];
async function badgeGate(ctx: EventContext, speaker: string, n: number): Promise<void> {
  const badge = GYM_BADGES[n - 1].badge;
  await say([`ここは ${n} ばんめの もん。`, `${badge}を もつ ものだけが\nとおれる！`], speaker);
  if (!gameState.badges.includes(badge)) {
    await say([`……${badge}を もって いないな。\nとおす わけには いかない！`], speaker);
    return;
  }
  sfx('select');
  await say([`${PLAYER_NAME}は ${badge}を みせた！`]);
  await say([n === 8 ? 'すべての バッジを もつ ものよ……\nこの さき いわの へやだ。\nゆけ！' : 'よし！ とおって よし！'], speaker);
  gameState.set(GATE_FLAGS[n - 1]);
  ctx.hideNpc(`vroad-gate${n}`);
}

/** してんのう（n = 1〜4）：かつと うえの かいだんが つかえる */
const ELITE_FLAGS: StoryFlag[] = ['beatElite1', 'beatElite2', 'beatElite3', 'beatElite4'];
async function elite(ctx: EventContext, speaker: string, n: number, intro: string[], won: string[]): Promise<void> {
  if (gameState.has(ELITE_FLAGS[n - 1])) {
    await say(won.slice(-1), speaker);
    return;
  }
  await say(intro, speaker);
  if ((await ctx.battleTrainer(`elite${n}`)) !== 'win') return;
  ctx.save();
  await say(won, speaker);
}

/** リーグタワーに はいった とき：してんのうは さいしょから。まけたら ここへ もどる */
export const LEAGUE_RUN_FLAGS: StoryFlag[] = [...ELITE_FLAGS, 'beatChampionRun'];

/** ゆきみタウンの ゆきだるま：こもりうたの じゅんばん（ひがし → きた → にし）に しらべる */
const SNOWMAN_ORDER = ['east', 'north', 'west'];
let snowmanSteps: string[] = [];
async function snowman(ctx: EventContext, which: string) {
  await say(['ゆきだるまだ。\nにっこり わらって いる。']);
  if (gameState.has('openedIceShrine')) return;
  if (SNOWMAN_ORDER[snowmanSteps.length] === which) {
    snowmanSteps.push(which);
    sfx('select');
    await say(['ゆきだるまの めが\nきらりと ひかった！']);
    if (snowmanSteps.length === SNOWMAN_ORDER.length) {
      snowmanSteps = [];
      gameState.set('openedIceShrine');
      ctx.refreshTiles();
      ctx.save();
      sfx('evolve');
      await say(['ゴゴゴゴゴ……！', 'まちの きたの ゆきの いわが\nくずれおちた！', 'こおりの ほこらへの\nみちが ひらいた……']);
    }
  } else if (snowmanSteps.length > 0) {
    snowmanSteps = [];
    await say(['……ほかの ゆきだるまの ひかりが\nきえて しまった。']);
  }
}

export const NPC_SCRIPTS: Record<string, NpcScript> = {
  'snowman-east': (ctx) => snowman(ctx, 'east'),
  'snowman-north': (ctx) => snowman(ctx, 'north'),
  'snowman-west': (ctx) => snowman(ctx, 'west'),
  'snowman-south': (ctx) => snowman(ctx, 'south'),
  // こおりの みずうみ どうくつの ゆきだるま（ミスリード。なにも おこらない）
  'icelake-snowman1': async () => void (await say(['ゆきだるまだ。\nにっこり わらって いる。'])),
  'icelake-snowman2': async () => void (await say(['ゆきだるまだ。\nなにか いいたそうに みえる……'])),
  'icelake-snowman3': async () => void (await say(['ゆきだるまだ。\nこおりの ほうを じっと みつめて いる。'])),
  'tower-nurse': (_ctx, speaker) => nurse('leaguetower', speaker, { x: 3, y: 4 }),
  'tower-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.tower, speaker)),
  /** ゴーストたけが ばけた ちょうせんしゃの しょうねん：ごびに「ケケ」。3 かい つづけて はなすと しょうたいを あらわす */
  async 'tower-challenger3'(ctx, speaker) {
    fanTalks++;
    if (fanTalks === 1) {
      await say(['ぼくも これから\nしてんのうに いどむんだケケ！', 'じゅんびは ばっちりだケケ。\n……たぶんケケ。'], speaker);
      return;
    }
    if (fanTalks < TOWER_REVEAL_COUNT) {
      await say(['……な、なに？\nぼくの かおに なにか\nついて いるケケ？'], speaker);
      return;
    }
    fanTalks = 0;
    await say(['……し、しつこいケケ……！', '……ケ……ケケ……'], speaker);
    sfx('spotted');
    gameState.set('baketakeRevealed');
    ctx.hideNpc('tower-challenger3');
    ctx.showNpc('baketake');
    ctx.save();
    await say(['ケケケケケッ！！', 'なんと！ ちょうせんしゃの しょうねんの\nしょうたいは タケモンの\nゴーストたけ だった！']);
  },
  elite1: (ctx, speaker) =>
    elite(
      ctx,
      speaker,
      1,
      ['ようこそ タケモンリーグへ。', 'わたしは してんのうの ひとり\nたけりつ。', 'みずと こおりの しなやかな ちから\nうけとめられるかしら？'],
      ['……いいわ。 あなたの ちから\nほんものね。', 'うえの かいだんへ すすみなさい。\nつぎの してんのうが まって いるわ。'],
    ),
  elite2: (ctx, speaker) =>
    elite(
      ctx,
      speaker,
      2,
      ['おれは してんのう たけりく！', 'くさと いわ……だいちの ちからで\nおまえを うけとめて やる！'],
      ['ふん……みとめて やる。', 'つぎは たけりえだ。\nあつい やつだぞ。 かいだんへ いけ！'],
    ),
  elite3: (ctx, speaker) =>
    elite(
      ctx,
      speaker,
      3,
      ['やあ！ ぼくは してんのう たけりえ！', 'ほのおと いかずち……\nあつくて はやい しょうぶを しよう！'],
      ['たのしかった！ でも つぎの\nたけりょは ぼくより つよいよ。', 'うえの かいだんへ どうぞ！'],
    ),
  elite4: (ctx, speaker) =>
    elite(
      ctx,
      speaker,
      4,
      ['……よく ここまで きた。', 'わしは してんのう さいごの ひとり\nたけりょ。', 'としおも あらたけも\nわしの でしの ような もの。', 'さあ……さいごの かべを\nこえて みせよ！'],
      ['この うえに いるのが\nチャンピオン Maxたけ。', 'この ちほうで いちばん つよい\nトレーナーじゃ。 ゆけ！'],
    ),
  async champion(ctx, speaker) {
    if (gameState.has('beatChampionRun')) {
      await say(['うえの でんどういりの へやへ\nいこう！'], speaker);
      return;
    }
    const rematch = gameState.has('beatChampion');
    if (rematch) {
      await say([`また きたね ${PLAYER_NAME}！`, 'あれから ぼくも Maxドラゴンも\nもっと つよく なったんだ。', 'チャンピオンの ざを\nとりかえさせて もらうよ！'], speaker);
    } else await say(
      [
        `……きたね ${PLAYER_NAME}。`,
        'ぼくが チャンピオンの Maxたけ。',
        'エンペラーりょうを たおした\nトレーナーが いると きいて\nずっと まって いたんだ。',
        'ぼくの あいぼう Maxドラゴンは\nエンペラードラゴンにも まけない。',
        'さあ…… さいごの しょうぶだ！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('champion')) !== 'win') return;
    if (rematch) gameState.set('beatChampionRematch');
    gameState.set('beatChampion');
    gameState.set('hallPending');
    ctx.save();
    await say(
      [
        'まいった……！\nきみこそ あたらしい チャンピオンだ！',
        'タケモンと しんじあう こころ……\nそれが きみの つよさ なんだね。',
        'うえの でんどういりの へやへ いこう。\nきみと タケモンたちの なまえを\nえいえんに きろくするんだ！',
      ],
      speaker,
    );
  },
  // ---- エピソード 4：りえの ぶか ----
  async 'ruins-aide1'(ctx, speaker) {
    await say(
      [
        'まて！ ここから さきへは\nいかせないよ！',
        'あたしは じょおう りえさまの ぶか\nサンド！',
        'この あたりの つよい タケモンは\nみんな りえさまへの\nみつぎもの なのさ！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('rieaide1')) !== 'win') return;
    gameState.set('beatAide1');
    ctx.save();
    await say(['くっ……！ おぼえて おいで！', 'でも つぎの ぶか フレアは\nあたしより ずっと いじわるだよ……！'], speaker);
    ctx.hideNpc('ruins-aide1');
    await say(['サンドは すなけむりを あげて\nにげて いった……']);
  },
  async 'kazancave-aide2'(ctx, speaker) {
    const name = gameState.stolen ? SPECIES[gameState.stolen.species].name : '';
    await say(
      gameState.stolen
        ? ['あら、 おいかけて きたの？', `この ${name}は りえさまへの\nみつぎものよ。`, 'かえして ほしければ\nわたしを たおして ごらんなさい！']
        : ['あら、 おいかけて きたの？', 'よわい タケモンしか いない\nあなたに ようは ないわ。', 'でも じゃまを するなら\nもやして あげる！'],
      speaker,
    );
    if ((await ctx.battleTrainer('rieaide2')) !== 'win') return;
    gameState.set('beatAide2');
    const back = gameState.returnStolen();
    ctx.save();
    await say(['……まけたわ。 かえせば\nいいんでしょ、 かえせば！'], speaker);
    if (back) {
      sfx('heal');
      await say([`${SPECIES[back.mon.species].name}が もどって きた！`, ...(back.to === 'box' ? ['（てもちが いっぱい なので\nボックスに おくった）'] : [])]);
    }
    await say(['でも さいごの ぶか アクアと\nりえさまには かなわないわよ！'], speaker);
    ctx.hideNpc('kazancave-aide2');
    await say(['フレアは どうくつの おくへ\nきえて いった……']);
  },
  async 'icelake-aide3'(ctx, speaker) {
    await say(
      [
        'ここまで きましたか。',
        'わたしは りえさまの さいごの ぶか\nアクア。',
        'りえさまは この どうくつの さきの\nみやこの きた、 たけやぶの\nしろに おられます。',
        'つめたい こおりの ように\nあなたを とめて みせます！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('rieaide3')) !== 'win') return;
    gameState.set('beatAide3');
    ctx.save();
    await say(
      [
        '……みごと です。',
        'ほんとうは りえさまも\nむかしは タケモンを たいせつに\nする やさしい かた でした。',
        'いつからか「つよい タケモンを\nぜんぶ あつめる」と……',
        'どうか りえさまを\nとめて ください。',
      ],
      speaker,
    );
    ctx.hideNpc('icelake-aide3');
    await say(['アクアは しずかに\nさって いった……']);
  },
  async rie(ctx, speaker) {
    if (gameState.has('beatRie')) {
      await say(['……タケモンは もの では なく\nなかま。', 'あなたと タケモンたちを みて\nやっと おもいだしたわ。', 'エスパーあだも あなたを\nみとめて いる みたい。\nしろの どこかで まって いるわ。'], speaker);
      return;
    }
    await say(
      [
        'よく ここまで きましたね。',
        'わたくしが バンブーちほうの\nじょおう りえ。',
        'つよい タケモンは うつくしい……\nだから ぜんぶ わたくしの\nものに したいの。',
        'チャンピオンの あなたの タケモンも\nいただくわ！',
        'さあ…… わたくしの エスパーあだの\nちからを みなさい！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('rie')) !== 'win') return;
    gameState.set('beatRie');
    ctx.save();
    await say(
      [
        '……まけ、ました。',
        'あなたの タケモンは あなたを\nしんじて たたかって いた……',
        'わたくしは タケモンを\nあつめる ことばかり かんがえて\nいたのね。',
        'タケモンは もの では なく\nなかま…… むかしは わたくしも\nそう おもって いたのに。',
        'とりあげた タケモンたちは\nみんな まちへ かえします。\n……ほんとうに ごめんなさい。',
      ],
      speaker,
    );
    sfx('evolve');
    await say(['バンブーちほうに\nへいわが もどった！']);
    await ctx.ending(5);
  },
  async 'champhouse2-man'(_ctx, speaker) {
    if (gameState.has('gotTeleport')) {
      await say(['ワープのはねは おみせでも\nかえるように なったぞ。', 'いったことの ある まちなら\nひとっとびじゃ！'], speaker);
      return;
    }
    await say(['おお、リーグに いどむ トレーナーか！', 'わしは むかし タケモンと\nいろんな まちを たびした ものじゃ。', 'これを もって いきなさい。'], speaker);
    gameState.addItem('teleport', 3);
    gameState.set('gotTeleport');
    sfx('heal');
    await say([`${PLAYER_NAME}は ワープのはねを 3こ もらった！`]);
    await say(['バッグから つかうと\nいったことの ある まちの\nかいふくセンターへ とべるぞ。', 'これからは どこの おみせでも\nかえるように して おこう。'], speaker);
  },
  async 'house-musicbox'() {
    await say(['ふるい オルゴールが おいて ある。']);
    if ((await ask(['ねじを まいて みますか？'], ['はい', 'いいえ'])) !== 0) return;
    playNotes(QUEEN_SONG.map((i) => CRYSTAL_NOTES[i].pitch), 0.45);
    await say([`♪ ${QUEEN_SONG.map((i) => CRYSTAL_NOTES[i].name).join(' ')}`, '「じょおうの うた」と\nかかれて いる……']);
    await say(['ふたの うらにも もじが ほって ある……', '「チャンピオンロードの\nかべの なかの みち。\nみぎから ふたつめで きたを むけ」']);
  },
  'queen-crystal-1': (ctx) => queenCrystal(ctx, 1),
  'queen-crystal-2': (ctx) => queenCrystal(ctx, 2),
  'queen-crystal-3': (ctx) => queenCrystal(ctx, 3),
  'queen-crystal-4': (ctx) => queenCrystal(ctx, 4),
  'queen-crystal-5': (ctx) => queenCrystal(ctx, 5),
  async 'hall-machine'() {
    await say(['でんどういりの きかいだ。', 'チャンピオンに なった トレーナーと\nタケモンの なまえが\nきざまれて いる……']);
  },
  'vroad-gate1': (ctx, speaker) => badgeGate(ctx, speaker, 1),
  'vroad-gate2': (ctx, speaker) => badgeGate(ctx, speaker, 2),
  'vroad-gate3': (ctx, speaker) => badgeGate(ctx, speaker, 3),
  'vroad-gate4': (ctx, speaker) => badgeGate(ctx, speaker, 4),
  'vroad-gate5': (ctx, speaker) => badgeGate(ctx, speaker, 5),
  'vroad-gate6': (ctx, speaker) => badgeGate(ctx, speaker, 6),
  'vroad-gate7': (ctx, speaker) => badgeGate(ctx, speaker, 7),
  'vroad-gate8': (ctx, speaker) => badgeGate(ctx, speaker, 8),
  'shop1-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop1, speaker)),
  'shop2-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop2, speaker)),
  'shop3-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop3, speaker)),
  'center3-nurse': (_ctx, speaker) => nurse('center3', speaker),
  'shop5-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop5, speaker)),
  'center5-nurse': (_ctx, speaker) => nurse('center5', speaker),
  'center6-nurse': (_ctx, speaker) => nurse('center6', speaker),
  'shop4-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop4, speaker)),
  'center4-nurse': (_ctx, speaker) => nurse('center4', speaker),
  'center1-nurse': (_ctx, speaker) => nurse('center1', speaker),
  'center2-nurse': (_ctx, speaker) => nurse('center2', speaker),
  'center7-nurse': (_ctx, speaker) => nurse('center7', speaker),
  'center8-nurse': (_ctx, speaker) => nurse('center8', speaker),
  'center9-nurse': (_ctx, speaker) => nurse('center9', speaker),
  'center10-nurse': (_ctx, speaker) => nurse('center10', speaker),
  'center11-nurse': (_ctx, speaker) => nurse('center11', speaker),
  'center12-nurse': (_ctx, speaker) => nurse('center12', speaker),
  'center13-nurse': (_ctx, speaker) => nurse('center13', speaker),
  'center14-nurse': (_ctx, speaker) => nurse('center14', speaker),
  'shop12-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop12, speaker)),
  'shop13-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop13, speaker)),
  'shop11-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop11, speaker)),
  'shop9-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop9, speaker)),
  'shop10-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop10, speaker)),
  'shop8-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop8, speaker)),

  async kuromaru2(ctx, speaker) {
    await say(
      [
        'また おまえか……！\nしおさいの アジトでも\nおれさまの じゃまを した ガキ！',
        'おれさまは ろうやで かんがえた。\nタケモンを ぬすむ だけじゃ\nたりない……',
        'ちくりんの おう たけキングを\nてに いれれば この ちほうは\nぜんぶ おれさまの ものだ！',
        'たけのこの いしは そろった。\nあとは おまえを たおすだけだ！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('kuromaru2')) !== 'win') return;
    await say(
      [
        'くそっ……！ また まけた……',
        '……ふん。たけキングは\nじぶんが みとめた ものにしか\nしたがわない と いう。',
        'おれさまでは だめだった\nと いう ことか……',
        'くろたけだんは かいさんだ！\nもう にどと わるさは しねえよ！',
      ],
      speaker,
    );
    gameState.set('beatKuromaru2');
    ctx.hideNpc('kuromaru2');
    ctx.save();
    await say(['（クロマルは たけのこの いしを\nおいて さって いった……）']);
    await say(['よく やった、わかき トレーナーよ！', 'わしは たけのみやこジムの\nリーダー あらたけ。\nとしおの ししょうじゃ。', 'くろたけだんを たおした おぬしの\nちから……ジムで たしかめさせて\nもらおう。まって おるぞ！'], 'ジムリーダー あらたけ');
  },

  async emperor(ctx, speaker) {
    await say(
      [
        `……よくぞ きた、${PLAYER_NAME}。`,
        'わたしは エンペラーりょう。\nくろたけだんを うらで\nうごかして いた ものだ。',
        'クロマルは ただの こま……\nわたしが たけのこの いしを\nあつめさせて いたのだよ。',
        'たけキング・たけクイーン・たけジャック、\nそして RTドラゴン。\nその ちからを しる ものを\nまって いた。',
        'おまえを たおし その ちからごと\nこの ちくりんを わたしの\nものに する！',
      ],
      speaker,
    );
    const ready = await ask(['しょうぶだ！'], ['いくぞ！', 'まって'], speaker);
    if (ready !== 0) {
      await say(['ふん……にげても むだだ。\nわたしは ここで まって いる。'], speaker);
      return;
    }
    if ((await ctx.battleTrainer('emperor')) !== 'win') return;
    await say(
      [
        'わたしの タケモンたちが……\nぜんめつ だと……！？',
        '……おまえと タケモンの きずな。\nそれが たけの おうけの\nほんとうの ちから だったのか……',
        'わたしの まけだ。\nちくりんからは てを ひこう……',
      ],
      speaker,
    );
    gameState.set('beatEmperor');
    ctx.hideNpc('emperor');
    ctx.save();
    sfx('evolve');
    await say(['（エンペラーりょうは しずかに\nちくりんを さって いった……）', 'ちくりんに やさしい かぜが\nふきぬけた……！']);
    await ctx.ending(3);
  },

  async 'gym8-leader'(ctx, speaker) {
    if (!gameState.has('beatGym8Leader')) {
      const ready = await ask(
        [
          `よくぞ めいろを ぬけた、\n${PLAYER_NAME}。`,
          'わしは たけのみやこジムの リーダー\nあらたけ。',
          'この ちほう さいごの あかし\nおうじゃバッジは わしに かった\nものにしか わたさん。',
          'わしの あいぼうも としぶー……\nとしおに おしえたのは わしじゃ。',
          'じゅんびは いいか？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['まんたんに して また こい。\nわしは にげも かくれも せん。'], speaker);
        return;
      }
      await say(['いざ しょうぶ！\nおうじゃの ちから みせて やろう！'], speaker);
      if ((await ctx.battleTrainer('gym8-leader')) !== 'win') return;
      gameState.giveBadge('おうじゃバッジ');
      ctx.save();
      await say(['……みごと。\nわしの としぶーが まけるとは。', 'これが わしに かった あかし……\nおうじゃバッジじゃ！'], speaker);
      await say([`${PLAYER_NAME}は\nおうじゃバッジを もらった！`]);
      await say(['これで バッジは 8 つ。', 'たけりょう村の ひがしの\nふるい いしばんに バッジを はめれば\nでんせつの ちくりんへの もんが ひらく。', 'たけキングに あい、\nちくりんを すくって やって くれ！'], speaker);
      return;
    }
    await say(['たけりょう村の ひがしの いしばんじゃ。\nたけキングが まって おるぞ。'], speaker);
  },

  async 'grove-panel'(ctx) {
    if (gameState.has('openedGrove')) {
      await say(['いしばんの くぼみに 8 つの バッジが\nかがやいて いる。']);
      return;
    }
    const all = GYM_BADGES.map((g) => g.badge);
    const have = all.filter((b) => gameState.badges.includes(b));
    await say(['ふるい いしばんだ。\nバッジを はめる くぼみが\n8 つ ある。', 'もじが きざまれて いる……', '「8 つの あかしを しめす もの\nちくりんの おうに まみえん」']);
    if (have.length < all.length) {
      await say([`（いま もって いる バッジは\n${have.length} こ……）`, '（バッジを 8 つ あつめてから\nまた こよう。）']);
      return;
    }
    await say(['（8 つの バッジを\nくぼみに はめた……）']);
    gameState.set('openedGrove');
    ctx.refreshTiles();
    ctx.save();
    sfx('evolve');
    await say(['ゴゴゴゴゴ……！', 'ふるい もんが ひらいた！\nちくりんの おくから\nふしぎな ちからを かんじる……']);
  },
  'shop7-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop7, speaker)),

  async 'gym7-leader'(ctx, speaker) {
    if (!gameState.has('beatGym7Leader')) {
      const ready = await ask(
        [
          `こおりの へやを すべりきったのね、\n${PLAYER_NAME}。`,
          'わたしは ゆきみジムの リーダー\nあらゆき。',
          'ゆきやまで くろたけだんと\nたたかったって きいたわ。',
          'でも わたしの こおりは\nもっと つめたいわよ。',
          'じゅんびは いい？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['からだを あたためてから\nまた きなさい。'], speaker);
        return;
      }
      await say(['いくわよ！ こおりつきなさい！'], speaker);
      if ((await ctx.battleTrainer('gym7-leader')) !== 'win') return;
      gameState.giveBadge('ふぶきバッジ');
      ctx.save();
      await say(['……あたたかい ちからね。\nあなたと タケモンの きずなは\nこおりも とかして しまう。', 'これが わたしに かった あかし……\nふぶきバッジよ。'], speaker);
      await say([`${PLAYER_NAME}は\nふぶきバッジを もらった！`]);
      await say(['バッジ 7 つめ。\nのこりは あと 1 つ。', 'さいごの ジムは ひがしの\nたけのみやこに あるわ。', 'くろたけだんの アジトも\nみやこの ちかに あると きいた。\nきを つけて いくのよ。'], speaker);
      return;
    }
    await say(['たけのみやこは ひがしの\n7ばんどうろの さきよ。'], speaker);
  },
  'shop6-clerk': async (_ctx, speaker) => void (await shop(SHOP_STOCK.shop6, speaker)),

  async 'gym6-leader'(ctx, speaker) {
    if (!gameState.has('beatGym6Leader')) {
      const ready = await ask(
        [
          `いわを どかして きたか、\n${PLAYER_NAME}。`,
          'おれは ごつごつジムの リーダー\nあらいわ！',
          'としおに かったと きいた。\nだが おれの いわは\nそう かんたんには くだけんぞ！',
          'じゅんびは いいか？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nじゅんびを ととのえて こい！'], speaker);
        return;
      }
      await say(['いくぞ！ いわの ちから\nみせて やる！'], speaker);
      if ((await ctx.battleTrainer('gym6-leader')) !== 'win') return;
      gameState.giveBadge('ごつごつバッジ');
      ctx.save();
      await say(['……みごとだ。\nおまえの タケモンは\nいわより かたい きずなで\nむすばれて いる。', 'これが おれに かった あかし……\nごつごつバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nごつごつバッジを もらった！`]);
      await say(['バッジ 6 つめ……\nでんせつの ちくりんまで\nあと 2 つだ。', 'どうくつに いた くろい やつら……\nくろたけだんは ゆきやまの\nほうへ むかったらしい。', 'まちの ひがしの ゆきやまを こえて\nゆきみタウンの あらゆきに\nあいに いけ！'], speaker);
      return;
    }
    await say(['ゆきやまの こおりの いけは\nすべって わたるんだ。\nきを つけて いけよ！'], speaker);
  },

  async prof(ctx, speaker) {
    if (gameState.has('gotStarter')) {
      await profDex(speaker);
      await say(
        [
          `${PLAYER_NAME}、${starterName()}とは\nなかよく やっとるかね？`,
          'きたの 1ばんどうろの くさむらで\nタケモンを つかまえて\nなかまを ふやすのじゃ。',
          'そして たけのこシティの\nジムリーダーに いどんで みなさい！',
        ],
        speaker,
      );
      return;
    }
    await say(
      [
        `おお、${PLAYER_NAME}！ よく きたな。\nわしは タケモンはかせじゃ。`,
        'この せかいには\nタケモンと よばれる\nふしぎな いきものが いる。',
        `きょうは ${PLAYER_NAME}に\nさいしょの あいぼうを\nあげようと おもってな。`,
        'この 2ひきの どちらかを\nえらぶのじゃ！',
      ],
      speaker,
    );
    const id = await ctx.chooseStarter();
    gameState.receiveStarter(id);
    const name = SPECIES[id].name;
    await say([`${name}は ${PLAYER_NAME}の\nあいぼうに なった！`]);
    await say(
      [
        `${name}か！ いい めを しておる。`,
        'それと これも もっていきなさい。',
      ],
      speaker,
    );
    await say([`${PLAYER_NAME}は たけボールを\n5こ もらった！`]);
    await say(
      [
        'たけボールを やせいの タケモンに\nなげると つかまえられるぞ。',
        'きたの 1ばんどうろの くさむらで\nタケモンを つかまえ そだてるのじゃ。',
        'そして たけのこシティの\nジムリーダーに いどんで みなさい！',
      ],
      speaker,
    );
  },

  async mom(_ctx, speaker) {
    if (!gameState.has('gotStarter')) {
      await say(
        [
          `おはよう、${PLAYER_NAME}！\nきょうは タケモンはかせの\nけんきゅうじょに いく ひでしょ？`,
          'はかせの けんきゅうじょは\nいえを でて みぎの\nむらさきの やねの たてものよ。',
        ],
        speaker,
      );
      return;
    }
    await say([`まあ！ ${starterName()}って いうのね。\nかわいい あいぼうだこと！`, `きを つけて いってらっしゃい、\n${PLAYER_NAME}！`], speaker);
  },

  async 'gym-leader'(ctx, speaker) {
    if (!gameState.has('gotStarter')) {
      await say(
        [
          'よく きたな！\nおれが この ジムの\nリーダー あらぞうだ！',
          '……だが きみは まだ\nタケモンを もって いないな。\nあいぼうを つれて また こい！',
        ],
        speaker,
      );
      return;
    }
    if (!gameState.has('beatGymLeader1')) {
      await say(
        [
          `よく きたな、${PLAYER_NAME}！\nおれが この ジムの\nリーダー あらぞうだ！`,
          'いなずまの ような おれの\nタケモンに ついて これるか？',
          'いくぞ！',
        ],
        speaker,
      );
      if ((await ctx.battleTrainer('gym-leader-1')) !== 'win') return;
      gameState.giveBadge('たけのこバッジ');
      ctx.save();
      await say(['きみの ような トレーナーに\nであえて うれしいぞ！', 'これは おれに かった あかし……\nたけのこバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nたけのこバッジを もらった！`]);
      await say(
        [
          'ひがしの みちを すすむと\nすみやきタウンが ある。',
          'そこの ジムリーダー あらごんは\nおれより ずっと つよいぞ。\nいって ためして みろ！',
        ],
        speaker,
      );
      await say(['（たけのこシティの ひがしの\nみちを とおれるように なった！）', '（1ばんどうろの くさむらに\nつよい タケモンが\nあらわれるように なった！）']);
      return;
    }
    await say(['ひがしの すみやきタウンへ いけ！\nあらごんは つよいぞ！'], speaker);
  },

  async 'gym2-leader'(ctx, speaker) {
    if (!gameState.has('beatGym2Leader')) {
      const ready = await ask(
        [
          `おまえが ${PLAYER_NAME}か。\nあらぞうから はなしは きいて いる。`,
          'おれは すみやきジムの リーダー\nあらごん！',
          'おれは ちょうせんしゃの あいぼうが\nにがてな タイプで たたかう！\nにがてを のりこえて みせろ！',
          'じゅんびは いいか？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nじゅんびを ととのえて こい！'], speaker);
        return;
      }
      await say(['いくぞ！ もえあがれ！'], speaker);
      if ((await ctx.battleTrainer('gym2-leader')) !== 'win') return;
      gameState.giveBadge('すみびバッジ');
      ctx.save();
      await say(['ふっ……まけたよ。\nおまえと タケモンの きずな、\nほんものだ！', 'これが おれに かった あかし……\nすみびバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nすみびバッジを もらった！`]);
      await say(
        [
          'まちの ひがしから 3ばんどうろへ\nでられるように して おいた。',
          'くさむらと どうくつを ぬけると\nうみべの しおさいタウンだ。',
          'そこの ジムリーダー あらなみは\nおれより さらに つよいぞ！',
        ],
        speaker,
      );
      await say(['（すみやきタウンの ひがしの\nみちを とおれるように なった！）']);
      return;
    }
    await say(['ひがしの 3ばんどうろを ぬけて\nしおさいタウンへ いけ！', 'あらなみは つよいぞ！\nかまどの ひの ように\nあつく たたかって こい！'], speaker);
  },

  async 'gym3-leader'(ctx, speaker) {
    if (!gameState.has('beatGym3Leader')) {
      const ready = await ask(
        [
          `ざぶーん！ よく きたね、${PLAYER_NAME}！\nあらごんから きいてるよ。`,
          'あたしは しおさいジムの リーダー\nあらなみ！',
          'うみは なんでも のみこむのさ。\nあたしの チームには\nあんたの にがてな タケモンも いるよ！',
          'じゅんびは いいかい？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nなみが しずまるまで\nやすんで おいで！'], speaker);
        return;
      }
      await say(['いくよ！ あらなみに のまれるな！'], speaker);
      if ((await ctx.battleTrainer('gym3-leader')) !== 'win') return;
      gameState.giveBadge('しおさいバッジ');
      ctx.save();
      await say(['まいった まいった！\nあんたと タケモンの なみ、\nあたしより たかかったよ！', 'これが あたしに かった あかし……\nしおさいバッジさ！'], speaker);
      await say([`${PLAYER_NAME}は\nしおさいバッジを もらった！`]);
      await say(['バッジ 3 つ……\nあんたは もう いちにんまえの\nタケモントレーナーだ！', '……ん？ なんだか まちの ほうが\nさわがしいね……'], speaker);
      return;
    }
    if (!gameState.has('beatThiefBoss')) {
      await say(['どろぼうだんの アジトは\n4ばんどうろに あるらしい。', 'つりびとの じいさんの ために\nとりかえして きて おくれ！'], speaker);
      return;
    }
    await say(['どろぼうだんを やっつけたって？\nやるねえ！', 'いかずちシティの としおは\nこの ちほう さいきょうの おとこさ。\nきを つけて いきな！'], speaker);
  },



  /** いかずちシティ：RTドラゴンの ヒント */
  async 'town5-maniac'(_ctx, speaker) {
    if (gameState.has('metRTDragon')) {
      await say(['え！？ ドラゴンに あえたの！？', 'いいなあ……\nぼくも いつか あいたいなあ。'], speaker);
      return;
    }
    await say(['ぼく どうくつが だいすきなんだ。', 'しおかぜどうくつで ときどき\nグルルル……って こえが きこえるんだ。\nきのせいかな？'], speaker);
  },

  async 'town4-fisher'(_ctx, speaker) {
    if (!gameState.has('beatThief1')) {
      await say(['しおかぜどうくつの おくには\nなぞの ドラゴンが すんで おると\nいう うわさじゃ。', 'わしは みた ことが ないがの。\nどうくつの どこかの かべは\nすりぬけられると きいたぞ。'], speaker);
      return;
    }
    if (!gameState.has('beatThiefBoss')) {
      await say(['わしの うみたけが……', 'どろぼうだんの アジトは\nまちの ひがしの 4ばんどうろに\nあるはずじゃ。 たのむ……！'], speaker);
      return;
    }
    if (!gameState.has('returnedUmitake')) {
      await say(['おお！ その うみたけは……！']);
      await say([`${PLAYER_NAME}は つりびとに\nうみたけを かえした！`]);
      sfx('heal');
      await say(['うみたけ！ よかった……\nほんとうに よかった……！', `${PLAYER_NAME}、ありがとう！\nこれは わしからの おれいじゃ。`], speaker);
      gameState.bag['good-ball'] = (gameState.bag['good-ball'] ?? 0) + 5;
      gameState.bag['super-potion'] = (gameState.bag['super-potion'] ?? 0) + 3;
      gameState.set('returnedUmitake');
      await say([`${PLAYER_NAME}は いいたけボールを 5こ と\nいいきずぐすりを 3こ もらった！`]);
      await giveBoat(speaker);
      return;
    }
    if (!gameState.has('gotBoat')) {
      await giveBoat(speaker);
      return;
    }
    await say(['うみたけと また いっしょに\nつりが できる。 ありがとうな！', 'みなみの さんばしから ふねで\nうずしおじまへ いけるぞ。\nうずの ような いわばに きをつけてな！'], speaker);
  },

  async 'hideout-keyman'(ctx, speaker) {
    if (!gameState.has('gotHideoutKey')) {
      await say(['な、なんだ おまえ！\nこの カードキーは わたさないぞ！', 'ちかの ボスの へやへは\nだれも いかせない！'], speaker);
      if ((await ctx.battleTrainer('hideout-grunt3')) !== 'win') return;
      gameState.set('gotHideoutKey');
      sfx('heal');
      await say([`${PLAYER_NAME}は カードキーを\nてに いれた！`, '（ちかへの かいだんの\nシャッターが ひらく！）']);
      return;
    }
    await say(['ううう……\nボスに おこられる……'], speaker);
  },

  async 'thief-boss'(ctx, speaker) {
    await say(
      [
        'なんだ おまえは。\nしおさいタウンで したっぱを\nやっつけた ガキか。',
        'おれさまは どろぼうだんの ボス\nクロマル！',
        'ぬすんだ タケモンは\nたかく うれるんだ。\nかえして ほしければ……',
        'この おれさまを たおして みな！',
      ],
      speaker,
    );
    if ((await ctx.battleTrainer('thief-boss')) !== 'win') return;
    await say(['くそっ……！ おぼえて いろ！', 'ぬすんだ うみたけは\nかえして やる！ もって いけ！'], speaker);
    gameState.set('beatThiefBoss');
    ctx.hideNpc('thief-boss');
    sfx('heal');
    await say([`${PLAYER_NAME}は つりびとの\nうみたけを とりもどした！`, '（どろぼうだんは アジトから\nにげだした！）']);
  },

  async 'islandgym-leader'(ctx, speaker) {
    if (!gameState.has('beatIslandLeader')) {
      const ready = await ask(
        [
          `ふねで ここまで きたのかい、\n${PLAYER_NAME}。`,
          'あたいは うずしおジムの リーダー\nあらいそ！',
          'うずまく なみの ように\nいろんな タイプで せめるよ！',
          'じゅんびは いいかい？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['しまの かいふくセンターで\nやすんで おいで！'], speaker);
        return;
      }
      await say(['いくよ！ うずに のまれな！'], speaker);
      if ((await ctx.battleTrainer('islandgym-leader')) !== 'win') return;
      gameState.giveBadge('うずしおバッジ');
      ctx.save();
      await say(['あんたの なみは あたいの\nうずより つよかったよ！', 'これが あたいに かった あかし……\nうずしおバッジさ！'], speaker);
      await say([`${PLAYER_NAME}は\nうずしおバッジを もらった！`]);
      await say(['バッジ 4 つ！ さいごは\nいかずちシティの としおだね。', '4ばんどうろの ひがしだよ。\nあたいの ぶんまで がんばりな！'], speaker);
      return;
    }
    await say(['いかずちシティの としおに\nまけるんじゃ ないよ！'], speaker);
  },

  /** いかずちじょうの とびらの よこの かべ */
  async 'box-pc'(ctx) {
    await say(['タケモンを あずける\nボックスの パソコンだ。']);
    const label = (t: { species: string; level: number; hp: number }) => `${SPECIES[t.species].name} Lv${t.level}${t.hp <= 0 ? '（ひんし）' : ''}`;
    for (;;) {
      const cmd = await ask([`てもち ${gameState.party.length}/6　ボックス ${gameState.box.length}\nなにを しますか？`], ['あずける', 'ひきだす', 'やめる']);
      if (cmd === 0) {
        const i = await pickFromList('どの タケモンを\nあずけますか？', gameState.party.map(label));
        if (i < 0) continue;
        const name = SPECIES[gameState.party[i].species].name;
        if (!gameState.deposit(i)) {
          await say([gameState.party.length <= 1 ? 'てもちが いなく なって しまう！' : 'げんきな タケモンが\nいなく なって しまう！']);
          continue;
        }
        sfx('select');
        await say([`${name}を ボックスに あずけた。`]);
        ctx.save();
      } else if (cmd === 1) {
        if (gameState.box.length === 0) {
          await say(['ボックスには タケモンが いない。']);
          continue;
        }
        if (gameState.party.length >= 6) {
          await say(['てもちが いっぱいだ！', '（さきに タケモンを\nあずけよう。）']);
          continue;
        }
        const i = await pickFromList('どの タケモンを\nひきだしますか？', gameState.box.map(label));
        if (i < 0) continue;
        const name = SPECIES[gameState.box[i].species].name;
        gameState.withdraw(i);
        sfx('select');
        await say([`${name}を てもちに くわえた！`]);
        ctx.save();
      } else return;
    }
  },

  async 'sea-lighthouse'(ctx) {
    const low = gameState.has('lowTide');
    await say(['ふるい とうだいだ。', 'とびらの よこに おおきな\nレバーが ついて いる。', low ? '（レバーは したに\nさがって いる。）' : '（レバーは うえに\nあがって いる。）']);
    const yes = await ask(['レバーを うごかしますか？'], ['はい', 'いいえ']);
    if (yes !== 0) return;
    sfx('select');
    if (low) gameState.unset('lowTide');
    else gameState.set('lowTide');
    ctx.refreshTiles();
    sfx('evolve');
    await say(low ? ['ザザザザザ……！', 'しおが みちて きた！'] : ['ゴゴゴゴゴ……！', 'しおが ひいて いく！', '（うみの どこかで なにかが\nあらわれた ような……）']);
    ctx.save();
  },

  async 'wreck-chest-1'(ctx) {
    if (gameState.has('openedWreckChest1')) {
      await say(['たからばこは からっぽだ。']);
      return;
    }
    gameState.set('openedWreckChest1');
    gameState.addItem('good-ball', 5);
    gameState.money += 2000;
    ctx.refreshTiles();
    sfx('money');
    await say(['たからばこを あけた！', `${PLAYER_NAME}は いいたけボールを\n5こ てに いれた！`, 'それに 2000えんも はいって いた！']);
    ctx.save();
  },

  async 'wreck-chest-2'(ctx) {
    if (gameState.has('openedWreckChest2')) {
      await say(['たからばこは からっぽだ。']);
      return;
    }
    gameState.set('openedWreckChest2');
    gameState.addItem('super-potion', 5);
    gameState.money += 3000;
    ctx.refreshTiles();
    sfx('money');
    await say(['たからばこを あけた！', `${PLAYER_NAME}は いいきずぐすりを\n5こ てに いれた！`, 'それに 3000えんも はいって いた！']);
    ctx.save();
  },

  async 'wreck-diary'() {
    await say([
      'つくえの うえに ぬれた\nにっきが ある……',
      '「せんちょうの にっき\n……うずしおの うみには\nいくつもの うずが ある。」',
      '「たいていの うずは\nもとの うみに もどされる だけだ。」',
      '「だが しおが ひいた ときだけ\nすがたを あらわす うずが\nひとつ だけ ある。」',
      '「その うずの さきの しまには\nうみの ぬしが すむと いう……」',
      '「それと さいきん ふねの\nいちばん おくから ちいさな\nタケモンの なきごえが きこえる。」',
      '（にっきは ここで おわって いる。）',
    ]);
  },

  async 'castle-panel'(ctx) {
    if (gameState.has('openedCastle')) {
      await say(['かべの くぼみに 4 つの バッジが\nかがやいて いる。']);
      return;
    }
    const have = CASTLE_BADGES.filter((b) => gameState.badges.includes(b));
    await say(['かべに バッジを はめる\nくぼみが 4 つ ある。', 'その したに もじが きざまれて いる……', '「4 つの あかしを しめす もの\nのみ この しろに はいる ことを\nゆるす」']);
    if (have.length < CASTLE_BADGES.length) {
      await say([`（いま もって いる バッジは\n${have.length} こ……）`, '（バッジを 4 つ あつめてから\nまた こよう。）']);
      return;
    }
    const yes = await ask(['4 つの バッジを\nくぼみに はめますか？'], ['はい', 'いいえ']);
    if (yes !== 0) return;
    for (const b of have) {
      sfx('select');
      await say([`${PLAYER_NAME}は ${b}を\nくぼみに はめた！`]);
    }
    gameState.set('openedCastle');
    ctx.refreshTiles();
    sfx('evolve');
    await say(['ゴゴゴゴゴ……！', 'いかずちじょうの とびらが\nひらいた！']);
  },

  async 'gym4-leader'(ctx, speaker) {
    if (!gameState.has('beatIslandLeader') && !gameState.has('beatGym4Leader')) {
      await say(
        ['よくぞ きた。 おれは\nいかずちじょうの あるじ……\nジムリーダー としお！', 'おれと たたかえるのは\nバッジを 4 つ もつ トレーナーだけだ。', 'しおさいタウンの みなみの うみの\nむこう……うずしおじまの ジムで\n4 つめを もらって こい！'],
        speaker,
      );
      return;
    }
    if (!gameState.has('beatGym4Leader')) {
      const ready = await ask(
        [
          `きみが どろぼうだんを たおした\n${PLAYER_NAME}だな。 うわさは きいて いる。`,
          'よくぞ ここまで たどりついた。',
          'おれは いかずちじょうの あるじ……\nジムリーダー としお！',
          'この ちほうで いちばん つよい\nトレーナーと よばれて いる。',
          'おれの あいぼう……\nさいきょうの タケモン としぶーに\nかてるかな？',
          'じゅんびは いいか？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nじゅんびを して こい！'], speaker);
        return;
      }
      await say(['いくぞ！ さいきょうの ちから\nみせて やる！'], speaker);
      if ((await ctx.battleTrainer('gym4-leader')) !== 'win') return;
      gameState.giveBadge('いかずちバッジ');
      ctx.save();
      await say(['……まいった。\nとしぶーが まけるとは……\nきみこそ さいきょうだ！', 'これが おれに かった あかし……\nいかずちバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nいかずちバッジを もらった！`]);
      await say(['バッジ 5 つ……\nどろぼうだんまで たおした きみは\nほんものの タケモンマスターだ！', 'これからも タケモンと いっしょに\nどこまでも すすめ！'], speaker);
      await ctx.ending();
      return;
    }
    if (gameState.has('heardLegend') && !gameState.has('beatGym6Leader')) {
      await say(['はかせから きいたか。\nでんせつの ちくりんの とびらは\nバッジ 8 つで ひらく。', 'まちの ひがしの いわおやまを こえた\nごつごつタウンに 6 つめの\nジムが ある。いって こい！'], speaker);
      return;
    }
    await say(['また いつでも こい！\nつぎは としぶーも まけないぞ！'], speaker);
  },
};

async function leagueCall(ctx: EventContext): Promise<void> {
  if (!gameState.has('beatEmperor') || gameState.has('heardLeague')) return;
  sfx('select');
  await say(['プルルル……　プルルル……', '（はかせから でんわだ！）']);
  await say(
    [
      `${PLAYER_NAME}くん！ エンペラーりょうを\nたおしたんだって！？ すごいぞ！`,
      'その はなしを きいて\nタケモンリーグから\nしょうたいじょうが とどいたんだ！',
      'タケモンリーグには\nしてんのう と よばれる\n4 にんの つよい トレーナーと……',
      'この ちほう さいきょうの\nチャンピオン Maxたけが いる。',
      'たけのみやこの きたの もんが\nひらいた はずだ。',
      '8ばんどうろ と チャンピオンロードを\nこえた さきに リーグが ある。',
      'きみなら きっと\nチャンピオンに なれる！',
    ],
    'タケモンはかせ',
  );
  gameState.set('heardLeague');
  ctx.save();
  await say(['（たけのみやこの きたの もんが\nひらいた！）']);
}

/** でんどういり の あと：はかせから でんわ（エピソード 4 の はじまり・じょおう りえの せんせんふこく） */
async function rieCall(ctx: EventContext): Promise<void> {
  if (!gameState.has('beatChampion') || gameState.has('heardRie')) return;
  sfx('select');
  await say(['プルルル……　プルルル……', '（はかせから でんわだ！）']);
  await say(
    [
      `${PLAYER_NAME}くん！ でんどういり\nおめでとう！ ……と いいたい ところ\nなんじゃが……`,
      'たいへんじゃ！ みなみの うみの\nむこう、 バンブーちほうの\nじょおう りえが……',
      'タケモンリーグに\nせんせんふこく して きたんじゃ！',
      '「この せかいの つよい タケモンは\nぜんぶ わたくしの もの」\nだそうじゃ……',
      'りえには 3にんの ぶかが いて、\nもう バンブーちほうの まちから\nタケモンを とりあげて いるらしい。',
      'チャンピオンタウンの ひがしの\nさんばしから ふねが でる。',
      'チャンピオンの きみに しか\nたのめない！ バンブーちほうへ\nいって くれ！',
    ],
    'タケモンはかせ',
  );
  gameState.set('heardRie');
  ctx.save();
  await say(['（チャンピオンタウンの ひがしの\nさんばしから ふねに のれる ように なった！）']);
}

/** マップに はいった ときの イベント */
export const ENTER_SCRIPTS: Partial<Record<MapId, (ctx: EventContext) => Promise<void>>> = {
  /** エンペラーりょうに かった あと：はかせから でんわ（だい 3 しょうの はじまり） */
  town1: leagueCall,
  town8: leagueCall,
  /** でんどういり の あと リーグタワーを でると：はかせから でんわ（エピソード 4） */
  leagueyard: rieCall,
  /** かざんの ふもと まち：ぶか 2 が いちばん レベルの たかい タケモンを ぬすむ */
  async kazantown(ctx) {
    if (!gameState.has('beatAide1') || gameState.has('stoleMon')) return;
    sfx('spotted');
    await say(['ふふふ……まって いたわ。', 'わたしは じょおう りえさまの ぶか\nフレア。', 'サンドを たおした トレーナーって\nあなたね？'], 'りえの ぶか フレア');
    const mon = gameState.stealStrongest();
    if (mon) {
      sfx('ball');
      await say([`いちばん つよそうな この こ……\n${SPECIES[mon.species].name}は いただいて いくわ！`, 'りえさまへの みつぎものよ！\nおほほほ！'], 'りえの ぶか フレア');
      await say([`${SPECIES[mon.species].name}が ぬすまれて しまった！`]);
    } else {
      await say(['……あら？\nよわそうな やつ しか いないわね。', 'つまらない。 かざんどうくつで\nまって いるわ！'], 'りえの ぶか フレア');
    }
    gameState.set('stoleMon');
    await ctx.moveNpc('kazantown-aide2', ['right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right']);
    ctx.hideNpc('kazantown-aide2');
    ctx.save();
    if (mon) await say(['（フレアは ひがしの\nかざんどうくつへ にげて いった！）', `（${SPECIES[mon.species].name}を とりかえそう！）`]);
  },
  /** リーグタワー：してんのうは さいしょから。まけたら ここで ふっかつ */
  async leaguetower() {
    fanTalks = 0;
    for (const f of LEAGUE_RUN_FLAGS) gameState.unset(f);
    gameState.respawn = { mapId: 'leaguetower', x: 3, y: 4, facing: 'up' };
  },
  /** じょおうの へや：うたは はいる たびに はじめから */
  async queenroom() {
    resetQueenSong();
  },
  /** チャンピオンに かった あと：でんどういり → だい 3 しょうの エンディング */
  async leaguehall(ctx) {
    if (!gameState.has('hallPending')) return;
    gameState.unset('hallPending');
    gameState.hallCount++;
    sfx('evolve');
    await say(['でんどういりの きかいが ひかりだした……！', `${PLAYER_NAME}と タケモンたちの なまえが\nきざまれて いく……`]);
    ctx.save();
    await ctx.ending(4);
  },
  /** キング・クイーン・ジャック・RTドラゴンと たたかった あと：しんの くろまくが あらわれる */
  async grove(ctx) {
    if (gameState.has('emperorAppeared')) return;
    if (!(['metTakeKing', 'metTakeQueen', 'metTakeJack', 'metRTDragon'] as const).every((f) => gameState.has(f))) return;
    gameState.set('emperorAppeared');
    ctx.showNpc('emperor');
    ctx.save();
    sfx('select');
    await say(['……！？', 'ちくりんの おくから\nただならぬ けはいを かんじる……！']);
  },
  /** としおに かった あと：はかせから でんわ（だい 2 しょうの はじまり） */
  async town5(ctx) {
    if (!gameState.has('beatGym4Leader') || gameState.has('heardLegend')) return;
    sfx('select');
    await say(['プルルル……　プルルル……', '（はかせから でんわだ！）']);
    await say(
      [
        `${PLAYER_NAME}くん！ としおに\nかったそうだね！ おめでとう！`,
        'じつは たいへんな ことが\nおきて いるんだ……',
        'たけりょう村の ちくりんが\nきゅうに かれはじめた。',
        'むかしばなしに でてくる\nちくりんの おう……たけキングが\nめざめようと して いるのかも しれない。',
        'それに ろうやに いれられた\nクロマルが にげだして、\nくろたけだん という あたらしい\nなかまを あつめて いるらしい。',
        'やつらは たけキングを つかまえて\nちくりんの ちからを\nひとりじめ する つもりだ！',
        'でんせつの ちくりんの とびらは\nバッジを 8 つ もつ トレーナーにしか\nひらけないと いう……',
        'いかずちシティの ひがし、\nいわおやまの むこうに\nあたらしい ジムが ある。',
        'きみなら きっと できる！\nたのんだよ！',
      ],
      'タケモンはかせ',
    );
    gameState.set('heardLegend');
    ctx.save();
    await say(['（いかずちシティの ひがしの\nみちへ すすめる ように なった！）']);
  },
  /** あらなみに かった あと、しおさいタウンに タケモンどろぼうが あらわれる */
  async town4(ctx) {
    const flags: StoryFlag[] = ['beatGym3Leader'];
    if (!flags.every((f) => gameState.has(f)) || gameState.has('beatThief1')) return;
    await say(['（どこからか さけびごえが\nきこえる！）']);
    await say(['だ、だれか〜！\nどろぼうじゃ〜！'], 'つりびと');
    await say(
      ['へっへっへ！ おれたちは\nタケモンどろぼうだん！', 'この まちの タケモンは\nぜんぶ いただくぜ！', 'ん？ なんだ おまえ。\nじゃまする きか？ やっちまえ！'],
      'タケモンどろぼう',
    );
    if ((await ctx.battleTrainer('thief-1')) !== 'win') return;
    await say(['くっ……！ つよい ガキだ……！', 'だが もう おそいぜ！\nなかまが じいさんの タケモンを\nいただいたからな！'], 'タケモンどろぼう');
    await ctx.moveNpc('town4-thief2', ['down', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right']);
    ctx.hideNpc('town4-thief2');
    await say(['アジトに もどるぞ！\nあばよ！'], 'タケモンどろぼう');
    await ctx.moveNpc('town4-thief', ['down', 'down', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right', 'right']);
    ctx.hideNpc('town4-thief');
    gameState.set('beatThief1');
    await say(
      [
        'わしの うみたけが……\nちいさい ころから いっしょ\nだった あいぼうなんじゃ……',
        `${PLAYER_NAME}よ、たのむ！`,
        'どろぼうだんの アジトは\nまちの ひがしの 4ばんどうろに\nあると きいた ことが ある。',
        'どうか わしの うみたけを\nとりかえして くれ！',
      ],
      'つりびと',
    );
    await say(['（しおさいタウンの ひがしの\nみちを とおれるように なった！）']);
  },
};
