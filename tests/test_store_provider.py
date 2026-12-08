import datetime as dt,importlib.util,pathlib,unittest,urllib.error
from unittest.mock import patch
p=pathlib.Path(__file__).parents[1]/'scripts/check-installation-provider.py'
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
if __name__=='__main__':unittest.main()
