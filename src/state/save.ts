import { isTestMode } from './testMode';
import { GameState, gameState, replaceGameState, StoryFlag } from './gameState';
import type { TakemonInstance } from './takemon';
import { SPECIES } from '../data/takemon';
import { MOVES } from '../data/moves';
import { ITEMS } from '../data/items';
import { MAPS, MapId } from '../world/maps';
import { backfillDex } from './dex';
import { TILES } from '../world/tiles';
import type { Direction } from '../input/direction';

export const SAVE_KEY = 'takemon-save-v1';
const VERSION = 1;

export interface SavePosition {
  mapId: MapId;
  x: number;
  y: number;
  facing: Direction;
}

export interface SaveData {
  version: number;
  savedAt: number;
  position: SavePosition;
  flags: StoryFlag[];
  party: TakemonInstance[];
  box: TakemonInstance[];
  bag: Record<string, number>;
  money: number;
  respawn: SavePosition;
  badges: string[];
  starter?: 'rikumon' | 'ritsumon';
  /** スプレーの のこり 歩数 */
  sprayLeft?: number;
  /** いったことの ある まち */
  visited?: MapId[];
  /** ずかん */
  seen?: string[];
  caught?: string[];
  /** でんどういり した かいすう */
  hallCount?: number;
  /** りえの ぶかに ぬすまれて いる タケモン */
  stolen?: TakemonInstance;
}

/** 保存先（テストでは差し替える） */
export interface SaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStorage(): SaveStorage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function toSaveData(state: GameState, position: SavePosition, now = Date.now()): SaveData {
  const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
  return {
    version: VERSION,
    savedAt: now,
    position: copy(position),
    flags: [...state.flags],
    party: copy(state.party),
    box: copy(state.box),
    bag: copy(state.bag),
    money: state.money,
    respawn: copy(state.respawn),
    badges: [...state.badges],
    ...(state.starter ? { starter: state.starter } : {}),
    ...(state.sprayLeft > 0 ? { sprayLeft: state.sprayLeft } : {}),
    ...(state.visited.length ? { visited: [...state.visited] } : {}),
    seen: [...state.seen],
    caught: [...state.caught],
    ...(state.hallCount > 0 ? { hallCount: state.hallCount } : {}),
    ...(state.stolen ? { stolen: copy(state.stolen) } : {}),
  };
}

const DIRS: Direction[] = ['up', 'down', 'left', 'right'];

function validPos(p: unknown): p is SavePosition {
  const q = p as SavePosition;
  return !!q && typeof q === 'object' && q.mapId in MAPS && Number.isInteger(q.x) && Number.isInteger(q.y) && DIRS.includes(q.facing);
}

/** なまえが かわった わざ（ふるい セーブを よめる ように） */
const RENAMED_MOVES: Record<string, string> = { 'whirlpool-strike': 'kaen-burst', 'whirl-leaf': 'kaen-burst' };
/** なまえが かわった タケモン（うずしおりゅう → かえんりょう） */
const RENAMED_SPECIES: Record<string, string> = { uzuryu: 'kaenryou', hyouryuu: 'takequeen', blizzardragon: 'blizzaleo' };

function renameMoves(list: unknown): void {
  if (!Array.isArray(list)) return;
  for (const t of list) {
    const sp = (t as { species?: unknown })?.species;
    if (typeof sp === 'string' && sp in RENAMED_SPECIES) (t as { species: string }).species = RENAMED_SPECIES[sp];
    const moves = (t as { moves?: unknown })?.moves;
    if (!Array.isArray(moves)) continue;
    for (const mv of moves) if (mv && typeof mv === 'object' && (mv as { id?: string }).id! in RENAMED_MOVES) (mv as { id: string }).id = RENAMED_MOVES[(mv as { id: string }).id];
  }
}

function validMon(m: unknown): m is TakemonInstance {
  const t = m as TakemonInstance;
  return (
    !!t &&
    typeof t === 'object' &&
    t.species in SPECIES &&
    Number.isInteger(t.level) &&
    Number.isFinite(t.exp) &&
    Number.isFinite(t.hp) &&
    Array.isArray(t.moves) &&
    t.moves.every((mv) => mv && mv.id in MOVES && Number.isFinite(mv.pp))
  );
}

