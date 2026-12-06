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
