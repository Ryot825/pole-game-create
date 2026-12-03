import Phaser from 'phaser';
import { controls } from '../input/Controls';
import { DIR_VECTORS, Direction } from '../input/direction';
import { PAD_AREA_HEIGHT, TILE_SIZE, WORLD_ZOOM } from '../config/layout';
import { GameMap, MAPS, MapId, NpcDef, START_POSITION, tileAt } from '../world/maps';
import { TILES } from '../world/tiles';
import { dialog, say } from '../ui/dialog';
import { EventContext, NPC_SCRIPTS } from '../world/events';
import { gameState } from '../state/gameState';
import { SPECIES } from '../data/takemon';
import type { StarterSceneData } from './StarterScene';
import type { BattleSceneData } from './BattleScene';
import { rollEncounter } from '../world/encounters';
import { calcStats, createTakemon } from '../state/takemon';
import type { BattleResult } from '../battle/engine';

const STEP_MS = 180;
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
}

/** 街・草むら・建物の中を歩くマップ画面 */
export class WorldScene extends Phaser.Scene {
  private map!: GameMap;
  private player!: Phaser.GameObjects.Sprite;
  private grassOverlay!: Phaser.GameObjects.Image;
  private npcs: Npc[] = [];
  private tileX = 0;
  private tileY = 0;
  private facing: Direction = 'down';
  private moving = false;
  private warping = false;
  /** イベント（会話や相棒選び）の最中 */
  private busy = false;
  private stepCount = 0;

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
  }

  create(): void {
    const { width, height } = this.scale;
    const map = this.map;
    const mapW = map.rows[0].length * TILE_SIZE;
    const mapH = map.rows.length * TILE_SIZE;

    map.rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        this.add.image(x * TILE_SIZE, y * TILE_SIZE, TILES[ch].texture).setOrigin(0);
      });
    });

    for (const def of map.npcs) {
      const sprite = this.add.sprite(0, 0, `${def.sprite}-down`).setPosition(...center(def.x, def.y));
      const npc = { def, sprite };
      setFacingTexture(sprite, def.sprite, def.facing);
      this.npcs.push(npc);
    }

    this.player = this.add.sprite(...center(this.tileX, this.tileY), 'trainer-down');
    setFacingTexture(this.player, 'trainer', this.facing);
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

    if (this.afterBlackout !== undefined) {
      const lost = this.afterBlackout;
      this.runEvent(async () => {
        await say([`${lost}えん なくして しまった……`]);
        await say(['タケモンを げんきに\nして おきましたよ！', 'むりは しないでね！'], 'かいふくセンターの おねえさん');
      });
    }
  }

  update(): void {
    if (this.warping || this.busy || dialog.isOpen) return;

    if (controls.consume('A') && !this.moving) {
      this.interact();
      return;
    }
    if (controls.consume('B') && !this.moving) {
      // メニューは M9 で実装。いまは手持ちを表示するだけ
      const party = gameState.party.map((t) => `${SPECIES[t.species].name} Lv${t.level} HP${t.hp}/${calcStats(t.species, t.level).hp}`);
      this.game.events.emit('ui:toast', party.length ? `てもち： ${party.join('、')}` : 'まだ タケモンを もっていない');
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
    if (!this.isWalkable(nx, ny)) return;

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

  /** 1 マス歩き終わったとき */
  private onStep(): void {
    const warp = this.map.warps.find((w) => w.x === this.tileX && w.y === this.tileY);
    if (warp) {
      this.warping = true;
      this.cameras.main.fadeOut(200, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        const next: WorldSceneData = { mapId: warp.to, x: warp.tx, y: warp.ty, facing: warp.facing };
        this.scene.restart(next);
      });
    }
    if (warp) return;

    // 草むらで野生のタケモンが出る
    const ch = tileAt(this.map, this.tileX, this.tileY);
    if (ch && TILES[ch].tallGrass && gameState.canFight) {
      const found = rollEncounter(this.map.id, Math.random);
      if (found) this.startBattle(createTakemon(found.species, found.level));
    }
  }

  private startBattle(enemy: ReturnType<typeof createTakemon>): void {
    this.busy = true;
    controls.reset();
    const cam = this.cameras.main;
    cam.flash(150, 255, 255, 255);
    this.time.delayedCall(180, () => cam.flash(150, 255, 255, 255));
    this.time.delayedCall(420, () => {
      const data: BattleSceneData = { enemy, kind: 'wild', onEnd: (r) => this.onBattleEnd(r) };
      this.scene.launch('BattleScene', data);
      this.scene.pause();
    });
  }

  private onBattleEnd(result: BattleResult): void {
    this.scene.resume();
    controls.reset();
    if (result !== 'lose') {
      this.busy = false;
      this.cameras.main.fadeIn(250);
      return;
    }
    // 全滅：最後に使った回復センターへ戻る
    const lost = gameState.blackout();
    const r = gameState.respawn;
    this.scene.restart({ mapId: r.mapId, x: r.x, y: r.y, facing: r.facing, afterBlackout: lost } as WorldSceneData);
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

    const npc = this.npcs.find((n) => n.def.x === tx && n.def.y === ty);
    if (npc) {
      const { def } = npc;
      setFacingTexture(npc.sprite, def.sprite, OPPOSITE[this.facing]);
      const script = NPC_SCRIPTS[def.id];
      this.runEvent(async () => {
        if (script) await script(this.eventContext(), def.name);
        else await say(def.lines, def.name);
        setFacingTexture(npc.sprite, def.sprite, def.facing);
      });
      return;
    }

    const sign = this.map.signs.find((s) => s.x === tx && s.y === ty);
    if (sign) this.runEvent(() => say(sign.lines));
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

  private eventContext(): EventContext {
    return {
      chooseStarter: () =>
        new Promise((resolve) => {
          const data: StarterSceneData = { onDone: resolve };
          this.scene.launch('StarterScene', data);
        }),
    };
  }

  private isWalkable(x: number, y: number): boolean {
    const ch = tileAt(this.map, x, y);
    if (ch === undefined || TILES[ch].blocking) return false;
    return !this.npcs.some((n) => n.def.x === x && n.def.y === y);
  }

  private setFacing(dir: Direction): void {
    this.facing = dir;
    setFacingTexture(this.player, 'trainer', dir);
  }

  private updateGrassOverlay(): void {
    const ch = tileAt(this.map, this.tileX, this.tileY);
    const inGrass = ch !== undefined && TILES[ch].tallGrass === true;
    this.grassOverlay.setVisible(inGrass);
    if (inGrass) this.grassOverlay.setPosition(...center(this.tileX, this.tileY));
  }

  /** 下にいるものほど手前に描く */
  private sortDepth(): void {
    for (const n of this.npcs) n.sprite.setDepth(n.sprite.y);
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
