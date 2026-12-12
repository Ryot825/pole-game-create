import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { DIR_VECTORS, Direction } from '../input/direction';
import { PAD_AREA_HEIGHT, TILE_SIZE, WORLD_ZOOM } from '../config/layout';
import { TELEPORT_SPOTS } from '../world/teleport';
import { GameMap, MAPS, MapId, NpcDef, npcPresent, START_POSITION, symbolSpecies, tileAt } from '../world/maps';
import { allSwitchesPressed, currentAt, effectiveChar, effectiveTile, isIce, passable, pushBoulder, tileTexture } from '../world/movement';
import { isEncounterTile, TILES } from '../world/tiles';
import { ask, dialog, say } from '../ui/dialog';
import { SPECIES } from '../data/takemon';
import { ENTER_SCRIPTS, EventContext, NPC_SCRIPTS } from '../world/events';
import { gameState, StoryFlag } from '../state/gameState';
import type { StarterSceneData } from './StarterScene';
import type { BattleSceneData } from './BattleScene';
import { rollEncounter } from '../world/encounters';
import { createTakemon } from '../state/takemon';
import type { BattleResult } from '../battle/engine';
import { TRAINERS, TrainerDef, battleTeam } from '../data/trainers';
import { playMusic, sfx } from '../audio/sound';
import type { SongId } from '../audio/songs';
import { saveGame } from '../state/save';
import type { MenuSceneData } from './MenuScene';
import type { TakemonInstance } from '../state/takemon';

const STEP_MS = 180;

/** マップごとの BGM */
const MAP_MUSIC: Record<MapId, SongId> = {
  town1: 'town',
  home: 'town',
  lab: 'town',
  center1: 'center',
  shop1: 'town',
  route1: 'route',
  town2: 'town',
  center2: 'center',
  shop2: 'town',
  gym: 'route',
  kinglair: 'center',
  route2: 'route2',
  izumi: 'center',
  town3: 'town3',
  center3: 'center',
  shop3: 'town3',
  gym2: 'route2',
  route3: 'route',
  cave: 'cave',
  town4: 'town4',
  center4: 'center',
  shop4: 'town4',
  gym3: 'route2',
  route4: 'route2',
  hideout1: 'hideout',
  hideout2: 'hideout',
  town5: 'town3',
  center5: 'center',
  shop5: 'town3',
  gym4: 'castle',
  sea: 'sea',
  island: 'town4',
  center6: 'center',
  islandgym: 'route2',
  wreck: 'hideout',
  wreck2: 'hideout',
  route5: 'route2',
  cave2: 'cave',
  town6: 'town3',
  center7: 'center',
  shop6: 'town3',
  gym6: 'route2',
  route6: 'route2',
  town7: 'town4',
  center8: 'center',
  shop7: 'town4',
  gym7: 'route2',
  route7: 'route',
  town8: 'town3',
  center9: 'center',
  shop8: 'town3',
  hideout3: 'hideout',
  gym8: 'castle',
  grove: 'cave',
  iceshrine: 'cave',
  takemountain: 'cave',
  route8: 'route',
  vroad1: 'cave',
  vroad2: 'cave',
  leagueyard: 'town3',
  leaguetower: 'center',
  league1: 'castle',
  league2: 'castle',
  league3: 'castle',
  league4: 'castle',
  champroom: 'castle',
  leaguehall: 'castle',
  islet: 'cave',
  queenroom: 'cave',
  champhouse: 'town3',
  champhouse2: 'town3',
  southsea: 'sea',
  bambooport: 'town4',
  center10: 'center',
  shop9: 'town4',
  route9: 'route2',
  shionari: 'cave',
  sunakaze: 'town3',
  center11: 'center',
  shop10: 'town3',
  route10: 'route',
  ruins1: 'hideout',
  ruins2: 'hideout',
  kazantown: 'town3',
  center12: 'center',
  shop11: 'town3',
  route11: 'route2',
  kazancave: 'cave',
  laketown: 'town4',
  center13: 'center',
  shop12: 'town4',
  route12: 'sea',
  icelake: 'cave',
  icelakeb1: 'cave',
  bamboomiyako: 'town3',
  center14: 'center',
  shop13: 'town3',
  route13: 'route2',
  riecastle1: 'castle',
  riecastle2: 'castle',
  riecastle3: 'castle',
};
const HAS = (f: StoryFlag) => gameState.has(f);
const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export interface WorldSceneData {
  mapId: MapId;
  x: number;
  y: number;
  facing: Direction;
  /** 全滅して戻ってきたとき（なくしたお金） */
  afterBlackout?: number;
}

