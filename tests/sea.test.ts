import { describe, expect, it } from 'vitest';
import { DIR_VECTORS, Direction } from '../src/input/direction';
import { MAPS, MapId, symbolSpecies } from '../src/world/maps';
import { driftPath, effectiveChar, passable, tileTexture } from '../src/world/movement';
import { NPC_SCRIPTS } from '../src/world/events';

/**
 * うずしおの うみの しかけを、ふねで うごける ばしょを ぜんぶ さがして たしかめる。
 * じょうたい = マップ・ばしょ・しお（low = しおが ひいて いる）
 */
type State = { map: MapId; x: number; y: number; low: boolean };
const LOCAL: MapId[] = ['sea', 'wreck', 'wreck2', 'islet'];
const DIRS: Direction[] = ['up', 'down', 'left', 'right'];
const LEVER = { x: 33, y: 21 };
const key = (s: State) => `${s.map},${s.x},${s.y},${s.low}`;

function hasOf(low: boolean) {
  return (f: string) => f === 'lowTide' && low;
}

function npcAt(map: MapId, x: number, y: number): boolean {
  return MAPS[map].npcs.some((n) => n.x === x && n.y === y);
}

/** 1 マス うごいた あとの ばしょ（ワープ・ながれ こみ）。うごけなければ null、ほかの マップなら exit */
function step(s: State, dir: Direction): State | { exit: MapId } | null {
  const map = MAPS[s.map];
  const has = hasOf(s.low);
  const v = DIR_VECTORS[dir];
  let x = s.x + v.x;
  let y = s.y + v.y;
  if (!passable(map, x, y, has) || npcAt(s.map, x, y)) return null;
  const gate = map.warps.find((w) => w.x === x && w.y === y && w.requires);
  if (gate && !has(gate.requires!)) return null;
  const live = (w: (typeof map.warps)[number]) => !w.when || has(w.when);
  const warpAt = (wx: number, wy: number) => map.warps.some((w) => w.x === wx && w.y === wy && live(w));
  if (!warpAt(x, y)) {
    const path = driftPath(map, x, y, has, (bx, by) => npcAt(s.map, bx, by), warpAt);
    if (path.length) ({ x, y } = path[path.length - 1]);
  }
  const warp = map.warps.find((w) => w.x === x && w.y === y && live(w));
  if (warp) {
    if (!LOCAL.includes(warp.to)) return { exit: warp.to };
    return { map: warp.to, x: warp.tx, y: warp.ty, low: s.low };
  }
  return { ...s, x, y };
}

function explore(start: State, allowLever = true) {
  const seen = new Map<string, State>();
  const exits = new Set<string>();
  const edges = new Map<string, string[]>();
  const queue = [start];
  seen.set(key(start), start);
  while (queue.length) {
    const s = queue.shift()!;
    const next: State[] = [];
    for (const d of DIRS) {
      const r = step(s, d);
      if (!r) continue;
      if ('exit' in r) exits.add(`${r.exit}@${s.low}`);
      else next.push(r);
    }
    if (allowLever && s.map === 'sea' && s.x === LEVER.x && s.y === LEVER.y) next.push({ ...s, low: !s.low });
    edges.set(key(s), next.map(key));
    for (const n of next) {
      if (seen.has(key(n))) continue;
      seen.set(key(n), n);
      queue.push(n);
    }
  }
  return { seen, exits, edges };
}

const ENTRY: State = { map: 'sea', x: 6, y: 1, low: false };
const ISLAND_ARRIVAL: State = { map: 'sea', x: 21, y: 32, low: false };
const at = (r: ReturnType<typeof explore>, map: MapId, x: number, y: number, low?: boolean) =>
  [...r.seen.values()].some((s) => s.map === map && s.x === x && s.y === y && (low === undefined || s.low === low));

