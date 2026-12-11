import { beforeEach, describe, expect, it } from 'vitest';
import { SPECIES, SPECIES_LIST } from '../src/data/takemon';
import { gameState, newGame } from '../src/state/gameState';
import { fromSaveData, toSaveData } from '../src/state/save';
import { createTakemon } from '../src/state/takemon';
import { commonComplete, dexCount, dexEntries, evolutionChain, habitat, masterComplete } from '../src/state/dex';
import { NPC_SCRIPTS } from '../src/world/events';
import { dialog } from '../src/ui/dialog';

const pages: string[] = [];
dialog.subscribe((s) => {
  if (!s.open) return;
  pages.push(s.page);
  queueMicrotask(() => (dialog.isChoosing ? dialog.choose(0) : dialog.next()));
});
const ctx = { chooseStarter: async () => 'rikumon', battleTrainer: async () => 'win' as const, ending: async () => {}, hideNpc: () => {}, showNpc: () => {}, moveNpc: async () => {}, refreshTiles: () => {}, save: () => {} };
const pos = { mapId: 'town1' as const, x: 5, y: 5, facing: 'down' as const };

describe('タケモンずかん', () => {
  beforeEach(() => {
    newGame();
    pages.length = 0;
  });

  it('ばんごうは いっぱん 1〜59 → じゅんでんせつ 60〜65 → でんせつ 66〜71 → レア 72〜74', () => {
    expect(SPECIES_LIST.map((s) => s.no)).toEqual(Array.from({ length: 74 }, (_, i) => i + 1));
    const names = (c: Parameters<typeof dexEntries>[0]) => dexEntries(c).map((s) => s.id);
    expect(names('common')).toHaveLength(59);
    expect(names('sub')).toEqual(['kingryou', 'kotarou', 'kaenryou', 'queenhito', 'baketake', 'sunaryou']);
    expect(names('legend')).toEqual(['rtdragon', 'takeking', 'takequeen', 'takejack', 'esperada', 'blizzardragon']);
    expect(names('rare')).toEqual(['toshibu', 'emperordragon', 'maxdragon']);
    expect(names('common').slice(0, 4)).toEqual(['rikumon', 'rikutokong', 'rikupanman', 'rikudaiou']);
    // しんかは となりあう ばんごう
    for (const s of SPECIES_LIST) if (s.evolvesTo) expect(SPECIES[s.evolvesTo.species].no, s.id).toBe(s.no + 1);
  });

  it('いっぱん・レアは トレーナーが だしても「みた」。じゅんでんせつ・でんせつは ？？？ の まま', () => {
    gameState.meetInBattle('koromon');
    gameState.meetInBattle('toshibu');
    gameState.meetInBattle('queenhito');
    gameState.meetInBattle('takeking');
    expect([...gameState.seen].sort()).toEqual(['koromon', 'toshibu']);
    // シンボルを たおす と みた
    gameState.markSeen('takeking');
    expect(gameState.seen.has('takeking')).toBe(true);
    expect(gameState.caught.has('takeking')).toBe(false);
  });

  it('つかまえる・もらう と つかまえた', () => {
    gameState.receiveStarter('ritsumon');
    gameState.addTakemon(createTakemon('queenhito', 70));
    expect(gameState.caught.has('ritsumon')).toBe(true);
    expect(gameState.caught.has('queenhito')).toBe(true);
    expect(dexCount(gameState, 'sub')).toEqual({ seen: 1, caught: 1, total: 6 });
  });

  it('セーブに のこる。まえの セーブは てもち・ボックス・たおした シンボルから うめる', () => {
    gameState.markSeen('koromon');
    gameState.receiveStarter('rikumon');
    const d = JSON.parse(JSON.stringify(toSaveData(gameState, pos)));
    const back = fromSaveData(d)!.state;
    expect([...back.caught]).toEqual(['rikumon']);
    expect(back.seen.has('koromon')).toBe(true);
    delete d.seen;
    delete d.caught;
    d.box = [createTakemon('kotarou', 20)];
    d.flags.push('metTakeKing');
    const old = fromSaveData(d)!.state;
    expect([...old.caught].sort()).toEqual(['kotarou', 'rikumon']);
    expect(old.seen.has('takeking')).toBe(true);
    expect(old.caught.has('takeking')).toBe(false);
  });

  it('ロードすると これまでに かった トレーナー・しんかまえ も「みた」に なる（じゅんでんせつは ？？？ の まま）', () => {
    gameState.receiveStarter('rikumon');
    gameState.set('beatRouteTrainer1');
    gameState.set('beatGym8Leader');
    gameState.addTakemon(createTakemon('homuran', 30));
    const d = JSON.parse(JSON.stringify(toSaveData(gameState, pos)));
    d.seen = [];
    const st = fromSaveData(d)!.state;
    for (const id of ['koromon', 'shizukumo', 'goroiwa', 'inazumon', 'takitake', 'oohappane', 'toshibu', 'hinotake']) expect(st.seen.has(id), id).toBe(true);
    expect(st.seen.has('queenhito')).toBe(false);
    expect(st.seen.has('tsuraratake')).toBe(false); // りつもんの ひと むけの チーム
    expect(st.caught.has('hinotake')).toBe(false);
  });

  it('すんでいる ところ と しんか', () => {
    for (const s of SPECIES_LIST) {
      expect(habitat(s.id).length, s.id).toBeGreaterThan(0);
      expect(evolutionChain(s.id)).toContain(s.id);
    }
    expect(evolutionChain('rikupanman').map((id) => SPECIES[id].name)).toEqual(['りくもん', 'りくとーこんぐ', 'りくぱんまん', 'りくだいおう']);
  });

  it('はかせ：いっぱん ぜんぶで しょうじょう と ハイパーたけボール 10 こ（1 かいだけ）', async () => {
    gameState.receiveStarter('rikumon');
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    expect(gameState.has('dexCommonReward')).toBe(false);
    for (const s of dexEntries('common')) gameState.markCaught(s.id);
    expect(commonComplete(gameState)).toBe(true);
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    expect(gameState.has('dexCommonReward')).toBe(true);
    expect(gameState.bag['hyper-ball']).toBe(10);
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    expect(gameState.bag['hyper-ball']).toBe(10);
  });

  it('はかせ：じゅんでんせつ・でんせつも ぜんぶで タケモンマスター（レアは いらない）', async () => {
    gameState.receiveStarter('rikumon');
    for (const s of SPECIES_LIST) if (s.category !== 'rare') gameState.markCaught(s.id);
    expect(masterComplete(gameState)).toBe(true);
    await NPC_SCRIPTS.prof(ctx, 'はかせ');
    expect(gameState.has('takemonMaster')).toBe(true);
    expect(pages.some((p) => p.includes('タケモンマスター'))).toBe(true);
  });
});
