"""Daily bounded access observation. No unvalidated installation is published."""
import base64,datetime as dt,hashlib,json,os,re,subprocess,sys,time,unicodedata,urllib.request,urllib.error
from pathlib import Path
from bs4 import BeautifulSoup
from pworld_inventory import parse_inventory,decode_page
REPO='yousya716-pro/slopro-os-deploy';PATH='store-installation-health-current.json'
SNAPSHOT_PATH='store-installations-current.json';SNAPSHOT_SCHEMA='SLOPRO_STORE_INSTALLATIONS_CURRENT_V1'
SCHEMA='SLOPRO_INSTALLATION_PROVIDER_HEALTH_V1';UTC=dt.timezone.utc
JST=dt.timezone(dt.timedelta(hours=9))
def completed_today(document,sources,now):
 """The fallback must neither fetch twice nor turn a held result into success."""
 try:
  if document.get('schema')!=SCHEMA:return False
  checked=dt.datetime.fromisoformat(document['checked_at_utc'])
  if checked.tzinfo is None or checked>now or checked.astimezone(JST).date()!=now.astimezone(JST).date():return False
  rows=document['stores']
  return len(rows)==len(sources) and {r['store_id']for r in rows}=={s['store_id']for s in sources} and all(r.get('status')not in {None,'READING'} for r in rows)
 except (KeyError,TypeError,ValueError):return False
def page_observation(raw):
 text,encoding=decode_page(raw)
 soup=BeautifulSoup(text,'html.parser');rows=[]
 rate=re.compile(r'(?:1,000|1000)\s*円\s*[/／]\s*[0-9]+\s*(?:枚|玉)')
 for a in soup.find_all('a',href=re.compile(r'machine/database/'))[:600]:
  tr=a.find_parent('tr');table=a.find_parent('table');context=a.find_previous(string=lambda s:bool(rate.search(unicodedata.normalize('NFKC',str(s)))))
  containers=[]
  for node in a.find_parents(['li','div','p','td'],limit=4):containers.append({'tag':node.name,'class':node.get('class',[]),'text':node.get_text(' ',strip=True)[:240],'machine_links':len(node.find_all('a',href=re.compile(r'machine/database/')))})
  rows.append({'name':a.get_text(' ',strip=True)[:100],'row_text':tr.get_text(' ',strip=True)[:240]if tr else a.parent.get_text(' ',strip=True)[:240],'table_id':table.get('id')if table else None,'table_class':table.get('class',[])if table else [],'preceding_heading':str(context).strip()[:100]if context else None,'containers':containers})
 related=[]
 for a in soup.find_all('a',href=True):
  if '西武' in a.get_text()and re.fullmatch(r'https://www\.p-world\.co\.jp/tokyo/[a-z0-9-]+\.htm',a['href']):related.append({'name':a.get_text(' ',strip=True)[:100],'url':a['href']})
 normalized=unicodedata.normalize('NFKC',soup.get_text(' ',strip=True));date=re.search(r'最終更新日.{0,40}?(20\d\d)[/年](\d{1,2})[/月](\d{1,2})',normalized,re.S)
 return {'page_title':soup.title.get_text(' ',strip=True)[:200]if soup.title else None,'encoding':encoding,'decode_replacements':text.count('\ufffd'),'machine_anchor_count':len(rows),'machine_rows':rows,'slot_structure_anomalies':[{'text':n.get_text(' ',strip=True)[:180],'class':n.get('class',[]),'links':[a.get('href')for a in n.find_all('a')][:3]}for n in soup.select('li._pw-machine-item-slot')if len(n.find_all('a',href=re.compile(r'machine/database/')))!=1 or 'js-hallKisyuList-item'not in n.get('class',[])][:5],'related_store_links':related,'observed_page_date':dt.date(*map(int,date.groups())).isoformat()if date else None}
def api(path='',body=None):
 cmd=['gh','api','repos/'+REPO+('/'+path if path else '')]
 if body is not None:cmd+=['--method','PUT','--input','-']
 r=subprocess.run(cmd,input=json.dumps(body).encode()if body is not None else None,capture_output=True,timeout=45)
 if r.returncode:
  if body is None and b'HTTP 404'in r.stderr:return None
  raise ValueError('HEALTH_CAS_OR_CONNECTION_UNVERIFIED')
 return json.loads(r.stdout)
class Redirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args):raise ValueError('PROVIDER_REDIRECT_UNVERIFIED')
def observe(source,previous,now):
 row={'store_id':source['store_id'],'source_url':source['url'],'status':'SOURCE_URL_UNCONFIRMED','checked_at_utc':now.isoformat(),'retry_after_utc':None,'http_status':None,'installation_updates':0}
 if not source['url']:return row
 if not re.fullmatch(r'https://www\.p-world\.co\.jp/tokyo/[a-z0-9-]+\.htm',source['url']):raise ValueError('PROVIDER_SCOPE_UNVERIFIED')
 if previous.get('retry_after_utc')and dt.datetime.fromisoformat(previous['retry_after_utc'])>now:return {**previous,'status':'PROVIDER_COOLDOWN','installation_updates':0}
 try:
  with urllib.request.build_opener(Redirect()).open(urllib.request.Request(source['url'],headers={'User-Agent':'Mozilla/5.0'}),timeout=20)as r:
   raw=r.read(2000001)
   if len(raw)>2000000:raise ValueError('PROVIDER_RESPONSE_TOO_LARGE')
   row.update(http_status=r.status,status='REACHABLE_PARSER_VALIDATION_REQUIRED')
   row['page_observation']=page_observation(raw)
   try:row['inventory_candidate']=parse_inventory(raw,source,now)
   except ValueError as error:row['inventory_reason']=str(error)if re.fullmatch('[A-Z_]{1,80}',str(error))else'PROVIDER_TABLE_UNVERIFIED'
   # Reachability/date alone never proves a complete rate/floor inventory.
   text=raw.decode('utf-8',errors='replace');m=re.search(r'最終更新日.{0,40}?(20\d\d)[/年](\d{1,2})[/月](\d{1,2})',text,re.S)
   if m:row['observed_page_date']=dt.date(*map(int,m.groups())).isoformat()
 except urllib.error.HTTPError as e:
  row.update(http_status=e.code,status='PROVIDER_HELD'if e.code in {401,403,429}else'PROVIDER_HTTP_UNVERIFIED')
  if e.code in {401,403,429}:row['retry_after_utc']=(now+dt.timedelta(hours=24)).isoformat()
 except Exception as e:
  row['status']='PROVIDER_CONNECTION_OR_FORMAT_UNVERIFIED';row['reason']=str(e)if str(e)in {'PROVIDER_ENCODING_UNVERIFIED','PROVIDER_RESPONSE_TOO_LARGE','PROVIDER_REDIRECT_UNVERIFIED'}else'PROVIDER_RESPONSE_FORMAT_UNVERIFIED'
 return row
def save_document(path,value,prior):
 if path not in {PATH,SNAPSHOT_PATH}:raise ValueError('PUBLICATION_SCOPE_UNVERIFIED')
 raw=json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode();body={'branch':'main','message':'Save and verify dated public installation observations','content':base64.b64encode(raw).decode()}
 if prior:body['sha']=prior['sha']
 api('contents/'+path,body)
 for attempt in range(3):
  saved=api('contents/'+path+'?ref=main')
  if saved and base64.b64decode(saved['content'])==raw:return
  if attempt==2:raise ValueError('PUBLICATION_READBACK_UNVERIFIED')
  time.sleep(1)
