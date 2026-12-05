import { describe, expect, it } from 'vitest';
import { Battle, calcDamage, captureChance, stageMultiplier } from '../src/battle/engine';
import { MOVES } from '../src/data/moves';
import { createTakemon } from '../src/state/takemon';
import { ENCOUNTERS, rollEncounter } from '../src/world/encounters';
import { SPECIES } from '../src/data/takemon';

/** 決まった値を順に返す乱数 */
const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};
const texts = (ev: { type: string; text?: string }[]) => ev.filter((e) => e.type === 'text').map((e) => e.text);

describe('ダメージ計算', () => {
  const atk = { level: 10, atk: 20, type: 'water' };
  it('タイプ一致・効果ばつぐんで大きくなる', () => {
    const normal = calcDamage(atk, { def: 20, type: 'normal' }, MOVES['water-gun'], seq(0.5, 1)).damage;
    const strong = calcDamage(atk, { def: 20, type: 'fire' }, MOVES['water-gun'], seq(0.5, 1)).damage;
    const weak = calcDamage(atk, { def: 20, type: 'grass' }, MOVES['water-gun'], seq(0.5, 1)).damage;
    expect(strong).toBeGreaterThan(normal);
    expect(weak).toBeLessThan(normal);
  });
  it('最低でも 1 ダメージ', () => {
    expect(calcDamage({ level: 1, atk: 1, type: 'water' }, { def: 999, type: 'normal' }, MOVES.tackle, seq(0.5, 0)).damage).toBe(1);
  });
  it('能力ランク', () => {
    expect(stageMultiplier(0)).toBe(1);
    expect(stageMultiplier(1)).toBe(1.5);
    expect(stageMultiplier(-1)).toBeCloseTo(2 / 3);
  });
});

describe('捕獲', () => {
  it('HP が減るほど捕まえやすい', () => {
    expect(captureChance(45, 1, 20)).toBeGreaterThan(captureChance(45, 20, 20));
    expect(captureChance(255, 20, 20)).toBeCloseTo(1 / 3);
  });
});

describe('Battle', () => {
  const setup = (rng: () => number, bag: Record<string, number> = {}) => {
    const party = [createTakemon('ritsumon', 5)];
    const enemy = createTakemon('koromon', 3);
    return { party, enemy, battle: new Battle(party, [enemy], { kind: 'wild', playerName: 'たけお', bag, rng }) };
  };

  it('技を使うと相手の HP と自分の PP が減る', () => {
    const { battle, enemy, party } = setup(seq(0.5));
    const before = enemy.hp;
    const pp = party[0].moves[0].pp;
    const ev = battle.turn({ type: 'move', index: 0 });
    expect(enemy.hp).toBeLessThan(before);
    expect(party[0].moves[0].pp).toBe(pp - 1);
    expect(texts(ev)[0]).toContain('りつもんの');
  });

  it('相手を倒すと勝ち', () => {
    const { battle, enemy } = setup(seq(0.5));
    enemy.hp = 1;
    const ev = battle.turn({ type: 'move', index: 0 });
    expect(battle.result).toBe('win');
    expect(texts(ev).some((t) => t?.includes('たおれた'))).toBe(true);
  });

  it('全員倒れると負け', () => {
    // 乱数 0.1：相手は 1 番目の技（たいあたり）を選び、命中する
    const { battle, party } = setup(seq(0.1));
    party[0].hp = 1;
    // こちらは ダメージのない しっぽをふる を使い、相手の攻撃で倒れる
    for (let i = 0; i < 5 && !battle.result; i++) battle.turn({ type: 'move', index: 1 });
    expect(battle.result).toBe('lose');
  });

  it('たけボールで捕まえる', () => {
    const bag = { takeball: 2 };
    const { battle, enemy } = setup(seq(0), bag);
    const ev = battle.turn({ type: 'item', itemId: 'takeball' });
    expect(battle.result).toBe('caught');
    expect(battle.caught).toBe(enemy);
    expect(bag.takeball).toBe(1);
    expect(ev.find((e) => e.type === 'ball')).toEqual({ type: 'ball', shakes: 3, caught: true });
  });

  it('ボールが最後の 1 こなら袋から消える', () => {
    const bag: Record<string, number> = { takeball: 1 };
    const { battle } = setup(seq(0.999), bag);
    battle.turn({ type: 'item', itemId: 'takeball' });
    expect(battle.result).toBeNull();
    expect(bag.takeball).toBeUndefined();
  });

  it('トレーナー戦ではボールも逃げるも使えない', () => {
    const party = [createTakemon('ritsumon', 5)];
    const b = new Battle(party, [createTakemon('koromon', 3)], { kind: 'trainer', playerName: 'たけお', bag: { takeball: 1 }, rng: seq(0) });
    b.turn({ type: 'run' });
    b.turn({ type: 'item', itemId: 'takeball' });
    expect(b.result).toBeNull();
  });

  it('素早いほうは必ず逃げられる', () => {
    const { battle } = setup(seq(0.99));
    battle.turn({ type: 'run' });
    expect(battle.result).toBe('run');
  });

  it('倒れたら次のタケモンを出せる', () => {
    const party = [createTakemon('ritsumon', 5), createTakemon('koromon', 5)];
    const b = new Battle(party, [createTakemon('koromon', 6)], { kind: 'wild', playerName: 'たけお', bag: {}, rng: seq(0.1) });
    party[0].hp = 1;
    for (let i = 0; i < 5 && !b.needSwitch; i++) b.turn({ type: 'move', index: 1 });
    expect(b.needSwitch).toBe(true);
    expect(b.result).toBeNull();
    b.sendOutAfterFaint(1);
    expect(b.playerIndex).toBe(1);
    expect(b.needSwitch).toBe(false);
  });

  it('きずぐすりで回復（満タンなら使えない）', () => {
    const bag = { potion: 2 };
    const { battle, party } = setup(seq(0.5), bag);
    battle.turn({ type: 'item', itemId: 'potion' });
    expect(bag.potion).toBe(2);
    party[0].hp = 1;
    battle.turn({ type: 'item', itemId: 'potion' });
    expect(bag.potion).toBe(1);
    expect(party[0].hp).toBeGreaterThan(1);
  });
});

