# しあげ（どの スキルも さいごに やる こと）

1. `npx tsc --noEmit` と `npx vitest run`（ぜんぶ とおる まで なおす）
2. `npm run build` → `npx vite preview --port 4207 --host 127.0.0.1` で ひらき、Playwright（iPhone 14）で じっさいに うごかして たしかめる
   - `window.__state()`（GameState）、`window.__game.scene.getScene('WorldScene').scene.restart({ mapId, x, y, facing })` で すきな ばしょへ
   - バトル：`WorldScene.startBattle(mon)`、セリフ：`getScene('UIScene').dialogBox.fullText`、A ボタン＝KeyZ、B ボタン＝KeyX
3. plan.md の さいごに 1 ぎょう（`- vX.Y.Z：かわった こと`）
4. src/version.ts の APP_VERSION を あげる
5. にほんごの コミットメッセージで コミット → `claude/` ブランチへ push → gh-pages に 公開
6. ユーザーには にほんごで ほうこく（main への マージは いわれて から）
