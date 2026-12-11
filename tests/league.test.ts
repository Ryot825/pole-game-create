import { beforeEach, describe, expect, it } from 'vitest';
import { DIR_VECTORS, Direction } from '../src/input/direction';
import { MAPS, MapId } from '../src/world/maps';
import { passable, pushBoulder, slideMove } from '../src/world/movement';
import { TILES } from '../src/world/tiles';
import { ENCOUNTERS } from '../src/world/encounters';
import { CRYSTAL_NOTES, ENTER_SCRIPTS, NPC_SCRIPTS, QUEEN_ORDER, QUEEN_SONG, SHOP_PER_PAGE, SHOP_STOCK, resetQueenSong, resetTowerFan } from '../src/world/events';
import type { EventContext } from '../src/world/events';
import { gameState, GYM_BADGES, newGame } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { SPECIES } from '../src/data/takemon';
import { TRAINERS } from '../src/data/trainers';
import { ITEMS } from '../src/data/items';
import { NO_TELEPORT, TELEPORT_SPOTS, teleportSpots } from '../src/world/teleport';
import { fromSaveData, toSaveData } from '../src/state/save';

/** だい 3 しょう：8ばんどうろ・チャンピオンロード・リーグタワー */
const DIRS: Direction[] = ['up', 'down', 'left', 'right'];
type P = { x: number; y: number };
const none = () => false;
const k = (p: P) => `${p.x},${p.y}`;

/** あるいて いける ばしょ（いわは かべ あつかい・blocked の マスは とおれない） */
function walk(id: MapId, start: P, blocked: (x: number, y: number) => boolean = none) {
  const map = MAPS[id];
  const walls = new Set((map.boulders ?? []).map(k));
  const seen = new Set([k(start)]);
  const q = [start];
  while (q.length) {
    const c = q.shift()!;
    for (const d of DIRS) {
      const v = DIR_VECTORS[d];
      const n = { x: c.x + v.x, y: c.y + v.y };
      if (seen.has(k(n)) || walls.has(k(n)) || blocked(n.x, n.y) || !passable(map, n.x, n.y, none)) continue;
      seen.add(k(n));
      q.push(n);
    }
  }
  return seen;
}

/** いわおし：じょうたい = じぶん + いわ */
function solveBoulders(id: MapId, start: P, goal: (p: P) => boolean) {
  const map = MAPS[id];
  const npc = (x: number, y: number) => map.npcs.some((n) => n.x === x && n.y === y);
  const key = (p: P, bs: P[]) => `${k(p)}|${bs.map(k).sort().join(';')}`;
  const bs0 = (map.boulders ?? []).map((b) => ({ ...b }));
  const seen = new Set([key(start, bs0)]);
  const q: [P, P[]][] = [[start, bs0]];
  while (q.length) {
    const [p, bs] = q.shift()!;
    if (goal(p)) return true;
    if (map.warps.some((w) => w.x === p.x && w.y === p.y) && k(p) !== k(start)) continue;
    for (const d of DIRS) {
      const v = DIR_VECTORS[d];
      const n = { x: p.x + v.x, y: p.y + v.y };
      if (!passable(map, n.x, n.y, none) || npc(n.x, n.y)) continue;
      let nb = bs;
      const i = bs.findIndex((b) => b.x === n.x && b.y === n.y);
      if (i >= 0) {
        const to = pushBoulder(map, bs, n.x, n.y, d, none, npc);
        if (!to) continue;
        nb = bs.map((b, j) => (j === i ? to : b));
      }
      const kk = key(n, nb);
      if (seen.has(kk)) continue;
      seen.add(kk);
      q.push([n, nb]);
    }
  }
  return false;
}

/** こおり：すべる うごきで いける ばしょ */
function slideGraph(id: MapId, start: P) {
  const map = MAPS[id];
  const npc = (x: number, y: number) => map.npcs.some((n) => n.x === x && n.y === y);
  const warp = (x: number, y: number) => map.warps.some((w) => w.x === x && w.y === y);
  const seen = new Set([k(start)]);
  const edges = new Map<string, string[]>();
  const q = [start];
  while (q.length) {
    const c = q.shift()!;
    const out: string[] = [];
    if (!(warp(c.x, c.y) && k(c) !== k(start))) {
      for (const d of DIRS) {
        const n = slideMove(map, c.x, c.y, d, none, npc, warp);
        if (!n) continue;
        out.push(k(n));
        if (!seen.has(k(n))) {
          seen.add(k(n));
          q.push(n);
        }
      }
    }
    edges.set(k(c), out);
  }
  return { seen, edges };
}

