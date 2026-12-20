// 和谐指数只反映现行标准。旧仪器单独评估初诊留样的身体反应，结局仍由实际用药决定。
window.TreatmentRatings={
 // 各轮依次为稳定、普通抑制、永久调适。末两轮的两种抑制配方不可混用。
 scores:{1:[50,92],2:[55,94],3:[46,96],4:[58,96],5:[60,97],6:[62,98],7:[54,98,100],8:[56,99,100]},
 score(round,scheme){
  return this.scores[round]?.[{stabilizer:0,suppressant:1,permanent:2}[scheme]];
 },
 // 仅转换旧版本写入的稳定剂分数。保留玩家的药底、剂量和剧情进度。
 restore(dose){
  const legacy=[null,57,64,66,68,70,72,74,76];
  if(dose?.medicine!=='stabilizer'||!this.scores[dose.round]||legacy[dose.round]!==dose.harmony)return dose;
  return {...dose,harmony:this.score(dose.round,dose.medicine)};
 },
 suppressant:'能力强度进一步降低，控制效果良好，社会适应性显著提升。',
 stable:{
  1:{analysis:'石化能力仍有明显波动，未达到统一调适标准。',chart:'预计石化反应仍不稳定，难以达到调适目标。'},
  2:{analysis:'能力波动仍较频繁，未达到统一调适标准。',chart:'穿墙能力的强度未见下降，控制效果不佳。',history:'穿墙反应仍不稳定，未达到调适目标。'},
  3:{analysis:'能力反应仍存在明显波动，调适效果有限，未达到统一调适标准。',chart:'能力波动仍较明显，治疗效果不佳，未达到预期调适目标。',history:'能力反应未得到有效控制，调适效果未达标准。'},
  4:{analysis:'能力反应仍不稳定，治疗效果低于预期，未达到统一调适标准。',chart:'穿墙能力仍有失控风险，治疗效果低于预期。',history:'穿墙能力未能保持稳定，调适效果不佳。'},
  5:{analysis:'仍检出异常能力反应，治疗效果有限，未达到统一调适标准。',chart:'仍存在非自主石化的风险，调适效果有限。',history:'石化反应未得到有效控制，未达到调适目标。'},
  6:{analysis:'仍检出明显的能力波动，未达到统一调适标准。',chart:'穿墙能力仍不稳定，控制效果未达预期。',history:'穿墙反应仍有明显波动，调适效果有限。'},
  7:{analysis:'仍检出明显的石化反应，未达到统一调适标准。'},
  8:{analysis:'仍检出明显的穿墙反应，未达到统一调适标准。'}
 },
 analysis(dose){
  if(dose.medicine==='suppressant'||dose.formula?.some(t=>t.id===2))return this.suppressant;
  return this.stable[dose.round].analysis;
 },
 chart(dose,history=false){
  if(dose.medicine==='suppressant'){
   if(dose.round>=7&&FinalTreatment.classify(dose.round,dose.formula)==='permanent')
    return '永久调适完成，特殊能力预计将被彻底消除。';
   return this.suppressant;
  }
  const row=this.stable[dose.round];
  return (history&&row.history)||row.chart||row.analysis;
 },
 firstRetest:{
  stabilizer:{score:88,verdict:'能力控制改善，未见新增机能损伤风险。'},
  suppressant:{score:48,verdict:'能力减弱，但自主控制未改善；存在进一步视力衰退风险。'}
 }
};
