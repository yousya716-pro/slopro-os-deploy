"""Offline candidate preparation only: no network, claims, Source or publication."""
import argparse,collections,csv,datetime as dt,hashlib,json,re,unicodedata
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
JST=dt.timezone(dt.timedelta(hours=9));UTC=dt.timezone.utc
INV={'store_id','observed_at_jst','source_url','provider_machine_id','machine_name','installed_count','lending','evidence_file'}
POS={'store_id','observed_at_jst','source_url','floor_map_url','unit','provider_machine_id','machine_name','floor_id','lending','evidence_file','evidence_position','source_updated_on'}
class Hold(ValueError):pass
def norm(s):return ''.join(unicodedata.normalize('NFKC',s).casefold().split())
def read_csv(path,fields):
 if path.stat().st_size>2_000_000:raise Hold('INPUT_TOO_LARGE')
 with path.open(encoding='utf-8-sig',newline='')as f:
  reader=csv.DictReader(f)
  if set(reader.fieldnames or [])!=fields:raise Hold('CSV_COLUMNS_UNVERIFIED')
  rows=list(reader)
 if len(rows)>2500 or any(None in r or any(v is None for v in r.values())for r in rows):raise Hold('CSV_STRUCTURE_UNVERIFIED')
 return rows
def stamp(value,now):
 try:t=dt.datetime.fromisoformat(value)
 except ValueError:raise Hold('OBSERVED_TIME_UNVERIFIED')
 if t.utcoffset()!=dt.timedelta(hours=9)or t>now or now-t>dt.timedelta(hours=27):raise Hold('OBSERVED_TIME_STALE_OR_UNVERIFIED')
 return t

def prepare(store,inventory,placements,rule,shop,evidence_dir,now):
 inv=[r for r in inventory if r['store_id']==store];rows=[r for r in placements if r['store_id']==store]
 if not inv or not rows:raise Hold('STORE_INPUT_MISSING')
 times=[];proof={}
 for r in inv+rows:
  if r['source_url']!=shop or r['lending']!='1000円/46枚':raise Hold('SHOP_OR_LENDING_UNVERIFIED')
  times.append(stamp(r['observed_at_jst'],now));name=r['machine_name']
  if not name or len(name)>160 or any(c in name for c in '\r\n')or re.search(r'https?://|bearer |cookie:|password|authorization:',name,re.I):raise Hold('MACHINE_NAME_UNVERIFIED')
  f=r['evidence_file']
  if not re.fullmatch(r'[A-Za-z0-9_-]+\.(?:png|jpg|jpeg|pdf)',f):raise Hold('EVIDENCE_FILENAME_UNVERIFIED')
  p=evidence_dir/f
  if not p.is_file()or p.is_symlink()or not 0<p.stat().st_size<=10_000_000:raise Hold('EVIDENCE_MISSING_OR_UNVERIFIED')
  raw=p.read_bytes()
  if not (raw.startswith(b'%PDF-')or raw.startswith(b'\x89PNG\r\n\x1a\n')or raw.startswith(b'\xff\xd8\xff')):raise Hold('EVIDENCE_FORMAT_UNVERIFIED')
  proof[f]=hashlib.sha256(raw).hexdigest()
 if max(times)-min(times)>dt.timedelta(minutes=30):raise Hold('CAPTURE_WINDOW_MISMATCH')
 by_name={};expected=collections.Counter()
 for r in inv:
  key=norm(r['machine_name']);mid=r['provider_machine_id']
  if key in by_name or not re.fullmatch(r'[1-9]\d{0,3}',r['installed_count'])or mid and not re.fullmatch(r'[1-9]\d{0,7}',mid):raise Hold('INVENTORY_IDENTITY_UNVERIFIED')
  by_name[key]=r;expected[key]=int(r['installed_count'])
 if sum(expected.values())!=len(rule['expected_numbers']):raise Hold('INVENTORY_CAPACITY_CHANGED_REVIEW_REQUIRED')
 nums=[r['unit']for r in rows]
 if len(nums)!=len(set(nums))or set(nums)!=set(rule['expected_numbers']):raise Hold('NUMBER_SET_INCOMPLETE_OR_CHANGED')
 allowed_floors=set(rule.get('number_floors',{}).values())or {'1F','2F'}
 clean=[];observed=collections.Counter();unknown_floors=0
 for r in rows:
  key=norm(r['machine_name']);m=by_name.get(key)
  if not m or r['provider_machine_id']!=m['provider_machine_id']:raise Hold('MACHINE_IDENTITY_UNVERIFIED')
  u=urlsplit(r['floor_map_url'])
  if u.scheme!='https'or u.netloc!='www.p-world.co.jp'or not re.fullmatch(r'/hall/floor_maps/[a-f0-9]{12}',u.path)or u.query or u.fragment:raise Hold('FLOOR_MAP_URL_UNVERIFIED')
  if len(r['evidence_position'])>120 or not r['evidence_position']:raise Hold('EVIDENCE_POSITION_UNVERIFIED')
  updated=r['source_updated_on']
  if updated:
   try:date=dt.date.fromisoformat(updated)
   except ValueError:raise Hold('SOURCE_DATE_UNVERIFIED')
   if date>now.astimezone(JST).date():raise Hold('SOURCE_DATE_UNVERIFIED')
  floor=r['floor_id']
  if floor=='未確認' or not floor:floor=None;unknown_floors+=1
  elif floor not in allowed_floors:raise Hold('NEW_FLOOR_REVIEW_REQUIRED')
  observed[key]+=1
  clean.append({'number':r['unit'],'public_name':r['machine_name'],'provider_machine_id':r['provider_machine_id']or None,'floor_id':floor,'floor_map_url':r['floor_map_url'],'evidence_file':r['evidence_file'],'evidence_position':r['evidence_position'],'source_updated_on':updated or None})
 if observed!=expected:raise Hold('MACHINE_COUNTS_MISMATCH')
 clean.sort(key=lambda r:int(r['number']))
 return {'store_id':store,'status':'CANDIDATE_REQUIRES_VISUAL_EVIDENCE_REVIEW','acquisition_mode':'OWNER_BROWSER_HANDOFF','automatic_acquisition_verified':False,'current_on_site_verified':False,'evidence_reviewed':False,'source_url':shop,'captured_from_utc':min(times).astimezone(UTC).isoformat(),'captured_until_utc':max(times).astimezone(UTC).isoformat(),'number_count':len(clean),'unknown_floor_count':unknown_floors,'evidence_sha256':proof,'identity_sha256':hashlib.sha256(json.dumps(clean,sort_keys=True,ensure_ascii=False).encode()).hexdigest(),'rows':clean}