function trapped(g: ReturnType<typeof slideGraph>, goals: string[]) {
  const rev = new Map<string, string[]>();
  for (const [a, bs] of g.edges) for (const b of bs) rev.set(b, [...(rev.get(b) ?? []), a]);
  const good = new Set(goals.filter((x) => g.seen.has(x)));
  const q = [...good];
  while (q.length) for (const p of rev.get(q.shift()!) ?? []) if (!good.has(p)) good.add(p), q.push(p);
  // でぐち（ワープ）に ついたら べつの マップへ いくので とじこめられて いない
  return [...g.seen].filter((x) => !good.has(x) && !MAPS.vroad2.warps.some((w) => k(w) === x));
}

describe('チャンピオンロード 1F：バッジの もん と いわの へや', () => {
  const vroad1 = MAPS.vroad1;
  const gates = vroad1.npcs.filter((n) => n.id.startsWith('vroad-gate'));

  it('もんばんは 8 にん。みんなが いると いわの へやへ いけない', () => {
    expect(gates).toHaveLength(8);
    const guard = (x: number, y: number) => gates.some((g) => g.x === x && g.y === y);
    expect(walk('vroad1', { x: 7, y: 17 }, guard).has('7,8')).toBe(false);
    expect(walk('vroad1', { x: 7, y: 17 }).has('7,8')).toBe(true);
  });

  it('いわを おして おくの でぐちへ いける', () => {
    expect(solveBoulders('vroad1', { x: 7, y: 8 }, (p) => p.x === 7 && p.y === 0)).toBe(true);
  });

  it('いわを おさないと おくへは いけない', () => {
    expect(walk('vroad1', { x: 7, y: 8 }).has('7,0')).toBe(false);
  });

  it('2F から もどって きても いわを おして もんの ほうへ もどれる', () => {
    expect(solveBoulders('vroad1', { x: 7, y: 1 }, (p) => p.x === 7 && p.y === 8)).toBe(true);
  });

  it('いわの へやの でぐちには いわを おしこめない', () => {
    expect(TILES[vroad1.rows[8][7]].noBoulder).toBe(true);
  });
});

describe('チャンピオンロード 2F：かくしつうろ と こおりの へや', () => {
  const start = { x: 7, y: 15 };
  it('かくしつうろを とおらないと こおりの へやに はいれない', () => {
    const hidden = (x: number, y: number) => MAPS.vroad2.rows[y]?.[x] === 'Y';
    expect(walk('vroad2', start, hidden).has('7,11')).toBe(false);
    expect(walk('vroad2', start).has('7,11')).toBe(true);
  });
  it('こおりを すべって でぐちへ いける', () => {
    expect(slideGraph('vroad2', start).seen.has('7,0')).toBe(true);
  });
  it('まっすぐ うえに すべるだけでは とどかない', () => {
    expect(slideMove(MAPS.vroad2, 7, 11, 'up', none, () => false, () => false)).not.toEqual({ x: 7, y: 3 });
  });
  it('どこで とまっても いりぐちへ もどれる', () => {
    expect(trapped(slideGraph('vroad2', start), ['7,16'])).toEqual([]);
  });
  it('リーグから もどって きても こおりを わたって 1F へ もどれる', () => {
    const g = slideGraph('vroad2', { x: 7, y: 1 });
    expect(g.seen.has('7,16')).toBe(true);
    expect(trapped(g, ['7,16'])).toEqual([]);
  });
});

