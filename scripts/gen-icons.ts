/**
 * PWA / ホーム画面用アイコンを生成する（node scripts/gen-icons.ts）。
 * ゲーム内と同じ文字ドット絵から PNG を作るので、外部ツールは不要。
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { SPRITES } from '../src/gfx/pixelArt.ts';

const BG = '#1b2a1b';
const GRID = 22; // 16 ドットの絵の周りに余白をとる
const art = SPRITES['trainer-down'];

function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}

function colorAt(gx: number, gy: number): [number, number, number] {
  const ox = (GRID - 16) / 2;
  const oy = (GRID - 16) / 2;
  const ch = art.rows[gy - oy]?.[gx - ox];
  if (ch && ch !== '.') return hex(art.palette[ch]);
  // 下半分は草むらの色にする
  return gy >= GRID - 5 ? hex('#4f9a3a') : hex(BG);
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function png(size: number): Buffer {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0; // フィルタなし
    for (let x = 0; x < size; x++) {
      const [r, g, b] = colorAt(Math.floor((x * GRID) / size), Math.floor((y * GRID) / size));
      const i = y * (size * 3 + 1) + 1 + x * 3;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // ビット深度
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync('public/icons', { recursive: true });
for (const [name, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
] as const) {
  writeFileSync(`public/icons/${name}`, png(size));
  console.log(`public/icons/${name} (${size}x${size})`);
}
