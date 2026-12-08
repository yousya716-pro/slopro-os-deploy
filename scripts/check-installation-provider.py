"""Daily bounded access observation. No unvalidated installation is published."""
import base64,datetime as dt,hashlib,json,os,re,subprocess,sys,time,unicodedata,urllib.request,urllib.error
from pathlib import Path
from bs4 import BeautifulSoup
REPO='yousya716-pro/slopro-os-deploy';PATH='store-installation-health-current.json'
SCHEMA='SLOPRO_INSTALLATION_PROVIDER_HEALTH_V1';UTC=dt.timezone.utc
def page_observation(raw):
 text=None;encoding=None
 for codec in ['utf-8','euc_jp']:
  try:text=raw.decode(codec);encoding=codec;break
  except UnicodeDecodeError:continue
 # P-WORLD's legacy EUC-JP includes vendor extension bytes in non-table text.
 # Observation may retain replacement markers; adoption must reject them in
 # names, counts, dates or rate labels rather than guessing corrected values.
 if text is None:text=raw.decode('euc_jp',errors='replace');encoding='euc_jp_vendor_extensions'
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
 return {'page_title':soup.title.get_text(' ',strip=True)[:200]if soup.title else None,'encoding':encoding,'decode_replacements':text.count('\ufffd'),'machine_anchor_count':len(rows),'machine_rows':rows,'related_store_links':related,'observed_page_date':dt.date(*map(int,date.groups())).isoformat()if date else None}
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
   # Reachability/date alone never proves a complete rate/floor inventory.
   text=raw.decode('utf-8',errors='replace');m=re.search(r'最終更新日.{0,40}?(20\d\d)[/年](\d{1,2})[/月](\d{1,2})',text,re.S)
   if m:row['observed_page_date']=dt.date(*map(int,m.groups())).isoformat()
 except urllib.error.HTTPError as e:
  row.update(http_status=e.code,status='PROVIDER_HELD'if e.code in {401,403,429}else'PROVIDER_HTTP_UNVERIFIED')
  if e.code in {401,403,429}:row['retry_after_utc']=(now+dt.timedelta(hours=24)).isoformat()
 except Exception as e:
  row['status']='PROVIDER_CONNECTION_OR_FORMAT_UNVERIFIED';row['reason']=str(e)if str(e)in {'PROVIDER_ENCODING_UNVERIFIED','PROVIDER_RESPONSE_TOO_LARGE','PROVIDER_REDIRECT_UNVERIFIED'}else'PROVIDER_RESPONSE_FORMAT_UNVERIFIED'
 return row
def main(diagnostic=False):
 if os.environ.get('GITHUB_REPOSITORY')!=REPO or not diagnostic and os.environ.get('GITHUB_REF')!='refs/heads/main':raise ValueError('REPOSITORY_SCOPE_UNVERIFIED')
 repo=api();assert repo['id']==1368731652 and repo['private']is False
 prior=api('contents/'+PATH+'?ref=main');old=json.loads(base64.b64decode(prior['content']))if prior else {'schema':SCHEMA,'stores':[]}
 if old.get('schema')!=SCHEMA:raise ValueError('HEALTH_STATE_UNVERIFIED')
 sources=json.loads(Path(__file__).with_name('store-installation-sources.json').read_text());assert sources['schema']=='SLOPRO_INSTALLATION_PROVIDER_SOURCES_V1'
 now=dt.datetime.now(UTC);rows=[]
 for source in sources['stores']:
  rows.append(observe(source,next((r for r in old['stores']if r['store_id']==source['store_id']),{}),now));time.sleep(4)
 value={'schema':SCHEMA,'checked_at_utc':now.isoformat(),'stores':rows,'installation_updates':0,'last_good_installations_changed':False}
 if diagnostic:
  for row in rows:
   o=row.get('page_observation',{});chosen=[r for r in o.get('machine_rows',[])if any(s in r['name']for s in ['サンブレイク','魔法少女に','パリピ','とんでも'])]
   print(json.dumps({'schema':'P_WORLD_READONLY_DIAGNOSTIC_V1','store_id':row['store_id'],'status':row['status'],'reason':row.get('reason'),'observation':{**o,'machine_rows':o.get('machine_rows',[])[:1]+chosen}},ensure_ascii=False))
  return
 raw=json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode();body={'branch':'main','message':'Record daily installation provider availability; preserve verified placement','content':base64.b64encode(raw).decode()}
 if prior:body['sha']=prior['sha']
 api('contents/'+PATH,body)
 for attempt in range(3):
  saved=api('contents/'+PATH+'?ref=main')
  if saved and base64.b64decode(saved['content'])==raw:break
  if attempt==2:raise ValueError('HEALTH_READBACK_UNVERIFIED')
  time.sleep(1)
 print(json.dumps({'schema':SCHEMA,'health_readback_verified':True,'installation_updates':0,'stores':[{'store_id':r['store_id'],'status':r['status'],'http_status':r['http_status']}for r in rows]}))
if __name__=='__main__':
 try:main(diagnostic=sys.argv[1:]==['--diagnostic'])
 except Exception:print(json.dumps({'schema':SCHEMA,'status':'HEALTH_OBSERVATION_UNVERIFIED','installation_updates':0}));raise SystemExit(2)
