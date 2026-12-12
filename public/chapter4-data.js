// Final visits share the same cabinet. Only a confirmed prescription counts.
window.FinalTreatment={
 doses:{1:3,2:3,3:2,4:1,5:3,6:4,7:2,8:2,9:1},
 sets:{7:[[1,6,7,8,9],[2,6,7,8,9],[2,3,6,7,9],[2,3,6,8,9],[2,3,7,8,9]],8:[[1,5,6,8,9],[2,5,6,8,9],[2,3,5,6,9],[2,3,5,8,9],[2,3,6,8,9]]},
 names:{stabilizer:'稳定治疗',suppressant:'普通抑制治疗',permanent:'永久调适'},
 direction(ids){
  if(ids.includes(1))return 'stabilizer';
  if(!ids.includes(2))return null;
  return ids.includes(3)&&ids.includes(9)?'permanent':'suppressant';
 },
 classify(round,formula){
  if(formula?.length!==5||formula.some(t=>t.ml!==this.doses[t.id]))return null;
  const ids=formula.map(t=>t.id).sort((a,b)=>a-b);
  if(!this.sets[round]?.some(set=>set.every((id,i)=>id===ids[i])))return null;
  return this.direction(ids);
 },
 score(round,scheme){
  if(scheme==='permanent')return 100;
  return scheme==='suppressant'?(round===7?98:99):(round===7?74:76);
 },
 evaluation(dose){
  const scheme=this.classify(dose.round,dose.formula);
  if(scheme==='permanent')return '永久调适完成，特殊能力预计将被彻底消除。';
  if(scheme==='suppressant')return dose.round===7?'特殊能力进一步减弱。':'穿墙能力进一步减弱。';
  return dose.round===7?'能力控制有所改善，保留原有特殊能力。':'能力波动预计减少，保留原有穿墙能力。';
 },
 stableCount(records,round){return records.filter(r=>r.round%2===round%2&&r.round<=round&&r.medicine==='stabilizer').length},
 endings(records){
  if(records.length!==8||new Set(records.map(r=>r.round)).size!==8||records.some(r=>!Number.isInteger(r.round)||r.round<1||r.round>8))return null;
  const last=round=>this.classify(round,records.find(r=>r.round===round).formula);
  if(!last(7)||!last(8))return null;
  const permanentRounds=[7,8].filter(round=>last(round)==='permanent');
  const reason=round=>permanentRounds.includes(round)?'permanent':this.stableCount(records,round)>=2?'recovered':'decline';
  return {vitra:reason(7),nox:reason(8),career:permanentRounds.length?'revoked':'new',permanentRounds};
 }
};
Object.assign(ThirdChapterVisits,{
 7:{name:'Vitra',kind:'美杜莎 · 第三次复诊',previous:5,portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:['能力异常','机能衰退','局部擦伤','外部光照刺激','魔力积热'],intro:[['我能更好地控制好自己石化的能力了，而且眼睛也在好转，但……有些地方还没恢复……','公司的报告说我越来越符合标准了，可是我的眼睛和小蛇们都没恢复到原来的样子。'],['Vitra','灯光还是会刺激眼睛，最近蛇发根部发烫，而且感觉皮肤特别脆弱，带个护目镜都会磨破皮肤。视力也有点模糊。']],stable:[['player','我会继续帮助你控制石化，也会处理眼睛、擦伤和积热的情况。'],['Vitra','那太好了！我确实想要自己能够控制它。']],suppress:[['player','这次使用的是医疗管理部门强烈推荐的调适方案。它能彻底消除你的石化能力，但这个过程可能无法逆转。'],['Vitra','彻底消除？那就是说……我以后再也不会把别人变成石头了？'],['player','是的，但你也可能永远失去这项能力。'],['Vitra','……至少公司以后不用再担心我了。'],['Vitra','奇怪……她们怎么都不动了？'],['Vitra','……原来这就是100分。']]},
 8:{name:'Nox',kind:'幽灵 · 第三次复诊',previous:6,portrait:'assets/chapter2/nox.png',symptoms:['能力异常','身体机能衰弱','持续疲劳','外部环境振动','魔力积热'],intro:[['最近我已经能自主决定什么时候穿墙了。','医生！我越来越难穿过墙壁了。有时身体明明很轻，却什么都做不了。'],['Nox','机器振动还是会让我不舒服，最近工作一久身体就发烫、很累。休息后身体边缘也会变得虚弱，偶尔还是失控。']],stable:[['player','这次的药会继续帮助你稳定身体，减少外界振动对你的影响，也能缓解疲劳和魔力积热。'],['Nox','那我以后还是可以自己穿墙，对吧？'],['player','我们会尽量保留你的能力，帮助你重新控制它，而不是把它消除。'],['Nox','那就好！我还想继续做一个能穿墙的幽灵呢。']],suppress:[['player','这次使用的是医疗管理部门强烈推荐的永久调适方案。它能彻底消除你的穿墙能力，但这个过程可能无法逆转。'],['Nox','彻底消除？那就是说……我以后再也不能穿墙了？'],['player','是的，不过这样也不会再发生意外穿墙的情况。'],['Nox','可是……那我还是幽灵吗？'],['Nox','好吧……']]}
});

ThirdChapterVisits[7].ordinary=[['player','这次是普通抑制治疗，会减弱石化反应。'],['Vitra','行吧。']];
ThirdChapterVisits[8].ordinary=[['player','这次是普通抑制治疗。它会降低你穿墙能力的强度，同时处理身体疲劳和魔力积热的问题。'],['Nox','所以不是永久消除，对吧？'],['player','不是永久调适方案，但你的穿墙能力还是会进一步减弱。'],['Nox','好吧……希望这次之后，我至少不用再担心突然掉进地板里了。']];
