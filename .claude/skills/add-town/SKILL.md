---
name: add-town
description: まち（と かいふくセンター・ショップ・いえ・どうろ）を ふやす。「まちを つくって」「〇〇タウンを ついか」「みんかを おいて」の とき つかう。
---

# まちを つくる

## 1. MapId と マップ
- src/world/maps.ts の `MapId` に id を たす（town9 の ような なまえ。どうろは routeN、いえは 〇〇house）
- `const townX: GameMap = { id, name: 'まちの なまえ', rows: [...], warps: [...], npcs: [...], signs: [...] }` を かき、ファイルの さいごの `MAPS` に いれる
- **rows** は ぜんぶ おなじ ながさ。タイルの もじは src/world/tiles.ts（よく つかう もの）：
  - `.` しばふ　`,` くさむら（やせいが でる）　`=` みち　`*` はな　`T` たけ（かべ）　`~` みず　`F` さく　`S` かんばん　`s` すな
  - いえ：やね `r p o b g h`（あか・むらさき・オレンジ・あお・みどり・ちゃ）、かべ `W`、まど `O`、ドア `D`
  - いえの なか：ゆか `f`・かべ `w`・マット `m`・カウンター `c`・たな `k`・テーブル `t`
  - しろ：`Q K V G L`、なかは `X C I Z E N A`
- まちの まわりは `T`（たけ）で かこみ、でいりぐちは ふちの みち（`=`）に する

## 2. でいりぐち（warps）
- `{ x, y, to, tx, ty, facing }`：ふむと to の (tx,ty) へ。**ドア と マットは かならず ペア**（ドアから はいって マットから でると ドアの まえに もどる。tests/maps.test.ts が たしかめる）
- すすめない みち：`requires: 'フラグ'` と `blockedLines: ['セリフ']`
- となりの マップの warp も わすれずに つなぐ

## 3. かいふくセンター・ショップ
- `centerN: makeCenter('centerN', 'townX', ドアx, ドアy)`、`shopN: makeShop('shopN', 'townX', ドアx, ドアy)` を MAPS に（ばんごうは いまの さいご＋1）
- src/world/events.ts の NPC_SCRIPTS に `'centerN-nurse': (_ctx, s) => nurse('centerN', s)`、`'shopN-clerk': async (_ctx, s) => void (await shop(SHOP_STOCK.shopN, s))`、`SHOP_STOCK.shopN = [...]`（'teleport' も いれる）
- ワープのはね：src/world/teleport.ts の `TELEPORT_SPOTS` に `{ town, name, to: { mapId: 'centerN', x: 5, y: 4, facing: 'up' } }`。WorldScene が はいった ときに visit する

## 4. ひと・かんばん・しらべる
- npcs：`{ id: 'townX-なまえ', x, y, facing, sprite, name, lines }`。sprite は src/gfx/pixelArt.ts の PEOPLE（boy girl oldman など）。じょうけんで セリフを かえる ときは NPC_SCRIPTS[id] に async かんすう
- `showIf`／`hideIf` で フラグに よって でる・きえる
- signs：`{ x, y, lines }`（`S` タイルの うえ だけ）
- inspects：`{ x, y, script }`（オルゴール など しらべる もの）
- ヒントは **だしすぎない**（ユーザーの このみ：ぼんやり した ヒント）

## 5. おんがく・イベント
- src/scenes/WorldScene.ts の `MAP_MUSIC` に id（'town' など。src/audio/songs.ts の きょく）
- はいった ときの イベントは events.ts の `ENTER_SCRIPTS[mapId]`
- あたらしい フラグは src/state/gameState.ts の StoryFlag に コメント つきで

## 6. やせい
- くさむら `,` が ある なら src/world/encounters.ts の ENCOUNTERS に テーブル

## 7. テスト
- tests/maps.test.ts が じどうで：はば・もじ・warp の さき・ドアと マット・ひとが あるける ばしょ・**スタートから たどりつける**・ぜんいんに はなしかけられる を たしかめる
- イベントは tests/events.test.ts に

## 8. しあげ
`.claude/skills/FINISH.md` の とおりに（ブラウザで まちを あるいて スクショ・いえに はいる・ひとと はなす）
