export interface ItemDef {
  id: string;
  name: string;
  price: number;
  description: string;
  /** 回復量（回復アイテムのみ） */
  heal?: number;
  /** 捕獲ボールの性能（1 が基準） */
  ballRate?: number;
  /** やせいの タケモンに あわなく なる 歩数（スプレー） */
  spraySteps?: number;
}

const list: ItemDef[] = [
  { id: 'takeball', name: 'たけボール', price: 200, ballRate: 1, description: 'やせいの タケモンに なげて つかまえる ボール。' },
  { id: 'good-ball', name: 'いいたけボール', price: 600, ballRate: 1.5, description: 'たけボールより よく つかまる ボール。' },
  { id: 'potion', name: 'きずぐすり', price: 300, heal: 20, description: 'タケモンの HPを 20 かいふくする。' },
  { id: 'spray-100', name: 'タケよけスプレー', price: 350, spraySteps: 100, description: '100ぽ あるく あいだ やせいの タケモンに あわなく なる。' },
  { id: 'spray-150', name: 'すごいタケよけスプレー', price: 500, spraySteps: 150, description: '150ぽ あるく あいだ やせいの タケモンに あわなく なる。' },
  { id: 'super-ball', name: 'すごいたけボール', price: 1200, ballRate: 2, description: 'いいたけボールより もっと よく つかまる ボール。' },
  { id: 'hyper-potion', name: 'すごいきずぐすり', price: 1200, heal: 120, description: 'タケモンの HPを 120 かいふくする。' },
  { id: 'max-potion', name: 'まんたんのくすり', price: 2500, heal: 999, description: 'タケモンの HPを ぜんぶ かいふくする。' },
  { id: 'super-potion', name: 'いいきずぐすり', price: 700, heal: 50, description: 'タケモンの HPを 50 かいふくする。' },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(list.map((i) => [i.id, i]));
