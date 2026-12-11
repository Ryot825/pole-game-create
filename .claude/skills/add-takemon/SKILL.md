---
name: add-takemon
description: タケモン（あたらしい しゅるい・しんか）を ふやす。「タケモンを つくって」「しんかを ふやして」「あたらしい ポモン」などの とき つかう。
---

# タケモンを つくる

## 1. きめる こと
- id（ローマじ・こもじ）、なまえ（ひらがな／カタカナ）、タイプ（normal grass water fire electric rock ice の 7 つ だけ。ふやさない）
- ずかんの ぶんるい `category`：common（いっぱん）／sub（じゅんでんせつ）／legend（でんせつ）／rare（レア）
- のうりょく `base {hp, atk, def, spd}` の めやす
  - しんか まえ：ごうけい 200〜260、しんか あと：300〜380、じゅんでんせつ：380〜420、でんせつ・レア：400〜460
  - しんか あとは まえの 1.1〜1.3 ばい、タイプは おなじ
- `catchRate`（いっぱん 45〜190、じゅんでんせつ 10〜30、でんせつ・レア 3〜5）、`baseExp`（しんか まえ 60〜90、しんか あと 140〜200、でんせつ 250〜320）

## 2. src/data/takemon.ts に たす
```ts
{
  id: 'xxx', no: N, category: 'common', name: 'なまえ', type: 'grass',
  base: { hp: 0, atk: 0, def: 0, spd: 0 }, catchRate: 45, baseExp: 64,
  learnset: [{ level: 1, move: 'tackle' }, ...],
  evolvesTo: { species: 'yyy', level: 30 }, // しんか する とき だけ
  description: 'ずかんの せつめい 2 ぎょう\n（ひらがな・わかちがき）',
},
```
- **learnset**：`movesAtLevel` は おぼえた じゅんの さいごの 4 つ を つかう。じぶんの タイプの だい 2 しょう わざを `46+(no*3)%9`、だい 3 しょう わざを `72+(no*3)%9` で いれる（src/data/moves.ts の CHAPTER_MOVES。タイプごとの くみあわせは moves.ts を みる）。tests/data.test.ts に その テストが ある
- てきの とき 4 タイプの わざを つかわせたい タケモン（エンペラードラゴン など）は、だい 2・3 しょう わざを learnset の **さいしょ** に おく
- **しんか**：しんか まえに `evolvesTo` を かく。しんか あとの すがたは learnset を しんか まえと おなじ に する（しんかで わざは かわらない）。`pendingEvolution`（src/state/growth.ts）は `level >= evo.level` なので、もう レベルを こえて いる こは つぎの レベルアップで しんか する

## 3. ずかんの ばんごう
- ばんごうは いっぱん → じゅんでんせつ → でんせつ → レア の じゅんで **1 から すきまなく**。しんかは **となりあう ばんごう**（tests/dex.test.ts が たしかめる）
- ふやしたら `no:` を ぜんぶ ふりなおす（python で `id: 'x', no: N,` を おきかえると はやい）。セーブは id で のこるので ばんごうを かえても だいじょうぶ
- tests/data.test.ts の「全部で N 体」、tests/dex.test.ts の ぶんるいごとの かず・ならびを なおす

## 4. え（src/gfx/pixelArt.ts）
- `SPRITES['takemon-<id>'] = { palette: {...}, rows: [...] }` を たす。**32×32**、`.` は とうめい、`K` は りんかく（くろっぽい いろ）
- しんか あとは しんか まえの えを もとに：おおきく・かざり（つの・かんむり・ほのお など）を たす・いろを こく
- `validatePixelArt` が ぎょうの ながさ と パレットの もじを チェックする。tests/data.test.ts の「すべてに絵がある」も なおす

## 5. でる ばしょ
- やせい：src/world/encounters.ts の `ENCOUNTERS[mapId]` に `{ species, weight, minLevel, maxLevel }`
- シンボル（みえて いる タケモン）：マップの npcs に `{ id, x, y, facing, sprite: 'takemon-<id>', name, lines, symbol: { species, level, flag } }`。flag は src/state/gameState.ts の StoryFlag に ついか
- トレーナーの チーム：src/data/trainers.ts の team／teamVs
- ずかんの「すんでいる ところ」は ENCOUNTERS と シンボルから じどうで でる（src/state/dex.ts の habitat）

## 6. バランス
- つよい タケモンを トレーナーや やせいに いれたら tests/balance.test.ts を はしらせる。しらべる ときは tests/zz_*.test.ts を つくって けっかを throw で だし、おわったら けす

## 7. しあげ
`.claude/skills/FINISH.md` の とおりに（ブラウザでは ずかん・バトルで えと なまえを たしかめる）
