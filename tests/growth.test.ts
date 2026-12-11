import { describe, expect, it } from 'vitest';
import { createTakemon, calcStats, expForLevel, MAX_LEVEL } from '../src/state/takemon';
import { addExp, evolve, expProgress, expReward, pendingEvolution, replaceMove, tryLearn } from '../src/state/growth';

describe('経験値とレベルアップ', () => {
  it('倒した相手のレベルが高いほど多くもらえる、トレーナー戦は 1.5 倍', () => {
    const lv3 = expReward(createTakemon('koromon', 3), 'wild');
    const lv6 = expReward(createTakemon('koromon', 6), 'wild');
    expect(lv6).toBeGreaterThan(lv3);
    expect(expReward(createTakemon('koromon', 6), 'trainer')).toBe(Math.floor(lv6 * 1.5));
  });

  it('必要な経験値を超えるとレベルが上がり、HP も増える', () => {
    const t = createTakemon('ritsumon', 5);
    const hp = t.hp;
    const ups = addExp(t, expForLevel(6) - t.exp);
    expect(ups).toHaveLength(1);
    expect(t.level).toBe(6);
    expect(t.hp).toBe(hp + (calcStats('ritsumon', 6).hp - calcStats('ritsumon', 5).hp));
    expect(ups[0].after.hp).toBeGreaterThan(ups[0].before.hp);
  });

  it('一度に何レベルも上がることがある', () => {
    const t = createTakemon('ritsumon', 5);
    const ups = addExp(t, expForLevel(10) - t.exp);
    expect(ups.map((u) => u.level)).toEqual([6, 7, 8, 9, 10]);
    expect(ups.find((u) => u.level === 9)?.newMoves).toEqual(['quick-attack']);
  });

  it('最大レベルより上がらない', () => {
    const t = createTakemon('koromon', MAX_LEVEL);
    expect(addExp(t, 99999)).toEqual([]);
    expect(t.level).toBe(MAX_LEVEL);
  });

  it('次のレベルまでの進み具合', () => {
    const t = createTakemon('koromon', 5);
    expect(expProgress(t)).toBe(0);
    t.exp += Math.floor((expForLevel(6) - expForLevel(5)) / 2);
    expect(expProgress(t)).toBeCloseTo(0.5, 1);
  });
});

describe('技を覚える', () => {
  it('空きがあれば覚える、同じ技は覚えない', () => {
    const t = createTakemon('ritsumon', 5); // 3 つ
    expect(tryLearn(t, 'quick-attack')).toBe('learned');
    expect(t.moves).toHaveLength(4);
    expect(tryLearn(t, 'quick-attack')).toBe('known');
  });
  it('4 つあるときは入れ替える', () => {
    const t = createTakemon('ritsumon', 9);
    expect(t.moves).toHaveLength(4);
    expect(tryLearn(t, 'bubble')).toBe('full');
    expect(replaceMove(t, 0, 'bubble')).toBe('tackle');
    expect(t.moves[0].id).toBe('bubble');
  });
});

describe('進化', () => {
  it('ひのたけ は Lv16 で ほむらん に進化する', () => {
    const t = createTakemon('hinotake', 15);
    expect(pendingEvolution(t)).toBeNull();
    addExp(t, expForLevel(16) - t.exp);
    expect(pendingEvolution(t)).toBe('homuran');
    t.hp -= 5;
    evolve(t, 'homuran');
    expect(t.species).toBe('homuran');
    expect(t.hp).toBe(calcStats('homuran', 16).hp - 5);
  });
  it('だい 4 しょう：しんか しなかった こ と さいごの すがたの さきの しんか', () => {
    expect(pendingEvolution(createTakemon('mogutake', 42))).toBe('doriltake');
    expect(pendingEvolution(createTakemon('raimei', 80))).toBe('raimeiou');
    expect(pendingEvolution(createTakemon('rikupanman', 104))).toBeNull();
    expect(pendingEvolution(createTakemon('rikupanman', 105))).toBe('rikudaiou');
    expect(pendingEvolution(createTakemon('tsuraratake', 110))).toBe('hyouzantake');
    // もう レベルを こえて いる こは つぎの レベルアップで しんか できる
    const m = createTakemon('kaenjishi', 99);
    expect(pendingEvolution(m)).toBe('goenjishi');
  });

  it('進化しないタケモンもいる', () => {
    expect(pendingEvolution(createTakemon('mogutake', 41))).toBeNull();
    expect(pendingEvolution(createTakemon('kingryou', 100))).toBeNull();
    expect(pendingEvolution(createTakemon('rtdragon', 50))).toBeNull();
  });

  it('あたらしい 進化（ころもん・はっぱね・しずくも・ぴりたけ・すみっこ・かわたけ）', () => {
    const evo: [string, string, number][] = [
      ['koromon', 'gorumon', 20], ['happane', 'oohappane', 22], ['shizukumo', 'amagumon', 22],
      ['piritake', 'inazumon', 24], ['sumikko', 'sumigon', 25], ['kawatake', 'takitake', 25],
    ];
    for (const [from, to, lv] of evo) {
      expect(pendingEvolution(createTakemon(from, lv - 1)), from).toBeNull();
      expect(pendingEvolution(createTakemon(from, lv)), from).toBe(to);
    }
  });

  it('りくもん・りつもんは Lv10 で 進化する', () => {
    expect(pendingEvolution(createTakemon('rikumon', 9))).toBeNull();
    expect(pendingEvolution(createTakemon('rikumon', 10))).toBe('rikutokong');
    expect(pendingEvolution(createTakemon('ritsumon', 10))).toBe('ritsukikong');
  });

  it('キングりょうは でんきタイプで 進化しない', () => {
    expect(pendingEvolution(createTakemon('kingryou', 30))).toBeNull();
  });

  it('はじめの ころは 野生を 2 回 倒すと レベルが 上がる', () => {
    const me = createTakemon('rikumon', 5);
    const foe = createTakemon('koromon', 3);
    addExp(me, expReward(foe, 'wild'));
    expect(me.level).toBe(5);
    addExp(me, expReward(foe, 'wild'));
    expect(me.level).toBe(6);
  });
});

describe('レベルの じょうげん', () => {
  it('としおに かてる Lv40 より うえまで そだてられる', async () => {
    const { TRAINERS } = await import('../src/data/trainers');
    const levels = (ts: typeof TRAINERS[string][]) => ts.flatMap((t) => [...t.team, ...Object.values(t.teamVs ?? {}).flat()].map((m) => m.level));
    const all = Object.values(TRAINERS);
    expect(MAX_LEVEL).toBeGreaterThanOrEqual(Math.max(...levels(all.filter((t) => t.chapter !== 3))) + 10);
    // タケモンリーグ（だい 3 しょう）も Lv100 まで そだてれば うわまわれる
    expect(MAX_LEVEL).toBeGreaterThanOrEqual(Math.max(...levels(all)) + 5);
    const t = createTakemon('rikutokong', 39);
    addExp(t, expForLevel(41) - t.exp);
    expect(t.level).toBe(41);
  });
});
