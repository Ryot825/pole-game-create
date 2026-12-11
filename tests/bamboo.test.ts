import { beforeEach, describe, expect, it } from 'vitest';
import { DIR_VECTORS, Direction } from '../src/input/direction';
import { MAPS, MapId, npcPresent } from '../src/world/maps';
import { driftPath, passable, pushBoulder, slideMove } from '../src/world/movement';
import { createTakemon } from '../src/state/takemon';
import { ENTER_SCRIPTS, NPC_SCRIPTS } from '../src/world/events';
import type { EventContext } from '../src/world/events';
import { gameState, newGame } from '../src/state/gameState';
import type { StoryFlag } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { TRAINERS } from '../src/data/trainers';
import { ENCOUNTERS } from '../src/world/encounters';
import { TELEPORT_SPOTS } from '../src/world/teleport';
import { SPECIES } from '../src/data/takemon';
import { habitat } from '../src/state/dex';

/** エピソード 4：バンブーちほう */
const DIRS: Direction[] = ['up', 'down', 'left', 'right'];
type P = { x: number; y: number };
const k = (p: P) => `${p.x},${p.y}`;

/**
 * ほんとうに あるいて いける ばしょ（ながれで ながされる・こおりで すべる・ひとは かべ）。
 * flags の フラグが たって いる として しらべる。blockedCh の もじの マスは とおれない（かくしみちを かべ あつかい など）
 */
export function reach(id: MapId, start: P, flags: StoryFlag[] = [], blockedCh = ''): Set<string> {
  const map = MAPS[id];
  const has = (f: StoryFlag) => flags.includes(f);
  const people = new Set(map.npcs.filter((n) => npcPresent(n, has)).map(k));
  const blocked = (x: number, y: number) => people.has(`${x},${y}`) || blockedCh.includes(map.rows[y]?.[x] ?? '');
  const warpAt = (x: number, y: number) => map.warps.some((w) => w.x === x && w.y === y);
  const seen = new Set([k(start)]);
  const q = [start];
  while (q.length) {
    const c = q.shift()!;
    if (warpAt(c.x, c.y) && !(c.x === start.x && c.y === start.y)) continue;
    for (const d of DIRS) {
      let n = slideMove(map, c.x, c.y, d, has, blocked, warpAt);
      if (!n) continue;
      const drift = driftPath(map, n.x, n.y, has, blocked, warpAt);
      if (drift.length) n = drift[drift.length - 1];
      if (seen.has(k(n))) continue;
      seen.add(k(n));
      q.push(n);
    }
  }
  return seen;
}

/** その マスの となりに たてるか（はなしかけ・しらべる） */
const besideOf = (s: Set<string>, p: P) => DIRS.some((d) => s.has(k({ x: p.x + DIR_VECTORS[d].x, y: p.y + DIR_VECTORS[d].y })));

/** マップの すべての いりぐち（ほかの マップから くる ちゃくち）から すべての でぐちへ いけて、もどれる */
function allExitsBothWays(id: MapId, flags: StoryFlag[] = []) {
  const map = MAPS[id];
  const entries = Object.values(MAPS).flatMap((m) => m.warps.filter((w) => w.to === id).map((w) => ({ x: w.tx, y: w.ty })));
  for (const e of entries) {
    const s = reach(id, e, flags);
    for (const w of map.warps) expect(s.has(k(w)), `${id}: (${e.x},${e.y}) → でぐち (${w.x},${w.y})`).toBe(true);
  }
}

const pages: string[] = [];
dialog.subscribe((s) => {
  if (!s.open) return;
  pages.push(s.page);
  queueMicrotask(() => (dialog.isChoosing ? dialog.choose(0) : dialog.next()));
});

function ctxOf(over: Partial<EventContext> = {}): EventContext {
  return {
    chooseStarter: async () => 'rikumon',
    battleTrainer: async () => 'win',
    ending: async () => {},
    hideNpc: () => {},
    showNpc: () => {},
    moveNpc: async () => {},
    refreshTiles: () => {},
    save: () => {},
    ...over,
  };
}

