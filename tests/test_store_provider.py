import contextlib,datetime as dt,importlib.util,io,pathlib,sys,unittest,urllib.error
from unittest.mock import patch
p=pathlib.Path(__file__).parents[1]/'scripts/check-installation-provider.py'
sys.path.insert(0,str(p.parent))
spec=importlib.util.spec_from_file_location('provider_check',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ProviderTests(unittest.TestCase):
 def setUp(self):self.now=dt.datetime(2026,12,8,tzinfo=dt.timezone.utc);self.source={'store_id':'kaleido_shinjuku','url':'https://www.p-world.co.jp/tokyo/kaleido.htm'}
 def test_refusal_holds_for_24_hours_without_publishing_or_reading_error_body(self):
  with patch.object(m.urllib.request,'build_opener')as opener:
   opener.return_value.open.side_effect=urllib.error.HTTPError(self.source['url'],403,'denied',{},None)
   row=m.observe(self.source,{},self.now)
  self.assertEqual(row['status'],'PROVIDER_HELD');self.assertEqual(row['installation_updates'],0)
  with patch.object(m.urllib.request,'build_opener')as opener:
   again=m.observe(self.source,row,self.now+dt.timedelta(hours=1));opener.assert_not_called()
  self.assertEqual(again['checked_at_utc'],row['checked_at_utc']);self.assertEqual(again['status'],'PROVIDER_COOLDOWN')
 def test_unconfirmed_url_does_not_probe_or_infer_a_store_address(self):
  with patch.object(m.urllib.request,'build_opener')as opener:
   row=m.observe({'store_id':'seibu_shinjuku','url':None},{},self.now);opener.assert_not_called()
  self.assertEqual(row['status'],'SOURCE_URL_UNCONFIRMED')
 def test_wrong_host_or_query_is_rejected(self):
  for url in ['https://example.test/tokyo/kaleido.htm',self.source['url']+'?redirect=other']:
   with self.assertRaisesRegex(ValueError,'PROVIDER_SCOPE_UNVERIFIED'):m.observe({**self.source,'url':url},{},self.now)
 def test_reachable_html_is_not_declared_a_complete_inventory(self):
  with patch.object(m.urllib.request,'build_opener')as opener:
   response=opener.return_value.open.return_value.__enter__.return_value;response.status=200;response.read.return_value=b'<title>synthetic fixture</title>'
   row=m.observe(self.source,{},self.now)
  self.assertEqual(row['status'],'REACHABLE_PARSER_VALIDATION_REQUIRED');self.assertEqual(row['installation_updates'],0)
 def test_euc_jp_names_rate_headings_and_single_model_container_remain_readable(self):
  html='<title>合成店舗</title><h3>パチスロ【1000円/46枚】</h3><ul><li><a href="/machine/database/123.html">合成機種</a><span>10台</span></li></ul>最終更新日＜2026/12/08＞'
  value=m.page_observation(html.encode('euc_jp'));self.assertEqual(value['encoding'],'euc_jp');self.assertEqual(value['machine_rows'][0]['name'],'合成機種');self.assertIn('46枚',value['machine_rows'][0]['preceding_heading']);self.assertEqual(value['observed_page_date'],'2026-12-08');self.assertEqual(value['machine_rows'][0]['containers'][0]['machine_links'],1)
 def test_diagnostic_mode_has_no_metadata_or_inventory_write(self):
  calls=[]
  def api(path='',body=None):
   calls.append(body);return {'id':1368731652,'private':False}if not path else None
  def observation(source,old,now):return {'store_id':source['store_id'],'status':'SYNTHETIC','http_status':200}
  with patch.dict(m.os.environ,{'GITHUB_REPOSITORY':m.REPO,'GITHUB_REF':'refs/heads/synthetic-test'}),patch.object(m,'api',side_effect=api),patch.object(m,'observe',side_effect=observation),patch.object(m.time,'sleep'),contextlib.redirect_stdout(io.StringIO()):m.main(True)
  self.assertTrue(calls);self.assertTrue(all(body is None for body in calls))
 def test_vendor_extension_marker_is_retained_without_corrupting_valid_machine_text(self):
  raw='<title>合成店舗</title><h3>1000円/46枚</h3><li><a href="/machine/database/123.html">合成機種</a>10台</li>'.encode('euc_jp')+b'\xff'
  value=m.page_observation(raw);self.assertGreater(value['decode_replacements'],0);self.assertEqual(value['machine_rows'][0]['name'],'合成機種')
 def test_fallback_skips_only_a_complete_same_jst_day_attempt(self):
  now=dt.datetime(2026,12,8,23,10,tzinfo=dt.timezone.utc)
  sources=[{'store_id':'a'},{'store_id':'b'}]
  old={'schema':m.SCHEMA,'checked_at_utc':'2026-12-08T22:40:00+00:00','stores':[{'store_id':'a','status':'INVENTORY_SNAPSHOT_VERIFIED'},{'store_id':'b','status':'PROVIDER_HELD'}]}
  self.assertTrue(m.completed_today(old,sources,now))
  # Yesterday's HTTP 200 is never evidence of today's acquisition.
  self.assertFalse(m.completed_today({**old,'checked_at_utc':'2026-12-08T06:27:03+00:00'},sources,now))
  self.assertFalse(m.completed_today({**old,'stores':old['stores'][:1]},sources,now))
  self.assertFalse(m.completed_today({**old,'checked_at_utc':'2026-12-09T22:40:00+00:00'},sources,now))
  self.assertFalse(m.completed_today({**old,'checked_at_utc':'2026-12-08T22:40:00'},sources,now))
 def test_scheduled_fallback_does_not_probe_or_rewrite_today_even_when_held(self):
  import base64,json
  sources=json.loads(p.with_name('store-installation-sources.json').read_text())['stores']
  now=dt.datetime.now(m.UTC)
  old={'schema':m.SCHEMA,'checked_at_utc':now.isoformat(),'stores':[{'store_id':s['store_id'],'status':'PROVIDER_HELD'}for s in sources]}
  calls=[]
  def api(path='',body=None):
   calls.append((path,body))
   return {'id':1368731652,'private':False}if not path else {'content':base64.b64encode(json.dumps(old).encode()).decode()}
  output=io.StringIO()
  with patch.dict(m.os.environ,{'GITHUB_REPOSITORY':m.REPO,'GITHUB_REF':'refs/heads/main','GITHUB_EVENT_NAME':'schedule'}),patch.object(m,'api',side_effect=api),patch.object(m,'observe')as observe,contextlib.redirect_stdout(output):m.main()
  observe.assert_not_called();self.assertTrue(all(body is None for _,body in calls))
  self.assertEqual(json.loads(output.getvalue())['status'],'ALREADY_CHECKED_TODAY')
  self.assertFalse(json.loads(output.getvalue())['new_acquisition_success'])
if __name__=='__main__':unittest.main()
