import { SPECIES, BaseStats } from '../data/takemon';
import { CHAPTER_MOVES, MOVES } from '../data/moves';
import { calcStats, expForLevel, MAX_LEVEL, TakemonInstance } from './takemon';

export interface LevelUp {
  level: number;
  before: BaseStats;
  after: BaseStats;
  /** このレベルで覚えようとする技 */
  newMoves: string[];
}

/** 倒した相手からもらえる経験値（トレーナー戦は 1.5 倍）。最初のころは 野生を 2 回 倒すと 1 レベル上がる */
export function expReward(enemy: TakemonInstance, kind: 'wild' | 'trainer'): number {
  const base = Math.floor((SPECIES[enemy.species].baseExp * enemy.level * 1.6) / 5);
  return Math.max(1, kind === 'trainer' ? Math.floor(base * 1.5) : base);
}

/** 野生の タケモンを 倒したときに もらえる お金 */
export function wildMoney(enemy: TakemonInstance): number {
  return enemy.level * 100;
}

/** 経験値を足し、上がったレベルの一覧を返す（HP は最大 HP が増えたぶん回復する） */
export function addExp(mon: TakemonInstance, amount: number): LevelUp[] {
  const ups: LevelUp[] = [];
  if (mon.level >= MAX_LEVEL) return ups;
  mon.exp = Math.min(mon.exp + amount, expForLevel(MAX_LEVEL));
  const offered = new Set<string>();
  while (mon.level < MAX_LEVEL && mon.exp >= expForLevel(mon.level + 1)) {
    const before = calcStats(mon.species, mon.level);
    mon.level++;
    const after = calcStats(mon.species, mon.level);
    mon.hp = Math.min(after.hp, mon.hp + (after.hp - before.hp));
    const newMoves = SPECIES[mon.species].learnset.filter((l) => l.level === mon.level).map((l) => l.move);
    // だい 2・3 しょうの わざを おぼえる レベルを もう こえて いたら、いま おぼえる
    for (const m of missedChapterMoves(mon)) if (!newMoves.includes(m) && !offered.has(m)) newMoves.unshift(m);
    for (const m of newMoves) offered.add(m);
    ups.push({ level: mon.level, before, after, newMoves });
  }
  return ups;
}

/** レベルを こえて いるのに まだ おぼえて いない だい 2・3 しょうの わざ（あきらめた わざは のぞく） */
export function missedChapterMoves(mon: TakemonInstance): string[] {
  return SPECIES[mon.species].learnset
    .filter((l) => CHAPTER_MOVES.has(l.move) && l.level < mon.level)
    .map((l) => l.move)
    .filter((m) => !mon.moves.some((x) => x.id === m) && !(mon.skippedMoves ?? []).includes(m));
}

/** 次のレベルまでの進み具合（0〜1） */
export function expProgress(mon: TakemonInstance): number {
  if (mon.level >= MAX_LEVEL) return 1;
  const from = expForLevel(mon.level);
  const to = expForLevel(mon.level + 1);
  return Math.max(0, Math.min(1, (mon.exp - from) / (to - from)));
}

/** 技を覚える。4 つ覚えているときは 'full'（replaceMove で入れ替える） */
export function tryLearn(mon: TakemonInstance, moveId: string): 'learned' | 'full' | 'known' {
  if (mon.moves.some((m) => m.id === moveId)) return 'known';
  if (mon.moves.length >= 4) return 'full';
  mon.moves.push({ id: moveId, pp: MOVES[moveId].pp });
  return 'learned';
}

export function replaceMove(mon: TakemonInstance, index: number, moveId: string): string {
  const old = mon.moves[index].id;
  mon.moves[index] = { id: moveId, pp: MOVES[moveId].pp };
  // わすれた だい 2・3 しょうの わざは もう いちど きかない
  if (CHAPTER_MOVES.has(old)) (mon.skippedMoves ??= []).push(old);
  return old;
}

/** 進化できるなら進化先の ID */
export function pendingEvolution(mon: TakemonInstance): string | null {
  const evo = SPECIES[mon.species].evolvesTo;
  return evo && mon.level >= evo.level ? evo.species : null;
}

/** 進化させる（減っている HP の量はそのまま） */
export function evolve(mon: TakemonInstance, to: string): void {
  const before = calcStats(mon.species, mon.level).hp;
  mon.species = to;
  const after = calcStats(mon.species, mon.level).hp;
  mon.hp = Math.max(1, Math.min(after, mon.hp + (after - before)));
}
