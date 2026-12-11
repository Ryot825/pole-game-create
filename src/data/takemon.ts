import type { TypeId } from './types';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
}

/** ずかんの ぶんるい：いっぱん・じゅんでんせつ・でんせつ・レア（いまは てに はいらない） */
export type DexCategory = 'common' | 'sub' | 'legend' | 'rare';
export const DEX_CATEGORIES: { id: DexCategory; name: string }[] = [
  { id: 'common', name: 'いっぱん' },
  { id: 'sub', name: 'じゅんでんせつ' },
  { id: 'legend', name: 'でんせつ' },
  { id: 'rare', name: 'レア' },
];

export interface SpeciesDef {
  id: string;
  /** ずかんの ばんごう（いっぱん → じゅんでんせつ → でんせつ → レア の じゅん） */
  no: number;
  category: DexCategory;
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
    id: 'rikumon', no: 1, category: 'common', name: 'りくもん', type: 'grass',
    base: { hp: 56, atk: 56, def: 62, spd: 45 }, catchRate: 45, baseExp: 64,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 5, move: 'leaf-cutter' },
      { level: 9, move: 'harden' }, { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' },
      { level: 49, move: 'bamboo-whip' }, { level: 75, move: 'grove-wrath' },
    ],
    evolvesTo: { species: 'rikutokong', level: 10 },
    description: 'だいちに ねを はる たけのこの タケモン。\nからだが じょうぶで まけずぎらい。',
  },
  {
    id: 'ritsumon', no: 5, category: 'common', name: 'りつもん', type: 'water',
    base: { hp: 52, atk: 56, def: 50, spd: 64 }, catchRate: 45, baseExp: 64,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'tail-whip' }, { level: 5, move: 'water-gun' },
      { level: 9, move: 'quick-attack' }, { level: 13, move: 'bubble' }, { level: 18, move: 'water-blade' },
      { level: 52, move: 'whirl-water' }, { level: 78, move: 'great-wave' },
    ],
    evolvesTo: { species: 'ritsukikong', level: 10 },
    description: 'りんと たつ しずくの タケモン。\nすばやく うごき みずを あやつる。',
  },
  {
    id: 'koromon', no: 9, category: 'common', name: 'ころもん', type: 'normal',
    base: { hp: 38, atk: 40, def: 38, spd: 50 }, catchRate: 255, baseExp: 40,
    learnset: [{ level: 1, move: 'tackle' }, { level: 3, move: 'growl' }, { level: 8, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' },
      { level: 46, move: 'mega-tackle' }, { level: 72, move: 'take-ougi' },
    ],
    evolvesTo: { species: 'gorumon', level: 20 },
    description: 'まるくて ちいさな タケモン。\nころころ ころがって いどうする。',
  },
  {
    id: 'happane', no: 12, category: 'common', name: 'はっぱね', type: 'grass',
    base: { hp: 40, atk: 45, def: 40, spd: 58 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'tackle' }, { level: 4, move: 'leaf-cutter' }, { level: 10, move: 'quick-attack' }, { level: 16, move: 'bamboo-spear' },
      { level: 49, move: 'bamboo-whip' }, { level: 75, move: 'grove-wrath' },
    ],
    evolvesTo: { species: 'oohappane', level: 22 },
    description: 'はっぱの はねで ふわりと とぶ。\nかぜの つよい ひは とおくまで とばされる。',
  },
  {
    id: 'shizukumo', no: 15, category: 'common', name: 'しずくも', type: 'water',
    base: { hp: 45, atk: 40, def: 50, spd: 45 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 9, move: 'bubble' }, { level: 17, move: 'water-blade' },
      { level: 52, move: 'whirl-water' }, { level: 78, move: 'great-wave' },
    ],
    evolvesTo: { species: 'amagumon', level: 22 },
    description: 'しずくの かたちを した タケモン。\nあめの ひは とても げんき。',
  },
  {
    id: 'hinotake', no: 18, category: 'common', name: 'ひのたけ', type: 'fire',
    base: { hp: 40, atk: 54, def: 40, spd: 58 }, catchRate: 120, baseExp: 60,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 12, move: 'fire-fang' },
      { level: 46, move: 'burning-bamboo' }, { level: 72, move: 'blast-flame' },
    ],
    evolvesTo: { species: 'homuran', level: 16 },
    description: 'あたまに ほのおが ともる タケモン。\nほのおの いろで きげんが わかる。',
  },
  {
    id: 'piritake', no: 21, category: 'common', name: 'ぴりたけ', type: 'electric',
    base: { hp: 36, atk: 50, def: 36, spd: 72 }, catchRate: 60, baseExp: 70,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 6, move: 'quick-attack' }, { level: 16, move: 'discharge' },
      { level: 49, move: 'bolt-kick' }, { level: 75, move: 'thunder-drop' },
    ],
    evolvesTo: { species: 'inazumon', level: 24 },
    description: 'たけづつに でんきを ためる タケモン。\nさわると ぴりっと する。',
  },
  {
    id: 'homuran', no: 19, category: 'common', name: 'ほむらん', type: 'fire',
    base: { hp: 62, atk: 76, def: 58, spd: 76 }, catchRate: 45, baseExp: 140,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'fire-fang' }, { level: 20, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo' }, { level: 78, move: 'blast-flame' },
    ],
    description: 'ひのたけが せいちょうした すがた。\nもえさかる ほのおで あいてを おいはらう。',
  },
  {
    id: 'inazumon', no: 22, category: 'common', name: 'いなずもん', type: 'electric',
    base: { hp: 60, atk: 72, def: 55, spd: 88 }, catchRate: 45, baseExp: 150,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 1, move: 'quick-attack' }, { level: 12, move: 'discharge' },
      { level: 46, move: 'bolt-kick' }, { level: 72, move: 'thunder-drop' },
    ],
    description: 'かみなりを まとう タケモン。\nあらしの よるに すがたを あらわす。',
  },
  {
    id: 'takeking', no: 67, category: 'legend', name: 'たけキング', type: 'normal',
    base: { hp: 100, atk: 100, def: 90, spd: 80 }, catchRate: 30, baseExp: 260,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 10, move: 'takenoko-attack' }, { level: 18, move: 'bamboo-sweep' },
      { level: 40, move: 'bamboo-storm' }, { level: 50, move: 'landslide' }, { level: 58, move: 'king-bamboo' },
      { level: 49, move: 'mega-tackle' }, { level: 75, move: 'take-ougi' },
    ],
    description: 'ちくりんの おう。\nいっぽんの たけで やまを ゆらすという。',
  },
  {
    id: 'rikutokong', no: 2, category: 'common', name: 'りくとーこんぐ', type: 'grass',
    base: { hp: 80, atk: 84, def: 82, spd: 52 }, catchRate: 45, baseExp: 142,
    evolvesTo: { species: 'rikupanman', level: 30 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' },
      { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' }, { level: 24, move: 'bamboo-sweep' },
      { level: 32, move: 'bamboo-storm' },
      { level: 52, move: 'bamboo-whip' }, { level: 78, move: 'grove-wrath' },
    ],
    description: 'りくもんが せいちょうした すがた。\nたけのこの かぶとと うでの ちからで いわも くだく。',
  },
  {
    id: 'ritsukikong', no: 6, category: 'common', name: 'りつきーこんぐ', type: 'water',
    base: { hp: 72, atk: 82, def: 66, spd: 88 }, catchRate: 45, baseExp: 142,
    evolvesTo: { species: 'ritsupanman', level: 30 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' },
      { level: 14, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 24, move: 'bamboo-sweep' },
      { level: 32, move: 'downpour' },
      { level: 46, move: 'whirl-water' }, { level: 72, move: 'great-wave' },
    ],
    description: 'りつもんが せいちょうした すがた。\nしずくの かんむりを かかげ たきを のぼるほど すばやい。',
  },
  {
    id: 'kingryou', no: 60, category: 'sub', name: 'キングりょう', type: 'electric',
    base: { hp: 72, atk: 70, def: 62, spd: 75 }, catchRate: 150, baseExp: 130,
    // つかまえて なかまに すると すぐ でんきの わざを おぼえる（村では でんきの わざを つかってこない）
    learnset: [
      { level: 1, move: 'growl' }, { level: 1, move: 'tail-whip' }, { level: 5, move: 'quick-attack' },
      { level: 10, move: 'thunder-shock' }, { level: 13, move: 'takenoko-attack' }, { level: 16, move: 'discharge' },
      { level: 49, move: 'bolt-kick' }, { level: 75, move: 'thunder-drop' },
    ],
    description: 'たけりょう村の いけの そばに すむという\nいかずちの りゅうの おう。つよい あいてを まっている。',
  },
  {
    id: 'kotarou', no: 61, category: 'sub', name: 'コタロー', type: 'water',
    base: { hp: 70, atk: 66, def: 70, spd: 72 }, catchRate: 150, baseExp: 140,
    // いずみでは みずの わざを つかってこない（なかまに すると Lv15 で おぼえる）
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'tail-whip' }, { level: 8, move: 'quick-attack' },
      { level: 12, move: 'harden' }, { level: 15, move: 'bubble' }, { level: 19, move: 'water-blade' },
      { level: 52, move: 'whirl-water' }, { level: 78, move: 'great-wave' },
    ],
    description: 'いずみに すむ ちいさな みずの りゅう。\nキングりょうを おにいさんと したって いる。',
  },
  {
    id: 'sumikko', no: 24, category: 'common', name: 'すみっこ', type: 'fire',
    base: { hp: 50, atk: 60, def: 54, spd: 52 }, catchRate: 120, baseExp: 72,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 10, move: 'harden' }, { level: 14, move: 'fire-fang' }, { level: 22, move: 'flamethrower' },
      { level: 46, move: 'burning-bamboo' }, { level: 72, move: 'blast-flame' },
    ],
    evolvesTo: { species: 'sumigon', level: 25 },
    description: 'たけずみの かたまりの タケモン。\nおなかの ひびから あかい ひが みえる。',
  },
  {
    id: 'kawatake', no: 27, category: 'common', name: 'かわたけ', type: 'water',
    base: { hp: 55, atk: 52, def: 60, spd: 50 }, catchRate: 140, baseExp: 68,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' }, { level: 18, move: 'water-blade' },
      { level: 49, move: 'whirl-water' }, { level: 75, move: 'great-wave' },
    ],
    evolvesTo: { species: 'takitake', level: 25 },
    description: 'かわべりの たけの タケモン。\nたけづつから みずを いきおいよく ふきだす。',
  },
  {
    id: 'mogutake', no: 32, category: 'common', name: 'もぐたけ', type: 'normal',
    base: { hp: 58, atk: 62, def: 66, spd: 40 }, catchRate: 150, baseExp: 75,
    learnset: [{ level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 14, move: 'takenoko-attack' }, { level: 26, move: 'bamboo-sweep' },
      { level: 52, move: 'mega-tackle' }, { level: 78, move: 'take-ougi' },
    ],
    description: 'どうくつに すむ もぐらの タケモン。\nあたまの たけのこで いわを ほる。',
  },
  {
    id: 'umitake', no: 30, category: 'common', name: 'うみたけ', type: 'water',
    base: { hp: 60, atk: 64, def: 62, spd: 62 }, catchRate: 120, baseExp: 85,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' },
      { level: 18, move: 'quick-attack' }, { level: 22, move: 'water-blade' },
      { level: 46, move: 'whirl-water' }, { level: 72, move: 'great-wave' },
    ],
    description: 'うみべの いわばに すむ タケモン。\nかいがらの ぼうしで しおかぜを ふせぐ。',
  },
  {
    id: 'rtdragon', no: 66, category: 'legend', name: 'RTドラゴン', type: 'normal',
    base: { hp: 82, atk: 86, def: 74, spd: 80 }, catchRate: 110, baseExp: 220,
    learnset: [
      { level: 1, move: 'quick-attack' }, { level: 1, move: 'thunder-shock' }, { level: 18, move: 'fire-fang' },
      { level: 23, move: 'discharge' }, { level: 27, move: 'rt-breath' }, { level: 32, move: 'flamethrower' },
      { level: 49, move: 'mega-tackle' }, { level: 75, move: 'take-ougi' },
    ],
    description: 'どうくつの おくに かくれすむ\nなぞの ドラゴン。めったに\nすがたを みせない。',
  },
  {
    id: 'gorumon', no: 10, category: 'common', name: 'ごろもん', type: 'normal',
    base: { hp: 72, atk: 74, def: 68, spd: 64 }, catchRate: 90, baseExp: 140,
    learnset: [{ level: 1, move: 'tackle' }, { level: 3, move: 'growl' }, { level: 8, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' }, { level: 28, move: 'bamboo-sweep' },
      { level: 52, move: 'mega-tackle' }, { level: 78, move: 'take-ougi' },
    ],
    description: 'ころもんが せいちょうした すがた。\nおおきな からだで ころがると\nいわも くだける。',
  },
  {
    id: 'oohappane', no: 13, category: 'common', name: 'おおはっぱね', type: 'grass',
    base: { hp: 66, atk: 74, def: 60, spd: 90 }, catchRate: 60, baseExp: 145,
    learnset: [{ level: 1, move: 'tackle' }, { level: 4, move: 'leaf-cutter' }, { level: 10, move: 'quick-attack' }, { level: 16, move: 'bamboo-spear' }, { level: 30, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip' }, { level: 72, move: 'grove-wrath' },
    ],
    description: 'はっぱねが せいちょうした すがた。\nおおきな はねの ひとふりで\nつむじかぜを おこす。',
  },
  {
    id: 'amagumon', no: 16, category: 'common', name: 'あまぐもん', type: 'water',
    base: { hp: 78, atk: 60, def: 74, spd: 66 }, catchRate: 60, baseExp: 145,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 9, move: 'bubble' }, { level: 17, move: 'water-blade' }, { level: 25, move: 'harden' }, { level: 30, move: 'downpour' },
      { level: 49, move: 'whirl-water' }, { level: 75, move: 'great-wave' },
    ],
    description: 'しずくもが せいちょうした すがた。\nあまぐもの からだから\nめぐみの あめを ふらせる。',
  },
  {
    id: 'sumigon', no: 25, category: 'common', name: 'すみごん', type: 'fire',
    base: { hp: 74, atk: 86, def: 72, spd: 60 }, catchRate: 60, baseExp: 150,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 10, move: 'harden' }, { level: 14, move: 'fire-fang' }, { level: 22, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo' }, { level: 78, move: 'blast-flame' },
    ],
    description: 'すみっこが せいちょうした すがた。\nからだの ひびから もえる\nほのおは 1000ど いじょう。',
  },
  {
    id: 'takitake', no: 28, category: 'common', name: 'たきたけ', type: 'water',
    base: { hp: 78, atk: 76, def: 80, spd: 58 }, catchRate: 60, baseExp: 150,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 30, move: 'downpour' },
      { level: 46, move: 'whirl-water' }, { level: 72, move: 'great-wave' },
    ],
    description: 'かわたけが せいちょうした すがた。\nあたまから たきのように\nみずを ふきあげる。',
  },
  {
    id: 'toshibu', no: 72, category: 'rare', name: 'としぶー', type: 'normal',
    base: { hp: 80, atk: 78, def: 78, spd: 82 }, catchRate: 3, baseExp: 300,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' },
      { level: 30, move: 'bamboo-sweep' }, { level: 38, move: 'toshibu-impact' },
      { level: 49, move: 'mega-tackle' }, { level: 75, move: 'take-ougi' },
    ],
    description: 'さいきょうと よばれる まぼろしの\nタケモン。 としおの あいぼうで\nその ちからは はかりしれない。',
  },
  {
    id: 'kaenryou', no: 62, category: 'sub', name: 'かえんりょう', type: 'fire',
    base: { hp: 85, atk: 84, def: 80, spd: 86 }, catchRate: 45, baseExp: 260,
    learnset: [
      { level: 1, move: 'ember' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'fire-fang' },
      { level: 28, move: 'kaen-burst' }, { level: 34, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo' }, { level: 78, move: 'blast-flame' },
    ],
    description: 'かざんじまの いわやに すむ\nうみの ぬし。 からだの ほのおは\nうみの なかでも きえない。',
  },
  {
    id: 'rikupanman', no: 3, category: 'common', name: 'りくぱんまん', type: 'grass',
    base: { hp: 86, atk: 88, def: 86, spd: 56 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' },
      { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' }, { level: 24, move: 'bamboo-sweep' },
      { level: 30, move: 'takenoko-punch' }, { level: 32, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip' }, { level: 72, move: 'grove-wrath' },
    ],
    description: 'りくとーこんぐが さいごに しんかした すがた。\nみどりの マフラーを なびかせ\nだいちの ちからで みんなを まもる。',
  },
  {
    id: 'ritsupanman', no: 7, category: 'common', name: 'りつぱんまん', type: 'water',
    base: { hp: 76, atk: 86, def: 70, spd: 94 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' },
      { level: 14, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 24, move: 'bamboo-sweep' },
      { level: 30, move: 'splash-punch' }, { level: 32, move: 'downpour' },
      { level: 49, move: 'whirl-water' }, { level: 75, move: 'great-wave' },
    ],
    description: 'りつきーこんぐが さいごに しんかした すがた。\nみずいろの マフラーを なびかせ\nなみの うえを はしって たすけに いく。',
  },
  {
    id: 'queenhito', no: 63, category: 'sub', name: 'クイーンひと', type: 'normal',
    base: { hp: 76, atk: 80, def: 74, spd: 90 }, catchRate: 15, baseExp: 240,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'takenoko-attack' },
      { level: 34, move: 'queen-strike' },
      { level: 52, move: 'mega-tackle' }, { level: 78, move: 'take-ougi' },
    ],
    description: 'いかずちじょうの じょおう。\nとしおの もう ひとりの あいぼうで\nおうかんを かかげて たたかう。',
  },
  {
    id: 'goroishi', no: 34, category: 'common', name: 'ごろいし', type: 'rock',
    base: { hp: 50, atk: 64, def: 72, spd: 30 }, catchRate: 120, baseExp: 86,
    evolvesTo: { species: 'goroiwa', level: 40 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 30, move: 'rock-drop' },
      { level: 38, move: 'takenoko-attack' }, { level: 44, move: 'landslide' },
      { level: 46, move: 'rock-smash-b' }, { level: 72, move: 'mountain-fall' },
    ],
    description: 'やまみちに ころがる いしの タケモン。\nふまれても へいきな かおを して いる。',
  },
  {
    id: 'goroiwa', no: 35, category: 'common', name: 'ごろいわ', type: 'rock',
    base: { hp: 80, atk: 94, def: 100, spd: 40 }, catchRate: 45, baseExp: 170,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 1, move: 'rock-drop' },
      { level: 38, move: 'takenoko-attack' }, { level: 44, move: 'landslide' }, { level: 52, move: 'boulder-crash' },
      { level: 49, move: 'rock-smash-b' }, { level: 75, move: 'mountain-fall' },
    ],
    description: 'からだじゅう いわで できて いる。\nころがりだすと だれにも とめられない。',
  },
  {
    id: 'iwatake', no: 37, category: 'common', name: 'いわたけ', type: 'rock',
    base: { hp: 66, atk: 74, def: 82, spd: 52 }, catchRate: 90, baseExp: 140,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 30, move: 'rock-drop' },
      { level: 36, move: 'bamboo-spear' }, { level: 42, move: 'landslide' },
      { level: 52, move: 'rock-smash-b' }, { level: 78, move: 'mountain-fall' },
    ],
    description: 'いわの すきまから はえる たけのこ。\nあたまの いわで なんでも わる。',
  },
  {
    id: 'yukitake', no: 39, category: 'common', name: 'ゆきたけ', type: 'ice',
    base: { hp: 50, atk: 58, def: 50, spd: 64 }, catchRate: 120, baseExp: 86,
    evolvesTo: { species: 'tsuraratake', level: 44 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 30, move: 'ice-pebble' },
      { level: 38, move: 'takenoko-attack' }, { level: 46, move: 'icicle-spear' },
      { level: 46, move: 'frost-punch' }, { level: 72, move: 'blizzard-crash' },
    ],
    description: 'ゆきやまに はえる しろい たけのこ。\nさわると ひんやり つめたい。',
  },
  {
    id: 'tsuraratake', no: 40, category: 'common', name: 'つららたけ', type: 'ice',
    base: { hp: 72, atk: 92, def: 66, spd: 86 }, catchRate: 45, baseExp: 172,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'ice-pebble' }, { level: 38, move: 'takenoko-attack' },
      { level: 46, move: 'icicle-spear' }, { level: 54, move: 'snow-avalanche' },
      { level: 49, move: 'frost-punch' }, { level: 75, move: 'blizzard-crash' },
    ],
    description: 'からだから つららが はえて いる。\nふぶきの よるに すがたを あらわす。',
  },
  {
    id: 'koorimon', no: 42, category: 'common', name: 'こおりもん', type: 'ice',
    base: { hp: 72, atk: 70, def: 74, spd: 66 }, catchRate: 90, baseExp: 150,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 30, move: 'ice-pebble' },
      { level: 40, move: 'icicle-spear' }, { level: 50, move: 'snow-avalanche' },
      { level: 52, move: 'frost-punch' }, { level: 78, move: 'blizzard-crash' },
    ],
    description: 'こおった みずうみに すむ まるい タケモン。\nつめたい いきで みずを こおらせる。',
  },
  {
    id: 'kurotake', no: 44, category: 'common', name: 'くろたけ', type: 'normal',
    base: { hp: 66, atk: 78, def: 62, spd: 78 }, catchRate: 60, baseExp: 150,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 30, move: 'takenoko-attack' },
      { level: 44, move: 'bamboo-sweep' },
      { level: 46, move: 'mega-tackle' }, { level: 72, move: 'take-ougi' },
    ],
    description: 'くろく そまった たけのこの タケモン。\nくろたけだんが そだてて いる。',
  },
  {
    id: 'takequeen', no: 68, category: 'legend', name: 'たけクイーン', type: 'ice',
    base: { hp: 88, atk: 92, def: 84, spd: 92 }, catchRate: 20, baseExp: 280,
    learnset: [
      { level: 1, move: 'ice-pebble' }, { level: 1, move: 'quick-attack' }, { level: 30, move: 'icicle-spear' },
      { level: 45, move: 'snow-avalanche' }, { level: 52, move: 'diamond-dust' },
      { level: 49, move: 'frost-punch' }, { level: 75, move: 'blizzard-crash' },
    ],
    description: 'こおりの ほこらに ねむる ゆきの じょおう。\nゆきだるまの うたで めをさまし\nはばたくと まちに ゆきが ふる。',
  },
  {
    id: 'takejack', no: 69, category: 'legend', name: 'たけジャック', type: 'rock',
    base: { hp: 84, atk: 96, def: 96, spd: 70 }, catchRate: 25, baseExp: 270,
    learnset: [
      { level: 1, move: 'rock-drop' }, { level: 1, move: 'harden' }, { level: 30, move: 'landslide' },
      { level: 40, move: 'boulder-crash' }, { level: 44, move: 'jack-stone' },
      { level: 52, move: 'rock-smash-b' }, { level: 78, move: 'mountain-fall' },
    ],
    description: 'タケマウンテンを まもる たけの きし。\nキングと クイーンに つかえ\nいわの つるぎで ちくりんを まもる。',
  },
  {
    id: 'emperordragon', no: 73, category: 'rare', name: 'エンペラードラゴン', type: 'normal',
    base: { hp: 105, atk: 110, def: 95, spd: 100 }, catchRate: 3, baseExp: 320,
    // ほのお・でんき・くさ・みずの つよい わざを つかう（エンペラーりょうの エース）
    learnset: [
      // だい 2・3 しょうの わざ（まえに おいて、てきの ときは 4 タイプの わざを のこす）
      { level: 46, move: 'mega-tackle' }, { level: 72, move: 'take-ougi' },
      { level: 1, move: 'flamethrower' }, { level: 1, move: 'discharge' }, { level: 1, move: 'bamboo-storm' },
      { level: 1, move: 'downpour' }, { level: 60, move: 'kaen-burst' }, { level: 70, move: 'emperor-thunder' },
    ],
    description: 'エンペラーりょうの あいぼう。 さいきょうの タケモン。\nほのお・でんき・くさ・みずの\nちからを ぜんぶ あやつる りゅうの こうてい。',
  },
  {
    id: 'kaenjishi', no: 46, category: 'common', name: 'かえんじし', type: 'fire',
    base: { hp: 82, atk: 92, def: 74, spd: 88 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'ember' }, { level: 1, move: 'fire-fang' }, { level: 50, move: 'flamethrower' },
      { level: 70, move: 'kaen-burst' },
      { level: 49, move: 'burning-bamboo' }, { level: 75, move: 'blast-flame' },
    ],
    description: 'ほのおの たてがみを もつ しし。\nチャンピオンロードで つよい トレーナーを まつ。',
  },
  {
    id: 'uzumaru', no: 48, category: 'common', name: 'うずまる', type: 'water',
    base: { hp: 90, atk: 80, def: 88, spd: 78 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'bubble' }, { level: 50, move: 'water-blade' },
      { level: 70, move: 'downpour' },
      { level: 52, move: 'whirl-water' }, { level: 78, move: 'great-wave' },
    ],
    description: 'からだの なかで みずが うずを まく。\nまわると おおきな うずしおが できる。',
  },
  {
    id: 'ootake', no: 50, category: 'common', name: 'おおたけ', type: 'grass',
    base: { hp: 92, atk: 88, def: 92, spd: 66 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' }, { level: 50, move: 'bamboo-spear' },
      { level: 70, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip' }, { level: 72, move: 'grove-wrath' },
    ],
    description: 'てんまで とどきそうな おおきな たけ。\nえだを ひろげて ちいさな タケモンを まもる。',
  },
  {
    id: 'raimei', no: 52, category: 'common', name: 'らいめい', type: 'electric',
    base: { hp: 74, atk: 90, def: 70, spd: 100 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'thunder-shock' }, { level: 1, move: 'quick-attack' }, { level: 60, move: 'discharge' },
      { level: 49, move: 'bolt-kick' }, { level: 75, move: 'thunder-drop' },
    ],
    description: 'かみなりぐもの タケモン。\nごろごろ なると ちかくに いる あいずだ。',
  },
  {
    id: 'baketake', no: 64, category: 'sub', name: 'ゴーストたけ', type: 'normal',
    base: { hp: 86, atk: 90, def: 84, spd: 90 }, catchRate: 25, baseExp: 260,
    learnset: [
      { level: 1, move: 'quick-attack' }, { level: 1, move: 'takenoko-attack' }, { level: 40, move: 'bamboo-sweep' },
      { level: 60, move: 'leaf-cutter' }, { level: 70, move: 'water-blade' },
      { level: 52, move: 'mega-tackle' }, { level: 78, move: 'take-ougi' },
    ],
    description: 'ひとに ばけるのが だいすきな ゴースト タケモン。\nリーグタワーの てんいんさんに ばけて\nなにも かわない おきゃくを からかう。',
  },
  {
    id: 'maxdragon', no: 74, category: 'rare', name: 'Maxドラゴン', type: 'grass',
    base: { hp: 102, atk: 106, def: 96, spd: 98 }, catchRate: 3, baseExp: 315,
    // チャンピオン Maxたけの エース。たけの ちからを きわめた りゅう
    learnset: [
      // だい 2・3 しょうの わざ（まえに おいて、てきの ときは 4 タイプの わざを のこす）
      { level: 46, move: 'bamboo-whip' }, { level: 72, move: 'grove-wrath' },
      { level: 1, move: 'bamboo-storm' }, { level: 1, move: 'snow-avalanche' }, { level: 1, move: 'flamethrower' },
      { level: 1, move: 'discharge' }, { level: 80, move: 'max-bamboo' },
    ],
    description: 'チャンピオン Maxたけの あいぼう。\nせかいいち たかい たけの うえに すみ\nりゅうの こうていと ならぶ ちからを もつ。',
  },
  // ---- だい 4 しょう：バンブーちほうの タケモン ----
  {
    id: 'namitake', no: 54, category: 'common', name: 'なみたけ', type: 'water',
    base: { hp: 84, atk: 82, def: 80, spd: 84 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'water-blade' },
      { level: 47, move: 'whirl-water' }, { level: 60, move: 'takenoko-attack' }, { level: 76, move: 'great-wave' },
    ],
    evolvesTo: { species: 'tsunamitake', level: 100 },
    description: 'バンブーちほうの うみべに すむ。\nなみに のって たけの みを はこぶ。',
  },
  {
    id: 'tsunamitake', no: 55, category: 'common', name: 'つなみたけ', type: 'water',
    base: { hp: 96, atk: 96, def: 92, spd: 94 }, catchRate: 30, baseExp: 270,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'water-blade' },
      { level: 47, move: 'whirl-water' }, { level: 60, move: 'takenoko-attack' }, { level: 76, move: 'great-wave' },
    ],
    description: 'おおきな なみを よぶ タケモン。\nおこると みなとが みずびたしに なる。',
  },
  {
    id: 'sunatake', no: 56, category: 'common', name: 'すなたけ', type: 'rock',
    base: { hp: 86, atk: 86, def: 92, spd: 70 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 20, move: 'takenoko-attack' },
      { level: 50, move: 'rock-smash-b' }, { level: 62, move: 'boulder-crash' }, { level: 79, move: 'mountain-fall' },
    ],
    evolvesTo: { species: 'sakyuutake', level: 102 },
    description: 'さばくの すなに もぐって くらす。\nあたまの たけだけ だして まわりを みる。',
  },
  {
    id: 'sakyuutake', no: 57, category: 'common', name: 'さきゅうたけ', type: 'rock',
    base: { hp: 98, atk: 100, def: 106, spd: 80 }, catchRate: 30, baseExp: 270,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 20, move: 'takenoko-attack' },
      { level: 50, move: 'rock-smash-b' }, { level: 62, move: 'boulder-crash' }, { level: 79, move: 'mountain-fall' },
    ],
    description: 'さきゅうの ように おおきな からだ。\nうごくと すなあらしが おきる。',
  },
  {
    id: 'yukidarutake', no: 58, category: 'common', name: 'ゆきだるたけ', type: 'ice',
    base: { hp: 90, atk: 84, def: 84, spd: 78 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 20, move: 'takenoko-attack' },
      { level: 48, move: 'frost-punch' }, { level: 60, move: 'snow-avalanche' }, { level: 77, move: 'blizzard-crash' },
    ],
    evolvesTo: { species: 'hyououtake', level: 104 },
    description: 'こおった みずうみの ほとりに すむ。\nゆきだるまに まじって あそんで いる。',
  },
  {
    id: 'hyououtake', no: 59, category: 'common', name: 'ひょうおうたけ', type: 'ice',
    base: { hp: 104, atk: 98, def: 98, spd: 90 }, catchRate: 30, baseExp: 270,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 20, move: 'takenoko-attack' },
      { level: 48, move: 'frost-punch' }, { level: 60, move: 'snow-avalanche' }, { level: 77, move: 'blizzard-crash' },
    ],
    description: 'こおりの かんむりを かぶった おう。\nみずうみを ひとばんで こおらせる。',
  },
  {
    id: 'sunaryou', no: 65, category: 'sub', name: 'すなりょう', type: 'rock',
    base: { hp: 96, atk: 104, def: 112, spd: 76 }, catchRate: 15, baseExp: 290,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 30, move: 'takenoko-attack' },
      { level: 53, move: 'rock-smash-b' }, { level: 64, move: 'boulder-crash' }, { level: 76, move: 'mountain-fall' },
    ],
    description: 'さばくの いせきの おくで ねむる りゅう。\nすなの めいろを つくって ひとを まよわせる。',
  },
  {
    id: 'esperada', no: 70, category: 'legend', name: 'エスパーあだ', type: 'normal',
    base: { hp: 112, atk: 116, def: 100, spd: 112 }, catchRate: 3, baseExp: 340,
    // みず・ほのお・でんき・こおりの さいきょうの わざを つかう（じょおう りえの エース）
    learnset: [
      // だい 2・3 しょうの わざ（まえに おいて、てきの ときは 4 タイプの わざを のこす）
      { level: 50, move: 'mega-tackle' }, { level: 74, move: 'take-ougi' },
      { level: 1, move: 'psycho-wave' }, { level: 1, move: 'psycho-flare' }, { level: 1, move: 'psycho-bolt' },
      { level: 1, move: 'psycho-blizzard' },
    ],
    description: 'じょおう りえの あいぼう。 さいきょうの タケモン。\nこころの ちからで みず・ほのお・でんき・\nこおりを じゆうに あやつる。',
  },
  {
    id: 'blizzardragon', no: 71, category: 'legend', name: 'ブリザードラゴン', type: 'ice',
    base: { hp: 104, atk: 104, def: 98, spd: 100 }, catchRate: 3, baseExp: 320,
    learnset: [
      { level: 1, move: 'ice-pebble' }, { level: 20, move: 'icicle-spear' }, { level: 35, move: 'snow-avalanche' },
      { level: 50, move: 'frost-punch' }, { level: 76, move: 'blizzard-crash' }, { level: 90, move: 'diamond-dust' },
    ],
    description: 'こおりの みずうみの おくに ねむる でんせつの りゅう。\nいきを はくと みずうみ ぜんたいが\nいっしゅんで こおりつく という。',
  },
];