describe('だい 3 しょうの やせい と トレーナー', () => {
  it('8ばんどうろ・チャンピオンロードに やせいが でる（Lv70 くらい・でんせつ・シンボルは でない）', () => {
    for (const id of ['route8', 'vroad1', 'vroad2'] as const) {
      const list = ENCOUNTERS[id]!;
      expect(list.length).toBeGreaterThan(0);
      for (const e of list) {
        expect(['rtdragon', 'takeking', 'takequeen', 'takejack', 'emperordragon', 'baketake']).not.toContain(e.species);
        expect(e.minLevel).toBeGreaterThanOrEqual(65);
        expect(e.maxLevel).toBeLessThanOrEqual(72);
      }
    }
  });
  it('あたらしい タケモン 5 たい（タイプは いまの 7 つ）', () => {
    for (const id of ['kaenjishi', 'uzumaru', 'ootake', 'raimei', 'baketake']) {
      expect(SPECIES[id]).toBeDefined();
      expect(['normal', 'grass', 'water', 'fire', 'electric', 'rock', 'ice']).toContain(SPECIES[id].type);
    }
  });
  it('だい 3 しょうの トレーナーは Lv80〜85', () => {
    const ch3 = Object.values(TRAINERS).filter((t) => t.chapter === 3 && /^(route8|vroad)-/.test(t.id));
    expect(ch3.length).toBe(6);
    for (const t of ch3) for (const m of t.team) expect(m.level).toBeGreaterThanOrEqual(80), expect(m.level).toBeLessThanOrEqual(85);
  });
});