describe('うずしおの うみ：うみの ながれ', () => {
  it('ながれに のると いきどまりまで ながされる', () => {
    const sea = MAPS.sea;
    const none = () => false;
    // S の いけ から みぎの ながれ → P2 の いけ
    expect(driftPath(sea, 27, 6, none).at(-1)).toMatchObject({ x: 32, y: 6 });
    // S の いけ から したの ながれ → P4（はずれ）
    expect(driftPath(sea, 25, 8, none).at(-1)).toMatchObject({ x: 25, y: 12 });
    // P3 から したの ながれ → とうだいの いけ
    expect(driftPath(sea, 33, 15, none).at(-1)).toMatchObject({ x: 33, y: 19 });
    // とうだいの いけ から ひだりの ながれ → もとの うみ
    expect(driftPath(sea, 30, 20, none).at(-1)).toMatchObject({ x: 22, y: 20 });
  });

  it('ながれに さからっては すすめない（もどると また おしもどされる）', () => {
    // P2 から ひだりへ でようと しても、みぎの ながれで P2 に もどる
    const r = step({ map: 'sea', x: 32, y: 6, low: false }, 'left');
    expect(r).toMatchObject({ x: 32, y: 6 });
    // もとの うみから とうだいの ながれに はいっても もどされる
    expect(step({ map: 'sea', x: 22, y: 20, low: false }, 'right')).toMatchObject({ x: 22, y: 20 });
  });

  it('とうだいは ながれを ただしく えらばないと たどりつけない', () => {
    const r = explore(ENTRY, false);
    expect(at(r, 'sea', LEVER.x, LEVER.y)).toBe(true);
    // とうだいの いけは もとの うみから ちょくせつ いけない（ながれを つかう ひつようが ある）
    const s = MAPS.sea;
    for (const [x, y] of [[31, 19], [34, 21]]) expect(effectiveChar(s, x, y, () => false)).toBe('q');
  });
});

describe('うずしおの うみ：しおの みちひき と しずんだ ふね', () => {
  const all = explore(ENTRY);

  it('しおが みちて いると ふねに はいれない', () => {
    const r = explore(ENTRY, false);
    expect([...r.seen.values()].some((s) => s.map === 'wreck')).toBe(false);
  });

  it('とうだいの レバーで しおを ひかせると ふねに はいれる', () => {
    expect(at(all, 'wreck', 7, 11, true)).toBe(true);
  });

  it('ふねの なかの たからばこ・にっき・トレーナーに ぜんぶ とどく', () => {
    const wreck = MAPS.wreck;
    const touch = (tx: number, ty: number) => DIRS.some((d) => at(all, 'wreck', tx - DIR_VECTORS[d].x, ty - DIR_VECTORS[d].y));
    for (const ins of wreck.inspects!) {
      expect(touch(ins.x, ins.y), ins.script).toBe(true);
      expect(NPC_SCRIPTS[ins.script], ins.script).toBeDefined();
    }
    for (const n of wreck.npcs) expect(touch(n.x, n.y), n.id).toBe(true);
  });

  it('しおが ひくと ふねが あらわれて かべに なる', () => {
    const s = MAPS.sea;
    expect(passable(s, 4, 27, () => false)).toBe(true);
    expect(passable(s, 4, 27, (f) => f === 'lowTide')).toBe(false);
    expect(effectiveChar(s, 5, 26, (f) => f === 'lowTide')).toBe('j');
  });
});

