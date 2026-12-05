import { SPECIES, BaseStats } from '../data/takemon';
import { MOVES, MoveDef, StatId } from '../data/moves';
import { ITEMS } from '../data/items';
import { typeEffectiveness } from '../data/types';
import { calcStats, TakemonInstance } from '../state/takemon';

export type Side = 'player' | 'enemy';
export type BattleResult = 'win' | 'lose' | 'run' | 'caught';

/** 画面で順番に再生する出来事 */
export type BattleEvent =
  | { type: 'text'; text: string }
  | { type: 'attack'; side: Side; moveType: string }
  | { type: 'hp'; side: Side; hp: number; maxHp: number }
  | { type: 'faint'; side: Side }
  | { type: 'ball'; shakes: number; caught: boolean }
  | { type: 'sendOut'; partyIndex: number }
  | { type: 'enemyOut' };

export type PlayerAction =
  | { type: 'move'; index: number }
  | { type: 'switch'; partyIndex: number }
  | { type: 'item'; itemId: string }
  | { type: 'run' };

export interface Fighter {
  mon: TakemonInstance;
  stats: BaseStats;
  stages: Record<StatId, number>;
}

const STAT_NAMES: Record<StatId, string> = { atk: 'こうげき', def: 'ぼうぎょ', spd: 'すばやさ' };
const STRUGGLE = 'tackle';

export function stageMultiplier(stage: number): number {
  return stage >= 0 ? (2 + stage) / 2 : 2 / (2 - stage);
}

/** ダメージ計算（乱数は 0〜1 を返す関数） */
export function calcDamage(
  attacker: { level: number; atk: number; type: string },
  defender: { def: number; type: string },
  move: MoveDef,
  rng: () => number,
): { damage: number; effectiveness: number; critical: boolean } {
  const effectiveness = typeEffectiveness(move.type, defender.type as MoveDef['type']);
  const critical = rng() < 1 / 16;
  const base = Math.floor((((2 * attacker.level) / 5 + 2) * move.power * attacker.atk) / defender.def / 50) + 2;
  const stab = move.type === attacker.type ? 1.5 : 1;
  const random = 0.85 + rng() * 0.15;
  const damage = Math.max(1, Math.floor(base * stab * effectiveness * (critical ? 1.5 : 1) * random));
  return { damage, effectiveness, critical };
}

/** 捕まえられる確率（HP が減っているほど高い） */
export function captureChance(catchRate: number, hp: number, maxHp: number, ballRate = 1): number {
  return Math.min(1, (catchRate / 255) * (1 - (2 / 3) * (hp / maxHp)) * ballRate);
}

export interface BattleOptions {
  kind: 'wild' | 'trainer';
  playerName: string;
  bag: Record<string, number>;
  rng?: () => number;
}

/**
 * 1 対 1 のターン制バトル。手持ちの HP・PP はこのクラスが直接書き換える。
 * turn() などは、その結果起きたことを BattleEvent の配列で返す。
 */
export class Battle {
  enemy!: Fighter;
  /** 相手の何体目が戦っているか */
  enemyIndex = 0;
  /** 相手のタケモンが倒れた（経験値を渡したら false に戻す） */
  enemyFainted = false;
  player!: Fighter;
  playerIndex = 0;
  result: BattleResult | null = null;
  /** 自分のタケモンが倒れて、次を出す必要がある */
  needSwitch = false;
  /** 捕まえたタケモン */
  caught: TakemonInstance | null = null;
  private runAttempts = 0;
  /** いまの あいてと たたかった じぶんの タケモン（パーティの ばんごう） */
  private fought = new Set<number>();
  private rng: () => number;

  constructor(
    readonly party: TakemonInstance[],
    readonly enemies: TakemonInstance[],
    private opts: BattleOptions,
  ) {
    if (enemies.length === 0) throw new Error('相手のタケモンがいません');
    this.rng = opts.rng ?? Math.random;
    this.enemy = this.fighter(enemies[0]);
    const first = party.findIndex((t) => t.hp > 0);
    if (first < 0) throw new Error('戦えるタケモンがいません');
    this.setPlayer(first);
  }

