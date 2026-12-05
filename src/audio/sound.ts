/**
 * 効果音と BGM（Web Audio でその場で音を作る。音声ファイルは使わない）
 * iOS は ユーザーの操作のあとでないと 音が鳴らせないので、タイトルで unlockAudio() を呼ぶ。
 */
import { SONGS, SongId, Song } from './songs';

const MUTE_KEY = 'takemon-mute';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = readMuted();

function readMuted(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isMuted(): boolean {
  return muted;
}

export function setMuted(m: boolean): void {
  muted = m;
  try {
    localStorage.setItem(MUTE_KEY, m ? '1' : '0');
  } catch {
    /* 保存できなくても続ける */
  }
  if (master && ctx) master.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.02);
}

/** 画面をタップしたときなどに呼ぶ */
export function unlockAudio(): void {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    // 音が出せるように なる前に 頼まれていた 曲を 鳴らす
    if (current && !songGain) {
      const id = current;
      current = null;
      playMusic(id);
    }
  } catch {
    ctx = null;
  }
}

const NOTE_INDEX: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "C4" "F#5" "Bb3" → 周波数 */
export function noteFreq(note: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(note);
  if (!m) throw new Error(`bad note ${note}`);
  let n = NOTE_INDEX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  n += (Number(m[3]) + 1) * 12;
  return 440 * 2 ** ((n - 69) / 12);
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, out?: AudioNode): void {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.008);
  g.gain.setValueAtTime(vol, start + Math.max(0.01, dur * 0.6));
  g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
  o.connect(g).connect(out ?? master);
  o.start(start);
  o.stop(start + dur + 0.02);
}

function noise(start: number, dur: number, vol: number): void {
  if (!ctx || !master) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(g).connect(master);
  src.start(start);
}

export type SfxId =
  | 'menu' | 'select' | 'cancel' | 'bump' | 'door' | 'encounter' | 'hit' | 'super' | 'weak' | 'faint'
  | 'ball' | 'shake' | 'catch' | 'heal' | 'save' | 'levelup' | 'evolve' | 'money' | 'spotted';

/** 効果音を鳴らす */
export function sfx(id: SfxId): void {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.01;
  const seq = (notes: string[], step: number, type: OscillatorType = 'square', vol = 0.18) =>
    notes.forEach((n, i) => tone(noteFreq(n), t + i * step, step * 1.1, type, vol));
  switch (id) {
    case 'menu': seq(['E6', 'A6'], 0.05); break;
    case 'select': tone(noteFreq('A5'), t, 0.06, 'square', 0.14); break;
    case 'cancel': seq(['A5', 'E5'], 0.05); break;
    case 'bump': tone(110, t, 0.09, 'square', 0.15, 70); break;
    case 'door': seq(['C5', 'G4', 'E5'], 0.06, 'triangle', 0.25); break;
    case 'encounter': seq(['A5', 'G#5', 'A5', 'G#5', 'A5', 'C6', 'E6'], 0.05); break;
    case 'hit': noise(t, 0.12, 0.35); tone(220, t, 0.1, 'square', 0.15, 80); break;
    case 'super': noise(t, 0.2, 0.45); tone(300, t, 0.18, 'sawtooth', 0.2, 60); break;
    case 'weak': noise(t, 0.08, 0.2); break;
    case 'faint': tone(600, t, 0.5, 'square', 0.16, 80); break;
    case 'ball': tone(300, t, 0.25, 'triangle', 0.3, 900); break;
    case 'shake': tone(180, t, 0.08, 'square', 0.15, 120); break;
    case 'catch': seq(['C5', 'E5', 'G5', 'C6', 'G5', 'C6'], 0.09); break;
    case 'heal': seq(['C5', 'E5', 'G5', 'C6', 'E6'], 0.08, 'triangle', 0.3); break;
    case 'save': seq(['G5', 'C6', 'E6', 'G6'], 0.07, 'triangle', 0.3); break;
    case 'levelup': seq(['C5', 'C5', 'C5', 'G5', 'E5', 'G5', 'C6'], 0.08); break;
    case 'evolve': seq(['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 0.1, 'triangle', 0.3); break;
    case 'money': seq(['B5', 'E6'], 0.07); break;
    case 'spotted': seq(['E6', 'E6'], 0.08); break;
  }
}

/** オルゴールや クリスタルの おと（"C5" など を じゅんに ならす） */
export function playNotes(notes: string[], step = 0.4): void {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.01;
  notes.forEach((n, i) => {
    tone(noteFreq(n), t + i * step, step * 1.6, 'triangle', 0.32);
    tone(noteFreq(n) * 2, t + i * step, step * 0.8, 'sine', 0.08);
  });
}

// ---- BGM ----

let current: SongId | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let songGain: GainNode | null = null;

/** BGM を切りかえる（同じ曲なら そのまま） */
export function playMusic(id: SongId | null): void {
  if (id === current && (songGain || !ctx)) return;
  stopMusic();
  current = id;
  if (!id || !ctx || !master) return;
  const song = SONGS[id];
  songGain = ctx.createGain();
  songGain.gain.value = 0.5;
  songGain.connect(master);
  startSong(song, songGain);
}

/** いま 流れている（流れる予定の）曲 */
export function currentMusic(): SongId | null {
  return current;
}

export function stopMusic(): void {
  if (timer) clearInterval(timer);
  timer = null;
  if (songGain && ctx) {
    const g = songGain;
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    setTimeout(() => g.disconnect(), 400);
  }
  songGain = null;
  current = null;
}

function startSong(song: Song, out: GainNode): void {
  if (!ctx) return;
  const step = 60 / song.bpm / 4; // 16 分音符
  const tracks = song.tracks.map((tr) => ({ ...tr, parsed: parseTrack(tr.notes) }));
  const loopLen = Math.max(...tracks.map((tr) => tr.parsed.total)) * step;
  let next = ctx.currentTime + 0.05;
  const scheduleLoop = () => {
    for (const tr of tracks)
      for (const ev of tr.parsed.list) tone(noteFreq(ev.note), next + ev.at * step, ev.len * step * 0.9, tr.wave, tr.vol, undefined, out);
    next += loopLen;
  };
  scheduleLoop();
  if (!song.loop) return;
  // ループの終わりが近づいたら 次の 1 周を まとめて予約する
  timer = setInterval(() => {
    if (ctx && ctx.currentTime > next - 0.6) scheduleLoop();
  }, 200);
}

/** "C4:2 E4 - G4:4" → 音の並び（:数字 は 16 分音符いくつぶん、- は休み） */
export function parseTrack(s: string): { list: { at: number; note: string; len: number }[]; total: number } {
  const list: { at: number; note: string; len: number }[] = [];
  let at = 0;
  for (const tok of s.trim().split(/\s+/)) {
    const [n, l] = tok.split(':');
    const len = l ? Number(l) : 2;
    if (n !== '-') list.push({ at, note: n, len });
    at += len;
  }
  return { list, total: at };
}
