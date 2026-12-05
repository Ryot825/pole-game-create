import { describe, expect, it } from 'vitest';
import { DIR_VECTORS, Direction } from '../src/input/direction';
import { MAPS, MapId } from '../src/world/maps';
import { passable, pushBoulder } from '../src/world/movement';
import { TILES } from '../src/world/tiles';
import { ENCOUNTERS } from '../src/world/encounters';
import { TRAINERS } from '../src/data/trainers';

/** いわおし パズルを ぜんぶ さがす（じょうたい = じぶんの ばしょ + いわの ばしょ） */
const DIRS: Direction[] = ['up', 'down', 'left', 'right'];
type P = { x: number; y: number };
const none = () => false;

function solve(id: MapId, start: P, goal: (p: P) => boolean, firstMoves: Direction[] = []) {
  const map = MAPS[id];
  const npc = (x: number, y: number) => map.npcs.some((n) => n.x === x && n.y === y);
  const key = (p: P, bs: P[]) => `${p.x},${p.y}|${bs.map((b) => `${b.x},${b.y}`).sort().join(';')}`;
  let p = start;
  let bs = (map.boulders ?? []).map((b) => ({ ...b }));
  const step = (p: P, bs: P[], d: Direction): [P, P[]] | null => {
    const v = DIR_VECTORS[d];
    const n = { x: p.x + v.x, y: p.y + v.y };
    if (!passable(map, n.x, n.y, none) || npc(n.x, n.y)) return null;
    const i = bs.findIndex((b) => b.x === n.x && b.y === n.y);
    if (i >= 0) {
      const to = pushBoulder(map, bs, n.x, n.y, d, none, npc);
      if (!to) return null;
      bs = bs.map((b, k) => (k === i ? to : b));
    }
    return [n, bs];
  };
  for (const d of firstMoves) {
    const r = step(p, bs, d);
    if (!r) throw new Error('うごけない');
    [p, bs] = r;
  }
  const seen = new Set([key(p, bs)]);
  const q: [P, P[]][] = [[p, bs]];
  let found = false;
  while (q.length) {
    const [cp, cb] = q.shift()!;
    if (goal(cp)) {
      found = true;
      break;
    }
    if (map.warps.some((w) => w.x === cp.x && w.y === cp.y) && (cp.x !== start.x || cp.y !== start.y)) continue;
    for (const d of DIRS) {
      const r = step(cp, cb, d);
      if (!r) continue;
      const k = key(...r);
      if (seen.has(k)) continue;
      seen.add(k);
      q.push(r);
    }
  }
  return found;
}

describe('いわおやまの どうくつ：いわおし', () => {
  const start = { x: 1, y: 5 };
  const exit = (p: P) => p.x === 23 && p.y === 8;
  it('よこの ぬけみちから いわを うえに おしあげると とおれる', () => {
    expect(solve('cave2', start, exit)).toBe(true);
  });
  it('まっすぐ おくまで おしこむと つまる（はいりなおしが ひつよう）', () => {
    // ほそい みちを ひがしへ すすんで いわを 9 マス おしこむ
    const moves: Direction[] = ['right', 'right', 'up', 'up', ...Array<Direction>(17).fill('right')];
    expect(solve('cave2', start, exit, moves)).toBe(false);
  });
});

describe('ごつごつジム：いわおし', () => {
  const start = { x: 6, y: 11 };
  const leader = MAPS.gym6.npcs.find((n) => n.id === 'gym6-leader')!;
  const near = (p: P) => Math.abs(p.x - leader.x) + Math.abs(p.y - leader.y) === 1;
  it('よこから おして どかすと リーダーに とどく', () => {
    expect(solve('gym6', start, near)).toBe(true);
  });
  it('まっすぐ おしあげると つまる', () => {
    const moves: Direction[] = ['up', 'up', 'up', 'up', 'up', 'up'];
    expect(solve('gym6', start, near, moves)).toBe(false);
  });
});

