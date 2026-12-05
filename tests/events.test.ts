import { beforeEach, describe, expect, it } from 'vitest';
import { ENTER_SCRIPTS, NPC_SCRIPTS } from '../src/world/events';
import { gameState, newGame } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { MAPS } from '../src/world/maps';
import { TILES } from '../src/world/tiles';
import type { EventContext } from '../src/world/events';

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

// 会話を自動で読み進める（選択肢は最初の項目）
const seen: string[] = [];
/** 選択肢で えらぶ 番号（なければ 0） */
const picks: number[] = [];
dialog.subscribe((s) => {
  if (!s.open) return;
  seen.push(s.page);
  queueMicrotask(() => (dialog.isChoosing ? dialog.choose(picks.shift() ?? 0) : dialog.next()));
});

describe('ストーリーのイベント', () => {
  beforeEach(() => {
    newGame();
    seen.length = 0;
    picks.length = 0;
  });

  it('はかせから あいぼうを もらえる', async () => {
    let asked = 0;
    await NPC_SCRIPTS.prof(ctxOf({ chooseStarter: async () => (asked++, 'ritsumon') }), 'はかせ');
    expect(asked).toBe(1);
    expect(gameState.party[0].species).toBe('ritsumon');
    expect(gameState.party[0].level).toBe(5);
    expect(gameState.bag.takeball).toBe(5);
    expect(gameState.has('gotStarter')).toBe(true);
    expect(seen.some((p) => p.includes('りつもんは たけおの'))).toBe(true);
    expect(seen.some((p) => p.includes('たけおは たけボールを'))).toBe(true);
  });

  it('2 回目に話しかけても もう 1 体は もらえない', async () => {
    const ctx = ctxOf();
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    let asked = false;
    await NPC_SCRIPTS.prof(ctxOf({ chooseStarter: async () => ((asked = true), 'ritsumon') }), 'はかせ');
    expect(asked).toBe(false);
    expect(gameState.party).toHaveLength(1);
  });

  it('おかあさんの セリフが あいぼうを もらうと かわる', async () => {
    await NPC_SCRIPTS.mom(ctxOf({ chooseStarter: async () => 'rikumon' }), 'おかあさん');
    expect(seen.join()).toContain('けんきゅうじょ');
    seen.length = 0;
    gameState.receiveStarter('rikumon');
    await NPC_SCRIPTS.mom(ctxOf({ chooseStarter: async () => 'rikumon' }), 'おかあさん');
    expect(seen.join()).toContain('りくもん');
  });

  it('あらぞうに 1 回 かつと たけのこバッジ（エンディングは まだ）', async () => {
    gameState.receiveStarter('rikumon');
    const fought: string[] = [];
    let ended = 0;
    const ctx = ctxOf({ battleTrainer: async (id) => (fought.push(id), 'win'), ending: async () => void ended++ });
    await NPC_SCRIPTS['gym-leader'](ctx, 'あらぞう');
    expect(fought).toEqual(['gym-leader-1']);
    expect(gameState.badges).toEqual(['たけのこバッジ']);
    expect(ended).toBe(0);
    expect(seen.some((p) => p.includes('すみやきタウン'))).toBe(true);
    // 勝利フラグは バトル画面が 立てる
    gameState.set('beatGymLeader1');
    await NPC_SCRIPTS['gym-leader'](ctx, 'あらぞう');
    expect(fought).toHaveLength(1);
  });

  it('あらごんに かつと すみびバッジ（まだ エンディングでは ない）', async () => {
    gameState.receiveStarter('ritsumon');
    gameState.badges.push('たけのこバッジ');
    let ended = 0;
    await NPC_SCRIPTS['gym2-leader'](ctxOf({ ending: async () => void ended++ }), 'あらごん');
    expect(gameState.badges).toEqual(['たけのこバッジ', 'すみびバッジ']);
    expect(ended).toBe(0);
  });

  it('あらなみに かつと しおさいバッジ（まだ エンディングでは ない）', async () => {
    gameState.receiveStarter('rikumon');
    gameState.badges.push('たけのこバッジ', 'すみびバッジ');
    let ended = 0;
    await NPC_SCRIPTS['gym3-leader'](ctxOf({ ending: async () => void ended++ }), 'あらなみ');
    expect(gameState.badges).toEqual(['たけのこバッジ', 'すみびバッジ', 'しおさいバッジ']);
    expect(ended).toBe(0);
  });

  it('あらなみの あと しおさいタウンに どろぼうが あらわれ、かつと 4ばんどうろが ひらく', async () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatGym3Leader');
    const fought: string[] = [];
    const hidden: string[] = [];
    await ENTER_SCRIPTS.town4!(ctxOf({ battleTrainer: async (id) => (fought.push(id), 'win'), hideNpc: (id) => void hidden.push(id) }));
    expect(fought).toEqual(['thief-1']);
    expect(hidden.sort()).toEqual(['town4-thief', 'town4-thief2']);
    expect(gameState.has('beatThief1')).toBe(true);
    const gate = MAPS.town4.warps.find((w) => w.to === 'route4')!;
    expect(gate.requires).toBe('beatThief1');
    // 2 かいめは なにも おきない
    await ENTER_SCRIPTS.town4!(ctxOf({ battleTrainer: async (id) => (fought.push(id), 'win') }));
    expect(fought).toHaveLength(1);
  });

  it('どろぼうに まけたら もういちど おこる', async () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatGym3Leader');
    await ENTER_SCRIPTS.town4!(ctxOf({ battleTrainer: async () => 'lose' }));
    expect(gameState.has('beatThief1')).toBe(false);
  });

  it('あらなみに かつ まえは どろぼうは でない', async () => {
    gameState.receiveStarter('rikumon');
    const fought: string[] = [];
    await ENTER_SCRIPTS.town4!(ctxOf({ battleTrainer: async (id) => (fought.push(id), 'win') }));
    expect(fought).toEqual([]);
  });

  it('かぎばんに かつと カードキー、ボスに かつと うみたけ → つりびとに かえして おれい', async () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatGym3Leader');
    gameState.set('beatThief1');
    const stairs = MAPS.hideout1.warps.find((w) => w.to === 'hideout2')!;
    expect(stairs.requires).toBe('gotHideoutKey');
    await NPC_SCRIPTS['hideout-keyman'](ctxOf(), 'かぎばん');
    expect(gameState.has('gotHideoutKey')).toBe(true);
    const hidden: string[] = [];
    await NPC_SCRIPTS['thief-boss'](ctxOf({ hideNpc: (id) => void hidden.push(id) }), 'クロマル');
    expect(gameState.has('beatThiefBoss')).toBe(true);
    expect(hidden).toEqual(['thief-boss']);
    const balls = gameState.bag['good-ball'] ?? 0;
    await NPC_SCRIPTS['town4-fisher'](ctxOf(), 'つりびと');
    expect(gameState.has('returnedUmitake')).toBe(true);
    expect(gameState.bag['good-ball']).toBe(balls + 5);
  });

  it('アジトを クリア しなくても 4ばんどうろから いかずちシティへ いける', () => {
    const map = MAPS.route4;
    const rows = map.rows;
    const exit = map.warps.find((w) => w.to === 'town5')!;
    const always = map.npcs.filter((n) => !n.showIf && !n.hideIf);
    const seen = new Set(['1,9']);
    const q = [[1, 9]];
    while (q.length) {
      const [x, y] = q.shift()!;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, ch = rows[ny]?.[nx];
        if (!ch || seen.has(`${nx},${ny}`) || TILES[ch].blocking || always.some((n) => n.x === nx && n.y === ny)) continue;
        seen.add(`${nx},${ny}`); q.push([nx, ny]);
      }
    }
    expect(seen.has(`${exit.x},${exit.y}`)).toBe(true);
    expect(map.npcs.some((n) => n.hideIf === 'beatThiefBoss')).toBe(false);
  });

  it('つりびとに うみたけを かえすと ふねを もらえて、みなみの うみへ でられる', async () => {
    gameState.receiveStarter('rikumon');
    ['beatGym3Leader', 'beatThief1', 'beatThiefBoss'].forEach((f) => gameState.set(f as never));
    const dock = MAPS.town4.warps.find((w) => w.to === 'sea')!;
    expect(dock.requires).toBe('gotBoat');
    await NPC_SCRIPTS['town4-fisher'](ctxOf(), 'つりびと');
    expect(gameState.has('gotBoat')).toBe(true);
    expect(MAPS.sea.boat).toBe(true);
    expect(MAPS.sea.warps.some((w) => w.to === 'island')).toBe(true);
  });

  it('あらいそに かつと うずしおバッジ（4 つめ・まだ おわらない）', async () => {
    gameState.receiveStarter('rikumon');
    gameState.badges.push('たけのこバッジ', 'すみびバッジ', 'しおさいバッジ');
    let ended = 0;
    await NPC_SCRIPTS['islandgym-leader'](ctxOf({ ending: async () => void ended++ }), 'あらいそ');
    expect(gameState.badges[3]).toBe('うずしおバッジ');
    expect(ended).toBe(0);
  });

  it('としおは バッジ 4 つ（うずしおバッジ）が ないと たたかわない', async () => {
    gameState.receiveStarter('rikumon');
    const fought: string[] = [];
    await NPC_SCRIPTS['gym4-leader'](ctxOf({ battleTrainer: async (id) => (fought.push(id), 'win') }), 'としお');
    expect(fought).toEqual([]);
    expect(gameState.badges).toEqual([]);
  });

  it('としおに かつと いかずちバッジ（5 つめ）で エンディング', async () => {
    gameState.receiveStarter('ritsumon');
    gameState.badges.push('たけのこバッジ', 'すみびバッジ', 'しおさいバッジ', 'うずしおバッジ');
    gameState.set('beatIslandLeader');
    let ended = 0;
    await NPC_SCRIPTS['gym4-leader'](ctxOf({ ending: async () => void ended++ }), 'としお');
    expect(gameState.badges).toHaveLength(5);
    expect(gameState.badges[4]).toBe('いかずちバッジ');
    expect(ended).toBe(1);
  });

  it('あらなみに まけたら バッジも エンディングも なし', async () => {
    gameState.receiveStarter('rikumon');
    let ended = 0;
    await NPC_SCRIPTS['gym3-leader'](ctxOf({ battleTrainer: async () => 'lose', ending: async () => void ended++ }), 'あらなみ');
    expect(gameState.badges).toEqual([]);
    expect(ended).toBe(0);
  });

  it('すみやきタウンの ひがしは すみびバッジを もらうまで 通れない', () => {
    const exit = MAPS.town3.warps.find((w) => w.to === 'route3')!;
    expect(exit.requires).toBe('beatGym2Leader');
    expect(exit.blockedLines?.length).toBeGreaterThan(0);
  });

  it('どうくつに RTドラゴンが シンボルエンカウントで かくれて いる', () => {
    const map = MAPS.cave;
    const rt = map.npcs.find((n) => n.symbol?.species === 'rtdragon')!;
    expect(rt.symbol).toEqual({ species: 'rtdragon', level: 20, flag: 'metRTDragon' });
    // ふつうの ゆかの どこに たっても、RTドラゴンの へやは 画面（よこ ±6・たて ±7）に うつらない
    map.rows.forEach((r, y) => [...r].forEach((ch, x) => {
      if (ch !== 'u' && ch !== 'v') return;
      if (y >= 18) return; // かくし べやの なか
      expect(Math.abs(rt.x - x) > 6 || y + 7 < 18, `(${x},${y}) から 見える`).toBe(true);
    }));
  });

  it('RTドラゴンへは 見た目が かべの かくし通路を とおらないと いけない', () => {
    const map = MAPS.cave;
    const rt = map.npcs.find((n) => n.symbol?.species === 'rtdragon')!;
    const reach = (allowSecret: boolean) => {
      const seen = new Set(['1,10']);
      const q = [[1, 10]];
      while (q.length) {
        const [x, y] = q.shift()!;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, ch = map.rows[ny]?.[nx];
          if (!ch || seen.has(`${nx},${ny}`)) continue;
          if (ch === 'Y' ? !allowSecret : TILES[ch].blocking) continue;
          seen.add(`${nx},${ny}`); q.push([nx, ny]);
        }
      }
      return seen.has(`${rt.x},${rt.y - 1}`);
    };
    expect(reach(false)).toBe(false);
    expect(reach(true)).toBe(true);
    expect(TILES.Y.texture).toBe(TILES.U.texture);
  });

  it('ジムリーダーに まけたら バッジは もらえない', async () => {
    gameState.receiveStarter('rikumon');
    await NPC_SCRIPTS['gym-leader'](ctxOf({ battleTrainer: async () => 'lose' }), 'あらぞう');
    await NPC_SCRIPTS['gym2-leader'](ctxOf({ battleTrainer: async () => 'lose' }), 'あらごん');
    expect(gameState.badges).toEqual([]);
  });

  it('たけのこシティの ひがしは バッジを もらうまで 通れない', () => {
    const exit = MAPS.town2.warps.find((w) => w.to === 'route2')!;
    expect(exit.requires).toBe('beatGymLeader1');
    expect(exit.blockedLines?.length).toBeGreaterThan(0);
  });

  it('お店で たけボールを 買える', async () => {
    gameState.money = 2000;
    // たけボール → 1こ、たけボール → 5こ（たりない）、たけボール → 1こ、やめる
    picks.push(0, 0, 0, 1, 0, 0, 4);
    await NPC_SCRIPTS['shop1-clerk'](ctxOf(), 'てんいん');
    expect(picks).toHaveLength(0);
    expect(gameState.bag.takeball).toBe(2);
    expect(gameState.money).toBe(1200);
    expect(seen.some((p) => p.includes('たりない'))).toBe(true);
  });

  it('キングりょうは 村の ひだりしたから いける すみかに いる', () => {
    const exit = MAPS.town1.warps.find((w) => w.to === 'kinglair')!;
    expect(exit.x).toBe(0);
    expect(exit.y).toBe(MAPS.town1.rows.length - 2);
    expect(MAPS.town1.npcs.some((n) => n.symbol)).toBe(false);
    const king = MAPS.kinglair.npcs.find((n) => n.symbol)!;
    expect(king.symbol).toEqual({ species: 'kingryou', level: 9, flag: 'metKingRyou' });
    expect(MAPS.kinglair.warps.some((w) => w.to === 'town1')).toBe(true);
  });

  it('村の北の出口は あいぼうを もらうまで 通れない', () => {
    const exits = MAPS.town1.warps.filter((w) => w.to === 'route1');
    expect(exits.length).toBeGreaterThan(0);
    for (const w of exits) {
      expect(w.requires).toBe('gotStarter');
      expect(w.blockedLines?.length).toBeGreaterThan(0);
    }
  });

  it('スクリプトの住人・しらべる ばしょは すべて マップに ある', () => {
    const ids = Object.values(MAPS).flatMap((m) => [...m.npcs.map((n) => n.id), ...(m.inspects ?? []).map((i) => i.script)]);
    for (const id of Object.keys(NPC_SCRIPTS)) expect(ids).toContain(id);
  });

  it('いかずちじょうは バッジを 4 つ かべに はめるまで はいれない', async () => {
    const gate = MAPS.town5.warps.find((w) => w.to === 'gym4')!;
    expect(gate.requires).toBe('openedCastle');
    const spot = MAPS.town5.inspects!.find((i) => i.script === 'castle-panel')!;
    expect(MAPS.town5.rows[spot.y][spot.x]).toBe('J');
    // バッジ 3 つでは ひらかない
    gameState.receiveStarter('rikumon');
    gameState.badges.push('たけのこバッジ', 'すみびバッジ', 'しおさいバッジ');
    let refreshed = 0;
    await NPC_SCRIPTS['castle-panel'](ctxOf({ refreshTiles: () => void refreshed++ }), '');
    expect(gameState.has('openedCastle')).toBe(false);
    // 4 つめを もって「はい」で ひらく
    gameState.badges.push('うずしおバッジ');
    await NPC_SCRIPTS['castle-panel'](ctxOf({ refreshTiles: () => void refreshed++ }), '');
    expect(gameState.has('openedCastle')).toBe(true);
    expect(refreshed).toBe(1);
  });

  it('かべの まえに たって しらべられる', () => {
    for (const map of Object.values(MAPS)) for (const i of map.inspects ?? []) {
      expect(TILES[map.rows[i.y][i.x]].blocking, `${map.id} ${i.x},${i.y}`).toBe(true);
      expect(NPC_SCRIPTS[i.script], i.script).toBeDefined();
      const around = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => {
        const ch = map.rows[i.y + dy]?.[i.x + dx];
        return ch !== undefined && !TILES[ch].blocking;
      });
      expect(around).toBe(true);
    }
  });

  it('ジムリーダーに かったら バッジを もらって すぐ セーブする', async () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatGymLeader1');
    gameState.badges.push('たけのこバッジ');
    let saves = 0;
    let badgesAtSave: string[] = [];
    await NPC_SCRIPTS['gym2-leader'](ctxOf({ save: () => { saves++; badgesAtSave = [...gameState.badges]; } }), 'あらごん');
    expect(saves).toBe(1);
    expect(badgesAtSave).toContain('すみびバッジ');
  });
});

