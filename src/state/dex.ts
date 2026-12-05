import { DexCategory, SPECIES, SPECIES_LIST, SpeciesDef } from '../data/takemon';
import { ENCOUNTERS } from '../world/encounters';
import { MAPS, MapId } from '../world/maps';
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

/** いっぱん・じゅんでんせつ・でんせつを ぜんぶ つかまえた（レアは いまは てに はいらないので のぞく） */
export function masterComplete(state: GameState): boolean {
  return SPECIES_LIST.filter((s) => s.category !== 'rare').every((s) => state.caught.has(s.id));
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
  const places = new Set<string>();
  for (const [mapId, list] of Object.entries(ENCOUNTERS)) if (list?.some((e) => e.species === id)) places.add(MAPS[mapId as MapId].name);
  for (const m of Object.values(MAPS)) for (const n of m.npcs) if (n.symbol && n.symbol.species === id && !n.symbol.otherStarter) places.add(m.name);
  if (places.size) return [...places];
  if (id === 'rikumon' || id === 'ritsumon') return ['はかせから もらう・しずんだ ふね'];
  if (SPECIES[id].category === 'rare') return ['トレーナーが つれて いる（いまは てに はいらない）'];
  return ['しんかで あらわれる'];
}
