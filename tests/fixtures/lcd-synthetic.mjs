export function lcdFixture(index=1){return{machine_index:index,model_id:'fixed34:'+index,machine_name:index===1?'東京喰種':index===3?'からくりサーカス2':'からくりサーカス',status:'SOURCE_FIXED_SUBSET',target_status:'TARGET_COMPLETE',source_details:{display_selection:{kind:'SHEET'},sheet_mirror:{policy:'SHEET_SOURCE_MIRROR_V2'},rows:[
 {row:1,section:'normal',cells:['通常']},{row:2,section:'normal',cells:[index===28?'天井狙い':'CZ間天井狙い']},
 {row:3,section:'normal',cells:['スルー','50貸50交換','46貸52交換']},{row:4,section:'normal',cells:['0スルー','100G〜','200G〜']},
 {row:5,section:'normal',cells:['AT間天井狙い']},{row:6,section:'normal',cells:['当該CZ間','50貸50交換','46貸52交換']},
 {row:7,section:'normal',cells:['100G以下','AT間300G〜','AT間400G〜']},{row:8,section:'normal',cells:['・当該CZ間200G','AT間不問','当該CZ間300G']},
 {row:9,section:'morning',cells:['朝一']},{row:10,section:'morning',cells:['CZ間天井狙い']},
 {row:11,section:'morning',cells:['スルー','50貸50交換','46貸52交換']},{row:12,section:'morning',cells:['0スルー','300G〜','400G〜']},
 {row:13,section:'meta',cells:['備考']},{row:14,section:'meta',cells:['G数はデータカウンター上（スイカ加算があるのでデータカウンター100Gにつき20-30Gほど増やして考える）']},
 {row:15,section:'stop',cells:['ヤメ時']},{row:16,section:'stop',cells:['終了後10Gフォロー']}
 ]}};}
