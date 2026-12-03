import { describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_LIST, STARTERS } from '../src/data/takemon';
import { MOVES } from '../src/data/moves';
import { typeEffectiveness } from '../src/data/types';
import { calcStats, createTakemon, expForLevel, movesAtLevel } from '../src/state/takemon';
import { GameState, PARTY_MAX } from '../src/state/gameState';

describe('タケモンのデータ', () => {
  it('全部で 16 体、図鑑番号は 1〜16', () => {
    expect(SPECIES_LIST).toHaveLength(16);
    expect(SPECIES_LIST.map((s) => s.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });
  it('りくもん と りつもん がいて、最初の相棒になる', () => {
    expect(SPECIES.rikumon.name).toBe('りくもん');
    expect(SPECIES.ritsumon.name).toBe('りつもん');
    expect([...STARTERS]).toEqual(['rikumon', 'ritsumon']);
  });
  it('覚える技・進化先がすべて存在する', () => {
    for (const s of SPECIES_LIST) {
      expect(s.learnset.some((l) => l.level === 1), `${s.name} は Lv1 の技がある`).toBe(true);
      for (const l of s.learnset) expect(MOVES[l.move], `${s.name} の ${l.move}`).toBeDefined();
      if (s.evolvesTo) expect(SPECIES[s.evolvesTo.species]).toBeDefined();
    }
  });
});

describe('タイプ相性', () => {
  it('ほのお→くさ→みず→ほのお の三すくみ', () => {
    expect(typeEffectiveness('fire', 'grass')).toBe(2);
    expect(typeEffectiveness('grass', 'water')).toBe(2);
    expect(typeEffectiveness('water', 'fire')).toBe(2);
    expect(typeEffectiveness('grass', 'fire')).toBe(0.5);
  });
  it('でんきは みずに強く、ノーマルは等倍', () => {
    expect(typeEffectiveness('electric', 'water')).toBe(2);
    expect(typeEffectiveness('normal', 'fire')).toBe(1);
  });
});

describe('タケモンの個体', () => {
  it('Lv5 の りくもん の能力値と技', () => {
    const t = createTakemon('rikumon', 5);
    expect(t.hp).toBe(calcStats('rikumon', 5).hp);
    expect(t.exp).toBe(expForLevel(5));
    expect(t.moves.map((m) => m.id)).toEqual(['tackle', 'growl', 'leaf-cutter']);
  });
  it('技は最大 4 つ（新しいものを残す）', () => {
    expect(movesAtLevel('rikumon', 30).map((m) => m.id)).toEqual(['leaf-cutter', 'harden', 'bamboo-spear', 'takenoko-attack']);
  });
  it('レベルが上がると能力値も上がる', () => {
    const a = calcStats('ritsumon', 5);
    const b = calcStats('ritsumon', 20);
    expect(b.hp).toBeGreaterThan(a.hp);
    expect(b.spd).toBeGreaterThan(a.spd);
  });
});

describe('GameState', () => {
  it('あいぼうを受け取ると手持ち・ボール・フラグが増える', () => {
    const g = new GameState();
    g.receiveStarter('ritsumon');
    expect(g.party.map((t) => t.species)).toEqual(['ritsumon']);
    expect(g.bag.takeball).toBe(5);
    expect(g.has('gotStarter')).toBe(true);
  });
  it('手持ちが 6 体を超えるとボックスへ', () => {
    const g = new GameState();
    for (let i = 0; i < PARTY_MAX; i++) expect(g.addTakemon(createTakemon('koromon', 3))).toBe('party');
    expect(g.addTakemon(createTakemon('koromon', 3))).toBe('box');
    expect(g.box).toHaveLength(1);
  });
});

describe('タケモンの絵', () => {
  it('16 体すべてに絵がある', async () => {
    const { SPRITES } = await import('../src/gfx/pixelArt');
    for (const s of SPECIES_LIST) expect(SPRITES[`takemon-${s.id}`], s.name).toBeDefined();
  });
});
