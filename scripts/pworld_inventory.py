"""Parse complete public slot lists. No floor or machine-master identity inference."""
import datetime as dt,hashlib,json,re,unicodedata,urllib.parse
from bs4 import BeautifulSoup,Tag
JST=dt.timezone(dt.timedelta(hours=9))
normalize=lambda value:unicodedata.normalize('NFKC',str(value)).strip()
def decode_page(raw):
 for codec in ['utf-8','euc_jp']:
  try:return raw.decode(codec),codec
  except UnicodeDecodeError:pass
 return raw.decode('euc_jp',errors='replace'),'euc_jp_vendor_extensions'
def parse_inventory(raw,source,now):
 text,encoding=decode_page(raw);soup=BeautifulSoup(text,'html.parser')
 title=soup.title.get_text(' ',strip=True)if soup.title else''
 expected=source.get('expected_title')
 if not expected or expected not in normalize(title)or '\ufffd'in title:raise ValueError('PROVIDER_PAGE_IDENTITY_UNVERIFIED')
 all_text=normalize(soup.get_text(' ',strip=True));date=re.search(r'最終更新日.{0,40}?(20\d\d)[/年](\d{1,2})[/月](\d{1,2})',all_text,re.S)
 if not date:raise ValueError('PROVIDER_PUBLISHED_DATE_UNVERIFIED')
 published=dt.date(*map(int,date.groups()))
 if not dt.date(2020,1,1)<=published<=now.astimezone(JST).date():raise ValueError('PROVIDER_PUBLISHED_DATE_UNVERIFIED')
 items=[n for n in soup.select('li._pw-machine-item-slot')if n.get_text(strip=True)or n.find(['a','img'])]
 if not 1<=len(items)<=600:raise ValueError('PROVIDER_TABLE_STRUCTURE_UNVERIFIED')
 header=re.compile(r'^[【\[]\s*([^】\]]+)[】\]]\s*(スロ|パチ)\s*$')
 current=None;rows=[];rates={};seen=0
 for node in soup.descendants:
  if not isinstance(node,Tag):continue
  if node.name in {'font','b','strong','h2','h3','h4','p','span','div','th','td'}and len(node.contents)<=8:
   value=normalize(node.get_text(' ',strip=True))
   if len(value)<80:
    match=header.fullmatch(value)
    if match:current=(re.sub(r'\s','',match[1]),match[2])
  if node.name!='li'or '_pw-machine-item-slot'not in node.get('class',[]):continue
  if not node.get_text(strip=True)and not node.find(['a','img']):continue
  if 'js-hallKisyuList-item'not in node.get('class',[])or not current or current[1]!='スロ':raise ValueError('PROVIDER_RATE_SCOPE_UNVERIFIED')
  links=node.find_all('a',href=re.compile(r'machine/database/'))
  if len(links)!=1:raise ValueError('PROVIDER_TABLE_STRUCTURE_UNVERIFIED')
  name=links[0].get_text(' ',strip=True);label=normalize(name);item_text=normalize(node.get_text(' ',strip=True))
  if not 1<=len(name)<=160 or '\ufffd'in name or not item_text.startswith(label):raise ValueError('PROVIDER_REPLACEMENT_IN_IDENTITY')
  count=re.fullmatch(r'\s*([0-9,]+)\s*台\s*',item_text[len(label):])
  if not count:raise ValueError('PROVIDER_TABLE_COUNT_UNVERIFIED')
  count=int(count[1].replace(',',''))
  if not 0<=count<=2000:raise ValueError('PROVIDER_TABLE_COUNT_UNVERIFIED')
  link=urllib.parse.urlsplit(urllib.parse.urljoin('https://www.p-world.co.jp',links[0]['href']))
  mid=re.match(r'^/machine/database/([0-9]+)(?:$|[/.])',link.path)
  if link.hostname!='www.p-world.co.jp'or link.scheme not in {'http','https'}or not mid:raise ValueError('PROVIDER_MODEL_ID_UNVERIFIED')
  seen+=1;rates[current[0]]=rates.get(current[0],0)+count
  if current[0]=='1000円/46枚':rows.append({'provider_machine_id':mid[1],'provider_name':name,'installed_count':count,'source_row':seen})
 if seen!=len(items)or not rows or not 1<=sum(r['installed_count']for r in rows)<=2500:raise ValueError('PROVIDER_TABLE_INCOMPLETE')
 basic=re.search(r'(?:スロット|パチスロ)\s*([0-9,]+)\s*台',all_text)
 content=hashlib.sha256(json.dumps(rows,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
 return {'store_id':source['store_id'],'source_url':source['url'],'page_title':title,'provider_published_on':published.isoformat(),'checked_at_utc':now.isoformat(),'scope':'1000YEN_46MEDALS','models':rows,'model_row_count':len(rows),'installed_total':sum(r['installed_count']for r in rows),'all_slot_rate_totals':rates,'basic_slot_total':int(basic[1].replace(',',''))if basic else None,'table_signature_sha256':content,'floor_assignment_verified':False,'number_assignment_verified':False,'current_on_site_verified':False}