describe('エピソード 4 の はじまり（v4.1）', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
  });

  it('でんどういり の まえは でんわは こない・さんばしは とおれない', async () => {
    await ENTER_SCRIPTS.leagueyard!(ctxOf());
    expect(gameState.has('heardRie')).toBe(false);
    const w = MAPS.leagueyard.warps.find((v) => v.to === 'southsea')!;
    expect(w.requires).toBe('heardRie');
  });

  it('でんどういり の あと リーグタワーを でると はかせから でんわ（1 かいだけ）', async () => {
    gameState.set('beatChampion');
    await ENTER_SCRIPTS.leagueyard!(ctxOf());
    expect(gameState.has('heardRie')).toBe(true);
    expect(pages.join('')).toContain('じょおう りえ');
    pages.length = 0;
    await ENTER_SCRIPTS.leagueyard!(ctxOf());
    expect(pages.length).toBe(0);
  });

  it('ふねで バンブーポートへ いって もどれる', () => {
    allExitsBothWays('southsea');
    expect(MAPS.southsea.boat).toBe(true);
    expect(MAPS.bambooport.warps.some((w) => w.to === 'southsea')).toBe(true);
  });

  it('バンブーポート・9ばんどうろ・すなかぜタウン：でぐちへ いける', () => {
    for (const id of ['bambooport', 'route9', 'sunakaze'] as MapId[]) allExitsBothWays(id, ['beatBambooTrainer1', 'beatBambooTrainer2', 'beatBambooTrainer3']);
  });

  it('しおなりの どうくつ：ながれに のって いきも かえりも とおれる', () => {
    allExitsBothWays('shionari');
    // ながれを つかわないと むこうへ いけない
    const noFlow = reach('shionari', { x: 5, y: 11 }, [], '<>^_');
    expect(noFlow.has('25,1')).toBe(false);
  });

  it('しおなりの どうくつ：としぶーの へやは かくしみち（Y）を とおらないと いけない', () => {
    const toshibu = MAPS.shionari.npcs.find((n) => n.id === 'shionari-toshibu')!;
    expect(toshibu.symbol).toMatchObject({ species: 'toshibu', level: 105, flag: 'metToshibu' });
    expect(besideOf(reach('shionari', { x: 5, y: 11 }), toshibu)).toBe(true);
    expect(besideOf(reach('shionari', { x: 5, y: 11 }, [], 'Y'), toshibu)).toBe(false);
    expect(besideOf(reach('shionari', { x: 24, y: 1 }, [], 'Y'), toshibu)).toBe(false);
  });

  it('あたらしい まちの センター・ショップ・ワープのはね', async () => {
    for (const id of ['center10-nurse', 'center11-nurse', 'shop9-clerk', 'shop10-clerk']) expect(NPC_SCRIPTS[id], id).toBeDefined();
    for (const t of ['bambooport', 'sunakaze']) expect(TELEPORT_SPOTS.some((s) => s.town === t), t).toBe(true);
  });

  it('トレーナー と やせいは Lv95〜110', () => {
    for (const id of ['bamboo-trainer1', 'bamboo-trainer2', 'bamboo-trainer3']) {
      expect(TRAINERS[id].chapter).toBe(4);
      for (const t of TRAINERS[id].team) expect(t.level).toBeGreaterThanOrEqual(100);
    }
    for (const id of ['southsea', 'route9', 'shionari'] as MapId[]) for (const e of ENCOUNTERS[id]!) {
      expect(e.minLevel).toBeGreaterThanOrEqual(95);
      expect(e.maxLevel).toBeLessThanOrEqual(110);
    }
  });
});

