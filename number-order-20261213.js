// Display ordering uses only the currently adopted number-to-model records.
(()=>{'use strict';
 let payload=null,storeId=null,checkedAt=0;
 const names={shinjuku_kabukicho:'エスパス歌舞伎町',seibu_shinjuku:'エスパス西武新宿',shinjuku_southeast:'ベガス東南口',kaleido_shinjuku:'カレイド'};
 function numbers(values){return [...new Set(values.map(v=>String(v?.machine_number??v??'').normalize('NFKC').trim()).filter(v=>/^\d+$/.test(v)&&Number.isSafeInteger(Number(v))&&Number(v)>0).map(Number))].sort((a,b)=>a-b);}
 function range(values){const ns=numbers(values),parts=[];for(let i=0;i<ns.length;i++){const first=ns[i];while(i+1<ns.length&&ns[i+1]===ns[i]+1)i++;parts.push(first===ns[i]?String(first):first+'〜'+ns[i]);}return parts.join('・');}
 function floorRows(floor){return floor?.runtime_number_inventory?.number_floor_verified===false?[]:(floor?.runtime_numbers??floor?.seats??[]);}
 function modelNumbers(model,rows){return numbers(rows.filter(r=>r.machine_index===model.machine_index));}
 function order(models,getNumbers){const decorated=models.map((model,i)=>({model,i,min:numbers(getNumbers(model))[0]??Infinity}));return decorated.sort((a,b)=>a.min-b.min||a.i-b.i).map(r=>r.model);}
 function store(){return payload?.stores?.find(s=>s.store_id===storeId)??payload?.stores?.[0]??null;}
 function rows(){return(store()?.floors??[]).flatMap(floorRows);}
 function setPayload(value){payload=value;checkedAt=Date.now();if(!payload?.stores?.some(s=>s.store_id===storeId))storeId=payload?.stores?.[0]?.store_id??null;}
 function select(id){if(payload?.stores?.some(s=>s.store_id===id))storeId=id;}
 function clear(){payload=null;storeId=null;checkedAt=0;}
 globalThis.__SLOPRO_NUMBER_ORDER__={numbers,range,order,floorRows,modelNumbers,setPayload,select,clear,store,rows,
  needsRefresh:()=>!payload||Date.now()-checkedAt>=60000,
  choices:()=>payload?.stores?.map(s=>({id:s.store_id,label:names[s.store_id]??s.store_name}))??[],
  catalogue:models=>order(models,m=>modelNumbers(m,rows())),
  label:model=>{const text=range(modelNumbers(model,rows()));return text?'台 '+text:'';}
 };
})();
