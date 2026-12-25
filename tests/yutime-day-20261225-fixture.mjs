import{readFileSync}from'node:fs';
export const day25Review=JSON.parse(readFileSync(new URL('./fixtures/pachinko-lines-20261225.json',import.meta.url),'utf8'));
export function restoreBeforeDay25(data){if(data.updated!=='2026-12-25')return data;for(const c of day25Review.changes){const s=data.stores.find(s=>s.id===c.store),i=s.rows.findIndex(r=>r.unit===c.unit);s.rows[i]=structuredClone(c.before);}data.updated=day25Review.prior_updated;data.low_probability_annotation=structuredClone(day25Review.prior_annotation);return data;}
