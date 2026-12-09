"""Bounded public identities only. Game results are discarded in RAM."""
import base64,datetime as dt,hashlib,json,os,re,subprocess,sys,time,urllib.request,urllib.error
from pathlib import Path
from bs4 import BeautifulSoup
REPO='yousya716-pro/slopro-os-deploy';UTC=dt.timezone.utc;JST=dt.timezone(dt.timedelta(hours=9))
FEED='store-number-identities-current.json';HEALTH='store-number-identity-health-current.json'
SAVED_INPUT_SHA256='97cf1b3125cf6b6f0a881331388b456fb51578d9bbd273f23df6cc57503c8d44'
def api(path,body=None):
 args=['gh','api','repos/'+REPO+('/'+path if path else '')]
 if body is not None:args+=['--method','PUT','--input','-']
 r=subprocess.run(args,input=json.dumps(body).encode()if body is not None else None,capture_output=True,timeout=45)
 if r.returncode:
  if body is None and b'HTTP 404'in r.stderr:return None
  raise ValueError('NUMBER_METADATA_CAS_OR_CONNECTION_UNVERIFIED')
 return json.loads(r.stdout)
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):raise ValueError('NUMBER_PROVIDER_REDIRECT_UNVERIFIED')
def get(url):
 if not re.fullmatch(r'https://slot-data\.com/(?:api/)?halls/\d+/results/\d{4}-\d{2}-\d{2}',url):raise ValueError('NUMBER_PROVIDER_URL_UNVERIFIED')
 with urllib.request.build_opener(NoRedirect()).open(url,timeout=25)as r:
  raw=r.read(3000001)
  if r.status!=200 or len(raw)>3000000:raise ValueError('NUMBER_PROVIDER_RESPONSE_UNVERIFIED')
  return raw
def parse(page,raw,rule,date,now):
 node=BeautifulSoup(page,'html.parser').find('script',id='__NEXT_DATA__')
 if not node:raise ValueError('NUMBER_REPORT_STRUCTURE_UNVERIFIED')
 p=json.loads(node.string)['props']['pageProps']['data'];rows=json.loads(raw)
 if p['hallId']!=rule['hall_id']or p['date']!=date or p['unitCount']!=len(rule['expected_numbers'])or not isinstance(rows,list):raise ValueError('NUMBER_REPORT_IDENTITY_UNVERIFIED')
 clean=[];groups={}
 for row in rows:
  n=str(row['unitId']);name=row['modelName'];mid=row['modelId']
  if not re.fullmatch('[1-9][0-9]*',n)or not isinstance(name,str)or not 0<len(name)<=240 or type(mid)is not int:raise ValueError('NUMBER_ROW_UNVERIFIED')
  clean.append({'number':n,'provider_model_id':mid,'public_name':name,'floor_id':rule['number_floors'].get(n)})
  groups[mid]=groups.get(mid,0)+1
 nums=[r['number']for r in clean]
 if len(nums)!=len(set(nums))or set(nums)!=set(rule['expected_numbers']):raise ValueError('NUMBER_SET_UNVERIFIED')
 ordinary={m['modelId']:m['unitCount']for m in p['models']if m['modelId']!=1}
 if any(groups.get(k)!=v for k,v in ordinary.items()):raise ValueError('NUMBER_MODEL_COUNT_UNVERIFIED')
 if sum(v for k,v in groups.items()if k not in ordinary)!=next((m['unitCount']for m in p['models']if m['modelId']==1),0):raise ValueError('NUMBER_VARIETY_COUNT_UNVERIFIED')
 return {'store_id':rule['store_id'],'provider':'SLOT_DATA','report_date':date,'checked_at_utc':now.isoformat(),'source_url':f"https://slot-data.com/halls/{rule['hall_id']}/results/{date}",'number_count':len(clean),'number_floor_verified':bool(rule['number_floors']),'floor_evidence_date':rule['floor_evidence_date'],'current_on_site_verified':False,'rows':clean,'identity_sha256':hashlib.sha256(json.dumps(clean,sort_keys=True,ensure_ascii=False).encode()).hexdigest()}
def load(path,schema):
 obj=api('contents/'+path+'?ref=main')
 value=json.loads(base64.b64decode(obj['content']))if obj else {'schema':schema,'stores':[]}
 if value.get('schema')!=schema:raise ValueError('NUMBER_STATE_UNVERIFIED')
 return obj,value