def main():
 p=argparse.ArgumentParser();p.add_argument('--inventory',type=Path,required=True);p.add_argument('--placements',type=Path,required=True);p.add_argument('--evidence-dir',type=Path,required=True);p.add_argument('--output',type=Path,required=True);args=p.parse_args()
 if args.output.exists() or args.output.suffix!='.json' or args.output.resolve().is_relative_to(ROOT):raise Hold('OUTPUT_SCOPE_UNVERIFIED')
 inventory=read_csv(args.inventory,INV);placements=read_csv(args.placements,POS)
 rules=json.loads((ROOT/'scripts/store-number-sources.json').read_text())['stores'];shops={r['store_id']:r['url']for r in json.loads((ROOT/'scripts/store-installation-sources.json').read_text())['stores']};requested={r['store_id']for r in inventory+placements}
 if not requested or not requested<=set(shops):raise Hold('STORE_SCOPE_UNVERIFIED')
 out={'schema':'ATLUNE_OWNER_PLACEMENT_CANDIDATES_V1','prepared_at_utc':dt.datetime.now(UTC).isoformat(),'publication_performed':False,'source_writes':0,'automatic_status_changed':False,'stores':[]}
 for store in sorted(requested):
  try:item=prepare(store,inventory,placements,next(r for r in rules if r['store_id']==store),shops[store],args.evidence_dir,dt.datetime.now(UTC))
  except Hold as e:item={'store_id':store,'status':'HELD','reason':str(e)}
  except OSError:item={'store_id':store,'status':'HELD','reason':'EVIDENCE_READ_UNVERIFIED'}
  out['stores'].append(item)
 raw=json.dumps(out,ensure_ascii=False,indent=2)+'\n'
 with args.output.open('x') as f:f.write(raw)
 if args.output.read_text()!=raw:raise Hold('CANDIDATE_READBACK_UNVERIFIED')
 print(json.dumps({'candidate_count':sum(s['status']!='HELD'for s in out['stores']),'held_count':sum(s['status']=='HELD'for s in out['stores']),'publication_performed':False,'automatic_status_changed':False}))
 return 1 if any(s['status']=='HELD'for s in out['stores'])else 0
if __name__=='__main__':
 try:raise SystemExit(main())
 except (Hold,OSError,csv.Error):print(json.dumps({'status':'HANDOFF_INPUT_UNVERIFIED','publication_performed':False}));raise SystemExit(2)
