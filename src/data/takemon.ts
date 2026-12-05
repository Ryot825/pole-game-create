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
  /** onlyLevelUp：レベルアップで おぼえる だけ（トレーナーや やせいの わざには ならない。だい 2・3 しょうの わざ） */
  learnset: { level: number; move: string; onlyLevelUp?: boolean }[];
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
      { level: 49, move: 'bamboo-whip', onlyLevelUp: true }, { level: 75, move: 'grove-wrath', onlyLevelUp: true },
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
      { level: 52, move: 'whirl-water', onlyLevelUp: true }, { level: 78, move: 'great-wave', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'ritsukikong', level: 10 },
    description: 'りんと たつ しずくの タケモン。\nすばやく うごき みずを あやつる。',
  },
  {
    id: 'koromon', no: 3, name: 'ころもん', type: 'normal',
    base: { hp: 38, atk: 40, def: 38, spd: 50 }, catchRate: 255, baseExp: 40,
    learnset: [{ level: 1, move: 'tackle' }, { level: 3, move: 'growl' }, { level: 8, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' },
      { level: 46, move: 'mega-tackle', onlyLevelUp: true }, { level: 72, move: 'take-ougi', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'gorumon', level: 20 },
    description: 'まるくて ちいさな タケモン。\nころころ ころがって いどうする。',
  },
  {
    id: 'happane', no: 4, name: 'はっぱね', type: 'grass',
    base: { hp: 40, atk: 45, def: 40, spd: 58 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'tackle' }, { level: 4, move: 'leaf-cutter' }, { level: 10, move: 'quick-attack' }, { level: 16, move: 'bamboo-spear' },
      { level: 49, move: 'bamboo-whip', onlyLevelUp: true }, { level: 75, move: 'grove-wrath', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'oohappane', level: 22 },
    description: 'はっぱの はねで ふわりと とぶ。\nかぜの つよい ひは とおくまで とばされる。',
  },
  {
    id: 'shizukumo', no: 5, name: 'しずくも', type: 'water',
    base: { hp: 45, atk: 40, def: 50, spd: 45 }, catchRate: 190, baseExp: 50,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 9, move: 'bubble' }, { level: 17, move: 'water-blade' },
      { level: 52, move: 'whirl-water', onlyLevelUp: true }, { level: 78, move: 'great-wave', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'amagumon', level: 22 },
    description: 'しずくの かたちを した タケモン。\nあめの ひは とても げんき。',
  },
  {
    id: 'hinotake', no: 6, name: 'ひのたけ', type: 'fire',
    base: { hp: 40, atk: 54, def: 40, spd: 58 }, catchRate: 120, baseExp: 60,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 12, move: 'fire-fang' },
      { level: 46, move: 'burning-bamboo', onlyLevelUp: true }, { level: 72, move: 'blast-flame', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'homuran', level: 16 },
    description: 'あたまに ほのおが ともる タケモン。\nほのおの いろで きげんが わかる。',
  },
  {
    id: 'piritake', no: 7, name: 'ぴりたけ', type: 'electric',
    base: { hp: 36, atk: 50, def: 36, spd: 72 }, catchRate: 60, baseExp: 70,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 6, move: 'quick-attack' }, { level: 16, move: 'discharge' },
      { level: 49, move: 'bolt-kick', onlyLevelUp: true }, { level: 75, move: 'thunder-drop', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'inazumon', level: 24 },
    description: 'たけづつに でんきを ためる タケモン。\nさわると ぴりっと する。',
  },
  {
    id: 'homuran', no: 8, name: 'ほむらん', type: 'fire',
    base: { hp: 62, atk: 76, def: 58, spd: 76 }, catchRate: 45, baseExp: 140,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'fire-fang' }, { level: 20, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo', onlyLevelUp: true }, { level: 78, move: 'blast-flame', onlyLevelUp: true },
    ],
    description: 'ひのたけが せいちょうした すがた。\nもえさかる ほのおで あいてを おいはらう。',
  },
  {
    id: 'inazumon', no: 9, name: 'いなずもん', type: 'electric',
    base: { hp: 60, atk: 72, def: 55, spd: 88 }, catchRate: 45, baseExp: 150,
    learnset: [{ level: 1, move: 'thunder-shock' }, { level: 1, move: 'quick-attack' }, { level: 12, move: 'discharge' },
      { level: 46, move: 'bolt-kick', onlyLevelUp: true }, { level: 72, move: 'thunder-drop', onlyLevelUp: true },
    ],
    description: 'かみなりを まとう タケモン。\nあらしの よるに すがたを あらわす。',
  },
  {
    id: 'takeking', no: 10, name: 'たけキング', type: 'normal',
    base: { hp: 100, atk: 100, def: 90, spd: 80 }, catchRate: 30, baseExp: 260,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 10, move: 'takenoko-attack' }, { level: 18, move: 'bamboo-sweep' },
      { level: 40, move: 'bamboo-storm' }, { level: 50, move: 'landslide' }, { level: 58, move: 'king-bamboo' },
      { level: 49, move: 'mega-tackle', onlyLevelUp: true }, { level: 75, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'ちくりんの おう。\nいっぽんの たけで やまを ゆらすという。',
  },
  {
    id: 'rikutokong', no: 11, name: 'りくとーこんぐ', type: 'grass',
    base: { hp: 80, atk: 84, def: 82, spd: 52 }, catchRate: 45, baseExp: 142,
    evolvesTo: { species: 'rikupanman', level: 30 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' },
      { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' }, { level: 24, move: 'bamboo-sweep' },
      { level: 32, move: 'bamboo-storm' },
      { level: 52, move: 'bamboo-whip', onlyLevelUp: true }, { level: 78, move: 'grove-wrath', onlyLevelUp: true },
    ],
    description: 'りくもんが せいちょうした すがた。\nたけのこの かぶとと うでの ちからで いわも くだく。',
  },
  {
    id: 'ritsukikong', no: 12, name: 'りつきーこんぐ', type: 'water',
    base: { hp: 72, atk: 82, def: 66, spd: 88 }, catchRate: 45, baseExp: 142,
    evolvesTo: { species: 'ritsupanman', level: 30 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' },
      { level: 14, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 24, move: 'bamboo-sweep' },
      { level: 32, move: 'downpour' },
      { level: 46, move: 'whirl-water', onlyLevelUp: true }, { level: 72, move: 'great-wave', onlyLevelUp: true },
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
      { level: 49, move: 'bolt-kick', onlyLevelUp: true }, { level: 75, move: 'thunder-drop', onlyLevelUp: true },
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
      { level: 52, move: 'whirl-water', onlyLevelUp: true }, { level: 78, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'いずみに すむ ちいさな みずの りゅう。\nキングりょうを おにいさんと したって いる。',
  },
  {
    id: 'sumikko', no: 15, name: 'すみっこ', type: 'fire',
    base: { hp: 50, atk: 60, def: 54, spd: 52 }, catchRate: 120, baseExp: 72,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 10, move: 'harden' }, { level: 14, move: 'fire-fang' }, { level: 22, move: 'flamethrower' },
      { level: 46, move: 'burning-bamboo', onlyLevelUp: true }, { level: 72, move: 'blast-flame', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'sumigon', level: 25 },
    description: 'たけずみの かたまりの タケモン。\nおなかの ひびから あかい ひが みえる。',
  },
  {
    id: 'kawatake', no: 16, name: 'かわたけ', type: 'water',
    base: { hp: 55, atk: 52, def: 60, spd: 50 }, catchRate: 140, baseExp: 68,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' }, { level: 18, move: 'water-blade' },
      { level: 49, move: 'whirl-water', onlyLevelUp: true }, { level: 75, move: 'great-wave', onlyLevelUp: true },
    ],
    evolvesTo: { species: 'takitake', level: 25 },
    description: 'かわべりの たけの タケモン。\nたけづつから みずを いきおいよく ふきだす。',
  },
  {
    id: 'mogutake', no: 17, name: 'もぐたけ', type: 'normal',
    base: { hp: 58, atk: 62, def: 66, spd: 40 }, catchRate: 150, baseExp: 75,
    learnset: [{ level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 14, move: 'takenoko-attack' }, { level: 26, move: 'bamboo-sweep' },
      { level: 52, move: 'mega-tackle', onlyLevelUp: true }, { level: 78, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'どうくつに すむ もぐらの タケモン。\nあたまの たけのこで いわを ほる。',
  },
  {
    id: 'umitake', no: 18, name: 'うみたけ', type: 'water',
    base: { hp: 60, atk: 64, def: 62, spd: 62 }, catchRate: 120, baseExp: 85,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' },
      { level: 18, move: 'quick-attack' }, { level: 22, move: 'water-blade' },
      { level: 46, move: 'whirl-water', onlyLevelUp: true }, { level: 72, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'うみべの いわばに すむ タケモン。\nかいがらの ぼうしで しおかぜを ふせぐ。',
  },
  {
    id: 'rtdragon', no: 19, name: 'RTドラゴン', type: 'normal',
    base: { hp: 82, atk: 86, def: 74, spd: 80 }, catchRate: 110, baseExp: 220,
    learnset: [
      { level: 1, move: 'quick-attack' }, { level: 1, move: 'thunder-shock' }, { level: 18, move: 'fire-fang' },
      { level: 23, move: 'discharge' }, { level: 27, move: 'rt-breath' }, { level: 32, move: 'flamethrower' },
      { level: 49, move: 'mega-tackle', onlyLevelUp: true }, { level: 75, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'どうくつの おくに かくれすむ\nなぞの ドラゴン。めったに\nすがたを みせない。',
  },
  {
    id: 'gorumon', no: 20, name: 'ごろもん', type: 'normal',
    base: { hp: 72, atk: 74, def: 68, spd: 64 }, catchRate: 90, baseExp: 140,
    learnset: [{ level: 1, move: 'tackle' }, { level: 3, move: 'growl' }, { level: 8, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' }, { level: 28, move: 'bamboo-sweep' },
      { level: 52, move: 'mega-tackle', onlyLevelUp: true }, { level: 78, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'ころもんが せいちょうした すがた。\nおおきな からだで ころがると\nいわも くだける。',
  },
  {
    id: 'oohappane', no: 21, name: 'おおはっぱね', type: 'grass',
    base: { hp: 66, atk: 74, def: 60, spd: 90 }, catchRate: 60, baseExp: 145,
    learnset: [{ level: 1, move: 'tackle' }, { level: 4, move: 'leaf-cutter' }, { level: 10, move: 'quick-attack' }, { level: 16, move: 'bamboo-spear' }, { level: 30, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip', onlyLevelUp: true }, { level: 72, move: 'grove-wrath', onlyLevelUp: true },
    ],
    description: 'はっぱねが せいちょうした すがた。\nおおきな はねの ひとふりで\nつむじかぜを おこす。',
  },
  {
    id: 'amagumon', no: 22, name: 'あまぐもん', type: 'water',
    base: { hp: 78, atk: 60, def: 74, spd: 66 }, catchRate: 60, baseExp: 145,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 9, move: 'bubble' }, { level: 17, move: 'water-blade' }, { level: 25, move: 'harden' }, { level: 30, move: 'downpour' },
      { level: 49, move: 'whirl-water', onlyLevelUp: true }, { level: 75, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'しずくもが せいちょうした すがた。\nあまぐもの からだから\nめぐみの あめを ふらせる。',
  },
  {
    id: 'sumigon', no: 23, name: 'すみごん', type: 'fire',
    base: { hp: 74, atk: 86, def: 72, spd: 60 }, catchRate: 60, baseExp: 150,
    learnset: [{ level: 1, move: 'ember' }, { level: 1, move: 'growl' }, { level: 10, move: 'harden' }, { level: 14, move: 'fire-fang' }, { level: 22, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo', onlyLevelUp: true }, { level: 78, move: 'blast-flame', onlyLevelUp: true },
    ],
    description: 'すみっこが せいちょうした すがた。\nからだの ひびから もえる\nほのおは 1000ど いじょう。',
  },
  {
    id: 'takitake', no: 24, name: 'たきたけ', type: 'water',
    base: { hp: 78, atk: 76, def: 80, spd: 58 }, catchRate: 60, baseExp: 150,
    learnset: [{ level: 1, move: 'water-gun' }, { level: 1, move: 'tail-whip' }, { level: 12, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 30, move: 'downpour' },
      { level: 46, move: 'whirl-water', onlyLevelUp: true }, { level: 72, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'かわたけが せいちょうした すがた。\nあたまから たきのように\nみずを ふきあげる。',
  },
  {
    id: 'toshibu', no: 25, name: 'としぶー', type: 'normal',
    base: { hp: 80, atk: 78, def: 78, spd: 82 }, catchRate: 3, baseExp: 300,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 15, move: 'takenoko-attack' },
      { level: 30, move: 'bamboo-sweep' }, { level: 38, move: 'toshibu-impact' },
      { level: 49, move: 'mega-tackle', onlyLevelUp: true }, { level: 75, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'さいきょうと よばれる まぼろしの\nタケモン。 としおの あいぼうで\nその ちからは はかりしれない。',
  },
  {
    id: 'kaenryou', no: 26, name: 'かえんりょう', type: 'fire',
    base: { hp: 85, atk: 84, def: 80, spd: 86 }, catchRate: 45, baseExp: 260,
    learnset: [
      { level: 1, move: 'ember' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'fire-fang' },
      { level: 28, move: 'kaen-burst' }, { level: 34, move: 'flamethrower' },
      { level: 52, move: 'burning-bamboo', onlyLevelUp: true }, { level: 78, move: 'blast-flame', onlyLevelUp: true },
    ],
    description: 'かざんじまの いわやに すむ\nうみの ぬし。 からだの ほのおは\nうみの なかでも きえない。',
  },
  {
    id: 'rikupanman', no: 27, name: 'りくぱんまん', type: 'grass',
    base: { hp: 86, atk: 88, def: 86, spd: 56 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' },
      { level: 14, move: 'bamboo-spear' }, { level: 19, move: 'takenoko-attack' }, { level: 24, move: 'bamboo-sweep' },
      { level: 30, move: 'takenoko-punch' }, { level: 32, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip', onlyLevelUp: true }, { level: 72, move: 'grove-wrath', onlyLevelUp: true },
    ],
    description: 'りくとーこんぐが さいごに しんかした すがた。\nみどりの マフラーを なびかせ\nだいちの ちからで みんなを まもる。',
  },
  {
    id: 'ritsupanman', no: 28, name: 'りつぱんまん', type: 'water',
    base: { hp: 76, atk: 86, def: 70, spd: 94 }, catchRate: 45, baseExp: 220,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'water-gun' }, { level: 1, move: 'quick-attack' },
      { level: 14, move: 'bubble' }, { level: 18, move: 'water-blade' }, { level: 24, move: 'bamboo-sweep' },
      { level: 30, move: 'splash-punch' }, { level: 32, move: 'downpour' },
      { level: 49, move: 'whirl-water', onlyLevelUp: true }, { level: 75, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'りつきーこんぐが さいごに しんかした すがた。\nみずいろの マフラーを なびかせ\nなみの うえを はしって たすけに いく。',
  },
  {
    id: 'queenhito', no: 29, name: 'クイーンひと', type: 'normal',
    base: { hp: 76, atk: 80, def: 74, spd: 90 }, catchRate: 15, baseExp: 240,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 20, move: 'takenoko-attack' },
      { level: 34, move: 'queen-strike' },
      { level: 52, move: 'mega-tackle', onlyLevelUp: true }, { level: 78, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'いかずちじょうの じょおう。\nとしおの もう ひとりの あいぼうで\nおうかんを かかげて たたかう。',
  },
  {
    id: 'goroishi', no: 30, name: 'ごろいし', type: 'rock',
    base: { hp: 50, atk: 64, def: 72, spd: 30 }, catchRate: 120, baseExp: 86,
    evolvesTo: { species: 'goroiwa', level: 40 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 30, move: 'rock-drop' },
      { level: 38, move: 'takenoko-attack' }, { level: 44, move: 'landslide' },
      { level: 46, move: 'rock-smash-b', onlyLevelUp: true }, { level: 72, move: 'mountain-fall', onlyLevelUp: true },
    ],
    description: 'やまみちに ころがる いしの タケモン。\nふまれても へいきな かおを して いる。',
  },
  {
    id: 'goroiwa', no: 31, name: 'ごろいわ', type: 'rock',
    base: { hp: 80, atk: 94, def: 100, spd: 40 }, catchRate: 45, baseExp: 170,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 1, move: 'rock-drop' },
      { level: 38, move: 'takenoko-attack' }, { level: 44, move: 'landslide' }, { level: 52, move: 'boulder-crash' },
      { level: 49, move: 'rock-smash-b', onlyLevelUp: true }, { level: 75, move: 'mountain-fall', onlyLevelUp: true },
    ],
    description: 'からだじゅう いわで できて いる。\nころがりだすと だれにも とめられない。',
  },
  {
    id: 'iwatake', no: 32, name: 'いわたけ', type: 'rock',
    base: { hp: 66, atk: 74, def: 82, spd: 52 }, catchRate: 90, baseExp: 140,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'leaf-cutter' }, { level: 30, move: 'rock-drop' },
      { level: 36, move: 'bamboo-spear' }, { level: 42, move: 'landslide' },
      { level: 52, move: 'rock-smash-b', onlyLevelUp: true }, { level: 78, move: 'mountain-fall', onlyLevelUp: true },
    ],
    description: 'いわの すきまから はえる たけのこ。\nあたまの いわで なんでも わる。',
  },
  {
    id: 'yukitake', no: 33, name: 'ゆきたけ', type: 'ice',
    base: { hp: 50, atk: 58, def: 50, spd: 64 }, catchRate: 120, baseExp: 86,
    evolvesTo: { species: 'tsuraratake', level: 44 },
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'growl' }, { level: 30, move: 'ice-pebble' },
      { level: 38, move: 'takenoko-attack' }, { level: 46, move: 'icicle-spear' },
      { level: 46, move: 'frost-punch', onlyLevelUp: true }, { level: 72, move: 'blizzard-crash', onlyLevelUp: true },
    ],
    description: 'ゆきやまに はえる しろい たけのこ。\nさわると ひんやり つめたい。',
  },
  {
    id: 'tsuraratake', no: 34, name: 'つららたけ', type: 'ice',
    base: { hp: 72, atk: 92, def: 66, spd: 86 }, catchRate: 45, baseExp: 172,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'ice-pebble' }, { level: 38, move: 'takenoko-attack' },
      { level: 46, move: 'icicle-spear' }, { level: 54, move: 'snow-avalanche' },
      { level: 49, move: 'frost-punch', onlyLevelUp: true }, { level: 75, move: 'blizzard-crash', onlyLevelUp: true },
    ],
    description: 'からだから つららが はえて いる。\nふぶきの よるに すがたを あらわす。',
  },
  {
    id: 'koorimon', no: 35, name: 'こおりもん', type: 'ice',
    base: { hp: 72, atk: 70, def: 74, spd: 66 }, catchRate: 90, baseExp: 150,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'harden' }, { level: 30, move: 'ice-pebble' },
      { level: 40, move: 'icicle-spear' }, { level: 50, move: 'snow-avalanche' },
      { level: 52, move: 'frost-punch', onlyLevelUp: true }, { level: 78, move: 'blizzard-crash', onlyLevelUp: true },
    ],
    description: 'こおった みずうみに すむ まるい タケモン。\nつめたい いきで みずを こおらせる。',
  },
  {
    id: 'kurotake', no: 36, name: 'くろたけ', type: 'normal',
    base: { hp: 66, atk: 78, def: 62, spd: 78 }, catchRate: 60, baseExp: 150,
    learnset: [
      { level: 1, move: 'tackle' }, { level: 1, move: 'quick-attack' }, { level: 30, move: 'takenoko-attack' },
      { level: 44, move: 'bamboo-sweep' },
      { level: 46, move: 'mega-tackle', onlyLevelUp: true }, { level: 72, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'くろく そまった たけのこの タケモン。\nくろたけだんが そだてて いる。',
  },
  {
    id: 'takequeen', no: 37, name: 'たけクイーン', type: 'ice',
    base: { hp: 88, atk: 92, def: 84, spd: 92 }, catchRate: 20, baseExp: 280,
    learnset: [
      { level: 1, move: 'ice-pebble' }, { level: 1, move: 'quick-attack' }, { level: 30, move: 'icicle-spear' },
      { level: 45, move: 'snow-avalanche' }, { level: 52, move: 'diamond-dust' },
      { level: 49, move: 'frost-punch', onlyLevelUp: true }, { level: 75, move: 'blizzard-crash', onlyLevelUp: true },
    ],
    description: 'こおりの ほこらに ねむる ゆきの じょおう。\nゆきだるまの うたで めをさまし\nはばたくと まちに ゆきが ふる。',
  },
  {
    id: 'takejack', no: 38, name: 'たけジャック', type: 'rock',
    base: { hp: 84, atk: 96, def: 96, spd: 70 }, catchRate: 25, baseExp: 270,
    learnset: [
      { level: 1, move: 'rock-drop' }, { level: 1, move: 'harden' }, { level: 30, move: 'landslide' },
      { level: 40, move: 'boulder-crash' }, { level: 44, move: 'jack-stone' },
      { level: 52, move: 'rock-smash-b', onlyLevelUp: true }, { level: 78, move: 'mountain-fall', onlyLevelUp: true },
    ],
    description: 'タケマウンテンを まもる たけの きし。\nキングと クイーンに つかえ\nいわの つるぎで ちくりんを まもる。',
  },
  {
    id: 'emperordragon', no: 39, name: 'エンペラードラゴン', type: 'normal',
    base: { hp: 105, atk: 110, def: 95, spd: 100 }, catchRate: 3, baseExp: 320,
    // ほのお・でんき・くさ・みずの つよい わざを つかう（エンペラーりょうの エース）
    learnset: [
      { level: 1, move: 'flamethrower' }, { level: 1, move: 'discharge' }, { level: 1, move: 'bamboo-storm' },
      { level: 1, move: 'downpour' }, { level: 60, move: 'kaen-burst' }, { level: 70, move: 'emperor-thunder' },
      { level: 46, move: 'mega-tackle', onlyLevelUp: true }, { level: 72, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'エンペラーりょうの あいぼう。 さいきょうの タケモン。\nほのお・でんき・くさ・みずの\nちからを ぜんぶ あやつる りゅうの こうてい。',
  },
  {
    id: 'kaenjishi', no: 40, name: 'かえんじし', type: 'fire',
    base: { hp: 82, atk: 92, def: 74, spd: 88 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'ember' }, { level: 1, move: 'fire-fang' }, { level: 50, move: 'flamethrower' },
      { level: 70, move: 'kaen-burst' },
      { level: 49, move: 'burning-bamboo', onlyLevelUp: true }, { level: 75, move: 'blast-flame', onlyLevelUp: true },
    ],
    description: 'ほのおの たてがみを もつ しし。\nチャンピオンロードで つよい トレーナーを まつ。',
  },
  {
    id: 'uzumaru', no: 41, name: 'うずまる', type: 'water',
    base: { hp: 90, atk: 80, def: 88, spd: 78 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'water-gun' }, { level: 1, move: 'bubble' }, { level: 50, move: 'water-blade' },
      { level: 70, move: 'downpour' },
      { level: 52, move: 'whirl-water', onlyLevelUp: true }, { level: 78, move: 'great-wave', onlyLevelUp: true },
    ],
    description: 'からだの なかで みずが うずを まく。\nまわると おおきな うずしおが できる。',
  },
  {
    id: 'ootake', no: 42, name: 'おおたけ', type: 'grass',
    base: { hp: 92, atk: 88, def: 92, spd: 66 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'leaf-cutter' }, { level: 1, move: 'harden' }, { level: 50, move: 'bamboo-spear' },
      { level: 70, move: 'bamboo-storm' },
      { level: 46, move: 'bamboo-whip', onlyLevelUp: true }, { level: 72, move: 'grove-wrath', onlyLevelUp: true },
    ],
    description: 'てんまで とどきそうな おおきな たけ。\nえだを ひろげて ちいさな タケモンを まもる。',
  },
  {
    id: 'raimei', no: 43, name: 'らいめい', type: 'electric',
    base: { hp: 74, atk: 90, def: 70, spd: 100 }, catchRate: 40, baseExp: 210,
    learnset: [
      { level: 1, move: 'thunder-shock' }, { level: 1, move: 'quick-attack' }, { level: 60, move: 'discharge' },
      { level: 49, move: 'bolt-kick', onlyLevelUp: true }, { level: 75, move: 'thunder-drop', onlyLevelUp: true },
    ],
    description: 'かみなりぐもの タケモン。\nごろごろ なると ちかくに いる あいずだ。',
  },
  {
    id: 'baketake', no: 44, name: 'ゴーストたけ', type: 'normal',
    base: { hp: 86, atk: 90, def: 84, spd: 90 }, catchRate: 25, baseExp: 260,
    learnset: [
      { level: 1, move: 'quick-attack' }, { level: 1, move: 'takenoko-attack' }, { level: 40, move: 'bamboo-sweep' },
      { level: 60, move: 'leaf-cutter' }, { level: 70, move: 'water-blade' },
      { level: 52, move: 'mega-tackle', onlyLevelUp: true }, { level: 78, move: 'take-ougi', onlyLevelUp: true },
    ],
    description: 'ひとに ばけるのが だいすきな ゴースト タケモン。\nリーグタワーの てんいんさんに ばけて\nなにも かわない おきゃくを からかう。',
  },
  {
    id: 'maxdragon', no: 45, name: 'Maxドラゴン', type: 'grass',
    base: { hp: 102, atk: 106, def: 96, spd: 98 }, catchRate: 3, baseExp: 315,
    // チャンピオン Maxたけの エース。たけの ちからを きわめた りゅう
    learnset: [
      { level: 1, move: 'bamboo-storm' }, { level: 1, move: 'snow-avalanche' }, { level: 1, move: 'flamethrower' },
      { level: 1, move: 'discharge' }, { level: 80, move: 'max-bamboo' },
      { level: 46, move: 'bamboo-whip', onlyLevelUp: true }, { level: 72, move: 'grove-wrath', onlyLevelUp: true },
    ],
    description: 'チャンピオン Maxたけの あいぼう。\nせかいいち たかい たけの うえに すみ\nりゅうの こうていと ならぶ ちからを もつ。',
  },
];

export const SPECIES: Record<string, SpeciesDef> = Object.fromEntries(list.map((s) => [s.id, s]));
export const SPECIES_LIST = list;
export const STARTERS = ['rikumon', 'ritsumon'] as const;
