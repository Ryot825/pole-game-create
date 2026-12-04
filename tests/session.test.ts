import { describe, expect, it } from 'vitest';
import { memoryLinkPair } from '../src/net/link';
import { PvpSession } from '../src/net/session';
import { createTakemon } from '../src/state/takemon';
import type { PvpSide } from '../src/battle/pvp';

const C = createTakemon;

/** ひとりぶんの プレイヤー（てきとうに わざを えらぶ） */
async function bot(s: PvpSession, party: ReturnType<typeof C>[], giveUpAt = -1) {
  await s.start(party);
  const b = s.battle;
  let turn = 0;
  while (!b.result) {
    if (turn++ === giveUpAt) {
      s.giveUp();
      return 'gaveup';
    }
    const acts = await s.exchange({ type: 'move', index: turn % b.active[s.me].mon.moves.length });
    if (!acts) return 'opp-gaveup';
    b.turn(acts);
    if (b.needReplace.a || b.needReplace.b) {
      const r = await s.exchangeReplace(b.parties[s.me].findIndex((_, i) => b.canSwitchTo(s.me, i)));
      if (!r) return 'opp-gaveup';
      b.replace(r);
    }
  }
  return b.result;
}

describe('つうしん たいせんの やりとり', () => {
  it('ふたりとも おなじ しょうしゃに なる', async () => {
    for (let k = 0; k < 5; k++) {
      const [la, lb] = memoryLinkPair();
      const A = new PvpSession(la, 'a');
      const B = new PvpSession(lb, 'b');
      const [ra, rb] = await Promise.all([
        bot(A, [C('rikutokong', 30), C('kotarou', 28)]),
        bot(B, [C('ritsukikong', 31), C('homuran', 29), C('mogutake', 20)]),
      ]);
      expect(ra).toBe(rb);
      expect(['a', 'b', 'draw']).toContain(ra);
      for (const side of ['a', 'b'] as PvpSide[]) expect(A.battle.parties[side].map((t) => t.hp)).toEqual(B.battle.parties[side].map((t) => t.hp));
    }
  });

  it('こうさん すると あいてに つたわる', async () => {
    const [la, lb] = memoryLinkPair();
    const [ra, rb] = await Promise.all([bot(new PvpSession(la, 'a'), [C('rikumon', 50)], 1), bot(new PvpSession(lb, 'b'), [C('ritsumon', 50)])]);
    expect(ra).toBe('gaveup');
    expect(rb).toBe('opp-gaveup');
  });

  it('きれたら まちを やめる', async () => {
    const [la, lb] = memoryLinkPair();
    const A = new PvpSession(la, 'a');
    const B = new PvpSession(lb, 'b');
    await Promise.all([A.start([C('rikumon', 10)]), B.start([C('ritsumon', 10)])]);
    const p = A.exchange({ type: 'move', index: 0 });
    lb.close();
    await expect(p).rejects.toThrow('closed');
  });
});
