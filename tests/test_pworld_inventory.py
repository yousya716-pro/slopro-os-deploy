import datetime as dt,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from pworld_inventory import parse_inventory
NOW=dt.datetime(2026,12,8,6,tzinfo=dt.timezone.utc)
SOURCE={'store_id':'synthetic','url':'https://www.p-world.co.jp/tokyo/synthetic.htm','expected_title':'合成店舗'}
def item(name,count,id=123):return f'<li class="_pw-machine-item-slot js-hallKisyuList-item"><a href="/machine/database/{id}"><p class="_pw-machine-item-machineName">{name}</p></a>{count}台</li>'
def page(extra=''):return ('<title>合成店舗</title><p>最終更新日 ＜ 2026/12/08 ＞</p><h3>【1000円/46枚】 スロ</h3>'+item('スマスロ 合成機種',10)+'<li class="_pw-machine-item-slot js-hallKisyuList-item"> </li>'+extra+'<h3>【6.25】 スロ</h3>'+item('スマスロ 合成機種',7)).encode()
class InventoryTests(unittest.TestCase):
 def test_exact_rate_and_empty_fillers(self):
  r=parse_inventory(page(),SOURCE,NOW);self.assertEqual(r['installed_total'],10);self.assertEqual(r['all_slot_rate_totals'],{'1000円/46枚':10,'6.25':7});self.assertFalse(r['number_assignment_verified'])
 def test_duplicate_name_rows_sum_without_assuming_same_floor(self):
  r=parse_inventory(page(item('スマスロ 合成機種',2)),SOURCE,NOW);self.assertEqual(r['installed_total'],12);self.assertEqual(r['model_row_count'],2)
 def test_missing_or_bad_identity_never_accepted(self):
  for raw in [page().replace('合成店舗'.encode(),'別店舗'.encode()),page().replace(b'10',b'unknown',1),page().replace(b'2026/12/08',b'2026/12/09'),page('<li class="_pw-machine-item-slot js-hallKisyuList-item">未確認機種</li>'),page().replace('スマスロ 合成機種'.encode(),'機種�'.encode())]:
   with self.assertRaises(ValueError):parse_inventory(raw,SOURCE,NOW)
 def test_missing_rate_fails_closed(self):
  with self.assertRaises(ValueError):parse_inventory(page().replace('【1000円/46枚】 スロ'.encode(),b'unknown'),SOURCE,NOW)
if __name__=='__main__':unittest.main()
