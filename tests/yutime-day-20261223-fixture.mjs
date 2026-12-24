import{restoreBeforeDay24}from'./yutime-day-20261224-fixture.mjs';
import{readFileSync}from'node:fs';
export const day23Review=JSON.parse(readFileSync(new URL('./fixtures/pachinko-lines-20261223.json',import.meta.url),'utf8'));
export function restoreBeforeDay23(data){restoreBeforeDay24(data);for(const c of day23Review.changes){const r=data.stores.flatMap(s=>s.rows).find(r=>r.store===c.store&&r.unit===c.unit);Object.assign(r,c.before);}data.updated=day23Review.prior_updated;data.notes=structuredClone(day23Review.prior_notes);data.low_probability_annotation=structuredClone(day23Review.prior_annotation);return data;}
