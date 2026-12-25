import{restoreBeforeDay25}from'./yutime-day-20261225-fixture.mjs';
import{readFileSync}from'node:fs';
export const day24Review=JSON.parse(readFileSync(new URL('./fixtures/pachinko-lines-20261224.json',import.meta.url),'utf8'));
export function restoreBeforeDay24(data){restoreBeforeDay25(data);for(const c of [...day24Review.changes,...day24Review.case_metadata_changes]){const s=data.stores.find(s=>s.id===c.store),i=s.rows.findIndex(r=>r.unit===c.unit);s.rows[i]=structuredClone(c.before);}data.updated=day24Review.prior_updated;data.low_probability_annotation=structuredClone(day24Review.prior_annotation);return data;}