describe('野生の出現', () => {
  it('出現テーブルのタケモンとレベルが正しい', () => {
    for (const slot of ENCOUNTERS.route1!) {
      expect(SPECIES[slot.species]).toBeDefined();
      expect(slot.minLevel).toBeLessThanOrEqual(slot.maxLevel);
    }
    expect(ENCOUNTERS.route1!.reduce((s, e) => s + e.weight, 0)).toBe(100);
  });
  it('確率を超えれば出ない、下回れば出る', () => {
    expect(rollEncounter('route1', seq(0.5))).toBeNull();
    expect(rollEncounter('route1', seq(0, 0, 0))).toEqual({ species: 'koromon', level: 2 });
    expect(rollEncounter('town1', seq(0))).toBeNull();
  });
});

describe('トレーナー戦', () => {
  it('相手が倒れると次のタケモンが出てきて、全員倒すと勝ち', () => {
    const party = [createTakemon('ritsumon', 20)];
    const enemies = [createTakemon('koromon', 2), createTakemon('hinotake', 2)];
    const b = new Battle(party, enemies, { kind: 'trainer', playerName: 'たけお', bag: {}, rng: seq(0.5) });
    enemies[0].hp = 1;
    b.turn({ type: 'move', index: 0 });
    expect(b.enemyFainted).toBe(true);
    expect(b.result).toBeNull();
    const ev = b.sendNextEnemy('ミニスカート アヤ');
    expect(ev[0]).toMatchObject({ type: 'text' });
    expect(b.enemy.mon).toBe(enemies[1]);
    b.enemyFainted = false;
    enemies[1].hp = 1;
    b.turn({ type: 'move', index: 0 });
    expect(b.result).toBe('win');
  });

  it('トレーナーは効果ばつぐんの技を選びやすい', () => {
    const party = [createTakemon('rikumon', 5)];
    const enemy = createTakemon('hinotake', 10); // ひのこ・なきごえ
    const b = new Battle(party, [enemy], { kind: 'trainer', playerName: 'たけお', bag: {}, rng: seq(0.1) });
    const ev = b.turn({ type: 'move', index: 1 });
    expect(ev.some((e) => e.type === 'text' && e.text.includes('ひのこ'))).toBe(true);
  });
});

describe('いれかえた タケモンにも けいけんち', () => {
  const opts = { kind: 'trainer' as const, playerName: 'x', bag: {}, rng: seq(0.5) };
  it('だして いれかえた タケモンも もらえる（いまの タケモンが さいしょ）', () => {
    const party = [createTakemon('rikumon', 10), createTakemon('koromon', 10), createTakemon('happane', 10)];
    const b = new Battle(party, [createTakemon('koromon', 5), createTakemon('koromon', 5)], opts);
    expect(b.expTakers).toEqual([0]);
    b.turn({ type: 'switch', partyIndex: 1 });
    expect(b.expTakers).toEqual([1, 0]);
  });
  it('たおれた タケモンは もらえない', () => {
    const party = [createTakemon('rikumon', 10), createTakemon('koromon', 10)];
    const b = new Battle(party, [createTakemon('koromon', 5)], opts);
    b.turn({ type: 'switch', partyIndex: 1 });
    party[0].hp = 0;
    expect(b.expTakers).toEqual([1]);
  });
  it('つぎの あいてが でたら、いま でて いる タケモン だけから やりなおし', () => {
    const party = [createTakemon('rikumon', 10), createTakemon('koromon', 10)];
    const b = new Battle(party, [createTakemon('koromon', 5), createTakemon('koromon', 5)], opts);
    b.turn({ type: 'switch', partyIndex: 1 });
    b.enemies[0].hp = 0;
    b.sendNextEnemy('x');
    expect(b.expTakers).toEqual([1]);
  });
});
