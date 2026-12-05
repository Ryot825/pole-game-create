export type TypeId = 'fire' | 'water' | 'grass' | 'electric' | 'normal' | 'rock' | 'ice';

export const TYPE_NAMES: Record<TypeId, string> = {
  fire: 'ほのお',
  water: 'みず',
  grass: 'くさ',
  electric: 'でんき',
  normal: 'ノーマル',
  rock: 'いわ',
  ice: 'こおり',
};

export const TYPE_COLORS: Record<TypeId, number> = {
  fire: 0xf08a3a,
  water: 0x4a8ae0,
  grass: 0x4ab04a,
  electric: 0xe8c020,
  normal: 0x9a9a8a,
  rock: 0xa88a5a,
  ice: 0x7ad0e0,
};

/** 攻撃タイプ → 防御タイプ の倍率（書いていない組み合わせは 1 倍） */
const CHART: Partial<Record<TypeId, Partial<Record<TypeId, number>>>> = {
  fire: { grass: 2, ice: 2, water: 0.5, fire: 0.5, rock: 0.5 },
  water: { fire: 2, rock: 2, grass: 0.5, water: 0.5 },
  grass: { water: 2, rock: 2, fire: 0.5, grass: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, rock: 0.5 },
  rock: { fire: 2, ice: 2, rock: 0.5 },
  ice: { grass: 2, fire: 0.5, water: 0.5, ice: 0.5 },
};

export function typeEffectiveness(attack: TypeId, defend: TypeId): number {
  return CHART[attack]?.[defend] ?? 1;
}