/** いわを おしながら ゴールの となりへ いけるか（いわは なんども おせる） */
function solveBoulders(id: MapId, start: P, goal: P, flags: StoryFlag[] = []): boolean {
  const map = MAPS[id];
  const has = (f: StoryFlag) => flags.includes(f);
  const people = new Set(map.npcs.filter((n) => npcPresent(n, has)).map(k));
  const warps = new Set(map.warps.map(k));
  const ok = (p: P) => passable(map, p.x, p.y, has) && !people.has(k(p));
  const key = (p: P, b: P[]) => `${k(p)}|${b.map(k).sort().join(';')}`;
  const b0 = map.boulders ?? [];
  const seen = new Set([key(start, b0)]);
  const q: [P, P[]][] = [[start, b0]];
  while (q.length) {
    const [p, b] = q.shift()!;
    if (Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y) <= 1) return true;
    if (warps.has(k(p)) && k(p) !== k(start)) continue;
    for (const d of DIRS) {
      const v = DIR_VECTORS[d];
      const n = { x: p.x + v.x, y: p.y + v.y };
      if (!ok(n)) continue;
      let nb = b;
      const hit = b.findIndex((o) => o.x === n.x && o.y === n.y);
      if (hit >= 0) {
        const m = { x: n.x + v.x, y: n.y + v.y };
        if (!ok(m) || warps.has(k(m)) || b.some((o) => o.x === m.x && o.y === m.y)) continue;
        nb = b.map((o, i) => (i === hit ? m : o));
      }
      const s = key(n, nb);
      if (seen.has(s)) continue;
      seen.add(s);
      q.push([n, nb]);
    }
  }
  return false;
}

describe('さばくの いせき と かざん（v4.2）', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
  });

  it('すなかぜタウンの ひがしから 10ばんどうろ → いせき', () => {
    allExitsBothWays('sunakaze');
    allExitsBothWays('route10', ['beatBambooTrainer4', 'beatBambooTrainer5']);
    expect(MAPS.route10.warps.some((w) => w.to === 'ruins1')).toBe(true);
  });

  it('いせき B1：いわを おさないと かいだんへ いけない・おせば いける（かえりも）', () => {
    const stairs = MAPS.ruins1.warps.find((w) => w.to === 'ruins2')!;
    const b = MAPS.ruins1.boulders![0];
    expect(solveBoulders('ruins1', { x: 11, y: 13 }, stairs)).toBe(true);
    expect(solveBoulders('ruins1', { x: 1, y: 12 }, { x: 11, y: 14 })).toBe(true);
    // いわを かべと すると とどかない
    const blockAt = new Set([k(b)]);
    const s = new Set<string>([k({ x: 11, y: 13 })]);
    const q = [{ x: 11, y: 13 }];
    while (q.length) {
      const c = q.shift()!;
      for (const d of DIRS) {
        const n = { x: c.x + DIR_VECTORS[d].x, y: c.y + DIR_VECTORS[d].y };
        if (s.has(k(n)) || blockAt.has(k(n)) || !passable(MAPS.ruins1, n.x, n.y, () => false)) continue;
        s.add(k(n));
        q.push(n);
      }
    }
    expect(s.has(k(stairs))).toBe(false);
  });

  it('いせき B2：すなりょう（Lv105）と ぶか 1 に いける。ぶか 1 に かつまで でぐちは ふさがれて いる', () => {
    const suna = MAPS.ruins2.npcs.find((n) => n.id === 'ruins-sunaryou')!;
    expect(suna.symbol).toMatchObject({ species: 'sunaryou', level: 105 });
    expect(solveBoulders('ruins2', { x: 1, y: 2 }, suna)).toBe(true);
    const aide = MAPS.ruins2.npcs.find((n) => n.id === 'ruins-aide1')!;
    expect(solveBoulders('ruins2', { x: 1, y: 2 }, aide)).toBe(true);
    const exit = MAPS.ruins2.warps.find((w) => w.to === 'kazantown')!;
    expect(solveBoulders('ruins2', { x: 1, y: 2 }, { x: exit.x + 1, y: exit.y })).toBe(false);
    expect(solveBoulders('ruins2', { x: 1, y: 2 }, { x: exit.x + 1, y: exit.y }, ['beatAide1'])).toBe(true);
    expect(solveBoulders('ruins2', { x: 23, y: 7 }, { x: 1, y: 1 }, ['beatAide1'])).toBe(true);
  });

  it('ぶか 1 に かつと beatAide1・まけたら そのまま', async () => {
    await NPC_SCRIPTS['ruins-aide1'](ctxOf({ battleTrainer: async () => 'lose' }), 'サンド');
    expect(gameState.has('beatAide1')).toBe(false);
    let fought = '';
    await NPC_SCRIPTS['ruins-aide1'](ctxOf({ battleTrainer: async (id) => ((fought = id), 'win') }), 'サンド');
    expect(fought).toBe('rieaide1');
    expect(gameState.has('beatAide1')).toBe(true);
  });

  it('かざんの ふもと まち：いちばん レベルの たかい こが ぬすまれ、ぶか 2 に かつと もどる', async () => {
    gameState.receiveStarter('rikumon');
    gameState.party[0].level = 110;
    gameState.addTakemon(createTakemon('namitake', 100));
    gameState.set('beatAide1');
    await ENTER_SCRIPTS.kazantown!(ctxOf());
    expect(gameState.has('stoleMon')).toBe(true);
    expect(gameState.party.map((m) => m.species)).toEqual(['namitake']);
    expect(gameState.stolen?.species).toBe('rikumon');
    // もう いちど はいっても なにも おきない
    await ENTER_SCRIPTS.kazantown!(ctxOf());
    expect(gameState.party.length).toBe(1);
    await NPC_SCRIPTS['kazancave-aide2'](ctxOf({ battleTrainer: async () => 'lose' }), 'フレア');
    expect(gameState.stolen).toBeDefined();
    await NPC_SCRIPTS['kazancave-aide2'](ctxOf(), 'フレア');
    expect(gameState.has('beatAide2')).toBe(true);
    expect(gameState.stolen).toBeUndefined();
    expect(gameState.party.map((m) => m.species)).toEqual(['namitake', 'rikumon']);
    expect(pages.join('')).toContain('もどって きた');
  });

  it('てもちが 1 たいなら ぬすまない', async () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatAide1');
    await ENTER_SCRIPTS.kazantown!(ctxOf());
    expect(gameState.party.length).toBe(1);
    expect(gameState.stolen).toBeUndefined();
    expect(pages.join('')).toContain('よわそうな やつ');
  });

  it('かざんどうくつ：あつい ゆかを ふまずに ぶか 2 へ いける・ふむと いりぐちへ もどされる', () => {
    const map = MAPS.kazancave;
    expect(map.hotReturn).toEqual({ x: 11, y: 11, facing: 'up' });
    const aide = map.npcs.find((n) => n.id === 'kazancave-aide2')!;
    const s = reach('kazancave', { x: 11, y: 11 }, ['stoleMon'], '}');
    expect(besideOf(s, aide)).toBe(true);
    expect(map.rows.join('').split('}').length).toBeGreaterThan(40);
    allExitsBothWays('route11', ['beatBambooTrainer6', 'beatBambooTrainer7']);
    allExitsBothWays('kazantown', ['stoleMon']);
  });
});

