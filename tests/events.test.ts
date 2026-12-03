import { beforeEach, describe, expect, it } from 'vitest';
import { NPC_SCRIPTS } from '../src/world/events';
import { gameState, newGame } from '../src/state/gameState';
import { dialog } from '../src/ui/dialog';
import { MAPS } from '../src/world/maps';

// 会話を自動で読み進める（選択肢は最初の項目）
const seen: string[] = [];
dialog.subscribe((s) => {
  if (!s.open) return;
  seen.push(s.page);
  queueMicrotask(() => (dialog.isChoosing ? dialog.choose(0) : dialog.next()));
});

describe('ストーリーのイベント', () => {
  beforeEach(() => {
    newGame();
    seen.length = 0;
  });

  it('はかせから あいぼうを もらえる', async () => {
    let asked = 0;
    await NPC_SCRIPTS.prof({ chooseStarter: async () => (asked++, 'ritsumon') }, 'はかせ');
    expect(asked).toBe(1);
    expect(gameState.party[0].species).toBe('ritsumon');
    expect(gameState.party[0].level).toBe(5);
    expect(gameState.bag.takeball).toBe(5);
    expect(gameState.has('gotStarter')).toBe(true);
    expect(seen.some((p) => p.includes('りつもんは たけおの'))).toBe(true);
    expect(seen.some((p) => p.includes('たけおは たけボールを'))).toBe(true);
  });

  it('2 回目に話しかけても もう 1 体は もらえない', async () => {
    const ctx = { chooseStarter: async () => 'rikumon' };
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    let asked = false;
    await NPC_SCRIPTS.prof({ chooseStarter: async () => ((asked = true), 'ritsumon') }, 'はかせ');
    expect(asked).toBe(false);
    expect(gameState.party).toHaveLength(1);
  });

  it('おかあさんの セリフが あいぼうを もらうと かわる', async () => {
    await NPC_SCRIPTS.mom({ chooseStarter: async () => 'rikumon' }, 'おかあさん');
    expect(seen.join()).toContain('けんきゅうじょ');
    seen.length = 0;
    gameState.receiveStarter('rikumon');
    await NPC_SCRIPTS.mom({ chooseStarter: async () => 'rikumon' }, 'おかあさん');
    expect(seen.join()).toContain('りくもん');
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
