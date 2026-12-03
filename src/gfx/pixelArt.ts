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

// ---- 建物・街のタイル ----

/** 屋根（色違いを作るためパレットだけ差し替える） */
const ROOF_ROWS = [
  'RRRRRRRRRRRRRRRR',
  'RRRrRRRRRRRrRRRR',
  'RRRrRRRRRRRrRRRR',
  'rrrrrrrrrrrrrrrr',
  'RRRRRRRrRRRRRRRr',
  'RRRRRRRrRRRRRRRr',
  'RRRRRRRrRRRRRRRr',
  'rrrrrrrrrrrrrrrr',
  'RRRrRRRRRRRrRRRR',
  'RRRrRRRRRRRrRRRR',
  'RRRrRRRRRRRrRRRR',
  'rrrrrrrrrrrrrrrr',
  'RRRRRRRrRRRRRRRr',
  'RRRRRRRrRRRRRRRr',
  'RRRRRRRrRRRRRRRr',
  'KKKKKKKKKKKKKKKK',
];
const ROOF_COLORS: Record<string, [string, string]> = {
  red: ['#d8503a', '#a8382a'],
  purple: ['#8a6ad0', '#6a4ab0'],
  orange: ['#f08a3a', '#c86a20'],
  blue: ['#4a8ae0', '#2f6ab8'],
  green: ['#3aa05a', '#257a40'],
  brown: ['#a8703a', '#7a5028'],
};
for (const [name, [main, shade]] of Object.entries(ROOF_COLORS)) {
  SPRITES[`tile-roof-${name}`] = { palette: { R: main, r: shade, K: '#3a2a20' }, rows: ROOF_ROWS };
}

const WALL_PALETTE = {
  k: '#6a5440',
  c: '#d9c9a3',
  C: '#f2e6c9',
  K: '#3a2a20',
  B: '#8fc8ec',
  b: '#d8f0ff',
  D: '#8a5a2f',
  d: '#6a4020',
  Y: '#ffd84a',
};
SPRITES['tile-wall'] = {
  palette: WALL_PALETTE,
  rows: [
    'kkkkkkkkkkkkkkkk',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
  ],
};
SPRITES['tile-window'] = {
  palette: WALL_PALETTE,
  rows: [
    'kkkkkkkkkkkkkkkk',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'CCKKKKKKKKKKKKCC',
    'CCKbbBBBKBBBBKCC',
    'CCKbBBBBKBBBBKCC',
    'CCKBBBBBKBBBBKCC',
    'CCKKKKKKKKKKKKCC',
    'CCKBBBBBKBBBBKCC',
    'CCKBBBBBKBBBBKCC',
    'CCKBBBBBKBBBbKCC',
    'CCKKKKKKKKKKKKCC',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
    'CCCCCCCCCCCCCCCC',
    'cccccccccccccccc',
  ],
};
SPRITES['tile-door'] = {
  palette: WALL_PALETTE,
  rows: [
    'kkkkkkkkkkkkkkkk',
    'cccccccccccccccc',
    'CCCKKKKKKKKKKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDddDDddDKCCC',
    'CCCKDddDDddDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDDDDDDYDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDddDDddDKCCC',
    'CCCKDddDDddDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKDDDDDDDDKCCC',
    'CCCKKKKKKKKKKCCC',
  ],
};
SPRITES['tile-water'] = {
  palette: { A: '#4aa3df', a: '#9cd4f4' },
  rows: [
    'AAAAAAAAAAAAAAAA',
    'AAaaAAAAAAAAAAAA',
    'AAAAaaAAAAAAAAAA',
    'AAAAAAAAAAAaaAAA',
    'AAAAAAAAAaaAAAAA',
    'AAAAAAAAAAAAAAAA',
    'AAAAAAAAAAAAAAAA',
    'AaaAAAAAAAAAAAAA',
    'AAAaaAAAAAAAAAAA',
    'AAAAAAAAAAAAaaAA',
    'AAAAAAAAAAaaAAAA',
    'AAAAAAAAAAAAAAAA',
    'AAAAAAaaAAAAAAAA',
    'AAAAAAAAaaAAAAAA',
    'AAAAAAAAAAAAAAAA',
    'AAAAAAAAAAAAAAAA',
  ],
};
SPRITES['tile-fence'] = {
  palette: { G: '#7cc95a', K: '#5a3a1a', L: '#e0b07a', W: '#c8925a' },
  rows: [
    'GGGGGGGGGGGGGGGG',
    'GGKKKGGGGGGKKKGG',
    'GGKLKGGGGGGKLKGG',
    'KKKLKKKKKKKKLKKK',
    'LLLLLLLLLLLLLLLL',
    'WWWWWWWWWWWWWWWW',
    'KKKWKKKKKKKKWKKK',
    'GGKWKGGGGGGKWKGG',
    'KKKWKKKKKKKKWKKK',
    'LLLLLLLLLLLLLLLL',
    'WWWWWWWWWWWWWWWW',
    'KKKWKKKKKKKKWKKK',
    'GGKWKGGGGGGKWKGG',
    'GGKWKGGGGGGKWKGG',
    'GGKKKGGGGGGKKKGG',
    'GGGGGGGGGGGGGGGG',
  ],
};
SPRITES['tile-sign'] = {
  palette: { G: '#7cc95a', K: '#4a2f15', L: '#e8c48a', D: '#9a6a3a', W: '#c8925a' },
  rows: [
    'GGGGGGGGGGGGGGGG',
    'GKKKKKKKKKKKKKKG',
    'GKLLLLLLLLLLLLKG',
    'GKLDDDDLLDDDDLKG',
    'GKLLLLLLLLLLLLKG',
    'GKLDDDLLDDDDDLKG',
    'GKLLLLLLLLLLLLKG',
    'GKWWWWWWWWWWWWKG',
    'GKKKKKKKKKKKKKKG',
    'GGGGGGKWKGGGGGGG',
    'GGGGGGKWKGGGGGGG',
    'GGGGGGKWKGGGGGGG',
    'GGGGGGKWKGGGGGGG',
    'GGGGGKKKKKGGGGGG',
    'GGGGGGGGGGGGGGGG',
    'GGGGGGGGGGGGGGGG',
  ],
};

