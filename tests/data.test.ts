import { describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_LIST, STARTERS } from '../src/data/takemon';
import { CHAPTER_MOVES, MOVES } from '../src/data/moves';
import { typeEffectiveness } from '../src/data/types';
import { calcStats, createTakemon, expForLevel, movesAtLevel } from '../src/state/takemon';
import { GameState, PARTY_MAX } from '../src/state/gameState';
import { addExp, replaceMove } from '../src/state/growth';

describe('タケモンのデータ', () => {
  it('全部で 74 体、図鑑番号は 1〜74', () => {
    expect(SPECIES_LIST).toHaveLength(74);
    expect(SPECIES_LIST.map((s) => s.no)).toEqual(Array.from({ length: 74 }, (_, i) => i + 1));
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
  it('すべての タケモンに 絵がある', async () => {
    const { SPRITES } = await import('../src/gfx/pixelArt');
    for (const s of SPECIES_LIST) expect(SPRITES[`takemon-${s.id}`], s.name).toBeDefined();
  });
});

describe('だい 2 しょう・だい 3 しょうで おぼえる わざ', () => {
  const NEW = new Set(['mega-tackle', 'take-ougi', 'bamboo-whip', 'grove-wrath', 'whirl-water', 'great-wave', 'burning-bamboo', 'blast-flame', 'bolt-kick', 'thunder-drop', 'rock-smash-b', 'mountain-fall', 'frost-punch', 'blizzard-crash']);
  const extra = (id: string) => SPECIES[id].learnset.filter((l) => NEW.has(l.move)).sort((a, b) => a.level - b.level);
  it('どの タケモンも だい 2 しょう（Lv46〜54）と だい 3 しょう（Lv72〜80）で 1 つずつ おぼえる', () => {
    for (const s of SPECIES_LIST) {
      const e = extra(s.id);
      expect(e, s.id).toHaveLength(2);
      expect(e[0].level).toBeGreaterThanOrEqual(46);
      expect(e[0].level).toBeLessThanOrEqual(54);
      expect(e[1].level).toBeGreaterThanOrEqual(72);
      expect(e[1].level).toBeLessThanOrEqual(80);
      for (const l of e) {
        expect(MOVES[l.move], l.move).toBeDefined();
        expect(MOVES[l.move].type).toBe(s.type);
      }
      expect(MOVES[e[0].move]).toMatchObject({ power: 85, accuracy: 100 });
      expect(MOVES[e[1].move]).toMatchObject({ power: 100, accuracy: 90 });
    }
  });
  it('レベルアップで おぼえる。てきも つかう（エンペラードラゴン・Maxドラゴンは 4 タイプの わざの まま）', () => {
    const mon = createTakemon('kaenryou', 40);
    const e = extra('kaenryou');
    expect(movesAtLevel('kaenryou', 90).map((m) => m.id)).toEqual(expect.arrayContaining([e[0].move, e[1].move]));
    for (const id of ['emperordragon', 'maxdragon']) expect(movesAtLevel(id, 90).some((m) => NEW.has(m.id)), id).toBe(false);
    mon.level = e[0].level - 1;
    mon.exp = expForLevel(mon.level);
    const ups = addExp(mon, expForLevel(e[0].level) - mon.exp);
    expect(ups.at(-1)!.newMoves).toContain(e[0].move);
  });
});

describe('だい 2・3 しょうの わざを おぼえる レベルを こえて いた とき', () => {
  const lv2 = (id: string) => SPECIES[id].learnset.find((l) => CHAPTER_MOVES.has(l.move))!;
  const upOnce = (mon: ReturnType<typeof createTakemon>) => addExp(mon, expForLevel(mon.level + 1) - mon.exp);

  it('つぎの レベルアップで おぼえる（1 かいだけ）', () => {
    const e = lv2('ritsupanman');
    const mon = createTakemon('ritsupanman', e.level + 5);
    mon.moves = mon.moves.filter((m) => m.id !== e.move);
    const ups = upOnce(mon);
    expect(ups[0].newMoves).toContain(e.move);
    mon.moves[0] = { id: e.move, pp: 1 };
    expect(upOnce(mon)[0].newMoves).not.toContain(e.move);
  });

  it('いっきに なんレベルも あがっても 1 かいだけ', () => {
    const e = lv2('ritsupanman');
    const mon = createTakemon('ritsupanman', e.level + 1);
    mon.moves = mon.moves.filter((m) => m.id !== e.move);
    const ups = addExp(mon, expForLevel(mon.level + 4) - mon.exp);
    expect(ups.flatMap((u) => u.newMoves).filter((m) => m === e.move)).toHaveLength(1);
  });

  it('あきらめた・わすれた わざは もう きかない', () => {
    const e = lv2('ritsupanman');
    const mon = createTakemon('ritsupanman', e.level + 5);
    mon.moves = mon.moves.filter((m) => m.id !== e.move);
    mon.skippedMoves = [e.move];
    expect(upOnce(mon)[0].newMoves).not.toContain(e.move);
    const m2 = createTakemon('ritsupanman', e.level + 5);
    const i = m2.moves.findIndex((m) => m.id === e.move);
    if (i >= 0) replaceMove(m2, i, 'tackle');
    else (m2.skippedMoves ??= []).push(e.move);
    expect(upOnce(m2)[0].newMoves).not.toContain(e.move);
  });

  it('ふつうの わざ（だい 1 しょう）は おもいださない', () => {
    const mon = createTakemon('ritsupanman', 30);
    mon.moves = [{ id: 'tackle', pp: 35 }];
    expect(upOnce(mon)[0].newMoves.every((m) => CHAPTER_MOVES.has(m) || SPECIES.ritsupanman.learnset.some((l) => l.level === 31 && l.move === m))).toBe(true);
  });
});

describe('v4.4.4 まんたんのくすり と わざの いりょく・めいちゅう', () => {
  it('まんたんのくすりは 100 かいふく', async () => {
    const { ITEMS } = await import('../src/data/items');
    expect(ITEMS['max-potion'].heal).toBe(100);
    expect(ITEMS['max-potion'].description).toContain('100');
  });

  it('わざの ボタンに いりょく と めいちゅうが でる', async () => {
    const { MOVES, moveSub } = await import('../src/data/moves');
    expect(moveSub(MOVES['tackle'], 30, 'ノーマル')).toBe('ノーマル　PP 30/35\nいりょく 40　めいちゅう 100');
    expect(moveSub(MOVES['growl'], 40, 'ノーマル')).toContain('いりょく －');
  });
});
