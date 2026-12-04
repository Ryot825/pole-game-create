import { beforeEach, describe, expect, it } from 'vitest';
import { NPC_SCRIPTS } from '../src/world/events';
import { gameState, newGame } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { MAPS } from '../src/world/maps';
import type { EventContext } from '../src/world/events';

function ctxOf(over: Partial<EventContext> = {}): EventContext {
  return {
    chooseStarter: async () => 'rikumon',
    battleTrainer: async () => 'win',
    ending: async () => {},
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

  it('あらなみに かつと しおさいバッジで エンディング', async () => {
    gameState.receiveStarter('rikumon');
    gameState.badges.push('たけのこバッジ', 'すみびバッジ');
    let ended = 0;
    await NPC_SCRIPTS['gym3-leader'](ctxOf({ ending: async () => void ended++ }), 'あらなみ');
    expect(gameState.badges).toEqual(['たけのこバッジ', 'すみびバッジ', 'しおさいバッジ']);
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
    const rt = MAPS.cave.npcs.find((n) => n.symbol?.species === 'rtdragon')!;
    expect(rt.symbol).toEqual({ species: 'rtdragon', level: 26, flag: 'metRTDragon' });
    // どうくつの みちの どこからも 画面（よこ ±6・たて ±7）に うつらない
    const rows = MAPS.cave.rows;
    const main = [[1, 10], [5, 3], [12, 3], [20, 3], [20, 8], [24, 8], [27, 8], [27, 4], [28, 4]];
    for (const [x, y] of main) expect(Math.abs(rt.x - x) > 6 || Math.abs(rt.y - y) > 7, `(${x},${y})`).toBe(true);
    expect(rows[rt.y][rt.x]).toBe('u');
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
    gameState.money = 1000;
    // たけボール → 1こ、たけボール → 5こ（たりない）、たけボール → 1こ、やめる
    picks.push(0, 0, 0, 1, 0, 0, 2);
    await NPC_SCRIPTS['shop1-clerk'](ctxOf(), 'てんいん');
    expect(picks).toHaveLength(0);
    expect(gameState.bag.takeball).toBe(2);
    expect(gameState.money).toBe(600);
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

  it('スクリプトの住人は すべて マップに いる', () => {
    const ids = Object.values(MAPS).flatMap((m) => m.npcs.map((n) => n.id));
    for (const id of Object.keys(NPC_SCRIPTS)) expect(ids).toContain(id);
  });
});
