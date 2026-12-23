# 甘海の電サポ抜け直後時給の更新

本人提供の正本を `pachinko-sea-post-support-current.js` に保存する。`updated`、`accumulated_through` と14台の `rows` を毎朝差し替える。各行は店舗 `store`（kabuki/seibu）、台番号 `unit`、既存と完全一致する `machine`、中央値 `median_rotation`、共通1,500円ライン `line_1500`、朝イチ参考 `morning_line_1500`、3ケースの `cases`（`exit_rounds` / `hourly_yen`）を持つ。

アグネスPremium・大海4SPは25/50/100、大海5Withは25/50/120。時給は本人の計算済み整数値をそのまま表示し、5刻み丸め・遊タイム加算・クライアント再計算をしない。1,500円以上だけ強調する。上段の既存ライン・配置はこのsnapshotで変更しない。台番・機種・共通ラインの不一致、不正ケース、重複は「未確認」とし、数値を推測しない。ラベル「前回25/50/100抜け」（5Withは120）と「415/742/1,769円」の2行で表示する。機種名は短縮表記、正式名と前提は詳細/タイトルで保持し、各行は折り返さない。

更新時は `node --test tests/pachinko-sea-post-support.test.mjs`、`npm run build`、`npm run check:build` を実施し、14台・100抜け強調6台・5Withの120表記・両店の階切替・320/390px幅を確認する。本人ログイン後画面はMuse確認と区別する。