interface Npc {
  def: NpcDef;
  sprite: Phaser.GameObjects.Sprite;
  /** いまいるマス（トレーナーは歩いてくるので def の位置から変わる） */
  x: number;
  y: number;
}

/** 街・草むら・建物の中を歩くマップ画面 */
export class WorldScene extends Phaser.Scene {
  private map!: GameMap;
  private player!: Phaser.GameObjects.Sprite;
  private grassOverlay!: Phaser.GameObjects.Image;
  private npcs: Npc[] = [];
  private boulders: { x: number; y: number; sprite: Phaser.GameObjects.Image }[] = [];
  private tileImages = new Map<string, Phaser.GameObjects.Image>();
  private tileX = 0;
  private tileY = 0;
  private facing: Direction = 'down';
  private moving = false;
  private warping = false;
  /** イベント（会話や相棒選び）の最中 */
  private busy = false;
  private stepCount = 0;
  private lastBump = 0;

  constructor() {
    super('WorldScene');
  }

  private afterBlackout?: number;

  init(data: Partial<WorldSceneData>): void {
    const start = data.mapId ? (data as WorldSceneData) : START_POSITION;
    this.afterBlackout = data.afterBlackout;
    this.map = MAPS[start.mapId];
    this.tileX = start.x;
    this.tileY = start.y;
    this.facing = start.facing;
    this.moving = false;
    this.warping = false;
    this.busy = false;
    this.npcs = [];
    this.boulders = [];
  }

