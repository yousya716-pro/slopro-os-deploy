# バジリスクⅣの設置マスタ登録

2026-12-25本人依頼。対象4店の公開46枚機種表（`checked_at_utc=2026-12-25T02:46:07.576759Z`）でprovider_machine_id=10568、正式表記「スマスロ バジリスク〜甲賀忍法帖〜IV」を確認した。歌舞伎25・西武6・ベガス7・カレイド6台。アカマターはこの4店46枚表に掲載なし。過去の天膳/絆2の番号・階は流用しない。

`basilisk4-installed-master-20261225.js` は認証済みcatalogを元validatorが検証した後の表示機種一覧に、設置専用マスタ156 / installation-approved:10568を追加する。元の認証応答、Source件数・本文・locator・保存受領証は変更しない。本文/条件/profileは持たず、`installation_master_only`/`source_body_verified:false` を付ける。表示は「設置登録済み・本文未取得」。同一正式機種がサーバーcatalogに現れた場合はそれを優先し、占有済みIDを上書きしない。

現行の設置表adapterが機種名aliasを一意に照合し、各店の最新台数へ接続する。階・台番号は未確認なので日次adapterの既存方針どおり「階未確認」に表示する。登録時の25/6/7/6は回帰fixtureだけに保存し、本番台数は現行feedから計算する。

詳細画面は未対応のSource readerを起動せず、本文未取得の注記と、本人CSVのkitaichi-238新Sheetへのリンクを表示する。reader/本文保存・読戻しが完了したとは扱わない。本文取得専用契約やSource90、DB、認証は変更しない。

確認は公開rendererと合成認証payloadによる一覧検索・詳細・設置投影、および4店の機種表照合。本人ログイン後の実画面はMuse確認待ち。
