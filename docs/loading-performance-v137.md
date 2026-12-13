# v137 loading performance

Edit the original JS/CSS and `shell-template.html`, then run `npm run build`.
Commit the generated `index.html`, `assets/`, `shell-assets.json` and `sw.js` together.
`npm run check:build` rejects stale generated files. Module and CSS order follow the template.

The Service Worker caches the public shell by content hash. It verifies bundle hashes and
index references before installing a new cache. Updates wait for the user's reload action.
Mutable inventory, number, image metadata and late-start JSON bypass this cache and retain
their existing fetch/validation rules. Static floor JPGs are cached on demand.

Verified authenticated Source catalogues are reused only in RAM for 45 seconds, scoped to
one owner, with shared in-flight requests. Logout clears this reuse. The new code does not
persist Source or credentials. Full restart still needs the existing authenticated API.
Details paint an already verified Source immediately, then check the catalogue; changed
content is announced. A failed check preserves the actual Source read date and a warning.
Unverified detail data does not qualify for immediate display.

Controlled Chromium comparison (375px, 150ms latency, 200KB/s, HTTP cache disabled for
repeat navigation; unauthenticated login shell):

| Measurement | v136 | v137 |
| --- | ---: | ---: |
| Initial load | 6089ms | 1576ms |
| Repeat load | 332ms | 43ms |
| Repeat JS/CSS HTTP requests | 43 | 0 |
| Repeat JS/CSS transfer (gzip) | 250578 bytes | 0 |

These are local measurements, not a guarantee for an owner's device/network. The compiled
bundle rendered synthetic numeric Source tables within a 375px viewport, and the installed
shell opened offline without page errors. Owner-authenticated production display remains
for the owner's browser verification.
