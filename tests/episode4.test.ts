import { beforeEach, describe, expect, it } from 'vitest';
import { gameState, newGame } from '../src/state/gameState';
import { fromSaveData, toSaveData } from '../src/state/save';
import { calcStats, createTakemon, expForLevel, MAX_LEVEL } from '../src/state/takemon';
import { addExp } from '../src/state/growth';
import { battleTeam, TRAINERS, trainerTeam } from '../src/data/trainers';
import { buildRecord, sanitizeRecord } from '../src/net/record';

const pos = { mapId: 'town1' as const, x: 5, y: 5, facing: 'down' as const };
const roundTrip = () => fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, pos))))!.state;

describe('だい 4 しょう：MAX レベル 150', () => {
  beforeEach(() => newGame());
  it('Lv100 より うえに あがり、150 で とまる', () => {
    expect(MAX_LEVEL).toBe(150);
    const m = createTakemon('kingryou', 100);
    addExp(m, expForLevel(101) - m.exp);
    expect(m.level).toBe(101);
    addExp(m, expForLevel(200));
    expect(m.level).toBe(150);
    expect(calcStats('kingryou', 150).hp).toBeGreaterThan(calcStats('kingryou', 100).hp);
  });
  it('ともだちの きろくで Lv150 も よめる・でんどういりの かいすう', () => {
    gameState.receiveStarter('rikumon');
    gameState.party[0].level = 150;
    gameState.hallCount = 3;
    const r = sanitizeRecord(JSON.parse(JSON.stringify(buildRecord(gameState, 'x'))))!;
    expect(r.party[0].level).toBe(150);
    expect(r.hall).toBe(3);
  });
});

describe('さいせん', () => {
  it('でんどういり の あとは してんのう・チャンピオンが Lv+5', () => {
    for (const id of ['elite1', 'elite2', 'elite3', 'elite4', 'champion']) {
      const a = trainerTeam(TRAINERS[id], 'rikumon');
      const b = battleTeam(TRAINERS[id], 'rikumon', true);
      expect(b.map((t) => t.level)).toEqual(a.map((t) => t.level + 5));
      expect(battleTeam(TRAINERS[id], 'rikumon', false)).toEqual(a);
    }
    // ほかの トレーナーは かわらない
    expect(battleTeam(TRAINERS['gym8-leader'], 'rikumon', true)).toEqual(trainerTeam(TRAINERS['gym8-leader'], 'rikumon'));
  });
});

describe('セーブ：でんどういり の かいすう と ぬすまれた タケモン', () => {
  beforeEach(() => newGame());
  it('hallCount が のこる。まえの セーブで でんどういり ずみ なら 1', () => {
    gameState.hallCount = 2;
    expect(roundTrip().hallCount).toBe(2);
    newGame();
    gameState.set('beatChampion');
    expect(roundTrip().hallCount).toBe(1);
  });
  it('いちばん レベルが たかい こを ぬすみ、セーブに のこり、かえって くる', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('kingryou', 90));
    gameState.addTakemon(createTakemon('koromon', 20));
    const s = gameState.stealStrongest()!;
    expect(s.species).toBe('kingryou');
    expect(gameState.party.map((m) => m.species)).toEqual(['rikumon', 'koromon']);
    expect(gameState.stealStrongest()).toBeNull(); // 2 かいめは ぬすまない
    const back = roundTrip();
    expect(back.stolen?.species).toBe('kingryou');
    const r = back.returnStolen()!;
    expect(r.to).toBe('party');
    expect(back.party.at(-1)!.species).toBe('kingryou');
    expect(back.stolen).toBeUndefined();
  });
  it('てもちが 1 たい なら ぬすまない。6 たい なら ボックスへ かえる', () => {
    gameState.receiveStarter('rikumon');
    expect(gameState.stealStrongest()).toBeNull();
    for (let i = 0; i < 5; i++) gameState.addTakemon(createTakemon('koromon', 10));
    gameState.stealStrongest();
    gameState.addTakemon(createTakemon('koromon', 10));
    expect(gameState.returnStolen()!.to).toBe('box');
  });
});

import { SPECIES as SP } from '../src/data/takemon';
import { MOVES as MV } from '../src/data/moves';
describe('エスパーあだ', () => {
  it('いちばん つよい・4 つの ちがう タイプの わざ', () => {
    const total = (id: string) => Object.values(SP[id].base).reduce((a, b) => a + b, 0);
    for (const id of Object.keys(SP)) if (id !== 'esperada') expect(total('esperada'), id).toBeGreaterThan(total(id));
    const last4 = SP.esperada.learnset.slice(-4).map((l) => MV[l.move].type);
    expect(new Set(last4).size).toBe(4);
  });
});
