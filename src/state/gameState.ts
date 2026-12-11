import { SPECIES } from '../data/takemon';
import { MOVES } from '../data/moves';
import { calcStats, createTakemon, fullHeal, TakemonInstance } from './takemon';
import { ITEMS } from '../data/items';
import type { MapId } from '../world/maps';
import type { Direction } from '../input/direction';

/** ストーリーの進み具合を表すフラグ */
export type StoryFlag =
  | 'gotStarter' // はかせから あいぼうを もらった
  | 'beatRouteTrainer1'
  | 'beatRouteTrainer2'
  | 'beatGymTrainer1'
  | 'beatGymTrainer2'
  | 'beatGymLeader1' // たけのこジムの あらぞうに 勝った（たけのこバッジ）
  | 'beatGymLeader2' // むかしの セーブデータ用（ライゾウ 2 回目）。いまは つかわない
  | 'metKingRyou' // 村の キングりょうを 倒した・つかまえた
  | 'beatRoute2Trainer1'
  | 'beatRoute2Trainer2'
  | 'beatRoute2Trainer3'
  | 'metKotarou' // いずみの コタローを 倒した・つかまえた
  | 'beatGym2Trainer1'
  | 'beatGym2Trainer2'
  | 'beatGym2Leader' // すみやきジムの あらごんに 勝った（すみびバッジ）
  | 'beatRoute3Trainer1'
  | 'beatRoute3Trainer2'
  | 'beatRoute3Trainer3'
  | 'beatCaveTrainer1'
  | 'metRTDragon' // どうくつの RTドラゴンを 倒した・つかまえた
  | 'beatGym3Trainer1'
  | 'beatGym3Trainer2'
  | 'beatGym3Leader' // しおさいジムの あらなみに 勝った（しおさいバッジ）
  | 'beatThief1' // しおさいタウンで タケモンどろぼうを おいはらった（つりびとの うみたけが ぬすまれた）
  | 'beatRoute4Trainer1'
  | 'beatRoute4Trainer2'
  | 'beatHideoutGrunt1'
  | 'beatHideoutGrunt2'
  | 'beatHideoutGrunt3' // かぎばん
  | 'gotHideoutKey' // カードキーを もらった
  | 'beatHideoutGrunt4'
  | 'beatThiefBoss' // ボス クロマルに 勝った（うみたけを とりもどした）
  | 'returnedUmitake' // つりびとに うみたけを かえした
  | 'gotBoat' // つりびとから ふねを もらった（しおさいタウンの みなみの うみへ でられる）
  | 'beatSeaTrainer1'
  | 'beatSeaTrainer2'
  | 'beatIslandTrainer1'
  | 'beatIslandTrainer2'
  | 'beatIslandLeader' // うずしおじまの あらいそに 勝った（うずしおバッジ・4 つめ）
  | 'beatGym4Trainer1'
  | 'beatGym4Trainer2'
  | 'beatGym4Leader' // いかずちじょうの としおに 勝った（いかずちバッジ・5 つめ・ゲームクリア）
  | 'openedCastle' // いかずちじょうの かべに バッジを 4 つ はめた
  | 'lowTide' // うずしおの うみの とうだいの レバーで しおが ひいて いる
  | 'beatWreckTrainer1'
  | 'beatWreckTrainer2'
  | 'openedWreckChest1'
  | 'openedWreckChest2'
  | 'metUzuryu'
  | 'metWreckStarter'
  // ---- だい 2 しょう：ちくりんの おう ----
  | 'heardLegend' // はかせから たけキングの はなしを きいた（いかずちシティの ひがしへ いける）
  | 'beatRoute5Trainer1'
  | 'beatRoute5Trainer2'
  | 'beatRoute5Trainer3'
  | 'beatCave2Grunt1'
  | 'beatCave2Grunt2'
  | 'beatGym6Trainer1'
  | 'beatGym6Trainer2'
  | 'beatGym6Leader' // ごつごつジムの あらいわに 勝った（ごつごつバッジ・6 つめ）
  | 'beatRoute6Trainer1'
  | 'beatRoute6Trainer2'
  | 'beatRoute6Kanbu' // ゆきやまで くろたけだんの かんぶ フブキに 勝った
  | 'beatGym7Trainer1'
  | 'beatGym7Trainer2'
  | 'beatGym7Leader' // ゆきみジムの あらゆきに 勝った（ふぶきバッジ・7 つめ）
  | 'beatRoute7Trainer1'
  | 'beatRoute7Trainer2'
  | 'beatRoute7Trainer3'
  | 'beatHideout3Grunt1'
  | 'beatHideout3Grunt2'
  | 'beatKuromaru2' // たけのみやこの ちかで クロマルに 勝った（くろたけだん かいさん）
  | 'beatGym8Trainer1'
  | 'beatGym8Trainer2'
  | 'beatGym8Leader' // たけのみやこジムの あらたけに 勝った（おうじゃバッジ・8 つめ）
  | 'openedIceShrine' // ゆきみタウンの ゆきだるまを うたの じゅんばんに しらべた（こおりの ほこらが ひらく）
  | 'metTakeQueen' // こおりの ほこらの たけクイーン（たおすか つかまえた）
  | 'openedGrove' // たけりょう村の いしばんに バッジ 8 つを はめた
  | 'metTakeKing'
  | 'metTakeJack' // タケマウンテンの たけジャック（たおすか つかまえた）
  | 'emperorAppeared' // キング・クイーン・ジャック・RTドラゴンと たたかった あと ちくりんに エンペラーりょうが あらわれた
  | 'beatEmperor'
  | 'heardLeague' // エンペラーりょうに かった あと はかせから でんわ（タケモンリーグへ・だい 3 しょう）
  | 'beatRoute8Trainer1'
  | 'beatRoute8Trainer2'
  | 'beatRoute8Trainer3'
  | 'passedGate1' // チャンピオンロードの バッジの もん（1〜8）
  | 'passedGate2'
  | 'passedGate3'
  | 'passedGate4'
  | 'passedGate5'
  | 'passedGate6'
  | 'passedGate7'
  | 'passedGate8'
  | 'beatVroadTrainer1'
  | 'beatVroadTrainer2'
  | 'beatVroadTrainer3'
  | 'baketakeRevealed' // リーグタワーの てんいんさんが ゴーストたけだと わかった
  | 'metBaketake'
  | 'beatElite1' // してんのう たけりつ（リーグタワーに はいると けす：まけたら さいしょから）
  | 'beatElite2' // してんのう たけりく
  | 'beatElite3' // してんのう たけりえ
  | 'beatElite4' // してんのう たけりょ
  | 'beatChampionRun' // こんかいの ちょうせんで チャンピオン Maxたけに かった（リーグタワーで けす）
  | 'beatChampion' // チャンピオンに いちども かった ことが ある（でんどういり）
  | 'hallPending'
  | 'queenAwake' // じょおうの へやで うたを かなでて クイーンひとが めざめた
  | 'metQueen'
  | 'gotTeleport'
  | 'dexCommonReward' // いっぱんの タケモンを ぜんぶ つかまえて はかせから ごほうび
  | 'takemonMaster' // いっぱん・じゅんでんせつ・でんせつを ぜんぶ つかまえた
  // ---- だい 4 しょう（バンブーちほう） ----
  | 'beatChampionRematch' // でんどういり の あと チャンピオンに もう いちど かった（Maxドラゴンが あらわれる）
  | 'heardRie' // はかせの でんわ：じょおう りえの せんせんふこく（みなとが ひらく）
  | 'beatBambooTrainer1'
  | 'beatBambooTrainer2'
  | 'beatBambooTrainer3'
  | 'beatBambooTrainer4'
  | 'beatBambooTrainer5'
  | 'beatBambooTrainer6'
  | 'beatBambooTrainer7'
  | 'beatBambooTrainer8'
  | 'beatBambooTrainer9'
  | 'beatBambooTrainer10'
  | 'beatBambooTrainer11'
  | 'beatBambooTrainer12'
  | 'beatAide1' // りえの ぶか 1（さばくの いせき）
  | 'stoleMon' // ぶか 2 に てもちを ぬすまれた（かざんの ふもと まち）
  | 'beatAide2' // りえの ぶか 2（かざんどうくつ）。ぬすまれた こが もどる
  | 'beatAide3' // りえの ぶか 3（こおりの みずうみ どうくつ）
  | 'metBlizzardragon' // こおりの みずうみ どうくつの ブリザードラゴン
  | 'iceSwitch' // こおりの みずうみ どうくつの スイッチに いわを のせた（とびらが ひらく）
  | 'castleSwitch1' // りえの しろ 1F の スイッチ
  | 'castleSwitch2' // りえの しろ 2F の スイッチ
  | 'beatRie' // じょおう りえに かった（だい 4 しょうの エンディング）
  | 'rieEndingPending'
  | 'metSunaryou' // じゅんでんせつ すなりょう（たおすか つかまえた）
  | 'metEsperAda' // でんせつ エスパーあだ
  | 'metToshibu' // レア としぶー
  | 'metEmperorDragon' // レア エンペラードラゴン
  | 'metMaxDragon' // レア Maxドラゴン
  | 'trueMaster'; // レアも ふくめて ぜんぶ つかまえた（しんの タケモンマスター）

