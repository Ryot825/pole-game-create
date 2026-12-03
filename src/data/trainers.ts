import type { StoryFlag } from '../state/gameState';

export interface TeamSlot {
  species: string;
  level: number;
}

export interface TrainerDef {
  id: string;
  /** 「ミニスカート アヤ」のように 肩書き＋名前 */
  name: string;
  /** 見た目（pixelArt.ts の PEOPLE のキー） */
  sprite: string;
  team: TeamSlot[];
  /** えらんだ あいぼうごとの チーム（ないときは team）。弱点だらけに ならないように かえる */
  teamVs?: Partial<Record<'rikumon' | 'ritsumon', TeamSlot[]>>;
  /** 勝ったときにもらえるお金 */
  reward: number;
  /** 勝つと立つフラグ（同じトレーナーとは 1 回だけ戦う） */
  flag: StoryFlag;
  /** 目が合ったときのセリフ */
  intro: string[];
  /** 負けたときのセリフ（バトル画面で話す） */
  defeat: string[];
  /** 倒したあとに話しかけたときのセリフ */
  after: string[];
  /** 何マス先まで見えるか（0 なら話しかけたときだけ戦う） */
  sight: number;
}

const list: TrainerDef[] = [
  {
    id: 'route1-trainer1',
    name: 'たんけんしょうねん ユウタ',
    sprite: 'boy',
    team: [{ species: 'koromon', level: 4 }, { species: 'koromon', level: 5 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 4 }, { species: 'shizukumo', level: 5 }],
      ritsumon: [{ species: 'koromon', level: 4 }, { species: 'hinotake', level: 5 }],
    },
    reward: 160,
    flag: 'beatRouteTrainer1',
    intro: ['めと めが あったら\nタケモンしょうぶ だよね！'],
    defeat: ['うわー！ まけちゃった！'],
    after: ['きみ つよいね！\nジムリーダーにも かてるかも！'],
    sight: 5,
  },
  {
    id: 'route1-trainer2',
    name: 'ミニスカート アヤ',
    sprite: 'girl',
    team: [{ species: 'koromon', level: 5 }, { species: 'shizukumo', level: 5 }],
    teamVs: {
      rikumon: [{ species: 'shizukumo', level: 5 }, { species: 'happane', level: 5 }],
      ritsumon: [{ species: 'shizukumo', level: 5 }, { species: 'hinotake', level: 5 }],
    },
    reward: 240,
    flag: 'beatRouteTrainer2',
    intro: ['ちょっと まって！\nわたしの タケモンと しょうぶよ！'],
    defeat: ['もう！ くやしい〜！'],
    after: ['タイプの あいしょうを\nかんがえて たたかうと いいわよ。'],
    sight: 4,
  },
  {
    id: 'gym-trainer1',
    name: 'ジムトレーナー ゴウ',
    sprite: 'gymtrainer',
    team: [{ species: 'koromon', level: 9 }, { species: 'hinotake', level: 10 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 9 }, { species: 'hinotake', level: 9 }],
      ritsumon: [{ species: 'hinotake', level: 9 }, { species: 'hinotake', level: 10 }],
    },
    reward: 400,
    flag: 'beatGymTrainer1',
    intro: ['リーダーに いどむなら\nまず おれを たおしてからだ！'],
    defeat: ['あつい しょうぶ だったぜ……！'],
    after: ['リーダーは でんきの\nタケモンを つかうぞ。', 'みずタイプは でんきに よわい。\nでんきや くさタイプの なかまを\nつれて くると いいぜ！'],
    sight: 3,
  },
  {
    id: 'gym-trainer2',
    name: 'ジムトレーナー マイ',
    sprite: 'gymtrainer',
    team: [{ species: 'koromon', level: 9 }, { species: 'piritake', level: 10 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 9 }, { species: 'piritake', level: 10 }],
      ritsumon: [{ species: 'koromon', level: 9 }, { species: 'piritake', level: 9 }],
    },
    reward: 440,
    flag: 'beatGymTrainer2',
    intro: ['ここから さきへは\nいかせないわ！'],
    defeat: ['しびれる しょうぶ だったわ……'],
    after: ['リーダーは ほんきに なると\nもっと つよい タケモンを だすらしいわ。'],
    sight: 3,
  },
  {
    id: 'gym-leader-1',
    name: 'ジムリーダー あらぞう',
    sprite: 'leader',
    team: [{ species: 'piritake', level: 12 }, { species: 'inazumon', level: 13 }],
    teamVs: {
      rikumon: [{ species: 'piritake', level: 12 }, { species: 'inazumon', level: 13 }],
      ritsumon: [{ species: 'koromon', level: 11 }, { species: 'inazumon', level: 13 }],
    },
    reward: 1600,
    flag: 'beatGymLeader1',
    intro: [],
    defeat: ['ぐぬぬ……！\nやるじゃないか！'],
    after: [],
    sight: 0,
  },
  {
    id: 'route2-trainer1',
    name: 'たんけんしょうねん リク',
    sprite: 'boy',
    team: [{ species: 'koromon', level: 14 }, { species: 'kawatake', level: 15 }],
    teamVs: {
      rikumon: [{ species: 'kawatake', level: 14 }, { species: 'koromon', level: 15 }],
      ritsumon: [{ species: 'sumikko', level: 14 }, { species: 'koromon', level: 15 }],
    },
    reward: 700,
    flag: 'beatRoute2Trainer1',
    intro: ['ひがしの まちへ いくの？\nその まえに ぼくと しょうぶ！'],
    defeat: ['まけた〜！\nきみの タケモン つよいね！'],
    after: ['すみやきタウンの ジムリーダーは\nあいてに あわせて\nタイプを かえるんだって！'],
    sight: 4,
  },
  {
    id: 'route2-trainer2',
    name: 'ピクニックガール ハナ',
    sprite: 'girl',
    team: [{ species: 'happane', level: 15 }, { species: 'kawatake', level: 16 }],
    teamVs: {
      rikumon: [{ species: 'happane', level: 15 }, { species: 'kawatake', level: 16 }],
      ritsumon: [{ species: 'kawatake', level: 15 }, { species: 'sumikko', level: 16 }],
    },
    reward: 800,
    flag: 'beatRoute2Trainer2',
    intro: ['かわの そばって きもちいいわね！\nしょうぶ しましょ！'],
    defeat: ['あら、まけちゃった！'],
    after: ['かわの ちかくの くさむらには\nかわたけが いるわよ。', 'ひのたけや すみっこは\nくさタイプに つよいの。\nなかまに すると たのもしいわ。'],
    sight: 3,
  },
  {
    id: 'route2-trainer3',
    name: 'やまおとこ ゲン',
    sprite: 'oldman',
    team: [{ species: 'koromon', level: 16 }, { species: 'piritake', level: 16 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 16 }, { species: 'piritake', level: 16 }],
      ritsumon: [{ species: 'koromon', level: 16 }, { species: 'hinotake', level: 16 }],
    },
    reward: 900,
    flag: 'beatRoute2Trainer3',
    intro: ['わしは この みちを\nなんねんも あるいて おる。\nうでだめしじゃ！'],
    defeat: ['わかいもんは つよいのう！'],
    after: ['この あたりの 竹やぶの どこかに\nいずみが あるそうじゃ。\nちいさな りゅうが すんで おるとか……。', 'わしは まだ みつけて おらんがな。\nよりみちが すきな ものなら\nみつけられるかも しれんのう。'],
    sight: 3,
  },
  {
    id: 'gym2-trainer1',
    name: 'ジムトレーナー カズ',
    sprite: 'gymtrainer',
    team: [{ species: 'hinotake', level: 17 }, { species: 'sumikko', level: 18 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 16 }, { species: 'sumikko', level: 17 }],
      ritsumon: [{ species: 'happane', level: 16 }, { species: 'piritake', level: 16 }],
    },
    reward: 900,
    flag: 'beatGym2Trainer1',
    intro: ['あつい だろう？\nこの ジムの かまどは いつも まっかだ！'],
    defeat: ['あつい しょうぶ だったぜ！'],
    after: ['あらごんさんは あいての\nにがてな タイプを えらんで くるぞ。', 'にがてを おぎなう なかまを\nつれて いくんだな！'],
    sight: 3,
  },
  {
    id: 'gym2-trainer2',
    name: 'ジムトレーナー ミホ',
    sprite: 'gymtrainer',
    team: [{ species: 'sumikko', level: 18 }, { species: 'homuran', level: 18 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 17 }, { species: 'homuran', level: 17 }],
      ritsumon: [{ species: 'happane', level: 17 }, { species: 'rikumon', level: 18 }],
    },
    reward: 1000,
    flag: 'beatGym2Trainer2',
    intro: ['ここまで きたのね。\nでも わたしの ほのおは きえないわ！'],
    defeat: ['けされちゃった……！'],
    after: ['あらごんさんは この まちいちばんの\nすみやき しょくにんよ。'],
    sight: 3,
  },
  {
    id: 'gym2-leader',
    name: 'ジムリーダー あらごん',
    sprite: 'leader',
    team: [{ species: 'sumikko', level: 19 }, { species: 'hinotake', level: 20 }, { species: 'homuran', level: 22 }],
    teamVs: {
      rikumon: [{ species: 'sumikko', level: 19 }, { species: 'hinotake', level: 19 }, { species: 'homuran', level: 21 }],
      ritsumon: [{ species: 'happane', level: 18 }, { species: 'piritake', level: 18 }, { species: 'rikutokong', level: 20 }],
    },
    reward: 3500,
    flag: 'beatGym2Leader',
    intro: [],
    defeat: ['……みごとだ！\nおまえの ほのおは ほんものだ！'],
    after: [],
    sight: 0,
  },
];

/** 主人公の あいぼうに あわせた チーム */
export function trainerTeam(tr: TrainerDef, starter?: string): TeamSlot[] {
  return (starter === 'rikumon' || starter === 'ritsumon' ? tr.teamVs?.[starter] : undefined) ?? tr.team;
}

export const TRAINERS: Record<string, TrainerDef> = Object.fromEntries(list.map((t) => [t.id, t]));
