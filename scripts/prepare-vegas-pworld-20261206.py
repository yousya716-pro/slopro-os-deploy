"""Reproduce owner-supplied P-WORLD placement without network or Source access."""
import collections,csv,datetime as dt,hashlib,json,unicodedata,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def norm(x):return ''.join(unicodedata.normalize('NFKC',x).lower().split())
def expand():
 rows=[]
 for r in csv.DictReader((ROOT/'data/installation-evidence/vegas-pworld-20261206.tsv').open(),delimiter='\t'):
  assert r['floor'] in {'1F','B1F','B2F','B3F'} and r['lending'] in {'46','178'}
  for part in r['numbers'].split(','):
   b=list(map(int,part.split('-')));assert 1<=len(b)<=2 and 0<b[0]<=b[-1]<10000
   for n in range(b[0],b[-1]+1):rows.append({'number':str(n),'floor_id':r['floor'],'lending':r['lending'],'name':r['machine_name']})
 assert len(rows)==len({r['number']for r in rows})==517
 assert collections.Counter(r['floor_id']for r in rows)=={'1F':24,'B1F':132,'B2F':182,'B3F':179}
 assert collections.Counter(r['lending']for r in rows)=={'46':446,'178':71}
 assert all(r['floor_id']=='B3F' for r in rows if r['lending']=='178')
 return rows
if __name__=='__main__':
 rows=expand();basis=json.loads((ROOT/'data/installation-evidence/vegas-pworld-identity-basis-20261206.json').read_text())
 models=collections.defaultdict(list);by_number={n['number']:m for m in basis['models'] for n in m['numbers']}
 for row in rows:
  if row['lending']!='46':continue
  canonical=basis['reviewed_labels'][row['name']]
  assert canonical==by_number[row['number']]['public_name'],row['number']
  old=by_number[row['number']];assert any(n=={'number':row['number'],'floor_id':row['floor_id']}for n in old['numbers'])
  models[canonical].append({'number':row['number'],'floor_id':row['floor_id']})
 groups=[{'public_name':m['public_name'],'machine_index':m['machine_index'],'model_id':m['model_id'],'numbers':models[m['public_name']]}for m in basis['models']]
 assert len(groups)==122 and sum(len(m['numbers'])for m in groups)==446
 # Materialize already approved installation identities. Never invent a model,
 # introduce a global alias, or replace an existing assigned product.
 bridge="""const fs=require('node:fs'),vm=require('node:vm');const box=vm.createContext({});vm.runInContext(fs.readFileSync('installation-model-bindings-20261203.js','utf8'),box);const api=box.__SLOPRO_INSTALLATION_BINDINGS__;const models=JSON.parse(fs.readFileSync(0,'utf8'));const feed={schema:'SLOPRO_VEGAS_PWORLD_OWNER_EXTRACT_V1',store_id:'shinjuku_southeast',models};const resolved=api.resolveFeed(feed,api.approved);process.stdout.write(JSON.stringify(resolved.models));"""
 groups=json.loads(subprocess.run(['node','-e',bridge],input=json.dumps(groups),cwd=ROOT,text=True,capture_output=True,check=True).stdout)
 assert all(m['machine_index'] is not None and m['model_id'] is not None for m in groups)

 p=ROOT/'vegas-number-floor-current.json';existing=json.loads(p.read_text())
 checked=existing['checked_at_utc'] if existing.get('schema')=='SLOPRO_VEGAS_PWORLD_OWNER_EXTRACT_V1' else dt.datetime.now(dt.timezone.utc).isoformat()
 value={'schema':'SLOPRO_VEGAS_PWORLD_OWNER_EXTRACT_V1','store_id':'shinjuku_southeast','provider':'P_WORLD_OWNER_EXTRACT','scope':'46_OWNER_NUMBER_REFERENCE','report_date':None,'checked_at_utc':checked,'source_url':'https://www.p-world.co.jp/hall/floor_maps/59fe32fbf86d','number_count':446,'models':groups,'current_on_site_verified':False,
 'evidence':{'verification_basis':'OWNER_ATTESTED','official_page_machine_verified':False,'owner_observed_on':'2026-12-06','store_page_url':'https://www.p-world.co.jp/tokyo/vegas-shinjuku.htm','store_page_updated_on':'2026-12-05','floor_map_updated_on':None,'lending':'1000円/46枚','all_slot_count':517,'excluded_low_lending_count':71,'pachinko_count':329,'slot_floor_counts':{'1F':24,'B1F':132,'B2F':182,'B3F':179},'pachinko_floor_counts':{'1F':104,'2F':225},'owner_resolved_numbers':{'405':'TEXT_NUMBER_MISSING_OWNER_CONFIRMED_SEVEN_POSITIONS_AND_STORE_COUNT'},'provider_floor_label_notes':{'B1F':'選択肢名はB1Fパチンコ。本人確認では46枚貸しスロット132台、パチンコ0台。'},'extraction_sha256':hashlib.sha256((ROOT/'data/installation-evidence/vegas-pworld-20261206.tsv').read_bytes()).hexdigest()}}
 p.write_text(json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n')
 print(json.dumps({'slot_count':517,'published_46_count':446,'excluded_178_count':71,'groups':122,'floor_map_updated_on':None,'owner_resolved_numbers':['405']}))
