// Owner-confirmed model constants (2026-12-25). Independent of daily median/line snapshots.
window.__ATLUNE_SEA_CASE_BORDERS__ = {
  schema: 'ATLUNE_SEA_CASE_BORDERS_V1',
  model_confirmed_on: '2026-12-25',
  definition: 'その表示回転数から打ち始めた場合に期待値がちょうど±0になる千円回転率。',
  premises: 'offset=10・持ち玉2,500玉・28玉交換・電サポ玉増減0・現行モデルの実速ペース。本人指定値を表示し、OSでは再計算しません。',
  note: '甘海は前回電サポ25/50/100(120)抜けで表示25/50/100(120)から再開。ライン表示は共通。朝イチ・ラムクリア時はライン-10。遊タイムスルー後（表示688前後）は再発動なし。',
  models: [
    {machine:'アグネスPremium',exit_rounds:[25,50,100],display_borders:['16.9','16.3','14.6'],exact_borders:['16.85','16.29','14.62'],seats:[{store:'kabuki',units:[3254,3255,3256,3257,3258,3259]},{store:'seibu',units:[1232,2066]}]},
    {machine:'大海5Withアグネス・ラム',exit_rounds:[25,50,120],display_borders:['17.8','17.5','16.1'],exact_borders:['17.77','17.47','16.07'],seats:[{store:'kabuki',units:[3250,3251,3252]},{store:'seibu',units:[1233]}]},
    {machine:'大海4SP Withアグネス・ラム',exit_rounds:[25,50,100],display_borders:['17.8','17.5','16.6'],exact_borders:['17.77','17.47','16.57'],seats:[{store:'kabuki',units:[3407]},{store:'seibu',units:[1231]}]}
  ]
};