// ---- 建物の中のタイル ----
const FLOOR_PALETTE = { A: '#e0b07a', a: '#c48f58' };
const FLOOR_ROWS = [
  'AAAAAAAaAAAAAAAA',
  'AAAAAAAaAAAAAAAA',
  'AAAAAAAaAAAAAAAA',
  'aaaaaaaaaaaaaaaa',
  'AAAAAAAAAAAAAAAa',
  'AAAAAAAAAAAAAAAa',
  'AAAAAAAAAAAAAAAa',
  'aaaaaaaaaaaaaaaa',
  'AAAAAAAaAAAAAAAA',
  'AAAAAAAaAAAAAAAA',
  'AAAAAAAaAAAAAAAA',
  'aaaaaaaaaaaaaaaa',
  'AAAAAAAAAAAAAAAa',
  'AAAAAAAAAAAAAAAa',
  'AAAAAAAAAAAAAAAa',
  'aaaaaaaaaaaaaaaa',
];
SPRITES['tile-floor'] = { palette: FLOOR_PALETTE, rows: FLOOR_ROWS };
SPRITES['tile-inwall'] = {
  palette: { V: '#bcd8b4', v: '#a2c49a', K: '#4a5a44', B: '#7a5a3a' },
  rows: [
    'KKKKKKKKKKKKKKKK',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'VVVvVVVVVVVvVVVV',
    'BBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBB',
    'KKKKKKKKKKKKKKKK',
  ],
};
SPRITES['tile-mat'] = {
  palette: { ...FLOOR_PALETTE, R: '#c8403a', r: '#e8706a', K: '#5a1a1a' },
  rows: [
    'AAAAAAAaAAAAAAAA',
    'AKKKKKKKKKKKKKKA',
    'AKRRRRRRRRRRRRKA',
    'AKRrrrrrrrrrrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrRRRRRRRRrRKA',
    'AKRrrrrrrrrrrRKA',
    'AKRRRRRRRRRRRRKA',
    'AKKKKKKKKKKKKKKA',
    'aaaaaaaaaaaaaaaa',
  ],
};
SPRITES['tile-counter'] = {
  palette: { ...FLOOR_PALETTE, K: '#3a2a20', T: '#f4f4f4', t: '#d8d8d8', F: '#e86a8a', f: '#c84a6a' },
  rows: [
    'KKKKKKKKKKKKKKKK',
    'TTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTT',
    'tttttttttttttttt',
    'KKKKKKKKKKKKKKKK',
    'FFFFFFFFFFFFFFFF',
    'FFFFFFFFFFFFFFFF',
    'ffffffffffffffff',
    'FFFFFFFFFFFFFFFF',
    'FFFFFFFFFFFFFFFF',
    'ffffffffffffffff',
    'FFFFFFFFFFFFFFFF',
    'FFFFFFFFFFFFFFFF',
    'ffffffffffffffff',
    'KKKKKKKKKKKKKKKK',
    'aaaaaaaaaaaaaaaa',
  ],
};
SPRITES['tile-shelf'] = {
  palette: { K: '#3a2a20', W: '#9a6a3a', w: '#7a5028', R: '#d8503a', B: '#4a8ae0', G: '#3aa05a', Y: '#f0c020' },
  rows: [
    'KKKKKKKKKKKKKKKK',
    'KWWWWWWWWWWWWWWK',
    'KWRRBBGYYRBBGGwK',
    'KWRRBBGYYRBBGGwK',
    'KWRRBBGYYRBBGGwK',
    'KWwwwwwwwwwwwwwK',
    'KWWWWWWWWWWWWWWK',
    'KWBGGYRRBBYGRRwK',
    'KWBGGYRRBBYGRRwK',
    'KWBGGYRRBBYGRRwK',
    'KWwwwwwwwwwwwwwK',
    'KWWWWWWWWWWWWWWK',
    'KWYYRBBGGRRYBBwK',
    'KWYYRBBGGRRYBBwK',
    'KWwwwwwwwwwwwwwK',
    'KKKKKKKKKKKKKKKK',
  ],
};
SPRITES['tile-table'] = {
  palette: { ...FLOOR_PALETTE, K: '#3a2a20', W: '#a8703a', w: '#7a5028', L: '#c89060' },
  rows: [
    'AAAAAAAaAAAAAAAA',
    'AKKKKKKKKKKKKKKA',
    'AKLLLLLLLLLLLLKA',
    'AKWWWWWWWWWWWWKA',
    'AKWWWWWWWWWWWWKA',
    'AKWWWWWWWWWWWWKA',
    'AKWWWWWWWWWWWWKA',
    'AKWWWWWWWWWWWWKA',
    'AKwwwwwwwwwwwwKA',
    'AKKKKKKKKKKKKKKA',
    'AAKwKAAAAAAKwKAA',
    'AAKwKAAAAAAKwKAA',
    'AAKwKAAAAAAKwKAa',
    'AAKKKAAAAAAKKKAa',
    'AAAAAAAAAAAAAAAa',
    'aaaaaaaaaaaaaaaa',
  ],
};
SPRITES['tile-machine'] = {
  palette: { ...FLOOR_PALETTE, K: '#2a2a34', M: '#b8bcc8', m: '#8a8e9a', S: '#5ae08a', R: '#e84a4a', W: '#ffffff' },
  rows: [
    'KKKKKKKKKKKKKKKK',
    'KMMMMMMMMMMMMMMK',
    'KMKKKKKKKKKKKKMK',
    'KMKSSSSSSSSSSKMK',
    'KMKSWSSSSSSSSKMK',
    'KMKSSSSSSSSSSKMK',
    'KMKKKKKKKKKKKKMK',
    'KMMMMMMMMMMMMMMK',
    'KMRRKMRRKMRRKMMK',
    'KMRWKMRWKMRWKMMK',
    'KMMMMMMMMMMMMMMK',
    'KmmmmmmmmmmmmmmK',
    'KmmmmmmmmmmmmmmK',
    'KKKKKKKKKKKKKKKK',
    'AAAAAAAAAAAAAAAa',
    'aaaaaaaaaaaaaaaa',
  ],
};
SPRITES['tile-plant'] = {
  palette: { ...FLOOR_PALETTE, K: '#1f4a1a', G: '#3aa05a', L: '#7cd86a', P: '#c86a3a', p: '#9a4a28' },
  rows: [
    'AAAAAAKKKAAAAAAA',
    'AAAAAKLLGKAAAAAA',
    'AAAKKKLGGKKKAAAA',
    'AAKLLGKGKLLGKAAA',
    'AKLLGGGKGGLGGKAA',
    'AKLGGKGGGKGGGKAA',
    'AAKGKLLGGLLKGKAA',
    'AAKKLLGGGGLGKKAa',
    'AAAKGGGKGGGGKAAa',
    'AAAAKKKKKKKKAAAa',
    'AAAAKPPPPPPKAAAa',
    'aaaaKPPPPPPKaaaa',
    'AAAAKpPPPPpKAAAA',
    'AAAAAKppppKAAAAA',
    'AAAAAKKKKKKAAAAA',
    'aaaaaaaaaaaaaaaa',
  ],
};

