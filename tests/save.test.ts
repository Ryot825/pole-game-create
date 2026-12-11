import { beforeEach, describe, expect, it } from 'vitest';
import { gameState, newGame } from '../src/state/gameState';
import { fromSaveData, loadGame, peekSave, saveGame, SAVE_KEY, SaveStorage, toSaveData, safePosition } from '../src/state/save';
import { createTakemon } from '../src/state/takemon';
import { MAPS } from '../src/world/maps';
import { TILES } from '../src/world/tiles';

function memory(): SaveStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

const POS = { mapId: 'route1' as const, x: 5, y: 9, facing: 'down' as const };

describe('セーブ・ロード', () => {
  beforeEach(() => newGame());

  it('保存して 読み込むと 同じ 状態に もどる', () => {
    gameState.receiveStarter('ritsumon');
    gameState.party[0].level = 12;
    gameState.addTakemon(createTakemon('koromon', 4));
    gameState.money = 1234;
    gameState.set('beatGymLeader1');
    gameState.badges.push('たけのこバッジ');
    gameState.respawn = { mapId: 'center2', x: 5, y: 4, facing: 'up' };
    const st = memory();
    expect(saveGame(POS, st)).toBe(true);
    const before = toSaveData(gameState, POS, 0);

    newGame();
    expect(gameState.party).toHaveLength(0);
    const pos = loadGame(st);
    expect(pos).toEqual(POS);
    // ずかんの「みた」は かった ジムリーダーの タケモンで ふえる ことが ある
    const after = toSaveData(gameState, POS, 0);
    expect({ ...after, seen: [] }).toEqual({ ...before, seen: [] });
    expect(after.seen).toEqual(expect.arrayContaining(before.seen!));
    expect(gameState.has('beatGymLeader1')).toBe(true);
    expect(gameState.bag.takeball).toBe(5);
  });

  it('v1.11 の うずしおりゅう（いまは かえんりょう）と その わざが あっても よみこめる', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('kaenryou', 33));
    const d = JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0)));
    d.party[1].species = 'uzuryu';
    d.party[1].moves[0].id = 'whirlpool-strike';
    const r = fromSaveData(d);
    expect(r).not.toBeNull();
    expect(r!.state.party[1].species).toBe('kaenryou');
    expect(r!.state.party[1].moves[0].id).toBe('kaen-burst');
  });

  it('ふるい なまえ ひょうりゅう は たけクイーン に なおる（フラグも）', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('takequeen', 50));
    gameState.set('openedIceShrine');
    const d = JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0)));
    d.party[1].species = 'hyouryuu';
    d.flags.push('metHyouryuu');
    const r = fromSaveData(d);
    expect(r!.state.party[1].species).toBe('takequeen');
    expect(r!.state.has('metTakeQueen')).toBe(true);
  });

  it('ブリザードラゴンの セーブは ブリザレオに なる（v4.4.3 → v4.4.5）', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('blizzaleo', 110));
    const d = JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0)));
    d.party[1].species = 'blizzardragon';
    d.flags.push('metBlizzardragon');
    d.caught = ['rikumon', 'blizzardragon'];
    d.seen = ['rikumon', 'blizzardragon'];
    const r = fromSaveData(d);
    expect(r!.state.party[1].species).toBe('blizzaleo');
    expect(r!.state.has('metBlizzaleo')).toBe(true);
    expect(r!.state.caught.has('blizzaleo')).toBe(true);
    expect(r!.state.seen.has('blizzaleo')).toBe(true);
  });

  it('保存した あとの 変更は 保存データに 影響しない', () => {
    gameState.receiveStarter('rikumon');
    const st = memory();
    saveGame(POS, st);
    gameState.party[0].level = 30;
    expect(peekSave(st)!.party[0].level).toBe(5);
  });

  it('保存データが ない・壊れていると 読み込まない', () => {
    const st = memory();
    expect(peekSave(st)).toBeNull();
    expect(loadGame(st)).toBeNull();
    st.setItem(SAVE_KEY, '{こわれた');
    expect(loadGame(st)).toBeNull();
    st.setItem(SAVE_KEY, JSON.stringify({ version: 1, position: { mapId: 'nowhere', x: 0, y: 0, facing: 'up' }, party: [] }));
    expect(loadGame(st)).toBeNull();
  });

  it('知らない タケモンや 道具は 取りのぞく', () => {
    const raw = toSaveData(gameState, POS, 0);
    raw.box = [{ species: 'unknown', level: 3, exp: 0, hp: 1, moves: [] }, createTakemon('koromon', 3)];
    raw.bag = { takeball: 3, 'mystery-item': 9 };
    const r = fromSaveData(JSON.parse(JSON.stringify(raw)))!;
    expect(r.state.box).toHaveLength(1);
    expect(r.state.bag).toEqual({ takeball: 3 });
  });

  it('保存先が 使えなくても こわれない', () => {
    const broken: SaveStorage = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }, removeItem: () => {} };
    expect(saveGame(POS, broken)).toBe(false);
    expect(peekSave(broken)).toBeNull();
    expect(saveGame(POS, null)).toBe(false);
  });
});

