import { gameState, newGame, StoryFlag } from './gameState';
import { createTakemon } from './takemon';
import type { SavePosition } from './save';

/**
 * ためしに あそぶ ための モード（URL の さいごに ?test=blizzaleo）。
 * こおりの みずうみ どうくつの いりぐちから はじまる。レポートは かかれない（ふだんの セーブは そのまま）。
 */
export const TEST_MODES: Record<string, { start: SavePosition; label: string }> = {
  blizzaleo: { start: { mapId: 'icelake', x: 13, y: 13, facing: 'up' }, label: 'ブリザレオ' },
};

let active: string | null = null;

/** テストモード中か（レポートを かかない） */
export function isTestMode(): boolean {
  return active !== null;
}

/** URL から テストモードを よみとる */
export function testModeFromUrl(search: string = typeof location !== 'undefined' ? location.search : ''): string | null {
  const id = new URLSearchParams(search).get('test');
  return id && id in TEST_MODES ? id : null;
}

/** テストモードの じょうたいを つくって、はじまる ばしょを かえす */
export function startTestMode(id: string): SavePosition {
  active = id;
  newGame();
  const s = gameState;
  s.receiveStarter('rikumon');
  s.party[0] = createTakemon('rikudaiou', 120);
  for (const sp of ['sumidragon', 'rtdragon', 'takeking', 'queenhito', 'takejack']) s.addTakemon(createTakemon(sp, 118));
  const flags: StoryFlag[] = ['gotStarter', 'beatChampion', 'gotTeleport', 'gotBoat', 'heardRie', 'beatAide1', 'stoleMon', 'beatAide2'];
  for (const f of flags) s.set(f);
  s.money = 50000;
  s.addItem('hyper-ball', 30);
  s.addItem('max-potion', 10);
  s.addItem('max-revive', 5);
  s.addItem('pp-restore', 5);
  for (const t of s.party) s.markCaught(t.species);
  return TEST_MODES[id].start;
}
