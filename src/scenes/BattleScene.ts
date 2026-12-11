import Phaser from 'phaser';
import { FONT_FAMILY, PAD_AREA_HEIGHT } from '../config/layout';
import { Battle, BattleEvent, BattleResult, PlayerAction, Side } from '../battle/engine';
import { SPECIES } from '../data/takemon';
import { CHAPTER_MOVES, MOVES, moveSub } from '../data/moves';
import { ITEMS } from '../data/items';
import { TYPE_COLORS, TYPE_NAMES } from '../data/types';
import { gameState, PLAYER_NAME } from '../state/gameState';
import { calcStats, TakemonInstance } from '../state/takemon';
import { playMusic, sfx } from '../audio/sound';
import { addExp, evolve, expProgress, expReward, wildMoney, pendingEvolution, replaceMove, tryLearn } from '../state/growth';
import { ask, dialog, say } from '../ui/dialog';
import { ButtonGrid, GridItem } from '../ui/ButtonGrid';
import { controls } from '../input/Controls';
import type { TrainerDef } from '../data/trainers';

export interface BattleSceneData {
  enemies: TakemonInstance[];
  kind: 'wild' | 'trainer';
  /** トレーナー戦の相手 */
  trainer?: TrainerDef;
  onEnd: (result: BattleResult) => void;
}

interface InfoBox {
  name: Phaser.GameObjects.Text;
  level: Phaser.GameObjects.Text;
  bar: Phaser.GameObjects.Graphics;
  hpText?: Phaser.GameObjects.Text;
  expBar?: Phaser.GameObjects.Graphics;
  shown: number;
  x: number;
  y: number;
}

const BAR_W = 240;

/** タケモン同士が戦う画面 */
export class BattleScene extends Phaser.Scene {
  private battle!: Battle;
  private data_!: BattleSceneData;
  private sprites!: Record<Side, Phaser.GameObjects.Image>;
  private homes!: Record<Side, { x: number; y: number; scale: number }>;
  private info!: Record<Side, InfoBox>;
  private menu?: ButtonGrid;
  private viewH = 0;
  private trainerSprite?: Phaser.GameObjects.Image;

  constructor() {
    super('BattleScene');
  }

  init(data: BattleSceneData): void {
    this.leveledUp = new Set();
    this.data_ = data;
    this.menu = undefined;
  }

  create(): void {
    const { width, height } = this.scale;
    this.viewH = height - PAD_AREA_HEIGHT;
    this.cameras.main.setViewport(0, 0, width, this.viewH);
    this.battle = new Battle(gameState.party, this.data_.enemies, {
      kind: this.data_.kind,
      playerName: PLAYER_NAME,
      bag: gameState.bag,
    });

    const arenaH = this.viewH - 260;
    // 背景：空と草原
    const bg = this.add.graphics();
    bg.fillGradientStyle(0xbfe8ff, 0xbfe8ff, 0xeaf8e0, 0xeaf8e0, 1).fillRect(0, 0, width, arenaH * 0.55);
    bg.fillGradientStyle(0x9ad86a, 0x9ad86a, 0x6ab84a, 0x6ab84a, 1).fillRect(0, arenaH * 0.55, width, this.viewH);
    this.homes = {
      enemy: { x: 510, y: arenaH * 0.42, scale: 6 },
      player: { x: 190, y: arenaH * 0.9, scale: 7 },
    };
    for (const side of ['enemy', 'player'] as Side[]) {
      const h = this.homes[side];
      bg.fillStyle(0x4f9a3a, 1).fillEllipse(h.x, h.y + 10, side === 'enemy' ? 260 : 300, 56);
      bg.fillStyle(0x7cc95a, 1).fillEllipse(h.x, h.y + 4, side === 'enemy' ? 240 : 280, 46);
    }

    this.sprites = {
      enemy: this.add.image(this.homes.enemy.x, this.homes.enemy.y, `takemon-${this.battle.enemy.mon.species}`).setOrigin(0.5, 1),
      player: this.add.image(this.homes.player.x, this.homes.player.y, `takemon-${this.battle.player.mon.species}`).setOrigin(0.5, 1).setFlipX(true),
    };
    this.sprites.enemy.setScale(this.homes.enemy.scale);
    this.sprites.player.setScale(this.homes.player.scale);

    this.info = {
      enemy: this.makeInfo(24, 24, false),
      player: this.makeInfo(width - 24 - 380, arenaH - 150, true),
    };
    this.refreshInfo('enemy', true);
    this.refreshInfo('player', true);

    // コマンド欄の下地（会話ウィンドウと同じ場所）
    const panel = this.add.graphics();
    panel.fillStyle(0x222034, 1).fillRect(0, this.viewH - 262, width, 262);

    const tr = this.data_.trainer;
    if (tr) {
      this.trainerSprite = this.add
        .image(this.homes.enemy.x, this.homes.enemy.y, `${tr.sprite}-down`)
        .setOrigin(0.5, 1)
        .setScale(9);
      this.sprites.enemy.setVisible(false);
      this.info.enemy.name.parentContainer?.setVisible(false);
    }

    this.cameras.main.fadeIn(300);
    this.run().catch((e) => console.error(e));
  }

