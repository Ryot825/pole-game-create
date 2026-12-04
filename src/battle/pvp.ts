import { SPECIES, BaseStats } from '../data/takemon';
import { MOVES, StatId } from '../data/moves';
import { calcStats, MAX_LEVEL, TakemonInstance } from '../state/takemon';
import { calcDamage, stageMultiplier } from './engine';

/**
 * つうしん たいせん の バトル。
 * ふたりの スマホで おなじ たね（seed）と おなじ こうどうを つかって うごかすので、
 * どちらでも まったく おなじ けっかに なる（ロックステップ）。
 * a = へやを つくった ひと、b = へやに はいった ひと。
 */
export type PvpSide = 'a' | 'b';
export type PvpAction = { type: 'move'; index: number } | { type: 'switch'; partyIndex: number };
export type PvpResult = PvpSide | 'draw';

export type PvpEvent =
  | { type: 'text'; text: string }
  | { type: 'attack'; side: PvpSide; moveType: string }
  | { type: 'hp'; side: PvpSide; hp: number; maxHp: number }
  | { type: 'faint'; side: PvpSide }
  | { type: 'sendOut'; side: PvpSide };

export interface PvpFighter {
  mon: TakemonInstance;
  stats: BaseStats;
  stages: Record<StatId, number>;
}

const STAT_NAMES: Record<StatId, string> = { atk: 'こうげき', def: 'ぼうぎょ', spd: 'すばやさ' };
const STRUGGLE = 'tackle';
export const PVP_MAX_PARTY = 6;

export const other = (s: PvpSide): PvpSide => (s === 'a' ? 'b' : 'a');

/** おなじ たねなら おなじ じゅんばんの 乱数を だす */
export function seededRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * あいてから とどいた てもちを たしかめて、たたかえる かたちに する。
 * へんな データは すてる（HP・PP は まんたんに する）。
 */
export function sanitizeParty(raw: unknown): TakemonInstance[] {
  if (!Array.isArray(raw)) return [];
  const out: TakemonInstance[] = [];
  for (const r of raw.slice(0, PVP_MAX_PARTY)) {
    if (!r || typeof r !== 'object') continue;
    const { species, level, moves } = r as { species?: unknown; level?: unknown; moves?: unknown };
    if (typeof species !== 'string' || !SPECIES[species]) continue;
    const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number(level) || 1)));
    const ids = Array.isArray(moves)
      ? [...new Set(moves.map((m) => (typeof m === 'string' ? m : (m as { id?: unknown })?.id)).filter((id): id is string => typeof id === 'string' && !!MOVES[id]))].slice(0, 4)
      : [];
    if (ids.length === 0) ids.push(STRUGGLE);
    out.push({
      species,
      level: lv,
      exp: 0,
      hp: calcStats(species, lv).hp,
      moves: ids.map((id) => ({ id, pp: MOVES[id].pp })),
    });
  }
  return out;
}

/** あいてに おくる てもち（ひつような ものだけ） */
export function partyForWire(party: TakemonInstance[]): { species: string; level: number; moves: string[] }[] {
  return party.slice(0, PVP_MAX_PARTY).map((t) => ({ species: t.species, level: t.level, moves: t.moves.map((m) => m.id) }));
}

export class PvpBattle {
  readonly parties: Record<PvpSide, TakemonInstance[]>;
  active: Record<PvpSide, PvpFighter>;
  activeIndex: Record<PvpSide, number> = { a: 0, b: 0 };
  /** たおれて、つぎを だす ひつようが ある */
  needReplace: Record<PvpSide, boolean> = { a: false, b: false };
  result: PvpResult | null = null;
  private rng: () => number;

  /**
   * @param viewer この スマホの もちぬし（ことばの いいかたが かわるだけで、けっかは おなじ）
   */
  constructor(
    partyA: TakemonInstance[],
    partyB: TakemonInstance[],
    seed: number,
    readonly viewer: PvpSide,
  ) {
    // ほんものの てもちは かえない（コピーして まんたんに する）
    this.parties = { a: sanitizeParty(partyForWire(partyA)), b: sanitizeParty(partyForWire(partyB)) };
    if (this.parties.a.length === 0 || this.parties.b.length === 0) throw new Error('てもちが いません');
    this.rng = seededRng(seed);
    this.active = { a: this.fighter(this.parties.a[0]), b: this.fighter(this.parties.b[0]) };
  }

  name(side: PvpSide): string {
    const n = SPECIES[this.active[side].mon.species].name;
    return side === this.viewer ? n : `あいての ${n}`;
  }

  canSwitchTo(side: PvpSide, i: number): boolean {
    const t = this.parties[side][i];
    return !!t && t.hp > 0 && i !== this.activeIndex[side];
  }

  alive(side: PvpSide): number {
    return this.parties[side].filter((t) => t.hp > 0).length;
  }