export const PARTY_MAX = 6;

/** 主人公の名前 */
export const PLAYER_NAME = 'たけお';

/** 進行状況・手持ち・持ち物（M9 で端末に保存する） */
/** ジムリーダーに かった しるしと、もらえる バッジ（もらう じゅんばん） */
export const GYM_BADGES: readonly { flag: StoryFlag; badge: string }[] = [
  { flag: 'beatGymLeader1', badge: 'たけのこバッジ' },
  { flag: 'beatGym2Leader', badge: 'すみびバッジ' },
  { flag: 'beatGym3Leader', badge: 'しおさいバッジ' },
  { flag: 'beatIslandLeader', badge: 'うずしおバッジ' },
  { flag: 'beatGym4Leader', badge: 'いかずちバッジ' },
  { flag: 'beatGym6Leader', badge: 'ごつごつバッジ' },
  { flag: 'beatGym7Leader', badge: 'ふぶきバッジ' },
  { flag: 'beatGym8Leader', badge: 'おうじゃバッジ' },
];

export class GameState {
  flags = new Set<StoryFlag>();
  party: TakemonInstance[] = [];
  box: TakemonInstance[] = [];
  bag: Record<string, number> = {};
  money = 3000;
  /** 全滅したときに戻る場所（最後に使った回復センター） */
  respawn: { mapId: MapId; x: number; y: number; facing: Direction } = { mapId: 'center1', x: 5, y: 4, facing: 'up' };
  /** いったことの ある まち（ワープのはねで とべる） */
  visited: MapId[] = [];

