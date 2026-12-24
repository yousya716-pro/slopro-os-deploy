(() => {
  const data = window.__SLOPRO_YUTIME_DATA__;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const displayLine = value => window.__SLOPRO_ROUND_FIVE__?.line(value) ?? String(value);
  const count = store => store.rows.filter(row => row.target).length;
  const shortNames = {'大海4SP':'大海4','大海5SP赤セル':'大海5赤','大海5SP':'大海5SP','アグネスPremium':'アグP','大海5Withアグネス・ラム':'大海5','大海4SP Withアグネス・ラム':'アグ4','花の慶次87':'慶次87','超電磁砲最強御坂':'御坂','野生の王国6':'王国6','シンフォギア2 1/77':'シン2','eACわんわん':'eACわん','ギンギラ強99':'ギン99','PAわんわん':'PAわん','乃木坂46':'乃木坂','ヤマトLIGHT':'ヤマト','デビルマン黄金':'デビル','物語セカンド':'物語2','戦国コレ天魔99':'戦コレ','モモキュンGCA':'モモ','ユニコーンLIGHT':'UC','エウレカZERO':'エウレカ','ガールフレンド99':'GF99','コードギアスLight':'ギアス','蒼天の拳双龍':'蒼天','華牌RR':'華牌RR'};
  function shade(line) {
    const numbers = String(line ?? '').match(/\d+/g)?.map(Number) ?? [];
    if (!numbers.length) return 'unknown';
    const value = Math.min(...numbers);
    return value <= 100 ? 'green' : value <= 200 ? 'lime' : value <= 350 ? 'yellow' : 'orange';
  }
  const lowModel=row=>data.low_probability_annotation?.models.find(m=>m.store===row.store&&m.unit===row.unit&&m.machine===row.machine);
  function lowStarts(model) {
    const residual=model.residual,lines=model.confirmed_display_lines;
    const count=Number.isInteger(residual?.count)&&residual.count>=0;
    const range=Array.isArray(residual?.range)&&residual.range.length===2&&residual.range.every(Number.isInteger)&&residual.range[0]>=0&&residual.range[1]>=residual.range[0];
    if(residual?.status!=='CONFIRMED'||!count&&!range||typeof residual.included_in_low_probability!=='boolean'||typeof residual.included_in_counter!=='boolean'||!Array.isArray(lines)||lines.length!==2||lines.some(v=>typeof v!=='string'||!/^\d+〜(?:\d+)?$/.test(v)))return ['未確認','未確認'];
    return lines.map(displayLine);
  }
  function displayBorders(row) {const model=lowModel(row);return model?lowStarts(model):[displayLine(row.line),displayLine(row.line_2500)];}
  function lowProbabilityDetail(row) {
    const a=data.low_probability_annotation;if(!a)return '';
    const known=lowModel(row);
    return `<p class="yt-low-probability-detail">${esc(known ? '残保留反映後の開始：1,500円 '+lowStarts(known)[0]+'／2,500円 '+lowStarts(known)[1]+'。前提：'+known.counter_condition+'。'+known.note : a.default_note)}</p>${known?.reference_note?`<p class="yt-low-probability-base">${esc(known.reference_note)}</p>`:''}`;
  }
  function lowProbabilityNotes() {
    const a=data.low_probability_annotation;if(!a)return '';
    return `<section class="yt-low-probability-notes"><h4>ST＋時短機種：残保留を含む開始判定</h4><p>${esc(a.shared_note)}</p><p><strong>残保留反映後の開始値を台カードにも表示します。前提を確認できない場合は未確認</strong></p>${a.models.map(m=>`<p data-yt-low-probability="${m.unit}"><strong>${esc(m.store==='kabuki'?'歌舞伎町':'西武新宿駅前')} ${m.unit} ${esc(m.machine)}</strong><br>残保留反映後：1,500円 ${esc(lowStarts(m)[0])}／2,500円 ${esc(lowStarts(m)[1])}<br>前提：${esc(m.counter_condition)}。${esc(m.note)}<br><span class="yt-low-probability-base">${esc(m.reference_note??'')}</span></p>`).join('')}<p>${esc(a.other_models_note)}</p></section>`;
  }
  const hasDenonTarget=()=>data.stores.some(store=>store.rows.some(row=>row.target&&row.machine==='電音部4500'));
  const borderLabel=row=>Number.isFinite(row.border_28)?`28玉ボーダー${row.border_28_approximate?'約':''}${row.border_28}回／千円（${row.border_premise}）`:'';
  function replacementNotes(){const change=data.installation_replacements;if(!change)return '';const store=data.stores.find(s=>s.id===change.store);return `<section class="yt-replacement-notes"><h3>設置変更 · 本人現場確認 ${esc(change.confirmed_on)}</h3>${store.rows.filter(row=>change.units.includes(row.unit)).map(row=>`<p data-yt-replacement="${row.unit}"><strong>${row.unit} ${esc(row.display_name)}（${esc(row.machine)}）</strong><br>遊タイムなし${row.probability?' · '+esc(row.probability):''}${borderLabel(row)?'<br>'+esc(borderLabel(row)):''}</p>`).join('')}</section>`;}
  const seaNames=new Set(['アグネスPremium','大海5Withアグネス・ラム','大海4SP Withアグネス・ラム']);
  function seaPostSupport(row) {
    const snapshot=window.__ATLUNE_SEA_CASE_BORDERS__;
    if(!snapshot||!seaNames.has(row.machine))return '';
    const models=snapshot.models,modelsValid=Array.isArray(models)&&models.length===3&&models.every(m=>typeof m?.machine==='string'&&Array.isArray(m.seats)&&m.seats.every(s=>['kabuki','seibu'].includes(s?.store)&&Array.isArray(s.units)&&s.units.every(Number.isInteger)));
    const bindings=modelsValid?models.flatMap(m=>m.seats.flatMap(s=>s.units.map(unit=>({model:m,store:s.store,unit})))):[];
    const duplicate=new Set(bindings.map(s=>s.store+':'+s.unit)).size!==bindings.length;
    const match=bindings.filter(s=>s.store===row.store&&s.unit===row.unit),model=match[0]?.model,ends=[25,50,row.machine==='大海5Withアグネス・ラム'?120:100];
    const valid=snapshot.schema==='ATLUNE_SEA_CASE_BORDERS_V1'&&bindings.length===14&&!duplicate&&match.length===1&&model.machine===row.machine&&Array.isArray(model.exit_rounds)&&model.exit_rounds.length===3&&model.exit_rounds.every((v,i)=>v===ends[i])&&Array.isArray(model.display_borders)&&model.display_borders.length===3&&model.display_borders.every(v=>typeof v==='string'&&/^\d{1,2}\.\d$/.test(v)&&Number(v)>0);
    if(!valid)return '<small class="yt-sea-cases" data-yt-sea-unit="'+row.unit+'">前回: ボーダー 未確認</small>';
    return `<small class="yt-sea-cases" data-yt-sea-unit="${row.unit}" data-yt-sea-store="${row.store}" title="${esc(snapshot.definition)} ${esc(snapshot.premises)}"><span class="yt-sea-case-label">前回${ends.join('/')}抜け</span><span class="yt-sea-case-values">ボーダー${model.display_borders.map((v,i)=>`<span class="yt-sea-case" data-exit-rounds="${ends[i]}" data-border-per-k="${v}">${esc(v)}</span>`).join('/')}回/k</span></small>`;
  }
  function seaPostSupportNote(){const snapshot=window.__ATLUNE_SEA_CASE_BORDERS__;return snapshot?`<p class="yt-sea-note">${esc(snapshot.note)}</p>`:'';}
  function tile(row) {
    if(row.placeholder&&row.inferred_unit)return `<li class="yt-excluded yt-inferred" aria-label="${row.inferred_unit} 推定・ライン未確認"><span>${row.inferred_unit}? ${esc(row.machine_hint)}</span><small>台番推定・ライン未確認</small></li>`;
    if (row.placeholder) return '<li class="yt-excluded yt-placeholder" aria-label="台番未確認の位置">―</li>';
    if (!row.target&&row.replacement_confirmed_on) return `<li class="yt-excluded yt-replaced-seat" data-yt-excluded="${row.unit}"><details><summary><strong>${row.unit}</strong><span>${esc(row.display_name)}</span><small>遊タイムなし</small>${Number.isFinite(row.border_28)?`<small>28玉 約${row.border_28}</small>`:''}</summary><div><p>${esc(row.machine)}</p>${borderLabel(row)?`<p>${esc(borderLabel(row))}</p>`:''}<p>本人現場確認 ${esc(row.replacement_confirmed_on)}</p></div></details></li>`;
    if (!row.target) return `<li class="yt-excluded" data-yt-excluded="${row.unit}" aria-label="${row.unit} 対象外">${row.unit}</li>`;
    const displayed=displayBorders(row),line = displayed[0].split('／').map(value => `<span>${esc(value)}</span>`).join('／<wbr>');
    const higherLine = displayed[1].split('／').map(value => `<span>${esc(value)}</span>`).join('／<wbr>');
    return `<li class="yt-tile yt-${shade(displayed[0])}" data-yt-number="${row.unit}" aria-label="${row.unit} ${esc(row.machine)} 1,500円ライン${esc(displayed[0])} 2,500円ライン${esc(displayed[1])} 回転率${esc(row.rotation)}"><details class="yt-tile-details"><summary aria-label="${row.unit} ${esc(row.machine)} 詳細を開閉"><span class="yt-tile-top"><strong class="yt-number">${row.unit}</strong>${row.yutime_mark ? '<span class="yt-yutime-mark" aria-label="遊タイム対象">遊</span>' : ''}<span class="yt-model" title="${esc(row.machine)}">${esc(shortNames[row.machine] ?? row.machine)}</span></span><strong class="yt-line">${line}</strong><small class="yt-line-2500"><span class="yt-line-2500-label">2,500円</span> ${higherLine}</small>${seaPostSupport(row)}</summary><div class="yt-detail-body"><span class="yt-full-model">${esc(row.machine)}</span><small class="yt-rate">${row.kind === 'unknown' ? '回転率未確定（算出不可）' : '回転率 '+esc(row.rotation)+'／千円'}</small><small>${esc(row.floor)} · ${esc(row.area)}</small>${row.accumulation_days ? `<small>蓄積${row.accumulation_days}日</small>` : row.valid_days ? `<small>有効${row.valid_days}日</small>` : ''}${lowProbabilityDetail(row)}${row.position === null || row.position_label.includes('南端') ? `<small class="yt-position-note">${esc(row.position_label)}</small>` : ''}</div></details></li>`;
  }
  const ellipsis = '<li class="yt-ellipsis" aria-label="対象外台の範囲未確認・省略">…</li>';
  function faceData(store, island, row) {
    const units = store.rows.filter(u=>u.island_id===island.id&&u.row_label===row.label).slice().sort((a,b)=>(a.position??Infinity)-(b.position??Infinity));
    let before=['both','before'].includes(row.ellipsis),after=['both','after'].includes(row.ellipsis);
    if(row.reverse){units.reverse();[before,after]=[after,before];}
    return {island,row,cells:[...(before?[ellipsis]:[]),...units.flatMap(unit=>unit.position===null?['<li class="yt-position-marker">列内位置未確認</li>',tile(unit)]:[tile(unit)]),...(after?[ellipsis]:[])]};
  }
  function faceTable(faces,label){
    const headings=faces.map((face,i)=>`<th scope="col" class="yt-face-heading">${faces.length===2?(i===0?'左列・左向き · ':'右列・右向き · '):''}${esc(face.row.display_label??face.row.label)}<small>${face.row.direction==='unknown'?'向き要確認':esc(face.row.direction)}${face.row.axis==='horizontal'?'（右回転・元の左→右を上→下に表示）':''}</small></th>`).join('');
    const depth=Math.max(0,...faces.map(face=>face.cells.length));
    const cellAt=(face,i)=>face.cells[i-(face.row.align==='bottom'?depth-face.cells.length:0)];
    const rows=Array.from({length:depth},(_,i)=>`<tr>${faces.map((face,col)=>cellAt(face,i)===undefined?'<td class="yt-face-empty" aria-hidden="true"></td>':`<td data-yt-face-column="${col+1}"><div class="yt-face-cell" data-yt-member="${esc(face.island.id)}"><div data-yt-row="${esc(face.row.label)}"><ul class="yt-cell-tiles">${cellAt(face,i)}</ul></div></div></td>`).join('')}</tr>`).join('');
    return `<table class="yt-face-table" data-yt-face-count="${faces.length}" aria-label="${esc(label)}・中央帯を挟む左右の縦列"><colgroup>${faces.map(()=>'<col>').join('')}</colgroup><thead><tr>${headings}</tr></thead><tbody>${rows}</tbody></table>`;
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
    const pendingHTML = floorName=>unplaced.filter(island=>island.floor===floorName&&store.rows.some(row=>row.island_id===island.id&&island.rows.some(face=>face.label===row.row_label)&&row.target)).map(island=>`<aside class="yt-unplaced" data-yt-island="${esc(island.id)}" style="--yt-faces:${island.rows.length};--yt-face-width:72px"><h4>確認待ち · ${esc(island.label)}</h4><div class="yt-island-content">${faceTable(island.rows.map(row=>faceData(store,island,row)),island.label)}</div></aside>`).join('');
    function append(view, members) {
      if (emitted.has(view.id)||!store.rows.some(row=>view.members.includes(row.island_id)&&(!view.face_selection||view.face_selection[row.island_id]?.includes(row.row_label))&&row.target)) return;
      emitted.add(view.id);
      const nextGroup = view.floor+'|'+(view.layout_band??'');
      if (nextGroup !== group) { if(group !== null) html += pendingHTML(group)+'</div></div></section>';previousIsland=false;html += `<section class="yt-floor"><h3>${esc(view.floor)}${view.layout_band ? ' · '+esc(view.layout_band):''}</h3><p class="yt-scroll-guide">赤帯を挟む左右の縦列で1島 · 白い隙間は通路 · 横スクロール</p><div class="yt-island-list" tabindex="0" role="region" aria-label="${esc(nextGroup)}・左右2列の島ブロックを横スクロール"><div class="yt-island-stack">`;group = nextGroup; }
      const included = row=>view.members.includes(row.island_id)&&(!view.face_selection||view.face_selection[row.island_id]?.includes(row.row_label));
      const targets = store.rows.filter(row => included(row) && row.target).length;
      const hasSea=store.rows.some(row=>included(row)&&row.target&&seaNames.has(row.machine));
      const hasColors = store.rows.some(row=>included(row)&&row.target&&String(row.line).includes('／'));
      const faceWidth=hasColors||hasSea?128:80,density=hasColors?'color':hasSea?'sea':'normal';
      if(view.kind==='wall'){const face=faceData(store,members[0],members[0].rows[0]);html+=`<aside class="yt-wall yt-density-${density}" data-yt-island="${esc(view.id)}" style="--yt-wall-card-width:${faceWidth}px"><h4>${esc(view.label)} · 壁沿い（島ではありません）</h4><p class="yt-island-meta">対象${targets}台</p><div data-yt-member="${esc(view.id)}"><div data-yt-row="${esc(face.row.label)}"><ul class="yt-wall-tiles">${face.cells.join('')}</ul></div></div></aside>`;return;}
      if (previousIsland) html += '<div class="yt-aisle" role="separator" aria-label="島と島の間の通路"><span>通路</span></div>';
      previousIsland = true;
      const faces=members.flatMap(member=>selectedRows(view,member).map(row=>faceData(store,member,{...row,display_label:view.face_labels?.[member.id]?.[row.label]??row.display_label})));
      if(view.rotation==='clockwise')faces.reverse();
      const columns=faces.length;
      html += `<section class="yt-island yt-density-${density}" data-yt-columns="${columns}" data-yt-island="${esc(view.id)}" style="--yt-faces:${columns};--yt-face-width:${faceWidth}px;--yt-island-min-width:${columns*faceWidth+Math.max(0,columns-1)*8}px;--yt-block-width:${columns*faceWidth+Math.max(0,columns-1)*8+12}px"><h4>${esc(view.label)}${view.provisional ? `<small class="yt-provisional">${esc(view.provisional_note??'島境界確認待ち')}</small>` : ''}</h4><p class="yt-island-meta">対象${targets}台</p><div class="yt-island-content">${faceTable(faces,view.label)}</div></section>`;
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
    return data.variables.filter(row=>row.name!=='電音部4500'||hasDenonTarget()).map(row => {
      const model=data.low_probability_annotation?.models.find(m=>m.machine===row.name),held=model&&(model.variable_lines_verified!==true||lowStarts(model).includes('未確認'));
      const activation=row.name==='PAわんわん'?'単発後250／RUSH後300':row.activation;
      return `<details class="yt-variable"><summary>${esc(row.name)}</summary><p>発動表示 ${esc(activation)} · ${held?(model?.residual?.status==='CONFIRMED'?'回転率別ライン未確認':'残保留補正後ライン未確認'):'単発後基準・仮前提'} · gain訂正未確認</p><dl>${row.lines.map((line,i) => `<div><dt>回転率${15+i*2}</dt><dd>${held?'未確認':esc(displayLine(line.endsWith('〜') ? line : line+'〜'))}</dd></div>`).join('')}</dl></details>`;
    }).join('');
  }
  function flatHourly() {
    const snapshot=window.__ATLUNE_FLAT_HOURLY_DATA__;
    if(!snapshot)return '';
    const names={kabuki:'歌舞伎町',seibu:'西武新宿駅前'},seen=new Set();
    const valid=snapshot.schema==='ATLUNE_PACHINKO_FLAT_HOURLY_V1'&&/^\d{4}-\d{2}-\d{2}$/.test(snapshot.updated)&&typeof snapshot.premises==='string'&&snapshot.premises.length>0&&Number.isInteger(snapshot.accumulated_units)&&snapshot.accumulated_units>=snapshot.rows?.length&&Array.isArray(snapshot.rows)&&snapshot.rows.every(row=>{
      const key=row.store+':'+row.unit;
      if(!names[row.store]||!Number.isInteger(row.unit)||row.unit<1||typeof row.machine!=='string'||!row.machine||!Number.isFinite(row.median_rotation)||row.median_rotation<=0||!Number.isInteger(row.hourly_yen)||row.hourly_yen<1000||!Number.isInteger(row.n)||row.n<1||typeof row.yutime!=='boolean'||row.zero_start!==undefined&&typeof row.zero_start!=='boolean'||row.caution!==undefined&&typeof row.caution!=='string'||seen.has(key))return false;
      seen.add(key);return true;
    });
    if(!valid)return '<section class="yt-flat-hourly"><h3>平打ち時給</h3><p>更新データの確認が必要です。平打ち時給は未確認です。</p></section>';
    const order=rows=>rows.slice().sort((a,b)=>Object.keys(names).indexOf(a.store)-Object.keys(names).indexOf(b.store)||a.unit-b.unit);
    const flatNames={'PAアグネスPremium':'アグP','PA大海4SP Withアグネス・ラム':'アグ4','PA沖縄6甘':'沖縄6甘'};
    const card=row=>`<li class="yt-flat-card" data-flat-store="${row.store}" data-flat-unit="${row.unit}"${row.caution?` aria-describedby="yt-flat-caution-${row.store}-${row.unit}"`:''}><div class="yt-flat-top"><strong>${esc(names[row.store])} <span class="yt-flat-unit">${row.unit}</span>${row.caution?' <span class="yt-flat-caution-mark" aria-label="要現場確認">※</span>':''}</strong><strong class="yt-flat-value">約+${row.hourly_yen.toLocaleString('ja-JP')}円/時</strong></div><p class="yt-flat-metadata"><span class="yt-flat-model" title="${esc(row.machine)}" aria-label="${esc(row.machine)}">${esc(flatNames[row.machine]??row.machine)}</span><span>中央値 <strong>${esc(row.median_rotation)}</strong>/千円</span><span>蓄積${row.n}日</span><span>${row.yutime?(row.zero_start?'遊タイム機・平打ち0から可':'遊タイム機'):'遊タイムなし'}</span></p></li>`;
    const section=(label,rows,kind)=>`<section class="yt-flat-tier yt-flat-${kind}" data-flat-tier="${kind}"><h4>${label} <span>${rows.length}台</span></h4><ul class="yt-flat-grid">${order(rows).map(card).join('')}</ul>${order(rows).filter(row=>row.caution).map(row=>`<p class="yt-flat-caution" id="yt-flat-caution-${row.store}-${row.unit}">${row.unit} ${esc(row.caution)}</p>`).join('')}</section>`;
    return `<section class="yt-flat-hourly" aria-label="2店舗の平打ち時給"><h3>平打ち時給 <small>2店舗・${snapshot.rows.length}台</small></h3><p class="yt-flat-premises">${esc(snapshot.premises)}</p><p class="yt-flat-premises yt-flat-calculation-note">台データ履歴からの概算で、現場実測値ではありません。打つ前に千円分の回転率確認が前提です。</p><p class="yt-flat-updated">平打ち時給更新日 ${esc(snapshot.updated)} · 蓄積${esc(snapshot.accumulated_units)}台から抽出</p>${section('1,500円以上',snapshot.rows.filter(row=>row.hourly_yen>=1500),'qualified')}${section('惜しい台 · 1,000〜1,500円未満',snapshot.rows.filter(row=>row.hourly_yen<1500),'near')}</section>`;
  }
  function page() {
    return `<section class="panel yt-page"><div class="yt-heading"><h2>パチンコ</h2><button id="yt-home">ホーム</button></div><p>4パチ専用 · 遊タイム島図：時給1,500円（大）／2,500円（小）ライン · 計${data.stores.reduce((n,s)=>n+count(s),0)}台<br><small>ライン更新日 ${esc(data.updated)} · 島配置確認日 ${esc(data.layout_updated)} · 本人提供の静的データ</small></p>${flatHourly()}<h3>遊タイム島図</h3>${seaPostSupportNote()}<div class="yt-stores" role="group" aria-label="店舗切替">${data.stores.map((store,i) => `<button data-yt-store="${store.id}" aria-pressed="${i===0}">${esc(store.name)} ${count(store)}台</button>`).join('')}</div><div id="yt-floors" class="yt-floors" role="group" aria-label="階切替">${floorTabs(data.stores[0])}</div><h3 id="yt-store-title">${esc(data.stores[0].name)} · ${count(data.stores[0])}台</h3><div class="yt-legend"><span class="yt-green">〜100</span><span class="yt-lime">101〜200</span><span class="yt-yellow">201〜350</span><span class="yt-orange">351〜</span><span class="yt-unknown">― 未確定</span></div><div id="yt-islands">${islands(data.stores[0],floors(data.stores[0])[0])}</div><section class="yt-variables"><h3>海系以外 · 回転率変数表</h3><p>未確認：回転率変数表${hasDenonTarget()?'と下記の電音部高回転域参考値':''}は、今回のgain二重計上訂正表の対象外です。gain訂正の検証は未確認のため、訂正済みの台カードとは区別してください。数値は従来のまま保持しています。</p>${variables()}${hasDenonTarget()?`<p>電音部4500（ボーダー31.2）の高回転域：回転率27 → ${displayLine('444〜')}、29 → ${displayLine('429〜')}、31 → ${displayLine('410〜')}、33 → ${displayLine('389〜')}。</p>`:''}</section>${replacementNotes()}<section class="yt-notes"><h3>判断前の確認・前提</h3>${lowProbabilityNotes()}<p>表示は5刻みに丸め</p><p>ライン更新日 ${esc(data.updated)} · 島配置確認日 ${esc(data.layout_updated)}</p><p>本人提供のスマフロ実測配置。1つの島は赤帯を挟む背中合わせの左縦列と右縦列で表示し、その島ブロックを横につなげます。全体を横スクロールして辿れます。各列は元の並び順のまま上から下へつなげ、折り返しません。白い隙間は島と島の間の向かい合う列を歩く通路です。赤帯は島内の背中合わせ部分です。横島エリアは右回転して表示します。歌舞伎2Fは上辺壁列・上半分・下半分を分けて表示します。壁列は島にまとめません。電音部3164〜3166は仮図面の推定で、ライン未確認のため対象台数には加えていません。遊タイム対象台のない島は表示しません。「遊」印は遊タイム対象台です。グレーの「―」は台番未確認の位置、「…」は列台数・台番未確認を示します。位置未確認の台は別枠に表示します。</p>${data.notes.map(note => `<p>${esc(note)}</p>`).join('')}</section></section>`;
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
  window.__SLOPRO_YUTIME__ = Object.freeze({page,bind,islands,shade,displayBorders,flatHourly,entry:()=>`<button id="open-pachinko" class="store-entry"><strong>パチンコ</strong><span>遊タイム · 歌舞伎町${count(data.stores[0])}台／西武新宿駅前${count(data.stores[1])}台 · 平打ち時給</span></button>`});
})();