  get kind(): 'wild' | 'trainer' {
    return this.opts.kind;
  }

  name(side: Side): string {
    const n = SPECIES[(side === 'player' ? this.player : this.enemy).mon.species].name;
    if (side === 'enemy') return this.opts.kind === 'wild' ? `やせいの ${n}` : `あいての ${n}`;
    return n;
  }

  maxHp(side: Side): number {
    return (side === 'player' ? this.player : this.enemy).stats.hp;
  }

  /** プレイヤーが行動を選んだときの 1 ターン */
  turn(action: PlayerAction): BattleEvent[] {
    if (this.result || this.needSwitch) return [];
    const ev: BattleEvent[] = [];

    if (action.type === 'move') {
      const playerMove = this.pickPlayerMove(action.index);
      const enemyMove = this.pickEnemyMove();
      const playerFirst = this.goesFirst(playerMove, enemyMove);
      const order: [Side, string][] = playerFirst
        ? [['player', playerMove], ['enemy', enemyMove]]
        : [['enemy', enemyMove], ['player', playerMove]];
      for (const [side, move] of order) {
        if (this.result || this.needSwitch) break;
        this.useMove(side, move, ev);
      }
      return ev;
    }

    // 技以外の行動は先に行い、そのあと相手が攻撃する
    const consumed = this.doAction(action, ev);
    if (consumed && !this.result) this.useMove('enemy', this.pickEnemyMove(), ev);
    return ev;
  }

  /** 倒れたあとに次のタケモンを出す（相手は攻撃してこない） */
  sendOutAfterFaint(partyIndex: number): BattleEvent[] {
    if (!this.needSwitch || this.party[partyIndex]?.hp <= 0) return [];
    this.needSwitch = false;
    this.setPlayer(partyIndex);
    return [
      { type: 'sendOut', partyIndex },
      { type: 'text', text: `ゆけっ！ ${this.name('player')}！` },
    ];
  }

  /** トレーナー戦で、次に出てくる相手のタケモンがいるか */
  get enemyHasNext(): boolean {
    return this.enemies.slice(this.enemyIndex + 1).some((t) => t.hp > 0);
  }

  /** 相手が次のタケモンを出す */
  sendNextEnemy(trainerName: string): BattleEvent[] {
    const next = this.enemies.findIndex((t, i) => i > this.enemyIndex && t.hp > 0);
    if (next < 0) return [];
    this.enemyIndex = next;
    this.enemy = this.fighter(this.enemies[next]);
    this.fought = new Set([this.playerIndex]);
    return [
      { type: 'text', text: `${trainerName}は\n${SPECIES[this.enemy.mon.species].name}を くりだして きた！` },
      { type: 'enemyOut' },
    ];
  }

  /**
   * いまの あいてを たおした ときに けいけんちを もらう タケモン。
   * この あいてと いちどでも たたかって、まだ たおれて いない みんな（いま でて いる タケモンが さいしょ）。
   */
  get expTakers(): number[] {
    return [this.playerIndex, ...[...this.fought].filter((i) => i !== this.playerIndex)].filter((i) => this.party[i]?.hp > 0);
  }

  canSwitchTo(partyIndex: number): boolean {
    const t = this.party[partyIndex];
    return !!t && t.hp > 0 && partyIndex !== this.playerIndex;
  }

