import type { MapId } from './maps';

export interface EncounterSlot {
  species: string;
  /** 出やすさ（合計 100） */
  weight: number;
  minLevel: number;
  maxLevel: number;
}

/** 草むらを 1 歩あるくごとに野生のタケモンが出る確率 */
export const ENCOUNTER_RATE = 0.1;

export const ENCOUNTERS: Partial<Record<MapId, EncounterSlot[]>> = {
  route1: [
    { species: 'koromon', weight: 40, minLevel: 2, maxLevel: 4 },
    { species: 'happane', weight: 25, minLevel: 3, maxLevel: 5 },
    { species: 'shizukumo', weight: 20, minLevel: 3, maxLevel: 5 },
    { species: 'hinotake', weight: 10, minLevel: 4, maxLevel: 6 },
    { species: 'piritake', weight: 5, minLevel: 5, maxLevel: 6 },
  ],
  route2: [
    { species: 'sumikko', weight: 20, minLevel: 12, maxLevel: 15 },
    { species: 'kawatake', weight: 20, minLevel: 12, maxLevel: 15 },
    { species: 'koromon', weight: 15, minLevel: 12, maxLevel: 14 },
    { species: 'happane', weight: 15, minLevel: 13, maxLevel: 16 },
    { species: 'hinotake', weight: 15, minLevel: 12, maxLevel: 15 },
    { species: 'piritake', weight: 15, minLevel: 13, maxLevel: 16 },
  ],
  route3: [
    { species: 'happane', weight: 20, minLevel: 18, maxLevel: 21 },
    { species: 'sumikko', weight: 15, minLevel: 18, maxLevel: 21 },
    { species: 'kawatake', weight: 15, minLevel: 18, maxLevel: 21 },
    { species: 'piritake', weight: 15, minLevel: 19, maxLevel: 22 },
    { species: 'hinotake', weight: 15, minLevel: 18, maxLevel: 21 },
    { species: 'mogutake', weight: 10, minLevel: 19, maxLevel: 21 },
    { species: 'inazumon', weight: 10, minLevel: 20, maxLevel: 22 },
  ],
  route4: [
    { species: 'gorumon', weight: 10, minLevel: 25, maxLevel: 27 },
    { species: 'koromon', weight: 15, minLevel: 24, maxLevel: 26 },
    { species: 'oohappane', weight: 10, minLevel: 25, maxLevel: 27 },
    { species: 'amagumon', weight: 10, minLevel: 25, maxLevel: 27 },
    { species: 'sumikko', weight: 15, minLevel: 23, maxLevel: 24 },
    { species: 'kawatake', weight: 15, minLevel: 23, maxLevel: 24 },
    { species: 'piritake', weight: 15, minLevel: 22, maxLevel: 23 },
    { species: 'mogutake', weight: 10, minLevel: 24, maxLevel: 26 },
  ],
  sea: [
    { species: 'amagumon', weight: 20, minLevel: 28, maxLevel: 31 },
    { species: 'takitake', weight: 20, minLevel: 28, maxLevel: 31 },
    { species: 'umitake', weight: 30, minLevel: 27, maxLevel: 30 },
    { species: 'kawatake', weight: 15, minLevel: 23, maxLevel: 24 },
    { species: 'shizukumo', weight: 15, minLevel: 20, maxLevel: 21 },
  ],
  cave: [
    { species: 'mogutake', weight: 40, minLevel: 20, maxLevel: 23 },
    { species: 'koromon', weight: 20, minLevel: 20, maxLevel: 22 },
    { species: 'umitake', weight: 20, minLevel: 21, maxLevel: 23 },
    { species: 'piritake', weight: 10, minLevel: 21, maxLevel: 23 },
    { species: 'kawatake', weight: 10, minLevel: 21, maxLevel: 23 },
  ],
};

/** ジムリーダーに 1 回勝ったあと（つよい タケモンが出る） */
export const ENCOUNTERS_AFTER_GYM1: Partial<Record<MapId, EncounterSlot[]>> = {
  route1: [
    { species: 'koromon', weight: 25, minLevel: 8, maxLevel: 10 },
    { species: 'happane', weight: 25, minLevel: 8, maxLevel: 11 },
    { species: 'shizukumo', weight: 20, minLevel: 8, maxLevel: 11 },
    { species: 'hinotake', weight: 15, minLevel: 9, maxLevel: 12 },
    { species: 'piritake', weight: 15, minLevel: 9, maxLevel: 12 },
  ],
};

/** 1 歩ぶんの出現判定。出なければ null */
export function rollEncounter(mapId: MapId, rng: () => number, strong = false): { species: string; level: number } | null {
  const table = (strong && ENCOUNTERS_AFTER_GYM1[mapId]) || ENCOUNTERS[mapId];
  if (!table || rng() >= ENCOUNTER_RATE) return null;
  const total = table.reduce((s, e) => s + e.weight, 0);
  let r = rng() * total;
  for (const slot of table) {
    r -= slot.weight;
    if (r < 0) {
      const level = slot.minLevel + Math.floor(rng() * (slot.maxLevel - slot.minLevel + 1));
      return { species: slot.species, level };
    }
  }
  return null;
}
