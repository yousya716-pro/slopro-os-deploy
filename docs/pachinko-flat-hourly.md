# 平打ち時給の更新

正本は本人が送る平打ち単独の壁時給。表示データは `pachinko-flat-hourly-current.js` に分離し、遊タイム島図の `pachinko-yutime-data-20261214.js` とは独立させる。回転率から時給を再計算したり、遊タイム到達期待値を足したりしない。1,500円以上と1,000〜1,500円未満は supplied hourly_yen で区分する。平打ちの金額・中央値回転率は5刻みに丸めない。

次回差し替えは updated、必要に応じて accumulated_units / premises と rows を更新する。1行は店舗store（kabuki/seibu）、台番unit、機種machine、中央値median_rotation、概算時給hourly_yen、蓄積日数n（内部形式はnを維持）、遊タイム有無yutime。本人確認済みの平打ち0開始はzero_start:true、判断を変える注意はcautionへ入れる。注意は折りたたまず表示。3255は現場千円確認の注意を含む。ボーダーなど提供された追加値もデータに保持できる。

2店舗全8台の平打ち一覧は店舗別の島図タブとは独立して常時表示し、店舗と台番を各行に明記する。島図タブの42台/23台は遊タイム対象数のまま。遊タイムなしの平打ち候補を島図の対象数へ足したり、既存の1,500円/2,500円ラインを0へ置き換えたりしない。

差し替え後は `node --test tests/pachinko-flat-hourly.test.mjs`、`npm run build`、`npm run check:build` を実行し、320px/390px幅の数値と注意、区分件数、島図の台数を確認する。専用snapshotは静的シェルへ同梱される。本人ログイン後実画面はMuse側の確認と区別して報告する。
