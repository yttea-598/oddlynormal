// Durable bookmarks use the same scene entry points as history, in a fresh page.
// Manual slots and chapter openings are independent of the continuing journey.
window.GameSaves=(()=>{
 const namespace=Chapter2.preview?'crock.saves.preview.v1':'crock.saves.v1';
 const currentKey=namespace+'.current',pendingKey=clinicStoragePrefix+namespace+'.pending';
 const chapterNames={1:'第一章',2:'第二章',3:'第三章',4:'第四章'};
 const labels={intro:'药剂师报到',email:'诊所邮件',guide:'调适指南',register:'药剂登记表',prepare:'配药准备',ready:'患者来访',vitra:'Vitra 问诊',diagnosis:'症状记录',brew:'配制药剂',dose:'确认给药',treatment:'治疗反馈',report:'治疗报告',print:'打印病历',printing:'打印病历',collect_report:'收取病历',report_notice:'收取病历',archive:'病历归档',puzzle1:'档案柜',filing:'病历归档',old_guide:'旧指南',scene8_complete:'章节交接',review:'诊疗室',title:'章节开场',arrival:'Nox 来访',observe:'观察 Nox',medical:'Nox 病历',treated:'治疗反馈',missing:'诊所里的异动',crossing:'诊所里的异动',nextRoom:'前往隔壁',galleryArrival:'旧储藏室',frames:'整理画作',secret:'隐藏通道',entrance:'隐藏通道',labArrival:'研究室',darkness:'研究室',lamp:'研究室',papers:'实验记录',ink:'实验记录',discovery:'隐藏字迹',record:'拼合记录',answers:'整理实验记录',solved:'研究目标',research:'旧配方',formula:'旧配方',learned:'收录配方',appointment:'复诊预约邮件',notice:'复诊预约邮件',done:'本章结束'};
 const secondSteps=new Set(['title','arrival','observe','medical','diagnosis','brew','dose','treated','missing','crossing','nextRoom','galleryArrival','frames','secret','entrance','labArrival','darkness','lamp','paperDiscovery','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice','done']);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 function doseValid(d){return object(d)&&['stabilizer','suppressant'].includes(d.medicine)&&Array.isArray(d.formula)&&d.formula.length>=2&&d.formula.length<=5&&d.formula.every(t=>object(t)&&Number.isFinite(t.id)&&Number.isFinite(t.ml))}
 function valid(r){
  const p=r?.payload,a=p?.at;
  if(r?.version!==1||![1,2,3,4].includes(r.chapter)||!Number.isFinite(r.createdAt)||!object(a)||!GameState.stages.includes(a.stage)||!object(a.flags)||typeof p.name!=='string'||(!p.name&&!(a.stage==='intro'&&a.film>=0))||!Array.isArray(p.journal)||!object(p.row)||typeof p.row.id!=='string'||typeof p.row.text!=='string')return false;
  if(p.sample&&!doseValid(p.sample))return false;
  if(p.journal.some(e=>!object(e)||typeof e.id!=='string'||typeof e.text!=='string'))return false;
  if((r.chapter===2)!==!!a.two||(r.chapter>=3)!==!!a.three)return false;
  if(a.three&&(!(thirdLabels[a.three.step]||window.Chapter4?.titleFor(a.three.step))||!ThirdChapterVisits[a.three.round]||!Array.isArray(a.three.records)||a.three.records.some(d=>!doseValid(d))))return false;
  if(a.two&&(!object(a.two)||!secondSteps.has(a.two.step)||!Number.isInteger(a.two.line)||a.two.line<0||!Array.isArray(a.two.order)||a.two.order.length!==4||new Set(a.two.order).size!==4||a.two.order.some(n=>![0,1,2,3].includes(n))||!Array.isArray(a.two.draftAnswers)||a.two.draftAnswers.some(v=>typeof v!=='string')||a.two.dose&&!doseValid(a.two.dose)))return false;
  const b=a.bench;
  if(b){
   const phases=b.brewingVersion===2?['stock','pipe','filter','heat','transport','cork','labels','output','taken']:['stock','choose-base','pipe','filter','heat','cool','output','taken'];
   if(!object(b)||!phases.includes(b.phase)||!object(b.tubes)||Object.values(b.tubes).some(t=>!object(t)||!Number.isFinite(t.ml))||!Array.isArray(b.cells)||!Number.isInteger(b.step)||b.step<0||b.pending&&!doseValid(b.pending))return false;
   if(b.brewingVersion===2&&b.phase!=='stock'){
    const board=BrewBoards[a.three?.round||(a.two?2:1)];
    if(!board||b.step>=board.routes.length||b.phase!=='taken'&&(b.cells.length!==board.layout.length||b.cells.some(c=>typeof c!=='string')))return false;
   }
  }
  return true;
 }
 function empty(){return {version:1,manual:[null,null,null],chapters:{}}}
 function bank(){
  const raw=StoryStorage.getItem(namespace);if(!raw)return empty();
  const b=JSON.parse(raw);if(b?.version!==1||!Array.isArray(b.manual)||b.manual.length!==3||!object(b.chapters))throw Error('存档目录暂时无法读取，请保留此浏览器的数据。');return b;
 }
 function latest(){
  try{
   const r=JSON.parse(StoryStorage.getItem(currentKey));
   if(valid(r))return r;
   if(Chapter2.preview||inHistoryReplay)return null;
   // 兼容仅保存了第三章独立进度的旧版本。正常游戏只写统一存档。
   const old=window.Chapter3?.legacySave();if(!old)return null;
   const {journal=[],draft,...three}=old;
   const at={stage:'chapter3',flags:three.flags||{},three};
   if(draft?.pending)at.bench={phase:'taken',tubes:{},cells:[],step:0,pending:draft.pending};
   const migrated={version:1,chapter:three.chapter4||three.round>=7||three.step.startsWith('c4-')?4:3,createdAt:Date.now(),
    payload:{at,row:{id:'',text:'',kind:'checkpoint'},name:three.name,sample:three.first,journal}};
   return valid(migrated)?migrated:null;
  }catch{return null}
 }
 function canCapture(){
  if(inHistoryReplay||GameState.mode!=='story'||restoring||GameState.restoring||NameEntry.active||JournalReplay.active||document.querySelector('#dialogue-journal[open]'))return false;
  const title=document.querySelector('#title-screen:not([hidden])');
  if(title)return !title.inert&&title.classList.contains('film-screen')&&!!title.querySelector('.history-stage[data-line]');
  if(!GameState.pharmacistName||NarrativeDialogue.busy||StoryPrompt.busy||CabinetPuzzle.busy||FollowupChapter.printing)return false;
  if(Encounter.active&&!NarrativeDialogue.active&&!Encounter.inspectReady)return false;
  if(document.querySelector('main').inert&&!NarrativeDialogue.active&&!StoryPrompt.active&&!InventoryUI.readerActive&&!Dispensary.active&&!Encounter.inspectReady&&!ComputerScene.active&&!RegisterScene.active&&!CabinetScene.active)return false;
  return true;
 }
 function capture(chapter=null){
  if(!chapter&&!canCapture())return null;
  let at=JournalReplay.capture(),row={id:'',text:'',kind:'checkpoint'};
  if(!at)return null;
  if(!chapter&&NarrativeDialogue.active)row={id:at.line||'',text:NarrativeDialogue.sourceText,kind:'line'};
  if(chapter===1){at={stage:'intro',flags:{...GameState.flags},reader:'药剂师'};row.text='工作证'}
  if(chapter===2)at={stage:'chapter2',flags:{...GameState.flags},two:Chapter2.bookmark()};
  if(chapter>=3)at={stage:'chapter3',flags:{...GameState.flags},three:Chapter3.bookmark()};
  const r=clone({version:1,chapter:chapter||(at.three?(at.three.chapter4||at.three.round>=7?4:3):at.two?2:1),createdAt:Date.now(),payload:{at,row,name:GameState.pharmacistName,sample:GameState.sample}});
  r.payload.journal=DialogueJournal.entries;
  return valid(r)?r:null;
 }
 let dialog=null,frozen=null,playing=false,pausedHere=false,focusBefore=null,restoring=false,navigating=false,timer=null,storageWarned=false,confirmAction=null;
 function warn(){if(!storageWarned){storageWarned=true;ItemNotice.show('存档未能写入，请保持此页面打开。')}}
 function persistCurrent(r){if(!valid(r))return false;try{StoryStorage.setCurrent(currentKey,r);storageWarned=false;return true}catch{warn();return false}}
 function checkpoint(){if(dialog?.open||navigating)return;const r=capture();if(r)persistCurrent(r)}
 function schedule(){if(inHistoryReplay||navigating||restoring)return;clearTimeout(timer);timer=setTimeout(checkpoint,350)}
 function storeOpening(r,onlyIfMissing=false){
  try{
   const b=bank();
   if(onlyIfMissing&&valid(b.chapters[r.chapter]))return;
   b.chapters[r.chapter]=r;StoryStorage.setItem(namespace,JSON.stringify(b));
  }catch{warn()}
 }
 function chapterEntry(chapter){
  if(inHistoryReplay||restoring)return;
  const r=capture(chapter);if(!r)return;
  persistCurrent(r);storeOpening(r);
 }
 const thirdLabels={title:'章节开场',arrival:'复诊问询',observe:'观察病症',medical:'复诊病历',brew:'配制药剂',dose:'确认给药',treated:'治疗反馈',question:'和谐指数',leave:'复诊结束',reviewNew:'查阅新报告',missingBody:'检测疑问',toLab:'前往研究室',oldLab:'旧分析仪',oldHome:'旧分析仪主面板',vitraAppointment:'Vitra 复诊预约',oldSelect:'选择留样',oldTesting:'检测留样',oldResult:'扩展报告',difference:'对照检测结果',compare:'核对指南',comparisonThought:'治疗目标',folder:'配方档案',document:'辅助原料配方',recipes:'阅读配方',recipeThought:'新配方',collect:'收录配方',returnClinic:'Nox 复诊预约',days:'几天后',appointment:'Nox 复诊预约',mail:'医疗管理部门邮件',mailThought:'永久调适方案',archiveMap:'前往研究室',archiveLab:'历史研究档案',archives:'历史研究档案',transferred:'封存档案',transferRecord:'档案转移记录',permission:'调阅申请',floor:'地下入口',passageStatus:'通道状态',complete:'地下诊疗室已开放'};
 function description(r){const a=r.payload.at;return chapterNames[r.chapter]+' · '+((a.three?'第 '+a.three.round+' 轮 · '+(thirdLabels[a.three.step]||window.Chapter4?.titleFor(a.three.step)||'诊所'):labels[a.two?.step||a.stage])||'诊所')}
 // Read the identity that belongs to this journey, including pre-bookmark saves.
 function chosenIdentity(name,flags,journal){
  const registered=flags?.registeredName;
  if(typeof registered==='string'&&registered)return {name:registered,gender:flags.pharmacistGender};
  if(!name||name==='药剂师'&&!(Array.isArray(journal)&&journal.some(row=>row?.id==='named')))return null;
  return {name,gender:flags?.pharmacistGender};
 }
 function savedIdentity(){
  const first=Chapter1.saved(),second=Chapter2.saved();
  const named=chosenIdentity(first?.name,first?.flags,first?.journal)||chosenIdentity(second?.name,second?.flags,second?.journal);
  if(named)return named;
  try{
   const opening=bank().chapters[1]?.payload;
   return chosenIdentity(opening?.name,opening?.at?.flags,opening?.journal);
  }catch{return null}
 }
 function chapterIdentity(){
  const last=latest()?.payload;
  return chosenIdentity(GameState.pharmacistName,GameState.flags,DialogueJournal.entries)
   ||chosenIdentity(last?.name,last?.at.flags,last?.journal)||savedIdentity();
 }
 function chapterOpening(chapter){
  if(!chapterNames[chapter])return null;
  const previous=latest(),identity=chapterIdentity(),name=identity?.name||'药剂师';
  const gender=identity?.gender||GameState.flags.pharmacistGender||previous?.payload.at.flags.pharmacistGender;
  const flags=gender?{pharmacistGender:gender}:{};
  // Chapter starts are fresh checkpoints: never inherit future unlocks or an unfinished puzzle.
  if(identity)flags.registeredName=identity.name;
  if(chapter>=2)Object.assign(flags,{introComplete:true,emailOpened:true,workGuideRead:true,guideCollected:true,registerCollected:true,registerRead:true,basicRead:true,vitraInterviewComplete:true,symptomsRead:true,treatmentComplete:true,reportAvailable:true,reportReviewed:true,reportPrinted:true,reportCollected:true,reportFiled:true,cabinetSeen:true,cabinetUnlocked:true,oldGuideCollected:true,scenes678Complete:true});
  const first={round:1,patient:'Vitra',medicine:'stabilizer',harmony:TreatmentRatings.score(1,'stabilizer'),formula:[{id:1,ml:3},{id:3,ml:2}],heat:'完成',sealed:true};
  const second={round:2,patient:'Nox',medicine:'stabilizer',harmony:TreatmentRatings.score(2,'stabilizer'),formula:[{id:1,ml:3},{id:8,ml:2}],heat:'完成',sealed:true};
  const at={stage:chapter===1?'intro':'chapter'+Math.min(3,chapter),flags,chapterOpening:chapter};
  if(chapter===2)at.two={step:'title',line:0,order:[2,0,3,1],draftAnswers:['',''],dose:null,recorded:false,lit:false,seenIntro:false,seenLit:false,seenDark:false,recordDone:false,recipes:false,mapSeen:{clinic:true}};
  if(chapter===3){flags.labRecipes=true;at.three={round:3,step:'title',line:0,records:[second],intakes:[],newRead:false,oldRead:false,comparison:false,extended:false,removed:[],dialogueMoved:false,dialoguePosition:null,first,flags,name}}
  if(chapter===4){Object.assign(flags,{labRecipes:true,extendedRecipes:true,undergroundOpen:true});const doses={1:3,2:3,3:2,4:1,5:3,6:4,7:2,8:2,9:1};const records=[second,...[3,4,5,6].map(n=>({round:n,patient:n%2?'Vitra':'Nox',medicine:'stabilizer',harmony:ThirdChapterConfig[n].harmony[0],formula:[1,...ThirdChapterConfig[n].aux].map(id=>({id,ml:doses[id]})),heat:'完成',sealed:true,filtered:n>=5}))];at.three={round:6,step:'c4-title',chapter4:true,needsPlayerName:!identity,line:0,records,intakes:[3,4,5,6],extended:true,permission:true,comparison:true,oldRead:true,newRead:true,dialogueMoved:true,clutterVersion:6,floorIntroduced:true,removed:['crate','book','box','scroll','basket','rearcrate'],first,flags,name}}
  return {version:1,chapter,createdAt:Date.now(),payload:{at,row:{id:'',text:chapterNames[chapter]+'开头',kind:'checkpoint'},name,sample:chapter>=2?first:null,journal:[]}};
 }
 function startChapter(chapter){
  const record=chapterOpening(chapter);if(!record)return;
  const begin=()=>load(record);
  if(playing)confirm('从'+chapterNames[chapter]+'开头重新开始？手动存档会保留。',begin,chapter);else begin();
 }
 function message(text){dialog.querySelector('[role=status]').textContent=text}
 function button(text,fn,disabled=false){const b=PixelUI.button(text,fn,{disabled});b.type='button';return b}
 function close(){
  if(!dialog?.open)return;confirmAction=null;dialog.close();frozen=null;
  if(pausedHere){pausedHere=false;GameClock.resume()}
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 function confirm(text,fn,chapter=null){
  const region=dialog.querySelector('.save-confirm');
  // Only chapter restarts belong next to the chapter choices.
  if(chapter){
   region.dataset.chapter=chapter;
   dialog.querySelector('.chapter-starts nav').append(region);
  }else{
   delete region.dataset.chapter;
   dialog.querySelector('.save-scroll').after(region);
  }
  region.replaceChildren();region.hidden=false;confirmAction=fn;
  const p=document.createElement('p');p.textContent=text;region.append(p,button('确认',()=>{const action=confirmAction;confirmAction=null;region.hidden=true;action?.()}),button('取消',()=>{confirmAction=null;region.hidden=true}));region.querySelector('button').focus();
  if(chapter)region.scrollIntoView({block:'nearest'});
 }
 function saveSlot(index){
  if(!frozen||!valid(frozen))return message('请回到游戏，待当前场景显示完成后再存档。');
  try{const b=bank();const r=clone(frozen);r.createdAt=Date.now();b.manual[index]=r;StoryStorage.setItem(namespace,JSON.stringify(b));render();message('已保存至手动存档 '+(index+1)+'。')}
  catch{message('保存失败，原有存档未被覆盖。请保持此页面打开。')}
 }
 // Changing language rebuilds the localized scene using the normal resume path.
 // Only stage a session restore, never write to the player's manual save slots.
 function prepareReload(r){
  if(!r){
   if(GameState.mode==='explore'||document.querySelector('#title-screen:not([hidden]):not(.film-screen)'))return true;
   r=capture();
   if(!r)return false;
  }
  try{sessionStorage.setItem(pendingKey,StoryStorage.pack(JSON.stringify(r)))}
  catch{return false}
  navigating=true;clearTimeout(timer);return true;
 }
 function load(r){
  if(!valid(r)){if(dialog)message('这个存档无法读取，请选择其他存档。');return false}
  if(!prepareReload(r)){if(dialog)message('暂时无法读取存档，请保持此页面打开。');else ItemNotice.show('暂时无法读取存档。');return false}
  // A fresh page cancels all old dialogue, animation and puzzle callbacks together.
  const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.delete('demo');url.searchParams.delete('sceneReplay');url.hash='';
  // The initial title has no running encounter to tear down.
  if(PixelUI.screenHost.fullscreenElement&&document.querySelector('#title-screen.title-home:not([hidden])')){
   close();navigating=false;
   return resumePending();
  }
  if(location.protocol!=='file:'&&window===window.top&&document.fullscreenElement===document.documentElement){
   // Navigation exits browser fullscreen. Keep its owner alive and reload only the
   // playable document. Later loads replace this same frame, never nest another.
   GameClock.pause();
   window.ClinicAudio?.context?.suspend().catch(()=>{});
   for(const modal of document.querySelectorAll('dialog[open]'))modal.close();
   const frame=document.createElement('iframe');
   frame.id='save-session';frame.title=document.title;frame.allow='autoplay; fullscreen';
   frame.src=url.href;frame.onload=()=>frame.contentWindow.focus();
   document.body.classList.add('save-host');document.body.append(frame);
  }else location.replace(url.href);
  return true;
 }
 function render(){
  const body=dialog.querySelector('.save-list');body.replaceChildren();dialog.querySelector('.save-confirm').hidden=true;confirmAction=null;
  let b;try{b=bank()}catch{message('存档目录暂时无法读取。请保留当前浏览器的数据。');return}
  function slot(title,r,index){
   const section=document.createElement('section');section.className='save-slot';const copy=document.createElement('div'),h=document.createElement('h3');h.textContent=title;copy.append(h);
   const usable=valid(r),p=document.createElement('p');p.textContent=usable?description(r)+' · '+r.payload.name:r?'存档无法读取':'尚未存档';copy.append(p);
   if(usable){const time=document.createElement('time');time.dateTime=new Date(r.createdAt).toISOString();time.textContent=new Date(r.createdAt).toLocaleString(ClinicLanguage.en?'en-GB':'zh-CN',{hour12:false});copy.append(time)}
   const actions=document.createElement('div');actions.className='save-slot-actions';
   if(index!==null)actions.append(button('保存',()=>r?confirm('覆盖手动存档 '+(index+1)+'？',()=>saveSlot(index)):saveSlot(index),!frozen));
   actions.append(button('读取',()=>playing?confirm('读取此存档并离开当前场景？',()=>load(r)):load(r),!usable));section.append(copy,actions);body.append(section);
  }
  b.manual.forEach((r,i)=>slot('手动存档 '+(i+1),r,i));
  slot('最近自动存档',latest(),null);
  const heading=document.createElement('h2');heading.textContent='章节自动存档';body.append(heading);
  const chapters=Object.keys(b.chapters).sort((a,c)=>Number(a)-Number(c));
  if(!chapters.length){const p=document.createElement('p');p.className='save-empty';p.textContent='进入新章节时，会在这里自动保存。';body.append(p)}
  else chapters.forEach(n=>slot((chapterNames[n]||'第 '+n+' 章')+' · 章节开头',b.chapters[n],null));
 }
 function exportSave(){
  try{const data={format:'crock-portable-save',version:1,exportedAt:Date.now(),bank:bank(),current:frozen||latest(),endings:JSON.parse(StoryStorage.getItem('crock.endings.v1')||'{}')};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=ClinicText('oddlynormal·见怪不怪_存档_')+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('存档已导出。请将这个 JSON 文件一起复制到另一台电脑。')}catch{message('导出失败，请保留当前浏览器数据。')}
 }
 async function importSave(file){
  if(!file)return;
  try{
   if(file.size>30*1024*1024)throw Error('存档文件过大。');
   const data=JSON.parse(await file.text()),b=data.bank;
   if(data.format!=='crock-portable-save'||data.version!==1||b?.version!==1||!Array.isArray(b.manual)||b.manual.length!==3||!object(b.chapters)||b.manual.some(r=>r!==null&&!valid(r))||Object.entries(b.chapters).some(([n,r])=>![1,2,3,4].includes(+n)||!valid(r)||+n!==r.chapter)||data.current!==null&&!valid(data.current)||!object(data.endings))throw Error('文件不是有效的游戏存档。');
   const endings=Chapter4Endings.merge({},data.endings,doseValid);
   confirm('导入后将替换本浏览器的手动存档和当前进度，已解锁结局会合并。建议先导出原存档。',()=>{
    const keys=[namespace,currentKey,'crock.endings.v1'],backup=keys.map(k=>StoryStorage.getItem(k));
    try{const merged=Chapter4Endings.merge(JSON.parse(backup[2]||'{}'),endings,doseValid);StoryStorage.setItem(namespace,JSON.stringify(b));if(data.current)StoryStorage.setItem(currentKey,JSON.stringify(data.current));else StoryStorage.removeItem(currentKey);StoryStorage.setItem(keys[2],JSON.stringify(merged));frozen=null;render();message('导入成功。可以读取手动存档或继续导入的进度。');if(data.current)load(data.current)}catch{keys.forEach((k,i)=>{try{if(backup[i]===null)StoryStorage.removeItem(k);else StoryStorage.setItem(k,backup[i])}catch{}});message('导入未完成，已保留原存档。')}
   });
  }catch(e){message(e.message||'无法读取这个文件，原存档未改变。')}
 }
 function open(){
  if(inHistoryReplay||dialog?.open)return;if(new URLSearchParams(location.search).has('demo')){ItemNotice.show('分场试玩不存档。可从试玩入口进入完整游戏。');return;}
  focusBefore=document.activeElement;
  const live=capture();
  playing=!document.querySelector('#title-screen:not([hidden]):not(.film-screen)');
  if(live)persistCurrent(live);
  frozen=live||latest();
  pausedHere=!GameClock.paused;if(pausedHere)GameClock.pause({keepMusic:true});
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='save-dialog';dialog.setAttribute('aria-labelledby','save-title');
   dialog.innerHTML='<header><div><small>能力调适诊所</small><h1 id="save-title">存档与读取</h1></div></header><div class="save-scroll"><section class="chapter-starts" aria-labelledby="chapter-starts-title"><h2 id="chapter-starts-title">从章节开头开始</h2><p>直接检查各章内容，自动备齐前章所需资料；手动存档保留。</p><nav aria-label="选择章节开头"></nav></section><p class="save-help">手动存档随时保留；新章节自动保存至独立档案。</p><div class="save-list"></div></div><div class="save-confirm" hidden></div><p role="status" aria-live="polite"></p>';
   for(const [number,title] of Object.entries(chapterNames)){const b=button(title+' · 从开头开始',()=>startChapter(Number(number)));b.dataset.chapterStart=number;dialog.querySelector('.chapter-starts nav').append(b)}
   const transfer=document.createElement('section');transfer.className='save-transfer';const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;input.setAttribute('aria-label','选择导入的游戏存档');input.onchange=()=>{importSave(input.files[0]);input.value=''};transfer.append(button('导出存档',exportSave),button('导入存档',()=>input.click()),input);dialog.querySelector('.save-help').after(transfer);
   dialog.querySelector('header').append(button('返回',close));dialog.addEventListener('cancel',e=>{e.preventDefault();close()});document.body.append(dialog);
  }
  dialog.querySelector('.save-help').textContent='进度会自动保存。三个手动存档可分别保留想回来的位置。';
  message(live?'选择一个手动存档，保存当前位置。':frozen?'可将最近的自动进度保存到手动存档。':'开始游戏后，这里即可保存和读取进度。');render();dialog.showModal();dialog.querySelector('.save-scroll').scrollTop=0;dialog.querySelector('header button').focus();
 }
 function resumePending(){
  if(inHistoryReplay)return false;
  let r;try{const raw=StoryStorage.unpack(sessionStorage.getItem(pendingKey));if(!raw)return false;r=JSON.parse(raw);sessionStorage.removeItem(pendingKey)}catch{try{sessionStorage.removeItem(pendingKey)}catch{}return false}
  if(!valid(r)){setTimeout(()=>ItemNotice.show('这个存档无法读取，请选择其他存档。'),100);return false}
  // Early chapter shortcuts could store a generic occupation over the original badge.
  if(r.chapter===4&&r.payload.name==='药剂师'&&!chosenIdentity(r.payload.name,r.payload.at.flags,r.payload.journal)&&!r.payload.at.three.needsPlayerName){
   const nested=r.payload.at.three;
   const identity=chosenIdentity(nested.name,nested.flags,r.payload.journal)||savedIdentity();
   if(identity){
    r.payload.name=identity.name;nested.name=identity.name;
    r.payload.at.flags.registeredName=identity.name;
   }
  }
  restoring=true;persistCurrent(r);
  if(r.payload.at.chapterOpening===r.chapter&&r.chapter>1)storeOpening(r,true);
  // enter() may await a player-controlled line. Do not treat that wait as loading.
  const ready=()=>{if(restoring){restoring=false;schedule()}};
  PixelArt.holdEntry();
  JournalReplay.restore(clone(r.payload)).then(ready,()=>{restoring=false;ItemNotice.show('这个场景未能载入，可返回主菜单选择其他存档。')});
  // Restore audio after the saved scene has entered, without waiting for another click.
  setTimeout(()=>window.ClinicAudio?.start(),0);
  // Encounter entry awaits the whole conversation. A visible, settled line is already ready to save.
  const interactive=()=>{if(!restoring)return;if(NarrativeDialogue.active&&!NarrativeDialogue.busy||Encounter.inspectReady)ready();else setTimeout(interactive,100)};
  setTimeout(interactive,100);return true;
 }
 function newJourney(){if(inHistoryReplay)return;window.Chapter3?.clear();clearTimeout(timer);try{StoryStorage.removeItem(currentKey);sessionStorage.removeItem(pendingKey)}catch{warn()}}
 for(const e of ['brew:stage','chapter3:checkpoint','chapter:stage','journal:record','statechange','narrative:line','story:prompt'])window.addEventListener(e,schedule);
 document.addEventListener('click',schedule);document.addEventListener('keyup',schedule);document.addEventListener('pointerup',schedule);document.addEventListener('input',schedule);
 window.addEventListener('pagehide',checkpoint);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()});
 return {open,close,load,latest,chapterEntry,resumePending,prepareReload,newJourney,get active(){return !!dialog?.open}};
})();
