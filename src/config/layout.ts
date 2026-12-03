/**
 * 画面レイアウトの定数。
 *
 * 内部解像度は横 720px 固定。縦は端末の縦横比に合わせて決める（iPhone の縦長画面を無駄なく使うため）。
 * 画面の下部をタッチ操作パッド、上部をゲーム画面（マップ／バトル）として使う。
 */
export const GAME_WIDTH = 720;
export const MIN_GAME_HEIGHT = 1120;
export const MAX_GAME_HEIGHT = 1600;

/** 下部の操作パッド領域の高さ */
export const PAD_AREA_HEIGHT = 440;

/** マップの 1 マスのドット数 */
export const TILE_SIZE = 16;
/** マップを何倍で表示するか（16px × 4 = 64px / マス） */
export const WORLD_ZOOM = 4;

export const FONT_FAMILY =
  '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif';

/** 表示領域（px）の縦横比から内部解像度の高さを求める */
export function computeGameHeight(viewWidth: number, viewHeight: number): number {
  if (viewWidth <= 0 || viewHeight <= 0) return MIN_GAME_HEIGHT;
  const h = Math.round((GAME_WIDTH * viewHeight) / viewWidth);
  return Math.min(MAX_GAME_HEIGHT, Math.max(MIN_GAME_HEIGHT, h));
}