// 会話を自動で読み進める（選択肢は picks の じゅん。なければ 0）
const pages: string[] = [];
const picks: number[] = [];
dialog.subscribe((s) => {
  if (!s.open) return;
  pages.push(s.page);
  queueMicrotask(() => (dialog.isChoosing ? dialog.choose(picks.shift() ?? 0) : dialog.next()));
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

describe('だい 3 しょうの イベント', () => {
  beforeEach(() => {
    newGame();
    resetTowerFan();
    pages.length = 0;
    picks.length = 0;
  });

  it('エンペラーりょうに かつと はかせから でんわ。きたの もんが ひらく', async () => {
    const gate = MAPS.town8.warps.find((w) => w.to === 'route8')!;
    expect(gate.requires).toBe('heardLeague');
    await ENTER_SCRIPTS.town1!(ctxOf());
    expect(gameState.has('heardLeague')).toBe(false);
    gameState.set('beatEmperor');
    await ENTER_SCRIPTS.town1!(ctxOf());
    expect(gameState.has('heardLeague')).toBe(true);
    expect(pages.some((p) => p.includes('タケモンリーグ'))).toBe(true);
    pages.length = 0;
    await ENTER_SCRIPTS.town8!(ctxOf());
    expect(pages).toEqual([]);
  });

  it('もんばんは バッジを もって いれば とおして くれる', async () => {
    const hidden: string[] = [];
    await NPC_SCRIPTS['vroad-gate3'](ctxOf({ hideNpc: (id) => hidden.push(id) }), 'もんばん');
    expect(hidden).toEqual([]);
    expect(gameState.has('passedGate3')).toBe(false);
    for (const g of GYM_BADGES) gameState.giveBadge(g.badge);
    for (let n = 1; n <= 8; n++) await NPC_SCRIPTS[`vroad-gate${n}`](ctxOf({ hideNpc: (id) => hidden.push(id) }), 'もんばん');
    expect(hidden).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `vroad-gate${n}`));
    expect(gameState.has('passedGate8')).toBe(true);
  });

  it('まさかの しかけ：ファンの おとこのこに 3 かい つづけて はなしかけると ゴーストたけ', async () => {
    const hidden: string[] = [];
    const shown: string[] = [];
    const c = ctxOf({ hideNpc: (id) => hidden.push(id), showNpc: (id) => shown.push(id) });
    for (let i = 0; i < 2; i++) await NPC_SCRIPTS['tower-challenger3'](c, 'おとこのこ');
    expect(gameState.has('baketakeRevealed')).toBe(false);
    // ヒント：ごびが へん
    expect(pages.some((p) => p.includes('ケケ'))).toBe(true);
    await NPC_SCRIPTS['tower-challenger3'](c, 'おとこのこ');
    expect(gameState.has('baketakeRevealed')).toBe(true);
    expect(hidden).toEqual(['tower-challenger3']);
    expect(shown).toEqual(['baketake']);
    expect(pages.some((p) => p.includes('ゴーストたけ'))).toBe(true);
  });

  it('タワーに はいりなおすと かぞえなおし', async () => {
    const c = ctxOf();
    for (let i = 0; i < 2; i++) await NPC_SCRIPTS['tower-challenger3'](c, 'おとこのこ');
    await ENTER_SCRIPTS.leaguetower!(c);
    for (let i = 0; i < 2; i++) await NPC_SCRIPTS['tower-challenger3'](c, 'おとこのこ');
    expect(gameState.has('baketakeRevealed')).toBe(false);
  });

  it('タワー 1F には してんのうに いどむ ちょうせんしゃが 3 にん（ひとりは ゴーストたけ）', () => {
    const ch = MAPS.leaguetower.npcs.filter((n) => n.id.startsWith('tower-challenger'));
    expect(ch).toHaveLength(3);
    expect(ch.filter((n) => n.hideIf === 'baketakeRevealed').map((n) => n.id)).toEqual(['tower-challenger3']);
    expect(MAPS.leaguetower.npcs.some((n) => n.id === 'tower-girl' || n.id === 'tower-fan')).toBe(false);
  });

  it('ゴーストたけは タワー 1F の ちょうせんしゃに ばけた シンボル。ショップの てんいんさんは ふつう', async () => {
    const tower = MAPS.leaguetower;
    const bk = tower.npcs.find((n) => n.id === 'baketake')!;
    const fan = tower.npcs.find((n) => n.id === 'tower-challenger3')!;
    expect(bk.showIf).toBe('baketakeRevealed');
    expect(bk.symbol?.species).toBe('baketake');
    expect(bk.symbol?.level).toBe(75);
    expect([bk.x, bk.y]).toEqual([fan.x, fan.y]);
    expect(fan.hideIf).toBe('baketakeRevealed');
    const clerk = tower.npcs.find((n) => n.id === 'tower-clerk')!;
    expect(clerk.hideIf).toBeUndefined();
    const quit = Math.min(SHOP_STOCK.tower.length, SHOP_PER_PAGE) + (SHOP_STOCK.tower.length > SHOP_PER_PAGE ? 1 : 0);
    for (let i = 0; i < 4; i++) {
      picks.push(quit);
      await NPC_SCRIPTS['tower-clerk'](ctxOf(), 'てんいん');
    }
    expect(gameState.has('baketakeRevealed')).toBe(false);
    expect(pages.some((p) => p.includes('ケケ'))).toBe(false);
  });

  it('タワーの かいふくセンターで やすむと タワーで ふっかつ', async () => {
    const { createTakemon } = await import('../src/state/takemon');
    gameState.party.push(createTakemon('rikumon', 80));
    await NPC_SCRIPTS['tower-nurse'](ctxOf(), 'おねえさん');
    expect(gameState.respawn).toMatchObject({ mapId: 'leaguetower', x: 3, y: 4 });
  });

  it('リーグタワーに はいると してんのうは さいしょから。まけたら タワーで ふっかつ', async () => {
    for (const f of ['beatElite1', 'beatElite2', 'beatElite3', 'beatElite4', 'beatChampionRun'] as const) gameState.set(f);
    gameState.set('beatChampion');
    await ENTER_SCRIPTS.leaguetower!(ctxOf());
    for (const f of ['beatElite1', 'beatElite2', 'beatElite3', 'beatElite4', 'beatChampionRun'] as const) expect(gameState.has(f), f).toBe(false);
    expect(gameState.has('beatChampion')).toBe(true);
    expect(gameState.respawn).toMatchObject({ mapId: 'leaguetower', x: 3, y: 4 });
  });

  it('タワー → してんのう 4 にん → チャンピオン → でんどういり。のぼったら もどれない', () => {
    const order = ['leaguetower', 'league1', 'league2', 'league3', 'league4', 'champroom', 'leaguehall'] as const;
    const req = [undefined, 'beatElite1', 'beatElite2', 'beatElite3', 'beatElite4', 'beatChampionRun'];
    for (let i = 0; i < order.length - 1; i++) {
      const w = MAPS[order[i]].warps.find((v) => v.to === order[i + 1])!;
      expect(w, order[i]).toBeDefined();
      expect(w.requires).toBe(req[i]);
      if (i > 0) expect(MAPS[order[i]].warps).toHaveLength(1);
    }
    expect(MAPS.leaguehall.warps.map((w) => w.to)).toEqual(['leaguetower']);
    const ids = ['elite1', 'elite2', 'elite3', 'elite4', 'champion'];
    ids.forEach((id, i) => expect(MAPS[order[i + 1]].npcs[0].id).toBe(id));
    expect(TRAINERS.elite1.name).toContain('たけりつ');
    expect(TRAINERS.elite2.name).toContain('たけりく');
    expect(TRAINERS.elite3.name).toContain('たけりえ');
    expect(TRAINERS.elite4.name).toContain('たけりょ');
    expect(TRAINERS.champion.name).toContain('Maxたけ');
  });

  it('してんのうに かつまで かいだんは つかえない（かったら つぎへ）', async () => {
    let fought = '';
    await NPC_SCRIPTS.elite3(ctxOf({ battleTrainer: async (id) => ((fought = id), 'lose') }), 'たけりえ');
    expect(fought).toBe('elite3');
    gameState.set('beatElite3');
    fought = '';
    await NPC_SCRIPTS.elite3(ctxOf({ battleTrainer: async (id) => ((fought = id), 'win') }), 'たけりえ');
    expect(fought).toBe('');
  });

  it('チャンピオンに かつと でんどういり → エンディング（4）は 1 かいだけ', async () => {
    let chapter = 0;
    const c = ctxOf({ ending: async (ch) => void (chapter = ch ?? 0) });
    await NPC_SCRIPTS.champion(ctxOf({ battleTrainer: async () => 'lose' }), 'Maxたけ');
    expect(gameState.has('beatChampion')).toBe(false);
    await NPC_SCRIPTS.champion(ctxOf(), 'Maxたけ');
    expect(gameState.has('beatChampion')).toBe(true);
    await ENTER_SCRIPTS.leaguehall!(c);
    expect(chapter).toBe(4);
    chapter = 0;
    await ENTER_SCRIPTS.leaguehall!(c);
    expect(chapter).toBe(0);
  });
});

