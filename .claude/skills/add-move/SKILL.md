---
name: add-move
description: わざを ふやす・かえる。「わざを ふやして」「あたらしい わざ」「いりょくを かえて」の とき つかう。
---

# わざを ふやす

## 1. src/data/moves.ts に たす
```ts
{ id: 'xxx', name: 'わざの なまえ', type: 'fire', power: 85, accuracy: 100, pp: 15, description: 'せつめい。' },
```
- タイプは 7 つ（normal grass water fire electric rock ice）だけ
- `power: 0` は へんか わざ。`effect: { stat: 'atk'|'def'|'spd', stages: ±1〜2, target: 'self'|'enemy' }`
- せんせい わざは `priority: 1`
- いりょくの めやす：だい 1 しょう 40〜70、だい 2 しょう 85（めいちゅう 100・PP15）、だい 3 しょう 100（めいちゅう 90・PP5）、でんせつ せんよう 100〜110（PP5〜10）。でんせつ せんようより つよく しない
- タイプごとに ならんで いるので、おなじ タイプの ところに いれる

## 2. おぼえさせる
- src/data/takemon.ts の `learnset` に `{ level, move: 'xxx' }`（`movesAtLevel` は さいごの 4 つ を つかうので、ならびの じゅんばんに きを つける）
- だい 2・3 しょうの ように「レベルを こえて いたら つぎの レベルアップで おぼえる」わざに するなら moves.ts の `CHAPTER_MOVES` にも いれる（src/state/growth.ts の `missedChapterMoves` が つかう）
- てきも おぼえた わざを つかう（トレーナー・やせいの わざは learnset から きまる）

## 3. テスト
- tests/data.test.ts（わざが ぜんぶ ある・だい 2・3 しょうの わざ）、tests/battle.test.ts、ひつようなら tests/balance.test.ts
- いりょくを あげたら ジム・してんのう・チャンピオンの バランス テストが かわる ことが ある

## 4. しあげ
`.claude/skills/FINISH.md` の とおりに（ブラウザでは バトルで わざの なまえ・せつめい・ダメージを たしかめる）