  /** ふたりの こうどうが そろったら 1 ターン すすめる */
  turn(actions: Record<PvpSide, PvpAction>): PvpEvent[] {
    if (this.result || this.needReplace.a || this.needReplace.b) return [];
    const ev: PvpEvent[] = [];
    // こうたいが さき（a → b の じゅん）
    for (const side of ['a', 'b'] as PvpSide[]) {
      const act = actions[side];
      if (act.type === 'switch' && this.canSwitchTo(side, act.partyIndex)) {
        ev.push({ type: 'text', text: side === this.viewer ? `${this.name(side)}、もどれ！` : `あいては ${SPECIES[this.active[side].mon.species].name}を\nひっこめた！` });
        this.setActive(side, act.partyIndex);
        ev.push(...this.sendOutEvents(side));
      }
    }
    // つぎに わざ（ゆうせんど → すばやさ → 乱数）
    const movers = (['a', 'b'] as PvpSide[])
      .filter((s) => actions[s].type === 'move')
      .map((s) => ({ side: s, move: this.pickMove(s, (actions[s] as { index: number }).index) }));
    if (movers.length === 2) {
      const [x, y] = movers;
      const px = MOVES[x.move].priority ?? 0;
      const py = MOVES[y.move].priority ?? 0;
      const sx = this.speed(x.side);
      const sy = this.speed(y.side);
      const xFirst = px !== py ? px > py : sx !== sy ? sx > sy : this.rng() < 0.5;
      if (!xFirst) movers.reverse();
    }
    for (const { side, move } of movers) {
      if (this.active[side].mon.hp <= 0 || this.active[other(side)].mon.hp <= 0) continue;
      this.useMove(side, move, ev);
    }
    this.checkFaints(ev);
    return ev;
  }

  /** たおれた あとに つぎの タケモンを だす（ふたりとも えらんでから よぶ） */
  replace(choices: Partial<Record<PvpSide, number>>): PvpEvent[] {
    const ev: PvpEvent[] = [];
    for (const side of ['a', 'b'] as PvpSide[]) {
      if (!this.needReplace[side]) continue;
      let i = choices[side] ?? -1;
      if (!this.canSwitchTo(side, i)) i = this.parties[side].findIndex((t) => t.hp > 0);
      this.needReplace[side] = false;
      this.setActive(side, i);
      ev.push(...this.sendOutEvents(side));
    }
    return ev;
  }

  private sendOutEvents(side: PvpSide): PvpEvent[] {
    const n = SPECIES[this.active[side].mon.species].name;
    return [
      { type: 'sendOut', side },
      { type: 'text', text: side === this.viewer ? `ゆけっ！ ${n}！` : `あいては\n${n}を くりだした！` },
    ];
  }

  private checkFaints(ev: PvpEvent[]): void {
    const out = (['a', 'b'] as PvpSide[]).filter((s) => this.alive(s) === 0);
    if (out.length === 2) {
      this.result = 'draw';
      ev.push({ type: 'text', text: 'ふたりとも たたかえる タケモンが\nいなく なった！ ひきわけだ！' });
      return;
    }
    if (out.length === 1) {
      this.result = other(out[0]);
      return;
    }
    for (const s of ['a', 'b'] as PvpSide[]) if (this.active[s].mon.hp <= 0) this.needReplace[s] = true;
  }

  private useMove(side: PvpSide, moveId: string, ev: PvpEvent[]): void {
    const me = this.active[side];
    const foeSide = other(side);
    const foe = this.active[foeSide];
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
        const targetSide = move.effect.target === 'self' ? side : foeSide;
        const target = this.active[targetSide];
        const before = target.stages[move.effect.stat];
        target.stages[move.effect.stat] = Math.max(-6, Math.min(6, before + move.effect.stages));
        const stat = STAT_NAMES[move.effect.stat];
        const who = this.name(targetSide);
        const up = move.effect.stages > 0;
        ev.push({
          type: 'text',
          text: target.stages[move.effect.stat] === before ? `${who}の ${stat}は\nもう ${up ? 'あがらない' : 'さがらない'}！` : `${who}の ${stat}が\n${up ? 'あがった' : 'さがった'}！`,
        });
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
    }
  }

  private pickMove(side: PvpSide, index: number): string {
    const slot = this.active[side].mon.moves[index];
    if (slot && slot.pp > 0) return slot.id;
    const any = this.active[side].mon.moves.find((m) => m.pp > 0);
    return any ? any.id : STRUGGLE;
  }

  private speed(side: PvpSide): number {
    const f = this.active[side];
    return f.stats.spd * stageMultiplier(f.stages.spd);
  }

  private setActive(side: PvpSide, i: number): void {
    this.activeIndex[side] = i;
    this.active[side] = this.fighter(this.parties[side][i]);
  }

  private fighter(mon: TakemonInstance): PvpFighter {
    return { mon, stats: calcStats(mon.species, mon.level), stages: { atk: 0, def: 0, spd: 0 } };
  }
}