  /** @returns ターンを使ったか */
  private doAction(action: Exclude<PlayerAction, { type: 'move' }>, ev: BattleEvent[]): boolean {
    const pn = this.opts.playerName;
    switch (action.type) {
      case 'switch': {
        if (!this.canSwitchTo(action.partyIndex)) return false;
        ev.push({ type: 'text', text: `${this.name('player')}、もどれ！` });
        this.setPlayer(action.partyIndex);
        ev.push({ type: 'sendOut', partyIndex: action.partyIndex });
        ev.push({ type: 'text', text: `ゆけっ！ ${this.name('player')}！` });
        return true;
      }
      case 'run': {
        if (this.opts.kind === 'trainer') {
          ev.push({ type: 'text', text: 'ダメだ！ トレーナーとの\nしょうぶから にげられない！' });
          return false;
        }
        this.runAttempts++;
        const p = this.speed('player');
        const e = this.speed('enemy');
        const chance = p >= e ? 1 : (p * 128) / e / 256 + 0.12 * this.runAttempts;
        if (this.rng() < chance) {
          ev.push({ type: 'text', text: 'うまく にげきれた！' });
          this.result = 'run';
          return true;
        }
        ev.push({ type: 'text', text: 'にげられない！' });
        return true;
      }
      case 'item': {
        const item = ITEMS[action.itemId];
        if (!item || (this.opts.bag[item.id] ?? 0) <= 0) return false;
        if (item.ballRate) return this.throwBall(item.id, item.ballRate, ev);
        if (item.heal) {
          const mon = this.player.mon;
          if (mon.hp >= this.player.stats.hp) {
            ev.push({ type: 'text', text: 'いまは つかっても\nこうかが ない。' });
            return false;
          }
          this.useItem(item.id);
          const before = mon.hp;
          mon.hp = Math.min(this.player.stats.hp, mon.hp + item.heal);
          ev.push({ type: 'text', text: `${pn}は ${item.name}を つかった！` });
          ev.push({ type: 'hp', side: 'player', hp: mon.hp, maxHp: this.player.stats.hp });
          ev.push({ type: 'text', text: `${this.name('player')}の HPが\n${mon.hp - before} かいふくした！` });
          return true;
        }
        return false;
      }
    }
  }

  private throwBall(itemId: string, ballRate: number, ev: BattleEvent[]): boolean {
    if (this.opts.kind === 'trainer') {
      ev.push({ type: 'text', text: 'ひとの タケモンを\nとったら どろぼう！' });
      return false;
    }
    this.useItem(itemId);
    const { mon, stats } = this.enemy;
    ev.push({ type: 'text', text: `${this.opts.playerName}は ${ITEMS[itemId].name}を なげた！` });
    const caught = this.rng() < captureChance(SPECIES[mon.species].catchRate, mon.hp, stats.hp, ballRate);
    const shakes = caught ? 3 : Math.floor(this.rng() * 3);
    ev.push({ type: 'ball', shakes, caught });
    if (caught) {
      ev.push({ type: 'text', text: `やったー！\n${SPECIES[mon.species].name}を つかまえたぞ！` });
      this.caught = mon;
      this.result = 'caught';
    } else {
      const msgs = ['ああ！ タケモンが\nボールから でてしまった！', 'ああ！ おしい！\nもう すこしで つかまえられたのに！', 'ざんねん！\nもう ちょっと だった！'];
      ev.push({ type: 'text', text: msgs[shakes] });
    }
    return true;
  }

  private useItem(itemId: string): void {
    this.opts.bag[itemId] = (this.opts.bag[itemId] ?? 0) - 1;
    if (this.opts.bag[itemId] <= 0) delete this.opts.bag[itemId];
  }

