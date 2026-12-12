// Store a treatment snapshot per performance so a replay never depends on the active journey.
window.Chapter4Endings=(()=>{
 const storageKey='crock.endings.v1';
 const entries=[
  ['vitra-good','Vitra','完好无损','assets/pixel-unified-v1/vitra-happy.png'],
  ['vitra-bad','Vitra','最安全的员工','assets/pixel-unified-v1/vitra-neutral.png'],
  ['nox-good','Nox','自由穿行','chapter2-art/nox-smiling-full.png'],
  ['nox-bad','Nox','请走正门','assets/chapter2/nox.png'],
  ['career-good','药剂师','新的开始','chapter2-art/independent-clinic.png'],
  ['career-bad','药剂师','零号的继承者','chapter2-art/basement-archive-center.png'],
  ['career-trial','特殊结局','试营业','chapter2-art/title-town-matte.png']
 ];
 const achievement='医者自医',description='没能治好患者，但成功改变了自己的命运。';
 function goodCount(end){return Number(end.vitra==='recovered')+Number(end.nox==='recovered')}
 function idFor(who,end){
  if(who==='career')return end.career==='revoked'?'career-bad':goodCount(end)?'career-good':'career-trial';
  return who+'-'+(end[who]==='recovered'?'good':'bad');
 }
 function version(id,record){
  const end=record.result,who=id.split('-')[0];
  if(who==='career'){
   if(id==='career-bad')return end.permanentRounds.map(n=>n===7?'Vitra':'Nox').join('、')+' 使用 239';
   if(id==='career-trial')return '试营业';
   return ['旧版回访','一位患者好转','两位患者好转'][goodCount(end)];
  }
  if(end[who]==='recovered')return FinalTreatment.stableCount(record.records,who==='vitra'?7:8)===2?'两次稳定治疗':'三至四次稳定治疗';
  return end[who]==='permanent'?'239 永久调适':'长期普通抑制';
 }
 function read(){return JSON.parse(StoryStorage.getItem(storageKey)||'{}')}
 function merge(existing,incoming,validate){
  const bank={...existing};
  for(const [id,group] of Object.entries(incoming)){
   if(id==='achievements'){
    if(group?.selfHealer!==true||!incoming['career-trial'])throw Error('成就记录无效。');
    bank.achievements={selfHealer:true};continue;
   }
   if(!entries.some(entry=>entry[0]===id))throw Error('未知的结局记录。');
   const bucket={...variants(bank[id],id)};
   for(const entry of Object.values(group?.versions||[group])){
    if(!Array.isArray(entry?.records)||entry.records.length!==8||!entry.records.every(validate)||typeof entry.name!=='string')throw Error('结局记录无效。');
    const result=FinalTreatment.endings(entry.records);
    const legacy=id==='career-good'&&result?.career==='new'&&!goodCount(result)&&(!group.versions||entry.legacy);
    if(!result||(!legacy&&idFor(id.split('-')[0],result)!==id))throw Error('结局与治疗记录不一致。');
    const record={name:entry.name,records:entry.records,result,gender:entry.gender==='female'?'female':'male',date:Number(entry.date)||Date.now(),legacy:!!legacy};
    bucket[version(id,record)]=record;
   }
   bank[id]={versions:bucket};
  }
  return bank;
 }
 function variants(group,id){
  if(!group)return {};
  if(group.versions)return group.versions;
  if(!group.records||!group.result)return {};
  const record={...group,legacy:id==='career-good'&&!goodCount(group.result)};
  return {[version(id,record)]:record};
 }
 function achieved(){return read().achievements?.selfHealer===true}
 function record(who,end){
  if(inHistoryReplay)return false;
  try{
   const bank=read(),id=idFor(who,end),bucket=variants(bank[id],id);
   if(id==='career-trial')bank.achievements={selfHealer:true};
   const item={result:end,records:Chapter3.allSamples(),name:GameState.pharmacistName,gender:GameState.flags.pharmacistGender,date:Date.now()};
   bucket[version(id,item)]=item;bank[id]={versions:bucket};StoryStorage.setItem(storageKey,JSON.stringify(bank));return true;
  }catch{ItemNotice.show('结局暂未写入本机，请保留当前页面。');return false}
 }
 function play(id,title,e){
  const who=id.split('-')[0],first=e.records.find(r=>r.round===1);
  const flags={introComplete:true,labRecipes:true,extendedRecipes:true,undergroundOpen:true,pharmacistGender:e.gender||'male'};
  const step={vitra:'c4-endVitra',nox:'c4-endNox',career:'c4-career'}[who];
  const at={stage:'chapter3',flags,three:{round:8,step,chapter4:true,line:0,records:e.records.filter(r=>r.round!==1),first,intakes:[3,4,5,6,7,8],extended:true,permission:true,dialogueMoved:true,endings:e.result,replayEnding:who,legacyCareer:id==='career-good'&&!goodCount(e.result),evidence:['zero','staff'],name:e.name,flags}};
  JournalReplay.open([{id:'ending-'+id,text:title,kind:'checkpoint',at}],0,e.name,{sample:first,endingReplay:true});
 }
 function open(){
  const bank=read(),page=document.createElement('article');page.className='c4-ending-book';
  const button=(label,onClick)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onClick;return b};
  function catalog(){
   page.replaceChildren();
   const h=document.createElement('h1');
   h.textContent='结局回顾　'+entries.filter(([id])=>Object.keys(variants(bank[id],id)).length).length+' / 7';page.append(h);
   let category;
   for(const [id,who,title,cover] of entries){
    if(category!==who){const heading=document.createElement('h2');heading.textContent=category=who;page.append(heading)}
    const saved=Object.entries(variants(bank[id],id)),b=button(saved.length?title:'🔒　？？？',()=>{
     if(saved.length===1){play(id,title,saved[0][1]);return}
     page.replaceChildren();const h=document.createElement('h2');h.textContent=title;page.append(h);
     for(const [label,item] of saved)page.append(button(label,()=>play(id,title,item)));
     page.append(button('返回',catalog));
    });
    b.disabled=!saved.length;
    if(saved.length){const img=new Image();img.alt='';img.src=cover;b.prepend(img)}
    page.append(b);
   }
   const h2=document.createElement('h2'),reward=document.createElement('p');h2.textContent='隐藏成就';
   reward.textContent=bank.achievements?.selfHealer?achievement+'　'+description:'🔒　？？？';page.append(h2,reward);
  }
  catalog();InventoryUI.read('结局回顾',page);
 }
 return {open,record,merge,achieved,goodCount,achievement,description};
})();
