import { describe, expect, it } from 'vitest';
import { GAME_WIDTH, MAX_GAME_HEIGHT, MIN_GAME_HEIGHT, computeGameHeight } from '../src/config/layout';
import { SPRITES, validatePixelArt } from '../src/gfx/pixelArt';

describe('computeGameHeight（画面の縦の長さ）', () => {
  it('iPhone の縦長画面に合わせる', () => {
    // iPhone 14 の安全領域内 390×763
    expect(computeGameHeight(390, 763)).toBe(Math.round((GAME_WIDTH * 763) / 390));
  });
  it('極端な比率は上限・下限で抑える', () => {
    expect(computeGameHeight(1000, 500)).toBe(MIN_GAME_HEIGHT);
    expect(computeGameHeight(100, 1000)).toBe(MAX_GAME_HEIGHT);
  });
});

describe('ドット絵データ', () => {
  for (const [key, art] of Object.entries(SPRITES)) {
    // タケモンは 32×32、それ以外（人・タイル）は 16×16
    const size = key.startsWith('takemon-') ? 32 : 16;
    it(`${key} は ${size}×${size} で色の定義もそろっている`, () => {
      expect(validatePixelArt(art)).toBeNull();
      expect(art.rows.length).toBe(size);
      expect(art.rows[0].length).toBe(size);
    });
  }
});
