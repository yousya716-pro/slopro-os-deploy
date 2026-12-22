import importlib.util,unittest,datetime as dt,tempfile,pathlib,copy,csv,json,subprocess,sys
P=pathlib.Path(__file__).parents[1]/'scripts/prepare-owner-placement-handoff.py'
s=importlib.util.spec_from_file_location('handoff',P);m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
class Handoff(unittest.TestCase):
 def fixture(self):
  now=dt.datetime(2026,12,22,3,tzinfo=dt.timezone.utc);common={'store_id':'test','observed_at_jst':'2026-12-22T12:00:00+09:00','source_url':'https://www.p-world.co.jp/tokyo/test.htm','provider_machine_id':'123','machine_name':'正式機種2','lending':'1000円/46枚','evidence_file':'capture.png'}
  inv=[{**common,'installed_count':'2'}];rows=[{**common,'unit':str(i),'floor_id':'2F','floor_map_url':'https://www.p-world.co.jp/hall/floor_maps/123456abcdef','evidence_position':'page1 row'+str(i),'source_updated_on':''}for i in [1,2]];rule={'expected_numbers':['1','2'],'number_floors':{'1':'2F','2':'2F'}}
  return now,inv,rows,rule
 def run_case(self,change=None):
  now,inv,rows,rule=self.fixture()
  if change:change(inv,rows)
  with tempfile.TemporaryDirectory()as temp:
   path=pathlib.Path(temp);(path/'capture.png').write_bytes(b'\x89PNG\r\n\x1a\nsynthetic evidence for format checks only')
   return m.prepare('test',inv,rows,rule,'https://www.p-world.co.jp/tokyo/test.htm',path,now)
 def test_candidate_never_claims_visual_review_or_automatic_success(self):
  out=self.run_case();self.assertEqual(out['number_count'],2);self.assertFalse(out['automatic_acquisition_verified']);self.assertFalse(out['current_on_site_verified']);self.assertFalse(out['evidence_reviewed']);self.assertIsNone(out['rows'][0]['source_updated_on']);self.assertIn('capture.png',out['evidence_sha256'])
 def test_missing_duplicate_wrong_generation_and_count_mismatch_are_held(self):
  for change in [lambda a,b:b.pop(),lambda a,b:b[1].update(unit='1'),lambda a,b:b[1].update(machine_name='正式機種1'),lambda a,b:a[0].update(installed_count='3')]:
   with self.assertRaises(m.Hold):self.run_case(change)
 def test_stale_times_mismatched_window_and_wrong_lending_are_held(self):
  for change in [lambda a,b:a[0].update(observed_at_jst='2026-12-20T12:00:00+09:00'),lambda a,b:a[0].update(observed_at_jst='2026-12-22T11:00:00+09:00'),lambda a,b:b[0].update(lending='1000円/178枚')]:
   with self.assertRaises(m.Hold):self.run_case(change)
 def test_unknown_floor_stays_unknown_and_traversal_is_rejected(self):
  out=self.run_case(lambda a,b:b[0].update(floor_id='未確認'));self.assertEqual(out['unknown_floor_count'],1);self.assertIsNone(out['rows'][0]['floor_id'])
  with self.assertRaises(m.Hold):self.run_case(lambda a,b:b[0].update(evidence_file='../capture.png'))
 def test_unapproved_urls_and_new_floors_do_not_become_verified(self):
  for change in [lambda a,b:b[0].update(source_url='https://wrong.example/'),lambda a,b:b[0].update(floor_map_url='https://www.p-world.co.jp/hall/floor_maps/123456abcdef?token=secret'),lambda a,b:b[0].update(floor_id='5F')]:
   with self.assertRaises(m.Hold):self.run_case(change)
 def test_cli_keeps_good_store_candidate_when_another_store_is_incomplete(self):
  root=P.parents[1];rules={r['store_id']:r for r in json.loads((root/'scripts/store-number-sources.json').read_text())['stores']};shops={r['store_id']:r['url']for r in json.loads((root/'scripts/store-installation-sources.json').read_text())['stores']}
  now=dt.datetime.now(m.JST).isoformat()
  with tempfile.TemporaryDirectory()as temp:
   folder=pathlib.Path(temp);(folder/'capture.png').write_bytes(b'\x89PNG\r\n\x1a\nsynthetic format fixture, not visual evidence')
   inv=[];positions=[]
   for store in ['seibu_shinjuku','kaleido_shinjuku']:
    r=rules[store];common={'store_id':store,'observed_at_jst':now,'source_url':shops[store],'provider_machine_id':'123','machine_name':'合成機種','lending':'1000円/46枚','evidence_file':'capture.png'};inv.append({**common,'installed_count':str(len(r['expected_numbers']))});floor=next(iter(r['number_floors'].values()),'1F')
    nums=r['expected_numbers'] if store=='seibu_shinjuku' else r['expected_numbers'][:-1]
    positions.extend({**common,'unit':n,'floor_map_url':'https://www.p-world.co.jp/hall/floor_maps/123456abcdef','floor_id':floor,'evidence_position':'synthetic test position','source_updated_on':''}for n in nums)
   for name,fields,rows in [('inventory.csv',m.INV,inv),('placements.csv',m.POS,positions)]:
    with (folder/name).open('w')as f:
     w=csv.DictWriter(f,fieldnames=sorted(fields));w.writeheader();w.writerows(rows)
   r=subprocess.run([sys.executable,str(P),'--inventory',str(folder/'inventory.csv'),'--placements',str(folder/'placements.csv'),'--evidence-dir',str(folder),'--output',str(folder/'candidate.json')],capture_output=True,text=True)
   self.assertEqual(r.returncode,1);summary=json.loads(r.stdout);self.assertEqual(summary['candidate_count'],1);self.assertEqual(summary['held_count'],1);out=json.loads((folder/'candidate.json').read_text());self.assertFalse(out['publication_performed']);self.assertFalse(out['automatic_status_changed']);self.assertEqual(next(s for s in out['stores']if s['store_id']=='kaleido_shinjuku')['reason'],'NUMBER_SET_INCOMPLETE_OR_CHANGED')
if __name__=='__main__':unittest.main()