  update(): void {
    if (!dialog.isOpen) this.menu?.update();
  }

  private async run(): Promise<void> {
    const b = this.battle;
    this.sprites.player.setVisible(false);
    this.info.player.name.parentContainer?.setVisible(false);
    await this.wait(300);
    const tr = this.data_.trainer;
    if (tr) {
      await say([`${tr.name}が\nしょうぶを しかけて きた！`]);
      await this.tween({ targets: this.trainerSprite, x: this.scale.width + 120, duration: 400 });
      await say([`${tr.name}は\n${SPECIES[b.enemy.mon.species].name}を くりだした！`]);
      await this.enemyOut();
    } else {
      gameState.meetInBattle(b.enemy.mon.species);
      await say([`あっ！ ${b.name('enemy')}が\nとびだして きた！`]);
    }
    await this.sendOut();

    while (!b.result) {
      const action = await this.chooseAction();
      if (!action) continue;
      await this.play(b.turn(action));
      if (b.enemyFainted) {
        await this.awardExp();
        b.enemyFainted = false;
        if (!b.result && tr) await this.play(b.sendNextEnemy(tr.name));
      }
      if (b.needSwitch) {
        const idx = await this.chooseParty(true);
        await this.play(b.sendOutAfterFaint(idx));
      }
    }
    await this.finish(b.result);
  }

  private async finish(result: BattleResult): Promise<void> {
    if (result === 'caught' && this.battle.caught) {
      const name = SPECIES[this.battle.caught.species].name;
      const where = gameState.addTakemon(this.battle.caught);
      if (where === 'box') await say([`てもちが いっぱいなので\n${name}は ボックスに おくられた！`]);
      else await say([`${name}が なかまに くわわった！`]);
    }
    const tr = this.data_.trainer;
    if (result === 'win' || result === 'caught') playMusic('victory');
    if (result === 'win' && tr && this.trainerSprite) {
      // 負けたトレーナーが もどってくる
      this.trainerSprite.setX(this.scale.width + 120);
      await this.tween({ targets: this.trainerSprite, x: this.homes.enemy.x, duration: 400 });
      await say([`${tr.name}との\nしょうぶに かった！`]);
      await say(tr.defeat, tr.name);
      gameState.money += tr.reward;
      sfx('money');
      gameState.set(tr.flag);
      await say([`${PLAYER_NAME}は しょうきんとして\n${tr.reward}えん てにいれた！`]);
    }
    if (result === 'win' && !tr) {
      const money = wildMoney(this.battle.enemy.mon);
      gameState.money += money;
      sfx('money');
      await say([`${PLAYER_NAME}は ${money}えん ひろった！`]);
    }
    if (result === 'win' || result === 'caught') await this.evolveParty();
    controls.reset();
    this.cameras.main.fadeOut(300, 0, 0, 0);
    await this.wait(320);
    this.scene.stop();
    this.data_.onEnd(result);
  }

