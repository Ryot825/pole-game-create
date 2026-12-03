import { describe, expect, it } from 'vitest';
import { TRAINERS } from '../src/data/trainers';
import { SPECIES } from '../src/data/takemon';
import { MAPS } from '../src/world/maps';
import { rollEncounter } from '../src/world/encounters';

describe('トレーナー', () => {
  it('チームの タケモンは すべて 存在する', () => {
    for (const t of Object.values(TRAINERS)) {
      expect(t.team.length).toBeGreaterThan(0);
      for (const m of t.team) expect(SPECIES[m.species]).toBeDefined();
      expect(t.reward).toBeGreaterThan(0);
    }
  });

  it('マップの トレーナーは 定義されている', () => {
    for (const map of Object.values(MAPS)) for (const n of map.npcs) if (n.trainer) expect(TRAINERS[n.trainer]).toBeDefined();
  });

  it('2 つめの ジムリーダー（あらごん）は 1 つめ（あらぞう）より つよい', () => {
    const max = (id: string) => Math.max(...TRAINERS[id].team.map((m) => m.level));
    expect(max('gym2-leader')).toBeGreaterThan(max('gym-leader-1'));
    expect(TRAINERS['gym2-leader'].team.length).toBeGreaterThan(TRAINERS['gym-leader-1'].team.length);
  });

  it('ジムリーダーに 1 回 勝つと 草むらの タケモンが つよくなる', () => {
    let i = 0;
    const rng = () => [0, 0.5, 0.5][i++ % 3];
    const weak = rollEncounter('route1', rng)!;
    i = 0;
    const strong = rollEncounter('route1', rng, true)!;
    expect(strong.level).toBeGreaterThan(weak.level);
  });
});
