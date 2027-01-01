// Public NEWS observations only. No Source identity, threshold, count or body is created.
(()=>{'use strict';
 const api=window.__SLOPRO_ALL_TARGETS__;if(!api?.index)return;
 const entries=[
  {name:'LハイハイシオサイRe',alias:'ハイハイシオサイ ハイシオ',sample:'100万G',newsDate:'2027-01-01',ownerCheckedAt:'2027-01-02T08:03:00+09:00',update:'採点狙い目動画公開',verification:'OWNER_NEWS_OBSERVATION',url:'https://suropurokitsune.com/2026/12/16/l%e3%83%8f%e3%82%a4%e3%83%8f%e3%82%a4%e3%82%b7%e3%82%aa%e3%82%b5%e3%82%a4re/',status:'本文未確認・狙い目値は維持',sheet:'1OIGNvp7rmLX0L32n4Fzh2gXKItvGLhwzl-6s_7UAqgQ',sheetLabel:'登録済みSheet',video:'https://www.youtube.com/watch?v=X8Pl6daFMBM'},
  {name:'Lブルーリフレクション帝',alias:'ブルリフ',sample:'110万G',url:'https://suropurokitsune.com/2026/12/24/l%e3%83%96%e3%83%ab%e3%83%bc%e3%83%aa%e3%83%95%e3%83%ac%e3%82%af%e3%82%b7%e3%83%a7%e3%83%b3%e5%b8%9d/',status:'新Sheet URL待ち・本文未取得'},
  {name:'L魔女と野獣',alias:'魔女',sample:'200万G',url:'https://suropurokitsune.com/2026/12/23/l%e9%ad%94%e5%a5%b3%e3%81%a8%e9%87%8e%e7%8d%a3/',status:'新Sheet URL待ち・本文未取得'},
  {name:'L牙狼 闇を照らす者',alias:'牙狼 ガロ',sample:'1700万G',url:'https://suropurokitsune.com/2026/12/16/l%e7%89%99%e7%8b%bc-%e9%97%87%e3%82%92%e7%85%a7%e3%82%89%e3%81%99%e8%80%85/',status:'メモ更新を確認・本文の検証待ち',sheet:'13n108XcxCwo661ytBmrSjBcxq9-GhU3WKQdxytVrWH4'},
  {name:'Lバジリスク ～甲賀忍法帖～Ⅳ',alias:'バジリスク4 バジリスクIV',sample:'2600万G',url:'https://suropurokitsune.com/2026/12/22/l%e3%83%90%e3%82%b8%e3%83%aa%e3%82%b9%e3%82%af-%ef%bd%9e%e7%94%b2%e8%b3%80%e5%bf%8d%e6%b3%95%e5%b8%96%ef%bd%9e%e2%85%b3/',status:'表更新を確認・本文未取得',sheet:'1gXJLIhPBAu49cXhyx7nej6BUbuby4ucVx2Ex3IOserA'}
 ];
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[\s～~・･_-]/g,'');
 const article=e=>e.url;
 function render(){return '<section class="fox-news-status" aria-label="狐NEWSの反映状況"><h3>狐NEWSの反映状況</h3><p>記事・動画の更新と、狙い目値の反映状況を分けて表示します。</p><div class="fox-news-status-grid">'+entries.map(e=>'<article data-fox-news-name="'+esc(e.name)+'" data-fox-news-search="'+esc(normalize(e.name+' '+e.alias))+'"><strong>'+esc(e.name)+'</strong>'+(e.newsDate?'<span>'+esc(e.newsDate)+' NEWS・'+esc(e.update)+'（本人確認）</span>':'')+'<span>'+esc(e.sample)+'・'+esc(e.status)+'</span><nav><a href="'+esc(article(e))+'" target="_blank" rel="noopener noreferrer">公式記事</a>'+(e.video?' <a href="'+esc(e.video)+'" target="_blank" rel="noopener noreferrer">動画（メンバー限定）</a>':'')+(e.sheet?' <a href="https://docs.google.com/spreadsheets/d/'+e.sheet+'/edit" target="_blank" rel="noopener noreferrer">'+esc(e.sheetLabel||'新Sheet')+'</a>':'')+'</nav></article>').join('')+'</div></section>';}
 const original=api.index;api.index=function(...args){return original.apply(this,args).replace('<input id="at-search"',render()+'<input id="at-search"');};
 const bind=api.bindSearch;api.bindSearch=function(...args){const result=bind.apply(this,args),input=document.querySelector('#at-search');if(input){const previous=input.oninput;input.oninput=function(...event){previous?.apply(this,event);const q=normalize(input.value);document.querySelectorAll('[data-fox-news-search]').forEach(card=>card.hidden=!card.dataset.foxNewsSearch.includes(q));};}return result;};
 window.__ATLUNE_FOX_NEWS_STATUS__={entries,render,source_updates:0};
})();
