import { GameState, gameState, replaceGameState, StoryFlag } from './gameState';
import type { TakemonInstance } from './takemon';
import { SPECIES } from '../data/takemon';
import { MOVES } from '../data/moves';
import { ITEMS } from '../data/items';
import { MAPS, MapId } from '../world/maps';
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
  };
}

const DIRS: Direction[] = ['up', 'down', 'left', 'right'];

function validPos(p: unknown): p is SavePosition {
  const q = p as SavePosition;
  return !!q && typeof q === 'object' && q.mapId in MAPS && Number.isInteger(q.x) && Number.isInteger(q.y) && DIRS.includes(q.facing);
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
  if (!d || typeof d !== 'object' || d.version !== VERSION || !validPos(d.position)) return null;
  if (!Array.isArray(d.party) || !d.party.every(validMon)) return null;
  const s = new GameState();
  s.flags = new Set(Array.isArray(d.flags) ? d.flags : []);
  s.party = d.party;
  s.box = Array.isArray(d.box) ? d.box.filter(validMon) : [];
  s.bag = {};
  for (const [id, n] of Object.entries(d.bag ?? {})) if (id in ITEMS && Number.isInteger(n) && n > 0) s.bag[id] = n;
  s.money = Number.isFinite(d.money) ? Math.max(0, Math.floor(d.money)) : 0;
  if (validPos(d.respawn)) s.respawn = d.respawn;
  if (d.starter === 'rikumon' || d.starter === 'ritsumon') s.starter = d.starter;
  s.badges = Array.isArray(d.badges) ? d.badges.filter((b) => typeof b === 'string') : [];
  // ライゾウを 2 回 たおす 時代の セーブ：1 回 かっていれば たけのこバッジを わたす
  if (s.has('beatGymLeader1') && !s.badges.includes('たけのこバッジ')) s.badges.push('たけのこバッジ');
  return { state: s, position: d.position };
}

/** いまの状態を端末に保存する（成功したら true） */
export function saveGame(position: SavePosition, storage = defaultStorage()): boolean {
  if (!storage) return false;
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