/**
 * さらに しんか した すがた（だい 4 しょう）。
 * もとの すがたと おなじ タイプ・おなじ わざで、のうりょくは mul ばい。
 */
interface EvolvedDef {
  from: string;
  id: string;
  no: number;
  name: string;
  level: number;
  mul: number;
  catchRate: number;
  baseExp: number;
  description: string;
}

const EVOLVED: EvolvedDef[] = [
  // しんか しなかった いっぱんの タケモン
  { from: 'umitake', id: 'oumitake', no: 31, name: 'おおうみたけ', level: 36, mul: 1.3, catchRate: 60, baseExp: 160, description: 'うみの そこで おおきく そだった うみたけ。\nなみを よんで あいてを おしながす。' },
  { from: 'mogutake', id: 'doriltake', no: 33, name: 'ドリルたけ', level: 42, mul: 1.3, catchRate: 60, baseExp: 160, description: 'あたまの たけが ドリルに なった。\nどんな かたい じめんも ほりすすむ。' },
  { from: 'iwatake', id: 'gansekitake', no: 38, name: 'がんせきたけ', level: 50, mul: 1.25, catchRate: 45, baseExp: 175, description: 'からだが おおきな いわに なった。\nなんねんも うごかずに ねむる ことも ある。' },
  { from: 'koorimon', id: 'hyougamon', no: 43, name: 'ひょうがもん', level: 52, mul: 1.25, catchRate: 45, baseExp: 180, description: 'ひょうがの ように つめたい からだ。\nとおった あとは こおりの みちが できる。' },
  { from: 'kurotake', id: 'yamitake', no: 45, name: 'やみたけ', level: 52, mul: 1.25, catchRate: 45, baseExp: 180, description: 'よるの ちくりんに とけこむ タケモン。\nくらやみから いきなり あらわれる。' },
  { from: 'kaenjishi', id: 'goenjishi', no: 47, name: 'ごうえんじし', level: 80, mul: 1.12, catchRate: 30, baseExp: 240, description: 'たてがみが ごうごうと もえさかる。\nほえると あたりが まっかに なる。' },
  { from: 'uzumaru', id: 'oouzumaru', no: 49, name: 'おおうずまる', level: 80, mul: 1.12, catchRate: 30, baseExp: 240, description: 'からだの うずが うみを まきこむ。\nふねを のみこむ ほどの ちからが ある。' },
  { from: 'ootake', id: 'kyodaitake', no: 51, name: 'きょだいたけ', level: 80, mul: 1.12, catchRate: 30, baseExp: 240, description: 'くもに とどく ほど おおきな たけ。\nちくりんの ぬし と よばれる。' },
  { from: 'raimei', id: 'raimeiou', no: 53, name: 'らいめいおう', level: 80, mul: 1.12, catchRate: 30, baseExp: 240, description: 'かみなりを あやつる おう。\nこえを あげると そらが ひかる。' },
  // さいごの すがたの さらに さき（Lv105〜110）
  { from: 'rikupanman', id: 'rikudaiou', no: 4, name: 'りくだいおう', level: 105, mul: 1.12, catchRate: 30, baseExp: 280, description: 'りくもんの さいごの すがた。\nだいちの ちからを すべて その みに やどす。' },
  { from: 'ritsupanman', id: 'ritsudaiou', no: 8, name: 'りつだいおう', level: 105, mul: 1.12, catchRate: 30, baseExp: 280, description: 'りつもんの さいごの すがた。\nうみも かわも おもいのままに あやつる。' },
  { from: 'gorumon', id: 'gorogorumon', no: 11, name: 'ごろごろもん', level: 105, mul: 1.15, catchRate: 30, baseExp: 250, description: 'ころがると やまも くずれる。\nとても つよいが ひとなつっこい。' },
  { from: 'oohappane', id: 'taijuhappane', no: 14, name: 'たいじゅはっぱね', level: 106, mul: 1.15, catchRate: 30, baseExp: 250, description: 'たいじゅの ように おおきな はね。\nはばたくと もりに かぜが ふく。' },
  { from: 'amagumon', id: 'arashigumon', no: 17, name: 'あらしぐもん', level: 106, mul: 1.15, catchRate: 30, baseExp: 250, description: 'あらしを よぶ くもの タケモン。\nおこると おおあめが ふりつづく。' },
  { from: 'homuran', id: 'goukahomuran', no: 20, name: 'ごうかほむらん', level: 107, mul: 1.15, catchRate: 30, baseExp: 250, description: 'ごうかの ほのおを まとう。\nちかづくだけで やけどして しまう。' },
  { from: 'inazumon', id: 'raijinmon', no: 23, name: 'らいじんもん', level: 107, mul: 1.15, catchRate: 30, baseExp: 255, description: 'かみなりの かみさま と よばれる。\nいなずまより はやく うごく。' },
  { from: 'sumigon', id: 'sumidragon', no: 26, name: 'すみドラゴン', level: 108, mul: 1.12, catchRate: 30, baseExp: 260, description: 'すみの ほのおを はく ドラゴン。\nもえつきても また ひが ともる。' },
  { from: 'takitake', id: 'daibakutake', no: 29, name: 'だいばくたけ', level: 108, mul: 1.12, catchRate: 30, baseExp: 260, description: 'だいばくふを せおう タケモン。\nながれ おちる みずで いわも けずる。' },
  { from: 'goroiwa', id: 'gorozan', no: 36, name: 'ごろざん', level: 109, mul: 1.12, catchRate: 30, baseExp: 260, description: 'ひとつの やまの ように おおきい。\nせなかに きが はえて いる。' },
  { from: 'tsuraratake', id: 'hyouzantake', no: 41, name: 'ひょうざんたけ', level: 110, mul: 1.12, catchRate: 30, baseExp: 260, description: 'こおりの やまを せおう タケモン。\nふぶきの なかでも へいきで ねむる。' },
];

