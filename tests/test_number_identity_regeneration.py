import importlib.util,json,datetime as dt,pathlib,unittest
import copy,hashlib,contextlib,io
from unittest.mock import patch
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
 def test_fixed_capture_validates_age_hash_and_identity_without_network(self):
  raw=(P.parents[1]/'verification/number-identities-capture-20261209.json').read_bytes();d=json.loads(raw);rules=json.loads(P.with_name('store-number-sources.json').read_text())['stores'];now=max(dt.datetime.fromisoformat(s['checked_at_utc'])for s in d['stores'])+dt.timedelta(minutes=1)
  self.assertEqual(sum(s['number_count']for s in m.validated_saved(raw,rules,now)['stores']),1258)
  with self.assertRaises(ValueError):m.validated_saved(raw+b' ',rules,now)
  with self.assertRaises(ValueError):m.validated_saved(raw,rules,now+dt.timedelta(hours=28))
 def test_saved_publication_does_not_fetch_or_clear_original_failed_attempt_and_cooldown(self):
  raw=(P.parents[1]/'verification/number-identities-capture-20261209.json').read_bytes();d=json.loads(raw);rules=json.loads(P.with_name('store-number-sources.json').read_text())['stores'];now=max(dt.datetime.fromisoformat(s['checked_at_utc'])for s in d['stores'])+dt.timedelta(minutes=1)
  class Clock(dt.datetime):
   @classmethod
   def now(cls,tz=None):return now.astimezone(tz)
  original={'schema':'SLOPRO_STORE_NUMBER_HEALTH_V1','attempt_day_jst':'2026-12-09','attempt_status':'COMPLETED','execution':{'run_id':'original-denial'},'stores':[{'store_id':r['store_id'],'status':'PREVIOUS_RETAINED','reason':'NUMBER_PROVIDER_DENIED','http_status':429,'retry_after_utc':'2026-12-10T06:45:23+00:00'}for r in rules]};health=copy.deepcopy(original);writes={}
  def load(path,schema):return ({'sha':'old'},health if path==m.HEALTH else {'schema':schema,'stores':[]})
  def save(path,value,prior):writes[path]=copy.deepcopy(value);return {'sha':'new'}
  with patch.dict(m.os.environ,{'GITHUB_REPOSITORY':m.REPO,'GITHUB_REF':'refs/heads/main','GITHUB_RUN_ID':'123','GITHUB_RUN_ATTEMPT':'1','GITHUB_EVENT_NAME':'workflow_dispatch'}),patch.object(m.dt,'datetime',Clock),patch.object(m,'api',return_value={'id':1368731652,'private':False}),patch.object(m,'load',side_effect=load),patch.object(m,'save',side_effect=save),patch.object(m,'get')as get,contextlib.redirect_stdout(io.StringIO()):m.publish_saved()
  get.assert_not_called();after=writes[m.HEALTH];self.assertEqual(after['attempt_day_jst'],original['attempt_day_jst']);self.assertEqual(after['execution'],original['execution'])
  for a,b in zip(after['stores'],original['stores']):self.assertEqual({k:a[k]for k in b},b)
  self.assertEqual(len(after['saved_input_recoveries']),1);self.assertEqual(len(writes[m.FEED]['stores']),3)
if __name__=='__main__':unittest.main()
