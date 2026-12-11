import Phaser from 'phaser';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { PvpAction, PvpEvent, PvpSide, PvpResult } from '../battle/pvp';
import { SPECIES } from '../data/takemon';
import { MOVES, moveSub } from '../data/moves';
import { TYPE_COLORS, TYPE_NAMES } from '../data/types';
import { gameState } from '../state/gameState';
import { calcStats } from '../state/takemon';
import { currentMusic, playMusic, sfx } from '../audio/sound';
import { ask, dialog, say } from '../ui/dialog';
import { ButtonGrid, GridItem } from '../ui/ButtonGrid';
import { controls } from '../input/Controls';
import { hostRoom, joinRoom, Link, PendingRoom } from '../net/link';
import { PvpSession } from '../net/session';
import { buildRecord, exchangeRecords, TrainerRecord } from '../net/record';

export interface PvpSceneData {
  onDone: () => void;
  /** 'record' なら たたかわずに おたがいの きろくを みせあう */
  mode?: 'battle' | 'record';
  /** いま いる ばしょの なまえ（きろくで あいてに みせる） */
  place?: string;
}

type View = 'player' | 'enemy';

interface InfoBox {
  name: Phaser.GameObjects.Text;
  level: Phaser.GameObjects.Text;
  bar: Phaser.GameObjects.Graphics;
  hpText?: Phaser.GameObjects.Text;
  container: Phaser.GameObjects.Container;
  shown: number;
}

const BAR_W = 240;

/**
 * つうしん たいせん。
 * へやを つくる ひとが あいことば（4 けたの すうじ）を ともだちに おしえて、
 * ともだちが それを いれると つながる。てもちの HP は へらない。
 */
export class PvpScene extends Phaser.Scene {
  private data_!: PvpSceneData;
  private viewH = 0;
  private menu?: ButtonGrid;
  private session?: PvpSession;
  private status?: Phaser.GameObjects.Text;
  private sprites!: Record<View, Phaser.GameObjects.Image>;
  private homes!: Record<View, { x: number; y: number; scale: number }>;
  private info!: Record<View, InfoBox>;
  private musicBefore: ReturnType<typeof currentMusic> = null;

  constructor() {
    super('PvpScene');
  }

  init(data: PvpSceneData): void {
    this.data_ = data;
    this.menu = undefined;
    this.session = undefined;
  }

  create(): void {
    const { width, height } = this.scale;
    this.viewH = height - PAD_AREA_HEIGHT;
    this.cameras.main.setViewport(0, 0, width, this.viewH);
    this.add.rectangle(0, 0, width, this.viewH, 0x14200f, 1).setOrigin(0);
    this.musicBefore = currentMusic();
    this.run()
      .catch((e) => console.error(e))
      .finally(() => this.leave());
  }

  update(): void {
    if (!dialog.isOpen) this.menu?.update();
  }

  // ---------------- つなぐ まで ----------------

  private async run(): Promise<void> {
    if (this.data_.mode === 'record') return this.runRecord();
    if (gameState.party.length === 0) {
      await say(['タケモンを もって いないと\nつうしん たいせんは できない！']);
      return;
    }
    const c = await ask(
      ['つうしん たいせん！\nともだちと タケモンで たたかおう！', 'いまの てもちで たたかうよ。\n（HPは まんたんで はじまって\nおわっても へらないよ）', 'どうする？'],
      ['へやを つくる', 'へやに はいる', 'やめる'],
    );
    if (c === 2) return;
    let link: Link | null;
    try {
      link = c === 0 ? await this.host() : await this.join();
    } catch (e) {
      console.warn(e);
      this.clearStatus();
      await say(['つうしんに しっぱい しました……', 'インターネットに つながって いるか\nたしかめて もういちど ためしてね。']);
      return;
    }
    if (!link) return;
    const me: PvpSide = c === 0 ? 'a' : 'b';
    const session = (this.session = new PvpSession(link, me));
    this.setStatus('あいての じゅんびを まっています……');
    try {
      await session.start(gameState.party);
    } catch (e) {
      this.clearStatus();
      const msg = (e as Error).message;
      if (msg === 'mode') {
        await say(['あいては「ともだちの きろく」を\nえらんで いる みたい……', 'おなじ ものを えらんで\nもういちど つないでね。']);
        session.close();
        return;
      }
      await say([msg === 'version' ? 'あいての ゲームの バージョンが\nちがう みたい……\nアプリを ひらきなおして みてね。' : 'つうしんが きれました……']);
      session.close();
      return;
    }
    this.clearStatus();
    sfx('select');
    await this.battle();
  }

