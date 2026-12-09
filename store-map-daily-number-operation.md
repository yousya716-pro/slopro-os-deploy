# 店舗マップの日次番号更新

07:40 JSTと08:10 JSTの補完は同じ store-installation-provider.yml を使用する。設置表取得後、独立した番号再生成stepを実行する。番号側の当日日付claimをCAS保存してから外部へアクセスし、当日既存attemptを再取得成功へ読み替えない。

歌舞伎町・西武新宿・カレイドはslot-data.comの前日ページと、その公開画面が使用する台別APIの店舗・日付・全台番号集合・機種別件数を照合する。差枚・G数等は保存しない。401/403/429は24時間保留し、別店舗の正常更新を継続する。

番号の公開先は store-number-identities-current.json と store-number-identity-health-current.json。保存後の読戻しを行い、同一capture日時・identity hashの公開証拠がある店舗だけを表示へ採用する。前回データは27時間まで再利用できるが、その場合は「前回保持」を表示する。

歌舞伎町と西武の番号→階は保存済みの番号集合と完全一致するときだけ再利用する。カレイドは保存済み1F専用10機種19台が現在の設置表と全台番号データで維持されている場合だけ機種単位の階を復元する。個別番号→階・画像座標・現地入替確認済みの証拠は作らない。

ベガスはslot-data未掲載。P-WORLDスマフロ・みんレポ・アナスロは今回の通常接続で403、従来SLO_NAVIの最新掲載は2026-11-29。新しい入力が確定するまで元配置を保持する。

次回発火の確認はActions「店舗設置情報の取得経路を日次確認」の event=schedule を確認し、「前日台番号の再生成と読戻し」の終了結果とhealth.execution.run_id/run_attemptを照合する。健康状態のchecked_at_utcが当日、正常店舗のreport_dateが前日であることを確認する。pushやworkflow_dispatchの成功を翌日の定期発火へ読み替えない。

## 2026-12-09の保存入力復旧

GitHubの初回自動取得は3店舗ともHTTP429。元の当日attemptと24時間cooldownを保持する。429の前に通常接続で取得・全件検証済みの同日前日データ1258台を、固定hash付き verification/number-identities-capture-20261209.json として保存した。手動の number_saved_recovery=true はサイトアクセス0でこの固定入力だけを公開し、別のrun/attempt・hash・読戻し証拠をsaved_input_recoveriesへ追記する。初回日次取得を成功へ書き換えず、同じ入力を重複公開しない。

原文状況：番長番付は期待値表なし、アサルトリリィとゼーガペインETRは作成中、ツインエンジェル2は記事未確認。3記事の404保護ページを永久的な不存在とは扱わない。4機種とも本文未採用のまま設置マスタのみ登録する。