describe('マップでの 道具・買い物・ならびかえ', () => {
  beforeEach(() => newGame());

  it('きずぐすりで HPが 回復し、1こ へる', () => {
    const t = gameState.receiveStarter('rikumon');
    gameState.addItem('potion', 2);
    const max = t.hp;
    t.hp = 3;
    expect(gameState.useHealItem('potion', t)).toBe(Math.min(20, max - 3));
    expect(t.hp).toBe(Math.min(max, 23));
    expect(gameState.bag.potion).toBe(1);
  });

  it('HPが まんたん・ひんし・道具なし では 使えない', () => {
    const t = gameState.receiveStarter('rikumon');
    gameState.addItem('potion', 1);
    expect(gameState.useHealItem('potion', t)).toBe(0);
    t.hp = 0;
    expect(gameState.useHealItem('potion', t)).toBe(0);
    t.hp = 1;
    expect(gameState.useHealItem('takeball', t)).toBe(0);
    expect(gameState.bag.potion).toBe(1);
  });

  it('おかねが たりれば 買える', () => {
    gameState.money = 2000;
    expect(gameState.buy('takeball', 6)).toBe(false);
    expect(gameState.buy('takeball', 3)).toBe(true);
    expect(gameState.money).toBe(800);
    expect(gameState.bag.takeball).toBe(3);
  });

  it('せんとうに する と 先頭に くる', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('koromon', 3));
    gameState.moveToFront(1);
    expect(gameState.party.map((t) => t.species)).toEqual(['koromon', 'rikumon']);
  });
});

describe('お金', () => {
  beforeEach(() => newGame());

  it('全滅すると おかねが 4 ぶんの 1 へる', async () => {
    gameState.money = 2000;
    expect(gameState.blackout()).toBe(500);
    expect(gameState.money).toBe(1500);
  });

  it('野生の タケモンに かつと レベル×100えん', async () => {
    const { wildMoney } = await import('../src/state/growth');
    expect(wildMoney(createTakemon('koromon', 3))).toBe(300);
  });
});

describe('マップが かわった あとの つづきから', () => {
  it('竹の 中に セーブして いたら ちかくの 立てる マスへ うごく', () => {
    // むかしの 2ばんどうろの いずみ への みち（いまは 竹やぶ）
    const p = safePosition({ mapId: 'route2', x: 13, y: 1, facing: 'up' });
    expect(p.mapId).toBe('route2');
    expect(['T', '~', 'S']).not.toContain(MAPS.route2.rows[p.y][p.x]);
  });

  it('fromSaveData でも なおる（そとの マスでも）', () => {
    newGame();
    gameState.party.push(createTakemon('rikumon', 5));
    const data = toSaveData(gameState, { mapId: 'route2', x: 40, y: 3, facing: 'up' });
    const r = fromSaveData(JSON.parse(JSON.stringify(data)))!;
    const { x, y } = r.position;
    expect(TILES[MAPS.route2.rows[y][x]].blocking).toBe(false);
  });

  it('立てる マスなら そのまま', () => {
    expect(safePosition({ mapId: 'route2', x: 5, y: 10, facing: 'right' })).toEqual({ mapId: 'route2', x: 5, y: 10, facing: 'right' });
  });

  it('どの マップの どの マスでも 立てる マスが 見つかる', () => {
    for (const [id, map] of Object.entries(MAPS)) {
      map.rows.forEach((r, y) => [...r].forEach((_, x) => {
        const p = safePosition({ mapId: id as keyof typeof MAPS, x, y, facing: 'down' });
        expect(TILES[map.rows[p.y][p.x]].blocking, `${id} (${x},${y})`).toBe(false);
      }));
    }
  });
});

describe('v1.4 からの ひきつぎ', () => {
  it('うみたけを かえして いたら ふねを もって いる', () => {
    newGame();
    gameState.party.push(createTakemon('rikumon', 30));
    gameState.set('returnedUmitake');
    const r = fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, { mapId: 'town4', x: 5, y: 10, facing: 'down' }))))!;
    expect(r.state.has('gotBoat')).toBe(true);
  });
});