  visit(id: MapId): void {
    if (!this.visited.includes(id)) this.visited.push(id);
  }

  has(flag: StoryFlag): boolean {
    return this.flags.has(flag);
  }

  set(flag: StoryFlag): void {
    this.flags.add(flag);
  }

  unset(flag: StoryFlag): void {
    this.flags.delete(flag);
  }

  /** 手持ちに加える。いっぱいならボックスへ送り、送り先を返す */
  /** ボックスに あずけられるか（てもちが 1 たいだけ・げんきな タケモンが いなくなる ときは だめ） */
  canDeposit(i: number): boolean {
    if (!this.party[i] || this.party.length <= 1) return false;
    return this.party.some((t, k) => k !== i && t.hp > 0);
  }

  /** てもちの i ばんめを ボックスに あずける */
  deposit(i: number): boolean {
    if (!this.canDeposit(i)) return false;
    this.box.push(...this.party.splice(i, 1));
    return true;
  }

  /** ボックスの i ばんめを てもちに ひきだす（てもちが いっぱいなら だめ） */
  withdraw(i: number): boolean {
    if (!this.box[i] || this.party.length >= PARTY_MAX) return false;
    this.party.push(...this.box.splice(i, 1));
    return true;
  }

  /** ずかん：みた タケモン・つかまえた タケモン */
  seen = new Set<string>();
  caught = new Set<string>();

