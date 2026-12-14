// Synthetic conditions; only the AT figures were supplied in the owner report.
export function syntheticSource(){
 const rows=[{row:32,section:'normal',cells:['通常']},{row:34,section:'normal',cells:[null,'CZ間天井狙い・ゾーン狙い']},{row:35,section:'normal',cells:[null,'スルー','前回枚数・状態','0から差枚','50貸50交換','46貸52交換 460枚再プレイ']},{row:36,section:'normal',cells:[null,'0スルー','前回1400枚以下','差枚帯A（合成条件）','123G～','234G～（345G～）']},{row:37,section:'normal',cells:[null,null,null,'差枚帯B（合成条件）','345G～','456G～（567G～）']},{row:38,section:'normal',cells:[null,null,null,'差枚帯C（合成条件）','567G～','678G～（789G～）']},{row:44,section:'normal',cells:[null,'AT間天井狙い（CZ間50G以下想定）']},{row:45,section:'normal',cells:[null,'スルー',null,null,'50貸50交換','46貸52交換 460枚再プレイ']}];
 for(const[i,value]of ['720G～','700G～','680G～','650G～'].entries())rows.push({row:46+i,section:'normal',cells:[null,(i+1)+'スルー'+(i===3?'以降':''),null,null,'合成等価値'+i,value]});
 return{machine_index:4,model_id:'fixed34:4',machine_name:'合成とある2検証',status:'SOURCE_FIXED_SUBSET',target_status:'TARGET_PARTIAL',profiles:{eq:[],non_eq:[]},source_details:{rows,merged_ranges:['B36:B38','C36:C38'],display_selection:{kind:'SHEET'},sheet_mirror:{policy:'SHEET_SOURCE_MIRROR_V2'},daily_update:{status:'SOURCE_READBACK_VERIFIED',last_successfully_read_at:'2026-12-06T03:14:30Z'}}};
}

export const blankAT='<div class="at-reference-content source-reading"><div class="fr-original-source"><table class="conditions" data-test-blank-at><colgroup><col><col><col><col></colgroup><thead><tr><th colspan="4">AT間の合成検証</th></tr><tr><th><span class="blank">·</span></th><th>スルー</th><th></th><th>開始G</th></tr></thead><tbody>'+['720G～','700G～','680G～','650G～'].map((value,i)=>'<tr><td class="blank">·</td><td data-source-row="'+(46+i)+'" data-source-col="1">'+(i+1)+'スルー'+(i===3?'以降':'')+'</td><td> </td><td class="active-value" data-source-row="'+(46+i)+'" data-source-col="3">'+value+'</td></tr>').join('')+'</tbody></table></div></div>';

export function syntheticQuickSource(){
 const rows=['【通常】','『合成前提』','0スルー','234G〜','2スルー以降','345G〜'].map((text,i)=>({row:i+1,section:'normal',cells:[text]}));
 return{machine_index:232917677,machine_name:'合成ガンゲイル早見表',target_status:'TARGET_COMPLETE',source_details:{rows,blocks:[{type:'RECEIVED_FOX_COMMENT',title:'合成検証',rows}]}};
}

// The mirror may leave a data row as meta; explicit phase headings own its display scope.
export function syntheticMorningSource(){
 const model=syntheticSource();model.source_details.rows.push(
  {row:58,section:'morning',cells:['朝一']},
  {row:60,section:'morning',cells:[null,'CZ間天井狙い']},
  {row:61,section:'morning',cells:[null,'スルー',null,null,'50貸50交換','46貸52交換 460枚再プレイ']},
  {row:62,section:'morning',cells:[null,'0スルー',null,null,'111G～','222G～（333G～）']},
  {row:65,section:'morning',cells:[null,'AT間天井狙い（CZ間50G以下想定）']},
  {row:66,section:'morning',cells:[null,'スルー',null,null,'50貸50交換','46貸52交換 460枚再プレイ']},
  {row:67,section:'meta',cells:[null,'2スルー以降',null,null,'666G～','777G～']},
  {row:69,section:'morning',cells:['ボーダー調整要素']}
 );return model;
}
