// A future collector supplies a candidate JSON; validation never fetches providers or writes Source.
import{readFileSync}from'node:fs';import vm from'node:vm';import{fileURLToPath}from'node:url';
const root=new URL('../',import.meta.url),box=vm.createContext({Intl,Date});
vm.runInContext(readFileSync(new URL('late-start-borders-20261210.js',root),'utf8'),box);
const path=process.argv[2]??fileURLToPath(new URL('late-start-borders-current.json',root)),raw=readFileSync(path,'utf8');
if(raw.length>1000000)throw Error('LATE_BORDER_SIZE_UNVERIFIED');
const doc=JSON.parse(raw);box.__SLOPRO_LATE_START__.validate(doc);
console.log(JSON.stringify({schema:doc.schema,sequence:doc.sequence,revision:doc.revision,models:doc.models.length,conditions:doc.models.reduce((n,m)=>n+m.rows.length,0),validated:true,provider_requests:0,source_writes:0}));
