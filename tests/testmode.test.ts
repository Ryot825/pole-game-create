import { describe, expect, it } from 'vitest';
import { gameState } from '../src/state/gameState';
import { saveGame, SaveStorage } from '../src/state/save';
import { isTestMode, startTestMode, testModeFromUrl, TEST_MODES } from '../src/state/testMode';
import { MAPS } from '../src/world/maps';
import { TILES } from '../src/world/tiles';

describe('テストモード（?test=blizzaleo）', () => {
  it('URL から よみとる（しらない なまえは むし）', () => {
    expect(testModeFromUrl('?test=blizzaleo')).toBe('blizzaleo');
    expect(testModeFromUrl('?test=nanika')).toBeNull();
    expect(testModeFromUrl('')).toBeNull();
  });

  it('こおりの みずうみ どうくつの いりぐちから、つよい てもちで はじまり、レポートは かかれない', () => {
    const data = new Map<string, string>();
    const st: SaveStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
    expect(isTestMode()).toBe(false);
    const pos = startTestMode('blizzaleo');
    expect(pos).toEqual(TEST_MODES.blizzaleo.start);
    const map = MAPS[pos.mapId];
    expect(TILES[map.rows[pos.y][pos.x]].blocking).toBe(false);
    expect(gameState.party).toHaveLength(6);
    expect(gameState.party.every((t) => t.level >= 118)).toBe(true);
    expect(gameState.has('beatAide2')).toBe(true);
    expect(gameState.has('beatAide3')).toBe(false);
    expect(gameState.has('iceSwitch')).toBe(false);
    expect(gameState.has('metBlizzaleo')).toBe(false);
    expect(isTestMode()).toBe(true);
    expect(saveGame(pos, st)).toBe(false);
    expect(data.size).toBe(0);
  });
});
