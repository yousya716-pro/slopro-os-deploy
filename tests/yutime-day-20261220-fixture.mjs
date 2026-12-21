import{restoreBeforeDay21}from'./yutime-day-20261221-fixture.mjs';
import{readFileSync}from'node:fs';
export const dayReview=JSON.parse(readFileSync(new URL('./fixtures/yutime-median-lines-20261220.json',import.meta.url),'utf8'));
export function restoreBeforeDay20(data){restoreBeforeDay21(data);for(const c of dayReview.changes){const r=data.stores.flatMap(s=>s.rows).find(r=>r.store===c.store&&r.unit===c.unit&&r.target);Object.assign(r,c.before);}data.updated=dayReview.prior_updated;if(dayReview.prior_annotation)data.low_probability_annotation=structuredClone(dayReview.prior_annotation);return data;}
