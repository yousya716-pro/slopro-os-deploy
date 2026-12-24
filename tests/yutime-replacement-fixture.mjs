import{restoreBeforeDay24}from'./yutime-day-20261224-fixture.mjs';
import{restoreBeforeDay23}from'./yutime-day-20261223-fixture.mjs';
import{readFileSync}from'node:fs';
const review=JSON.parse(readFileSync(new URL('./fixtures/pachinko-kabuki-replacements-20261221.json',import.meta.url),'utf8'));
export function restoreBeforeReplacement(data){restoreBeforeDay24(data);restoreBeforeDay23(data);if(!data.installation_replacements)return data;const store=data.stores.find(s=>s.id==='kabuki');for(const row of review.previous_rows){const i=store.rows.findIndex(r=>r.unit===row.unit);store.rows[i]=JSON.parse(JSON.stringify(row));}delete data.installation_replacements;return data;}
