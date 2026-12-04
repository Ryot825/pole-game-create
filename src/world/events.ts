import { SPECIES } from '../data/takemon';
import { gameState, PLAYER_NAME } from '../state/gameState';
import { ask, say } from '../ui/dialog';
import { ITEMS } from '../data/items';
import { sfx } from '../audio/sound';
import type { MapId } from './maps';

/** イベントの中でマップ画面に頼むこと */
export interface EventContext {
  /** 相棒選びの画面を開き、選ばれたタケモンの ID を返す */
  chooseStarter(): Promise<string>;
  /** トレーナー（trainers.ts の ID）と戦い、結果を返す */
  battleTrainer(id: string): Promise<'win' | 'lose' | 'run' | 'caught'>;
  /** エンディングへ */
  ending(): Promise<void>;
}

type NpcScript = (ctx: EventContext, speaker: string) => Promise<void>;

const starterName = () => (gameState.party[0] ? SPECIES[gameState.party[0].species].name : 'タケモン');

/**
 * 話しかけたときに特別なことが起きる住人（ID ごと）。
 * ここにない住人は maps.ts の lines をそのまま話す。
 */
async function nurse(mapId: MapId, speaker: string): Promise<void> {
  const i = await ask(['タケモンかいふくセンターへ\nようこそ！', 'ここでは タケモンの\nたいりょくを かいふく します。\nあなたの タケモンを やすませますか？'], ['はい', 'いいえ'], speaker);
  if (i !== 0) {
    await say(['また どうぞ！'], speaker);
    return;
  }
  if (gameState.party.length === 0) {
    await say(['あら？ タケモンを\nもって いないようですね。'], speaker);
    return;
  }
  gameState.healParty();
  sfx('heal');
  gameState.respawn = { mapId, x: 5, y: 4, facing: 'up' };
  await say(['それでは おあずかり します！', '……………', 'おまちどうさま！\nあなたの タケモンは\nみんな げんきに なりましたよ！', 'また どうぞ！'], speaker);
}

/** フレンドリィショップ */
export const SHOP_COUNTS = [1, 5, 10];
async function shop(stock: string[], speaker: string): Promise<void> {
  let first = true;
  for (;;) {
    const greet = first ? 'いらっしゃいませ！\nなにを おもとめですか？' : 'ほかにも なにか いかがですか？';
    first = false;
    const i = await ask(
      [`${greet}\n（おかね ${gameState.money}えん）`],
      [...stock.map((id) => `${ITEMS[id].name}　${ITEMS[id].price}えん`), 'やめる'],
      speaker,
    );
    if (i < 0 || i >= stock.length) break;
    const item = ITEMS[stock[i]];
    const n = await ask(
      [`${item.name}ですね。\n${item.description}`, 'いくつ おもとめですか？'],
      [...SHOP_COUNTS.map((c) => `${c}こ（${item.price * c}えん）`), 'やめる'],
      speaker,
    );
    if (n < 0 || n >= SHOP_COUNTS.length) continue;
    const count = SHOP_COUNTS[n];
    if (!gameState.buy(item.id, count)) {
      await say(['おかねが たりない みたいです……'], speaker);
      continue;
    }
    sfx('money');
    await say([`${item.name}を ${count}こ かった！\n（のこり ${gameState.money}えん）`]);
  }
  await say(['まいど ありがとう ございました！'], speaker);
}