def save(path,value,prior):
 if path not in {FEED,HEALTH}:raise ValueError('NUMBER_PUBLICATION_SCOPE_UNVERIFIED')
 raw=(json.dumps(value,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n').encode()
 body={'branch':'main','message':'Refresh bounded daily public number identities','content':base64.b64encode(raw).decode()}
 if prior:body['sha']=prior['sha']
 api('contents/'+path,body)
 check=api('contents/'+path+'?ref=main')
 if not check or base64.b64decode(check['content'])!=raw:raise ValueError('NUMBER_PUBLICATION_READBACK_UNVERIFIED')
 return check
def validated_saved(raw,rules,now):
 if hashlib.sha256(raw).hexdigest()!=SAVED_INPUT_SHA256:raise ValueError('SAVED_NUMBER_CAPTURE_HASH_UNVERIFIED')
 d=json.loads(raw)
 if d.get('schema')!='SLOPRO_STORE_NUMBER_IDENTITIES_V1'or len(d.get('stores',[]))!=3:raise ValueError('SAVED_NUMBER_CAPTURE_SCOPE_UNVERIFIED')
 seen=set()
 for s in d['stores']:
  rule=next((r for r in rules if r['store_id']==s['store_id']),None)
  if not rule or not rule['hall_id']or s['store_id']in seen:raise ValueError('SAVED_NUMBER_STORE_UNVERIFIED')
  seen.add(s['store_id']);t=dt.datetime.fromisoformat(s['checked_at_utc']);date=dt.date.fromisoformat(s['report_date'])
  if t.tzinfo is None or t>now or now-t>dt.timedelta(hours=27)or date>now.astimezone(JST).date()or (now.astimezone(JST).date()-date).days>2:raise ValueError('SAVED_NUMBER_CAPTURE_STALE')
  if s['source_url']!=f"https://slot-data.com/halls/{rule['hall_id']}/results/{s['report_date']}"or s.get('current_on_site_verified')is not False or s['number_floor_verified']is not bool(rule['number_floors']):raise ValueError('SAVED_NUMBER_PROVENANCE_UNVERIFIED')
  rows=s['rows'];nums=[r['number']for r in rows]
  if s['number_count']!=len(nums)or len(nums)!=len(set(nums))or set(nums)!=set(rule['expected_numbers']):raise ValueError('SAVED_NUMBER_SET_UNVERIFIED')
  if any(set(r)!={'number','public_name','provider_model_id','floor_id'}or r['floor_id']!=rule['number_floors'].get(r['number'])for r in rows):raise ValueError('SAVED_NUMBER_ROW_UNVERIFIED')
  if hashlib.sha256(json.dumps(rows,sort_keys=True,ensure_ascii=False).encode()).hexdigest()!=s['identity_sha256']:raise ValueError('SAVED_NUMBER_IDENTITY_HASH_UNVERIFIED')
 return d
def publish_saved():
 if os.environ.get('GITHUB_REPOSITORY')!=REPO or os.environ.get('GITHUB_REF')!='refs/heads/main':raise ValueError('NUMBER_JOB_SCOPE_UNVERIFIED')
 repo=api('')
 if repo.get('id')!=1368731652 or repo.get('private')is not False:raise ValueError('NUMBER_REPOSITORY_UNVERIFIED')
 rules=json.loads(Path(__file__).with_name('store-number-sources.json').read_text())['stores'];now=dt.datetime.now(UTC)
 doc=validated_saved((Path(__file__).parents[1]/'verification/number-identities-capture-20261209.json').read_bytes(),rules,now)
 prior,feed=load(FEED,'SLOPRO_STORE_NUMBER_IDENTITIES_V1');hp,health=load(HEALTH,'SLOPRO_STORE_NUMBER_HEALTH_V1')
 if {s['store_id']for s in doc['stores']}-{s['store_id']for s in health['stores']}:raise ValueError('SAVED_NUMBER_HEALTH_SCOPE_UNVERIFIED')
 if any(r.get('input_sha256')==SAVED_INPUT_SHA256 for r in health.get('saved_input_recoveries',[])):
  print(json.dumps({'status':'SAVED_NUMBER_CAPTURE_ALREADY_PUBLISHED','provider_fetches':0,'source_writes':0}));return
 kept={s['store_id']:s for s in feed['stores']}
 for s in doc['stores']:
  old=kept.get(s['store_id'])
  if old and old['checked_at_utc']>s['checked_at_utc']:raise ValueError('SAVED_NUMBER_DATE_ROLLBACK')
  kept[s['store_id']]=s
 feed['stores']=[kept[r['store_id']]for r in rules if r['store_id']in kept];save(FEED,feed,prior)
 execution={'run_id':os.environ.get('GITHUB_RUN_ID'),'run_attempt':os.environ.get('GITHUB_RUN_ATTEMPT'),'event':os.environ.get('GITHUB_EVENT_NAME')}
 for row in health['stores']:
  s=next((s for s in doc['stores']if s['store_id']==row['store_id']),None)
  if s:
   row.update(verified_checked_at_utc=s['checked_at_utc'],verified_identity_sha256=s['identity_sha256'],verified_run_id=execution['run_id'],saved_input_recovery={'checked_at_utc':s['checked_at_utc'],'identity_sha256':s['identity_sha256'],**execution})
 health.setdefault('saved_input_recoveries',[]).append({'input_sha256':SAVED_INPUT_SHA256,'published_at_utc':now.isoformat(),'provider_fetches':0,'readback_verified':True,**execution});save(HEALTH,health,hp)
 print(json.dumps({'status':'SAVED_NUMBER_CAPTURE_PUBLISHED','stores':len(doc['stores']),'rows':sum(s['number_count']for s in doc['stores']),'provider_fetches':0,'publication_readback_verified':True,'daily_attempt_and_cooldown_preserved':True,'source_writes':0,**execution}))
def main():
 if os.environ.get('GITHUB_REPOSITORY')!=REPO or os.environ.get('GITHUB_REF')!='refs/heads/main':raise ValueError('NUMBER_JOB_SCOPE_UNVERIFIED')
 repo=api('')
 if repo.get('id')!=1368731652 or repo.get('private')is not False:raise ValueError('NUMBER_REPOSITORY_UNVERIFIED')
 policy=json.loads(Path(__file__).with_name('store-number-sources.json').read_text());rules=policy['stores']
 prior,feed=load(FEED,'SLOPRO_STORE_NUMBER_IDENTITIES_V1');hp,health=load(HEALTH,'SLOPRO_STORE_NUMBER_HEALTH_V1')
 now=dt.datetime.now(UTC);day=now.astimezone(JST).date().isoformat();date=(now.astimezone(JST).date()-dt.timedelta(days=1)).isoformat()
 if health.get('attempt_day_jst')==day:
  print(json.dumps({'status':'ALREADY_ATTEMPTED_TODAY','provider_fetches':0,'source_writes':0}));return
 rows=[];kept={r['store_id']:r for r in feed['stores']};requests=0
 hp=save(HEALTH,{**health,'attempt_day_jst':day,'attempt_status':'RUNNING','checked_at_utc':now.isoformat(),'source_writes':0},hp)
 for rule in rules:
  old=next((r for r in health['stores']if r['store_id']==rule['store_id']),{});row={'store_id':rule['store_id'],'status':'PREVIOUS_RETAINED','reason':None,'checked_at_utc':now.isoformat(),'retry_after_utc':old.get('retry_after_utc')}
  for key in ['verified_checked_at_utc','verified_identity_sha256','verified_run_id','saved_input_recovery']:
   if key in old:row[key]=old[key]
  if not rule['hall_id']:row['reason']='PROVIDER_NOT_LISTED'if rule.get('provider_status')=='NOT_LISTED'else'PROVIDER_ROUTE_UNCONFIRMED'
  elif old.get('retry_after_utc')and dt.datetime.fromisoformat(old['retry_after_utc'])>now:row['reason']='PROVIDER_COOLDOWN'
  else:
   try:
    requests+=1;page=get(f"https://slot-data.com/halls/{rule['hall_id']}/results/{date}");time.sleep(4)
    requests+=1;raw=get(f"https://slot-data.com/api/halls/{rule['hall_id']}/results/{date}")
    candidate=parse(page,raw,rule,date,now)
    if rule['store_id']in kept and kept[rule['store_id']]['report_date']>date:raise ValueError('NUMBER_DATE_ROLLBACK')
    kept[rule['store_id']]=candidate;row.update(status='NUMBER_IDENTITIES_READBACK_READY',report_date=date,number_count=candidate['number_count'])
   except urllib.error.HTTPError as e:
    row['reason']='NUMBER_PROVIDER_DENIED'if e.code in {401,403,429}else'NUMBER_REPORT_UNAVAILABLE';row['http_status']=e.code
    if e.code in {401,403,429}:row['retry_after_utc']=(now+dt.timedelta(hours=24)).isoformat()
   except Exception as e:row['reason']=str(e)if re.fullmatch('[A-Z_]{1,100}',str(e))else'NUMBER_RESPONSE_UNVERIFIED'
   time.sleep(4)
  rows.append(row)
 feed.update(stores=[kept[r['store_id']]for r in rules if r['store_id']in kept]);save(FEED,feed,prior)
 for row in rows:
  if row['status']=='NUMBER_IDENTITIES_READBACK_READY':
   v=kept[row['store_id']];row.update(verified_checked_at_utc=v['checked_at_utc'],verified_identity_sha256=v['identity_sha256'],verified_run_id=os.environ.get('GITHUB_RUN_ID'))
 value={'schema':'SLOPRO_STORE_NUMBER_HEALTH_V1','attempt_day_jst':day,'attempt_status':'COMPLETED','checked_at_utc':now.isoformat(),'stores':rows,'execution':{'run_id':os.environ.get('GITHUB_RUN_ID'),'run_attempt':os.environ.get('GITHUB_RUN_ATTEMPT'),'event':os.environ.get('GITHUB_EVENT_NAME')},'source_writes':0}
 value['saved_input_recoveries']=health.get('saved_input_recoveries',[])
 save(HEALTH,value,hp)
 print(json.dumps({'schema':value['schema'],'status':'VERIFIED'if all(r['status']=='NUMBER_IDENTITIES_READBACK_READY'for r in rows)else'PARTIAL_PREVIOUS_RETAINED','stores':rows,'provider_fetches':requests,'publication_readback_verified':True,'source_writes':0}))
if __name__=='__main__':
 try:
  if sys.argv[1:]==['--publish-saved']:publish_saved()
  elif not sys.argv[1:]:main()
  else:raise ValueError('NUMBER_MODE_UNVERIFIED')
 except Exception:print(json.dumps({'status':'NUMBER_REGENERATION_UNVERIFIED','source_writes':0}));raise SystemExit(2)
