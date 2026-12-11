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
  // ---- エピソード 4：バンブーちほう ----
  southsea: [
    { species: 'namitake', weight: 40, minLevel: 95, maxLevel: 98 },
    { species: 'oumitake', weight: 25, minLevel: 95, maxLevel: 98 },
    { species: 'takitake', weight: 20, minLevel: 96, maxLevel: 98 },
    { species: 'oouzumaru', weight: 15, minLevel: 96, maxLevel: 99 },
  ],
  route9: [
    { species: 'namitake', weight: 30, minLevel: 96, maxLevel: 99 },
    { species: 'oohappane', weight: 20, minLevel: 96, maxLevel: 99 },
    { species: 'yamitake', weight: 20, minLevel: 96, maxLevel: 99 },
    { species: 'goenjishi', weight: 15, minLevel: 97, maxLevel: 99 },
    { species: 'raimeiou', weight: 15, minLevel: 97, maxLevel: 99 },
  ],
  shionari: [
    { species: 'namitake', weight: 35, minLevel: 97, maxLevel: 100 },
    { species: 'oouzumaru', weight: 20, minLevel: 97, maxLevel: 100 },
    { species: 'gansekitake', weight: 20, minLevel: 97, maxLevel: 100 },
    { species: 'doriltake', weight: 15, minLevel: 98, maxLevel: 100 },
    { species: 'tsunamitake', weight: 10, minLevel: 100, maxLevel: 101 },
  ],
  route10: [
    { species: 'sunatake', weight: 35, minLevel: 98, maxLevel: 101 },
    { species: 'gansekitake', weight: 20, minLevel: 98, maxLevel: 101 },
    { species: 'doriltake', weight: 20, minLevel: 98, maxLevel: 101 },
    { species: 'goroiwa', weight: 15, minLevel: 98, maxLevel: 100 },
    { species: 'sakyuutake', weight: 10, minLevel: 102, maxLevel: 103 },
  ],
  ruins1: [
    { species: 'sunatake', weight: 35, minLevel: 99, maxLevel: 102 },
    { species: 'gorumon', weight: 25, minLevel: 99, maxLevel: 102 },
    { species: 'yamitake', weight: 25, minLevel: 99, maxLevel: 102 },
    { species: 'sakyuutake', weight: 15, minLevel: 102, maxLevel: 104 },
  ],
  ruins2: [
    { species: 'sunatake', weight: 25, minLevel: 100, maxLevel: 103 },
    { species: 'gorogorumon', weight: 25, minLevel: 105, maxLevel: 106 },
    { species: 'yamitake', weight: 25, minLevel: 100, maxLevel: 103 },
    { species: 'sakyuutake', weight: 25, minLevel: 102, maxLevel: 104 },
  ],
  route11: [
    { species: 'goenjishi', weight: 30, minLevel: 101, maxLevel: 104 },
    { species: 'raimeiou', weight: 30, minLevel: 101, maxLevel: 104 },
    { species: 'sumigon', weight: 25, minLevel: 101, maxLevel: 104 },
    { species: 'homuran', weight: 15, minLevel: 102, maxLevel: 104 },
  ],
  kazancave: [
    { species: 'goenjishi', weight: 25, minLevel: 103, maxLevel: 106 },
    { species: 'sumidragon', weight: 20, minLevel: 108, maxLevel: 108 },
    { species: 'goukahomuran', weight: 20, minLevel: 107, maxLevel: 108 },
    { species: 'raijinmon', weight: 15, minLevel: 107, maxLevel: 108 },
    { species: 'sumigon', weight: 20, minLevel: 103, maxLevel: 106 },
  ],
  route12: [
    { species: 'namitake', weight: 25, minLevel: 102, maxLevel: 104 },
    { species: 'tsunamitake', weight: 20, minLevel: 103, maxLevel: 105 },
    { species: 'arashigumon', weight: 20, minLevel: 106, maxLevel: 107 },
    { species: 'daibakutake', weight: 20, minLevel: 108, maxLevel: 108 },
    { species: 'oumitake', weight: 15, minLevel: 102, maxLevel: 105 },
  ],
  icelake: [
    { species: 'yukidarutake', weight: 35, minLevel: 103, maxLevel: 106 },
    { species: 'hyougamon', weight: 25, minLevel: 103, maxLevel: 106 },
    { species: 'hyououtake', weight: 15, minLevel: 104, maxLevel: 107 },
    { species: 'hyouzantake', weight: 15, minLevel: 110, maxLevel: 110 },
    { species: 'tsunamitake', weight: 10, minLevel: 103, maxLevel: 106 },
  ],
  route13: [
    { species: 'kyodaitake', weight: 25, minLevel: 106, maxLevel: 109 },
    { species: 'taijuhappane', weight: 20, minLevel: 106, maxLevel: 109 },
    { species: 'yamitake', weight: 20, minLevel: 106, maxLevel: 109 },
    { species: 'gorogorumon', weight: 20, minLevel: 106, maxLevel: 109 },
    { species: 'raijinmon', weight: 15, minLevel: 107, maxLevel: 110 },
  ],
  // ---- だい 2 しょう ----
  route5: [
    { species: 'goroishi', weight: 30, minLevel: 36, maxLevel: 39 },
    { species: 'iwatake', weight: 25, minLevel: 36, maxLevel: 39 },
    { species: 'mogutake', weight: 20, minLevel: 37, maxLevel: 39 },
    { species: 'gorumon', weight: 15, minLevel: 37, maxLevel: 40 },
    { species: 'kurotake', weight: 10, minLevel: 37, maxLevel: 39 },
  ],
  route6: [
    { species: 'yukitake', weight: 35, minLevel: 41, maxLevel: 44 },
    { species: 'koorimon', weight: 25, minLevel: 42, maxLevel: 44 },
    { species: 'amagumon', weight: 20, minLevel: 42, maxLevel: 44 },
    { species: 'kurotake', weight: 15, minLevel: 42, maxLevel: 44 },
    { species: 'tsuraratake', weight: 5, minLevel: 43, maxLevel: 45 },
  ],
  route7: [
    { species: 'koorimon', weight: 20, minLevel: 47, maxLevel: 50 },
    { species: 'oohappane', weight: 20, minLevel: 48, maxLevel: 50 },
    { species: 'kurotake', weight: 20, minLevel: 48, maxLevel: 50 },
    { species: 'tsuraratake', weight: 15, minLevel: 47, maxLevel: 49 },
    { species: 'goroiwa', weight: 15, minLevel: 47, maxLevel: 49 },
    { species: 'takitake', weight: 10, minLevel: 48, maxLevel: 50 },
  ],
  takemountain: [
    { species: 'goroiwa', weight: 30, minLevel: 45, maxLevel: 49 },
    { species: 'iwatake', weight: 30, minLevel: 45, maxLevel: 49 },
    { species: 'kurotake', weight: 20, minLevel: 46, maxLevel: 49 },
    { species: 'mogutake', weight: 20, minLevel: 45, maxLevel: 48 },
  ],
  route8: [
    { species: 'kaenjishi', weight: 20, minLevel: 66, maxLevel: 69 },
    { species: 'uzumaru', weight: 20, minLevel: 66, maxLevel: 69 },
    { species: 'ootake', weight: 20, minLevel: 66, maxLevel: 69 },
    { species: 'raimei', weight: 15, minLevel: 67, maxLevel: 70 },
    { species: 'oohappane', weight: 15, minLevel: 66, maxLevel: 68 },
    { species: 'takitake', weight: 10, minLevel: 66, maxLevel: 68 },
  ],
  vroad1: [
    { species: 'goroiwa', weight: 25, minLevel: 68, maxLevel: 71 },
    { species: 'kaenjishi', weight: 25, minLevel: 68, maxLevel: 71 },
    { species: 'raimei', weight: 25, minLevel: 68, maxLevel: 71 },
    { species: 'mogutake', weight: 25, minLevel: 68, maxLevel: 70 },
  ],
  vroad2: [
    { species: 'uzumaru', weight: 25, minLevel: 69, maxLevel: 72 },
    { species: 'ootake', weight: 25, minLevel: 69, maxLevel: 72 },
    { species: 'tsuraratake', weight: 25, minLevel: 69, maxLevel: 72 },
    { species: 'raimei', weight: 25, minLevel: 69, maxLevel: 72 },
  ],
  grove: [
    { species: 'kurotake', weight: 25, minLevel: 56, maxLevel: 59 },
    { species: 'oohappane', weight: 25, minLevel: 56, maxLevel: 59 },
    { species: 'goroiwa', weight: 25, minLevel: 57, maxLevel: 59 },
    { species: 'tsuraratake', weight: 25, minLevel: 57, maxLevel: 59 },
    // めずらしい：エンペラーりょうの -10 くらい（レベルあげ よう）
    { species: 'ootake', weight: 12, minLevel: 71, maxLevel: 73 },
    { species: 'kurotake', weight: 8, minLevel: 70, maxLevel: 72 },
  ],
  cave2: [
    { species: 'goroishi', weight: 35, minLevel: 38, maxLevel: 41 },
    { species: 'iwatake', weight: 30, minLevel: 38, maxLevel: 41 },
    { species: 'mogutake', weight: 20, minLevel: 39, maxLevel: 41 },
    { species: 'kurotake', weight: 15, minLevel: 39, maxLevel: 41 },
  ],
  route1: [
    { species: 'koromon', weight: 40, minLevel: 2, maxLevel: 4 },
    { species: 'happane', weight: 25, minLevel: 3, maxLevel: 5 },
    { species: 'shizukumo', weight: 20, minLevel: 3, maxLevel: 5 },
    { species: 'hinotake', weight: 10, minLevel: 4, maxLevel: 6 },
    { species: 'piritake', weight: 5, minLevel: 5, maxLevel: 6 },
  ],
  route2: [
    { species: 'sumikko', weight: 20, minLevel: 10, maxLevel: 13 },
    { species: 'kawatake', weight: 20, minLevel: 10, maxLevel: 13 },
    { species: 'koromon', weight: 15, minLevel: 10, maxLevel: 12 },
    { species: 'happane', weight: 15, minLevel: 11, maxLevel: 14 },
    { species: 'hinotake', weight: 15, minLevel: 10, maxLevel: 13 },
    { species: 'piritake', weight: 15, minLevel: 11, maxLevel: 14 },
  ],
  route3: [
    { species: 'happane', weight: 20, minLevel: 16, maxLevel: 19 },
    { species: 'sumikko', weight: 15, minLevel: 16, maxLevel: 19 },
    { species: 'kawatake', weight: 15, minLevel: 16, maxLevel: 19 },
    { species: 'piritake', weight: 15, minLevel: 17, maxLevel: 20 },
    { species: 'hinotake', weight: 15, minLevel: 16, maxLevel: 19 },
    { species: 'mogutake', weight: 10, minLevel: 17, maxLevel: 19 },
    { species: 'inazumon', weight: 10, minLevel: 18, maxLevel: 20 },
  ],
  route4: [
    { species: 'gorumon', weight: 10, minLevel: 23, maxLevel: 25 },
    { species: 'koromon', weight: 15, minLevel: 22, maxLevel: 24 },
    { species: 'oohappane', weight: 10, minLevel: 23, maxLevel: 25 },
    { species: 'amagumon', weight: 10, minLevel: 23, maxLevel: 25 },
    { species: 'sumikko', weight: 15, minLevel: 21, maxLevel: 22 },
    { species: 'kawatake', weight: 15, minLevel: 21, maxLevel: 22 },
    { species: 'piritake', weight: 15, minLevel: 20, maxLevel: 21 },
    { species: 'mogutake', weight: 10, minLevel: 22, maxLevel: 24 },
  ],
  sea: [
    { species: 'amagumon', weight: 20, minLevel: 26, maxLevel: 29 },
    { species: 'takitake', weight: 20, minLevel: 26, maxLevel: 29 },
    { species: 'umitake', weight: 30, minLevel: 25, maxLevel: 28 },
    { species: 'kawatake', weight: 15, minLevel: 21, maxLevel: 22 },
    { species: 'shizukumo', weight: 15, minLevel: 18, maxLevel: 19 },
  ],
  cave: [
    { species: 'mogutake', weight: 40, minLevel: 18, maxLevel: 21 },
    { species: 'koromon', weight: 20, minLevel: 18, maxLevel: 20 },
    { species: 'umitake', weight: 20, minLevel: 19, maxLevel: 21 },
    { species: 'piritake', weight: 10, minLevel: 19, maxLevel: 21 },
    { species: 'kawatake', weight: 10, minLevel: 19, maxLevel: 21 },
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