describe('あたらしい どうぐ', () => {
  beforeEach(() => newGame());
  it('げんきのかけらは ひんしの タケモンだけ HP はんぶんで げんきに する', async () => {
    const { createTakemon, calcStats } = await import('../src/state/takemon');
    const t = createTakemon('rikumon', 50);
    gameState.addItem('revive', 2);
    expect(gameState.useReviveItem('revive', t)).toBe(0);
    t.hp = 0;
    expect(gameState.useReviveItem('revive', t)).toBe(Math.floor(calcStats('rikumon', 50).hp * 0.5));
    expect(gameState.bag.revive).toBe(1);
  });
  it('ピーピーエイドは へった PP を ぜんぶ もどす', async () => {
    const { createTakemon } = await import('../src/state/takemon');
    const t = createTakemon('rikumon', 50);
    gameState.addItem('pp-restore', 1);
    expect(gameState.usePpItem('pp-restore', t)).toBe(false);
    const full = t.moves.map((m) => m.pp);
    for (const m of t.moves) m.pp = 0;
    expect(gameState.usePpItem('pp-restore', t)).toBe(true);
    expect(t.moves.map((m) => m.pp)).toEqual(full);
  });
  it('でんせつの ちくりんに エンペラーりょうの -10 くらいの めずらしい やせい（レベルあげ よう）', () => {
    const ace = TRAINERS.emperor.team.at(-1)!.level;
    const rare = ENCOUNTERS.grove!.filter((e) => e.minLevel >= ace - 12);
    expect(rare.length).toBeGreaterThan(0);
    for (const e of rare) expect(Math.abs((e.minLevel + e.maxLevel) / 2 - (ace - 10))).toBeLessThanOrEqual(2);
    const w = ENCOUNTERS.grove!.reduce((a, e) => a + e.weight, 0);
    expect(rare.reduce((a, e) => a + e.weight, 0) / w).toBeLessThan(0.25);
  });
  it('ゴーストたけの ヒントを くれる トレーナーが いる', () => {
    const hints = Object.values(TRAINERS).filter((t) => t.chapter === 3 && t.after.some((l) => l.includes('ケケ') || l.includes('しょうたい')));
    expect(hints.length).toBeGreaterThanOrEqual(3);
    expect(hints.some((t) => t.id.startsWith('vroad-'))).toBe(true);
  });
  it('ショップの しなものは ふえた。あとの まちほど いい どうぐ', () => {
    expect(SHOP_STOCK.tower).toEqual(expect.arrayContaining(['hyper-ball', 'max-revive', 'pp-restore', 'max-potion']));
    expect(SHOP_STOCK.shop8).toEqual(expect.arrayContaining(['hyper-ball', 'revive', 'pp-restore']));
    expect(SHOP_STOCK.shop1).not.toContain('revive');
  });
});


