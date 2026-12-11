import { beforeEach, describe, expect, it } from 'vitest';
import { DIR_VECTORS, Direction } from '../src/input/direction';
import { MAPS, MapId, npcPresent } from '../src/world/maps';
import { driftPath, slideMove } from '../src/world/movement';
import { ENTER_SCRIPTS, NPC_SCRIPTS } from '../src/world/events';
import type { EventContext } from '../src/world/events';
import { gameState, newGame } from '../src/state/gameState';
import type { StoryFlag } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { TRAINERS } from '../src/data/trainers';
import { ENCOUNTERS } from '../src/world/encounters';
import { TELEPORT_SPOTS } from '../src/world/teleport';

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