  /** 相手を倒したときの経験値・レベルアップ・技おぼえ（いれかえる まえに たたかった タケモンにも わたす） */
  private async awardExp(): Promise<void> {
    const b = this.battle;
    const amount = expReward(b.enemy.mon, b.kind);
    for (const i of b.expTakers) {
      const mon = b.party[i];
      const active = i === b.playerIndex;
      const name = SPECIES[mon.species].name;
      await say([`${name}は ${amount}\nけいけんちを もらった！`]);
      const ups = addExp(mon, amount);
      if (ups.length) this.leveledUp.add(mon);
      if (active && ups.length === 0) await this.animateExp(expProgress(mon));
      for (const up of ups) {
        if (active) {
          await this.animateExp(1);
          // ステータスの表示を新しいレベルに合わせる
          b.player.stats = up.after;
          this.refreshInfo('player', true);
          this.drawExp(0);
          this.cameras.main.flash(200, 255, 255, 200);
        }
        sfx('levelup');
        const diff = (k: keyof typeof up.after) => up.after[k] - up.before[k];
        await say([
          `${name}の レベルが\n${up.level}に あがった！`,
          `HP +${diff('hp')}　こうげき +${diff('atk')}\nぼうぎょ +${diff('def')}　すばやさ +${diff('spd')}`,
        ]);
        for (const moveId of up.newMoves) await this.learnMove(mon, moveId);
      }
      if (active && ups.length) await this.animateExp(expProgress(mon));
    }
  }

  private async learnMove(mon: TakemonInstance, moveId: string): Promise<void> {
    const name = SPECIES[mon.species].name;
    const move = MOVES[moveId].name;
    const r = tryLearn(mon, moveId);
    if (r === 'known') return;
    if (r === 'learned') {
      await say([`${name}は あたらしく\n${move}を おぼえた！`]);
      return;
    }
    for (;;) {
      const yes = await ask(
        [`${name}は ${move}を\nおぼえたがって いる……`, 'しかし わざを 4つ\nおぼえて いるので これいじょう\nおぼえられない！', `${move}の かわりに\nほかの わざを わすれさせますか？`],
        ['はい', 'いいえ'],
      );
      if (yes === 0) {
        const i = await ask(['どの わざを\nわすれさせますか？'], [...mon.moves.map((m) => MOVES[m.id].name), 'やめる']);
        if (i < mon.moves.length) {
          const old = replaceMove(mon, i, moveId);
          await say(['1、 2の…… ポカン！', `${name}は ${MOVES[old].name}の\nつかいかたを きれいに わすれた！`, `そして……\n${name}は あたらしく\n${move}を おぼえた！`]);
          return;
        }
      }
      const give = await ask([`それでは……\n${move}を おぼえるのを\nあきらめますか？`], ['はい', 'いいえ']);
      if (give === 0) {
        await say([`${name}は ${move}を\nおぼえずに おわった！`]);
        if (CHAPTER_MOVES.has(moveId)) (mon.skippedMoves ??= []).push(moveId);
        return;
      }
    }
  }

  /** この バトルで レベルが あがった タケモン（しんかは レベルが あがった ときだけ） */
  private leveledUp = new Set<TakemonInstance>();

