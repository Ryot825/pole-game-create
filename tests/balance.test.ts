import { describe, expect, it } from 'vitest';
import { Battle } from '../src/battle/engine';
import { createTakemon, TakemonInstance } from '../src/state/takemon';
import { TRAINERS, trainerTeam } from '../src/data/trainers';
import { MOVES } from '../src/data/moves';
import { SPECIES } from '../src/data/takemon';
import { typeEffectiveness } from '../src/data/types';

// くりかえし 同じ 結果に なるよう 乱数を 固定する
let seed = 1;
function rng(): number {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function bestMove(b: Battle): number {
  const me = b.player.mon; const foe = SPECIES[b.enemy.mon.species];
  let best = 0, score = -1;
  me.moves.forEach((m, i) => {
    const d = MOVES[m.id]; if (m.pp <= 0) return;
    const s = d.power * typeEffectiveness(d.type, foe.type) * (d.type === SPECIES[me.species].type ? 1.5 : 1) * (d.accuracy / 100);
    if (s > score) { score = s; best = i; }
  });
  return best;
}
// 倒れたら 有利な タケモンに こうたいする（倒れたとき）
function pickNext(party: TakemonInstance[], foe: string): number {
  let best = -1, sc = -9;
  party.forEach((p, i) => { if (p.hp <= 0) return; const s = typeEffectiveness(SPECIES[p.species].type, SPECIES[foe].type) - typeEffectiveness(SPECIES[foe].type, SPECIES[p.species].type) + p.level / 100; if (s > sc) { sc = s; best = i; } });
  return best;
}
function fight(party: TakemonInstance[], enemies: TakemonInstance[], potions = 0, kind: 'wild' | 'trainer' = 'trainer') {
  const bag: Record<string, number> = { potion: potions };
  const b = new Battle(party, enemies, { kind, playerName: 'x', bag, rng });
  for (let t = 0; t < 300 && !b.result; t++) {
    const me = b.player;
    if (bag.potion > 0 && me.mon.hp < me.stats.hp * 0.35) b.turn({ type: 'item', itemId: 'potion' });
    else b.turn({ type: 'move', index: bestMove(b) });
    if (b.enemyFainted) { b.enemyFainted = false; if (!b.result) b.sendNextEnemy('x'); }
    if (b.needSwitch) { const i = pickNext(party, b.enemy.mon.species); if (i < 0) break; b.sendOutAfterFaint(i); }
  }
  return b.result === 'win';
}
function catchKing(lv: number, starter: string, balls = 5) {
  const bag: Record<string, number> = { takeball: balls };
  const b = new Battle([createTakemon(starter, lv)], [createTakemon('kingryou', 9)], { kind: 'wild', playerName: 'x', bag, rng });
  for (let t = 0; t < 100 && !b.result; t++) {
    // 2 回 こうげきしてから ボール
    if (t < 2 || bag.takeball <= 0) b.turn({ type: 'move', index: bestMove(b) });
    else b.turn({ type: 'item', itemId: 'takeball' });
    if (b.needSwitch) break;
  }
  return b.result === 'caught' || b.result === 'win';
}
const N = 300;
const pct = (f: () => boolean) => {
  seed = 1;
  let w = 0;
  for (let i = 0; i < N; i++) if (f()) w++;
  return (w / N) * 100;
};
const team = (id: string, st: string) => trainerTeam(TRAINERS[id], st).map((t) => createTakemon(t.species, t.level));
const evoOf = { rikumon: 'rikutokong', ritsumon: 'ritsukikong' } as const;

describe.each(['rikumon', 'ritsumon'] as const)('バランス（あいぼう: %s）', (st) => {
  const evo = evoOf[st];
  it('Lv6 なら 1ばんどうろの トレーナーに ほぼ かてる', () => {
    expect(pct(() => fight([createTakemon(st, 6)], team('route1-trainer2', st)))).toBeGreaterThan(90);
    expect(pct(() => fight([createTakemon(st, 6)], team('route1-trainer1', st)))).toBeGreaterThan(90);
  });

  it('キングりょうは Lv5 でも ボール 5 こで だいたい つかまえられる', () => {
    expect(pct(() => catchKing(5, st))).toBeGreaterThan(55);
  });

  it('キングりょうを なかまに すれば ジムリーダー 1 回目に かてる', () => {
    expect(pct(() => fight([createTakemon(evo, 11), createTakemon('kingryou', 10)], team('gym-leader-1', st)))).toBeGreaterThan(85);
  });

  it('Lv15 の 3 体 なら ジムリーダー 2 回目に かてる', () => {
    const party = () => [createTakemon(evo, 15), createTakemon('kingryou', 14), createTakemon('koromon', 12)];
    expect(pct(() => fight(party(), team('gym-leader-2', st)))).toBeGreaterThan(85);
  });

  it('ジムリーダー 2 回目は ひとりでは きびしい（さいごの ボスらしさ）', () => {
    expect(pct(() => fight([createTakemon(evo, 13)], team('gym-leader-2', st)))).toBeLessThan(30);
  });
});

describe('トレーナーの チーム', () => {
  it('1ばんどうろの トレーナーは あいぼうの 弱点タイプを ださない', () => {
    const weakTo = { rikumon: 'fire', ritsumon: 'grass' } as const;
    for (const id of ['route1-trainer1', 'route1-trainer2'])
      for (const st of ['rikumon', 'ritsumon'] as const)
        for (const t of team(id, st)) expect(SPECIES[t.species].type).not.toBe(weakTo[st]);
  });
});
