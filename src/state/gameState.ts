import { createTakemon, TakemonInstance } from './takemon';

/** ストーリーの進み具合を表すフラグ */
export type StoryFlag =
  | 'gotStarter' // はかせから あいぼうを もらった
  | 'beatRouteTrainer1'
  | 'beatRouteTrainer2'
  | 'beatGymLeader1' // ジムリーダーに 1 回目 勝った
  | 'beatGymLeader2'; // 2 回目 勝った（ゲームクリア）

export const PARTY_MAX = 6;

/** 進行状況・手持ち・持ち物（M9 で端末に保存する） */
export class GameState {
  flags = new Set<StoryFlag>();
  party: TakemonInstance[] = [];
  box: TakemonInstance[] = [];
  bag: Record<string, number> = {};
  money = 3000;

  has(flag: StoryFlag): boolean {
    return this.flags.has(flag);
  }

  set(flag: StoryFlag): void {
    this.flags.add(flag);
  }

  /** 手持ちに加える。いっぱいならボックスへ送り、送り先を返す */
  addTakemon(t: TakemonInstance): 'party' | 'box' {
    if (this.party.length < PARTY_MAX) {
      this.party.push(t);
      return 'party';
    }
    this.box.push(t);
    return 'box';
  }

  addItem(id: string, count = 1): void {
    this.bag[id] = (this.bag[id] ?? 0) + count;
  }

  /** あいぼうを受け取る（Lv5 で、たけボール 5 こ つき） */
  receiveStarter(speciesId: string): TakemonInstance {
    const t = createTakemon(speciesId, 5);
    this.addTakemon(t);
    this.addItem('takeball', 5);
    this.set('gotStarter');
    return t;
  }
}

export let gameState = new GameState();

export function newGame(): void {
  gameState = new GameState();
}