export const NPC_SCRIPTS: Record<string, NpcScript> = {
  'shop1-clerk': (_ctx, speaker) => shop(['takeball', 'potion'], speaker),
  'shop2-clerk': (_ctx, speaker) => shop(['takeball', 'potion', 'super-potion'], speaker),
  'shop3-clerk': (_ctx, speaker) => shop(['takeball', 'good-ball', 'potion', 'super-potion'], speaker),
  'center3-nurse': (_ctx, speaker) => nurse('center3', speaker),
  'shop4-clerk': (_ctx, speaker) => shop(['takeball', 'good-ball', 'potion', 'super-potion'], speaker),
  'center4-nurse': (_ctx, speaker) => nurse('center4', speaker),
  'center1-nurse': (_ctx, speaker) => nurse('center1', speaker),
  'center2-nurse': (_ctx, speaker) => nurse('center2', speaker),

  async prof(ctx, speaker) {
    if (gameState.has('gotStarter')) {
      await say(
        [
          `${PLAYER_NAME}、${starterName()}とは\nなかよく やっとるかね？`,
          'きたの 1ばんどうろの くさむらで\nタケモンを つかまえて\nなかまを ふやすのじゃ。',
          'そして たけのこシティの\nジムリーダーに いどんで みなさい！',
        ],
        speaker,
      );
      return;
    }
    await say(
      [
        `おお、${PLAYER_NAME}！ よく きたな。\nわしは タケモンはかせじゃ。`,
        'この せかいには\nタケモンと よばれる\nふしぎな いきものが いる。',
        `きょうは ${PLAYER_NAME}に\nさいしょの あいぼうを\nあげようと おもってな。`,
        'この 2ひきの どちらかを\nえらぶのじゃ！',
      ],
      speaker,
    );
    const id = await ctx.chooseStarter();
    gameState.receiveStarter(id);
    const name = SPECIES[id].name;
    await say([`${name}は ${PLAYER_NAME}の\nあいぼうに なった！`]);
    await say(
      [
        `${name}か！ いい めを しておる。`,
        'それと これも もっていきなさい。',
      ],
      speaker,
    );
    await say([`${PLAYER_NAME}は たけボールを\n5こ もらった！`]);
    await say(
      [
        'たけボールを やせいの タケモンに\nなげると つかまえられるぞ。',
        'きたの 1ばんどうろの くさむらで\nタケモンを つかまえ そだてるのじゃ。',
        'そして たけのこシティの\nジムリーダーに いどんで みなさい！',
      ],
      speaker,
    );
  },

  async mom(_ctx, speaker) {
    if (!gameState.has('gotStarter')) {
      await say(
        [
          `おはよう、${PLAYER_NAME}！\nきょうは タケモンはかせの\nけんきゅうじょに いく ひでしょ？`,
          'はかせの けんきゅうじょは\nいえを でて みぎの\nむらさきの やねの たてものよ。',
        ],
        speaker,
      );
      return;
    }
    await say([`まあ！ ${starterName()}って いうのね。\nかわいい あいぼうだこと！`, `きを つけて いってらっしゃい、\n${PLAYER_NAME}！`], speaker);
  },

  async 'gym-leader'(ctx, speaker) {
    if (!gameState.has('gotStarter')) {
      await say(
        [
          'よく きたな！\nおれが この ジムの\nリーダー あらぞうだ！',
          '……だが きみは まだ\nタケモンを もって いないな。\nあいぼうを つれて また こい！',
        ],
        speaker,
      );
      return;
    }
    if (!gameState.has('beatGymLeader1')) {
      await say(
        [
          `よく きたな、${PLAYER_NAME}！\nおれが この ジムの\nリーダー あらぞうだ！`,
          'いなずまの ような おれの\nタケモンに ついて これるか？',
          'いくぞ！',
        ],
        speaker,
      );
      if ((await ctx.battleTrainer('gym-leader-1')) !== 'win') return;
      gameState.badges.push('たけのこバッジ');
      await say(['きみの ような トレーナーに\nであえて うれしいぞ！', 'これは おれに かった あかし……\nたけのこバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nたけのこバッジを もらった！`]);
      await say(
        [
          'ひがしの みちを すすむと\nすみやきタウンが ある。',
          'そこの ジムリーダー あらごんは\nおれより ずっと つよいぞ。\nいって ためして みろ！',
        ],
        speaker,
      );
      await say(['（たけのこシティの ひがしの\nみちを とおれるように なった！）', '（1ばんどうろの くさむらに\nつよい タケモンが\nあらわれるように なった！）']);
      return;
    }
    await say(['ひがしの すみやきタウンへ いけ！\nあらごんは つよいぞ！'], speaker);
  },

  async 'gym2-leader'(ctx, speaker) {
    if (!gameState.has('beatGym2Leader')) {
      const ready = await ask(
        [
          `おまえが ${PLAYER_NAME}か。\nあらぞうから はなしは きいて いる。`,
          'おれは すみやきジムの リーダー\nあらごん！',
          'おれは ちょうせんしゃの あいぼうが\nにがてな タイプで たたかう！\nにがてを のりこえて みせろ！',
          'じゅんびは いいか？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nじゅんびを ととのえて こい！'], speaker);
        return;
      }
      await say(['いくぞ！ もえあがれ！'], speaker);
      if ((await ctx.battleTrainer('gym2-leader')) !== 'win') return;
      gameState.badges.push('すみびバッジ');
      await say(['ふっ……まけたよ。\nおまえと タケモンの きずな、\nほんものだ！', 'これが おれに かった あかし……\nすみびバッジだ！'], speaker);
      await say([`${PLAYER_NAME}は\nすみびバッジを もらった！`]);
      await say(
        [
          'まちの ひがしから 3ばんどうろへ\nでられるように して おいた。',
          'くさむらと どうくつを ぬけると\nうみべの しおさいタウンだ。',
          'そこの ジムリーダー あらなみは\nおれより さらに つよいぞ！',
        ],
        speaker,
      );
      await say(['（すみやきタウンの ひがしの\nみちを とおれるように なった！）']);
      return;
    }
    await say(['ひがしの 3ばんどうろを ぬけて\nしおさいタウンへ いけ！', 'あらなみは つよいぞ！\nかまどの ひの ように\nあつく たたかって こい！'], speaker);
  },

  async 'gym3-leader'(ctx, speaker) {
    if (!gameState.has('beatGym3Leader')) {
      const ready = await ask(
        [
          `ざぶーん！ よく きたね、${PLAYER_NAME}！\nあらごんから きいてるよ。`,
          'あたしは しおさいジムの リーダー\nあらなみ！',
          'うみは なんでも のみこむのさ。\nあたしの チームには\nあんたの にがてな タケモンも いるよ！',
          'じゅんびは いいかい？',
        ],
        ['はい', 'いいえ'],
        speaker,
      );
      if (ready !== 0) {
        await say(['かいふくセンターで\nなみが しずまるまで\nやすんで おいで！'], speaker);
        return;
      }
      await say(['いくよ！ あらなみに のまれるな！'], speaker);
      if ((await ctx.battleTrainer('gym3-leader')) !== 'win') return;
      gameState.badges.push('しおさいバッジ');
      await say(['まいった まいった！\nあんたと タケモンの なみ、\nあたしより たかかったよ！', 'これが あたしに かった あかし……\nしおさいバッジさ！'], speaker);
      await say([`${PLAYER_NAME}は\nしおさいバッジを もらった！`]);
      await say(['バッジ 3 つ……\nあんたは もう いちにんまえの\nタケモントレーナーだ！', 'これからも タケモンと いっしょに\nどこまでも すすんで いきな！'], speaker);
      await ctx.ending();
      return;
    }
    await say(['また いつでも おいで！\nうみは いつでも まってるよ！'], speaker);
  },


};
