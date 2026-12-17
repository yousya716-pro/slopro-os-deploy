(() => {
  const data = window.__SLOPRO_YUTIME_DATA__;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const displayLine = value => window.__SLOPRO_ROUND_FIVE__?.line(value) ?? String(value);
  const count = store => store.rows.filter(row => row.target).length;
  const shortNames = {'大海5Withアグネス・ラム':'大海5アグネス','大海4SP Withアグネス・ラム':'大海4アグネス','シンフォギア2 1/77':'シンフォ2 77','超電磁砲最強御坂':'最強御坂','コードギアスLight':'ギアスLight','ユニコーンLIGHT':'ユニコーンL'};
  function shade(line) {
    const numbers = String(line ?? '').match(/\d+/g)?.map(Number) ?? [];
    if (!numbers.length) return 'unknown';
    const value = Math.min(...numbers);
    return value <= 100 ? 'green' : value <= 200 ? 'lime' : value <= 350 ? 'yellow' : 'orange';
  }
  function tile(row) {
    if (row.placeholder) return '<li class="yt-excluded yt-placeholder" aria-label="台番未確認の位置">―</li>';
    if (!row.target) return `<li class="yt-excluded" data-yt-excluded="${row.unit}" aria-label="${row.unit} 対象外">${row.unit}</li>`;
    const line = displayLine(row.line).split('／').map(value => `<span>${esc(value)}</span>`).join('／<wbr>');
    const higherLine = displayLine(row.line_2500).split('／').map(value => `<span>${esc(value)}</span>`).join('／<wbr>');
    return `<li class="yt-tile yt-${shade(displayLine(row.line))}" data-yt-number="${row.unit}" aria-label="${row.unit} ${esc(row.machine)} 1,500円ライン${esc(displayLine(row.line))} 2,500円ライン${esc(displayLine(row.line_2500))} 回転率${esc(row.rotation)}"><details class="yt-tile-details"><summary aria-label="${row.unit} ${esc(row.machine)} 詳細を開閉"><span class="yt-tile-top"><strong class="yt-number">${row.unit}</strong><span class="yt-model" title="${esc(row.machine)}">${esc(shortNames[row.machine] ?? row.machine)}</span></span><strong class="yt-line">${line}</strong><small class="yt-line-2500"><span class="yt-line-2500-label">2,500円</span> ${higherLine}</small></summary><div class="yt-detail-body"><span class="yt-full-model">${esc(row.machine)}</span><small class="yt-rate">${row.kind === 'unknown' ? '回転率未確定（算出不可）' : '回転率 '+esc(row.rotation)+'／千円'}</small><small>${esc(row.floor)} · ${esc(row.area)}</small>${row.accumulation_days ? `<small>蓄積${row.accumulation_days}日</small>` : row.valid_days ? `<small>有効${row.valid_days}日</small>` : ''}${row.position === null || row.position_label.includes('南端') ? `<small class="yt-position-note">${esc(row.position_label)}</small>` : ''}</div></details></li>`;
  }
  const ellipsis = '<li class="yt-ellipsis" aria-label="対象外台の範囲未確認・省略">…</li>';
  function rowHTML(store, island, row, merged = false, column = 1, faceCount = 1) {
    let units = store.rows.filter(u => u.island_id === island.id && u.row_label === row.label).slice().sort((a,b) => (a.position ?? Infinity)-(b.position ?? Infinity));
    let before = ['both','before'].includes(row.ellipsis), after = ['both','after'].includes(row.ellipsis);
    if (row.reverse) { units.reverse(); [before,after] = [after,before]; }
    const cells = [...(before ? [ellipsis] : []),...units.flatMap(unit=>unit.position===null?['<li class="yt-position-marker">列内位置未確認</li>',tile(unit)]:[tile(unit)]),...(after ? [ellipsis] : [])];
    return `<section class="yt-island-row yt-row-vertical yt-paired-face" data-yt-row="${esc(row.label)}" data-source-axis="${esc(row.axis)}"><h5 class="yt-row-heading" style="grid-column:${column};grid-row:1">${faceCount === 2 ? (column === 1 ? '左列 · ' : '右列 · ') : ''}${esc(row.display_label ?? row.label)} <small>${row.direction === 'unknown' ? '向き要確認' : esc(row.direction)}${row.axis === 'horizontal' ? '（元の順に上から表示）' : ''}</small></h5><ul class="yt-tiles">${cells.map((cell,i)=>cell.replace('<li ',`<li style="grid-column:${column};grid-row:${i+2}" `)).join('')}</ul></section>`;
  }
  const floors = store => [...new Set(store.rows.map(row => row.floor))];
  const floorCount = (store, floor) => store.rows.filter(row => row.target && row.floor === floor).length;
  function floorTabs(store) {
    return floors(store).map((floor,i) => `<button data-yt-floor="${esc(floor)}" aria-pressed="${i===0}">${esc(floor)} ${floorCount(store,floor)}台</button>`).join('');
  }
  function islands(store, floor = null) {
    let html = '', group = null, previousIsland = false;
    const emitted = new Set(), unplaced = [];
    const selectedRows = (view, member) => member.rows.filter(row=>!data.hidden_faces?.[member.id]?.includes(row.label)&&(!view.face_selection||view.face_selection[member.id]?.includes(row.label))&&(view.members.length===1||store.rows.some(u=>u.island_id===member.id&&u.row_label===row.label)));
    const pendingHTML = floorName => unplaced.filter(island=>island.floor===floorName).map(island=>`<aside class="yt-unplaced" data-yt-island="${esc(island.id)}" style="--yt-faces:${island.rows.length};--yt-face-width:72px"><h4>確認待ち · ${esc(island.label)}</h4><div class="yt-island-content"><div class="yt-island-body"><div class="yt-island-member" data-yt-member="${esc(island.id)}">${island.rows.map((row,i)=>rowHTML(store,island,row,false,i+1,island.rows.length)).join('')}</div></div></div></aside>`).join('');
    function append(view, members) {
      if (emitted.has(view.id)) return;
      emitted.add(view.id);
      const nextGroup = view.floor;
      if (nextGroup !== group) { if(group !== null) html += pendingHTML(group)+'</div></div></section>';previousIsland=false;html += `<section class="yt-floor"><h3>${esc(nextGroup)}</h3><p class="yt-scroll-guide">左縦列＋右縦列で1島 · 島ブロックを横スクロール</p><div class="yt-island-list" tabindex="0" role="region" aria-label="${esc(nextGroup)}・左右2列の島ブロックを横スクロール"><div class="yt-island-stack">`;group = nextGroup; }
      const included = row=>view.members.includes(row.island_id)&&(!view.face_selection||view.face_selection[row.island_id]?.includes(row.row_label));
      const targets = store.rows.filter(row => included(row) && row.target).length;
      const hasColors = store.rows.some(row=>included(row)&&row.target&&String(row.line).includes('／'));
      if (previousIsland) html += '<div class="yt-aisle" role="separator" aria-label="島と島の間の通路"><span>通路</span></div>';
      previousIsland = true;
      let columns=0;
      const faceCount=members.reduce((n,member)=>n+selectedRows(view,member).length,0);
      const rows = members.map(member=>`<div class="yt-island-member" data-yt-member="${esc(member.id)}">${selectedRows(view,member).map(row=>rowHTML(store,member,{...row,display_label:view.face_labels?.[member.id]?.[row.label]},view.members.length>1,++columns,faceCount)).join('')}</div>`).join('');
      html += `<section class="yt-island" data-yt-island="${esc(view.id)}" style="--yt-faces:${columns};--yt-face-width:${hasColors ? 88 : 72}px;--yt-island-min-width:${columns*(hasColors ? 88 : 72)+Math.max(0,columns-1)*3}px;--yt-block-width:${columns*(hasColors ? 88 : 72)+Math.max(0,columns-1)*3+12}px"><h4>${esc(view.label)}${view.provisional ? '<small class="yt-provisional">島境界確認待ち</small>' : ''}</h4><p class="yt-island-meta">対象${targets}台</p><div class="yt-island-content"><div class="yt-island-body">${rows}</div></div></section>`;
    }
    for (const id of store.island_order) {
      const source = data.islands.find(i => i.id === id && i.store === store.id);
      if (floor !== null && source.floor !== floor) continue;
      if (data.unplaced_island_ids?.includes(id)) { unplaced.push(source); continue; }
      const views = data.island_groups?.filter(g=>g.store===store.id&&g.members.includes(id)) ?? [];
      for (const view of views) append(view,view.members.map(member=>data.islands.find(i=>i.store===store.id&&i.id===member)));
      const remaining = source.rows.filter(row=>!data.hidden_faces?.[id]?.includes(row.label)&&!views.some(view=>!view.face_selection||view.face_selection[id]?.includes(row.label))&&(!views.length||store.rows.some(u=>u.island_id===id&&u.row_label===row.label)));
      if (!remaining.length) continue;
      const remainder = {...source,rows:remaining};
      if (views.length && !store.rows.some(row=>row.island_id===id&&remaining.some(r=>r.label===row.row_label)&&row.target)) { unplaced.push({...remainder,label:'対象外列 · '+source.label+'（島境界確認待ち）'});continue; }
      append({...source,label:views.length?'残りの列 · '+source.label:source.label,provisional:views.length>0||source.provisional,members:[id],face_selection:{[id]:remaining.map(row=>row.label)}},[remainder]);
    }
    if(group !== null) html += pendingHTML(group)+'</div></div></section>';
    return html;
  }
  function variables() {
    return data.variables.map(row => `<details class="yt-variable"><summary>${esc(row.name)}</summary><p>発動表示 ${esc(row.activation)} · 単発後基準・仮前提</p><dl>${row.lines.map((line,i) => `<div><dt>回転率${15+i*2}</dt><dd>${esc(displayLine(line.endsWith('〜') ? line : line+'〜'))}</dd></div>`).join('')}</dl></details>`).join('');
  }
  function page() {
    return `<section class="panel yt-page"><div class="yt-heading"><h2>パチンコ · 遊タイム</h2><button id="yt-home">ホーム</button></div><p>4パチ専用 · 時給1,500円（大）／2,500円（小）ライン · 計65台<br><small>ライン更新日 ${esc(data.updated)} · 島配置確認日 ${esc(data.layout_updated)} · 本人提供の静的データ</small></p><div class="yt-stores" role="group" aria-label="店舗切替">${data.stores.map((store,i) => `<button data-yt-store="${store.id}" aria-pressed="${i===0}">${esc(store.name)} ${count(store)}台</button>`).join('')}</div><div id="yt-floors" class="yt-floors" role="group" aria-label="階切替">${floorTabs(data.stores[0])}</div><h3 id="yt-store-title">歌舞伎町 · 42台</h3><div class="yt-legend"><span class="yt-green">〜100</span><span class="yt-lime">101〜200</span><span class="yt-yellow">201〜350</span><span class="yt-orange">351〜</span><span class="yt-unknown">― 未確定</span></div><div id="yt-islands">${islands(data.stores[0],floors(data.stores[0])[0])}</div><section class="yt-variables"><h3>海系以外 · 回転率変数表</h3><p>各機種を開くと回転率15／17／19／21／23／25の仮ラインを確認できます。</p>${variables()}<p>電音部4500（ボーダー31.2）の高回転域：回転率27 → ${displayLine('444〜')}、29 → ${displayLine('429〜')}、31 → ${displayLine('410〜')}、33 → ${displayLine('389〜')}。</p></section><section class="yt-notes"><h3>判断前の確認・前提</h3><p>表示は5刻みに丸め</p><p>ライン更新日 ${esc(data.updated)} · 島配置確認日 ${esc(data.layout_updated)}</p><p>本人提供のスマフロ実測配置。1つの島は左側の縦1列と右側の縦1列で表示し、その島ブロックを横につなげます。全体を横スクロールして辿れます。各列は元の並び順のまま上から下へつなげ、折り返しません。通路は島と島の間に置きます。グレーの「―」は台番未確認の位置、「…」は列台数・台番未確認を示します。位置未確認の台は別枠に表示します。</p>${data.notes.map(note => `<p>${esc(note)}</p>`).join('')}</section></section>`;
  }
  function bind(root, home) {
    root.querySelector('#yt-home').onclick = home;
    let selectedStore = data.stores[0];
    function bindFloors() {
      root.querySelectorAll('[data-yt-floor]').forEach(button => button.onclick = () => {
        root.querySelectorAll('[data-yt-floor]').forEach(b => b.setAttribute('aria-pressed', String(b===button)));
        root.querySelector('#yt-islands').innerHTML = islands(selectedStore,button.dataset.ytFloor);
      });
    }
    bindFloors();
    root.querySelectorAll('[data-yt-store]').forEach(button => button.onclick = () => {
      const store = data.stores.find(s => s.id === button.dataset.ytStore);
      selectedStore = store;
      root.querySelectorAll('[data-yt-store]').forEach(b => b.setAttribute('aria-pressed', String(b===button)));
      root.querySelector('#yt-store-title').textContent = store.name+' · '+count(store)+'台';
      root.querySelector('#yt-floors').innerHTML = floorTabs(store);
      root.querySelector('#yt-islands').innerHTML = islands(store,floors(store)[0]);
      bindFloors();
    });
  }
  window.__SLOPRO_YUTIME__ = Object.freeze({page,bind,islands,shade,entry:()=>'<button id="open-pachinko" class="store-entry"><strong>パチンコ</strong><span>遊タイム · 歌舞伎町42台／西武新宿駅前23台</span></button>'});
})();