  /** レベルが あがって 進化できる ように なった タケモンを進化させる（つかまえた だけでは 進化しない） */
  private async evolveParty(): Promise<void> {
    for (const mon of gameState.party) {
      const to = pendingEvolution(mon);
      if (!to || mon.hp <= 0 || !this.leveledUp.has(mon)) continue;
      const from = SPECIES[mon.species].name;
      const s = this.sprites.player;
      const h = this.homes.player;
      s.setTexture(`takemon-${mon.species}`).setPosition(h.x, h.y).setScale(h.scale).setAlpha(1).setVisible(true);
      await say([`おや……？\n${from}の ようすが……！`]);
      for (let i = 0; i < 6; i++) {
        s.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
        await this.tween({ targets: s, scaleX: h.scale * 0.8, duration: 120 - i * 10, yoyo: true });
        s.setTexture(`takemon-${i % 2 === 0 ? to : mon.species}`);
      }
      evolve(mon, to);
      gameState.markCaught(to);
      s.setTexture(`takemon-${to}`).clearTint();
      if (mon === this.battle.player.mon) {
        this.battle.player.stats = calcStats(mon.species, mon.level);
        this.refreshInfo('player', true);
      } else {
        this.info.player.name.setText(SPECIES[to].name);
        this.info.player.level.setText(`Lv${mon.level}`);
      }
      this.cameras.main.flash(400, 255, 255, 255);
      sfx('evolve');
      await say([`おめでとう！ ${from}は\n${SPECIES[to].name}に しんかした！`]);
      // しんかした すがたで いまの レベルに おぼえる わざ
      for (const e of SPECIES[to].learnset) if (e.level === mon.level) await this.learnMove(mon, e.move);
    }
  }

  /** プレイヤーの行動をえらぶ（やめたら null） */
  private async chooseAction(): Promise<PlayerAction | null> {
    const b = this.battle;
    const cmd = await this.openMenu(
      [{ label: 'たたかう' }, { label: 'バッグ' }, { label: 'タケモン' }, { label: 'にげる' }],
      false,
      `${b.name('player')}は どうする？`,
    );
    if (cmd === 0) {
      const moves = b.player.mon.moves;
      const items: GridItem[] = moves.map((m) => {
        const def = MOVES[m.id];
        return { label: def.name, sub: moveSub(def, m.pp, TYPE_NAMES[def.type]), color: TYPE_COLORS[def.type], disabled: m.pp <= 0 };
      });
      const i = await this.openMenu(items, true, 'どの わざを つかう？');
      return i < 0 ? null : { type: 'move', index: i };
    }
    if (cmd === 1) {
      // バトルで つかえる もの だけ（スプレーは マップで つかう）
      const ids = Object.keys(gameState.bag).filter((id) => gameState.bag[id] > 0 && ITEMS[id] && (ITEMS[id].heal || ITEMS[id].ballRate));
      if (ids.length === 0) {
        await say(['バトルで つかえる どうぐが ない！']);
        return null;
      }
      const i = await ask(
        ['どれを つかう？'],
        [...ids.map((id) => `${ITEMS[id].name} ×${gameState.bag[id]}`), 'やめる'],
      );
      return i >= ids.length ? null : { type: 'item', itemId: ids[i] };
    }
    if (cmd === 2) {
      const idx = await this.chooseParty(false);
      return idx < 0 ? null : { type: 'switch', partyIndex: idx };
    }
    return { type: 'run' };
  }

  /** 手持ちから選ぶ。forced（倒れた後）はやめられない */
  private async chooseParty(forced: boolean): Promise<number> {
    const b = this.battle;
    for (;;) {
      const labels = gameState.party.map((t, i) => {
        const max = calcStats(t.species, t.level).hp;
        const mark = i === b.playerIndex ? '（でている）' : t.hp <= 0 ? '（ひんし）' : '';
        return `${SPECIES[t.species].name} Lv${t.level} HP${t.hp}/${max}${mark}`;
      });
      const i = await ask([forced ? 'つぎに だす タケモンを\nえらんでください' : 'だれと こうたいする？'], forced ? labels : [...labels, 'やめる']);
      if (i >= gameState.party.length) return -1;
      if (b.canSwitchTo(i)) return i;
      await say([gameState.party[i].hp <= 0 ? 'その タケモンは\nたたかえない！' : 'すでに たたかって いる！']);
      if (!forced) return -1;
    }
  }