describe('みずうみ と こおりの どうくつ（v4.3）', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
  });

  it('かざんどうくつの かいだんは フレアに かってから・みずうみの まちへ', () => {
    const w = MAPS.kazancave.warps.find((v) => v.to === 'laketown')!;
    expect(w.requires).toBe('beatAide2');
    allExitsBothWays('kazancave', ['stoleMon', 'beatAide2']);
    allExitsBothWays('laketown');
  });

  it('12ばんすいどう：ふねで どうくつの しまへ いけて もどれる（うずしおに のまれると さんばしへ）', () => {
    expect(MAPS.route12.boat).toBe(true);
    const ok = ['beatBambooTrainer8', 'beatBambooTrainer9'] as StoryFlag[];
    allExitsBothWays('route12', ok);
    for (const w of MAPS.route12.warps.filter((v) => v.spin)) expect(w).toMatchObject({ to: 'route12', tx: 10, ty: 1 });
  });

  it('こおりの どうくつ：すべって アクアの まえへ いけて、かえれる', () => {
    const aide = MAPS.icelake.npcs.find((n) => n.id === 'icelake-aide3')!;
    expect(besideOf(reach('icelake', { x: 13, y: 13 }), aide)).toBe(true);
    // アクアに かつと でぐちへ。でぐちから いりぐちへ もどれる
    expect(reach('icelake', { x: 13, y: 13 }, ['beatAide3']).has('13,1')).toBe(true);
    expect(reach('icelake', { x: 13, y: 2 }, ['beatAide3']).has('13,14')).toBe(true);
  });

  it('こおりの どうくつ：エンペラードラゴンは かくしみちの さきの いわを スイッチに のせないと あえない', () => {
    const emp = MAPS.icelake.npcs.find((n) => n.id === 'icelake-emperordragon')!;
    expect(emp.symbol).toMatchObject({ species: 'emperordragon', level: 110, flag: 'metEmperorDragon' });
    expect(besideOf(reach('icelake', { x: 13, y: 13 }), emp)).toBe(false);
    expect(besideOf(reach('icelake', { x: 13, y: 13 }, ['iceSwitch']), emp)).toBe(true);
    // スイッチ（いわ）の へやは かくしみち（Y）を とおらないと いけない
    const sw = { x: 3, y: 8 };
    expect(MAPS.icelake.rows[sw.y][sw.x]).toBe('(');
    expect(besideOf(reach('icelake', { x: 13, y: 13 }, [], 'Y'), MAPS.icelake.boulders![0])).toBe(false);
    // いわを スイッチへ おせる
    const map = MAPS.icelake;
    const b = map.boulders![0];
    expect(b.x).toBe(sw.x);
    for (let y = b.y; y > sw.y; y--) expect(pushBoulderOk('icelake', { x: b.x, y }, 'up')).toBe(true);
  });

  it('アクアに かつと beatAide3', async () => {
    await NPC_SCRIPTS['icelake-aide3'](ctxOf({ battleTrainer: async () => 'lose' }), 'アクア');
    expect(gameState.has('beatAide3')).toBe(false);
    await NPC_SCRIPTS['icelake-aide3'](ctxOf(), 'アクア');
    expect(gameState.has('beatAide3')).toBe(true);
  });

  it('バンブーみやこ：センター・ショップ・ワープのはね', () => {
    allExitsBothWays('bamboomiyako');
    for (const t of ['laketown', 'bamboomiyako']) expect(TELEPORT_SPOTS.some((s) => s.town === t), t).toBe(true);
    for (const id of ['center13-nurse', 'center14-nurse', 'shop12-clerk', 'shop13-clerk']) expect(NPC_SCRIPTS[id], id).toBeDefined();
  });
});

