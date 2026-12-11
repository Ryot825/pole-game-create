import { SPECIES, BaseStats } from '../data/takemon';
import { MOVES } from '../data/moves';

export interface MoveSlot {
  id: string;
  pp: number;
}

/** 手持ちの 1 体ぶんのデータ */
export interface TakemonInstance {
  species: string;
  level: number;
  /** 累計経験値 */
  exp: number;
  hp: number;
  moves: MoveSlot[];
  /** おぼえるのを あきらめた だい 2・3 しょうの わざ（もう いちど きかない） */
  skippedMoves?: string[];
}

export const MAX_LEVEL = 150;

/** レベルから能力値を求める（HP は少し高めに伸びる） */
export function calcStats(speciesId: string, level: number): BaseStats {
  const b = SPECIES[speciesId].base;
  const other = (base: number) => Math.floor((2 * base * level) / 100) + 5;
  return {
    hp: Math.floor((2 * b.hp * level) / 100) + level + 10,
    atk: other(b.atk),
    def: other(b.def),
    spd: other(b.spd),
  };
}

/** そのレベルに必要な累計経験値（レベルの 3 乗の 8 割） */
export function expForLevel(level: number): number {
  return Math.floor(0.8 * level ** 3);
}

/** そのレベルまでに覚える技のうち、新しいもの 4 つ */
export function movesAtLevel(speciesId: string, level: number): MoveSlot[] {
  const learned = SPECIES[speciesId].learnset.filter((l) => l.level <= level).map((l) => l.move);
  return [...new Set(learned)].slice(-4).map((id) => ({ id, pp: MOVES[id].pp }));
}

export function createTakemon(speciesId: string, level: number): TakemonInstance {
  if (!SPECIES[speciesId]) throw new Error(`タケモン "${speciesId}" は存在しません`);
  return {
    species: speciesId,
    level,
    exp: expForLevel(level),
    hp: calcStats(speciesId, level).hp,
    moves: movesAtLevel(speciesId, level),
  };
}

/** HP と PP を全回復する（回復センター・全滅したとき） */
export function fullHeal(t: TakemonInstance): void {
  t.hp = calcStats(t.species, t.level).hp;
  for (const m of t.moves) m.pp = MOVES[m.id].pp;
}