  private async openMenu(items: GridItem[], allowCancel: boolean, prompt: string): Promise<number> {
    const { width } = this.scale;
    const top = this.viewH - 250;
    const title = this.add
      .text(32, top, prompt, { fontFamily: FONT_FAMILY, fontSize: '30px', color: '#ffffff' })
      .setResolution(2);
    this.menu = new ButtonGrid(this, items, { x: 24, y: top + 50, w: width - 48, h: 184 }, allowCancel);
    const i = await this.menu.choose();
    this.menu.destroy();
    this.menu = undefined;
    title.destroy();
    return i;
  }

  /** 出来事を順番に再生する */
  private async play(events: BattleEvent[]): Promise<void> {
    for (const e of events) {
      switch (e.type) {
        case 'text':
          if (e.text.includes('ばつぐん')) sfx('super');
          else if (e.text.includes('いまひとつ')) sfx('weak');
          await say([e.text]);
          break;
        case 'attack':
          await this.animateAttack(e.side);
          break;
        case 'hp':
          await this.animateHp(e.side, e.hp);
          break;
        case 'faint':
          sfx('faint');
          await this.tween({ targets: this.sprites[e.side], y: '+=60', alpha: 0, duration: 400 });
          break;
        case 'ball':
          await this.animateBall(e.shakes, e.caught);
          break;
        case 'sendOut':
          await this.sendOut(true);
          break;
        case 'enemyOut':
          await this.enemyOut();
          break;
      }
    }
  }

  /** 相手のタケモンが出てくる */
  private async enemyOut(): Promise<void> {
    const s = this.sprites.enemy;
    const h = this.homes.enemy;
    s.setTexture(`takemon-${this.battle.enemy.mon.species}`);
    gameState.meetInBattle(this.battle.enemy.mon.species);
    this.refreshInfo('enemy', true);
    this.info.enemy.name.parentContainer?.setVisible(true);
    s.setPosition(h.x, h.y).setAlpha(1).setVisible(true).setScale(0);
    await this.tween({ targets: s, scale: h.scale, duration: 300, ease: 'Back.easeOut' });
  }

  private async sendOut(silent = false): Promise<void> {
    const b = this.battle;
    const s = this.sprites.player;
    s.setTexture(`takemon-${b.player.mon.species}`);
    this.refreshInfo('player', true);
    if (!silent) await say([`ゆけっ！ ${b.name('player')}！`]);
    const h = this.homes.player;
    s.setPosition(h.x, h.y).setAlpha(1).setVisible(true).setScale(0);
    this.info.player.name.parentContainer?.setVisible(true);
    await this.tween({ targets: s, scale: h.scale, duration: 300, ease: 'Back.easeOut' });
  }

  private async animateAttack(side: Side): Promise<void> {
    const me = this.sprites[side];
    const foe = this.sprites[side === 'player' ? 'enemy' : 'player'];
    const dx = side === 'player' ? 40 : -40;
    await this.tween({ targets: me, x: `+=${dx}`, y: `${side === 'player' ? '-' : '+'}=20`, duration: 120, yoyo: true });
    sfx('hit');
    await this.tween({ targets: foe, alpha: 0.2, duration: 70, yoyo: true, repeat: 2 });
  }

  private async animateHp(side: Side, hp: number): Promise<void> {
    const box = this.info[side];
    const max = this.battle.maxHp(side);
    const from = box.shown;
    await new Promise<void>((resolve) => {
      this.tweens.addCounter({
        from,
        to: hp,
        duration: Math.min(800, 40 * Math.abs(from - hp) + 200),
        onUpdate: (t) => this.drawBar(box, Math.round(t.getValue() ?? hp), max),
        onComplete: () => resolve(),
      });
    });
    this.drawBar(box, hp, max);
  }

