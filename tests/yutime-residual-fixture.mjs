import{restoreBeforeDay20}from'./yutime-day-20261220-fixture.mjs';
import{readFileSync}from'node:fs';
export const residualReview=JSON.parse(readFileSync(new URL('./fixtures/yutime-residual-confirmation-20261219.json',import.meta.url),'utf8'));
export function restorePriorResidual(data){restoreBeforeDay20(data);data.low_probability_annotation=structuredClone(residualReview.prior_annotation);return data;}