  create(): void {
    const { width, height } = this.scale;
    const map = this.map;
    const mapW = map.rows[0].length * TILE_SIZE;
    const mapH = map.rows.length * TILE_SIZE;

    this.tileImages = new Map();
    map.rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        void ch;
        this.tileImages.set(`${x},${y}`, this.add.image(x * TILE_SIZE, y * TILE_SIZE, tileTexture(map, x, y, HAS)).setOrigin(0));
      });
    });
    this.refreshTiles();

    for (const def of map.npcs) {
      // ストーリーの すすみぐあいで いたり いなかったり する（どろぼうだん など）
      if (npcPresent(def, (f) => gameState.has(f))) this.spawnNpc(def);
    }

    // おして うごかせる いわ（はいる たびに もとの ばしょ）
    for (const b of map.boulders ?? []) {
      this.boulders.push({ x: b.x, y: b.y, sprite: this.add.image(...center(b.x, b.y), 'boulder') });
    }

    this.player = this.add.sprite(...center(this.tileX, this.tileY), this.map.boat ? 'boat-down' : 'trainer-down');
    setFacingTexture(this.player, this.map.boat ? 'boat' : 'trainer', this.facing);
    // 草むらにいるときは足元を草で隠す
    this.grassOverlay = this.add.image(0, 0, 'tile-tallgrass').setCrop(0, 8, 16, 8).setVisible(false);
    this.updateGrassOverlay();
    this.sortDepth();

    // カメラ：マップが画面より小さいときは中央に表示する
    const cam = this.cameras.main;
    const viewH = height - PAD_AREA_HEIGHT;
    cam.setViewport(0, 0, width, viewH);
    cam.setZoom(WORLD_ZOOM);
    cam.setRoundPixels(true);
    cam.setBackgroundColor('#000000');
    const viewW = width / WORLD_ZOOM;
    const viewHw = viewH / WORLD_ZOOM;
    const bx = mapW < viewW ? (mapW - viewW) / 2 : 0;
    const by = mapH < viewHw ? (mapH - viewHw) / 2 : 0;
    cam.setBounds(bx, by, Math.max(mapW, viewW), Math.max(mapH, viewHw));
    cam.startFollow(this.player, true);
    cam.fadeIn(250);

    this.game.events.emit('ui:mapname', map.name);
    playMusic(MAP_MUSIC[map.id]);
    // いった まちを おぼえる（ワープのはねで とべる）
    const spot = TELEPORT_SPOTS.find((t) => t.town === map.id || t.to.mapId === map.id);
    if (spot) gameState.visit(spot.town);
    // マップに入るたびに 自動で 記録する（アプリを とじても つづきから あそべる）
    this.autoSave();

    if (this.afterBlackout !== undefined) {
      const lost = this.afterBlackout;
      this.runEvent(async () => {
        await say([`${lost}えん なくして しまった……`]);
        await say(['タケモンを げんきに\nして おきましたよ！', 'むりは しないでね！'], 'かいふくセンターの おねえさん');
      });
    } else {
      // マップに はいった ときの イベント（どろぼうだんが あらわれる など）
      const enter = ENTER_SCRIPTS[map.id];
      if (enter) this.time.delayedCall(350, () => this.runEvent(() => enter(this.eventContext())));
    }
  }

  update(): void {
    if (this.warping || this.busy || dialog.isOpen) return;

    if (controls.consume('A') && !this.moving) {
      this.interact();
      return;
    }
    if (controls.consume('B') && !this.moving) {
      this.openMenu();
      return;
    }

    if (this.moving) return;
    const dir = controls.direction;
    if (dir) this.tryMove(dir);
  }

  private tryMove(dir: Direction): void {
    this.setFacing(dir);
    const v = DIR_VECTORS[dir];
    const nx = this.tileX + v.x;
    const ny = this.tileY + v.y;
    // いわを おす
    const rock = this.boulders.find((b) => b.x === nx && b.y === ny);
    if (rock) {
      const to = pushBoulder(this.map, this.boulders, nx, ny, dir, HAS, (x, y) => this.npcs.some((n) => n.x === x && n.y === y) || (x === this.tileX && y === this.tileY));
      if (to) {
        rock.x = to.x;
        rock.y = to.y;
        sfx('bump');
        const [rx, ry] = center(to.x, to.y);
        this.tweens.add({ targets: rock.sprite, x: rx, y: ry, duration: STEP_MS, onUpdate: () => this.sortDepth() });
        // いわが スイッチ ぜんぶに のると どこかの とびらが ひらく（1 つ だけ のった ときは おとだけ）
        const flag = this.map.switchFlag;
        if (flag && !gameState.has(flag) && tileAt(this.map, to.x, to.y) === '(' && !allSwitchesPressed(this.map, this.boulders)) sfx('select');
        if (flag && !gameState.has(flag) && tileAt(this.map, to.x, to.y) === '(' && allSwitchesPressed(this.map, this.boulders)) {
          gameState.set(flag);
          this.refreshTiles();
          this.runEvent(async () => {
            sfx('select');
            await say(['カチッ！', 'ゴゴゴゴ……\nどこかで とびらが ひらいた おとが した！']);
          });
        }
      } else {
        const now = this.time.now;
        if (now - this.lastBump > 350) {
          this.lastBump = now;
          sfx('bump');
        }
        return;
      }
    }
    if (!this.isWalkable(nx, ny)) {
      const now = this.time.now;
      if (now - this.lastBump > 350) {
        this.lastBump = now;
        sfx('bump');
      }
      return;
    }

    // 条件を満たすまで通れない出口
    const gate = this.map.warps.find((w) => w.x === nx && w.y === ny && w.requires && !gameState.has(w.requires));
    if (gate) {
      this.runEvent(() => say(gate.blockedLines ?? ['いまは さきへ すすめない。']));
      return;
    }

    this.moving = true;
    this.tileX = nx;
    this.tileY = ny;
    this.stepCount++;
    // 歩いている感じを出すため、上下向きは 1 歩ごとに左右反転する
    if (dir === 'up' || dir === 'down') this.player.setFlipX(this.stepCount % 2 === 0);

    const [px, py] = center(nx, ny);
    this.tweens.add({
      targets: this.player,
      x: px,
      y: py,
      duration: STEP_MS,
      onUpdate: () => this.sortDepth(),
      onComplete: () => {
        this.moving = false;
        this.updateGrassOverlay();
        this.onStep();
      },
    });
  }

  /** ながれに おされて 1 マス すすむ（おわったら また onStep） */
  private drift(dir: Direction, nx: number, ny: number): void {
    this.moving = true;
    this.setFacing(dir);
    this.tileX = nx;
    this.tileY = ny;
    const [px, py] = center(nx, ny);
    this.tweens.add({
      targets: this.player,
      x: px,
      y: py,
      duration: STEP_MS * 0.6,
      onUpdate: () => this.sortDepth(),
      onComplete: () => {
        this.moving = false;
        this.onStep();
      },
    });
  }

  /** 1 マス歩き終わったとき */
  private onStep(): void {
    const warp = this.map.warps.find((w) => w.x === this.tileX && w.y === this.tileY && (!w.when || gameState.has(w.when)));
    if (warp?.spin) {
      // うずしお：ぐるぐる まわって すいこまれる
      this.warping = true;
      const dirs: Direction[] = ['down', 'left', 'up', 'right'];
      sfx('shake');
      for (let i = 0; i < 12; i++) this.time.delayedCall(i * 70, () => this.setFacing(dirs[i % 4]));
      this.tweens.add({ targets: this.player, scale: 0.2, alpha: 0.3, duration: 840 });
      this.time.delayedCall(850, () => {
        sfx('door');
        this.cameras.main.fadeOut(250, 20, 60, 140);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.restart({ mapId: warp.to, x: warp.tx, y: warp.ty, facing: warp.facing } as WorldSceneData);
        });
      });
      return;
    }
    if (warp) {
      this.warping = true;
      sfx('door');
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        const next: WorldSceneData = { mapId: warp.to, x: warp.tx, y: warp.ty, facing: warp.facing };
        this.scene.restart(next);
      });
    }
    if (warp) return;

    // あつい ゆか：ふむと いりぐちへ もどされる
    const back = this.map.hotReturn;
    if (back && effectiveTile(this.map, this.tileX, this.tileY, HAS)?.hot) {
      this.runEvent(async () => {
        sfx('hit');
        await say(['あちちっ！', 'ゆかが あつくて\nいりぐちまで にげて きた……']);
        this.warping = true;
        this.cameras.main.fadeOut(200, 0, 0, 0);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.restart({ mapId: this.map.id, x: back.x, y: back.y, facing: back.facing } as WorldSceneData);
        });
      });
      return;
    }

    // こおりの うえでは とまれる ところまで すべる
    if (isIce(this.map, this.tileX, this.tileY, HAS)) {
      const v = DIR_VECTORS[this.facing];
      const nx = this.tileX + v.x;
      const ny = this.tileY + v.y;
      if (this.isWalkable(nx, ny)) {
        this.drift(this.facing, nx, ny);
        return;
      }
    }

    // うみの ながれに のって いたら ながされる
    const flow = currentAt(this.map, this.tileX, this.tileY, HAS);
    if (flow) {
      const v = DIR_VECTORS[flow];
      const nx = this.tileX + v.x;
      const ny = this.tileY + v.y;
      if (this.isWalkable(nx, ny)) {
        this.drift(flow, nx, ny);
        return;
      }
    }

    // トレーナーと目が合ったら勝負
    if (gameState.canFight) {
      const spotter = this.npcs.find((n) => this.canSeePlayer(n));
      if (spotter) {
        this.runEvent(() => this.trainerEncounter(spotter, true));
        return;
      }
    }

    // スプレーが きいて いる あいだは 野生の タケモンが 出ない
    const sprayOn = gameState.sprayLeft > 0;
    if (gameState.stepSpray()) {
      this.runEvent(() => say(['スプレーの こうかが きれた！']));
      return;
    }

    // 草むらで野生のタケモンが出る
    const ch = effectiveChar(this.map, this.tileX, this.tileY, HAS);
    if (!sprayOn && isEncounterTile(ch) && gameState.canFight) {
      const found = rollEncounter(this.map.id, Math.random, gameState.has('beatGymLeader1'));
      if (found) this.startBattle(createTakemon(found.species, found.level));
    }
  }

  private position() {
    return { mapId: this.map.id, x: this.tileX, y: this.tileY, facing: this.facing };
  }

  private autoSave(): void {
    if (!this.warping) saveGame(this.position());
  }

  /** B ボタンの メニュー */
  private openMenu(): void {
    this.runEvent(
      () =>
        new Promise<void>((resolve) => {
          const data: MenuSceneData = {
            position: this.position(),
            onDone: (to) => {
              resolve();
              if (to) this.teleport(to);
            },
          };
          this.scene.launch('MenuScene', data);
        }),
    );
  }

  /** ワープのはね：かいふくセンターへ とぶ */
  private teleport(to: WorldSceneData): void {
    this.warping = true;
    this.cameras.main.fadeOut(400, 255, 255, 255);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.restart({ mapId: to.mapId, x: to.x, y: to.y, facing: to.facing } as WorldSceneData);
    });
  }

  /** マップに いる 野生の タケモン（キングりょう・コタロー・RTドラゴン）を しらべた */
  private async symbolEncounter(n: Npc): Promise<void> {
    const sym = n.def.symbol!;
    const species = symbolSpecies(sym, gameState.starterLine);
    const name = SPECIES[species].name;
    if (!gameState.canFight) {
      await say([`${name}が こちらを にらんで いる……！`, '（タケモンを もたずに\nちかづくのは あぶない！）']);
      return;
    }
    const ok = await ask([`${name}が こちらを\nにらんで いる……！`, 'しょうぶを いどみますか？'], ['はい', 'いいえ']);
    if (ok !== 0) return;
    sfx('spotted');
    await new Promise<void>((resolve) =>
      this.tweens.add({ targets: n.sprite, x: '+=2', duration: 50, yoyo: true, repeat: 5, onComplete: () => resolve() }),
    );
    // なきごえは マップに かいた セリフ（キングりょう：ビリリッ、コタロー：ピュルル、RTドラゴン：グルルル）
    await say([n.def.lines[0] ?? '……！！', `${name}が おそいかかって きた！`]);
    const result = await this.battle([createTakemon(species, sym.level)], 'wild', undefined, sym.ending ? 'lastbattle' : 'trainer');
    if (result === 'win' || result === 'caught') {
      gameState.set(sym.flag);
      gameState.markSeen(species);
      n.sprite.destroy();
      this.npcs = this.npcs.filter((o) => o !== n);
      if (sym.thenShow) {
        this.eventContext().showNpc(sym.thenShow);
        if (sym.afterLines) await say(sym.afterLines);
      }
      this.autoSave();
      if (sym.ending) {
        // たけキング：でんせつの おわり（エンディング 2）
        await say(
          result === 'caught'
            ? [`${name}が なかまに なった！`, 'ちくりんに やさしい かぜが ふいた……', 'かれかけた たけが\nいっせいに みどりを とりもどして いく！']
            : [`${name}は しずかに めを とじた……`, 'ちくりんに やさしい かぜが ふいた……', 'かれかけた たけが\nいっせいに みどりを とりもどして いく！'],
        );
        await this.eventContext().ending(2);
      }
    }
  }

  /** 野生のタケモンとのバトルを始める */
  startBattle(enemy: TakemonInstance): void {
    this.runEvent(async () => {
      await this.battle([enemy], 'wild');
    });
  }

  /** バトル画面を開き、結果を返す。負けたら回復センターへ戻す */
  private battle(enemies: TakemonInstance[], kind: 'wild' | 'trainer', trainer?: TrainerDef, music?: SongId): Promise<BattleResult> {
    controls.reset();
    playMusic(music ?? (kind === 'trainer' ? 'trainer' : 'battle'));
    sfx('encounter');
    const cam = this.cameras.main;
    cam.flash(150, 255, 255, 255);
    this.time.delayedCall(180, () => cam.flash(150, 255, 255, 255));
    return new Promise((resolve) => {
      this.time.delayedCall(420, () => {
        const data: BattleSceneData = {
          enemies,
          kind,
          trainer,
          onEnd: (result) => {
            this.scene.resume();
            controls.reset();
            if (result === 'lose') this.blackout();
            else {
              this.cameras.main.fadeIn(250);
              playMusic(MAP_MUSIC[this.map.id]);
              this.autoSave();
            }
            resolve(result);
          },
        };
        this.scene.launch('BattleScene', data);
        this.scene.pause();
      });
    });
  }

  /** 全滅：最後に使った回復センターへ戻る */
  private blackout(): void {
    const lost = gameState.blackout();
    const r = gameState.respawn;
    this.scene.restart({ mapId: r.mapId, x: r.x, y: r.y, facing: r.facing, afterBlackout: lost } as WorldSceneData);
  }

  private trainerOf(n: Npc): TrainerDef | undefined {
    return n.def.trainer ? TRAINERS[n.def.trainer] : undefined;
  }

  /** トレーナーの視線の先に主人公がいるか */
  private canSeePlayer(n: Npc): boolean {
    const tr = this.trainerOf(n);
    if (!tr || tr.sight <= 0 || gameState.has(tr.flag)) return false;
    const v = DIR_VECTORS[n.def.facing];
    for (let k = 1; k <= tr.sight; k++) {
      const x = n.x + v.x * k;
      const y = n.y + v.y * k;
      if (x === this.tileX && y === this.tileY) return true;
      if (!passable(this.map, x, y, HAS) || this.npcs.some((o) => o.x === x && o.y === y)) return false;
    }
    return false;
  }

  /** トレーナーとの勝負（walk: 主人公の前まで歩いてくる） */
  private async trainerEncounter(n: Npc, walk: boolean): Promise<void> {
    const tr = this.trainerOf(n)!;
    const mark = this.add
      .text(n.sprite.x, n.sprite.y - 14, '！', { fontFamily: 'sans-serif', fontSize: '14px', color: '#d83a3a', fontStyle: 'bold', backgroundColor: '#ffffff' })
      .setOrigin(0.5, 1)
      .setResolution(8)
      .setDepth(10000);
    sfx('spotted');
    await new Promise((r) => this.time.delayedCall(700, r));
    mark.destroy();

    if (walk) {
      const v = DIR_VECTORS[n.def.facing];
      while (Math.abs(this.tileX - n.x) + Math.abs(this.tileY - n.y) > 1) {
        n.x += v.x;
        n.y += v.y;
        await new Promise<void>((resolve) =>
          this.tweens.add({ targets: n.sprite, x: center(n.x, n.y)[0], y: center(n.x, n.y)[1], duration: STEP_MS, onUpdate: () => this.sortDepth(), onComplete: () => resolve() }),
        );
      }
      this.setFacing(OPPOSITE[n.def.facing]);
    }
    await say(tr.intro, tr.name);
    await this.battleTrainer(tr.id);
  }

  private battleTrainer(id: string): Promise<BattleResult> {
    const tr = TRAINERS[id];
    return this.battle(battleTeam(tr, gameState.starterLine, gameState.has('beatChampion')).map((t) => createTakemon(t.species, t.level)), 'trainer', tr, tr.music);
  }

  /** 目の前の人や看板を調べる */
  private interact(): void {
    const v = DIR_VECTORS[this.facing];
    let tx = this.tileX + v.x;
    let ty = this.tileY + v.y;
    // カウンター越しに話しかける
    const front = tileAt(this.map, tx, ty);
    if (front && TILES[front].counter) {
      tx += v.x;
      ty += v.y;
    }

    const npc = this.npcs.find((n) => n.x === tx && n.y === ty);
    if (npc?.def.symbol) {
      this.runEvent(() => this.symbolEncounter(npc));
      return;
    }
    if (npc) {
      const { def } = npc;
      setFacingTexture(npc.sprite, def.sprite, OPPOSITE[this.facing]);
      const script = NPC_SCRIPTS[def.id];
      const tr = this.trainerOf(npc);
      this.runEvent(async () => {
        if (tr && !gameState.has(tr.flag) && gameState.canFight) await this.trainerEncounter(npc, false);
        else if (tr) await say(gameState.has(tr.flag) ? tr.after : def.lines, def.name);
        else if (script) await script(this.eventContext(), def.name);
        else await say(def.lines, def.name);
        if (npc.sprite.active) setFacingTexture(npc.sprite, def.sprite, def.facing);
      });
      return;
    }

    const spot = this.map.inspects?.find((s) => s.x === tx && s.y === ty);
    if (spot && NPC_SCRIPTS[spot.script]) {
      this.runEvent(() => NPC_SCRIPTS[spot.script](this.eventContext(), ''));
      return;
    }

    const sign = this.map.signs.find((s) => s.x === tx && s.y === ty);
    if (sign) this.runEvent(() => say(sign.lines));
  }

  /** ストーリーで かわる マスの 絵（ひらいた とびら など） */
  private refreshTiles(): void {
    for (const [k, img] of this.tileImages) {
      const [x, y] = k.split(',').map(Number);
      img.setTexture(tileTexture(this.map, x, y, HAS));
    }
  }

  /** イベントが終わるまで主人公を動かさない */
  private runEvent(event: () => Promise<void>): void {
    this.busy = true;
    event()
      .catch((e) => console.error(e))
      .finally(() => {
        this.busy = false;
        controls.reset();
      });
  }

  /** マップに NPC を おく（イベントで あとから あらわれる ときも） */
  private spawnNpc(def: NpcDef): void {
    if (def.symbol) {
      // 姿の 見えている 野生の タケモン（倒すか つかまえると いなくなる）
      const [cx, cy] = center(def.x, def.y);
      const tex = def.symbol.otherStarter ? `takemon-${symbolSpecies(def.symbol, gameState.starterLine)}` : def.sprite;
      const sprite = this.add.sprite(cx, cy + TILE_SIZE / 2, tex).setOrigin(0.5, 1).setScale(0.75);
      this.tweens.add({ targets: sprite, scaleY: 0.7, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.npcs.push({ def, sprite, x: def.x, y: def.y });
      return;
    }
    const sprite = this.add.sprite(0, 0, `${def.sprite}-down`).setPosition(...center(def.x, def.y));
    setFacingTexture(sprite, def.sprite, def.facing);
    this.npcs.push({ def, sprite, x: def.x, y: def.y });
  }

  private eventContext(): EventContext {
    return {
      chooseStarter: () =>
        new Promise((resolve) => {
          const data: StarterSceneData = { onDone: resolve };
          this.scene.launch('StarterScene', data);
        }),
      battleTrainer: (id) => this.battleTrainer(id),
      hideNpc: (id) => {
        const n = this.npcs.find((o) => o.def.id === id);
        if (!n) return;
        n.sprite.destroy();
        this.npcs = this.npcs.filter((o) => o !== n);
      },
      showNpc: (id) => {
        const def = this.map.npcs.find((d) => d.id === id);
        if (!def || this.npcs.some((o) => o.def.id === id)) return;
        this.spawnNpc(def);
        this.sortDepth();
      },
      moveNpc: (id, path) => this.moveNpc(id, path),
      save: () => this.autoSave(),
      refreshTiles: () => {
        this.refreshTiles();
        this.cameras.main.shake(500, 0.006);
      },
      ending: (chapter?: number) =>
        new Promise((resolve) => {
          this.warping = true;
          this.cameras.main.fadeOut(800, 255, 255, 255);
          this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
            this.scene.start('EndingScene', { chapter: chapter ?? 1 });
            resolve();
          });
        }),
    };
  }

  /** NPC を じゅんばんに 1 マスずつ あるかせる（イベント用） */
  private async moveNpc(id: string, path: Direction[]): Promise<void> {
    const n = this.npcs.find((o) => o.def.id === id);
    if (!n) return;
    for (const dir of path) {
      n.x += DIR_VECTORS[dir].x;
      n.y += DIR_VECTORS[dir].y;
      setFacingTexture(n.sprite, n.def.sprite, dir);
      const [cx, cy] = center(n.x, n.y);
      await new Promise<void>((resolve) => this.tweens.add({ targets: n.sprite, x: cx, y: cy, duration: 160, onComplete: () => resolve() }));
      this.sortDepth();
    }
  }

  private isWalkable(x: number, y: number): boolean {
    if (!passable(this.map, x, y, HAS)) return false;
    if (this.boulders.some((b) => b.x === x && b.y === y)) return false;
    return !this.npcs.some((n) => n.x === x && n.y === y);
  }

  private setFacing(dir: Direction): void {
    this.facing = dir;
    setFacingTexture(this.player, this.map.boat ? 'boat' : 'trainer', dir);
  }

  private updateGrassOverlay(): void {
    const ch = effectiveChar(this.map, this.tileX, this.tileY, HAS);
    const inGrass = ch !== undefined && TILES[ch].tallGrass === true;
    this.grassOverlay.setVisible(inGrass);
    if (inGrass) this.grassOverlay.setPosition(...center(this.tileX, this.tileY));
  }

  /** 下にいるものほど手前に描く */
  private sortDepth(): void {
    for (const n of this.npcs) n.sprite.setDepth(n.sprite.y);
    for (const b of this.boulders) b.sprite.setDepth(b.sprite.y);
    this.player.setDepth(this.player.y);
    this.grassOverlay.setDepth(this.player.y + 1);
  }
}

function center(x: number, y: number): [number, number] {
  return [x * TILE_SIZE + TILE_SIZE / 2, y * TILE_SIZE + TILE_SIZE / 2];
}

/** 向きに合わせて絵を切り替える（左向きは右向きの反転） */
function setFacingTexture(sprite: Phaser.GameObjects.Sprite, kind: string, dir: Direction): void {
  sprite.setTexture(`${kind}-${dir === 'left' ? 'right' : dir}`);
  sprite.setFlipX(dir === 'left');
}
