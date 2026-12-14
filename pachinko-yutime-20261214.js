(() => {
  const data = window.__SLOPRO_YUTIME_DATA__;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const label = row => row.kind === 'provisional' && row.line === '0〜' ? '0〜（仮）' : row.line;
  function rows(store) {
    return store.rows.slice().sort((a,b) => a.number-b.number).map(row => `<li class="yt-row" data-yt-number="${row.number}"><strong class="yt-number">${row.number}</strong><div class="yt-model"><span>${esc(row.name)}</span><small>${row.kind === 'provisional' ? '<b class="yt-badge">仮</b> 仮回転率 ' + esc(row.rate.replaceAll('回転率','').replaceAll('仮','')) : row.kind === 'unknown' ? '回転率未確定・算出不可' : (row.kind === 'measured8' ? '実測回転率（8日分） ' : '実測回転率 ') + esc(row.rate)}${row.kind === 'unknown' ? '' : '／千円'}</small></div><strong class="yt-line">${esc(label(row)).replace('／','／<wbr>')}</strong></li>`).join('');
  }
  function variables() {
    return data.variables.map(row => `<details class="yt-variable"><summary>${esc(row.name)}</summary><p>発動表示 ${esc(row.activation)} · 単発後基準・仮前提</p><dl>${row.lines.map((line,i) => `<div><dt>回転率${15+i*2}</dt><dd>${esc(line.endsWith('〜') ? line : line+'〜')}</dd></div>`).join('')}</dl></details>`).join('');
  }
  function page() {
    return `<section class="panel yt-page"><div class="yt-heading"><h2>パチンコ · 遊タイム</h2><button id="yt-home">ホーム</button></div><p>4パチ専用 · 時給1,500円ライン · 計65台<br><small>更新日 ${esc(data.updated)} · 本人提供の静的データ</small></p><div class="yt-stores" role="group" aria-label="店舗切替">${data.stores.map((store,i) => `<button data-yt-store="${store.id}" aria-pressed="${i===0}">${esc(store.name)} ${store.rows.length}台</button>`).join('')}</div><h3 id="yt-store-title">歌舞伎町 · 42台</h3><p class="yt-legend">台番順 · ラインはカウンター表示値</p><ul id="yt-rows">${rows(data.stores[0])}</ul><section class="yt-variables"><h3>海系以外 · 回転率変数表</h3><p>各機種を開くと回転率15／17／19／21／23／25の仮ラインを確認できます。</p>${variables()}<p>電音部4500（ボーダー31.2）の高回転域：回転率27 → 444〜、29 → 429〜、31 → 410〜、33 → 389〜。</p></section><section class="yt-notes"><h3>判断前の確認・前提</h3>${data.notes.map(note => `<p>${esc(note)}</p>`).join('')}</section></section>`;
  }
  function bind(root, home) {
    root.querySelector('#yt-home').onclick = home;
    root.querySelectorAll('[data-yt-store]').forEach(button => button.onclick = () => {
      const store = data.stores.find(s => s.id === button.dataset.ytStore);
      root.querySelectorAll('[data-yt-store]').forEach(b => b.setAttribute('aria-pressed', String(b===button)));
      root.querySelector('#yt-store-title').textContent = store.name+' · '+store.rows.length+'台';
      root.querySelector('#yt-rows').innerHTML = rows(store);
    });
  }
  window.__SLOPRO_YUTIME__ = Object.freeze({page,bind,entry:()=>'<button id="open-pachinko" class="store-entry"><strong>パチンコ</strong><span>遊タイム · 歌舞伎町42台／西武新宿駅前23台</span></button>'});
})();
