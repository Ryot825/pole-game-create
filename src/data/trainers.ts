import type { StoryFlag } from '../state/gameState';

export interface TrainerDef {
  id: string;
  /** 「ミニスカート アヤ」のように 肩書き＋名前 */
  name: string;
  /** 見た目（pixelArt.ts の PEOPLE のキー） */
  sprite: string;
  team: { species: string; level: number }[];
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
    team: [{ species: 'koromon', level: 4 }, { species: 'happane', level: 5 }],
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
    team: [{ species: 'shizukumo', level: 5 }, { species: 'hinotake', level: 6 }],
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
    team: [{ species: 'hinotake', level: 9 }, { species: 'hinotake', level: 10 }],
    reward: 400,
    flag: 'beatGymTrainer1',
    intro: ['リーダーに いどむなら\nまず おれを たおしてからだ！'],
    defeat: ['あつい しょうぶ だったぜ……！'],
    after: ['リーダーは でんきと ノーマルの\nタケモンを つかうぞ。\nみずタイプは でんきに よわいから きを つけな！'],
    sight: 3,
  },
  {
    id: 'gym-trainer2',
    name: 'ジムトレーナー マイ',
    sprite: 'gymtrainer',
    team: [{ species: 'koromon', level: 10 }, { species: 'piritake', level: 11 }],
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
    team: [{ species: 'inazumon', level: 12 }, { species: 'takeking', level: 14 }],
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
    team: [
      { species: 'homuran', level: 18 },
      { species: 'inazumon', level: 19 },
      { species: 'takeking', level: 21 },
    ],
    reward: 3000,
    flag: 'beatGymLeader2',
    intro: [],
    defeat: ['……みごとだ！\nおれの ほんきを うちやぶるとは！'],
    after: [],
    sight: 0,
  },
];

export const TRAINERS: Record<string, TrainerDef> = Object.fromEntries(list.map((t) => [t.id, t]));