function pushBoulderOk(id: MapId, at: P, dir: Direction): boolean {
  const map = MAPS[id];
  return pushBoulder(map, [at], at.x, at.y, dir, () => false) !== null;
}

/** いわを スイッチ（(）まで おせるか */
function boulderToSwitch(id: MapId, start: P): boolean {
  const map = MAPS[id];
  const sw = map.rows.flatMap((r, y) => [...r].map((c, x) => (c === '(' ? { x, y } : null)).filter(Boolean)) as P[];
  const ok = (p: P) => passable(map, p.x, p.y, () => false);
  const warps = new Set(map.warps.map(k));
  const b0 = map.boulders![0];
  const seen = new Set([`${k(start)}|${k(b0)}`]);
  const q: [P, P][] = [[start, b0]];
  while (q.length) {
    const [p, b] = q.shift()!;
    if (sw.some((s) => s.x === b.x && s.y === b.y)) return true;
    for (const d of DIRS) {
      const v = DIR_VECTORS[d];
      const n = { x: p.x + v.x, y: p.y + v.y };
      if (!ok(n) || (warps.has(k(n)) && k(n) !== k(start))) continue;
      let nb = b;
      if (n.x === b.x && n.y === b.y) {
        const m = { x: b.x + v.x, y: b.y + v.y };
        if (!ok(m) || warps.has(k(m))) continue;
        nb = m;
      }
      const s = `${k(n)}|${k(nb)}`;
      if (seen.has(s)) continue;
      seen.add(s);
      q.push([n, nb]);
    }
  }
  return false;
}

