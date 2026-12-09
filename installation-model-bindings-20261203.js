// Owner-approved 2026-12-03: 13 existing Source models + Kabaneri Kaimon (11) + VI installation-only master.
// Installation joins only. Never changes Source, numbered observations or floor evidence.
(()=>{
'use strict';
const approved=[
  {
    "machine_index": 11,
    "model_id": "fixed34:11",
    "canonical_name": "L甲鉄城のカバネリ 海門決戦",
    "public_names": [
      "Lカバネリ"
    ]
  },
  {
    "machine_index": 256180302,
    "model_id": "fox-new:f35be0e25213c7e7830749bc1b2e00dbb86ee41352577bf6d393d4cffb63aeb1",
    "canonical_name": "L獣王",
    "public_names": [
      "L獣王",
      "獣王"
    ]
  },
  {
    "machine_index": 87273014,
    "model_id": "fox-new:5246bf6da76a0546aa592491bf7d5cacecabae1d8f46f38324b018e9cdffc9a1",
    "canonical_name": "LゴジラVSエヴァンゲリオン2",
    "public_names": [
      "Lパチスロ ゴジラ対エヴァンゲリオン 2"
    ]
  },
  {
    "machine_index": 90237143,
    "model_id": "fox-new:551a69766e2f0ec754ca585e9cb1efc9fb28db9a2b665a121d4f334e4d9ee95b",
    "canonical_name": "L聖闘士星矢 黄金十二宮",
    "public_names": [
      "L聖闘士星矢 黄金十二宮",
      "聖闘士星矢 黄金十二宮"
    ]
  },
  {
    "machine_index": 197252678,
    "model_id": "fox-new:bb294065642bf1acba6f7b90fdeb8390f6291f3202e710cb9b21e1da5da08b55",
    "canonical_name": "L魔法少女にあこがれて",
    "public_names": [
      "L魔法少女にあこがれて",
      "魔法少女にあこがれて"
    ]
  },
  {
    "machine_index": 28502751,
    "model_id": "fox-new:1a3a89fd0d04ef97969cccf18abe51383c236995a84ab867f1ed5d477841a2db",
    "canonical_name": "Lラグナドール",
    "public_names": [
      "Lラグナドール",
      "ラグナドール"
    ]
  },
  {
    "machine_index": 241934912,
    "model_id": "fox-new:e5c6000088fe6fc66d0e8841943266c809d9eb7dd1b40293fbe33d3c8c4cbcb2",
    "canonical_name": "Lモンスターハンターライズ:サンブレイク",
    "public_names": [
      "スマスロ モンスターハンターライズ:サンブレイク",
      "モンスターハンターライズ:サンブレイク"
    ]
  },
  {
    "machine_index": 169923737,
    "model_id": "fox-new:a119259705ddeec2623276a8d573640e27c4858d1cbb621d206d2b574d6cec3e",
    "canonical_name": "LVivy -Fluorite Eye’s Song-",
    "public_names": [
      "スロット Vivy -Fluorite Eye's Song-",
      "Vivy ‐Fluorite Eye's Song‐"
    ]
  },
  {
    "machine_index": 232917677,
    "model_id": "fox-new:dd2c86d38fc4532ce23f5a76066cfc152654c2e2f7b78b50c7ae1776f355b106",
    "canonical_name": "Lガンゲイル・オンライン（ソードアート・オンライン オルタナティブ）",
    "public_names": [
      "L SAOガンゲイル・オンライン",
      "ソードアート・オンライン オルタナティブ ガンゲイル・オンライン"
    ]
  },
  {
    "machine_index": 183913369,
    "model_id": "fox-new:ae7095984ee0d4581da50838eb7edab591773812915d040faf193543aa4024c7",
    "canonical_name": "Lパリピ孔明",
    "public_names": [
      "Lパリピ孔明",
      "パリピ孔明"
    ]
  },
  {
    "machine_index": 237234589,
    "model_id": "fox-new:e14a75de96a18247e0cbf801bfff9e98835c1a9c1e79031d60a1437ab879fbb2",
    "canonical_name": "Lアカメが斬る!2",
    "public_names": [
      "Lアカメが斬る! 2"
    ]
  },
  {
    "machine_index": 75953034,
    "model_id": "fox-new:477b14a0d78db21a7058a6fd9508b81872cb1c0346f017f6385edde9c2cbfb8e",
    "canonical_name": "L黄門ちゃま天",
    "public_names": [
      "L黄門ちゃま天"
    ]
  },
  {
    "machine_index": 68521065,
    "model_id": "fox-new:4064a296a1b6ddef3dc7cdb2cf9e78e4f9d1f0f0fda3eb293b331c5d1637d825",
    "canonical_name": "L牙狼 闇を照らす者",
    "public_names": [
      "L牙狼 闇を照らす者"
    ]
  },
  {
    "machine_index": 104291438,
    "model_id": "fox-new:6281a2e166193341190b9fedb39f610c41c98dd8453dd2e8e8bca4dcee730534",
    "canonical_name": "L転生王女と天才令嬢の魔法革命",
    "public_names": [
      "L転天"
    ]
  },
  {
    "machine_index": 154,
    "model_id": "published:マイジャグラーvi",
    "canonical_name": "マイジャグラーVI",
    "public_names": [
      "マイジャグラーVI"
    ]
  },
  {
    "machine_index": 172254798,
    "model_id": "fox-new:a35240e822e542a80eaee4af02aae8c0520a4bd3a2fa47396c471f2d7939781c",
    "canonical_name": "L押忍!番長番付",
    "public_names": [
      "L押忍!番長番付",
      "押忍！番長番付"
    ]
  },
  {
    "machine_index": 155,
    "model_id": "installation-approved:10564",
    "canonical_name": "スマスロ 快盗天使ツインエンジェル2",
    "public_names": [
      "スマスロ 快盗天使ツインエンジェル2"
    ]
  },
  {
    "machine_index": 195437749,
    "model_id": "fox-new:b96e275f5d032f997307f6e71b9ade65b205db4a39bc21355c8fae952e908ccc",
    "canonical_name": "Lアサルトリリィ",
    "public_names": [
      "Lアサルトリリィ"
    ]
  },
  {
    "machine_index": 40406570,
    "model_id": "fox-new:2594bea0979699a0753a72900272deb6c3618364c158ae66244d4e76ac6cb05b",
    "canonical_name": "LゼーガペインETR",
    "public_names": [
      "スマスロゼーガペインETR",
      "LゼーガペインETR"
    ]
  }
];
const scopedApprovals=[
  {
    "machine_index": 50,
    "model_id": "published:スマスロバジリスク~甲賀忍法帖~絆2天膳blackedition",
    "canonical_name": "スマスロバジリスク～甲賀忍法帖～絆２　天膳　ＢＬＡＣＫ　ＥＤＩＴＩＯＮ",
    "public_name": "絆2天膳",
    "store_id": "shinjuku_kabukicho",
    "numbers": [
      "1389",
      "1390",
      "1391",
      "1392",
      "1393",
      "1394"
    ],
    "approval_id": "owner-installation-50-shinjuku_kabukicho-20261203",
    "verification_basis": "OWNER_DECLARED"
  },
  {
    "machine_index": 50,
    "model_id": "published:スマスロバジリスク~甲賀忍法帖~絆2天膳blackedition",
    "canonical_name": "スマスロバジリスク～甲賀忍法帖～絆２　天膳　ＢＬＡＣＫ　ＥＤＩＴＩＯＮ",
    "public_name": "絆2天膳",
    "store_id": "seibu_shinjuku",
    "numbers": [
      "3131",
      "3132",
      "3133",
      "3134"
    ],
    "approval_id": "owner-installation-50-seibu_shinjuku-20261203",
    "verification_basis": "OWNER_DECLARED"
  },
  {
    "machine_index": 87273014,
    "model_id": "fox-new:5246bf6da76a0546aa592491bf7d5cacecabae1d8f46f38324b018e9cdffc9a1",
    "canonical_name": "LゴジラVSエヴァンゲリオン2",
    "public_name": "ゴジラ対エヴァンゲリオン",
    "store_id": "shinjuku_southeast",
    "numbers": [
      "399",
      "400",
      "401",
      "402",
      "403",
      "404",
      "405"
    ],
    "approval_id": "owner-installation-87273014-shinjuku_southeast-20261203",
    "verification_basis": "OWNER_DECLARED"
  },
  {
    "machine_index": 123,
    "model_id": "published:スマスロ頭文字d2nd",
    "canonical_name": "スマスロ頭文字Ｄ　２ｎｄ",
    "public_name": "L頭文字D",
    "store_id": "shinjuku_kabukicho",
    "numbers": [
      "1410"
    ],
    "approval_id": "owner-installation-123-shinjuku_kabukicho-20261203",
    "verification_basis": "OWNER_DECLARED"
  },
  {
    "machine_index": 25,
    "model_id": "fixed34:25",
    "canonical_name": "北斗",
    "public_name": "北斗の拳 天昇",
    "store_id": "kaleido_shinjuku",
    "numbers": [
      "2047",
      "2048",
      "2049",
      "2050",
      "2051",
      "2052"
    ],
    "approval_id": "owner-installation-25-kaleido_shinjuku-20261203",
    "verification_basis": "OWNER_DECLARED"
  },
  {
    "machine_index": 77,
    "model_id": "published:l聖闘士星矢海皇覚醒customedition",
    "canonical_name": "Ｌ聖闘士星矢　海皇覚醒　ＣＵＳＴＯＭ　ＥＤＩＴＩＯＮ",
    "public_name": "L聖闘士星矢",
    "store_id": "shinjuku_kabukicho",
    "numbers": [
      "1401"
    ],
    "approval_id": "owner-installation-77-shinjuku_kabukicho-20261203",
    "verification_basis": "OWNER_DECLARED"
  }
];
const normalize=v=>typeof v==='string'?v.normalize('NFKC').replace(/\s+/g,'').toLowerCase():null;
const aliases=new Map();
for(const binding of approved)for(const name of binding.public_names){
 const key=normalize(name);if(aliases.has(key))throw Error('DUPLICATE_APPROVED_INSTALLATION_LABEL');
 aliases.set(key,binding);
}
function bindingFor(row,storeId){
 const scoped=scopedApprovals.filter(b=>b.store_id===storeId&&normalize(b.public_name)===normalize(row?.public_name)&&Array.isArray(row?.numbers)&&JSON.stringify(row.numbers.map(n=>n.number).sort())===JSON.stringify([...b.numbers].sort()));
 return aliases.get(normalize(row?.public_name))??(scoped.length===1?scoped[0]:null);
}
function approvedIdentity(row,storeId){
 const binding=bindingFor(row,storeId);
 return !!binding&&row.machine_index===binding.machine_index&&row.model_id===binding.model_id;
}
function resolveModel(row,machines,storeId){
 const binding=bindingFor(row,storeId);
 if(!binding)return row;
 // Never switch an already assigned installation to a different product.
 if((row.machine_index!==null||row.model_id!==null)&&!(row.machine_index===binding.machine_index&&row.model_id===binding.model_id))return row;
 const matches=machines.filter(m=>m.machine_index===binding.machine_index);
 if(matches.length!==1||matches[0].model_id!==binding.model_id)return row;
 return {...row,machine_index:binding.machine_index,model_id:binding.model_id};
}
function resolveFeed(feed,machines){
 if(!feed||!Array.isArray(machines))return feed;
 if(feed.schema==='SLOPRO_OTHER_STORE_NUMBER_FLOORS_V1')return {...feed,stores:feed.stores.map(s=>({...s,models:s.models.map(m=>resolveModel(m,machines,s.store_id))}))};
 if(feed.schema==='SLOPRO_VEGAS_NUMBER_FLOOR_CURRENT_V1'||feed.schema==='SLOPRO_VEGAS_PWORLD_OWNER_EXTRACT_V1')return {...feed,models:feed.models.map(m=>resolveModel(m,machines,feed.store_id))};
 return feed;
}
function catalogReady(machines){
 return Array.isArray(machines)&&approved.every(binding=>{
  const matches=machines.filter(m=>m.machine_index===binding.machine_index);
  return matches.length===1&&matches[0].model_id===binding.model_id;
 });
}
globalThis.__SLOPRO_INSTALLATION_BINDINGS__=Object.freeze({
 resolveFeed,catalogReady,isApprovedIdentity:approvedIdentity,scopedApprovals:scopedApprovals.map(b=>Object.freeze({...b,numbers:Object.freeze([...b.numbers])})),
 approved:approved.map(b=>Object.freeze({...b,public_names:Object.freeze([...b.public_names])}))
});
})();
