import type { Direction } from '../input/direction';
import { DIR_VECTORS } from '../input/direction';
import type { StoryFlag } from '../state/gameState';
import { GameMap, tileAt } from './maps';
import { TILES, TileDef } from './tiles';

type Has = (flag: StoryFlag) => boolean;

/**
 * いまの ストーリーで その マスが なにか（しおの みちひき・ひらいた とびら など）。
 * もとの マップの もじが alt や tileSwaps で かわる。
 */
export function effectiveChar(map: GameMap, x: number, y: number, has: Has): string | undefined {
  let ch = tileAt(map, x, y);
  if (ch === undefined) return undefined;
  for (const sw of map.tileSwaps ?? []) if (sw.x === x && sw.y === y && sw.tile && has(sw.flag)) ch = sw.tile;
  const alt = TILES[ch].alt;
  if (alt && has(alt.flag)) ch = alt.tile;
  return ch;
}

export function effectiveTile(map: GameMap, x: number, y: number, has: Has): TileDef | undefined {
  const ch = effectiveChar(map, x, y, has);
  return ch === undefined ? undefined : TILES[ch];
}

/** その マスの 絵 */
export function tileTexture(map: GameMap, x: number, y: number, has: Has): string {
  for (const sw of map.tileSwaps ?? []) if (sw.x === x && sw.y === y && sw.texture && has(sw.flag)) return sw.texture;
  return effectiveTile(map, x, y, has)!.texture;
}

/** マスとして とおれるか（ひとは べつに しらべる） */
export function passable(map: GameMap, x: number, y: number, has: Has): boolean {
  const t = effectiveTile(map, x, y, has);
  return t !== undefined && !t.blocking;
}

/** うみの ながれの うえなら その むき */
export function currentAt(map: GameMap, x: number, y: number, has: Has): Direction | undefined {
  return effectiveTile(map, x, y, has)?.current;
}

/**
 * ながれに のったら どこまで ながされるか（とちゅうの マスも ふくむ）。
 * ながれの マスに いる あいだ すすみ、とおれない マスに ぶつかるか、ながれの ない マスに ついたら とまる。
 * blocked は ひとが いる マスなど。warpAt が true の マスに ついたら そこで とまる。
 */
export function driftPath(
  map: GameMap,
  x: number,
  y: number,
  has: Has,
  blocked: (x: number, y: number) => boolean = () => false,
  warpAt: (x: number, y: number) => boolean = () => false,
): { x: number; y: number; dir: Direction }[] {
  const path: { x: number; y: number; dir: Direction }[] = [];
  const seen = new Set<string>();
  let cx = x;
  let cy = y;
  for (;;) {
    const dir = currentAt(map, cx, cy, has);
    if (!dir) break;
    const v = DIR_VECTORS[dir];
    const nx = cx + v.x;
    const ny = cy + v.y;
    if (!passable(map, nx, ny, has) || blocked(nx, ny)) break;
    const k = `${nx},${ny}`;
    if (seen.has(k)) break; // ぐるぐる まわる ながれ でも とまる
    seen.add(k);
    path.push({ x: nx, y: ny, dir });
    cx = nx;
    cy = ny;
    if (warpAt(nx, ny)) break;
  }
  return path;
}

/**
 * いわを おす：(x,y) の いわを dir に 1 マス おせるなら おした さきを かえす。
 * さきが かべ・ひと・ほかの いわ・ワープの マスなら おせない（null）。
 */
export function pushBoulder(
  map: GameMap,
  boulders: readonly { x: number; y: number }[],
  x: number,
  y: number,
  dir: Direction,
  has: Has,
  blocked: (x: number, y: number) => boolean = () => false,
): { x: number; y: number } | null {
  if (!boulders.some((b) => b.x === x && b.y === y)) return null;
  const v = DIR_VECTORS[dir];
  const nx = x + v.x;
  const ny = y + v.y;
  if (!passable(map, nx, ny, has) || blocked(nx, ny)) return null;
  if (boulders.some((b) => b.x === nx && b.y === ny)) return null;
  if (map.warps.some((w) => w.x === nx && w.y === ny)) return null;
  const t = effectiveTile(map, nx, ny, has);
  if (t?.current || t?.noBoulder) return null;
  return { x: nx, y: ny };
}

/** マップの スイッチ（(）が ぜんぶ いわで おされて いるか */
export function allSwitchesPressed(map: GameMap, boulders: readonly { x: number; y: number }[]): boolean {
  return map.rows.every((row, y) => [...row].every((c, x) => c !== '(' || boulders.some((b) => b.x === x && b.y === y)));
}

/** こおりの ゆかか */
export function isIce(map: GameMap, x: number, y: number, has: Has): boolean {
  return effectiveTile(map, x, y, has)?.ice === true;
}

/**
 * (x,y) から dir に 1 マス すすんだ あと、こおりの うえなら とまれる ところまで すべる。
 * うごけなければ null。とまった ばしょを かえす（ワープの マスでは とまる）。
 */
export function slideMove(
  map: GameMap,
  x: number,
  y: number,
  dir: Direction,
  has: Has,
  blocked: (x: number, y: number) => boolean = () => false,
  warpAt: (x: number, y: number) => boolean = () => false,
): { x: number; y: number } | null {
  const v = DIR_VECTORS[dir];
  let cx = x + v.x;
  let cy = y + v.y;
  if (!passable(map, cx, cy, has) || blocked(cx, cy)) return null;
  while (isIce(map, cx, cy, has) && !warpAt(cx, cy)) {
    const nx = cx + v.x;
    const ny = cy + v.y;
    if (!passable(map, nx, ny, has) || blocked(nx, ny)) break;
    cx = nx;
    cy = ny;
  }
  return { x: cx, y: cy };
}
