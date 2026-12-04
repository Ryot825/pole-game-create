/**
 * BGM の楽譜（すべて オリジナル）。
 * "C5:4" = ド を 16 分音符 4 つぶん、":" を省くと 2 つぶん（8 分音符）、"-" は 休み。
 */
export interface Track {
  notes: string;
  wave: OscillatorType;
  vol: number;
}

export interface Song {
  bpm: number;
  loop: boolean;
  tracks: Track[];
}

/** 根音を 低い・高いと 交互に 刻む ベース（roots は 1 つで stepsEach ぶん） */
function bounce(roots: string[], stepsEach: number, each = 2): string {
  const out: string[] = [];
  for (const r of roots) {
    const m = /^([A-G][#b]?)(\d)$/.exec(r)!;
    const hi = `${m[1]}${Number(m[2]) + 1}`;
    for (let i = 0; i < stepsEach / each; i++) out.push(`${i % 2 === 0 ? r : hi}:${each}`);
  }
  return out.join(' ');
}

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const IDX: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** 楽譜を 半音 n 個ぶん ずらす */
export function transpose(notes: string, n: number): string {
  return notes
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const [note, len] = tok.split(':');
      if (note === '-') return tok;
      const m = /^([A-G])([#b]?)(\d)$/.exec(note)!;
      const v = IDX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + Number(m[3]) * 12 + n;
      const name = `${NAMES[((v % 12) + 12) % 12]}${Math.floor(v / 12)}`;
      return len ? `${name}:${len}` : name;
    })
    .join(' ');
}

const lead = (notes: string, vol = 0.05): Track => ({ notes, wave: 'square', vol });
const bass = (notes: string, vol = 0.11): Track => ({ notes, wave: 'triangle', vol });

const BATTLE_MELODY = `
  A5 E5 A5 C6 B5 A5 G#5:4
  A5 E5 C5 E5 D5:4 B4:4
  F5 A5 C6 F6 E6:4 D6 C6
  B5:4 G#5:4 E5:4 B5:4
  A5 E5 A5 C6 B5 A5 G#5:4
  A5 E5 C5 E5 D5:4 B4:4
  D6 C6 B5 A5 G#5 A5 B5:4
  A5:12 -:4`;
const BATTLE_BASS = bounce(['A2', 'A2', 'A2', 'A2', 'F2', 'F2', 'E2', 'E2', 'A2', 'A2', 'A2', 'A2', 'D2', 'E2', 'A2', 'A2'], 8, 1);

export const SONGS = {
  title: {
    bpm: 116,
    loop: true,
    tracks: [
      lead('C5:4 E5 G5 C6:6 B5 A5:4 G5 E5 G5:8 F5:4 A5 C6 E6:4 D6:4 C6:4 G5:4 C6:8'),
      bass(bounce(['C3', 'A2', 'F2', 'G2'], 16, 4)),
    ],
  },
  town: {
    bpm: 112,
    loop: true,
    tracks: [
      lead(`E5 G5 C6:4 B5 A5 G5:4  F5 A5 G5 F5 E5:4 C5:4  D5 F5 A5:4 G5 F5 E5:4  D5:4 E5 D5 C5:8
            E5 G5 C6:4 D6 C6 B5:4  A5 C6 B5 A5 G5:4 E5:4  F5 A5 G5 F5 E5 G5 D5:4  C5:12 -:4`),
      bass(bounce(['C3', 'F2', 'D3', 'G2', 'C3', 'A2', 'F2', 'C3'], 16, 4)),
    ],
  },
  route: {
    bpm: 136,
    loop: true,
    tracks: [
      lead(`G4 B4 D5:4 G5:4 F#5 E5  D5:4 B4:4 G4:8  A4 C5 E5:4 A5:4 G5 F#5  E5:4 D5:4 F#5:8
            G5 F#5 E5 D5 E5:4 B4:4  C5 D5 E5 G5 A5:8  B5:4 A5 G5 F#5:4 A5:4  G5:12 -:4`),
      bass(bounce(['G2', 'G2', 'A2', 'D2', 'E2', 'C2', 'D2', 'G2'], 16, 2)),
    ],
  },
  route2: {
    bpm: 140,
    loop: true,
    tracks: [
      lead(`D5 F#5 A5:4 D6:4 C#6 B5  A5:4 F#5:4 D5:8  E5 G5 B5:4 E6:4 D6 C#6  B5:4 A5:4 C#6:8
            D6 C#6 B5 A5 B5:4 F#5:4  G5 A5 B5 D6 E6:8  F#6:4 E6 D6 C#6:4 E6:4  D6:12 -:4`, 0.045),
      bass(bounce(['D2', 'D2', 'E2', 'A2', 'B1', 'G2', 'A2', 'D2'], 16, 2)),
    ],
  },
  town3: {
    bpm: 104,
    loop: true,
    tracks: [
      lead(`A4 C5 D5:4 F5 E5 D5:4  C5 D5 A4:4 G4:4 F4:4  A4 C5 D5:4 F5 G5 A5:4  G5 F5 E5:4 D5:8
            F5 A5 G5 F5 E5:4 C5:4  D5 F5 E5 D5 C5:4 A4:4  Bb4 D5 C5 Bb4 A4 C5 G4:4  F4:12 -:4`),
      bass(bounce(['D3', 'F2', 'D3', 'A2', 'F2', 'D3', 'Bb2', 'F2'], 16, 4)),
    ],
  },
  cave: {
    bpm: 96,
    loop: true,
    tracks: [
      lead(`E4:4 -:2 G4 A4:4 -:2 B4  C5:4 B4 A4 E4:8  D4:4 -:2 F4 G4:4 -:2 A4  B4:4 A4 G4 D4:8
            E4 G4 B4 E5 D5:4 C5:4  B4 A4 G4 A4 B4:8  C5:4 B4:4 A4:4 G#4:4  A4:12 -:4`, 0.04),
      bass(bounce(['A1', 'A1', 'G1', 'G1', 'E2', 'D2', 'F1', 'A1'], 16, 4), 0.12),
    ],
  },
  town4: {
    bpm: 100,
    loop: true,
    tracks: [
      lead(`G5:4 E5 D5 C5:4 E5:4  A5:6 G5 E5:8  F5:4 A5 G5 F5:4 D5:4  E5:12 -:4
            G5:4 E5 D5 C5:4 D5 E5  A5:4 C6:4 B5:8  A5 G5 F5 E5 D5:4 G5:4  C5:12 -:4`, 0.045),
      bass(bounce(['C3', 'A2', 'F2', 'C3', 'C3', 'F2', 'D3', 'C3'], 16, 4)),
    ],
  },
  sea: {
    bpm: 108,
    loop: true,
    tracks: [
      lead(`D5:4 F#5 A5 D6:6 C#6 B5:4 A5 F#5 A5:8 G5:4 B5 D6 E6:4 D6:4 C#6:4 A5:4 D6:8
            F#5 A5 G5 F#5 E5:4 A5:4  B5 A5 G5 F#5 G5:8  A5:4 G5 F#5 E5:4 C#5:4  D5:12 -:4`, 0.045),
      bass(bounce(['D3', 'B2', 'G2', 'A2', 'D3', 'G2', 'A2', 'D3'], 16, 4)),
    ],
  },
  hideout: {
    bpm: 128,
    loop: true,
    tracks: [
      lead(`E5 -:2 E5 F5 E5 D#5:6  E5 -:2 G5 F5 E5 B4:6  C5 -:2 C5 D5 C5 B4:6  A4:4 B4:4 C5:4 D#5:4
            E5 -:2 E5 G5 A5 B5:6  C6 B5 A5 G5 F#5:4 E5:4  F5 E5 D#5 E5 B4:4 C5:4  B4:12 -:4`, 0.04),
      bass(bounce(['E2', 'E2', 'A1', 'B1', 'E2', 'A1', 'B1', 'E2'], 16, 2), 0.12),
    ],
  },
  center: {
    bpm: 92,
    loop: true,
    tracks: [
      lead('E5:4 G5:4 C6:4 G5:4 A5:4 G5:4 E5:8 F5:4 E5:4 D5:4 G4:4 C5:16', 0.045),
      bass('C3:8 G3:8 A2:8 E3:8 F2:8 G2:8 C3:16'),
    ],
  },
  battle: {
    bpm: 168,
    loop: true,
    tracks: [lead(BATTLE_MELODY), bass(BATTLE_BASS, 0.12)],
  },
  trainer: {
    bpm: 178,
    loop: true,
    tracks: [lead(transpose(BATTLE_MELODY, 2)), bass(transpose(BATTLE_BASS, 2), 0.12)],
  },
  // いかずちじょう：おごそかな おしろの きょく
  castle: {
    bpm: 88,
    loop: true,
    tracks: [
      lead(`D5:4 A4:4 D5 F5 A5:4  G5:6 F5 E5:8  F5:4 E5 D5 C5:4 A4:4  D5:12 -:4
            A5:4 F5 A5 D6:8  C6:4 A#5 A5 G5:8  A5:4 G5 F5 E5:4 C#5:4  D5:12 -:4`, 0.045),
      bass(bounce(['D2', 'D2', 'C2', 'A1', 'D2', 'G1', 'A1', 'D2'], 16, 4), 0.12),
    ],
  },
  // としおとの さいごの たたかい
  lastbattle: {
    bpm: 176,
    loop: true,
    tracks: [
      lead(`E5 G5 B5 E6 D6:4 B5:4  C6 B5 A5 G5 A5:8  E5 G5 B5 E6 F#6:4 G6:4  F#6 E6 D6 B5 E6:8
            C6:4 D6:4 E6:4 G6:4  F#6:4 E6 D6 B5:8  C6 B5 A5 B5 C6:4 D#6:4  E6:12 -:4`, 0.05),
      bass(bounce(['E2', 'E2', 'E2', 'E2', 'C2', 'D2', 'A1', 'B1'], 16, 2), 0.12),
    ],
  },
  victory: {
    bpm: 150,
    loop: false,
    tracks: [lead('C5 E5 G5 C6:4 G5 A5 B5 C6:12 -:4', 0.06), bass('C3:8 F3:4 G3:4 C3:12 -:4')],
  },
  ending: {
    bpm: 96,
    loop: true,
    tracks: [
      lead(`C5:4 E5:4 G5:6 A5  G5:8 E5:8  F5:4 A5:4 C6:6 B5  A5:8 G5:8
            A5:4 G5:4 F5:4 E5:4  D5:4 E5:4 F5:8  E5:4 D5:4 C5:4 D5:4  C5:16`),
      bass(bounce(['C3', 'A2', 'F2', 'C3', 'F2', 'D3', 'G2', 'C3'], 16, 4)),
    ],
  },
} satisfies Record<string, Song>;

export type SongId = keyof typeof SONGS;
