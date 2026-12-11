import { DexCategory, SPECIES, SPECIES_LIST, SpeciesDef } from '../data/takemon';
import { ENCOUNTERS } from '../world/encounters';
import { MAPS, MapId } from '../world/maps';
import { TRAINERS, trainerTeam } from '../data/trainers';
import type { GameState } from './gameState';

/** その ぶんるいの タケモン（ばんごう じゅん） */
export function dexEntries(category: DexCategory): SpeciesDef[] {
  return SPECIES_LIST.filter((s) => s.category === category);
}

export function dexCount(state: GameState, category: DexCategory): { seen: number; caught: number; total: number } {
  const list = dexEntries(category);
  return {
    seen: list.filter((s) => state.seen.has(s.id)).length,
    caught: list.filter((s) => state.caught.has(s.id)).length,
    total: list.length,
  };
}

/** いっぱんを ぜんぶ つかまえた */
export function commonComplete(state: GameState): boolean {
  return dexEntries('common').every((s) => state.caught.has(s.id));
}

/** いっぱん・じゅんでんせつ・でんせつを ぜんぶ つかまえた（レアは のぞく） */
export function masterComplete(state: GameState): boolean {
  return SPECIES_LIST.filter((s) => s.category !== 'rare').every((s) => state.caught.has(s.id));
}

/** やせいで あえない レア（エンペラードラゴン・Maxドラゴン）。しんの タケモンマスターには いらない */
export const UNOBTAINABLE = ['emperordragon', 'maxdragon'];

/** てに はいる タケモンを ぜんぶ つかまえた（レアの としぶー も ふくむ。しんの タケモンマスター） */
export function trueMasterComplete(state: GameState): boolean {
  return SPECIES_LIST.filter((s) => !UNOBTAINABLE.includes(s.id)).every((s) => state.caught.has(s.id));
}

/** しんかの ながれ（まえ → あと） */
export function evolutionChain(id: string): string[] {
  let first = id;
  for (;;) {
    const prev = SPECIES_LIST.find((s) => s.evolvesTo?.species === first);
    if (!prev) break;
    first = prev.id;
  }
  const chain = [first];
  while (SPECIES[chain[chain.length - 1]].evolvesTo) chain.push(SPECIES[chain[chain.length - 1]].evolvesTo!.species);
  return chain;
}

/** すんでいる ところ */
export function habitat(id: string): string[] {
  // レアは ばしょを かかない（じぶんで さがす）
  if (SPECIES[id].category === 'rare') return ['？？？'];
  const places = new Set<string>();
  for (const [mapId, list] of Object.entries(ENCOUNTERS)) if (list?.some((e) => e.species === id)) places.add(MAPS[mapId as MapId].name);
  for (const m of Object.values(MAPS)) for (const n of m.npcs) if (n.symbol && n.symbol.species === id && !n.symbol.otherStarter) places.add(m.name);
  if (places.size) return [...places];
  if (id === 'rikumon' || id === 'ritsumon') return ['はかせから もらう・しずんだ ふね'];
  return ['しんかで あらわれる'];
}

/**
 * これまでの きろくから ずかんを うめる（ロードの たびに よぶ・ふやす だけ）
 * - かった トレーナーの タケモン →「みた」（じゅんでんせつ・でんせつは meetInBattle の きまりで ？？？ の まま）
 * - たおした シンボル →「みた」
 * - つかまえた タケモンの しんかまえ →「みた」
 */
export function backfillDex(state: GameState): void {
  for (const tr of Object.values(TRAINERS)) {
    if (!state.has(tr.flag)) continue;
    for (const slot of trainerTeam(tr, state.starterLine)) state.meetInBattle(slot.species);
  }
  for (const m of Object.values(MAPS)) for (const n of m.npcs) if (n.symbol && state.has(n.symbol.flag) && !n.symbol.otherStarter) state.markSeen(n.symbol.species);
  for (const id of [...state.caught]) for (const pre of evolutionChain(id)) {
    if (pre === id) break;
    state.markSeen(pre);
  }
}
