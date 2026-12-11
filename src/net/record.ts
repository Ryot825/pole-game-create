/**
 * ともだちの きろく（みるだけ）。
 * つうしんで おたがいの バッジ・てもち・ボックス・いまの ばしょを おくりあう。
 */
import { SPECIES } from '../data/takemon';
import { MAX_LEVEL } from '../state/takemon';
import { GameState, GYM_BADGES } from '../state/gameState';
import { Link, Mailbox, NetMessage, PROTOCOL } from './link';

export interface RecordMon {
  species: string;
  level: number;
}

export interface TrainerRecord {
  starter: 'rikumon' | 'ritsumon' | null;
  badges: string[];
  party: RecordMon[];
  box: RecordMon[];
  /** つかまえた ことの ある しゅるい（てもち＋ボックス） */
  kinds: number;
  /** いま いる ばしょ */
  place: string;
  /** としおに かって ゲームクリア したか */
  cleared: boolean;
  /** たけキングに あって だい 2 しょうを クリア したか */
  legend: boolean;
  /** でんどういり した かいすう（0 なら まだ） */
  hall: number;
}

const PARTY_MAX = 6;
const BOX_MAX = 300;

const mon = (t: { species: string; level: number }): RecordMon => ({ species: t.species, level: t.level });

export function buildRecord(gs: GameState, place: string): TrainerRecord {
  const all = [...gs.party, ...gs.box];
  return {
    starter: gs.starterLine ?? null,
    badges: [...gs.badges],
    party: gs.party.map(mon),
    box: gs.box.map(mon),
    kinds: new Set(all.map((t) => t.species)).size,
    place,
    cleared: gs.has('beatGym4Leader'),
    legend: gs.has('metTakeKing'),
    hall: gs.hallCount,
  };
}

function cleanMons(v: unknown, max: number): RecordMon[] {
  if (!Array.isArray(v)) return [];
  const out: RecordMon[] = [];
  for (const m of v.slice(0, max)) {
    if (!m || typeof m !== 'object') continue;
    const { species, level } = m as Record<string, unknown>;
    if (typeof species !== 'string' || !Object.prototype.hasOwnProperty.call(SPECIES, species)) continue;
    if (typeof level !== 'number' || !Number.isInteger(level) || level < 1 || level > MAX_LEVEL) continue;
    out.push({ species, level });
  }
  return out;
}

/** とどいた きろくを たしかめる（へんな データは すてる） */
export function sanitizeRecord(v: unknown): TrainerRecord | null {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  const known = GYM_BADGES.map((g) => g.badge);
  const party = cleanMons(r.party, PARTY_MAX);
  const box = cleanMons(r.box, BOX_MAX);
  const badges = Array.isArray(r.badges) ? [...new Set(r.badges.filter((b): b is string => typeof b === 'string' && known.includes(b)))] : [];
  badges.sort((a, b) => known.indexOf(a) - known.indexOf(b));
  const kinds = new Set([...party, ...box].map((t) => t.species)).size;
  return {
    starter: r.starter === 'rikumon' || r.starter === 'ritsumon' ? r.starter : null,
    badges,
    party,
    box,
    kinds,
    place: typeof r.place === 'string' ? r.place.slice(0, 20) : '？？？',
    cleared: r.cleared === true,
    legend: r.legend === true,
    hall: typeof r.hall === 'number' && Number.isInteger(r.hall) && r.hall > 0 ? Math.min(9999, r.hall) : 0,
  };
}

type RecordMsg = Extract<NetMessage, { t: 'record' }>;

/** じぶんの きろくを おくって、あいての きろくを うけとる */
export async function exchangeRecords(link: Link, mine: TrainerRecord, box = new Mailbox(link)): Promise<TrainerRecord> {
  link.send({ t: 'record', v: PROTOCOL, rec: mine });
  const got = await box.next((x) => x.t === 'record' || x.t === 'hello');
  // あいてが「たいせん」を えらんで いた
  if (got.t === 'hello') throw new Error('mode');
  const m = got as RecordMsg;
  if (m.v !== PROTOCOL) throw new Error('version');
  const r = sanitizeRecord(m.rec);
  if (!r) throw new Error('bad');
  return r;
}
