window.Chapter1 = (() => {
 const flags=GameState.flags;
 const saveKey='crock.chapter1.final.v1';
 const safeStages=['email','register','prepare','ready','diagnosis','brew','treatment','report','print','archive','old_guide','scene8_complete'];
 function save(stage=GameState.stage){
  if(GameState.restoring||window.Chapter2?.active||GameState.mode!=='story'||!safeStages.includes(stage))return;
  try{StoryStorage.setItem(saveKey,JSON.stringify({version:1,historyVersion:2,stage,flags:{...flags},name:GameState.pharmacistName,sample:GameState.sample||null,treatmentRecords:GameState.treatmentRecords,journal:DialogueJournal.entries}))}
  catch{ItemNotice.show('本机存档写入失败，请保持此页面打开。')}
 }
 function saved(){
  try{const s=JSON.parse(StoryStorage.getItem(saveKey));if(s?.version!==1||!safeStages.includes(s.stage)||!s.flags)return null;
   const treated=['treatment','report','print','archive','old_guide','scene8_complete'].includes(s.stage);
   if(treated){const v=s.sample=TreatmentRatings.restore(s.sample),base=v?.medicine==='stabilizer'?1:v?.medicine==='suppressant'?2:0;
    if(!base||v.round!==1||v.patient!=='Vitra'||v.harmony!==TreatmentRatings.score(1,v.medicine)||!(v.sealed??v.cooled)||!['完成','跳'].includes(v.heat)||v.formula?.length!==2||!v.formula.some(t=>t.id===base&&t.ml===3)||!v.formula.some(t=>t.id===3&&t.ml===2))return null;
   }else if(s.sample)return null;
   return s}catch{}return null;
 }
 function badge(afterClose=null){
  const page=document.createElement('article');page.className='staff-badge';
  page.innerHTML=`<div class="credential-face"><span class="badge-clinic">能力调适诊所</span>
   <img class="badge-photo" alt="药剂师半身证件照" src="ui-assets/pharmacist-${GameState.flags.pharmacistGender==='female'?'female':'male'}.png">
   <div class="credential-fields"><h1>药剂师</h1><dl>
    <div><dt>姓名</dt><dd class="badge-name"></dd></div>
    <div><dt>工作编号</dt><dd class="badge-number">STIN20213303</dd></div>
   </dl></div></div>`;
  page.querySelector('.badge-name').textContent=GameState.pharmacistName;
  page.classList.toggle('long-name',Array.from(GameState.pharmacistName).length>8);
  InventoryUI.read('药剂师',page,{type:'staff-badge',afterClose});
 }
 function replay(startIndex=0){
  const history=ClinicHistory.create(()=>InventoryUI.closeReader(),{replay:true,startIndex});
  InventoryUI.read(ClinicHistory.title,history.element,{cleanup:history.cleanup,type:'history'});history.focus();
 }
 function collectHistory(){
  GameState.addItem({id:'opening',name:ClinicHistory.title,icon:'assets/history/01_两个世界.png',inspect:replay});
 }
 function collectBadge(){
  if(!GameState.pharmacistName)return;
  GameState.addItem({id:'badge',name:'工作证',icon:'art-revision/staff-credential.png',inspect:badge});
 }
 function collectGuide(){flags.guideCollected=true;GameState.addItem({id:'current_guide',name:'现行调适指南',icon:'assets/guide-icon.svg'});if(GameState.stage==='email')save('register')}
 function collectRegister(){flags.registerCollected=true;GameState.addItem({id:'medicine_register',name:'药剂登记表',icon:'assets/register-icon.svg'})}
 function collectManual(){GameState.addItem({id:'manual',name:'药方',icon:'assets/guide-icon.svg',inspect:Dispensary.recipe});save()}
 function collectOld(){
  collectManual();
  GameState.addItem({id:'old_guide',name:'旧指南',icon:'seaside/old-manual.png'});
 }
 async function guideClosed(){
  if(!flags.guideCollected||!['email','guide'].includes(GameState.stage))return;
  GameState.setStage('register');await StoryPrompt.show(['点击药剂登记表，了解全部九种原料的名称、符号、编号及功能。'])
 }
 async function registerClosed(){
  if(GameState.stage!=='register'||!flags.registerRead)return;
  collectRegister();GameState.setStage('prepare');await StoryPrompt.show(['点击配药柜，查看储备原料及当前已掌握的配方。']);
 }
 async function diagnosed(){
  if(GameState.stage!=='diagnosis'||!flags.symptomsRead)return;
  GameState.setStage('brew');await NarrativeDialogue.say({id:'diagnosis-thought',speaker:'player',text:'她的石化能力还不稳定，而且这次事故让她很紧张。我得把两个问题都考虑进去。'});await NarrativeDialogue.hide();
  await StoryPrompt.show(['点击配药柜，根据本次症状和药方完成配药。']);
 }
 function interact(object){
  if(!GameState.canInteract(object.id))return;
  if(GameState.mode==='story'&&!GameState.allowed[GameState.stage]?.includes(object.id)&&RoomExplore.known(object.id))return RoomExplore.inspect(object.id);
  switch(object.id){
   case 'computer':ComputerScene.open();break;
   case 'medicine_register':RegisterScene.open();break;
   case 'medicine_analyzer':AnalyzerScene.open();break;
   case 'dispensary':Dispensary.open();break;
   case 'printer':if(GameState.stage==='print')FollowupChapter.print();break;
   case 'filing_cabinet':CabinetScene.open();break;
  }
 }
 async function newGame(from='intro',onCovered=()=>{}){
  Clinic.prepare();
  Clinic.warmFor('intro');
  flags.introComplete=true;collectHistory();
  if(from==='intro'){
  await SceneCurtain.title('第一章',onCovered);
  await StoryPrompt.show([ClinicHistory.title+'已收录至背包，可随时查看。']);
  }
  if(['intro','name'].includes(from)){await NameEntry.open();
  DialogueJournal.action('登记了药剂师姓名。','named');}
  collectBadge();
  if(['intro','name'].includes(from))window.GameSaves?.chapterEntry(1);
  if(from!=='arrival')await new Promise(resolve=>badge(resolve));
  await NarrativeDialogue.say({id:'clinic-arrival',speaker:'player',text:'这就是我要负责的诊所？看起来已经很久没有人来过了。'});await NarrativeDialogue.hide();
  ClinicAudio.mail();GameState.setStage('email');
  await StoryPrompt.show(['你收到一封新邮件。点击桌上的电脑查看。']);
  document.querySelector('main').inert=false;
  ClinicMap.sync();
  if(!inHistoryReplay)HudTour.show();
 }
 async function restore(s,{handoff=false}={}){
  Clinic.prepare();
  DialogueJournal.restore(s);
  GameState.restoring=true;
  try{
   Object.assign(flags,s.flags);flags.introComplete=true;GameState.pharmacistName=s.name||'药剂师';if(s.sample)GameState.recordFirstDose(s.sample);
   collectHistory();collectBadge();if(flags.guideCollected)collectGuide();if(flags.registerCollected)collectRegister();if(flags.basicRead)collectManual();if(flags.oldGuideCollected)collectOld();
   if(flags.reportCollected&&!flags.reportFiled)GameState.addItem(PatientReport.item());
  }finally{GameState.restoring=false}
  if(handoff)return;
  GameState.setStage(s.stage);DialogueJournal.action('从存档继续游戏。');document.querySelector('main').inert=false;
  // These checkpoints follow the interview. Old saves may still carry the complaint gesture.
  if(['diagnosis','brew'].includes(s.stage))await Encounter.pose(s.flags.vitraMood==='pointing'?'neutral':s.flags.vitraMood||'neutral');
  if(s.stage==='ready')await Encounter.start();
  if(s.stage==='treatment')await FollowupChapter.start();
  if(s.stage==='old_guide')CabinetScene.open();
  if(s.stage==='scene8_complete')TitleScreen.completed();
 }
 function start(){
  ClinicText.mount?.();
  if(GameState.mode==='explore')Clinic.prepare();document.documentElement.classList.remove('story-loading');if(inHistoryReplay)JournalReplay.listen();else if(!window.GameSaves?.resumePending()&&GameState.mode!=='explore')TitleScreen.open()}
 window.addEventListener('computer-closed',()=>{guideClosed();diagnosed()});window.addEventListener('register-closed',registerClosed);
 // Keep the journal when a cutscene is replayed from its preceding safe checkpoint.
 window.addEventListener('journal:record',e=>{
  if(e.detail?.changed===false)return;
  if(window.Chapter2?.active||window.Chapter3?.active||window.Chapter2?.preview||GameState.restoring||GameState.stage==='intro')return;
  const checkpoint=saved();if(!checkpoint)return;
  checkpoint.journal=DialogueJournal.entries;checkpoint.historyVersion=2;
  try{StoryStorage.setItem(saveKey,JSON.stringify(checkpoint))}
  catch{ItemNotice.show('历史回顾暂时只保存在本页。')}
 });
 window.addEventListener('chapter:stage',e=>save(e.detail));
 window.addEventListener('scenes678-complete',()=>TitleScreen.completed());
 return {start,interact,badge,collectGuide,collectRegister,collectManual,collectOld,save,saved,newGame,restore,diagnosed,replay};
})();
