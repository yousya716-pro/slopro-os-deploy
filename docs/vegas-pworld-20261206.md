# Vegas placement refresh, 2026-12-06

This import uses the owner's three P-WORLD extraction messages, not a successful machine fetch. Both shop and floor map returned HTTP 403 in this execution environment, including ordinary headless Chromium. No access-control workaround was attempted.

- Shop: https://www.p-world.co.jp/tokyo/vegas-shinjuku.htm — owner-observed update date 2026-12-05.
- Floor map: https://www.p-world.co.jp/hall/floor_maps/59fe32fbf86d — owner checked 2026-12-06; publication/update date unknown.
- `checked_at_utc` records import processing time, not the map's publication date. `report_date` and `floor_map_updated_on` are null. The UI states the two dates and owner provenance separately.

## Reconciliation

The committed TSV retains all 517 slot positions: 1F 24, B1F 132, B2F 182, B3F 179. The strategy map includes only the 446 positions at 1000 yen / 46 medals (24 / 132 / 182 / 108). The 71 positions at 178 medals remain in evidence, excluded from the strategy map. Pachinko is separate: 329 positions (1F 104, 2F 225), based on the owner's shop/floor totals; individual pachinko seat positions were not supplied or invented.

Position 405 is explicitly owner-resolved: its text number was missing, but the seven-position island and shop's seven-machine count establish 399–405. The misleading B1F selector label is retained as evidence; it does not classify those 132 slots as pachinko. Existing number gaps stay empty.

The standard-rate seat set, floors and canonical machine identities match the previous 446-position map. Full provider labels are retained in the TSV and reviewed through an exact import-local identity basis. This adds no global aliases, master entries, Source adoption rules or protected Source text. V and VI remain distinct. Existing approved installation bindings still run against the live catalog.

## Cause and future collection

The prior SLO_NAVI report index still exposed 2026-11-29; newer dated report paths returned 404. Recollection did not make that report fresh: the existing publisher rejected it with `PUBLICATION_OBSERVATION_STALE`. This explains the map's old date despite collector runs.

This release imports the authorized P-WORLD extraction and protects it against regression to the older feed. It does not claim that the pinned automated collector can now read P-WORLD: HTTP 403 remains unresolved and future P-WORLD refreshes need obtainable evidence. Automated task definitions and pinned programs are unchanged; the old publisher fails closed on this new schema rather than overwriting the imported placement.

## Reproduction and verification

`python3 scripts/prepare-vegas-pworld-20261206.py` expands and validates all ranges, unique seats, floors, lending counts and exact reviewed identities, then recreates the independently readable JSON. Evidence SHA-256 is recorded in the feed. `npm test` covers the new validator, unsafe evidence rejection, actual production renderer, counts, date labels and existing bindings. The service worker shell advances to v116 and the production audit checks delivery hashes including the feed and new helper.

## Follow-up: list exclusions and saved-placement date (shell v117)

The owner's live counts (B1F 31/37 models, 125/132 seats; B2F 37/38, 180/182; B3F 38/41, 105/108) match the existing Source visibility policy. The omitted models remain in the placement and installation counts. Read-only database checks found no active automatic Source records for their ten registered indices; no Source body was fetched or published for this investigation.

| Floor | Hidden models | Seats | Registered models without Source |
| --- | ---: | ---: | --- |
| B1F | 6 | 7 | この素晴らしい世界に祝福を! (490–491), シャア専用パチスロ 逆襲の赤い彗星 (413), ひぐらしのなく頃に祭2 (478), 楽園追放 (486), 押忍！番長ZERO (489), パチスロ頭文字D XR (492) |
| B2F | 1 | 2 | 頭文字D 2nd (530–531) |
| B3F | 3 | 3 | ワールドダイスター (720), 少女☆歌劇 レヴュースタァライト ‐The SLOT‐ (732), 麻雀格闘倶楽部 覚醒 (876) |

The footer now counts Source omissions separately from no-ceiling omissions, explains that installation totals include hidden machines, and makes the all-models checkbox's exception explicit. Known no-ceiling machines (including V/VI) retain their approved map/manual behavior. New verified Source automatically makes a model visible under the existing policy.

The stale September date was a display fallback: the P-WORLD map has no publication date, so its null `report_date` fell through to the base snapshot date. The saved-placement footer now uses the owner observation metadata, keeping the actual map publication date unknown. Legacy dated reports and base snapshots retain their original date handling. The import file, Source data, image provenance, master entries and placement numbers are unchanged.

## Follow-up: persist approved binding identities (shell v118)

The reported unmatched floor memberships (B1F 3 / B2F 3 / B3F 5) correspond to ten already approved products, totaling 41 seats. They are not newly unidentified products:

| Floor | Existing approved connections restored in persisted feed |
| --- | --- |
| B1F | マイジャグラーVI 10; ゴジラ対エヴァンゲリオン2 7 (399–405); パリピ孔明 1 |
| B2F | モンスターハンターライズ：サンブレイク 6; 獣王 3; ガンゲイル・オンライン 3 |
| B3F | ラグナドール 3; 聖闘士星矢 黄金十二宮 3; 魔法少女にあこがれて 2; Vivy 2; パリピ孔明 1 |

The first owner import preserved null model IDs from the historical feed and relied on runtime matching. A supplied live observation additionally showed the catalog changing from the legacy 153 models to 288. Server diagnostic logs in the same period recorded partial projection with 288 catalog models and eight independently held Source records, rather than deletion of the approved masters. Exact timing of the original failed client join cannot be reconstructed from those logs alone.

The offline reproduction script now materializes the existing approved identities into the saved feed. All 446 standard-rate positions have an identity; labels, number sets, floor boundaries and evidence dates remain unchanged. Godzilla's abbreviated label still uses the owner-approved store-and-399–405-specific contract; it is not a global alias. Schema validation recognizes that scoped contract with its exact declared number set. Actual display continues to require an exact live-catalog ID match; missing or changed live identities remain held.

The authenticated map loader checks that approved added masters are present, retries the same read-only request once on an incomplete legacy catalog, and displays an explicit retry message if still incomplete. It does not authenticate automatically, create masters or invent Source content. Search also checks provider labels only on seats already joined to the same model ID, so the stored short Godzilla label finds the approved Godzilla2 model. Persistent connections work even if a legacy runtime resolver does not recognize the new feed schema.

Tests cover the real map loader's legacy/current and persistent-incomplete paths, enabled position405, provider-name search, all 446 identities, absent/wrong live master rejection, scoped approval rejection outside Vegas or outside its approved set, and preservation of the original Source visibility policy. No genuinely new unmatched machine was found in the supplied 446-position data.
