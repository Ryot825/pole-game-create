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
const N = 300;
const pct = (f: () => boolean) => {
  seed = 1;
  let w = 0;
  for (let i = 0; i < N; i++) if (f()) w++;
  return Math.round((w / N) * 100);
};
const team = (id: string, st: string) => trainerTeam(TRAINERS[id], st).map((t) => createTakemon(t.species, t.level));
const C = createTakemon;
function catchSym(species: string, slv: number, starter: string, lv: number, balls = 5) {
  const bag: Record<string, number> = { takeball: balls };
  const b = new Battle([C(starter, lv)], [C(species, slv)], { kind: 'wild', playerName: 'x', bag, rng });
  for (let t = 0; t < 100 && !b.result; t++) {
    if (t < 2 || bag.takeball <= 0) b.turn({ type: 'move', index: bestMove(b) });
    else b.turn({ type: 'item', itemId: 'takeball' });
    if (b.needSwitch) break;
  }
  return b.result === 'caught' || b.result === 'win';
}
const evoOf = { rikumon: 'rikutokong', ritsumon: 'ritsukikong' } as const;

describe.each(['rikumon', 'ritsumon'] as const)('バランス（あいぼう: %s）', (st) => {
  const evo = evoOf[st];
  it('Lv6 なら 1ばんどうろの トレーナーに ほぼ かてる', () => {
    expect(pct(() => fight([C(st, 6)], team('route1-trainer2', st)))).toBeGreaterThan(90);
    expect(pct(() => fight([C(st, 6)], team('route1-trainer1', st)))).toBeGreaterThan(90);
  });

  it('キングりょうは Lv5 でも ボール 5 こで だいたい つかまえられる', () => {
    expect(pct(() => catchSym('kingryou', 9, st, 5))).toBeGreaterThan(55);
  });

  it('あらぞうは あいぼう 1 たいでも Lv13 と きずぐすり 3 こで だいたい かてる（りつもんでも むずかしすぎない）', () => {
    expect(pct(() => fight([C(evo, 13)], team('gym-leader-1', st), 3))).toBeGreaterThan(80);
  });

  it('キングりょうと きずぐすりが あれば あらぞうに かてる', () => {
    expect(pct(() => fight([C(evo, 13), C('kingryou', 12)], team('gym-leader-1', st), 3))).toBeGreaterThan(85);
  });

  it('Lv15 なら 2ばんどうろの トレーナーに ほぼ かてる', () => {
    for (const id of ['route2-trainer1', 'route2-trainer2', 'route2-trainer3']) expect(pct(() => fight([C(evo, 15)], team(id, st))), id).toBeGreaterThan(80);
  });

  it('コタローは ボール 5 こで だいたい つかまえられる', () => {
    expect(pct(() => catchSym('kotarou', 14, evo, 15))).toBeGreaterThan(55);
  });

  // にがてを おぎなう なかま（りくもん → コタロー、りつもん → ほむらん）
  const helper = st === 'rikumon' ? 'kotarou' : 'homuran';

  it('すみやきジムの トレーナーは ひとりでは きびしいが、なかまが いれば かてる', () => {
    for (const id of ['gym2-trainer1', 'gym2-trainer2']) {
      expect(pct(() => fight([C(evo, 17)], team(id, st))), id).toBeLessThan(30);
      expect(pct(() => fight([C(evo, 17), C(helper, 16)], team(id, st))), id).toBeGreaterThan(85);
    }
  });

  it('Lv20 の 3 体 なら あらごんに かてる', () => {
    expect(pct(() => fight([C(evo, 20), C(helper, 19), C('kingryou', 19)], team('gym2-leader', st)))).toBeGreaterThan(80);
  });

  it('あらごんは あいぼうの にがてな タイプで くる', () => {
    const myType = SPECIES[st].type;
    for (const t of team('gym2-leader', st)) expect(typeEffectiveness(SPECIES[t.species].type, myType), t.species).toBe(2);
  });

  it('あらごんは ひとりでは きびしい（さいごの ボスらしさ）', () => {
    expect(pct(() => fight([C(evo, 17)], team('gym2-leader', st)))).toBeLessThan(30);
  });

  it('Lv23 なら 3ばんどうろの トレーナーに ほぼ かてる', () => {
    for (const id of ['route3-trainer1', 'route3-trainer2', 'route3-trainer3']) expect(pct(() => fight([C(evo, 23)], team(id, st))), id).toBeGreaterThan(80);
  });

  it('どうくつの トレーナーは なかまが いれば かてる', () => {
    expect(pct(() => fight([C(evo, 22), C(helper, 21)], team('cave-trainer1', st)))).toBeGreaterThan(80);
  });

  it('RTドラゴン（Lv20）は いいたけボール 8 こで そこそこ つかまえられる', () => {
    const bag: Record<string, number> = {};
    const tryCatch = () => {
      bag['good-ball'] = 8;
      const b = new Battle([C(evo, 22)], [C('rtdragon', 20)], { kind: 'wild', playerName: 'x', bag, rng });
      for (let t = 0; t < 100 && !b.result; t++) {
        if (t < 2 || bag['good-ball'] <= 0) b.turn({ type: 'move', index: bestMove(b) });
        else b.turn({ type: 'item', itemId: 'good-ball' });
        if (b.needSwitch) break;
      }
      return b.result === 'caught';
    };
    expect(pct(tryCatch)).toBeGreaterThan(40);
  });

  it('しおさいジムの トレーナーは なかまが いれば かてる', () => {
    for (const id of ['gym3-trainer1', 'gym3-trainer2']) expect(pct(() => fight([C(evo, 25), C(helper, 24)], team(id, st))), id).toBeGreaterThan(90);
  });

  it('Lv27 の 3 体 なら あらなみに かてる、ひとりでは かてない', () => {
    expect(pct(() => fight([C(evo, 27), C(helper, 26), C('kingryou', 26)], team('gym3-leader', st)))).toBeGreaterThan(80);
    expect(pct(() => fight([C(evo, 27), C(helper, 26), C('rtdragon', 27)], team('gym3-leader', st)))).toBeGreaterThan(90);
    expect(pct(() => fight([C(evo, 27)], team('gym3-leader', st)))).toBeLessThan(10);
  });

  // どろぼうだん〜いかずちジム（てもちは あいぼう・にがてを おぎなう なかま・RTドラゴン）
  const P = (lv: number) => [C(evo, lv), C(helper, lv - 1), C('rtdragon', lv - 1)];

  it('しおさいタウンの どろぼうには Lv28 なら かてる', () => {
    expect(pct(() => fight([C(evo, 28)], team('thief-1', st)))).toBeGreaterThan(80);
  });

  it('4ばんどうろ・アジトの したっぱは なかまが いれば かてる', () => {
    for (const id of ['route4-trainer1', 'route4-trainer2']) expect(pct(() => fight([C(evo, 28), C(helper, 27)], team(id, st))), id).toBeGreaterThan(85);
    for (const id of ['hideout-grunt1', 'hideout-grunt2', 'hideout-grunt3', 'hideout-grunt4'])
      expect(pct(() => fight([C(evo, 29), C(helper, 28)], team(id, st))), id).toBeGreaterThan(85);
  });

  it('ボス クロマルは Lv31 の 3 体なら かてる、ひとりでは かてない', () => {
    expect(pct(() => fight(P(31), team('thief-boss', st)))).toBeGreaterThan(70);
    expect(pct(() => fight([C(evo, 31)], team('thief-boss', st)))).toBeLessThan(10);
  });

  it('うずしおの うみの トレーナーは なかまが いれば かてる', () => {
    for (const id of ['sea-trainer1', 'sea-trainer2']) expect(pct(() => fight([C(evo, 31), C(helper, 30)], team(id, st))), id).toBeGreaterThan(80);
  });

  it('うずしおジム：トレーナーは なかまと、あらいそは Lv34 の 3 体なら かてる', () => {
    for (const id of ['islandgym-trainer1', 'islandgym-trainer2']) expect(pct(() => fight([C(evo, 32), C(helper, 31)], team(id, st))), id).toBeGreaterThan(85);
    expect(pct(() => fight(P(34), team('islandgym-leader', st)))).toBeGreaterThan(75);
    expect(pct(() => fight([C(evo, 34)], team('islandgym-leader', st)))).toBeLessThan(10);
  });

  it('いかずちジム（5 つめ）：としおの のこり 3 たいは へいきん Lv37、ぱんまん・かえんりょう いりの Lv42 で 8 わり、Lv44 で ほぼ かてる', () => {
    const rest = team('gym4-leader', st).slice(0, -1);
    expect(rest.reduce((n, t) => n + t.level, 0) / rest.length).toBe(37);
    for (const id of ['gym4-trainer1', 'gym4-trainer2']) expect(pct(() => fight([C(evo, 37), C(helper, 36)], team(id, st))), id).toBeGreaterThan(85);
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const w = pct(() => fight([C(third, 40), C('kaenryou', 39), C('rtdragon', 39)], team('gym4-leader', st)));
    expect(w).toBeGreaterThanOrEqual(30);
    expect(w).toBeLessThanOrEqual(70);
    // かえんりょう なしや、しんか まえだと もっと きびしい
    expect(pct(() => fight([C(third, 40), C(helper, 39), C('rtdragon', 39)], team('gym4-leader', st)))).toBeLessThan(w);
    expect(pct(() => fight(P(40), team('gym4-leader', st)))).toBeLessThan(w);
    // レベルを あげれば かてる
    expect(pct(() => fight([C(third, 42), C('kaenryou', 41), C('rtdragon', 41)], team('gym4-leader', st)))).toBeGreaterThan(75);
    expect(pct(() => fight([C(third, 44), C('kaenryou', 43), C('rtdragon', 43)], team('gym4-leader', st)))).toBeGreaterThan(95);
    expect(pct(() => fight([C(third, 40)], team('gym4-leader', st)))).toBeLessThan(10);
  });

  it('ごつごつジム（6 つめ・むずかしめ）：4 たい Lv46 では ほぼ まけ、Lv52 なら かちこせる', () => {
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const P = (lv: number) => [C(third, lv), C('kaenryou', lv - 1), C('rtdragon', lv - 1), C('iwatake', lv - 2)];
    expect(pct(() => fight(P(46), team('gym6-leader', st)))).toBeLessThan(20);
    expect(pct(() => fight(P(52), team('gym6-leader', st)))).toBeGreaterThan(55);
    expect(team('gym6-leader', st)).toHaveLength(5);
  });

  it('ゆきみジム（7 つめ・むずかしめ）：4 たい Lv52 では かちにくく、Lv58 なら かちこせる', () => {
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const P = (lv: number) => [C(third, lv), C('kaenryou', lv - 1), C('rtdragon', lv - 1), C('goroiwa', lv - 2)];
    expect(pct(() => fight(P(52), team('gym7-leader', st)))).toBeLessThan(45);
    expect(pct(() => fight(P(58), team('gym7-leader', st)))).toBeGreaterThan(60);
  });

  it('くろたけだんの クロマル と たけのみやこジム（8 つめ・むずかしめ）', () => {
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const P = (lv: number) => [C(third, lv), C('kaenryou', lv - 1), C('rtdragon', lv - 1), C('goroiwa', lv - 2), C('tsuraratake', lv - 2)];
    expect(pct(() => fight(P(62), team('kuromaru2', st)))).toBeLessThan(80);
    expect(pct(() => fight(P(66), team('kuromaru2', st)))).toBeGreaterThan(90);
    expect(pct(() => fight(P(62), team('gym8-leader', st)))).toBeLessThan(20);
    expect(pct(() => fight(P(70), team('gym8-leader', st)))).toBeGreaterThan(60);
    const t = team('gym8-leader', st);
    expect(t).toHaveLength(6);
    expect(t.at(-1)!.species).toBe('toshibu');
  });

  it('タケモンリーグ：してんのうは Lv78 では かちにくく Lv90 なら かちこせる。チャンピオンは Lv80 で ほぼ まけ、Lv90 で かちこせる', () => {
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const P = (lv: number) => [C(third, lv), C('kaenryou', lv - 1), C('rtdragon', lv - 1), C('goroiwa', lv - 2), C('tsuraratake', lv - 2), C('takequeen', lv - 2)];
    for (const id of ['elite1', 'elite2', 'elite3', 'elite4']) {
      expect(pct(() => fight(P(78), team(id, st), 5)), id).toBeLessThan(60);
      expect(pct(() => fight(P(90), team(id, st), 5)), id).toBeGreaterThan(65);
    }
    expect(pct(() => fight(P(80), team('champion', st), 5))).toBeLessThan(30);
    expect(pct(() => fight(P(90), team('champion', st), 5))).toBeGreaterThan(60);
    // エンペラーりょうと チャンピオンの エースの レベルの さは 7 くらい
    expect(team('champion', st).at(-1)!.level - team('emperor', st).at(-1)!.level).toBe(7);
    expect(team('champion', st).at(-1)!.species).toBe('maxdragon');
  });

  it('しんの くろまく エンペラーりょう（ゲームで いちばん つよい）：6 たい Lv76 では ほぼ まけ、Lv85 なら かちこせる', () => {
    const third = st === 'rikumon' ? 'rikupanman' : 'ritsupanman';
    const P = (lv: number) => [C(third, lv), C('kaenryou', lv - 1), C('rtdragon', lv - 1), C('goroiwa', lv - 2), C('tsuraratake', lv - 2), C('takequeen', lv - 2)];
    expect(pct(() => fight(P(76), team('emperor', st)))).toBeLessThan(20);
    expect(pct(() => fight(P(82), team('emperor', st)))).toBeGreaterThan(45);
    expect(pct(() => fight(P(85), team('emperor', st)))).toBeGreaterThan(75);
    const em = team('emperor', st);
    expect(em.at(-1)!.species).toBe('emperordragon');
    expect(em.map((t) => t.species)).not.toContain('goroiwa');
    const lv = (id: string) => Math.max(...team(id, st).map((t) => t.level));
    expect(lv('emperor')).toBeGreaterThan(lv('gym8-leader'));
  });

  it('エンペラードラゴンは さいきょう：ほのお・でんき・くさ・みずの つよい わざを つかう', () => {
    const total = (id: string) => Object.values(SPECIES[id].base).reduce((a, b) => a + b, 0);
    for (const id of Object.keys(SPECIES)) if (id !== 'emperordragon' && id !== 'esperada') expect(total('emperordragon'), id).toBeGreaterThan(total(id));
    const mv = C('emperordragon', 82).moves.map((m) => MOVES[m.id]);
    expect(new Set(mv.map((m) => m.type))).toEqual(new Set(['fire', 'electric', 'grass', 'water']));
    for (const m of mv) expect(m.power, m.id).toBeGreaterThanOrEqual(90);
  });

  it('としおの チームには クイーンひとが いる', () => {
    expect(team('gym4-leader', st).map((t) => t.species)).toContain('queenhito');
  });

  it('としおの さいごは さいきょうの タケモン としぶーで、ゲームで いちばん レベルが たかい', () => {
    const t = team('gym4-leader', st);
    expect(t.at(-1)!.species).toBe('toshibu');
    const maxOther = Math.max(...Object.keys(TRAINERS).filter((id) => id !== 'gym4-leader' && !TRAINERS[id].chapter).flatMap((id) => team(id, st).map((m) => m.level)));
    expect(t.at(-1)!.level).toBeGreaterThan(maxOther);
  });

  it('かえんりょう（Lv30）は どちらの あいぼうでも つかまえられる', () => {
    const best = Math.max(pct(() => catchSym('kaenryou', 30, evo, 31)), pct(() => catchSym('kaenryou', 30, st === 'rikumon' ? 'kotarou' : 'homuran', 31)));
    expect(best).toBeGreaterThan(40);
  });

  it('あらなみの チームには あいぼうの にがてな タケモンが まざる', () => {
    const myType = SPECIES[st].type;
    expect(team('gym3-leader', st).some((t) => typeEffectiveness(SPECIES[t.species].type, myType) === 2)).toBe(true);
  });
});

