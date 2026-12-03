import { SPECIES } from '../data/takemon';
import { gameState, PLAYER_NAME } from '../state/gameState';
import { ask, say } from '../ui/dialog';
import type { MapId } from './maps';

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
  gameState.respawn = { mapId, x: 5, y: 4, facing: 'up' };
  await say(['それでは おあずかり します！', '……………', 'おまちどうさま！\nあなたの タケモンは\nみんな げんきに なりましたよ！', 'また どうぞ！'], speaker);
}

export const NPC_SCRIPTS: Record<string, NpcScript> = {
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