describe('うずしおの うみ：うずしおワープ と うみの ぬし', () => {
  const all = explore(ENTRY);

  it('ひみつの しまへの うずは しおが ひいた ときだけ あらわれて、のれる', () => {
    expect(at(all, 'islet', 7, 11, true)).toBe(true);
    expect([...all.seen.values()].some((s) => s.map === 'islet' && !s.low)).toBe(false);
    // しおを ひかせないと しまには いけない
    const r = explore(ENTRY, false);
    expect([...r.seen.values()].some((s) => s.map === 'islet')).toBe(false);
    const islet = MAPS.sea.warps.filter((w) => w.to === 'islet');
    expect(islet).toHaveLength(1);
    expect(islet[0]).toMatchObject({ x: 16, y: 29, spin: true, when: 'lowTide' });
  });

  it('しおが みちて いると うずは みえず ただの うみ、ひくと うずの えに かわる', () => {
    const s = MAPS.sea;
    expect(tileTexture(s, 16, 29, () => false)).toBe('tile-water');
    expect(tileTexture(s, 16, 29, (f) => f === 'lowTide')).toBe('tile-whirlpool');
    // まわりは どちらでも とおれる
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      expect(passable(s, 16 + dx, 29 + dy, () => false)).toBe(true);
      expect(passable(s, 16 + dx, 29 + dy, (f) => f === 'lowTide')).toBe(true);
    }
  });

  it('ほかの うずは うみの べつの ばしょに もどされる', () => {
    const others = MAPS.sea.warps.filter((w) => w.spin && w.to !== 'islet');
    expect(others.length).toBeGreaterThanOrEqual(3);
    for (const w of others) expect(w.to).toBe('sea');
  });

  it('かざんじまの いわやには うみの ぬし かえんりょうが いて、はなしかけられる', () => {
    const n = MAPS.islet.npcs.find((x) => x.symbol?.species === 'kaenryou')!;
    expect(n).toBeDefined();
    expect(DIRS.some((d) => at(all, 'islet', n.x - DIR_VECTORS[d].x, n.y - DIR_VECTORS[d].y))).toBe(true);
  });
});

describe('うずしおの うみ：まいご に ならない', () => {
  const all = explore(ENTRY);

  it('しおが どちらでも しまと しおさいタウンに いける', () => {
    expect(all.exits).toContain('island@false');
    expect(all.exits).toContain('island@true');
    expect(all.exits).toContain('town4@false');
    expect(all.exits).toContain('town4@true');
  });

  it('しまから きても おなじ ように ぜんぶ まわれる', () => {
    const r = explore(ISLAND_ARRIVAL);
    expect(r.seen.size).toBe(all.seen.size);
  });

  it('どこに いても かならず しおさいタウンに かえれる（とじこめられない）', () => {
    // ぎゃくむきの みちを つくって、でぐちの てまえから たどる
    const rev = new Map<string, string[]>();
    for (const [from, tos] of all.edges) for (const to of tos) rev.set(to, [...(rev.get(to) ?? []), from]);
    const good = new Set<string>();
    const q: string[] = [];
    for (const s of all.seen.values()) {
      if (DIRS.some((d) => {
        const r = step(s, d);
        return r !== null && 'exit' in r && r.exit === 'town4';
      })) {
        good.add(key(s));
        q.push(key(s));
      }
    }
    while (q.length) for (const p of rev.get(q.shift()!) ?? []) if (!good.has(p)) good.add(p), q.push(p);
    const stuck = [...all.seen.keys()].filter((k) => !good.has(k));
    expect(stuck).toEqual([]);
  });
});

describe('しずんだ ふねの えらばなかった あいぼう', () => {
  const n = MAPS.wreck2.npcs.find((x) => x.id === 'wreck-starter')!;
  it('ふねの いちばん おく（もう ひとつ おくの へや）に かくれて いて、とどく', () => {
    expect(MAPS.wreck.npcs.some((x) => x.id === 'wreck-starter')).toBe(false);
    const all = explore(ENTRY);
    expect(DIRS.some((d) => at(all, 'wreck2', n.x - DIR_VECTORS[d].x, n.y - DIR_VECTORS[d].y, true))).toBe(true);
    expect(MAPS.wreck.warps.some((w) => w.to === 'wreck2')).toBe(true);
  });
  it('Lv20 の シンボル', () => {
    expect(n.symbol).toMatchObject({ level: 20, otherStarter: true });
  });
  it('りつもんを えらぶと りくもん、りくもんを えらぶと りつもん', () => {
    expect(symbolSpecies(n.symbol!, 'ritsumon')).toBe('rikumon');
    expect(symbolSpecies(n.symbol!, 'rikumon')).toBe('ritsumon');
  });
});