  markSeen(id: string): void {
    this.seen.add(id);
  }

  markCaught(id: string): void {
    this.seen.add(id);
    this.caught.add(id);
  }

  /** バトルで であった。じゅんでんせつ・でんせつは つかまえるか シンボルを たおす まで ？？？ のまま */
  meetInBattle(id: string): void {
    const c = SPECIES[id]?.category;
    if (c === 'common' || c === 'rare') this.markSeen(id);
  }

  addTakemon(t: TakemonInstance): 'party' | 'box' {
    this.markCaught(t.species);
    if (this.party.length < PARTY_MAX) {
      this.party.push(t);
      return 'party';
    }
    this.box.push(t);
    return 'box';
  }

  /** でんどういり した かいすう */
  hallCount = 0;

  /** りえの ぶかに ぬすまれた タケモン（とりかえすまで ここ） */
  stolen?: TakemonInstance;

  /** てもちで いちばん レベルが たかい こを ぬすむ（てもちが 1 たい だけなら ぬすまない） */
  stealStrongest(): TakemonInstance | null {
    if (this.party.length < 2 || this.stolen) return null;
    let best = 0;
    this.party.forEach((m, i) => {
      if (m.level > this.party[best].level) best = i;
    });
    const [mon] = this.party.splice(best, 1);
    this.stolen = mon;
    return mon;
  }

  /** ぬすまれた こを かえす（てもちが いっぱいなら ボックスへ） */
  returnStolen(): { mon: TakemonInstance; to: 'party' | 'box' } | null {
    const mon = this.stolen;
    if (!mon) return null;
    this.stolen = undefined;
    fullHeal(mon);
    if (this.party.length < PARTY_MAX) {
      this.party.push(mon);
      return { mon, to: 'party' };
    }
    this.box.push(mon);
    return { mon, to: 'box' };
  }

  /** スプレーの のこり 歩数（0 なら きいて いない） */
  sprayLeft = 0;

  /** スプレーを つかう。まだ きいて いる ときや もって いない ときは false */
  useSpray(itemId: string): boolean {
    const steps = ITEMS[itemId]?.spraySteps;
    if (!steps || (this.bag[itemId] ?? 0) <= 0 || this.sprayLeft > 0) return false;
    this.bag[itemId]--;
    if (this.bag[itemId] <= 0) delete this.bag[itemId];
    this.sprayLeft = steps;
    return true;
  }

  /** 1 歩 あるいた。ちょうど きれたら true */
  stepSpray(): boolean {
    if (this.sprayLeft <= 0) return false;
    this.sprayLeft--;
    return this.sprayLeft === 0;
  }

  addItem(id: string, count = 1): void {
    this.bag[id] = (this.bag[id] ?? 0) + count;
  }

  /**
   * マップで回復アイテムを使う。回復した量を返す（使えなかったら 0）
   */
  useHealItem(itemId: string, mon: TakemonInstance): number {
    const item = ITEMS[itemId];
    if (!item?.heal || (this.bag[itemId] ?? 0) <= 0 || mon.hp <= 0) return 0;
    const max = calcStats(mon.species, mon.level).hp;
    const healed = Math.min(item.heal, max - mon.hp);
    if (healed <= 0) return 0;
    mon.hp += healed;
    this.bag[itemId]--;
    return healed;
  }

