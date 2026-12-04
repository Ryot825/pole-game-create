import { describe, expect, it } from 'vitest';
import { PvpBattle, PvpAction, PvpSide, sanitizeParty, partyForWire, seededRng } from '../src/battle/pvp';
import { createTakemon, MAX_LEVEL } from '../src/state/takemon';

const C = createTakemon;
const partyA = () => [C('rikutokong', 30), C('kotarou', 28), C('rtdragon', 25)];
const partyB = () => [C('ritsukikong', 30), C('homuran', 29), C('sumigon', 27)];

/** ふたりの スマホを まねして、おなじ こうどうで すすめる */
function play(seed: number, actSeed: number) {
  const A = new PvpBattle(partyA(), sanitizeParty(JSON.parse(JSON.stringify(partyForWire(partyB())))), seed, 'a');
  const B = new PvpBattle(sanitizeParty(JSON.parse(JSON.stringify(partyForWire(partyA())))), partyB(), seed, 'b');
  const r = seededRng(actSeed);
  const pick = (bt: PvpBattle, s: PvpSide): PvpAction => {
    if (r() < 0.15) {
      const i = bt.parties[s].findIndex((_, j) => bt.canSwitchTo(s, j));
      if (i >= 0) return { type: 'switch', partyIndex: i };
    }
    return { type: 'move', index: Math.floor(r() * bt.active[s].mon.moves.length) };
  };
  let turns = 0;
  while (!A.result && turns++ < 200) {
    const acts = { a: pick(A, 'a'), b: pick(A, 'b') };
    const ea = A.turn(acts);
    const eb = B.turn(acts);
    expect(ea.map((e) => e.type)).toEqual(eb.map((e) => e.type));
    if (A.needReplace.a || A.needReplace.b) {
      const ch = { a: A.parties.a.findIndex((t) => t.hp > 0), b: A.parties.b.findIndex((t) => t.hp > 0) };
      A.replace(ch);
      B.replace(ch);
    }
    expect(B.parties.a.map((t) => t.hp)).toEqual(A.parties.a.map((t) => t.hp));
    expect(B.parties.b.map((t) => t.hp)).toEqual(A.parties.b.map((t) => t.hp));
  }
  return { A, B };
}

describe('つうしん たいせん', () => {
  it('ふたりの スマホで おなじ けっかに なる', () => {
    for (let s = 1; s <= 30; s++) {
      const { A, B } = play(s * 7919, s);
      expect(A.result).not.toBeNull();
      expect(B.result).toBe(A.result);
    }
  });

  it('じぶんの タケモンは そのまま、あいては「あいての」と よぶ', () => {
    const A = new PvpBattle(partyA(), partyB(), 1, 'a');
    const B = new PvpBattle(partyA(), partyB(), 1, 'b');
    expect(A.name('a')).toBe('りくとーこんぐ');
    expect(A.name('b')).toBe('あいての りつきーこんぐ');
    expect(B.name('b')).toBe('りつきーこんぐ');
    expect(B.name('a')).toBe('あいての りくとーこんぐ');
  });

  it('ほんものの てもちの HP は へらない', () => {
    const pa = partyA();
    const b = new PvpBattle(pa, partyB(), 3, 'a');
    for (let i = 0; i < 5 && !b.result; i++) b.turn({ a: { type: 'move', index: 0 }, b: { type: 'move', index: 0 } });
    expect(pa.every((t) => t.hp === C(t.species, t.level).hp)).toBe(true);
  });

  it('へんな てもちデータは すてる', () => {
    const p = sanitizeParty([{ species: 'nazo', level: 5 }, { species: 'rikumon', level: 999, moves: ['zzz', 'tackle', 'tackle'] }, 'x', null]);
    expect(p).toHaveLength(1);
    expect(p[0].level).toBe(MAX_LEVEL);
    expect(p[0].moves.map((m) => m.id)).toEqual(['tackle']);
    expect(sanitizeParty('x')).toEqual([]);
    expect(sanitizeParty(Array.from({ length: 10 }, () => ({ species: 'rikumon', level: 5, moves: ['tackle'] })))).toHaveLength(6);
  });

  it('こうたいは わざより さきに おこる', () => {
    const b = new PvpBattle(partyA(), partyB(), 5, 'a');
    const ev = b.turn({ a: { type: 'switch', partyIndex: 1 }, b: { type: 'move', index: 0 } });
    expect(ev.findIndex((e) => e.type === 'sendOut')).toBeLessThan(ev.findIndex((e) => e.type === 'attack' || (e.type === 'text' && e.text.includes('はずれた'))));
    expect(b.activeIndex.a).toBe(1);
  });
});
