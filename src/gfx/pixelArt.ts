/**
 * 文字で描いたドット絵の定義。1 文字 = 1 ドット、'.' は透明。
 * 本番の絵ができるまでの仮素材として使う（M10 で画像に差し替える予定）。
 */
export interface PixelArt {
  palette: Record<string, string>;
  rows: string[];
}

const TRAINER_PALETTE = {
  K: '#222034',
  R: '#d83a3a',
  W: '#ffffff',
  S: '#f5c89a',
  H: '#6b3e1f',
  B: '#3a6fd8',
  N: '#2a3a6a',
};

export const SPRITES: Record<string, PixelArt> = {
  'trainer-down': {
    palette: TRAINER_PALETTE,
    rows: [
      '................',
      '.....KKKKKK.....',
      '....KRRRRRRK....',
      '...KRRRWWRRRK...',
      '..KKKKKKKKKKKK..',
      '...KSSSSSSSSK...',
      '...KSKSSSSKSK...',
      '...KSSSSSSSSK...',
      '....KSSSSSSK....',
      '...KBBBBBBBBK...',
      '..KSBBBBBBBBSK..',
      '..KSKBBBBBBKSK..',
      '....KNNNNNNK....',
      '....KNNKKNNK....',
      '....KKK..KKK....',
      '................',
    ],
  },
  'trainer-up': {
    palette: TRAINER_PALETTE,
    rows: [
      '................',
      '.....KKKKKK.....',
      '....KRRRRRRK....',
      '...KRRRRRRRRK...',
      '...KRRRRRRRRK...',
      '...KKKKKKKKKK...',
      '...KHHHHHHHHK...',
      '...KHHHHHHHHK...',
      '....KHHHHHHK....',
      '...KBBBBBBBBK...',
      '..KSBBBBBBBBSK..',
      '..KSKBBBBBBKSK..',
      '....KNNNNNNK....',
      '....KNNKKNNK....',
      '....KKK..KKK....',
      '................',
    ],
  },
  'trainer-right': {
    palette: TRAINER_PALETTE,
    rows: [
      '................',
      '.....KKKKKK.....',
      '....KRRRRRRK....',
      '...KRRRRRWWRK...',
      '...KKKKKKKKKKKK.',
      '...KHHSSSSSSK...',
      '...KHSSSSKSSK...',
      '...KHSSSSSSSK...',
      '....KSSSSSSK....',
      '....KBBBBBBK....',
      '....KBBSSBBK....',
      '....KBBSSBBK....',
      '....KNNNNNNK....',
      '....KNNKNNK.....',
      '....KKK.KKK.....',
      '................',
    ],
  },
  // ---- マップタイル ----
  'tile-grass': {
    palette: { G: '#7cc95a', g: '#6ab64b' },
    rows: [
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGGGGGgGGGG',
      'GGgGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGgGGGGGGGGG',
      'GGGGGGGGGGGGGGgG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GgGGGGGGGGgGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGgGGGGGGGGGG',
      'GGGGGGGGGGGGGgGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGGGgGGGGGG',
      'GGGGGGGGGGGGGGGG',
    ],
  },
  'tile-tallgrass': {
    palette: { G: '#4f9a3a', D: '#2f6e25', L: '#8ad86a' },
    rows: [
      'GGGGGGGGGGGGGGGG',
      'GLGGGGLGGGGLGGGG',
      'GDLGGGDLGGGDLGGG',
      'DGDLGDGDLGDGDLGG',
      'DGDGGDGDGGDGDGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGLGGGGLGGGGLGG',
      'GGGDLGGGDLGGGDLG',
      'GGDGDLGDGDLGDGDL',
      'GGDGDGGDGDGGDGDG',
      'GGGGGGGGGGGGGGGG',
      'GLGGGGLGGGGLGGGG',
      'GDLGGGDLGGGDLGGG',
      'DGDLGDGDLGDGDLGG',
      'DGDGGDGDGGDGDGGG',
      'GGGGGGGGGGGGGGGG',
    ],
  },
  'tile-path': {
    palette: { P: '#e3cf8f', p: '#cdb774' },
    rows: [
      'PPPPPPPPPPPPPPPP',
      'PPPPPPPPPPPpPPPP',
      'PPPpPPPPPPPPPPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPPPPPpPPPPPPP',
      'PPPPPPPPPPPPPPpP',
      'PpPPPPPPPPPPPPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPPPpPPPPPPPPP',
      'PPPPPPPPPPPPpPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPpPPPPPPPPPPPP',
      'PPPPPPPPPPpPPPPP',
      'PPPPPPPPPPPPPPPP',
      'PPPPPPpPPPPPPPPp',
      'PPPPPPPPPPPPPPPP',
    ],
  },
  'tile-bamboo': {
    palette: { G: '#7cc95a', K: '#1f4a1a', B: '#3f9a3a', L: '#8fd870', J: '#2f7a2a' },
    rows: [
      'GKBLKGGGGKBLKGGG',
      'GKBLKGGGGKBLKGGG',
      'GKJJKGGGGKBLKGGG',
      'GKBLKGGGGKJJKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKJJKGKJJKBLKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKBLKGKBLKJJKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKBLKGKBLKBLKGGG',
      'GKJJKGKBLKBLKGGG',
      'GKBLKGKJJKBLKGGG',
      'GKBLKGKBLKBLKGGG',
      'GGGGGGGGGGGGGGGG',
    ],
  },
  'tile-flower': {
    palette: { G: '#7cc95a', R: '#ff6f8a', Y: '#ffe066', W: '#ffffff' },
    rows: [
      'GGGGGGGGGGGGGGGG',
      'GGGRGGGGGGGGGGGG',
      'GGRYRGGGGGGGGGGG',
      'GGGRGGGGGGGWGGGG',
      'GGGGGGGGGGWYWGGG',
      'GGGGGGGGGGGWGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGG',
      'GGGGGGWGGGGGGGGG',
      'GGGGGWYWGGGGGRGG',
      'GGGGGGWGGGGGRYRG',
      'GGGGGGGGGGGGGRGG',
      'GGGGGGGGGGGGGGGG',
      'GGRGGGGGGGGGGGGG',
      'GRYRGGGGGGGGGGGG',
      'GGRGGGGGGGGGGGGG',
    ],
  },
};

/** 全行が同じ幅で、パレットにない文字を使っていないか確認する */
export function validatePixelArt(art: PixelArt): string | null {
  if (art.rows.length === 0) return '行がありません';
  const width = art.rows[0].length;
  for (let y = 0; y < art.rows.length; y++) {
    const row = art.rows[y];
    if (row.length !== width) return `${y} 行目の幅が ${row.length}（期待値 ${width}）`;
    for (const ch of row) {
      if (ch !== '.' && !(ch in art.palette)) return `${y} 行目に未定義の色 "${ch}"`;
    }
  }
  return null;
}
