import type { TypeId } from './types';

export type StatId = 'atk' | 'def' | 'spd';

export interface MoveDef {
  id: string;
  name: string;
  type: TypeId;
  /** 0 は変化技（ダメージなし） */
  power: number;
  /** 命中率（%） */
  accuracy: number;
  pp: number;
  /** 能力を上げ下げする効果 */
  effect?: { stat: StatId; stages: number; target: 'self' | 'enemy' };
  /** 先制技は 1（通常 0） */
  priority?: number;
  description: string;
}

const list: MoveDef[] = [
  // ノーマル
  { id: 'tackle', name: 'たいあたり', type: 'normal', power: 40, accuracy: 100, pp: 35, description: 'からだごと ぶつかって こうげきする。' },
  { id: 'growl', name: 'なきごえ', type: 'normal', power: 0, accuracy: 100, pp: 40, effect: { stat: 'atk', stages: -1, target: 'enemy' }, description: 'かわいく ないて あいての こうげきを さげる。' },
  { id: 'tail-whip', name: 'しっぽをふる', type: 'normal', power: 0, accuracy: 100, pp: 30, effect: { stat: 'def', stages: -1, target: 'enemy' }, description: 'しっぽを ふって あいての ぼうぎょを さげる。' },
  { id: 'harden', name: 'かたくなる', type: 'normal', power: 0, accuracy: 100, pp: 30, effect: { stat: 'def', stages: 1, target: 'self' }, description: 'からだを かたくして ぼうぎょを あげる。' },
  { id: 'quick-attack', name: 'でんこうせっか', type: 'normal', power: 40, accuracy: 100, pp: 30, priority: 1, description: 'めにも とまらぬ はやさで かならず さきに こうげきする。' },
  { id: 'takenoko-attack', name: 'たけのこアタック', type: 'normal', power: 60, accuracy: 95, pp: 20, description: 'かたい あたまで つきあげる。' },
  { id: 'rt-breath', name: 'RTブレス', type: 'normal', power: 85, accuracy: 95, pp: 10, description: 'なぞの ドラゴンが はく ふしぎな いき。' },
  { id: 'toshibu-impact', name: 'としぶーインパクト', type: 'normal', power: 100, accuracy: 90, pp: 5, description: 'さいきょうの タケモンが ぜんしんの ちからで ぶつかる。' },
  { id: 'queen-strike', name: 'クイーンストライク', type: 'normal', power: 90, accuracy: 95, pp: 8, description: 'じょおうの いげんを こめて ちからいっぱい ぶつかる。' },
  { id: 'bamboo-sweep', name: 'たけなぎ', type: 'normal', power: 90, accuracy: 90, pp: 10, description: 'おおきな たけで あたりを なぎはらう。' },
  // くさ
  { id: 'leaf-cutter', name: 'はっぱカッター', type: 'grass', power: 45, accuracy: 100, pp: 25, description: 'するどい はっぱを とばして きりつける。' },
  { id: 'bamboo-spear', name: 'たけやり', type: 'grass', power: 70, accuracy: 95, pp: 15, description: 'とがった たけで ちからいっぱい つく。' },
  { id: 'takenoko-punch', name: 'たけのこパンチ', type: 'grass', power: 90, accuracy: 100, pp: 10, description: 'かたい たけのこの こぶしで ちからいっぱい なぐる。' },
  { id: 'max-bamboo', name: 'マックスバンブー', type: 'grass', power: 100, accuracy: 95, pp: 8, description: 'てんまで のびる たけを いっきに たたきつける。' },
  { id: 'bamboo-storm', name: 'ささあらし', type: 'grass', power: 90, accuracy: 95, pp: 10, description: 'するどい ささの はを あらしの ように ふきつける。' },
  // みず
  { id: 'water-gun', name: 'みずでっぽう', type: 'water', power: 40, accuracy: 100, pp: 25, description: 'みずを いきおいよく ふきかける。' },
  { id: 'bubble', name: 'あわ', type: 'water', power: 50, accuracy: 100, pp: 25, description: 'たくさんの あわを ぶつける。' },
  { id: 'water-blade', name: 'みずのやいば', type: 'water', power: 75, accuracy: 95, pp: 15, description: 'みずを やいばのように して きりさく。' },
  { id: 'splash-punch', name: 'しぶきパンチ', type: 'water', power: 90, accuracy: 100, pp: 10, description: 'みずしぶきを まとった こぶしで すばやく なぐる。' },
  { id: 'downpour', name: 'おおあめ', type: 'water', power: 90, accuracy: 95, pp: 10, description: 'はげしい あめを たたきつける。' },
  // ほのお
  { id: 'ember', name: 'ひのこ', type: 'fire', power: 40, accuracy: 100, pp: 25, description: 'ちいさな ほのおを とばす。' },
  { id: 'fire-fang', name: 'ほのおのキバ', type: 'fire', power: 65, accuracy: 95, pp: 15, description: 'ほのおを まとった キバで かみつく。' },
  { id: 'kaen-burst', name: 'かえんバースト', type: 'fire', power: 95, accuracy: 90, pp: 8, description: 'かざんの ほのおを いっきに ばくはつ させる。' },
  { id: 'flamethrower', name: 'かえんほうしゃ', type: 'fire', power: 90, accuracy: 100, pp: 15, description: 'はげしい ほのおを ふきつける。' },
  // でんき
  { id: 'thunder-shock', name: 'でんきショック', type: 'electric', power: 40, accuracy: 100, pp: 30, description: 'でんきを あびせて こうげきする。' },
  { id: 'discharge', name: 'ほうでん', type: 'electric', power: 80, accuracy: 100, pp: 15, description: 'まわりに はげしく でんきを はなつ。' },
  // いわ
  { id: 'rock-drop', name: 'いわおとし', type: 'rock', power: 50, accuracy: 90, pp: 15, description: 'ちいさな いわを おとして ぶつける。' },
  { id: 'landslide', name: 'がけくずれ', type: 'rock', power: 75, accuracy: 90, pp: 10, description: 'がけを くずして いわを なだれ おとす。' },
  { id: 'boulder-crash', name: 'おおいわクラッシュ', type: 'rock', power: 95, accuracy: 85, pp: 5, description: 'おおきな いわを もちあげて たたきつける。' },
  // こおり
  { id: 'ice-pebble', name: 'こおりつぶて', type: 'ice', power: 40, accuracy: 100, pp: 30, priority: 1, description: 'こおりの つぶを すばやく なげて かならず さきに こうげきする。' },
  { id: 'icicle-spear', name: 'つららやり', type: 'ice', power: 75, accuracy: 95, pp: 15, description: 'とがった つららで ちからいっぱい つく。' },
  { id: 'snow-avalanche', name: 'ゆきなだれ', type: 'ice', power: 90, accuracy: 90, pp: 10, description: 'やまの ゆきを いっきに なだれ おとす。' },
  { id: 'diamond-dust', name: 'ダイヤモンドダスト', type: 'ice', power: 100, accuracy: 90, pp: 5, description: 'きらきら ひかる こおりの つぶで あたりを こおらせる。' },
  { id: 'jack-stone', name: 'ジャックストーン', type: 'rock', power: 100, accuracy: 85, pp: 5, description: 'いわの つるぎを ふりおろし おおいわを たたきつける。' },
  { id: 'emperor-thunder', name: 'こうていの いかずち', type: 'electric', power: 95, accuracy: 90, pp: 8, description: 'こうていの りゅうが そらから いかずちを おとす。' },
  // でんせつ
  { id: 'king-bamboo', name: 'おうじゃのたけ', type: 'normal', power: 110, accuracy: 90, pp: 5, description: 'ちくりんの おうが いっぽんの たけで だいちを ゆらす。' },
  // だい 2 しょう・だい 3 しょうで おぼえる わざ
  { id: 'mega-tackle', name: 'メガタックル', type: 'normal', power: 85, accuracy: 100, pp: 15, description: 'ぜんしんの ちからを こめて おもいきり ぶつかる。' },
  { id: 'take-ougi', name: 'たけのおうぎ', type: 'normal', power: 100, accuracy: 90, pp: 5, description: 'たけの ひでんの わざ。すべての ちからを いちげきに こめる。' },
  { id: 'bamboo-whip', name: 'たけムチ', type: 'grass', power: 85, accuracy: 100, pp: 15, description: 'しなる たけを ムチの ように ふるって たたく。' },
  { id: 'grove-wrath', name: 'ちくりんのいかり', type: 'grass', power: 100, accuracy: 90, pp: 5, description: 'ちくりんの たけが いっせいに あいてへ おそいかかる。' },
  { id: 'whirl-water', name: 'うずまきみず', type: 'water', power: 85, accuracy: 100, pp: 15, description: 'うずを まいた みずを いきおいよく ぶつける。' },
  { id: 'great-wave', name: 'おおつなみ', type: 'water', power: 100, accuracy: 90, pp: 5, description: 'とても おおきな なみで あいてを のみこむ。' },
  { id: 'burning-bamboo', name: 'もえるたけ', type: 'fire', power: 85, accuracy: 100, pp: 15, description: 'ほのおを まとった たけで なぐりつける。' },
  { id: 'blast-flame', name: 'ばくえんだん', type: 'fire', power: 100, accuracy: 90, pp: 5, description: 'おおきな ほのおの たまを ばくはつさせる。' },
  { id: 'bolt-kick', name: 'いなずまキック', type: 'electric', power: 85, accuracy: 100, pp: 15, description: 'でんきを まとった あしで けりつける。' },
  { id: 'thunder-drop', name: 'かみなりおとし', type: 'electric', power: 100, accuracy: 90, pp: 5, description: 'そらから おおきな かみなりを おとす。' },
  { id: 'rock-smash-b', name: 'いわくだき', type: 'rock', power: 85, accuracy: 100, pp: 15, description: 'かたい いわを くだく いきおいで ぶつかる。' },
  { id: 'mountain-fall', name: 'やまくずし', type: 'rock', power: 100, accuracy: 90, pp: 5, description: 'やまが くずれる ほどの いわを たたきつける。' },
  { id: 'frost-punch', name: 'ひょうけつパンチ', type: 'ice', power: 85, accuracy: 100, pp: 15, description: 'こおりついた こぶしで なぐりつける。' },
  { id: 'blizzard-crash', name: 'ブリザードクラッシュ', type: 'ice', power: 100, accuracy: 90, pp: 5, description: 'ふぶきを まとって からだごと ぶつかる。' },
  // じょおう りえの エスパーあだ せんよう
  { id: 'psycho-wave', name: 'サイコなみ', type: 'water', power: 110, accuracy: 90, pp: 5, description: 'こころの ちからで おおなみを おこす。' },
  { id: 'psycho-flare', name: 'サイコフレア', type: 'fire', power: 110, accuracy: 90, pp: 5, description: 'こころの ちからで ほのおを もやす。' },
  { id: 'psycho-bolt', name: 'サイコボルト', type: 'electric', power: 110, accuracy: 90, pp: 5, description: 'こころの ちからで かみなりを おとす。' },
  { id: 'psycho-blizzard', name: 'サイコブリザード', type: 'ice', power: 110, accuracy: 90, pp: 5, description: 'こころの ちからで ふぶきを よぶ。' },
];

/** だい 2・3 しょうで おぼえる わざ（レベルを こえて いたら つぎの レベルアップで おぼえる） */
export const CHAPTER_MOVES: ReadonlySet<string> = new Set([
  'mega-tackle', 'take-ougi', 'bamboo-whip', 'grove-wrath', 'whirl-water', 'great-wave', 'burning-bamboo',
  'blast-flame', 'bolt-kick', 'thunder-drop', 'rock-smash-b', 'mountain-fall', 'frost-punch', 'blizzard-crash',
]);

export const MOVES: Record<string, MoveDef> = Object.fromEntries(list.map((m) => [m.id, m]));

/** わざえらびの ボタンの したの もじ（タイプ・PP・いりょく・めいちゅう） */
export function moveSub(def: MoveDef, pp: number, typeName: string): string {
  const power = def.power > 0 ? String(def.power) : '－';
  return `${typeName}　PP ${pp}/${def.pp}\nいりょく ${power}　めいちゅう ${def.accuracy}`;
}
