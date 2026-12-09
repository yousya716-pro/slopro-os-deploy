import importlib.util,json,datetime as dt,pathlib,unittest
P=pathlib.Path(__file__).parents[1]/'scripts/refresh-number-identities.py'
spec=importlib.util.spec_from_file_location('identities',P);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Identities(unittest.TestCase):
 def fixture(self):
  rule={'store_id':'shinjuku_kabukicho','hall_id':501,'expected_numbers':['1','2'],'number_floors':{'1':'2F','2':'4F'},'floor_evidence_date':'2026-12-07'}
  props={'hallId':501,'date':'2026-12-08','unitCount':2,'models':[{'modelId':5,'unitCount':1},{'modelId':1,'unitCount':1}]}
  rows=[{'unitId':1,'modelId':5,'modelName':'機種A','diff':9999,'games':8888},{'unitId':2,'modelId':9,'modelName':'機種B','diff':1234}]
  return rule,props,rows
 def parse(self,rule,props,rows):
  page=('<script id="__NEXT_DATA__" type="application/json">'+json.dumps({'props':{'pageProps':{'data':props}}})+'</script>').encode()
  return m.parse(page,json.dumps(rows).encode(),rule,'2026-12-08',dt.datetime(2026,12,9,tzinfo=dt.timezone.utc))
 def test_complete_identical_store_date_and_number_set_keep_identity_only(self):
  r,p,x=self.fixture();v=self.parse(r,p,x);self.assertEqual(v['number_count'],2);self.assertEqual(v['rows'][0]['floor_id'],'2F');self.assertEqual(set(v['rows'][0]),{'number','provider_model_id','public_name','floor_id'});self.assertNotIn('games',json.dumps(v));self.assertNotIn('diff',json.dumps(v))
 def test_duplicate_missing_foreign_and_model_count_changes_fail_closed(self):
  for mode in ['duplicate','missing','foreign','model']:
   r,p,x=self.fixture()
   if mode=='duplicate':x[1]['unitId']=1
   elif mode=='missing':x.pop()
   elif mode=='foreign':p['hallId']=508
   else:p['models'][0]['unitCount']=2
   with self.assertRaises(ValueError):self.parse(r,p,x)
 def test_unverified_floor_is_not_invented(self):
  r,p,x=self.fixture();r['number_floors']={};v=self.parse(r,p,x);self.assertFalse(v['number_floor_verified']);self.assertTrue(all(z['floor_id']is None for z in v['rows']))
if __name__=='__main__':unittest.main()