describe('チャンピオンタウン と じょおうの へや（クイーンひと）', () => {
  const room = MAPS.queenroom;
  const queen = room.npcs.find((n) => n.id === 'queenhito')!;
  const near = (seen: Set<string>, p: P) => DIRS.some((d) => seen.has(k({ x: p.x + DIR_VECTORS[d].x, y: p.y + DIR_VECTORS[d].y })));

  it('チャンピオンタウン：リーグタワー と いえが 2 けん（ひだりは オルゴール・みぎは ワープのはね）', () => {
    const town = MAPS.leagueyard;
    expect(town.name).toBe('チャンピオンタウン');
    expect(town.warps.map((w) => w.to).sort()).toEqual(['champhouse', 'champhouse2', 'leaguetower', 'southsea', 'vroad2']);
    expect(MAPS.champhouse2.npcs.map((n) => n.id)).toEqual(['champhouse2-man']);
    expect(MAPS.champhouse.inspects).toEqual([{ x: 5, y: 1, script: 'house-musicbox' }]);
    expect(walk('champhouse', { x: 4, y: 6 }).has('5,2')).toBe(true);
    expect(MAPS.leaguetower.inspects!.some((i) => i.script.includes('musicbox'))).toBe(false);
  });

  it('いりぐちは かくしつうろの みぎから ふたつめ（そこからしか はいれない）', () => {
    const w = MAPS.vroad2.warps.find((x) => x.to === 'queenroom')!;
    expect(k(w)).toBe('12,11');
    expect(MAPS.vroad2.rows[11][12]).toBe('Y');
    const hidden = (x: number, y: number) => MAPS.vroad2.rows[y]?.[x] === 'Y';
    expect(walk('vroad2', { x: 7, y: 15 }, (x, y) => hidden(x, y) && !(x === 12 && y === 11)).has('12,11')).toBe(false);
    for (const d of DIRS) {
      const n = { x: 12 + DIR_VECTORS[d].x, y: 11 + DIR_VECTORS[d].y };
      expect(passable(MAPS.vroad2, n.x, n.y, none)).toBe(k(n) === '12,12');
    }
    expect(room.warps[0]).toMatchObject({ to: 'vroad2', tx: 12, ty: 12 });
  });

  it('こおりは ない。5 つの おとの いしに あるいて となれる', () => {
    expect(room.rows.join('')).not.toContain('/');
    const stones = room.inspects!.filter((i) => i.script.startsWith('queen-crystal'));
    expect(stones).toHaveLength(5);
    const seen = walk('queenroom', { x: 5, y: 7 });
    for (const s of stones) expect(near(seen, s), s.script).toBe(true);
    expect(near(seen, queen)).toBe(true);
  });

  it('クイーンひとは Lv70・つかまえやすさ 15。でんどういり まえでも あえる', () => {
    expect(queen.symbol).toMatchObject({ species: 'queenhito', level: 70, flag: 'metQueen' });
    expect(queen.showIf).toBe('queenAwake');
    expect(SPECIES.queenhito.catchRate).toBe(15);
    expect(MAPS.vroad2.warps.find((w) => w.to === 'queenroom')!.requires).toBeUndefined();
  });

  it('オルゴールの うたの とおりに ならす', () => {
    expect(QUEEN_ORDER).toEqual(QUEEN_SONG);
    expect(QUEEN_SONG.map((i) => CRYSTAL_NOTES[i].name).join('')).toBe('ソミラソレド');
  });
});