  private useMove(side: Side, moveId: string, ev: BattleEvent[]): void {
    const me = side === 'player' ? this.player : this.enemy;
    const foe = side === 'player' ? this.enemy : this.player;
    const foeSide: Side = side === 'player' ? 'enemy' : 'player';
    const move = MOVES[moveId];
    const slot = me.mon.moves.find((m) => m.id === moveId);
    if (slot && slot.pp > 0) slot.pp--;

    ev.push({ type: 'text', text: `${this.name(side)}の\n${move.name}！` });
    if (this.rng() * 100 >= move.accuracy) {
      ev.push({ type: 'text', text: `しかし ${this.name(side)}の\nこうげきは はずれた！` });
      return;
    }
    ev.push({ type: 'attack', side, moveType: move.type });

    if (move.power === 0) {
      if (move.effect) {
        const target = move.effect.target === 'self' ? me : foe;
        const targetSide = move.effect.target === 'self' ? side : foeSide;
        const before = target.stages[move.effect.stat];
        target.stages[move.effect.stat] = Math.max(-6, Math.min(6, before + move.effect.stages));
        const stat = STAT_NAMES[move.effect.stat];
        const who = this.name(targetSide);
        if (target.stages[move.effect.stat] === before) {
          ev.push({ type: 'text', text: `${who}の ${stat}は\nもう ${move.effect.stages > 0 ? 'あがらない' : 'さがらない'}！` });
        } else {
          ev.push({ type: 'text', text: `${who}の ${stat}が\n${move.effect.stages > 0 ? 'あがった' : 'さがった'}！` });
        }
      }
      return;
    }

    const { damage, effectiveness, critical } = calcDamage(
      { level: me.mon.level, atk: me.stats.atk * stageMultiplier(me.stages.atk), type: SPECIES[me.mon.species].type },
      { def: foe.stats.def * stageMultiplier(foe.stages.def), type: SPECIES[foe.mon.species].type },
      move,
      this.rng,
    );
    foe.mon.hp = Math.max(0, foe.mon.hp - damage);
    ev.push({ type: 'hp', side: foeSide, hp: foe.mon.hp, maxHp: foe.stats.hp });
    if (critical) ev.push({ type: 'text', text: 'きゅうしょに あたった！' });
    if (effectiveness > 1) ev.push({ type: 'text', text: 'こうかは ばつぐんだ！' });
    if (effectiveness < 1) ev.push({ type: 'text', text: 'こうかは いまひとつの\nようだ……' });

    if (foe.mon.hp <= 0) {
      ev.push({ type: 'faint', side: foeSide });
      ev.push({ type: 'text', text: `${this.name(foeSide)}は たおれた！` });
      if (foeSide === 'enemy') {
        this.enemyFainted = true;
        if (!this.enemyHasNext) this.result = 'win';
      } else if (this.party.some((t) => t.hp > 0)) {
        this.needSwitch = true;
      } else {
        this.result = 'lose';
        ev.push({ type: 'text', text: `${this.opts.playerName}の てもちの タケモンは\nみんな たおれて しまった……` });
        ev.push({ type: 'text', text: `${this.opts.playerName}は\nめのまえが まっくらに なった！` });
      }
    }
  }

  private pickPlayerMove(index: number): string {
    const slot = this.player.mon.moves[index];
    return slot && slot.pp > 0 ? slot.id : STRUGGLE;
  }

  private pickEnemyMove(): string {
    const usable = this.enemy.mon.moves.filter((m) => m.pp > 0);
    if (usable.length === 0) return STRUGGLE;
    // トレーナーは 7 割の確率で、いちばん効きそうな技を選ぶ
    if (this.opts.kind === 'trainer' && this.rng() < 0.7) {
      const foeType = SPECIES[this.player.mon.species].type;
      const myType = SPECIES[this.enemy.mon.species].type;
      const score = (id: string) => {
        const m = MOVES[id];
        return m.power * typeEffectiveness(m.type, foeType) * (m.type === myType ? 1.5 : 1);
      };
      return usable.reduce((best, m) => (score(m.id) > score(best.id) ? m : best)).id;
    }
    return usable[Math.floor(this.rng() * usable.length)].id;
  }

  private goesFirst(playerMove: string, enemyMove: string): boolean {
    const pp = MOVES[playerMove].priority ?? 0;
    const ep = MOVES[enemyMove].priority ?? 0;
    if (pp !== ep) return pp > ep;
    const ps = this.speed('player');
    const es = this.speed('enemy');
    if (ps !== es) return ps > es;
    return this.rng() < 0.5;
  }

  private speed(side: Side): number {
    const f = side === 'player' ? this.player : this.enemy;
    return f.stats.spd * stageMultiplier(f.stages.spd);
  }

  private setPlayer(index: number): void {
    this.playerIndex = index;
    this.player = this.fighter(this.party[index]);
    this.fought.add(index);
  }

  private fighter(mon: TakemonInstance): Fighter {
    return { mon, stats: calcStats(mon.species, mon.level), stages: { atk: 0, def: 0, spd: 0 } };
  }
}
