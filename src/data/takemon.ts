import type { TypeId } from './types';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
}

export interface SpeciesDef {
  id: string;
  no: number;
  name: string;
  type: TypeId;
  base: BaseStats;
  /** 捕まえやすさ（1〜255、大きいほど捕まえやすい） */
  catchRate: number;
  /** 倒したときにもらえる経験値の基準 */
  baseExp: number;
  /** 覚える技（レベル: 技 ID） */
  learnset: { level: number; move: string }[];
  /** 進化（任意機能） */
  evolvesTo?: { species: string; level: number };
  description: string;
}

const list: SpeciesDef[] = [
  {
    id: 'rikumon', no: 1, name: 'りくもん', type: 'grass',
    base: { hp: 56, atk: 56, def: 62, spd: 45 }, catchRate: 45, baseExp: 64,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 5, move: 'leaf-cutter' },
      { level: 9, move: 'harden' }, { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' },
    ],
    evolvesTo: { species: 'rikutokong', level: 10 },
    description: 'だいちに ねを はる たけのこの タケモン。\nからだが じょうぶで まけずぎらい。',
  },
  {
    id: 'ritsumon', no: 2, name: 'りつもん', type: 'water',
    base: { hp: 52, atk: 56, def: 50, spd: 64 }, catchRate: 45, baseExp: 64,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'tail-whip' }, { level: 5, move: 'water-gun' },
      { level: 9, move: 'quick-attack' }, { level: 13, move: 'bubble' }, { level: 18, move: 'water-blade' },
    ],
    evolvesTo: { species: 'ritsukikong', level: 10 },
    description: 'りんと たつ しずくの タケモン。\nすばやく うごき みずを あやつる。',
  },
  {
    id: 'koromon', no: 3, name: 'ころもん', type: 'normal',
    base: { hp: 38, atk: 40, def: 38, spd: 50 }, catchRate: 255, baseExp: 40,
    learnset: [{ level: 1, move: 'tackle' }, { level: 3, move: 'growl' }, { level: 8, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' }],
    description: 'まるくて ちいさな タケモン。\nころころ ころがって いどうする。',
  },
  {
    id: 'happane', no: 4, name: 'はっぱね', type: 'grass',
    base: { hp: 40, atk: 45, def: 40, spd: 58 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'tackle' }, { level: 4, move: 'leaf-cutter' }, { level: 10, move: 'quick-attack' }, { level: 16, move: 'bamboo-spear' }],
    description: 'はっぱの はねで ふわりと とぶ。\nかぜの つよい ひは とおくまで とばされる。',
  },
  {
    id: 'shizukumo', no: 5, name: 'しずくも', type: 'water',
    base: { hp: 45, atk: 40, def: 50, spd: 45 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 9, move: 'bubble' }, { level: 17, move: 'water-blade' }],
    description: 'しずくの かたちを した タケモン。\nあめの ひは とても げんき。',
  },
  {
    id: 'hinotake', no: 6, name: 'ひのたけ', type: 'fire',
    base: { hp: 40, atk: 54, def: 40, spd: 58 }, catchRate: 120, baseExp: 60,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 12, move: 'fire-fang' }],
    evolvesTo: { species: 'homuran', level: 16 },
    description: 'あたまに ほのおが ともる タケモン。\nほのおの いろで きげんが わかる。',
  },
  {
    id: 'piritake', no: 7, name: 'ぴりたけ', type: 'electric',
    base: { hp: 36, atk: 50, def: 36, spd: 72 }, catchRate: 60, baseExp: 70,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 6, move: 'quick-attack' }, { level: 16, move: 'discharge' }],
    description: 'たけづつに でんきを ためる タケモン。\nさわると ぴりっと する。',
  },
  {
    id: 'homuran', no: 8, name: 'ほむらん', type: 'fire',
    base: { hp: 62, atk: 76, def: 58, spd: 76 }, catchRate: 45, baseExp: 140,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'fire-fang' }, { level: 20, move: 'flamethrower' }],
    description: 'ひのたけが せいちょうした すがた。\nもえさかる ほのおで あいてを おいはらう。',
  },
  {
    id: 'inazumon', no: 9, name: 'いなずもん', type: 'electric',
    base: { hp: 60, atk: 72, def: 55, spd: 88 }, catchRate: 45, baseExp: 150,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 1, move: 'quick-attack' }, { level: 12, move: 'discharge' }],
    description: 'かみなりを まとう タケモン。\nあらしの よるに すがたを あらわす。',
  },
  {
    id: 'takeking', no: 10, name: 'たけキング', type: 'normal',
    base: { hp: 88, atk: 90, def: 80, spd: 60 }, catchRate: 3, baseExp: 200,
    learnset: [{ level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 10, move: 'takenoko-attack' }, { level: 18, move: 'bamboo-sweep' }],
    description: 'ちくりんの おう。\nいっぽんの たけで やまを ゆらすという。',
  },
  {
    id: 'rikutokong', no: 11, name: 'りくとーこんぐ', type: 'grass',
    base: { hp: 80, atk: 84, def: 82, spd: 52 }, catchRate: 45, baseExp: 142,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' },
      { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' }, { level: 24, move: 'bamboo-sweep' },
    ],
    description: 'りくもんが せいちょうした すがた。\nたけのこの かぶとと うでの ちからで いわも くだく。',
  },
  {
    id: 'ritsukikong', no: 12, name: 'りつきーこんぐ', type: 'water',
    base: { hp: 72, atk: 82, def: 66, spd: 88 }, catchRate: 45, baseExp: 142,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' },
      { level: 14, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 24, move: 'bamboo-sweep' },
    ],
    description: 'りつもんが せいちょうした すがた。\nしずくの かんむりを かかげ たきを のぼるほど すばやい。',
  },
  {
    id: 'kingryou', no: 13, name: 'キングりょう', type: 'electric',
    base: { hp: 72, atk: 70, def: 62, spd: 75 }, catchRate: 150, baseExp: 130,
    // つかまえて なかまに すると すぐ でんきの わざを おぼえる（村では でんきの わざを つかってこない）
    learnset: [
      { level: 1, move: 'growl' }, { level: 1, move: 'tail-whip' }, { level: 5, move: 'quick-attack' },
      { level: 10, move: 'thunder-shock' }, { level: 13, move: 'takenoko-attack' }, { level: 16, move: 'discharge' },
    ],
    description: 'たけりょう村の いけの そばに すむという\nいかずちの りゅうの おう。つよい あいてを まっている。',
  },
  {
    id: 'kotarou', no: 14, name: 'コタロー', type: 'water',
    base: { hp: 70, atk: 66, def: 70, spd: 72 }, catchRate: 150, baseExp: 140,
    // いずみでは みずの わざを つかってこない（なかまに すると Lv15 で おぼえる）
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'tail-whip' }, { level: 8, move: 'quick-attack' },
      { level: 12, move: 'harden' }, { level: 15, move: 'bubble' }, { level: 19, move: 'water-blade' },
    ],
    description: 'いずみに すむ ちいさな みずの りゅう。\nキングりょうを おにいさんと したって いる。',
  },
  {
    id: 'sumikko', no: 15, name: 'すみっこ', type: 'fire',
    base: { hp: 50, atk: 60, def: 54, spd: 52 }, catchRate: 120, baseExp: 72,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 10, move: 'harden' }, { level: 14, move: 'fire-fang' }, { level: 22, move: 'flamethrower' }],
    description: 'たけずみの かたまりの タケモン。\nおなかの ひびから あかい ひが みえる。',
  },
  {
    id: 'kawatake', no: 16, name: 'かわたけ', type: 'water',
    base: { hp: 55, atk: 52, def: 60, spd: 50 }, catchRate: 140, baseExp: 68,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' }, { level: 18, move: 'water-blade' }],
    description: 'かわべりの たけの タケモン。\nたけづつから みずを いきおいよく ふきだす。',
  },
  {
    id: 'mogutake', no: 17, name: 'もぐたけ', type: 'normal',
    base: { hp: 58, atk: 62, def: 66, spd: 40 }, catchRate: 150, baseExp: 75,
    learnset: [{ level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 14, move: 'takenoko-attack' }, { level: 26, move: 'bamboo-sweep' }],
    description: 'どうくつに すむ もぐらの タケモン。\nあたまの たけのこで いわを ほる。',
  },
  {
    id: 'umitake', no: 18, name: 'うみたけ', type: 'water',
    base: { hp: 60, atk: 64, def: 62, spd: 62 }, catchRate: 120, baseExp: 85,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' },
      { level: 18, move: 'quick-attack' }, { level: 22, move: 'water-blade' },
    ],
    description: 'うみべの いわばに すむ タケモン。\nかいがらの ぼうしで しおかぜを ふせぐ。',
  },
  {
    id: 'rtdragon', no: 19, name: 'RTドラゴン', type: 'normal',
    base: { hp: 82, atk: 86, def: 74, spd: 80 }, catchRate: 110, baseExp: 220,
    learnset: [
      { level: 1, move: 'quick-attack' }, { level: 1, move: 'thunder-shock' }, { level: 18, move: 'fire-fang' },
      { level: 23, move: 'discharge' }, { level: 27, move: 'rt-breath' }, { level: 32, move: 'flamethrower' },
    ],
    description: 'どうくつの おくに かくれすむ\nなぞの ドラゴン。めったに\nすがたを みせない。',
  },
];

export const SPECIES: Record<string, SpeciesDef> = Object.fromEntries(list.map((s) => [s.id, s]));
export const SPECIES_LIST = list;
export const STARTERS = ['rikumon', 'ritsumon'] as const;