  // ---------------- ともだちの きろく ----------------

  private async runRecord(): Promise<void> {
    const c = await ask(
      ['ともだちの きろくを みよう！\nバッジ・てもち・ボックスの\nタケモンを みせあうよ。', '（みる だけ なので\nタケモンは かわらないよ）', 'どうする？'],
      ['へやを つくる', 'へやに はいる', 'やめる'],
    );
    if (c === 2) return;
    let link: Link | null;
    try {
      link = c === 0 ? await this.host() : await this.join();
    } catch (e) {
      console.warn(e);
      this.clearStatus();
      await say(['つうしんに しっぱい しました……', 'インターネットに つながって いるか\nたしかめて もういちど ためしてね。']);
      return;
    }
    if (!link) return;
    this.setStatus('きろくを もらって います……');
    let rec: TrainerRecord;
    try {
      rec = await exchangeRecords(link, buildRecord(gameState, this.data_.place ?? '？？？'));
    } catch (e) {
      this.clearStatus();
      const msg = (e as Error).message;
      await say([
        msg === 'mode'
          ? 'あいては「つうしん たいせん」を\nえらんで いる みたい……\nおなじ ものを えらんでね。'
          : msg === 'version'
            ? 'あいての ゲームの バージョンが\nちがう みたい……\nアプリを ひらきなおして みてね。'
            : 'つうしんが きれました……',
      ]);
      link.close();
      return;
    }
    this.clearStatus();
    // みせあったら もう つうしんは いらない（すこし まって とじる）
    this.time.delayedCall(1500, () => link!.close());
    sfx('select');
    await this.showRecord(rec);
  }