// ---- 人物（主人公の絵の色違い） ----
const PEOPLE: Record<string, Partial<typeof TRAINER_PALETTE>> = {
  mom: { R: '#8a4a2a', W: '#8a4a2a', H: '#8a4a2a', B: '#f08ab0', N: '#a85a80' },
  prof: { R: '#c8c8c8', W: '#c8c8c8', H: '#c8c8c8', B: '#f8f8f8', N: '#6a6a6a' },
  assistant: { R: '#3a3a3a', W: '#3a3a3a', H: '#3a3a3a', B: '#f8f8f8', N: '#4a6aa8' },
  nurse: { R: '#ff9ec4', W: '#ffffff', H: '#ff9ec4', B: '#ffffff', N: '#ff9ec4' },
  clerk: { R: '#3a6fd8', W: '#ffffff', B: '#3aa04a', N: '#3a3a5a' },
  boy: { R: '#2f9a4a', W: '#ffffff', B: '#f0c020', N: '#4a4a4a' },
  girl: { R: '#d86a2a', W: '#d86a2a', H: '#d86a2a', B: '#e84a8a', N: '#f4f4f4' },
  oldman: { R: '#e0e0e0', W: '#e0e0e0', H: '#e0e0e0', B: '#8a6a4a', N: '#5a4a3a' },
  leader: { R: '#f0c020', W: '#2a2a2a', H: '#f0c020', B: '#2a2a34', N: '#f0c020' },
  gymtrainer: { R: '#e84a4a', W: '#ffffff', B: '#f4f4f4', N: '#e84a4a' },
};
export const PERSON_KINDS = Object.keys(PEOPLE);
for (const [kind, colors] of Object.entries(PEOPLE)) {
  for (const facing of ['down', 'up', 'right'] as const) {
    SPRITES[`${kind}-${facing}`] = {
      palette: { ...TRAINER_PALETTE, ...colors },
      rows: SPRITES[`trainer-${facing}`].rows,
    };
  }
}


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
