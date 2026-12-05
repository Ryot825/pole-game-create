import { describe, expect, it } from 'vitest';
import { memoryLinkPair } from '../src/net/link';
import { buildRecord, exchangeRecords, sanitizeRecord } from '../src/net/record';
import { PvpSession } from '../src/net/session';
import { GameState } from '../src/state/gameState';
import { createTakemon } from '../src/state/takemon';

function player(starter: 'rikumon' | 'ritsumon', lv: number) {
  const gs = new GameState();
  gs.starter = starter;
  gs.party = [createTakemon(starter, lv), createTakemon('koromon', 5)];
  gs.box = [createTakemon('koromon', 3), createTakemon('piritake', 7)];
  gs.set('beatGymLeader1');
  gs.syncBadges();
  return gs;
}

describe('ともだちの きろく（みるだけ）', () => {
  it('じぶんの きろくを つくる', () => {
    const r = buildRecord(player('rikumon', 12), 'たけのこシティ');
    expect(r).toMatchObject({ starter: 'rikumon', badges: ['たけのこバッジ'], kinds: 3, place: 'たけのこシティ', cleared: false });
    expect(r.party).toEqual([{ species: 'rikumon', level: 12 }, { species: 'koromon', level: 5 }]);
    expect(r.box).toHaveLength(2);
  });

  it('おたがいの きろくを おくりあえる', async () => {
    const [la, lb] = memoryLinkPair();
    const a = buildRecord(player('rikumon', 12), '1ばんどうろ');
    const b = buildRecord(player('ritsumon', 20), 'すみやきタウン');
    const [ra, rb] = await Promise.all([exchangeRecords(la, a), exchangeRecords(lb, b)]);
    expect(ra).toEqual(b);
    expect(rb).toEqual(a);
  });

  it('へんな データは すてる', () => {
    const r = sanitizeRecord({
      starter: 'pikachu',
      badges: ['たけのこバッジ', 'にせバッジ', 1, 'たけのこバッジ'],
      party: [{ species: 'rikumon', level: 999 }, { species: 'nope', level: 5 }, { species: 'koromon', level: 4 }, null, ...Array(20).fill({ species: 'koromon', level: 2 })],
      box: 'x',
      place: 'あ'.repeat(100),
      cleared: 'yes',
    })!;
    expect(r.starter).toBeNull();
    expect(r.badges).toEqual(['たけのこバッジ']);
    expect(r.party[0]).toEqual({ species: 'koromon', level: 4 });
    expect(r.party.length).toBeLessThanOrEqual(6);
    expect(r.box).toEqual([]);
    expect(r.place.length).toBe(20);
    expect(r.cleared).toBe(false);
    expect(sanitizeRecord(null)).toBeNull();
  });

  it('かたほうが たいせん・かたほうが きろく だと どちらも とまらずに おわる', async () => {
    const [la, lb] = memoryLinkPair();
    const s = new PvpSession(la, 'a');
    const r = await Promise.allSettled([s.start([createTakemon('rikumon', 10)]), exchangeRecords(lb, buildRecord(player('rikumon', 5), 'x'))]);
    expect(r.map((x) => x.status)).toEqual(['rejected', 'rejected']);
    expect((r[0] as PromiseRejectedResult).reason.message).toBe('mode');
    expect((r[1] as PromiseRejectedResult).reason.message).toBe('mode');
  });

  it('バージョンが ちがうと うけとらない', async () => {
    const [la, lb] = memoryLinkPair();
    lb.send({ t: 'record', v: 'old', rec: {} });
    await expect(exchangeRecords(la, buildRecord(player('rikumon', 5), 'x'))).rejects.toThrow('version');
  });
});
