import Phaser from 'phaser';
import { isTestMode } from '../state/testMode';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { SPECIES } from '../data/takemon';
import { MOVES } from '../data/moves';
import { ITEMS } from '../data/items';
import { TYPE_COLORS, TYPE_NAMES } from '../data/types';
import { gameState, GYM_BADGES, PLAYER_NAME } from '../state/gameState';
import { calcStats, expForLevel, MAX_LEVEL, TakemonInstance } from '../state/takemon';
import { saveGame, SavePosition } from '../state/save';
import { ask, pickFromList, say } from '../ui/dialog';
import { isMuted, setMuted, sfx } from '../audio/sound';
import type { PvpSceneData } from './PvpScene';
import type { DexSceneData } from './DexScene';
import { MAPS } from '../world/maps';
import { NO_TELEPORT, teleportSpots } from '../world/teleport';

export interface MenuSceneData {
  position: SavePosition;
  /** ワープのはねを つかった ときは とびさきが はいる */
  onDone: (teleport?: SavePosition) => void;
}

/** B ボタンで開くメニュー（タケモン・バッグ・レポート） */
export class MenuScene extends Phaser.Scene {
  private data_!: MenuSceneData;
  private panel?: Phaser.GameObjects.Container;
  private viewH = 0;
  private teleportTo?: SavePosition;

  constructor() {
    super('MenuScene');
  }

  init(data: MenuSceneData): void {
    this.data_ = data;
    this.teleportTo = undefined;
  }

  create(): void {
    const { width, height } = this.scale;
    this.viewH = height - PAD_AREA_HEIGHT;
    this.add.rectangle(0, 0, width, this.viewH, 0x14200f, 0.94).setOrigin(0);
    sfx('menu');
    this.run().then(() => {
      this.scene.stop();
      this.data_.onDone(this.teleportTo);
    });
  }

