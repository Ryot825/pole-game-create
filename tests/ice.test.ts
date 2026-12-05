import { describe, expect, it } from 'vitest';
import { Direction } from '../src/input/direction';
import { MAPS, MapId } from '../src/world/maps';
import { isIce, slideMove } from '../src/world/movement';

/** こおりの パズルを ぜんぶ さがす（すべる うごきで いける ばしょ） */
const DIRS: Direction[] = ['up', 'down', 'left', 'right'];
type P = { x: number; y: number };
const none = () => false;
const k = (p: P) => `${p.x},${p.y}`;

function graph(id: MapId, start: P, stopAt: (p: P) => boolean = () => false) {
  const map = MAPS[id];
  const npc = (x: number, y: number) => map.npcs.some((n) => n.x === x && n.y === y);
  const warp = (x: number, y: number) => map.warps.some((w) => w.x === x && w.y === y);
  const seen = new Map<string, P>([[k(start), start]]);
  const edges = new Map<string, string[]>();
  const q = [start];
  while (q.length) {
    const c = q.shift()!;
    const out: string[] = [];
    if (!stopAt(c) && !(warp(c.x, c.y) && k(c) !== k(start))) {
      for (const d of DIRS) {
        const n = slideMove(map, c.x, c.y, d, none, npc, warp);
        if (!n) continue;
        out.push(k(n));
        if (!seen.has(k(n))) {
          seen.set(k(n), n);
          q.push(n);
        }
      }
    }
    edges.set(k(c), out);
  }
  return { seen, edges };
}

/** どこからでも goals の どれかに もどれる */
function noTrap(g: ReturnType<typeof graph>, goals: string[]) {
  const rev = new Map<string, string[]>();
  for (const [a, bs] of g.edges) for (const b of bs) rev.set(b, [...(rev.get(b) ?? []), a]);
  const good = new Set(goals.filter((x) => g.seen.has(x)));
  const q = [...good];
  while (q.length) for (const p of rev.get(q.shift()!) ?? []) if (!good.has(p)) good.add(p), q.push(p);
  return [...g.seen.keys()].filter((x) => !good.has(x));
}

describe('6ばんどうろ：こおりの いけ', () => {
  const start = { x: 1, y: 7 };
  const g = graph('route6', start);
  it('こおりの いけを すべって ゆきみタウンへ いける', () => {
    expect(g.seen.has('39,7')).toBe(true);
  });
  it('こおりを とおらずに むこうへは いけない（いけの ひがしは こおりの でぐちから だけ）', () => {
    const map = MAPS.route6;
    for (let y = 0; y < map.rows.length; y++) if (y !== 7) expect(map.rows[y][25], `y=${y}`).toBe('!');
    expect(isIce(map, 14, 5, none)).toBe(true);
  });
  it('どこで とまっても もどるか すすむか できる（とじこめられない）', () => {
    expect(noTrap(g, ['1,7', '39,7', '0,7'])).toEqual([]);
  });
  it('ゆきみタウンからも こおりの いけを わたって もどれる（どこからでも にしの でぐちへ）', () => {
    const back = graph('route6', { x: 38, y: 7 });
    expect(back.seen.has('0,7')).toBe(true);
    expect(noTrap(back, ['0,7', '39,7'])).toEqual([]);
  });
  it('みじかい てでは とけない（10 て いじょう すべる）', () => {
    // いけの いりぐち(13,5) から でぐち(25,7) までの さいたん
    const map = MAPS.route6;
    let frontier = [{ x: 13, y: 5 }];
    const seen = new Set(['13,5']);
    let steps = 0;
    while (frontier.length && !seen.has('25,7')) {
      steps++;
      const next: P[] = [];
      for (const c of frontier)
        for (const d of DIRS) {
          const n = slideMove(map, c.x, c.y, d, none);
          if (n && n.x >= 13 && n.x <= 25 && !seen.has(k(n))) seen.add(k(n)), next.push(n);
        }
      frontier = next;
    }
    expect(seen.has('25,7')).toBe(true);
    expect(steps).toBeGreaterThanOrEqual(10);
  });
});

describe('ゆきみジム：こおりの へや', () => {
  const g = graph('gym7', { x: 5, y: 13 });
  const leader = MAPS.gym7.npcs.find((n) => n.id === 'gym7-leader')!;
  it('すべって リーダーの まえまで いける', () => {
    expect(g.seen.has(`${leader.x},${leader.y + 1}`)).toBe(true);
  });
  it('とじこめられない（リーダーの へやからも いりぐちへ もどれる）', () => {
    expect(noTrap(g, ['5,13', '5,14'])).toEqual([]);
  });
});

describe('たけのみやこジム：こおりの へや', () => {
  const g = graph('gym8', { x: 6, y: 11 });
  it('すべって リーダーの へやへ いける', () => {
    expect(g.seen.has('6,3')).toBe(true);
  });
  it('とじこめられない（リーダーの へやからも いりぐちへ もどれる）', () => {
    expect(noTrap(g, ['6,11', '6,18'])).toEqual([]);
  });
});

describe('こおりの ほこら（ゆきみタウンの きた）', () => {
  const start = { x: 6, y: 11 };
  const g = graph('iceshrine', start);
  it('すべって おくの たけクイーンの まえへ いける', () => {
    expect(g.seen.has('6,3')).toBe(true);
  });
  it('まっすぐ うえに すべるだけでは とどかない', () => {
    const map = MAPS.iceshrine;
    expect(slideMove(map, 6, 11, 'up', none, () => false, () => false)).not.toEqual({ x: 6, y: 3 });
  });
  it('どこで とまっても いりぐちへ もどれる（たけクイーンの まえからも）', () => {
    expect(noTrap(g, ['6,11', '6,13'])).toEqual([]);
  });
  it('ゆきみタウンには ゆきだるまが 4 つ あって、ぜんぶ しらべられる', () => {
    const t = MAPS.town7;
    const snowmen = t.rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === '+' ? [`${x},${y}`] : [])));
    expect(snowmen).toHaveLength(4);
    expect(new Set((t.inspects ?? []).map((i) => `${i.x},${i.y}`))).toEqual(new Set(snowmen));
  });
});