describe('じょおうの うた（イベント）', () => {
  beforeEach(() => {
    newGame();
    resetQueenSong();
    pages.length = 0;
    picks.length = 0;
  });
  const play = (c: EventContext, n: number) => NPC_SCRIPTS[`queen-crystal-${n}`](c, '');

  it('うたの じゅんに しらべると クイーンひとが めざめる', async () => {
    const shown: string[] = [];
    const c = ctxOf({ showNpc: (id) => shown.push(id) });
    for (const n of QUEEN_ORDER) await play(c, n);
    expect(gameState.has('queenAwake')).toBe(true);
    expect(shown).toEqual(['queenhito']);
  });

  it('まちがえると はじめから', async () => {
    const c = ctxOf();
    for (const n of QUEEN_ORDER.slice(0, 5)) await play(c, n);
    await play(c, 5);
    for (const n of QUEEN_ORDER.slice(1)) await play(c, n);
    expect(gameState.has('queenAwake')).toBe(false);
    expect(pages.some((p) => p.includes('とぎれて'))).toBe(true);
    for (const n of QUEEN_ORDER) await play(c, n);
    expect(gameState.has('queenAwake')).toBe(true);
  });

  it('へやに はいりなおすと うたは はじめから', async () => {
    const c = ctxOf();
    for (const n of QUEEN_ORDER.slice(0, 3)) await play(c, n);
    await ENTER_SCRIPTS.queenroom!(c);
    for (const n of QUEEN_ORDER.slice(3)) await play(c, n);
    expect(gameState.has('queenAwake')).toBe(false);
  });

  it('オルゴールは じょおうの うた と いりぐちの ヒント', async () => {
    await NPC_SCRIPTS['house-musicbox'](ctxOf(), '');
    expect(pages.some((p) => p.includes('ソ ミ ラ ソ レ ド'))).toBe(true);
    expect(pages.some((p) => p.includes('じょおうの うた'))).toBe(true);
    expect(pages.some((p) => p.includes('みぎから ふたつめで きたを むけ'))).toBe(true);
  });
});

describe('ワープのはね', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
    picks.length = 0;
  });

  it('みぎの いえの おじいさんが 3 こ くれる（1 かいだけ）', async () => {
    await NPC_SCRIPTS['champhouse2-man'](ctxOf(), 'おじいさん');
    expect(gameState.bag.teleport).toBe(3);
    expect(gameState.has('gotTeleport')).toBe(true);
    await NPC_SCRIPTS['champhouse2-man'](ctxOf(), 'おじいさん');
    expect(gameState.bag.teleport).toBe(3);
  });

  it('もらう まえは おみせに ならばない。もらった あとは どこの おみせでも かえる', async () => {
    for (const stock of Object.values(SHOP_STOCK)) expect(stock).toContain('teleport');
    expect(ITEMS.teleport).toMatchObject({ teleport: true, shopFlag: 'gotTeleport' });
    gameState.money = 99999;
    picks.push(-1);
    await NPC_SCRIPTS['shop1-clerk'](ctxOf(), 'てんいん');
    expect(pages.some((p) => p.includes('ワープのはね'))).toBe(false);
  });

  it('いった まちの かいふくセンターへ とべる（まえの セーブは バッジの かずで）', () => {
    expect(teleportSpots(gameState).map((s) => s.town)).toEqual(['town1']);
    gameState.visit('town3');
    gameState.visit('leagueyard');
    expect(teleportSpots(gameState).map((s) => s.town)).toEqual(['town1', 'town3', 'leagueyard']);
    for (const s of TELEPORT_SPOTS) {
      expect(passable(MAPS[s.to.mapId], s.to.x, s.to.y, none), s.town).toBe(true);
      expect(MAPS[s.to.mapId].warps.some((w) => w.to === s.town || s.town === 'leagueyard')).toBe(true);
    }
    expect(NO_TELEPORT).toContain('champroom');
  });

  it('いった まちは セーブに のこる', () => {
    gameState.visit('town5');
    const loaded = fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, { mapId: 'town1', x: 5, y: 5, facing: 'down' }))))!;
    expect(loaded.state.visited).toEqual(['town5']);
  });

  it('ショップの ねだんは ぜんぶ 2 ばい', () => {
    expect(ITEMS.takeball.price).toBe(400);
    expect(ITEMS.potion.price).toBe(600);
    expect(ITEMS['max-revive'].price).toBe(8000);
  });

  it('すごいきずぐすりは 70 かいふく', () => {
    expect(ITEMS['hyper-potion'].heal).toBe(70);
    expect(ITEMS['hyper-potion'].description).toContain('70');
  });
});
