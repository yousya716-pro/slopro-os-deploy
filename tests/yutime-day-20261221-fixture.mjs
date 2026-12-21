import{readFileSync}from'node:fs';
export const day21Review=JSON.parse(readFileSync(new URL('./fixtures/yutime-median-lines-20261221.json',import.meta.url),'utf8'));
export function restoreBeforeDay21(data){for(const c of day21Review.changes){const r=data.stores.flatMap(s=>s.rows).find(r=>r.store===c.store&&r.unit===c.unit&&r.target);Object.assign(r,c.before);}data.updated=day21Review.prior_updated;data.low_probability_annotation=structuredClone(day21Review.prior_annotation);return data;}
