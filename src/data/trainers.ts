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
    team: [{ species: 'koromon', level: 8 }, { species: 'hinotake', level: 9 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 8 }, { species: 'hinotake', level: 8 }],
      ritsumon: [{ species: 'hinotake', level: 8 }, { species: 'hinotake', level: 9 }],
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
    team: [{ species: 'koromon', level: 8 }, { species: 'piritake', level: 9 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 8 }, { species: 'piritake', level: 9 }],
      ritsumon: [{ species: 'koromon', level: 8 }, { species: 'piritake', level: 8 }],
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
    name: 'ジムリーダー ライゾウ',
    sprite: 'leader',
    team: [{ species: 'piritake', level: 9 }, { species: 'inazumon', level: 11 }],
    teamVs: {
      rikumon: [{ species: 'koromon', level: 10 }, { species: 'inazumon', level: 11 }],
      ritsumon: [{ species: 'koromon', level: 9 }, { species: 'inazumon', level: 11 }],
    },
    reward: 1400,
    flag: 'beatGymLeader1',
    intro: [],
    defeat: ['ぐぬぬ……！\nやるじゃないか！'],
    after: [],
    sight: 0,
  },
  {
    id: 'gym-leader-2',
    name: 'ジムリーダー ライゾウ',
    sprite: 'leader',
    team: [{ species: 'piritake', level: 12 }, { species: 'inazumon', level: 13 }, { species: 'takeking', level: 14 }],
    teamVs: {
      rikumon: [{ species: 'piritake', level: 12 }, { species: 'inazumon', level: 13 }, { species: 'takeking', level: 13 }],
      ritsumon: [{ species: 'homuran', level: 12 }, { species: 'piritake', level: 12 }, { species: 'takeking', level: 13 }],
    },
    reward: 3000,
    flag: 'beatGymLeader2',
    intro: [],
    defeat: ['……みごとだ！\nおれの ほんきを うちやぶるとは！'],
    after: [],
    sight: 0,
  },
];

/** 主人公の あいぼうに あわせた チーム */
export function trainerTeam(tr: TrainerDef, starter?: string): TeamSlot[] {
  return (starter === 'rikumon' || starter === 'ritsumon' ? tr.teamVs?.[starter] : undefined) ?? tr.team;
}

export const TRAINERS: Record<string, TrainerDef> = Object.fromEntries(list.map((t) => [t.id, t]));