describe('トレーナーの チーム', () => {
  it('どうろの トレーナーは あいぼうの 弱点タイプを ださない', () => {
    const weakTo = { rikumon: ['fire'], ritsumon: ['grass', 'electric'] } as const;
    for (const id of ['route1-trainer1', 'route1-trainer2', 'route2-trainer1', 'route2-trainer2', 'route2-trainer3', 'route3-trainer1', 'route3-trainer2', 'route3-trainer3', 'route4-trainer1', 'route4-trainer2'])
      for (const st of ['rikumon', 'ritsumon'] as const)
        for (const t of team(id, st)) expect(weakTo[st] as readonly string[], `${id} ${t.species}`).not.toContain(SPECIES[t.species].type);
  });
});

describe('エピソード 4：りえの ぶか', () => {
  // でんどういり した くらいの チーム
  const P = (lv: number) => [C('rikudaiou', lv), C('sumidragon', lv), C('rtdragon', lv - 2), C('takeking', lv - 2), C('queenhito', lv - 2), C('takejack', lv - 2)];
  it('ぶか 1（サンド）：Lv100 では かちにくく、ちほうで そだてて Lv110 なら かちこせる', () => {
    expect(pct(() => fight(P(100), team('rieaide1', 'rikumon'), 5))).toBeLessThan(60);
    expect(pct(() => fight(P(105), team('rieaide1', 'rikumon'), 5))).toBeGreaterThan(50);
    expect(pct(() => fight(P(110), team('rieaide1', 'rikumon'), 5))).toBeGreaterThan(80);
  });
  it('ぶか 2（フレア）：エースが ぬすまれた 5 たいで Lv105 なら かちこせる', () => {
    expect(pct(() => fight(P(100).slice(1), team('rieaide2', 'rikumon'), 5))).toBeLessThan(60);
    expect(pct(() => fight(P(105).slice(1), team('rieaide2', 'rikumon'), 5))).toBeGreaterThan(55);
  });
  it('じょおう りえ：エースは エスパーあだ（さいごに でる・いちばん レベルが たかい）。Lv110 では ほぼ まけ、Lv120 なら かちこせる', () => {
    const t = team('rie', 'rikumon');
    expect(t).toHaveLength(6);
    expect(t.at(-1)!.species).toBe('esperada');
    expect(Math.max(...t.map((m) => m.level))).toBe(t.at(-1)!.level);
    expect(pct(() => fight(P(110), team('rie', 'rikumon'), 5))).toBeLessThan(20);
    expect(pct(() => fight(P(115), team('rie', 'rikumon'), 5))).toBeLessThan(50);
    expect(pct(() => fight(P(120), team('rie', 'rikumon'), 5))).toBeGreaterThan(55);
  });
  it('ぶか 3（アクア）：Lv103 では かちにくく、Lv110 なら かちこせる', () => {
    expect(pct(() => fight(P(100), team('rieaide3', 'rikumon'), 5))).toBeLessThan(45);
    expect(pct(() => fight(P(103), team('rieaide3', 'rikumon'), 5))).toBeLessThan(70);
    expect(pct(() => fight(P(110), team('rieaide3', 'rikumon'), 5))).toBeGreaterThan(75);
    expect(pct(() => fight(P(110).map((m) => (m.species === 'rikudaiou' ? C('ritsudaiou', 110) : m)), team('rieaide3', 'ritsumon'), 5))).toBeGreaterThan(55);
  });
});
