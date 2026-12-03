import { SPECIES } from '../data/takemon';
import { gameState } from '../state/gameState';
import { say } from '../ui/dialog';

/** イベントの中でマップ画面に頼むこと */
export interface EventContext {
  /** 相棒選びの画面を開き、選ばれたタケモンの ID を返す */
  chooseStarter(): Promise<string>;
}

type NpcScript = (ctx: EventContext, speaker: string) => Promise<void>;

const starterName = () => (gameState.party[0] ? SPECIES[gameState.party[0].species].name : 'タケモン');

/**
 * 話しかけたときに特別なことが起きる住人（ID ごと）。
 * ここにない住人は maps.ts の lines をそのまま話す。
 */
export const NPC_SCRIPTS: Record<string, NpcScript> = {
  async prof(ctx, speaker) {
    if (gameState.has('gotStarter')) {
      await say(
        [
          `${starterName()}とは なかよく やっとるかね？`,
          'きたの 1ばんどうろの くさむらで\nタケモンを つかまえて\nなかまを ふやすのじゃ。',
          'そして たけのこシティの\nジムリーダーに いどんで みなさい！',
        ],
        speaker,
      );
      return;
    }
    await say(
      [
        'おお、きたか！\nわしは タケモンはかせじゃ。',
        'この せかいには\nタケモンと よばれる\nふしぎな いきものが いる。',
        'きょうは きみに\nさいしょの あいぼうを\nあげようと おもってな。',
        'この 2ひきの どちらかを\nえらぶのじゃ！',
      ],
      speaker,
    );
    const id = await ctx.chooseStarter();
    gameState.receiveStarter(id);
    const name = SPECIES[id].name;
    await say([`${name}は きみの\nあいぼうに なった！`]);
    await say(
      [
        `${name}か！ いい めを しておる。`,
        'それと これも もっていきなさい。',
      ],
      speaker,
    );
    await say(['たけボールを 5こ もらった！']);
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
          'おはよう！\nきょうは タケモンはかせの\nけんきゅうじょに いく ひでしょ？',
          'はかせの けんきゅうじょは\nいえを でて みぎの\nむらさきの やねの たてものよ。',
        ],
        speaker,
      );
      return;
    }
    await say([`まあ！ ${starterName()}って いうのね。\nかわいい あいぼうだこと！`, 'きを つけて\nいってらっしゃい！'], speaker);
  },

  async 'gym-leader'(_ctx, speaker) {
    if (!gameState.has('gotStarter')) {
      await say(
        [
          'よく きたな！\nおれが この ジムの\nリーダー ライゾウだ！',
          '……だが きみは まだ\nタケモンを もって いないな。\nあいぼうを つれて また こい！',
        ],
        speaker,
      );
      return;
    }
    await say(
      [
        `ほう、${starterName()}か。\nいい あいぼうを つれて いるな！`,
        '（ジムせんは バトルが\nできるように なってから\nあそべます）',
      ],
      speaker,
    );
  },
};