/** 保存データを読み込んで GameState を作る（壊れていたら null） */
export function fromSaveData(raw: unknown): { state: GameState; position: SavePosition } | null {
  const d = raw as SaveData;
  // なくなった マップ（いわの ほこら → タケマウンテン）
  for (const p of [d?.position, d?.respawn] as { mapId: string }[]) if (p && typeof p === 'object' && p.mapId === 'rockshrine') p.mapId = 'takemountain';
  if (!d || typeof d !== 'object' || d.version !== VERSION || !validPos(d.position)) return null;
  renameMoves(d.party);
  renameMoves(d.box);
  if (!Array.isArray(d.party) || !d.party.every(validMon)) return null;
  const s = new GameState();
  s.flags = new Set(Array.isArray(d.flags) ? d.flags.map((f) => ((f as string) === 'metHyouryuu' ? 'metTakeQueen' : (f as string) === 'metBlizzardragon' ? 'metBlizzaleo' : f)) : []);
  s.party = d.party;
  s.box = Array.isArray(d.box) ? d.box.filter(validMon) : [];
  s.bag = {};
  for (const [id, n] of Object.entries(d.bag ?? {})) if (id in ITEMS && Number.isInteger(n) && n > 0) s.bag[id] = n;
  s.money = Number.isFinite(d.money) ? Math.max(0, Math.floor(d.money)) : 0;
  s.sprayLeft = Number.isFinite(d.sprayLeft) ? Math.max(0, Math.min(999, Math.floor(d.sprayLeft!))) : 0;
  if (validPos(d.respawn)) s.respawn = safePosition(d.respawn);
  s.hallCount = Number.isInteger(d.hallCount) && d.hallCount! > 0 ? Math.min(9999, d.hallCount!) : s.has('beatChampion') ? 1 : 0;
  if (d.stolen) {
    renameMoves([d.stolen]);
    if (validMon(d.stolen)) s.stolen = d.stolen;
  }
  // ずかん（まえの セーブは てもち・ボックス と たおした シンボルから うめる）
  if (Array.isArray(d.caught)) for (const raw of d.caught) { const id = typeof raw === 'string' ? (RENAMED_SPECIES[raw] ?? raw) : raw; if (typeof id === 'string' && id in SPECIES) s.markCaught(id); }
  if (Array.isArray(d.seen)) for (const raw of d.seen) { const id = typeof raw === 'string' ? (RENAMED_SPECIES[raw] ?? raw) : raw; if (typeof id === 'string' && id in SPECIES) s.markSeen(id); }
  if (!Array.isArray(d.caught)) {
    for (const t of [...s.party, ...s.box]) s.markCaught(t.species);
  }
  if (Array.isArray(d.visited)) for (const id of d.visited) if (typeof id === 'string' && id in MAPS) s.visit(id as MapId);
  if (d.starter === 'rikumon' || d.starter === 'ritsumon') s.starter = d.starter;
  s.badges = Array.isArray(d.badges) ? d.badges.filter((b) => typeof b === 'string') : [];
  // ジムリーダーに かったのに バッジが ない セーブ（バッジを もらう まえに セーブされて いた）を なおす
  s.syncBadges();
  // v1.4 で うみたけを かえした 人には ふねを わたす
  if (s.has('returnedUmitake')) s.set('gotBoat');
  // まえの バージョンで もう としおに かっていれば、しろの とびらは ひらいている
  if (s.has('beatGym4Leader')) s.set('openedCastle');
  // これまでに かった トレーナー・たおした シンボル から ずかんの「みた」を うめる
  backfillDex(s);
  return { state: s, position: safePosition(d.position) };
}

/** いまの状態を端末に保存する（成功したら true） */
export function saveGame(position: SavePosition, storage = defaultStorage()): boolean {
  if (!storage || isTestMode()) return false;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(toSaveData(gameState, position)));
    return true;
  } catch {
    return false;
  }
}

/** 保存データの中身を見る（タイトル画面の表示用） */
export function peekSave(storage = defaultStorage()): SaveData | null {
  if (!storage) return null;
  try {
    const text = storage.getItem(SAVE_KEY);
    if (!text) return null;
    const data = JSON.parse(text);
    return fromSaveData(data) ? (data as SaveData) : null;
  } catch {
    return null;
  }
}

/** 保存データを読み込み、ゲームの状態を置きかえる。始める場所を返す */
export function loadGame(storage = defaultStorage()): SavePosition | null {
  const data = peekSave(storage);
  const loaded = data && fromSaveData(data);
  if (!loaded) return null;
  replaceGameState(loaded.state);
  return loaded.position;
}

/** その マスに 立てるか（通れる タイル・人や 出口の 上ではない） */
function standable(mapId: MapId, x: number, y: number): boolean {
  const map = MAPS[mapId];
  const ch = map.rows[y]?.[x];
  if (ch === undefined || !TILES[ch] || TILES[ch].blocking) return false;
  return !map.npcs.some((n) => n.x === x && n.y === y) && !map.warps.some((w) => w.x === x && w.y === y);
}

/**
 * マップの かたちが かわって、セーブした 場所が 竹や 水の 中に なったときは
 * いちばん ちかい 立てる マスへ うごかす
 */
export function safePosition(pos: SavePosition): SavePosition {
  if (standable(pos.mapId, pos.x, pos.y)) return pos;
  const map = MAPS[pos.mapId];
  const h = map.rows.length;
  const w = map.rows[0].length;
  const sx = Math.min(Math.max(pos.x, 0), w - 1);
  const sy = Math.min(Math.max(pos.y, 0), h - 1);
  const seen = new Set([`${sx},${sy}`]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    if (standable(pos.mapId, x, y)) return { ...pos, x, y };
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen.has(`${nx},${ny}`)) continue;
      seen.add(`${nx},${ny}`);
      q.push([nx, ny]);
    }
  }
  return pos;
}
