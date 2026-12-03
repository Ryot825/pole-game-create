import { describe, expect, it } from 'vitest';
import { SONGS } from '../src/audio/songs';
import { noteFreq, parseTrack } from '../src/audio/sound';
import { transpose } from '../src/audio/songs';

describe('BGM の 楽譜', () => {
  it('ラ（A4）は 440Hz', () => {
    expect(noteFreq('A4')).toBeCloseTo(440);
    expect(noteFreq('A5')).toBeCloseTo(880);
    expect(noteFreq('C#4')).toBeCloseTo(277.18, 1);
  });

  it('どの 曲も パートの 長さが そろっていて、小節で 区切れる', () => {
    for (const [id, song] of Object.entries(SONGS)) {
      const lens = song.tracks.map((t) => parseTrack(t.notes).total);
      expect(new Set(lens).size, id).toBe(1);
      expect(lens[0] % 16, id).toBe(0);
      for (const t of song.tracks) for (const ev of parseTrack(t.notes).list) expect(() => noteFreq(ev.note)).not.toThrow();
    }
  });

  it('移調できる', () => {
    expect(transpose('A4 B4:4 - C5', 2)).toBe('B4 C#5:4 - D5');
  });
});
