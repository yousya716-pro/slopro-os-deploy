import{readFileSync}from'node:fs';
export const review=JSON.parse(readFileSync(new URL('./fixtures/yutime-median-lines-20261219.json',import.meta.url),'utf8'));
export function restorePriorMedian(data){for(const c of review.changes){const r=data.stores.flatMap(s=>s.rows).find(r=>r.store===c.store&&r.unit===c.unit&&r.target);Object.assign(r,c.before);}data.notes=structuredClone(review.prior_notes);return data;}