def main(diagnostic=False):
 if os.environ.get('GITHUB_REPOSITORY')!=REPO or not diagnostic and os.environ.get('GITHUB_REF')!='refs/heads/main':raise ValueError('REPOSITORY_SCOPE_UNVERIFIED')
 repo=api();assert repo['id']==1368731652 and repo['private']is False
 prior=api('contents/'+PATH+'?ref=main');old=json.loads(base64.b64decode(prior['content']))if prior else {'schema':SCHEMA,'stores':[]}
 if old.get('schema')!=SCHEMA:raise ValueError('HEALTH_STATE_UNVERIFIED')
 sources=json.loads(Path(__file__).with_name('store-installation-sources.json').read_text());assert sources['schema']=='SLOPRO_INSTALLATION_PROVIDER_SOURCES_V1'
 now=dt.datetime.now(UTC);rows=[]
 if not diagnostic and os.environ.get('GITHUB_EVENT_NAME')in {'schedule','push'} and completed_today(old,sources['stores'],now):
  print(json.dumps({'schema':SCHEMA,'status':'ALREADY_CHECKED_TODAY','previous_checked_at_utc':old['checked_at_utc'],'provider_fetches':0,'installation_updates':0,'new_acquisition_success':False}));return
 for source in sources['stores']:
  rows.append(observe(source,next((r for r in old['stores']if r['store_id']==source['store_id']),{}),now));time.sleep(4)
 value={'schema':SCHEMA,'checked_at_utc':now.isoformat(),'stores':rows,'installation_updates':0,'last_good_installations_changed':False,'execution':{'run_id':os.environ.get('GITHUB_RUN_ID'),'run_attempt':os.environ.get('GITHUB_RUN_ATTEMPT'),'event':os.environ.get('GITHUB_EVENT_NAME'),'schedule':os.environ.get('PROVIDER_SCHEDULE')}}
 if diagnostic:
  for row in rows:
   o=row.get('page_observation',{});chosen=[r for r in o.get('machine_rows',[])if any(s in r['name']for s in ['サンブレイク','魔法少女に','パリピ','とんでも'])]
   candidate=row.get('inventory_candidate');summary={k:candidate[k]for k in ['provider_published_on','model_row_count','installed_total','all_slot_rate_totals','basic_slot_total']}if candidate else None
   print(json.dumps({'schema':'P_WORLD_READONLY_DIAGNOSTIC_V1','store_id':row['store_id'],'status':row['status'],'reason':row.get('reason'),'inventory_reason':row.get('inventory_reason'),'inventory_summary':summary,'inventory_candidate':candidate,'observation':{**o,'machine_rows':o.get('machine_rows',[])[:1]+chosen}},ensure_ascii=False))
  return
 snapshot_file=api('contents/'+SNAPSHOT_PATH+'?ref=main');snapshot=json.loads(base64.b64decode(snapshot_file['content']))if snapshot_file else {'schema':SNAPSHOT_SCHEMA,'scope':'46_ONLY','stores':[]}
 if snapshot.get('schema')!=SNAPSHOT_SCHEMA or snapshot.get('scope')!='46_ONLY':raise ValueError('SNAPSHOT_STATE_UNVERIFIED')
 kept={s['store_id']:s for s in snapshot['stores']};adopted=[];changed=0
 for row in rows:
  candidate=row.pop('inventory_candidate',None)
  if candidate:
   previous=kept.get(row['store_id'])
   if previous and candidate['provider_published_on']<previous['provider_published_on']:row['status']='PROVIDER_DATE_ROLLBACK';continue
   if not previous or previous['table_signature_sha256']!=candidate['table_signature_sha256']:changed+=1
   kept[row['store_id']]=candidate;adopted.append(row['store_id']);row['status']='INVENTORY_SNAPSHOT_VERIFIED'
  if 'page_observation'in row:row['page_observation']={k:v for k,v in row['page_observation'].items()if k not in {'machine_rows','related_store_links'}}
 if adopted:
  snapshot.update(checked_at_utc=now.isoformat(),stores=[kept[s['store_id']]for s in sources['stores']if s['store_id']in kept]);save_document(SNAPSHOT_PATH,snapshot,snapshot_file)
 value.update(installation_updates=changed,last_good_installations_changed=bool(changed),snapshot_readback_verified=bool(adopted));save_document(PATH,value,prior)
 print(json.dumps({'schema':SCHEMA,'health_readback_verified':True,'snapshot_readback_verified':bool(adopted),'installation_updates':changed,'verified_stores':adopted,'stores':[{'store_id':r['store_id'],'status':r['status'],'http_status':r['http_status']}for r in rows]}))
if __name__=='__main__':
 try:main(diagnostic=sys.argv[1:]==['--diagnostic'])
 except Exception:print(json.dumps({'schema':SCHEMA,'status':'HEALTH_OBSERVATION_UNVERIFIED','installation_updates':0}));raise SystemExit(2)
