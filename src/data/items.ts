export interface ItemDef {
  id: string;
  name: string;
  price: number;
  description: string;
  /** 回復量（回復アイテムのみ） */
  heal?: number;
  /** 捕獲ボールの性能（1 が基準） */
  ballRate?: number;
}

const list: ItemDef[] = [
  { id: 'takeball', name: 'たけボール', price: 200, ballRate: 1, description: 'やせいの タケモンに なげて つかまえる ボール。' },
  { id: 'good-ball', name: 'いいたけボール', price: 600, ballRate: 1.5, description: 'たけボールより よく つかまる ボール。' },
  { id: 'potion', name: 'きずぐすり', price: 300, heal: 20, description: 'タケモンの HPを 20 かいふくする。' },
  { id: 'super-potion', name: 'いいきずぐすり', price: 700, heal: 50, description: 'タケモンの HPを 50 かいふくする。' },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(list.map((i) => [i.id, i]));