describe('ショップの スプレー', () => {
  it('どの ショップでも 100ぽ と 150ぽ の スプレーを うって いる', async () => {
    const { SHOP_STOCK } = await import('../src/world/events');
    expect(Object.keys(SHOP_STOCK).length).toBeGreaterThanOrEqual(5);
    for (const stock of Object.values(SHOP_STOCK)) expect(stock).toEqual(expect.arrayContaining(['spray-100', 'spray-150']));
  });
});

describe('ゆきみタウンの ゆきだるま と しんの くろまく', () => {
  beforeEach(() => newGame());

  it('ゆきだるまを うたの じゅんばん（ひがし → きた → にし）に しらべると ほこらが ひらく', async () => {
    const c = ctxOf();
    await NPC_SCRIPTS['snowman-east'](c, '');
    await NPC_SCRIPTS['snowman-west'](c, '');
    expect(gameState.has('openedIceShrine')).toBe(false);
    for (const w of ['east', 'north', 'south']) await NPC_SCRIPTS[`snowman-${w}`](c, '');
    expect(gameState.has('openedIceShrine')).toBe(false);
    for (const w of ['east', 'north', 'west']) await NPC_SCRIPTS[`snowman-${w}`](c, '');
    expect(gameState.has('openedIceShrine')).toBe(true);
  });

  it('キング・クイーン・ジャック・RTドラゴン ぜんぶと たたかうまで エンペラーりょうは あらわれない', async () => {
    const shown: string[] = [];
    const c = ctxOf({ showNpc: (id) => shown.push(id) });
    gameState.set('metTakeKing');
    gameState.set('metTakeQueen');
    gameState.set('metTakeJack');
    await ENTER_SCRIPTS.grove!(c);
    expect(gameState.has('emperorAppeared')).toBe(false);
    gameState.set('metRTDragon');
    await ENTER_SCRIPTS.grove!(c);
    expect(gameState.has('emperorAppeared')).toBe(true);
    expect(shown).toEqual(['emperor']);
  });

  it('エンペラーりょうに かつと しんの エンディング（3）', async () => {
    let chapter = 0;
    let fought = '';
    const c = ctxOf({ battleTrainer: async (id) => ((fought = id), 'win'), ending: async (ch) => void (chapter = ch ?? 0) });
    await NPC_SCRIPTS.emperor(c, 'エンペラーりょう');
    expect(fought).toBe('emperor');
    expect(gameState.has('beatEmperor')).toBe(true);
    expect(chapter).toBe(3);
  });
});