describe('りえの しろ（v4.4）', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
  });

  it('バンブーみやこ → 13ばんどうろ（たけやぶの めいきゅう）→ しろ', () => {
    allExitsBothWays('bamboomiyako');
    allExitsBothWays('route13', ['beatBambooTrainer10', 'beatBambooTrainer11', 'beatBambooTrainer12']);
    // トレーナーは いきどまりに いて みちを ふさがない
    allExitsBothWays('route13');
  });

  it('しろ 1F・2F：いわを スイッチに のせると かいだんの とびらが ひらく', () => {
    for (const [id, flag, start] of [['riecastle1', 'castleSwitch1', { x: 9, y: 9 }], ['riecastle2', 'castleSwitch2', { x: 9, y: 9 }]] as const) {
      expect(MAPS[id].switchFlag).toBe(flag);
      const up = MAPS[id].warps.find((w) => w.ty !== undefined && w.y === 1)!;
      expect(reach(id, start).has(k(up)), id).toBe(false);
      expect(reach(id, start, [flag]).has(k(up)), id).toBe(true);
      expect(boulderToSwitch(id, start), id).toBe(true);
    }
    allExitsBothWays('riecastle3');
  });

  it('じょおう りえ：まけたら そのまま、かつと エンディング（だい 4 しょう）→ エスパーあだ（Lv130）が あらわれる', async () => {
    await NPC_SCRIPTS.rie(ctxOf({ battleTrainer: async () => 'lose' }), 'りえ');
    expect(gameState.has('beatRie')).toBe(false);
    let chapter = 0;
    let fought = '';
    await NPC_SCRIPTS.rie(ctxOf({ battleTrainer: async (id) => ((fought = id), 'win'), ending: async (ch) => void (chapter = ch ?? 0) }), 'りえ');
    expect(fought).toBe('rie');
    expect(gameState.has('beatRie')).toBe(true);
    expect(chapter).toBe(5);
    const esp = MAPS.riecastle3.npcs.find((n) => n.id === 'riecastle-esperada')!;
    expect(esp.symbol).toMatchObject({ species: 'esperada', level: 130 });
    expect(npcPresent(esp, (f) => gameState.has(f))).toBe(true);
    expect(besideOf(reach('riecastle3', { x: 9, y: 8 }, ['beatRie']), esp)).toBe(true);
  });

  it('Maxドラゴンは チャンピオンの さいせんに かつと バンブーみやこに あらわれる', () => {
    const md = MAPS.bamboomiyako.npcs.find((n) => n.id === 'bamboomiyako-maxdragon')!;
    expect(md.symbol).toMatchObject({ species: 'maxdragon', level: 110 });
    expect(npcPresent(md, () => false)).toBe(false);
    expect(npcPresent(md, (f) => f === 'beatChampionRematch')).toBe(true);
    expect(besideOf(reach('bamboomiyako', { x: 14, y: 11 }, ['beatChampionRematch']), md)).toBe(true);
  });

  it('レア 3 たいも ぜんぶ つかまえると はかせから しんの タケモンマスター', async () => {
    gameState.receiveStarter('rikumon');
    for (const s of Object.keys(SPECIES)) if (SPECIES[s].category !== 'rare') gameState.markCaught(s);
    await NPC_SCRIPTS.prof(ctxOf(), 'はかせ');
    await NPC_SCRIPTS.prof(ctxOf(), 'はかせ');
    expect(gameState.has('takemonMaster')).toBe(true);
    expect(gameState.has('trueMaster')).toBe(false);
    for (const s of ['toshibu', 'emperordragon', 'maxdragon']) gameState.markCaught(s);
    pages.length = 0;
    await NPC_SCRIPTS.prof(ctxOf(), 'はかせ');
    expect(gameState.has('trueMaster')).toBe(true);
    expect(pages.join('')).toContain('しんの タケモンマスター');
  });

  it('レアは ずかんで すんでいる ところが わからない', () => {
    for (const s of ['toshibu', 'emperordragon', 'maxdragon']) expect(habitat(s)).toEqual(['？？？']);
  });
});
