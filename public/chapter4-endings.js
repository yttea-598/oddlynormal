// Store a treatment snapshot per performance so a replay never depends on the active journey.
window.Chapter4Endings=(()=>{
 const storageKey='crock.endings.v1';
 const entries=[
  ['vitra-good','Vitra','全员复工'],
  ['vitra-bad','Vitra','最安全的员工'],
  ['nox-good','Nox','自由穿行'],
  ['nox-bad','Nox','请走正门'],
  ['career-good','药剂师','新的开始'],
  ['career-bad','药剂师','零号的继承者'],
  ['career-trial','特殊结局','试营业']
 ];
 const achievement='医者自医',description='没能治好患者，但成功改变了自己的命运。';
 function goodCount(end){return Number(end.vitra==='recovered')+Number(end.nox==='recovered')}
 function idFor(who,end){
  if(who==='career')return end.career==='revoked'?'career-bad':goodCount(end)?'career-good':'career-trial';
  return who+'-'+(end[who]==='recovered'?'good':'bad');
 }
 function caption(who,end){
  const id=idFor(who,end),[,name,title]=entries.find(item=>item[0]===id);
  return name+' · '+title;
 }
 function version(id,record){
  const end=record.result,who=id.split('-')[0];
  if(who==='career'){
   if(id==='career-bad')return end.permanentRounds.map(n=>n===7?'Vitra':'Nox').join('、')+' 使用 239';
   if(id==='career-trial')return '试营业';
   return ['旧版回访','一位患者好转','两位患者好转'][goodCount(end)];
  }
  const route=PatientReturns.route(who,end,record.records);
  return ['两次稳定治疗','三至四次稳定治疗','长期普通抑制','239 永久调适'][Number(route[1])-1];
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
 // Preserve old save keys, but keep the register code out of the player's catalog.
 function emblem(index){
  const icon=document.createElement('i');icon.className='ending-emblem';icon.setAttribute('aria-hidden','true');
  icon.style.backgroundPosition=(index%3*50)+'% '+Math.floor(index/3)*50+'%';
  return icon;
 }
 function rewardNotice(){
  const notice=document.createElement('aside');
  notice.className='c4-reward';notice.setAttribute('role','status');
  notice.innerHTML='<div><span>隐藏成就已解锁</span><strong>'+achievement+'</strong></div><span>'+description+'</span>';
  notice.prepend(emblem(7));
  return notice;
 }
 function markLocked(el){
  const label=document.createElement('span');label.className='ending-seal';label.setAttribute('aria-label','未解锁');
  label.append(emblem(8),'？？？');el.append(label);
 }
 // Preview variants use the same treatment rules as a completed game.
 function previewBank(){
  const bank={achievements:{selfHealer:true}};
  // Number of stable doses, or -1 for a final permanent treatment.
  for(const [v,n] of [[4,4],[2,2],[0,4],[4,0],[0,0],[-1,4],[4,-1],[-1,-1]]){
   const records=Array.from({length:8},(_,i)=>{
    const round=i+1,count=round%2?v:n,stable=Math.ceil(round/2)<=count;
    const ids=round>=7?FinalTreatment.sets[round][count<0?2:stable?0:1]:
     [stable?1:2,...(round<3?[round===1?3:8]:ThirdChapterConfig[round].aux)];
    const formula=ids.map(id=>({id,ml:FinalTreatment.doses[id]}));
    return {round,patient:round%2?'Vitra':'Nox',medicine:stable?'stabilizer':'suppressant',formula};
   });
   const result=FinalTreatment.endings(records),entry={records,result};
   for(const who of ['vitra','nox','career']){
    const id=idFor(who,result);
    (bank[id]??={versions:{}}).versions[version(id,entry)]??=entry;
   }
  }
  return bank;
 }
 function preview(){
  const bank=previewBank(),query=new URLSearchParams(location.search),id=query.get('ending');
  const start=(step,entry,previewEnding=true,line=0)=>Chapter3.start({checkpoint:{
   step:'c4-'+step,chapter4:true,round:8,extended:true,dialogueMoved:true,previewEnding,line,
   records:entry.records,endings:entry.result
  }});
  // Jump into the same game scenes as a complete ending, with preview-only records.
  const scene=query.get('demo')==='personnel'?'personnel':query.get('scene');
  if(scene==='window')return start('endNox',Object.values(bank['nox-good'].versions)[0],true,PatientReturns.farewellLine);
  if(['personnel','newClinic','trialSign'].includes(scene))return start(scene,Object.values(bank['career-trial'].versions)[0]);
  if(['revoked','investigation'].includes(scene))return start(scene,Object.values(bank['career-bad'].versions).find(e=>e.result.permanentRounds.length===2));
  const pair=query.get('pair');
  if(/^[1-4]{2}$/.test(pair)){
   const records=['vitra','nox'].flatMap((who,i)=>{
    const group=bank[who+(pair[i]<=2?'-good':'-bad')];
    const entry=Object.values(group.versions).find(e=>PatientReturns.route(who,e.result,e.records)[1]===pair[i]);
    return entry.records.filter(r=>r.round%2===1-i);
   }).sort((a,b)=>a.round-b.round);
   return start('visitsComplete',{records,result:FinalTreatment.endings(records)},'pair');
  }
  if(!entries.some(e=>e[0]===id))return open(bank);
  const options=Object.values(bank[id].versions);
  const entry=options[Number(query.get('variant'))]||options[0];
  const step=id.startsWith('vitra')?'endVitra':id.startsWith('nox')?'endNox':'career';
  return start(step,entry);
 }
 function open(previews=null){
  const bank=previews||read(),page=document.createElement('article');page.className='c4-ending-book';
  const button=(label,onClick)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onClick;return b};
  function catalog(){
   page.classList.add("catalog");page.replaceChildren();
   const h=document.createElement('h1');
   h.textContent=previews?'结局预览':'结局回顾　'+entries.filter(([id])=>Object.keys(variants(bank[id],id)).length).length+' / 7';page.append(h);
   let category;
   for(const [index,[id,who,title]] of entries.entries()){
    if(category!==who){const heading=document.createElement('h2');heading.textContent=category=who;page.append(heading)}
    const launch=(index,item)=>{
     if(!previews)return play(id,title,item);
     location.assign('?mode=explore&demo=endings&ending='+id+'&variant='+index);
    };
    const saved=Object.entries(variants(bank[id],id)),b=button(saved.length?title:'',()=>{
     if(saved.length===1){launch(0,saved[0][1]);return}
     page.classList.remove("catalog");page.replaceChildren();const h=document.createElement('h2');h.textContent=title;page.append(h);
     for(const [index,[label,item]] of saved.entries())page.append(button(label.replace('使用 239','使用永久调适').replace('239 永久调适','永久调适'),()=>launch(index,item)));
     page.append(button('返回',catalog));
    });
    b.disabled=!saved.length;
    if(saved.length)b.prepend(emblem(index));
    else markLocked(b);
    page.append(b);
   }
   const h2=document.createElement('h2'),reward=document.createElement('p');h2.textContent='隐藏成就';
   if(bank.achievements?.selfHealer)reward.append(emblem(7),achievement+'　'+description);
   else markLocked(reward);
   page.append(h2,reward);
  }
  catalog();InventoryUI.read('结局回顾',page);
 }
 return {open:()=>open(),preview,record,merge,achieved,goodCount,caption,rewardNotice,achievement,description};
})();