  private text(x: number, y: number, s: string, size: number, color = '#ffffff'): Phaser.GameObjects.Text {
    return this.add.text(x, y, s, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setResolution(2);
  }

  private async run(): Promise<void> {
    for (;;) {
      this.drawParty();
      const c = await ask(['なにを する？'], ['タケモン', 'バッグ', 'ずかん', 'レポート', 'つうしん', isMuted() ? 'おと：オフ' : 'おと：オン', 'とじる']);
      if (c === 0) await this.partyMenu();
      else if (c === 1) {
        await this.bagMenu();
        if (this.teleportTo) return;
      } else if (c === 2) await this.openDex();
      else if (c === 3) await this.report();
      else if (c === 4) await this.linkBattle();
      else if (c === 5) {
        setMuted(!isMuted());
        sfx('select');
      } else return;
    }
  }

  /** タケモンずかん（べつの がめん） */
  private openDex(): Promise<void> {
    return new Promise((resolve) => {
      const data: DexSceneData = { onDone: resolve };
      this.scene.launch('DexScene', data);
    });
  }

  /** つうしん（たいせん・ともだちの きろく。べつの がめんで おこなう） */
  private async linkBattle(): Promise<void> {
    const c = await ask(['つうしんで なにを する？'], ['つうしん たいせん', 'ともだちの きろくを みる', 'やめる']);
    if (c === 2 || c < 0) return;
    const mode = c === 0 ? 'battle' : 'record';
    const place = MAPS[this.data_.position.mapId]?.name ?? '？？？';
    return new Promise((resolve) => {
      const data: PvpSceneData = { onDone: resolve, mode, place };
      this.scene.launch('PvpScene', data);
    });
  }

  // ---- 画面 ----

  private clearPanel(): Phaser.GameObjects.Container {
    this.panel?.destroy();
    this.panel = this.add.container(0, 0);
    return this.panel;
  }

  /** 手持ちの一覧とおかね・バッジ */
  private drawParty(): void {
    const { width } = this.scale;
    const p = this.clearPanel();
    p.add(this.text(32, 26, `${PLAYER_NAME}`, 40, '#ffe066'));
    p.add(this.text(width - 32, 30, `おかね ${gameState.money}えん`, 32).setOrigin(1, 0));
    // バッジが ふえても はみださない ように ★ で ならべる
    const n = gameState.badges.length;
    const total = Math.max(GYM_BADGES.length, n);
    p.add(this.text(32, 80, `バッジ ${n}こ  ${'★'.repeat(n)}${'☆'.repeat(total - n)}`, 26, '#cfe8c0'));
    if (gameState.party.length === 0) {
      p.add(this.text(width / 2, 220, 'まだ タケモンを もっていない', 30, '#cfe8c0').setOrigin(0.5));
      return;
    }
    // 会話ウィンドウ（下から 約 260px）に かからないように 並べる
    const rowH = Math.min(118, (this.viewH - 262 - 124) / gameState.party.length);
    const compact = rowH < 96;
    gameState.party.forEach((t, i) => {
      const y = 124 + i * rowH;
      const h = rowH - 8;
      const g = this.add.graphics();
      g.fillStyle(0xffffff, i === 0 ? 1 : 0.92).fillRoundedRect(20, y, width - 40, h, 14);
      g.fillStyle(TYPE_COLORS[SPECIES[t.species].type], 1).fillRoundedRect(20, y, 12, h, 6);
      p.add(g);
      p.add(this.add.image(80, y + h / 2, `takemon-${t.species}`).setScale(Math.min(3, (h - 6) / 32)));
      const name = SPECIES[t.species].name + (i === 0 && !compact ? '（せんとう）' : '');
      if (compact) {
        p.add(this.text(130, y + h / 2, `${name} Lv${t.level}`, 26, '#222034').setOrigin(0, 0.5));
        this.hpBar(p, t, width - 300, y + h / 2 - 9, 150);
      } else {
        p.add(this.text(144, y + 10, name, 30, '#222034'));
        p.add(this.text(width - 44, y + 12, `Lv${t.level}`, 30, '#222034').setOrigin(1, 0));
        this.hpBar(p, t, 144, y + h - 38, width - 360);
      }
    });
  }

  private hpBar(p: Phaser.GameObjects.Container, t: TakemonInstance, x: number, y: number, w: number): void {
    const max = calcStats(t.species, t.level).hp;
    const r = Math.max(0, t.hp) / max;
    const g = this.add.graphics();
    g.fillStyle(0x222034, 1).fillRoundedRect(x, y, w, 18, 9);
    g.fillStyle(r > 0.5 ? 0x4ac04a : r > 0.2 ? 0xe8c03a : 0xe04a3a, 1).fillRoundedRect(x + 3, y + 3, Math.max(0, (w - 6) * r), 12, 6);
    p.add(g);
    p.add(this.text(x + w + 14, y - 8, t.hp <= 0 ? 'ひんし' : `${t.hp}/${max}`, 26, t.hp <= 0 ? '#d83a3a' : '#222034'));
  }

  /** 1 体の くわしい つよさ */
  private drawDetail(t: TakemonInstance): void {
    const { width } = this.scale;
    const sp = SPECIES[t.species];
    const st = calcStats(t.species, t.level);
    const p = this.clearPanel();
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1).fillRoundedRect(20, 20, width - 40, Math.max(450, this.viewH - 290), 20);
    p.add(g);
    p.add(this.add.image(150, 120, `takemon-${t.species}`).setScale(5));
    p.add(this.text(280, 40, `No.${sp.no} ${sp.name}`, 34, '#222034'));
    const badge = this.add.graphics().fillStyle(TYPE_COLORS[sp.type], 1).fillRoundedRect(280, 92, 130, 42, 21);
    p.add(badge);
    p.add(this.text(345, 113, TYPE_NAMES[sp.type], 26).setOrigin(0.5));
    p.add(this.text(430, 96, `Lv${t.level}`, 30, '#222034'));
    const next = t.level >= MAX_LEVEL ? '-' : `${expForLevel(t.level + 1) - t.exp}`;
    p.add(this.text(280, 150, `つぎの レベルまで ${next}`, 24, '#5a5a6a'));
    const stats = [
      ['HP', `${Math.max(0, t.hp)} / ${st.hp}`],
      ['こうげき', `${st.atk}`],
      ['ぼうぎょ', `${st.def}`],
      ['すばやさ', `${st.spd}`],
    ];
    stats.forEach(([k, v], i) => {
      p.add(this.text(60, 215 + i * 38, k, 28, '#5a5a6a'));
      p.add(this.text(330, 215 + i * 38, v, 28, '#222034').setOrigin(1, 0));
    });
    t.moves.forEach((m, i) => {
      const def = MOVES[m.id];
      const y = 215 + i * 38;
      const mg = this.add.graphics().fillStyle(TYPE_COLORS[def.type], 1).fillCircle(380, y + 17, 9);
      p.add(mg);
      p.add(this.text(398, y, def.name, 26, '#222034'));
      p.add(this.text(width - 44, y + 2, `${m.pp}/${def.pp}`, 24, '#5a5a6a').setOrigin(1, 0));
    });
    p.add(
      this.add
        .text(60, 375, sp.description, { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#3a3a4a', lineSpacing: 6, wordWrap: { width: width - 120, useAdvancedWrap: true } })
        .setResolution(2),
    );
  }

  // ---- メニューの中身 ----

  private partyLabels(): string[] {
    return gameState.party.map((t) => `${SPECIES[t.species].name} Lv${t.level}`);
  }

  private async partyMenu(): Promise<void> {
    if (gameState.party.length === 0) {
      await say(['まだ タケモンを もっていない！']);
      return;
    }
    for (;;) {
      this.drawParty();
      const i = await ask(['どの タケモン？'], [...this.partyLabels(), 'もどる']);
      if (i < 0 || i >= gameState.party.length) return;
      const t = gameState.party[i];
      const name = SPECIES[t.species].name;
      const a = await ask([`${name}を どうする？`], ['つよさを みる', 'せんとうに する', 'もどる']);
      if (a === 0) {
        this.drawDetail(t);
        await say([`${name}の つよさ`]);
      } else if (a === 1) {
        if (i === 0) await say([`${name}は もう\nせんとうに いる！`]);
        else {
          gameState.moveToFront(i);
          this.drawParty();
          await say([`${name}を せんとうに した！`]);
        }
      }
    }
  }

  private async bagMenu(): Promise<void> {
    for (;;) {
      this.drawParty();
      const ids = Object.keys(gameState.bag).filter((id) => gameState.bag[id] > 0 && ITEMS[id]);
      if (ids.length === 0) {
        await say(['バッグに なにも はいって いない！']);
        return;
      }
      const i = await pickFromList('どれを つかう？', ids.map((id) => `${ITEMS[id].name} ×${gameState.bag[id]}`), undefined, 5);
      if (i < 0) return;
      const item = ITEMS[ids[i]];
      if (item.spraySteps) {
        if (gameState.sprayLeft > 0) {
          await say([`まだ スプレーの こうかが\nのこって いる！（あと ${gameState.sprayLeft}ぽ）`]);
          continue;
        }
        gameState.useSpray(item.id);
        sfx('heal');
        await say([`${item.name}を つかった！`, `${item.spraySteps}ぽ あるく あいだ\nやせいの タケモンに あわなく なる。`]);
        continue;
      }
      if (item.teleport) {
        if (NO_TELEPORT.includes(this.data_.position.mapId)) {
          await say(['ここでは つかえない！']);
          continue;
        }
        const spots = teleportSpots(gameState);
        const j = await pickFromList('どこへ とびますか？', spots.map((s) => s.name), undefined, 5);
        if (j < 0) continue;
        gameState.bag[item.id]--;
        if (gameState.bag[item.id] <= 0) delete gameState.bag[item.id];
        sfx('evolve');
        await say([`${item.name}を つかった！`, `${spots[j].name}へ とんで いく……！`]);
        this.teleportTo = { ...spots[j].to };
        return;
      }
      if (!item.heal && !item.revive && !item.ppRestore) {
        await say([item.description, 'ここでは つかえない！']);
        continue;
      }
      if (gameState.party.length === 0) continue;
      const m = await ask([`${item.name}を\nだれに つかう？`], [...this.partyLabels(), 'もどる']);
      if (m < 0 || m >= gameState.party.length) continue;
      const t = gameState.party[m];
      if (item.revive) {
        const name = SPECIES[t.species].name;
        if (gameState.useReviveItem(item.id, t) <= 0) {
          await say(['つかっても こうかが ないよ']);
          continue;
        }
        sfx('heal');
        this.drawParty();
        await say([`${name}は げんきを とりもどした！`]);
        continue;
      }
      if (item.ppRestore) {
        const name = SPECIES[t.species].name;
        if (!gameState.usePpItem(item.id, t)) {
          await say(['つかっても こうかが ないよ']);
          continue;
        }
        sfx('heal');
        await say([`${name}の わざの PPが\nぜんぶ もどった！`]);
        continue;
      }
      const healed = gameState.useHealItem(item.id, t);
      const name = SPECIES[t.species].name;
      if (healed <= 0) {
        await say([t.hp <= 0 ? `${name}は ひんしで\nつかえない！` : 'つかっても こうかが ないよ']);
        continue;
      }
      sfx('heal');
      this.drawParty();
      await say([`${name}の HPが\n${healed} かいふくした！`]);
    }
  }

  private async report(): Promise<void> {
    if (isTestMode()) {
      await say(['いまは テストモード なので\nレポートは かけません。']);
      return;
    }
    const yes = await ask(['いままでの ぼうけんを\nレポートに かきこみますか？'], ['はい', 'いいえ']);
    if (yes !== 0) return;
    if (saveGame(this.data_.position)) {
      sfx('save');
      await say([`${PLAYER_NAME}は レポートに\nしっかり かきのこした！`]);
    } else {
      await say(['レポートを かきこめなかった……\n（ブラウザの せっていを\n たしかめてください）']);
    }
  }
}
