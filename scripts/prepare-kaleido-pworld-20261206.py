"""Offline owner-extraction reconciliation. No network, Source writes or seat-number invention."""
import collections,csv,hashlib,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
rows=list(csv.DictReader((ROOT/'data/installation-evidence/kaleido-pworld-20261206.tsv').open(),delimiter='\t'))
assert len(rows)==77 and [int(r['row'])for r in rows]==list(range(1,78))
assert sum(int(r['count'])for r in rows)==242
islands=json.loads((ROOT/'data/installation-evidence/kaleido-islands-20261206.json').read_text())
floors=collections.defaultdict(set);small=collections.Counter();big=set()
for island in islands['islands']:
 for entry in island['entries']:
  k=entry['public_key'];floors[k].add(island['floor_id'])
  if entry['count'] is None:big.add(k)
  else:small[k]+=entry['count']
counts=collections.Counter()
for row in rows:counts[row['public_key']]+=int(row['count'])
assert set(floors)==set(counts) and all(len(f)==1 for f in floors.values())
assert all(small[k]==n for k,n in counts.items() if k not in big)
old=json.loads((ROOT/'data/installation-evidence/kaleido-identity-basis-20261206.json').read_text())
bridge="""const fs=require('node:fs'),vm=require('node:vm'),box=vm.createContext({});vm.runInContext(fs.readFileSync('installation-model-bindings-20261203.js','utf8'),box);const api=box.__SLOPRO_INSTALLATION_BINDINGS__,store=JSON.parse(fs.readFileSync(0,'utf8'));const models=[...new Map([...store.models.filter(m=>m.machine_index!==null),...api.approved,...api.scopedApprovals].map(m=>[m.machine_index,m])).values()];process.stdout.write(JSON.stringify(api.resolveFeed({schema:'SLOPRO_OTHER_STORE_NUMBER_FLOORS_V1',stores:[store]},models).stores[0].models));"""
resolved=json.loads(subprocess.run(['node','-e',bridge],input=json.dumps(old),cwd=ROOT,text=True,capture_output=True,check=True).stdout)
by_key={m['public_name']:m for m in resolved};models=[]
for key,n in counts.items():
 m=by_key[key];assert m['machine_index'] is not None
 models.append({'public_key':key,'machine_index':m['machine_index'],'model_id':m['model_id'],'provider_name':next(r['machine_name']for r in rows if r['public_key']==key),'installed_count':n,'floor_id':next(iter(floors[key])),'table_rows':[int(r['row'])for r in rows if r['public_key']==key]})
assert len(models)==76 and sum(m['installed_count']for m in models if m['floor_id']=='1F')==19
value={'schema':'SLOPRO_KALEIDO_PWORLD_OWNER_PLACEMENT_V1','store_id':'kaleido_shinjuku','owner_observed_on':'2026-12-06','store_page_updated_on':'2026-12-04','floor_map_updated_on':None,'source_url':'https://www.p-world.co.jp/tokyo/kaleido.htm','verification_basis':'OWNER_ATTESTED','official_page_machine_verified':False,'number_floor_verified':False,'adopted_count':242,'basic_information_count':240,'pachinko_count':226,'floor_counts':{'1F':19,'2F':223},'models':models,'evidence_sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest()for p in [ROOT/'data/installation-evidence/kaleido-pworld-20261206.tsv',ROOT/'data/installation-evidence/kaleido-islands-20261206.json']}}
text=json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'))
(ROOT/'kaleido-pworld-placement-20261206.json').write_text(text+'\n')
(ROOT/'kaleido-pworld-data-20261206.js').write_text('// Owner-attested public installation metadata; generated offline, no Source body.\n'+'globalThis.__SLOPRO_KALEIDO_PWORLD_DATA__='+text+';\n')
print(json.dumps({'rows':77,'models':76,'adopted':242,'basic_information':240,'floor_counts':value['floor_counts'],'number_floor_verified':False}))
