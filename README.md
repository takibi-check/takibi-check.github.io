# 🔥 焚火チェッカー - GitHub Pages版

風速から焚火の使用可否を自動判定するWebアプリです。

## 機能

- **GPS自動位置取得**: ブラウザの位置情報を使用して自動判定
- **手動位置選択**: 都道府県を選択して判定
- **リアルタイム気象データ**: OpenWeatherMap APIから風速・湿度・降水量を取得
- **焚火判定**: 焚火・薪ストーブ・ガス器具の使用可否を自動判定
- **オフライン対応**: インターネット接続なしでも動作（Service Worker対応）
- **PWA対応**: ホーム画面に追加可能
- **SNS共有**: Instagram、Xで判定結果を共有

## セットアップ

### 1. GitHub Pagesリポジトリの作成

```bash
# リポジトリをクローン
git clone https://github.com/takibi-check/takibi-check.github.io.git
cd takibi-check.github.io

# このフォルダの内容をコピー
cp -r /path/to/takibi-checker-github-pages/* .
```

### 2. GitHubにプッシュ

```bash
git add .
git commit -m "Initial commit: Takibi Checker GitHub Pages version"
git push origin main
```

### 3. GitHub Pages設定

1. GitHubリポジトリの Settings → Pages
2. Branch: `main`、Folder: `/ (root)` を選択
3. Save をクリック

数分後、`https://takibi-check.github.io.github.io` でアプリが公開されます。

## ファイル構成

```
takibi-checker-github-pages/
├── index.html              # メインHTML
├── manifest.json           # PWA設定
├── service-worker.js       # オフライン対応
├── README.md              # このファイル
├── styles/
│   └── main.css           # スタイルシート
├── js/
│   └── app.js             # メインアプリケーション
└── assets/
    ├── favicon.png        # ファビコン
    ├── apple-touch-icon.png
    ├── icon-192.png       # PWAアイコン
    ├── icon-512.png
    ├── icon-maskable-192.png
    ├── icon-maskable-512.png
    ├── screenshot-1.png   # スクリーンショット
    └── screenshot-2.png
```

## 技術仕様

### フロントエンドのみ
- サーバーサイド処理なし
- すべてのリソースは相対パスで読み込み
- HTTPS環境前提

### API
- **OpenWeatherMap API**: 気象データ取得（CORS対応）
- 無料プランで使用可能

### PWA対応
- manifest.json: アプリ設定
- service-worker.js: オフライン対応とキャッシング
- ホーム画面追加可能

### レスポンシブデザイン
- モバイルファースト設計
- スマートフォン・タブレット・デスクトップに対応

## 判定基準

### 焚火
- 風速5m/s未満：使用可
- 風速5～8m/s：要注意
- 風速8m/s以上：使用不可

### 薪ストーブ
- 風速6m/s未満：使用可
- 風速6～9m/s：要注意
- 風速9m/s以上：使用不可

### ガス器具
- 風速4m/s未満：使用可
- 風速4～7m/s：要注意
- 風速7m/s以上：使用不可

## 注意事項

- 本アプリの判定は参考情報です
- 実際の使用可否は各地域の火災予防条例に従ってください
- 火災警報が発令されている地域では、風速に関わらず火気の使用が禁止される場合があります

## ライセンス

MIT License

## サポート

問題が発生した場合は、GitHubのIssuesで報告してください。

---

**最終更新**: 2026年2月11日
