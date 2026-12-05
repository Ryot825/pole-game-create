import Phaser from 'phaser';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { DEX_CATEGORIES, SPECIES, SpeciesDef } from '../data/takemon';
import { TYPE_COLORS, TYPE_NAMES } from '../data/types';
import { controls } from '../input/Controls';
import { sfx } from '../audio/sound';
import { gameState } from '../state/gameState';
import { dexCount, dexEntries, evolutionChain, habitat } from '../state/dex';

export interface DexSceneData {
  onDone: () => void;
}

const ROW_H = 64;
const LIST_TOP = 150;
/** おしっぱなしで カーソルが うごく かんかく（ms） */
const REPEAT_MS = 140;

/** タケモンずかん（いっぱん・じゅんでんせつ・でんせつ・レア） */
export class DexScene extends Phaser.Scene {
  private data_!: DexSceneData;
  private tab = 0;
  private cursor = 0;
  private top = 0;
  private detail = false;
  private layer?: Phaser.GameObjects.Container;
  private viewH = 0;
  private nextMove = 0;
  private lastDir: string | null = null;

  constructor() {
    super('DexScene');
  }

  init(data: DexSceneData): void {
    this.data_ = data;
    this.tab = 0;
    this.cursor = 0;
    this.top = 0;
    this.detail = false;
    this.lastDir = null;
  }

  create(): void {
    this.viewH = this.scale.height - PAD_AREA_HEIGHT;
    this.add.rectangle(0, 0, this.scale.width, this.viewH, 0xc83a3a).setOrigin(0);
    controls.reset();
    sfx('menu');
    this.draw();
  }

  private get rows(): number {
    return Math.max(4, Math.floor((this.viewH - LIST_TOP - 20) / ROW_H));
  }

  private get entries(): SpeciesDef[] {
    return dexEntries(DEX_CATEGORIES[this.tab].id);
  }

  update(time: number): void {
    if (controls.consume('B')) {
      sfx('cancel');
      if (this.detail) {
        this.detail = false;
        this.draw();
      } else {
        this.scene.stop();
        this.data_.onDone();
      }
      return;
    }
    if (controls.consume('A') && !this.detail) {
      const sp = this.entries[this.cursor];
      if (sp && gameState.seen.has(sp.id)) {
        sfx('select');
        this.detail = true;
        this.draw();
      } else sfx('bump');
      return;
    }
    const dir = controls.direction;
    if (!dir) {
      this.lastDir = null;
      return;
    }
    if (dir === this.lastDir && time < this.nextMove) return;
    this.nextMove = time + (dir === this.lastDir ? REPEAT_MS : REPEAT_MS * 2.5);
    this.lastDir = dir;
    if (dir === 'left' || dir === 'right') {
      if (this.detail) return;
      this.tab = (this.tab + (dir === 'right' ? 1 : DEX_CATEGORIES.length - 1)) % DEX_CATEGORIES.length;
      this.cursor = 0;
      this.top = 0;
      sfx('select');
      this.draw();
      return;
    }
    const n = this.entries.length;
    // くわしい がめんでは みた ことの ある タケモンだけ じゅんに みる
    if (this.detail) {
      for (let i = 1; i < n; i++) {
        const j = (this.cursor + (dir === 'down' ? i : n - i)) % n;
        if (gameState.seen.has(this.entries[j].id)) {
          this.cursor = j;
          break;
        }
      }
    } else {
      this.cursor = Math.max(0, Math.min(n - 1, this.cursor + (dir === 'down' ? 1 : -1)));
      if (this.cursor < this.top) this.top = this.cursor;
      if (this.cursor >= this.top + this.rows) this.top = this.cursor - this.rows + 1;
    }
    sfx('select');
    this.draw();
  }

