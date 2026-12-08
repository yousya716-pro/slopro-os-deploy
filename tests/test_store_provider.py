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
if __name__=='__main__':unittest.main()