for (const e of EVOLVED) {
  const b = list.find((x) => x.id === e.from)!;
  b.evolvesTo = { species: e.id, level: e.level };
  const k = (v: number) => Math.round(v * e.mul);
  list.push({
    id: e.id,
    no: e.no,
    category: b.category,
    name: e.name,
    type: b.type,
    base: { hp: k(b.base.hp), atk: k(b.base.atk), def: k(b.base.def), spd: k(b.base.spd) },
    catchRate: e.catchRate,
    baseExp: e.baseExp,
    learnset: b.learnset.map((l) => ({ ...l })),
    description: e.description,
  });
}

/** しんかした すがたの もと（え を つくる ときに つかう） */
export const EVOLVED_FROM: Record<string, string> = Object.fromEntries(EVOLVED.map((e) => [e.id, e.from]));
/** さいごの すがたの さらに さき（Lv105〜） */
export const FINAL_PLUS: ReadonlySet<string> = new Set(EVOLVED.filter((e) => e.level >= 100).map((e) => e.id));

export const SPECIES: Record<string, SpeciesDef> = Object.fromEntries(list.map((s) => [s.id, s]));
export const SPECIES_LIST = [...list].sort((a, b) => a.no - b.no);
export const STARTERS = ['rikumon', 'ritsumon'] as const;