  /** ともだちの きろくを みせる */
  private async showRecord(rec: TrainerRecord): Promise<void> {
    const { width } = this.scale;
    const panel = this.add.container(0, 0);
    const txt = (x: number, y: number, t: string, size: number, color = '#ffffff') =>
      this.add.text(x, y, t, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color }).setResolution(2);
    let page = -1; // -1 = てもち、0〜 = ボックスの ページ
    const PER = 10;
    const pages = Math.max(1, Math.ceil(rec.box.length / PER));
    const starterName = rec.starter ? SPECIES[rec.starter].name : '？？？';
    for (;;) {
      panel.removeAll(true);
      panel.add(txt(32, 20, 'ともだちの きろく', 40, '#ffe066'));
      if (rec.cleared) panel.add(txt(width - 32, 28, rec.hall > 0 ? `★★★ でんどういり ${rec.hall}かい` : rec.legend ? '★★ でんせつ' : '★ クリア', rec.hall > 0 ? 24 : 30, '#ffb0e0').setOrigin(1, 0));
      panel.add(txt(32, 76, `いる ところ：${rec.place}`, 24));
      panel.add(txt(32, 110, `あいぼう：${starterName}　バッジ ${rec.badges.length}こ　しゅるい ${rec.kinds}`, 24));
      const short = rec.badges.map((b) => b.replace(/バッジ$/, ''));
      const badgeLine = short.length ? (short.length > 4 ? `${short.slice(0, 4).join(' ')}\n${short.slice(4).join(' ')}` : short.join(' ')) : '（バッジは まだ ないよ）';
      panel.add(txt(32, 142, badgeLine, 18, '#c8e8a0'));
      const top = short.length > 4 ? 200 : 186;
      if (page < 0) {
        panel.add(txt(32, top, `てもち（${rec.party.length}）`, 28, '#ffe066'));
        const cw = (width - 48) / 3;
        rec.party.forEach((m, i) => {
          const x = 24 + (i % 3) * cw;
          const y = top + 44 + Math.floor(i / 3) * 150;
          const g = this.add.graphics().fillStyle(0x2d3f24, 1).fillRoundedRect(x + 4, y, cw - 8, 140, 14);
          const img = this.add.image(x + cw / 2, y + 86, `takemon-${m.species}`).setOrigin(0.5, 1).setScale(2.4);
          panel.add([g, img, txt(x + cw / 2, y + 92, `${SPECIES[m.species].name}`, 20).setOrigin(0.5, 0), txt(x + cw / 2, y + 114, `Lv${m.level}`, 20, '#ffe066').setOrigin(0.5, 0)]);
        });
        if (!rec.party.length) panel.add(txt(32, top + 50, '（てもちは いないよ）', 24));
      } else {
        panel.add(txt(32, top, `ボックス（${rec.box.length}）　${page + 1}/${pages}`, 28, '#ffe066'));
        const list = rec.box.slice(page * PER, page * PER + PER);
        list.forEach((m, i) => {
          const x = 40 + (i % 2) * ((width - 80) / 2);
          const y = top + 50 + Math.floor(i / 2) * 50;
          panel.add(txt(x, y, `${SPECIES[m.species].name} Lv${m.level}`, 26));
        });
        if (!rec.box.length) panel.add(txt(32, top + 50, '（ボックスは からっぽ）', 24));
      }
      const labels = page < 0 ? ['ボックスを みる', 'とじる'] : page + 1 < pages ? ['つぎへ', 'てもち', 'とじる'] : ['てもち', 'とじる'];
      this.menu = new ButtonGrid(this, labels.map((label) => ({ label })), { x: 24, y: this.viewH - 112, w: width - 48, h: 96 }, true, labels.length);
      const i = await this.menu.choose();
      this.destroyMenu();
      const pick = labels[i];
      if (i < 0 || pick === 'とじる') break;
      sfx('select');
      if (pick === 'ボックスを みる') page = 0;
      else if (pick === 'つぎへ') page++;
      else page = -1;
    }
    panel.destroy();
  }

  /** へやを つくって まつ（やめたら null） */
  private async host(): Promise<Link | null> {
    this.setStatus('つうしんの じゅんびを しています……');
    const room: PendingRoom = await hostRoom();
    this.setStatus('あいことば\n\n\n\nともだちに おしえて、\n「へやに はいる」で\nこの すうじを いれて もらってね。\n\nまっています……', 32);
    const big = this.add
      .text(this.scale.width / 2, this.viewH * 0.32 - 70, room.code.split('').join(' '), { fontFamily: FONT_FAMILY, fontSize: '84px', fontStyle: 'bold', color: '#ffe066' })
      .setOrigin(0.5)
      .setResolution(2)
      .setDepth(11);
    this.events.once('statuscleared', () => big.destroy());
    const cancel = this.singleButton('やめる');
    const r = await Promise.race([room.link.then((l) => ({ link: l })), cancel.then(() => null)]);
    this.destroyMenu();
    if (!r) {
      room.cancel();
      room.link.catch(() => undefined);
      return null;
    }
    return r.link;
  }

  /** あいことばを いれて はいる（やめたら null） */
  private async join(): Promise<Link | null> {
    let code = '';
    for (;;) {
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'けす', '0', 'やめる'];
      const { width } = this.scale;
      const top = this.viewH - 450;
      this.setStatus(`あいことばを いれてね\n${(code + '____').slice(0, 4).split('').join(' ')}`, 46, false, top / 2);
      this.menu = new ButtonGrid(this, keys.map((label) => ({ label })), { x: 40, y: top, w: width - 80, h: 430 }, true, 3);
      const i = await this.menu.choose();
      this.destroyMenu();
      if (i < 0 || keys[i] === 'やめる') return null;
      if (keys[i] === 'けす') code = code.slice(0, -1);
      else if (code.length < 4) code += keys[i];
      sfx('select');
      if (code.length === 4) {
        this.setStatus(`あいことば ${code}\n\nつないで います……`, 40);
        try {
          return await joinRoom(code);
        } catch (e) {
          console.warn(e);
          this.clearStatus();
          await say([`あいことば ${code} の へやが\nみつかりませんでした。`, 'すうじを たしかめて\nもういちど いれてね。']);
          code = '';
        }
      }
    }
  }

  // ---------------- バトル ----------------

  private async battle(): Promise<void> {
    const s = this.session!;
    const b = s.battle;
    const me = s.me;
    const view = (side: PvpSide): View => (side === me ? 'player' : 'enemy');
    this.drawArena();
    playMusic('trainer');
    this.sprites.player.setVisible(false);
    this.sprites.enemy.setVisible(false);
    this.info.player.container.setVisible(false);
    this.info.enemy.container.setVisible(false);
    await say(['ともだちが\nしょうぶを しかけて きた！']);
    await this.play([{ type: 'sendOut', side: s.opp }, { type: 'text', text: `あいては\n${SPECIES[b.active[s.opp].mon.species].name}を くりだした！` }], view);
    await this.play([{ type: 'sendOut', side: me }, { type: 'text', text: `ゆけっ！ ${SPECIES[b.active[me].mon.species].name}！` }], view);

    let result: PvpResult | 'gaveup' | 'oppgaveup' | 'lost' | null = null;
    try {
      while (!b.result) {
        const action = await this.chooseAction();
        if (!action) continue;
        if (action === 'giveup') {
          s.giveUp();
          result = 'gaveup';
          break;
        }
        this.setStatus('あいてを まっています……', 32, true);
        const acts = await s.exchange(action);
        this.clearStatus();
        if (!acts) {
          result = 'oppgaveup';
          break;
        }
        await this.play(b.turn(acts), view);
        if (b.needReplace.a || b.needReplace.b) {
          const idx = b.needReplace[me] && !b.result ? await this.chooseParty(true) : -1;
          if (b.needReplace[s.opp]) this.setStatus('あいてが つぎの タケモンを\nえらんで います……', 32, true);
          const reps = await s.exchangeReplace(idx);
          this.clearStatus();
          if (!reps) {
            result = 'oppgaveup';
            break;
          }
          await this.play(b.replace(reps), view);
        }
      }
      result ??= b.result;
    } catch (e) {
      console.warn(e);
      this.clearStatus();
      result = 'lost';
    }

    const win = result === me || result === 'oppgaveup';
    if (win) playMusic('victory');
    const lines: Record<string, string[]> = {
      win: ['ともだちとの\nしょうぶに かった！'],
      lose: ['ともだちとの\nしょうぶに まけた……', 'つぎは がんばろう！'],
      draw: ['ひきわけ！\nいい しょうぶ だった！'],
      gaveup: ['こうさん した……'],
      oppgaveup: ['あいてが こうさん した！', 'ともだちとの\nしょうぶに かった！'],
      lost: ['つうしんが きれました……'],
    };
    const key = result === 'draw' || result === 'gaveup' || result === 'oppgaveup' || result === 'lost' ? result : win ? 'win' : 'lose';
    await say(lines[key]);
    await say(['てもちの タケモンは\nげんきな ままだよ！']);
    s.close();
  }

  private async chooseAction(): Promise<PvpAction | 'giveup' | null> {
    const b = this.session!.battle;
    const me = this.session!.me;
    const mon = b.active[me].mon;
    const cmd = await this.openMenu([{ label: 'たたかう' }, { label: 'タケモン' }, { label: 'こうさん' }], false, `${SPECIES[mon.species].name}は どうする？`);
    if (cmd === 0) {
      const items: GridItem[] = mon.moves.map((m) => {
        const def = MOVES[m.id];
        return { label: def.name, sub: moveSub(def, m.pp, TYPE_NAMES[def.type]), color: TYPE_COLORS[def.type], disabled: m.pp <= 0 && mon.moves.some((x) => x.pp > 0) };
      });
      const i = await this.openMenu(items, true, 'どの わざを つかう？');
      return i < 0 ? null : { type: 'move', index: i };
    }
    if (cmd === 1) {
      const i = await this.chooseParty(false);
      return i < 0 ? null : { type: 'switch', partyIndex: i };
    }
    if (cmd === 2) {
      const yes = await ask(['ほんとうに こうさん する？'], ['はい', 'いいえ']);
      return yes === 0 ? 'giveup' : null;
    }
    return null;
  }

  private async chooseParty(forced: boolean): Promise<number> {
    const b = this.session!.battle;
    const me = this.session!.me;
    const party = b.parties[me];
    for (;;) {
      const labels = party.map((t, i) => {
        const max = calcStats(t.species, t.level).hp;
        const mark = i === b.activeIndex[me] ? '（でている）' : t.hp <= 0 ? '（ひんし）' : '';
        return `${SPECIES[t.species].name} Lv${t.level} HP${t.hp}/${max}${mark}`;
      });
      const i = await ask([forced ? 'つぎに だす タケモンを\nえらんでください' : 'だれと こうたいする？'], forced ? labels : [...labels, 'やめる']);
      if (i >= party.length) return -1;
      if (b.canSwitchTo(me, i)) return i;
      await say([party[i].hp <= 0 ? 'その タケモンは\nたたかえない！' : 'すでに たたかって いる！']);
      if (!forced) return -1;
    }
  }

  private async play(events: PvpEvent[], view: (s: PvpSide) => View): Promise<void> {
    const b = this.session!.battle;
    for (const e of events) {
      switch (e.type) {
        case 'text':
          if (e.text.includes('ばつぐん')) sfx('super');
          else if (e.text.includes('いまひとつ')) sfx('weak');
          await say([e.text]);
          break;
        case 'attack': {
          const v = view(e.side);
          const me = this.sprites[v];
          const foe = this.sprites[v === 'player' ? 'enemy' : 'player'];
          await this.tween({ targets: me, x: `+=${v === 'player' ? 40 : -40}`, y: `${v === 'player' ? '-' : '+'}=20`, duration: 120, yoyo: true });
          sfx('hit');
          await this.tween({ targets: foe, alpha: 0.2, duration: 70, yoyo: true, repeat: 2 });
          break;
        }
        case 'hp':
          await this.animateHp(view(e.side), e.hp, e.maxHp);
          break;
        case 'faint':
          sfx('faint');
          await this.tween({ targets: this.sprites[view(e.side)], y: '+=60', alpha: 0, duration: 400 });
          break;
        case 'sendOut': {
          const v = view(e.side);
          const f = b.active[e.side];
          const box = this.info[v];
          box.name.setText(SPECIES[f.mon.species].name);
          box.level.setText(`Lv${f.mon.level}`);
          this.drawBar(box, f.mon.hp, f.stats.hp);
          box.container.setVisible(true);
          const sp = this.sprites[v];
          const h = this.homes[v];
          sp.setTexture(`takemon-${f.mon.species}`).setPosition(h.x, h.y).setAlpha(1).setVisible(true).setScale(0);
          await this.tween({ targets: sp, scale: h.scale, duration: 300, ease: 'Back.easeOut' });
          break;
        }
      }
    }
  }

  // ---------------- がめん ----------------

  private drawArena(): void {
    const { width } = this.scale;
    const arenaH = this.viewH - 260;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xffe0b8, 0xffe0b8, 0xf8f0e0, 0xf8f0e0, 1).fillRect(0, 0, width, arenaH * 0.55);
    bg.fillGradientStyle(0x9ad86a, 0x9ad86a, 0x6ab84a, 0x6ab84a, 1).fillRect(0, arenaH * 0.55, width, this.viewH);
    this.homes = { enemy: { x: 510, y: arenaH * 0.42, scale: 6 }, player: { x: 190, y: arenaH * 0.9, scale: 7 } };
    for (const v of ['enemy', 'player'] as View[]) {
      const h = this.homes[v];
      bg.fillStyle(0x4f9a3a, 1).fillEllipse(h.x, h.y + 10, v === 'enemy' ? 260 : 300, 56);
      bg.fillStyle(0x7cc95a, 1).fillEllipse(h.x, h.y + 4, v === 'enemy' ? 240 : 280, 46);
    }
    this.add
      .text(width - 20, 12, 'つうしん たいせん', { fontFamily: FONT_FAMILY, fontSize: '24px', color: '#8a5a2f' })
      .setOrigin(1, 0)
      .setResolution(2);
    this.sprites = {
      enemy: this.add.image(this.homes.enemy.x, this.homes.enemy.y, 'takemon-rikumon').setOrigin(0.5, 1),
      player: this.add.image(this.homes.player.x, this.homes.player.y, 'takemon-rikumon').setOrigin(0.5, 1).setFlipX(true),
    };
    this.info = { enemy: this.makeInfo(24, 44, false), player: this.makeInfo(width - 24 - 380, arenaH - 150, true) };
    this.add.graphics().fillStyle(0x222034, 1).fillRect(0, this.viewH - 262, width, 262);
  }

  private makeInfo(x: number, y: number, withNumbers: boolean): InfoBox {
    const w = 380;
    const h = withNumbers ? 140 : 120;
    const g = this.add.graphics();
    g.fillStyle(0x222034, 1).fillRoundedRect(-5, -5, w + 10, h + 10, 20);
    g.fillStyle(0xfffaf0, 1).fillRoundedRect(0, 0, w, h, 16);
    const style = { fontFamily: FONT_FAMILY, color: '#222034' };
    const name = this.add.text(22, 14, '', { ...style, fontSize: '32px' }).setResolution(2);
    const level = this.add.text(w - 20, 18, '', { ...style, fontSize: '28px' }).setOrigin(1, 0).setResolution(2);
    const hpLabel = this.add.text(22, 72, 'HP', { ...style, fontSize: '24px', color: '#d8a020', fontStyle: 'bold' }).setResolution(2);
    const bar = this.add.graphics();
    const parts: Phaser.GameObjects.GameObject[] = [g, name, level, hpLabel, bar];
    let hpText: Phaser.GameObjects.Text | undefined;
    if (withNumbers) {
      hpText = this.add.text(w - 20, 100, '', { ...style, fontSize: '28px' }).setOrigin(1, 0).setResolution(2);
      parts.push(hpText);
    }
    const container = this.add.container(x, y, parts);
    return { name, level, bar, hpText, container, shown: 0 };
  }

  private drawBar(box: InfoBox, hp: number, max: number): void {
    box.shown = hp;
    const rate = Math.max(0, hp / max);
    const color = rate > 0.5 ? 0x4ad04a : rate > 0.2 ? 0xf0c020 : 0xe84a3a;
    box.bar.clear();
    box.bar.fillStyle(0x222034, 1).fillRoundedRect(66, 72, BAR_W + 8, 26, 10);
    box.bar.fillStyle(0xdedede, 1).fillRoundedRect(70, 76, BAR_W, 18, 8);
    if (rate > 0) box.bar.fillStyle(color, 1).fillRoundedRect(70, 76, Math.max(8, BAR_W * rate), 18, 8);
    box.hpText?.setText(`${hp} / ${max}`);
  }

  private animateHp(v: View, hp: number, max: number): Promise<void> {
    const box = this.info[v];
    const from = box.shown;
    return new Promise((resolve) => {
      this.tweens.addCounter({
        from,
        to: hp,
        duration: Math.min(800, 40 * Math.abs(from - hp) + 200),
        onUpdate: (t) => this.drawBar(box, Math.round(t.getValue() ?? hp), max),
        onComplete: () => {
          this.drawBar(box, hp, max);
          resolve();
        },
      });
    });
  }

  private async openMenu(items: GridItem[], allowCancel: boolean, prompt: string): Promise<number> {
    const { width } = this.scale;
    const top = this.viewH - 250;
    const title = this.add.text(32, top, prompt, { fontFamily: FONT_FAMILY, fontSize: '30px', color: '#ffffff' }).setResolution(2);
    this.menu = new ButtonGrid(this, items, { x: 24, y: top + 50, w: width - 48, h: 184 }, allowCancel);
    const i = await this.menu.choose();
    this.destroyMenu();
    title.destroy();
    return i;
  }

  private singleButton(label: string): Promise<number> {
    const { width } = this.scale;
    this.menu = new ButtonGrid(this, [{ label }], { x: width / 2 - 150, y: this.viewH - 150, w: 300, h: 100 }, true, 1);
    return this.menu.choose();
  }

  private destroyMenu(): void {
    this.menu?.destroy();
    this.menu = undefined;
  }

  /** じょうたいの もじ（まっています など） */
  private setStatus(text: string, size = 34, bottom = false, y?: number): void {
    this.clearStatus();
    const { width } = this.scale;
    this.status = this.add
      .text(width / 2, y ?? (bottom ? this.viewH - 130 : this.viewH * 0.32), text, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, color: '#ffffff', align: 'center' })
      .setOrigin(0.5)
      .setResolution(2)
      .setDepth(10);
  }

  private clearStatus(): void {
    this.events.emit('statuscleared');
    this.status?.destroy();
    this.status = undefined;
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => this.tweens.add({ ...config, onComplete: () => resolve() }));
  }

  private leave(): void {
    this.session?.close();
    controls.reset();
    this.destroyMenu();
    playMusic(this.musicBefore);
    this.scene.stop();
    this.data_.onDone();
  }
}
