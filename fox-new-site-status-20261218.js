// The server verifies stable model identity and the new official locator.
(()=>{'use strict';
 const targets=window.__SLOPRO_ALL_TARGETS__;if(!targets)return;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const state=m=>m?.source_details?.site_migration;
 const original=targets.render;
 targets.render=(model,...args)=>{
  const html=original(model,...args),site=state(model);if(!html||!site||site.schema!=='FOX_NEW_SITE_DISPLAY_V1')return html;
  try{const u=new URL(site.article_url);if(u.protocol!=='https:'||u.hostname!=='suropurokitsune.com'||u.username||u.password||u.port||u.search||u.hash||!/^\/20\d{2}\/\d{2}\/\d{2}\/[^/]+\/$/.test(u.pathname))return html;}catch{return html;}
  const verified=site.status==='OFFICIAL_LINK_REREAD_VERIFIED'&&site.official_sheet_link_verified===true;
  const ownerVerified=site.status==='OWNER_CONFIRMED_LINK'&&site.owner_sheet_link_verified===true&&site.verification_basis==='OWNER_CSV_OFFICIAL_LINK_CONFIRMATION';
  const text=ownerVerified?'本人が新サイトの保護ページで確認したシートURLから本文を保存・読戻し済みです。取得側での認証・公式ページ再読取とは区別しています。':verified?'新サイトの公式記事・保護ページからシートを再確認し、本文を保存・読戻し済みです。':'新サイト移行による再取得待ちです。表示中の本文は保存済みデータで、最新性は未確認です。';
  return '<aside class="fox-new-site-status" role="note"><strong>'+ (ownerVerified?'新シート本文保存済み（本人リンク確認）':verified?'新サイト確認済み':'新サイト再取得待ち')+'</strong><p>'+text+'</p><a href="'+escape(site.article_url)+'" target="_blank" rel="noopener noreferrer">新サイトの公式記事</a></aside>'+html;
 };
 const label=targets.statusLabel;
 if(typeof label==='function')targets.statusLabel=model=>{const value=label(model),site=state(model);return site?.status==='REACQUISITION_REQUIRED'?value+'・新サイト再取得待ち':value;};
})();