  private async animateBall(shakes: number, caught: boolean): Promise<void> {
    const enemy = this.sprites.enemy;
    const h = this.homes.enemy;
    const ball = this.add.image(80, this.viewH - 300, 'takeball').setScale(4);
    sfx('ball');
    await this.tween({ targets: ball, x: h.x, y: h.y - 120, duration: 450, ease: 'Quad.easeOut' });
    await this.tween({ targets: enemy, scale: 0, alpha: 0, duration: 250 });
    await this.tween({ targets: ball, y: h.y - 20, duration: 250, ease: 'Bounce.easeOut' });
    for (let i = 0; i < shakes; i++) {
      await this.wait(300);
      sfx('shake');
      await this.tween({ targets: ball, angle: 25, duration: 110, yoyo: true });
      await this.tween({ targets: ball, angle: -25, duration: 110, yoyo: true });
    }
    await this.wait(300);
    if (caught) {
      sfx('catch');
      await this.tween({ targets: ball, alpha: 0.4, duration: 150, yoyo: true, repeat: 1 });
      return;
    }
    ball.destroy();
    await this.tween({ targets: enemy, scale: h.scale, alpha: 1, duration: 250 });
  }

  private makeInfo(x: number, y: number, withNumbers: boolean): InfoBox {
    const w = 380;
    const h = withNumbers ? 156 : 120;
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
    let expBar: Phaser.GameObjects.Graphics | undefined;
    if (withNumbers) {
      hpText = this.add.text(w - 20, 100, '', { ...style, fontSize: '28px' }).setOrigin(1, 0).setResolution(2);
      expBar = this.add.graphics();
      parts.push(hpText, expBar);
    }
    this.add.container(x, y, parts);
    return { name, level, bar, hpText, expBar, shown: 0, x: 70, y: 76 };
  }

  private refreshInfo(side: Side, resetBar: boolean): void {
    const f = side === 'player' ? this.battle.player : this.battle.enemy;
    const box = this.info[side];
    box.name.setText(SPECIES[f.mon.species].name);
    box.level.setText(`Lv${f.mon.level}`);
    if (resetBar) this.drawBar(box, f.mon.hp, f.stats.hp);
    if (side === 'player') this.drawExp(expProgress(f.mon));
  }

  private expShown = 0;

  /** 経験値のバー（自分の情報欄の下） */
  private drawExp(rate: number): void {
    const g = this.info.player.expBar;
    if (!g) return;
    this.expShown = rate;
    g.clear();
    g.fillStyle(0x222034, 1).fillRect(20, 136, 340, 8);
    g.fillStyle(0x4ab0f0, 1).fillRect(20, 136, 340 * rate, 8);
  }

  private animateExp(to: number): Promise<void> {
    const from = this.expShown;
    if (to <= from) {
      this.drawExp(to);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      this.tweens.addCounter({
        from,
        to,
        duration: 300 + 600 * (to - from),
        onUpdate: (t) => this.drawExp(t.getValue() ?? to),
        onComplete: () => resolve(),
      });
    });
  }

  private drawBar(box: InfoBox, hp: number, max: number): void {
    box.shown = hp;
    const rate = Math.max(0, hp / max);
    const color = rate > 0.5 ? 0x4ad04a : rate > 0.2 ? 0xf0c020 : 0xe84a3a;
    box.bar.clear();
    box.bar.fillStyle(0x222034, 1).fillRoundedRect(box.x - 4, box.y - 4, BAR_W + 8, 26, 10);
    box.bar.fillStyle(0xdedede, 1).fillRoundedRect(box.x, box.y, BAR_W, 18, 8);
    if (rate > 0) box.bar.fillStyle(color, 1).fillRoundedRect(box.x, box.y, Math.max(8, BAR_W * rate), 18, 8);
    box.hpText?.setText(`${hp} / ${max}`);
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => this.tweens.add({ ...config, onComplete: () => resolve() }));
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, resolve));
  }
}