  private text(x: number, y: number, s: string, size: number, color = '#222034'): Phaser.GameObjects.Text {
    return this.add.text(x, y, s, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setResolution(2);
  }

  private draw(): void {
    this.layer?.destroy();
    this.layer = this.add.container(0, 0);
    this.drawTabs();
    if (this.detail) this.drawDetail(this.entries[this.cursor]);
    else this.drawList();
  }

  private drawTabs(): void {
    const L = this.layer!;
    const w = this.scale.width;
    L.add(this.text(w / 2, 14, 'タケモンずかん', 30, '#ffffff').setOrigin(0.5, 0));
    const tw = (w - 40) / DEX_CATEGORIES.length;
    DEX_CATEGORIES.forEach((c, i) => {
      const x = 20 + i * tw;
      const on = i === this.tab;
      L.add(this.add.graphics().fillStyle(on ? 0xffffff : 0x8a2020, 1).fillRoundedRect(x + 3, 58, tw - 6, 44, 12));
      L.add(this.text(x + tw / 2, 80, c.name, 20, on ? '#c83a3a' : '#f4d0d0').setOrigin(0.5));
    });
    const cnt = dexCount(gameState, DEX_CATEGORIES[this.tab].id);
    L.add(this.text(w / 2, 112, `みた ${cnt.seen}　つかまえた ${cnt.caught} / ${cnt.total}　（← → で きりかえ）`, 20, '#ffffff').setOrigin(0.5, 0));
  }

  private icon(sp: SpeciesDef, x: number, y: number, scale: number): Phaser.GameObjects.Image {
    const img = this.add.image(x, y, `takemon-${sp.id}`).setScale(scale);
    // みた だけ：くろい かげ
    if (!gameState.caught.has(sp.id)) img.setTint(0x222034).setTintMode(Phaser.TintModes.FILL);
    return img;
  }

  private drawList(): void {
    const L = this.layer!;
    const w = this.scale.width;
    const list = this.entries;
    L.add(this.add.graphics().fillStyle(0xfff8ec, 1).fillRoundedRect(16, LIST_TOP - 8, w - 32, this.rows * ROW_H + 16, 16));
    for (let r = 0; r < this.rows; r++) {
      const i = this.top + r;
      const sp = list[i];
      if (!sp) break;
      const y = LIST_TOP + r * ROW_H;
      if (i === this.cursor) L.add(this.add.graphics().fillStyle(0xffd8a0, 1).fillRoundedRect(24, y, w - 48, ROW_H - 4, 10));
      const seen = gameState.seen.has(sp.id);
      L.add(this.text(40, y + 16, `No.${String(sp.no).padStart(3, '0')}`, 24, '#5a5a6a'));
      if (seen) L.add(this.icon(sp, 200, y + ROW_H / 2 - 2, 1.6));
      L.add(this.text(250, y + 14, seen ? sp.name : '？？？', 28));
      if (gameState.caught.has(sp.id)) {
        const g = this.add.graphics();
        g.fillStyle(0xd83a3a, 1).fillCircle(w - 60, y + 30, 14);
        g.fillStyle(0xffffff, 1).fillRect(w - 74, y + 29, 28, 3);
        g.lineStyle(3, 0x222034, 1).strokeCircle(w - 60, y + 30, 14);
        L.add(g);
      }
    }
    // スクロールの めじるし
    if (this.top > 0) L.add(this.text(w - 40, LIST_TOP - 14, '▲', 20, '#c83a3a').setOrigin(0.5, 0));
    if (this.top + this.rows < list.length) L.add(this.text(w - 40, LIST_TOP + this.rows * ROW_H - 8, '▼', 20, '#c83a3a').setOrigin(0.5, 0));
  }

  private drawDetail(sp: SpeciesDef): void {
    const L = this.layer!;
    const w = this.scale.width;
    const caught = gameState.caught.has(sp.id);
    L.add(this.add.graphics().fillStyle(0xfff8ec, 1).fillRoundedRect(16, LIST_TOP - 8, w - 32, this.viewH - LIST_TOP - 8, 16));
    L.add(this.icon(sp, 150, LIST_TOP + 110, 6));
    L.add(this.text(290, LIST_TOP + 20, `No.${String(sp.no).padStart(3, '0')}`, 26, '#5a5a6a'));
    L.add(this.text(290, LIST_TOP + 56, sp.name, 36));
    if (!caught) {
      L.add(this.text(290, LIST_TOP + 120, '（まだ つかまえて いない）', 24, '#5a5a6a'));
      L.add(this.text(40, this.viewH - 50, '↑↓ ほかの タケモン　B もどる', 20, '#5a5a6a'));
      return;
    }
    L.add(this.add.graphics().fillStyle(TYPE_COLORS[sp.type], 1).fillRoundedRect(290, LIST_TOP + 112, 130, 42, 21));
    L.add(this.text(355, LIST_TOP + 133, TYPE_NAMES[sp.type], 26, '#ffffff').setOrigin(0.5));
    const wrap = { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#3a3a4a', lineSpacing: 6, wordWrap: { width: w - 100, useAdvancedWrap: true } };
    let y = LIST_TOP + 240;
    L.add(this.add.text(48, y, sp.description, wrap).setResolution(2));
    y += 120;
    L.add(this.text(48, y, 'すんでいる ところ', 22, '#c83a3a'));
    const where = this.add.text(48, y + 32, habitat(sp.id).join('・'), { ...wrap, fontSize: '22px' }).setResolution(2);
    L.add(where);
    y += 40 + where.height;
    const chain = evolutionChain(sp.id);
    if (chain.length > 1) {
      L.add(this.text(48, y, 'しんか', 22, '#c83a3a'));
      L.add(this.text(48, y + 32, chain.map((id) => (gameState.seen.has(id) ? SPECIES[id].name : '？？？')).join(' → '), 22, '#3a3a4a'));
    }
    L.add(this.text(40, this.viewH - 50, '↑↓ ほかの タケモン　B もどる', 20, '#5a5a6a'));
  }
}