  /** ひんしの タケモンを げんきに する。もどった HP（つかえなかったら 0） */
  useReviveItem(itemId: string, mon: TakemonInstance): number {
    const item = ITEMS[itemId];
    if (!item?.revive || (this.bag[itemId] ?? 0) <= 0 || mon.hp > 0) return 0;
    const max = calcStats(mon.species, mon.level).hp;
    mon.hp = Math.max(1, Math.floor(max * item.revive));
    this.bag[itemId]--;
    return mon.hp;
  }

  /** わざの PP を ぜんぶ もどす（へって いなければ つかわない） */
  usePpItem(itemId: string, mon: TakemonInstance): boolean {
    const item = ITEMS[itemId];
    if (!item?.ppRestore || (this.bag[itemId] ?? 0) <= 0) return false;
    if (mon.moves.every((m) => m.pp >= MOVES[m.id].pp)) return false;
    for (const m of mon.moves) m.pp = MOVES[m.id].pp;
    this.bag[itemId]--;
    return true;
  }

  /** お店で買う。お金が足りなければ false */
  buy(itemId: string, count: number): boolean {
    const cost = ITEMS[itemId].price * count;
    if (count <= 0 || cost > this.money) return false;
    this.money -= cost;
    this.addItem(itemId, count);
    return true;
  }

  /** 手持ちの並びを入れかえる（先頭が最初に戦う） */
  moveToFront(index: number): void {
    const [t] = this.party.splice(index, 1);
    if (t) this.party.unshift(t);
  }

  healParty(): void {
    for (const t of this.party) fullHeal(t);
  }

  /** 戦えるタケモンがいるか */
  get canFight(): boolean {
    return this.party.some((t) => t.hp > 0);
  }

  /** 全滅：お金が 4 ぶんの 1 へり、最後の回復センターで全回復 */
  blackout(): number {
    const lost = Math.floor(this.money / 4);
    this.money -= lost;
    this.healParty();
    return lost;
  }

  /** 最初に もらった あいぼう（りくもん／りつもん） */
  starter?: 'rikumon' | 'ritsumon';

  /** あいぼうの 系統（古い セーブデータでは 手持ちから 調べる） */
  get starterLine(): 'rikumon' | 'ritsumon' | undefined {
    if (this.starter) return this.starter;
    const all = [...this.party, ...this.box].map((t) => t.species);
    if (all.some((s) => s === 'rikumon' || s === 'rikutokong')) return 'rikumon';
    if (all.some((s) => s === 'ritsumon' || s === 'ritsukikong')) return 'ritsumon';
    return undefined;
  }

  /** 持っているバッジ */
  badges: string[] = [];

  /** バッジを もらう（もう もって いれば なにも しない） */
  giveBadge(badge: string): void {
    if (!this.badges.includes(badge)) this.badges.push(badge);
  }

  /** ジムリーダーに かって いるのに バッジが ない ときは わたし、もらう じゅんに ならべる */
  syncBadges(): void {
    for (const { flag, badge } of GYM_BADGES) if (this.has(flag)) this.giveBadge(badge);
    const order = GYM_BADGES.map((g) => g.badge);
    this.badges = [...new Set(this.badges)].sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99);
  }

  /** あいぼうを受け取る（Lv5 で、たけボール 5 こ つき） */
  receiveStarter(speciesId: string): TakemonInstance {
    const t = createTakemon(speciesId, 5);
    if (speciesId === 'rikumon' || speciesId === 'ritsumon') this.starter = speciesId;
    this.addTakemon(t);
    this.addItem('takeball', 5);
    this.set('gotStarter');
    return t;
  }
}

export let gameState = new GameState();

export function newGame(): void {
  gameState = new GameState();
}

/** 読み込んだデータで置きかえる */
export function replaceGameState(s: GameState): void {
  gameState = s;
}