describe('たけのみやこジム：いわおし（3 こ）', () => {
  it('いわを うまく どかすと こおりの へやの いりぐちに とどく', () => {
    expect(solve('gym8', { x: 6, y: 17 }, (p) => p.x === 6 && p.y === 11)).toBe(true);
  });
  it('いわは こおりの へやの いりぐち（ゆき）には おしこめない', () => {
    const map = MAPS.gym8;
    expect(pushBoulder(map, [{ x: 6, y: 12 }], 6, 12, 'up', none)).toBeNull();
  });
});

describe('タケマウンテン（7ばんどうろの かくれみちの さき）：いわおし', () => {
  const start = { x: 6, y: 10 };
  const top = (p: P) => p.y === 3;
  it('いわを おして おくの たけジャックの まえへ いける', () => {
    expect(solve('takemountain', start, top)).toBe(true);
  });
  it('いりぐちから いわの へやまで あるいて いける', () => {
    expect(solve('takemountain', { x: 11, y: 16 }, (p) => p.x === 6 && p.y === 10)).toBe(true);
  });
  it('いわを おさないと おくへは いけない', () => {
    const map = MAPS.takemountain;
    const walls = new Set((map.boulders ?? []).map((b) => `${b.x},${b.y}`));
    const seen = new Set(['6,10']);
    const q = [start];
    while (q.length) {
      const c = q.shift()!;
      for (const d of DIRS) {
        const v = DIR_VECTORS[d];
        const n = { x: c.x + v.x, y: c.y + v.y };
        const k = `${n.x},${n.y}`;
        if (seen.has(k) || walls.has(k) || !passable(map, n.x, n.y, none)) continue;
        seen.add(k);
        q.push(n);
      }
    }
    expect(seen.has('6,3')).toBe(false);
  });
  it('でんせつの RTドラゴンは どこの マップでも やせいで でない（どうくつの シンボルだけ）', () => {
    for (const [id, list] of Object.entries(ENCOUNTERS)) expect((list ?? []).map((e) => e.species), id).not.toContain('rtdragon');
  });
  it('エンペラーりょうの じょうけんの 4 たいは シンボルでしか あえない（やせい・トレーナーに いない）', () => {
    const legends = ['takeking', 'takequeen', 'takejack', 'rtdragon'];
    const wild = Object.values(ENCOUNTERS).flatMap((l) => (l ?? []).map((e) => e.species));
    const trainer = Object.values(TRAINERS).flatMap((t) => [t.team, ...Object.values(t.teamVs ?? {})].flat().map((s) => s.species));
    const symbols = Object.values(MAPS).flatMap((m) => m.npcs.flatMap((n) => (n.symbol ? [n.symbol.species] : [])));
    for (const sp of legends) {
      expect(wild, sp).not.toContain(sp);
      expect(trainer, sp).not.toContain(sp);
      expect(symbols.filter((x) => x === sp), sp).toHaveLength(1);
    }
  });
  it('でんせつの RTドラゴンは トレーナーも つかわない', () => {
    for (const t of Object.values(TRAINERS)) {
      const all = [t.team, ...Object.values(t.teamVs ?? {})].flat();
      expect(all.map((s) => s.species), t.id).not.toContain('rtdragon');
    }
  });
  it('いわの へやの でぐちには いわを おしこめない', () => {
    expect(pushBoulder(MAPS.takemountain, [{ x: 6, y: 4 }], 6, 4, 'up', none, () => false)).toBeNull();
    expect(pushBoulder(MAPS.takemountain, [{ x: 6, y: 9 }], 6, 9, 'down', none, () => false)).toBeNull();
  });
  it('7ばんどうろの かくれみち：たけやぶに みえるが とおれる。いりぐちは みちから はなれた すみ', () => {
    const r7 = MAPS.route7;
    const w = r7.warps.find((v) => v.to === 'takemountain')!;
    expect(w).toBeDefined();
    const hidden = r7.rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === '"' ? [`${x},${y}`] : [])));
    expect(hidden.length).toBeGreaterThanOrEqual(12);
    expect(hidden).toContain(`${w.x},${w.y}`);
    // よく みると すこしだけ いろが ちがう たけやぶ
    expect(TILES['"'].texture).toBe('tile-bamboo-hidden');
    expect(TILES['"'].blocking).toBe(false);
  });
});
