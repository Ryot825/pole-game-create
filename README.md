# タケモン

トレーナーが街や草むらを冒険し、タケモンを捕まえて育てる 2D RPG（iPhone 向け Web アプリ / PWA）。
開発計画は [plan.md](plan.md) を参照。

## 必要なもの

- Node.js 22 以上

## 使い方

```bash
npm install        # 最初の 1 回だけ
npm run dev        # 開発サーバーを起動（同じ Wi-Fi の iPhone からも開ける）
npm test           # ロジックのテスト
npm run build      # 公開用ファイルを dist/ に作成
npm run preview    # 作成した dist/ を確認
npm run icons      # アプリアイコン（public/icons）を作り直す
```

### iPhone で遊ぶ

1. PC で `npm run dev` を実行し、表示された `Network: http://192.168.x.x:5173/` を iPhone の Safari で開く
2. 公開後（HTTPS）は Safari の共有ボタン →「ホーム画面に追加」で、アプリのように全画面で起動できる
   （オフライン動作は HTTPS で公開したときに有効になる）

### 操作

| 操作 | iPhone | PC（確認用） |
|---|---|---|
| 移動 | 画面左下の十字キー | 矢印キー / WASD |
| A（決定・しらべる） | 赤い A ボタン | Z / Enter / Space |
| B（キャンセル・メニュー） | 青い B ボタン | X / Esc |

## フォルダ構成

```
src/
  main.ts            Phaser の起動設定
  config/layout.ts   画面サイズ・レイアウトの定数
  input/             十字キー・ボタン入力のまとめ役（タッチとキーボード共通）
  ui/VirtualPad.ts   画面下部の仮想パッド
  gfx/               文字で描いた仮のドット絵とテクスチャ生成
  scenes/            タイトル・テストフィールド・UI などの画面
tests/               Vitest のテスト
scripts/             アイコン生成スクリプト
```
