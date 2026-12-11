---
name: add-item
description: アイテムを ふやす・ねだんや こうかを かえる・おみせに ならべる。「アイテムを ふやして」「ショップで うって」の とき つかう。
---

# アイテムを ふやす

## 1. src/data/items.ts に たす
```ts
{ id: 'xxx', name: 'なまえ', price: 1000, heal: 50, description: 'せつめい。' },
```
いまの こうか（ItemDef の フィールド）：
- `heal`（HP かいふく・999 で ぜんぶ）、`ballRate`（ボール・1 が たけボール）、`spraySteps`（タケよけ）、`revive`（ひんしを なおす わりあい）、`ppRestore`、`teleport`（ワープのはね）
- `shopFlag`：この StoryFlag が たつまで おみせに ならばない
- ねだんは v3.1.10 で ぜんぶ 2 ばいに した。いまの ねだんと くらべて きめる

## 2. あたらしい しゅるいの こうかの とき
- ItemDef に フィールドを たし、つかう ところを かく：
  - バッグ（フィールド）：src/scenes/MenuScene.ts（spraySteps・teleport・revive・ppRestore の ところを まねる）
  - バトル中：src/scenes/BattleScene.ts（かいふく・ボール の ところ）
  - じょうたいを かえる しょりは src/state/gameState.ts に メソッドで（useHealItem・useReviveItem・usePpItem を まねる）
- つかえない ときの メッセージも わすれずに

## 3. てに いれる ほうほう
- おみせ：src/world/events.ts の `SHOP_STOCK`（shop1〜、tower）に id を ならべる
- もらう：NPC_SCRIPTS で `gameState.addItem('xxx', n)` と セリフ（1 かい だけなら StoryFlag で きろく）

## 4. テスト
- tests/events.test.ts（おみせ・もらう）、tests/save.test.ts（バッグの セーブ）。かいふく など こうかの テストも かく

## 5. しあげ
`.claude/skills/FINISH.md` の とおりに（ブラウザでは おみせで かう・バッグで つかう を たしかめる）