describe('バッジの なおし', () => {
  beforeEach(() => newGame());

  it('あらごんに かったのに すみびバッジが ない セーブは、よみこむと バッジが もどる', () => {
    gameState.receiveStarter('rikumon');
    ['beatGymLeader1', 'beatGym2Leader', 'beatGym3Leader'].forEach((f) => gameState.set(f as never));
    gameState.badges.push('しおさいバッジ', 'たけのこバッジ');
    const r = fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0))))!;
    expect(r.state.badges).toEqual(['たけのこバッジ', 'すみびバッジ', 'しおさいバッジ']);
  });

  it('おなじ バッジは ふえない', () => {
    gameState.set('beatGymLeader1');
    gameState.badges.push('たけのこバッジ', 'たけのこバッジ');
    gameState.syncBadges();
    expect(gameState.badges).toEqual(['たけのこバッジ']);
  });
});

describe('ボックス', () => {
  beforeEach(() => newGame());
  it('あずけて ひきだせる', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('koromon', 5));
    expect(gameState.deposit(1)).toBe(true);
    expect(gameState.party).toHaveLength(1);
    expect(gameState.box.map((t) => t.species)).toEqual(['koromon']);
    expect(gameState.withdraw(0)).toBe(true);
    expect(gameState.party.map((t) => t.species)).toEqual(['rikumon', 'koromon']);
    expect(gameState.box).toHaveLength(0);
  });
  it('さいごの 1 たいや、げんきな タケモンが いなく なる ときは あずけられない', () => {
    gameState.receiveStarter('rikumon');
    expect(gameState.deposit(0)).toBe(false);
    gameState.addTakemon(createTakemon('koromon', 5));
    gameState.party[1].hp = 0;
    expect(gameState.deposit(0)).toBe(false);
    expect(gameState.deposit(1)).toBe(true);
  });
  it('てもちが 6 たいなら ひきだせない、7 たいめは ボックスへ', () => {
    gameState.receiveStarter('rikumon');
    for (let i = 0; i < 6; i++) gameState.addTakemon(createTakemon('koromon', 5));
    expect(gameState.party).toHaveLength(6);
    expect(gameState.box).toHaveLength(1);
    expect(gameState.withdraw(0)).toBe(false);
  });
  it('ボックスは セーブ される', () => {
    gameState.receiveStarter('rikumon');
    gameState.addTakemon(createTakemon('koromon', 5));
    gameState.deposit(1);
    const r = fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0))))!;
    expect(r.state.box.map((t) => t.species)).toEqual(['koromon']);
  });
  it('すべての かいふくセンターに ボックスが ある', () => {
    for (const m of Object.values(MAPS).filter((x) => x.name === 'タケモンかいふくセンター')) expect(m.inspects?.some((i) => i.script === 'box-pc'), m.id).toBe(true);
  });
});

describe('タケよけスプレー', () => {
  beforeEach(() => newGame());
  it('100ぽ・150ぽ の スプレーが ある', async () => {
    const { ITEMS } = await import('../src/data/items');
    expect(ITEMS['spray-100'].spraySteps).toBe(100);
    expect(ITEMS['spray-150'].spraySteps).toBe(150);
  });
  it('つかうと その ほすう だけ きいて、きれた ときに しらせる', () => {
    gameState.addItem('spray-100', 2);
    expect(gameState.useSpray('spray-100')).toBe(true);
    expect(gameState.bag['spray-100']).toBe(1);
    expect(gameState.sprayLeft).toBe(100);
    // きいて いる あいだは もう 1 つ つかえない
    expect(gameState.useSpray('spray-100')).toBe(false);
    let ended = 0;
    for (let i = 0; i < 100; i++) if (gameState.stepSpray()) ended = i + 1;
    expect(ended).toBe(100);
    expect(gameState.sprayLeft).toBe(0);
    expect(gameState.stepSpray()).toBe(false);
  });
  it('もって いない スプレーや ほかの どうぐは つかえない', () => {
    expect(gameState.useSpray('spray-150')).toBe(false);
    gameState.addItem('potion', 1);
    expect(gameState.useSpray('potion')).toBe(false);
  });
  it('のこり ほすうは セーブ される', () => {
    gameState.receiveStarter('rikumon');
    gameState.addItem('spray-150', 1);
    gameState.useSpray('spray-150');
    gameState.stepSpray();
    const r = fromSaveData(JSON.parse(JSON.stringify(toSaveData(gameState, POS, 0))))!;
    expect(r.state.sprayLeft).toBe(149);
  });
});
