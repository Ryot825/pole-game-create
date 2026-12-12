---
name: add-dungeon
description: ダンジョン（どうくつ・いせき・しろ・めいろ・しかけ）を ふやす。「ダンジョンを つくって」「めいろ」「かくしみち」「いわおし」「こおり」の とき つかう。
---

# ダンジョンを つくる

## 1. マップ
- まちと おなじ ように src/world/maps.ts に GameMap を つくる（`MapId`・`MAPS`・となりと warps を つなぐ）。かいだんで フロアを わける とき は warp で つなぐ
- どうくつの タイル：ゆか `u`、やせいが でる ゆか `v`、かべ `U`、いりぐち `H`、いわおしが はいれない ゆか `|`
- しろ：ゆか `X`、じゅうたん `C`、はしら `I`、かべ `Z`
- おんがくは src/scenes/WorldScene.ts の `MAP_MUSIC`（'cave' など）、やせいは src/world/encounters.ts

## 2. つかえる しかけ（いまの しくみ）
| しかけ | つくりかた | れい |
|---|---|---|
| みえない みち | `Y`（かべに みえて とおれる） | cave（RTドラゴン）、vroad2 |
| いわおし | `boulders: [{x,y}]`（src/world/movement.ts の pushBoulder。はいる たびに もとに もどる） | takemountain |
| こおりの ゆか | `/`（すべる。src/world/movement.ts の slideMove） | route6・iceshrine |
| ながれ | `> < ^`（TileDef.current で ながされる） | sea |
| うずしお | warp に `spin: true` | sea |
| しおの みちひ | TileDef の `alt: { flag, tile }` | sea・wreck |
| フラグで ひらく とびら | `tileSwaps: [{ x, y, flag, tile }]` か warp の `requires` | gym4・leaguetower |
| おとの でる いし など しらべる しかけ | `inspects` と events.ts の NPC_SCRIPTS | queenroom |
| あつい ゆか | `}`（TileDef.hot）と GameMap の `hotReturn`。ふむと いりぐちへ もどされる | kazancave |
| いわを のせる スイッチ | `(` に いわが のると GameMap の `switchFlag` が たつ。とびら `)` は `tileSwaps` で ひらく 。`(` が いくつも ある へやは ぜんぶ おされて はじめて たつ（allSwitchesPressed） | icelakeb1・riecastle1〜2 |
| まけたら やりなおし | ENTER_SCRIPTS で フラグを けす | leaguetower |
- あたらしい しかけ（あつい ゆか・スイッチ など）は src/world/tiles.ts の TileDef に フィールドを たし、src/world/movement.ts と WorldScene の あるく しょりに かく。え は src/gfx/pixelArt.ts の tile-xxx

## 3. めいろ・パズルは かならず BFS で たしかめる
- めいろや いわおしは **python で BFS を かいて** とけるか・ちかみちが ないかを しらべて から rows に する
- テスト（tests/boulder.test.ts・tests/ice.test.ts・tests/maps.test.ts を まねる）：
  - いりぐちから ゴール・ぜんいん・ぜんぶの でぐちへ いける
  - **いき と かえりの りょうほう**（v2.6.1 で かえれない バグが あった）
  - いわを おしまちがえても とじこめられない（はいりなおすと もどる）
  - かくし べやは ふつうの みちから は みえない（かくしみちを とおらないと いけない）

## 4. ボス・シンボル・たからもの
- ボスの トレーナー：src/data/trainers.ts（chapter・teamVs・music）と マップの npcs の `trainer`
- みえて いる タケモン：npcs の `symbol: { species, level, flag }`。たおすか つかまえると flag が たつ。ずかんの「みた」にも なる
- ヒントは だしすぎない（ユーザーの このみ）。みつけにくい ばしょは みえない みち や しかけの さきに

## 5. バランス
- ボス・トレーナーを いれたら tests/balance.test.ts に シミュレーションを たして かちりつを そろえる

## 6. しあげ
`.claude/skills/FINISH.md` の とおりに（ブラウザで さいごまで あるいて とけるか・かえれるかを たしかめる）
