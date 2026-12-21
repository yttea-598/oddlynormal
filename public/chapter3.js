window.Chapter3=(()=>{
 const stabilizerThought='初诊病例里稳定剂的分数不高，可她已经能控制一部分能力，为什么报告如此负面？而且为什么报告只评价能力变化不记录身体是否好转呢？';
 const key='crock.chapter3.story.v1',root=document.createElement('section');root.id='chapter-three';root.hidden=true;document.querySelector('#scene').append(root);
 let state,active=false,version=0,timers=[],busy=false;
 const initial=()=>({version:1,round:3,step:'title',line:0,records:[],intakes:[],newRead:false,oldRead:false,comparison:false,extended:false,removed:[],dialogueMoved:false,dialoguePosition:null});
 const clone=x=>JSON.parse(JSON.stringify(x));
 function compareGuides(){InventoryUI.close();InventoryUI.read('两份调适指南',compare(),{type:'comparison',afterClose:()=>{state.comparison=true;go('comparisonThought')}})}
 const current=()=>ThirdChapterVisits[state.round];
 const record=n=>state?.records.find(r=>r.round===n);
 function saved(){
  const current=window.GameSaves?.latest();
  if(current?.payload.at.three)return {...current.payload.at.three,journal:current.payload.journal,draft:current.payload.at.bench};
  return null;
 }
 function legacySave(){try{const s=JSON.parse(StoryStorage.getItem(key));return s?.version===1&&ThirdChapterVisits[s.round]&&Array.isArray(s.records)?s:null}catch{return null}}
 function bookmark(){return clone({...state,first:GameState.sample,flags:GameState.flags,name:GameState.pharmacistName})}
 // 统一由 GameSaves 保存场景和制药进度，避免将整份历史写入第二个存档。
 function save(){if(active&&!GameState.restoring)window.dispatchEvent(new Event('chapter3:checkpoint'))}
 function cancel(){version++;for(const t of timers)GameClock.clearTimeout(t);timers=[];root.querySelectorAll('button').forEach(b=>b.disabled=true)}
 function later(ms,fn){const v=version;const id=GameClock.setTimeout(()=>{timers=timers.filter(t=>t!==id);if(active&&v===version)fn()},ms);timers.push(id)}
 function idle(ms,fn,canCount=()=>true){const v=version;let t=0;const tick=()=>{if(v!==version)return;if(!document.hidden&&!ClinicMap.active&&!ClinicMap.visiting&&!RoomExplore.reviewing&&!GameClock.paused&&!NarrativeDialogue.active&&!InventoryUI.active&&!InventoryUI.readerActive&&!ComputerScene.active&&!Dispensary.active&&!StoryPrompt.active&&canCount())t+=250;if(t>=ms)fn();else later(250,tick)};later(250,tick)}
 function go(step,line=0){
  const change=()=>{cancel();state.step=step;state.line=line;save();render()};
  if(['c4-resign','c4-personnel','c4-revoked','c4-realization','c4-evidenceFlash'].includes(step)){
   busy=true;
   SceneCurtain.transition(change);return;
  }
  if(step!=='c4-final'&&step!=='c4-trialSign'){change();return}
  if(document.querySelector('.ending-curtain'))return;
  const v=version,veil=document.createElement('dialog');
  veil.className='ending-curtain';veil.setAttribute('aria-label','结局转场');
  veil.oncancel=e=>e.preventDefault();document.body.append(veil);veil.showModal();
  const fade=async(from,to,ms)=>{
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    await GameClock.animate(veil,[{opacity:from},{opacity:to}],{duration:ms,easing:'ease-in-out'}).finished;
   veil.style.opacity=to;
  };
  (async()=>{
   try{
    await fade(0,1,1150);
    if(!active||v!==version)return;
    change();await Promise.all([GameClock.wait(420),PixelArt.sceneReady()]);await fade(1,0,1200);
   }finally{veil.remove()}
  })();
 }
 function button(text,fn,cls='ch2-button'){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=()=>{if(!GameClock.paused&&!busy&&!NarrativeDialogue.active)fn()};return b}
 function point(text,id,fn,glow=true){
  const b=button('',fn,'ch3-point'+(glow?' marked':''));
  b.setAttribute('aria-label',text);root.append(b);
  SceneTrace.light(root,b,id,glow,id==='record'||id==='sample'?'c4-clue-light':'');
  return b;
 }
 function labPoint(name,open,glow=true){
  return point(name,'lab',open,glow);
 }
 function hint(text){
  const onComputer=['reviewNew','medical'].includes(state.step)||(state.step==='observe'&&state.round!==4);
  SceneTask.show(text,[],{placement:onComputer?'computer':'center'});
 }
 function bg(src){
  const art=src?'url("'+src+'")':'none';
  root.style.setProperty('--third-art',art);
  document.getElementById('stage').style.setProperty('--chapter-three-art',art);
  root.classList.toggle('has-scenery',!!src);
  root.classList.toggle('research-lamp-on',src===floorArt);
 }
 function actions(...buttons){const nav=document.createElement('nav');nav.className='ch3-actions';nav.append(...buttons);root.append(nav);return nav}
 function paper(html,cls=''){const p=document.createElement('article');p.className='ch3-paper '+cls;p.innerHTML=html;return p}
 function item(id,name,reader,icon='assets/report-icon.svg'){GameState.addItem({id,name,icon,inspect:reader})}
 function bottleImg(id){return '<img decoding="sync" fetchpriority="high" src="'+Dispensary.bottleSource(id)+'" alt="'+MedicineRegisterData.rows[id-1].name+'">'}
 function allSamples(){return [GameState.sample,...(state?.records||[])].filter((r,i,a)=>r&&a.findIndex(x=>x?.round===r.round)===i).sort((a,b)=>a.round-b.round)}
 function restoreItems(){
  if(state.oldRead)item('third-old-report','旧分析仪扩展报告',()=>InventoryUI.read('旧分析仪扩展报告',oldReport(),{type:'zero-document'}));
 }
 async function start({origin=null,checkpoint=null}={}){
  if(active)return;Chapter2.stop();active=true;Clinic.prepare();
  state={...initial(),...(checkpoint||{})};
  delete state.journal;delete state.draft;
  // 旧存档可能停在仅有一项的配方目录。
  if(state.step==='document')state.step='recipes';
  if(state.step==='complete'){state.step='c4-title';state.chapter4=true;state.dialogueMoved=true}
  state.records=state.records.map(r=>Object.freeze({...TreatmentRatings.restore(r),formula:Object.freeze((r.formula||[]).map(x=>Object.freeze({...x})))}));
  if(!inHistoryReplay&&checkpoint){
   // An interrupted terminal choice must not skip straight to the archive.
   if(state.step==='c4-welcome'||state.step==='c4-scan')state.step='c4-permission';
   if(state.step==='c4-permission'){state.cameraDenied=false;state.cameraAllowed=false}
  }
  if(origin?.dose&&!record(2))state.records.push(TreatmentRatings.restore(origin.dose));
  if(!GameState.sample){
   // A few early checkpoints kept the first dose inside the records array.
   const first=checkpoint?.first||record(1)||Chapter1.saved()?.sample;
   if(first)GameState.recordFirstDose(first);
  }
  if(['oldSelect','oldTesting'].includes(state.step)&&sampleTested()&&GameState.sample)state.step='oldResult';
  if(state.step==='oldResult')state.oldTested=true;
  // 第三章从完成前两章的节点载入。旧存档可能缺少柜门和登记表的标记。
  Object.assign(GameState.flags,checkpoint?.flags,{
   introComplete:true,basicRead:true,registerRead:true,guideCollected:true,registerCollected:true,
   oldGuideCollected:true,labRecipes:true,cabinetUnlocked:true,reportFiled:true,
   undergroundOpen:!!(state.dialogueMoved||state.chapter4||state.step.startsWith('c4-')),extendedRecipes:!!state.extended
  });
  GameState.pharmacistName=GameState.flags.registeredName||checkpoint?.name||GameState.pharmacistName||'药剂师';
  if(state.needsPlayerName){
   await NameEntry.open();
   delete state.needsPlayerName;
  }
  document.querySelector('#title-screen').hidden=true;document.querySelector('#scene-curtain').hidden=true;document.querySelector('main').inert=false;InventoryUI.fade(1,0);
  document.body.classList.add('in-chapter-three');GameState.setStage('chapter3');Chapter1.collectManual();Chapter1.collectOld();Chapter1.collectGuide();Chapter1.collectRegister();Chapter2.recordItem();restoreItems();window.Chapter4?.restoreItems(state);
  Dispensary.configureRound(state.round,current(),checkpoint?.draft);
  // Old saves may be on the former automatic report. The dose is already recorded.
  if(state.step==='c4-doseReport'||(state.step==='dose'&&state.round>=7&&record(state.round))){
   state.step=record(state.round)?'treated':'brew';state.line=0;
  }
  else if(state.step==='dose'&&!checkpoint?.draft?.pending)state.step='brew';
  if(!checkpoint)GameSaves.chapterEntry(3);save();render();
 }
 async function lines(rows,next,visit=null){const v=version,stage=state.step;busy=true;
  for(;state.line<rows.length;state.line++){
   if(v!==version)return;save();
   const [speaker,text]=rows[state.line];
   if(visit)await visit.before(rows[state.line]);
   else if(speaker==='Vitra'){
    state.mood=PatientEmotion.mood(text);
    await Encounter.pose(state.mood);if(v!==version)return;
   }
   else if(speaker==='Nox'){
    await PatientEmotion.nox(root.querySelector('.ch3-nox'),text);if(v!==version)return;
    if([6,8].includes(state.round)&&stage==='arrival'&&state.line===1)MachineActivity.react(root.querySelector('.ch3-nox'),'analyzer');
   }
   if(v!==version)return;
   await SceneCurtain.whenVisible();
   if(speaker==='Vitra'&&text.includes('嘶嘶'))ClinicFoley.play('hiss',.35);
   await NarrativeDialogue.say({id:'ch3-'+state.round+'-'+stage+(visit?'-visit-':'-')+state.line,speaker,text});}
  await NarrativeDialogue.hide();if(v!==version)return;
  if(stage==='treated'&&state.round>=7){
   const scheme=root.dataset.treatment,positive=root.dataset.stability==='steady';
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(state.round===7){
    await Encounter.pose(scheme==='permanent'||!positive?'sad':scheme==='stabilizer'?'happy':'neutral');
    await GameClock.wait(reduced?250:950);
   }else{
    const ghost=root.querySelector('.ch3-nox');
    if(scheme==='permanent')await Chapter4.crossWall(ghost,false);
    else if(ghost){
     const opacity=positive?(scheme==='stabilizer'?1:.84):.56;
     const effect=GameClock.animate(ghost,[{opacity:Number(getComputedStyle(ghost).opacity)},{opacity}],{duration:reduced?1:800,easing:'ease-in-out',fill:'forwards'});
     try{await effect.finished}finally{ghost.style.opacity=String(opacity);effect.cancel()}
    }
   }
   if(v!==version)return;
  }
  if(visit)await visit.finish();
  else if(next==='leave'||(stage==='treated'&&state.round!==3))await departPatient();
  busy=false;if(v===version)go(next);
 }
 function intro(){const visit=current(),previous=visit.previous===1?GameState.sample:record(visit.previous),bad=previous?.medicine==='suppressant';return [[visit.name,visit.intro[0][bad?1:0]],...visit.intro.slice(1)]}
 async function departPatient(){const n=root.querySelector('.ch3-nox');if(n){await SceneMotion.exit(n,()=>n.remove())}else await Encounter.leave();state.mood=null}
 const noxArt=round=>round===4?'chapter2-art/nox-wound.png':'assets/chapter2/nox.png';
 function arrivalMood(round){
  const previous=ThirdChapterVisits[round].previous;
  const suppressed=(previous===1?GameState.sample:record(previous))?.medicine==='suppressant';
  return PatientEmotion.mood(ThirdChapterVisits[round].intro[0][suppressed?1:0]);
 }
 function warmVisit(round){
  if(ThirdChapterVisits[round].name==='Vitra')Encounter.warmPose(arrivalMood(round));
  else{
   PixelArt.warm(noxArt(round));
   PatientEmotion.warmNox(round===4,arrivalMood(round));
  }
 }
 function showPatient(existing){
  if(current().name==='Vitra')return Encounter.pose(state.mood||arrivalMood(state.round));
  Encounter.leave();
  const wounded=state.round===4;
  const n=existing&&existing.classList.contains('nox-wound-pose')===wounded
   ?existing:wounded?PatientEmotion.wounded('Nox'):Object.assign(new Image(),{src:noxArt(state.round),alt:'Nox'});
  if(existing)n.querySelectorAll('[data-contour=wound],[data-trace=wound]').forEach(el=>el.remove());
  n.classList.add('ch3-nox');
  if(n.parentNode!==root)root.append(n);
  if(state.step==='arrival')return PatientEmotion.nox(n,intro()[state.line]?.[1]||intro()[0][1]);
  // 从观察、病历或工作台存档恢复时，接上患者刚刚讲完病情的神情。
  if(!existing)return PatientEmotion.nox(n,intro().at(-1)[1]);
 }

 function report(){
  if(['observe','medical'].includes(state.step))SceneTask.hide();
  const visit=current(),dose=record(state.round),prior=allSamples().filter(x=>x.patient===visit.name&&x.round<state.round),sections=[];
  if(prior.length)sections.push({title:'既往诊疗记录',text:prior.map(x=>VisitRecords.dates[x.round]+' · '+(x.medicine==='stabilizer'?'稳定':'抑制')+' · 和谐指数 '+x.harmony).join('\n')});
  if(dose){sections.push({title:'处方',text:dose.formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ')},{title:'官方和谐指数',text:'和谐指数 '+dose.harmony+' / 100。'+TreatmentRatings.chart(dose)})}
  const p=PatientReport.visit({name:visit.name,species:visit.kind,portrait:visit.portrait,time:VisitRecords.dates[state.round],timeLabel:'日期',symptoms:visit.symptoms.join('；')+'。',sections});
  if(!state.intakes.includes(state.round)){state.intakes.push(state.round);PatientReport.typeSymptoms(p.querySelector('.symptoms-line'));save()}
  return p;
 }
 function give(dose){if(!active||state.step!=='dose'||record(state.round)||dose.round!==state.round||dose.patient!==current().name)return false;if(state.round>=7){const scheme=FinalTreatment.classify(state.round,dose.formula);if(!scheme||dose.medicine!==(scheme==='stabilizer'?'stabilizer':'suppressant')||dose.harmony!==FinalTreatment.score(state.round,scheme)||!(dose.sealed??dose.cooled)||!dose.filtered||!['完成','跳'].includes(dose.heat))return false;state.records.push(Object.freeze({...dose,scheme,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));GameState.treatmentRecords[current().name]=state.records.filter(x=>x.patient===current().name);restoreItems();go('treated');return true}const cfg=ThirdChapterConfig[state.round],base=dose.medicine==='stabilizer'?1:dose.medicine==='suppressant'?2:0,required=[base,...cfg.aux],doses=MedicineRegisterData.doses;
  if(!base||dose.formula.length!==required.length||new Set(dose.formula.map(x=>x.id)).size!==required.length||!required.every(id=>dose.formula.some(t=>t.id===id&&t.ml===doses[id]))||dose.harmony!==cfg.harmony[base-1]||!(dose.sealed??dose.cooled)||!['完成','跳'].includes(dose.heat)||(state.round>=5&&!dose.filtered))return false;
  state.records.push(Object.freeze({...dose,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));GameState.treatmentRecords[current().name]=state.records.filter(x=>x.patient===current().name);restoreItems();go('treated');return true;
 }
 // 检测、保存报告和收录配方各自独立。旧档可能只有后两项的标记。
 function sampleTested(){return state.oldTested||state.oldRead||state.extended}
 const firstSampleLabel=()=>VisitRecords.sampleLabel(GameState.sample.round,GameState.sample.patient);
 function oldReport(){
  const sample=GameState.sample,{score,verdict}=TreatmentRatings.firstRetest[sample.medicine];
  const formula=sample.formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ');
  const p=paper('<header><h1>药剂检测报告</h1><p>旧分析仪 · '+firstSampleLabel()+'</p></header>'+
   '<section><h2>和谐指数 '+score+'</h2><p>'+verdict+'</p></section>'+
   '<section><h2>配方成分</h2><p>'+formula+'</p></section>');
  p.className='c4-document assay-result';return p;
 }
 function recipePage(){return paper('<header><h1>辅助原料配方</h1></header><section class="new-recipe">'+bottleImg(7)+'<h2>♡ 治愈</h2><strong>2 mL</strong></section><section class="new-recipe">'+bottleImg(9)+'<h2>❄ 冷却</h2><strong>1 mL</strong></section><section><h2>四原料制药</h2><p>融合 → 过滤 → 加热 → 装瓶 → 封装</p><p>四种及以上原料，融合后须经过滤网，再进行加热、装瓶和封装。</p></section>')}
 function compare(){const wrap=document.createElement('div');wrap.className='guide-comparison';const newGuide=paper('<h1>现行调适指南</h1>'+WorkGuide.html);newGuide.innerHTML=newGuide.innerHTML.replace('减少特殊能力对社会环境的影响','<mark>减少特殊能力对社会环境的影响</mark>');const old=paper('<h1>治疗指南</h1><h2>治疗目的</h2><p class=guide-purpose><strong><mark>帮助患者安全控制能力，改善身体状况</mark>，减少能力失控。</strong></p><h2>配方附页</h2><section class="new-recipe">'+bottleImg(8)+'<h3>适应</h3><strong>2 mL</strong></section><p><span class="rx-code">'+RegisterScene.symbolMarkup(MedicineRegisterData.rows[7])+'8 号</span> · 辅助原料</p><p>配制方法　加热 → 装瓶 → 封装</p>');newGuide.querySelector('.guide-intro').classList.add('guide-purpose');for(const [page,kind] of [[newGuide,'current'],[old,'original']]){
    const cover=document.createElement('div');cover.className='guide-binding '+kind;
    page.tabIndex=0;cover.append(page);wrap.append(cover);
   }
   return wrap}
 function deviceBack(){
  if(state.step==='oldTesting')return;
  const parent={
   oldHome:state.permission?'floor':state.round>=6?'archiveLab':'oldLab',
   transferred:'archives',transferRecord:'archives',permission:'floor',passageStatus:'floor',
   oldResult:'oldHome'
  }[state.step]||'oldHome';
  const back=button('返回',()=>go(parent));
  back.dataset.sceneBack='';root.append(back);
 }
 function computerWindow(title){deviceBack();const w=OldAnalyzerUI.create({title,view:state.step,home:state.step==='oldTesting'?null:()=>go(['transferred','transferRecord'].includes(state.step)?'archives':'oldHome'),close:state.step==='oldTesting'?null:()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')});root.append(w);return w.querySelector('.terminal-body')}
 function terminalPage(page,primary){
  deviceBack();
  const controls=[primary];
  if(ClinicText(primary.textContent)!==ClinicText('返回主面板'))controls.push(button('主面板',()=>go('oldHome')));
  controls.push(button('关闭设备',()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')));
  OldAnalyzerUI.readPaper(root,page,controls);
 }
 function analyzerHome(){
  deviceBack();
  root.append(OldAnalyzerUI.home({
   sample:GameState.sample&&(()=>go(sampleTested()?'oldResult':'oldSelect')),
   recipes:(state.comparison||state.extended)&&(()=>go('recipes')),
   archives:state.round>=6&&(()=>go('archives')),
   close:()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')
  }));
 }
 // 在预约和地图回访时，只读查看已取得的资料。不要调用 go()，它会清掉待接诊邮件并写入新剧情节点。
 function reviewAnalyzer(view='home'){
  if(!active||!(state.oldRead||state.extended))return false;
  const sample=!!GameState.sample,recipes=!!state.extended;
  const back=()=>reviewAnalyzer();
  if(view==='sample'&&sample){
   InventoryUI.read('旧分析仪扩展报告',oldReport(),{type:'zero-document',afterClose:back});
  }else if(view==='recipes'&&recipes){
   const page=recipePage();page.className='c4-document assay-result';
   InventoryUI.read('配方资料',page,{type:'zero-document',afterClose:back});
  }else{
   InventoryUI.read('旧药剂分析仪',OldAnalyzerUI.home({
    sample:sample&&(()=>reviewAnalyzer('sample')),
    recipes:recipes&&(()=>reviewAnalyzer('recipes')),
    close:()=>InventoryUI.closeReader()
   }),{type:'old-analyzer'});
  }
  return true;
 }
 function mapOptions(current){
  const basement=!!GameState.flags.undergroundOpen;
  return {current,discovered:{clinic:true,gallery:true,lab:true,basement},stairs:basement||!!state.permission||['permission','floor','passageStatus'].includes(state.step)};
 }
 function enterBasement(){
  if(state.chapter4)return;
  state.dialogueMoved=true;state.chapter4=true;GameState.flags.undergroundOpen=true;
  go('c4-title');GameSaves.chapterEntry(4);
 }
 function map(next){ClinicMap.show({...mapOptions('clinic'),travel:()=>go(next)})}
 async function nextVisit(n){
  busy=true;warmVisit(n);
  const announce=n===4&&state.oldRead;
  await SceneCurtain.cover(()=>{
   state.round=n;state.mood=null;state.step='arrival';state.line=0;Dispensary.configureRound(n,current());save();
   // Don't hold a black screen while the network fetches an expression.
   const patient=render({deferArrival:true,delayPatient:announce});
   if(n%2)return patient;
  });
  if(!active||state.round!==n||state.step!=='arrival')return;
  if(announce){
   const v=version;
   ItemNotice.show('旧分析仪扩展报告已放入背包');
   await GameClock.wait(1250);
   if(v!==version||!active)return;
   ItemNotice.dismiss('旧分析仪扩展报告已放入背包');
   showPatient();
  }
  lines(intro(),n===5?'medical':'observe');
 }
 const {floorArt,pieces,hatchArt,clutterArt}=ResearchRoom;
 function warmNext(step){
  if(['oldLab','archiveLab','returnClinic'].includes(step))PixelArt.prepare(OldAnalyzerUI.housing,'high');
  if(['oldLab','oldHome','difference','compare','comparisonThought','recipes'].includes(step))Dispensary.prepareBottles(7,8,9);
  if(['days','mail','archiveMap'].includes(step))Dispensary.prepareBottles(2,3,9);
  switch(step){
   case 'title':warmVisit(state.round);break;
   case 'missingBody':case 'toLab':case 'mailThought':case 'archiveMap':PixelArt.warm(...ResearchRoom.assets(),OldAnalyzerUI.housing);break;
   case 'difference':case 'compare':warmVisit(4);PixelArt.warm('art-revision/guide-page.png','assets/polish16/aged-paper.png');break;
   case 'recipes':case 'returnClinic':warmVisit(4);break;
   case 'days':if(state.round===4)warmVisit(5);else Clinic.warmFor('mail');break;
   case 'vitraAppointment':warmVisit(5);break;
   case 'appointment':warmVisit(6);break;
   case 'transferRecord':case 'permission':case 'passageStatus':
    PixelArt.warm(floorArt,hatchArt,...pieces.map(clutterArt));break;
   case 'floor':PixelArt.warm(Chapter4.basementArt);break;
   default:Clinic.warmFor(step);
  }
 }
 function render({deferArrival=false,delayPatient=false}={}){
  if(NarrativeDialogue.held)NarrativeDialogue.hide();
  const task=document.querySelector('#scene-task');task?.style.removeProperty('top');task?.style.removeProperty('bottom');
  VisitAppointment.clear();const v=++version;timers.forEach(t=>GameClock.clearTimeout(t));timers=[];
  // Keep the outgoing room mounted until the title has covered it.
  if(state.step.startsWith('c4-')&&Chapter4.interlude(state,go,departPatient))return;
  const existingNox=['arrival','observe','medical','brew','dose','treated'].includes(state.step)&&current()?.name==='Nox'&&root.querySelector('.ch3-nox');
  // 只拆卸上一步的界面。坐标、悬浮进度和表情都留在角色节点里。
  // Keep the same sheet or camera mounted across consecutive steps in this room.
  const retained=existingNox||
   (['c4-experimentFile','c4-identityForm','c4-identity','c4-badge'].includes(state.step)&&root.querySelector('.c4-dossier'))||
   (['c4-recoil','c4-recognition','c4-permission'].includes(state.step)&&root.querySelector('.terminal-approach'));
  if(retained){for(const child of Array.from(root.children))if(child!==retained)child.remove()}
  else root.replaceChildren();
  root.classList.remove('light-reaction','c4-black-end','revisit-dark');root.hidden=false;root.dataset.step=state.step;delete root.dataset.memoryFrame;delete root.dataset.treatment;delete root.dataset.stability;busy=false;SceneTask.hide();window.ClinicMap?.hide();bg(null);
  window.dispatchEvent(new Event('chapter:audio-mode'));
  if(state.step.startsWith('c4-')){Chapter4.render(state,{root,go,bg,button,point,actions,paper,hint,lines,linesInline,later,idle,save,nextVisit,departPatient,showPatient});return}
  const s=state.step,clinic=['title','arrival','observe','medical','brew','dose','treated','question','leave','reviewNew','missingBody','toLab','appointment','vitraAppointment','days','mail','mailThought'].includes(s);
  if(['observe','medical','brew','reviewNew','mail','appointment','vitraAppointment'].includes(s))ClinicMap.show(mapOptions('clinic'));
  const patientReady=!delayPatient&&clinic&&['arrival','observe','medical','brew','dose','treated','question'].includes(s)
   ?showPatient(existingNox):Encounter.leave();
  warmNext(s);
  if(!clinic&&s!=='archiveMap'){
   bg(floorArt);
   if(s!=='floor')ResearchRoom.decorate(root,false,s==='passageStatus'?state.removed:[]);
  }
  if(['medical','brew','reviewNew','toLab','mail','appointment'].includes(s))point('检测治疗留样','medicine_analyzer',()=>AnalyzerScene.open(),false);
  switch(s){
   case 'title':SceneCurtain.title('第三章',()=>{state.step='arrival';state.line=0;save();return render({deferArrival:true})}).then(()=>{if(active&&state.step==='arrival')lines(intro(),state.round===5?'medical':'observe')});break;
   case 'arrival':if(deferArrival){busy=true;return patientReady}lines(intro(),state.round===5?'medical':'observe');break;
   case 'observe':if(state.round===4){point('查看 Nox 的伤口','wound',()=>WoundView.open(()=>go('medical')),true);idle(2200,()=>hint('点击 Nox 身体右下方的伤口，放大查看。'))}else{point('打开电脑','computer',()=>ComputerScene.open());hint('点击电脑打开病历，记录本次症状。')}break;
   case 'medical':point('打开电脑','computer',()=>ComputerScene.open());hint('点击电脑打开病历，记录本次症状。');break;
   case 'brew':{
    let opened=false;
    point('打开配药柜','dispensary',()=>{opened=true;Dispensary.open()});
    point('查看电脑病历','computer',()=>ComputerScene.open(),false);
    idle(2200,()=>{if(!opened)hint('根据病症和药剂手册，在配药柜中完成配药。')});break;
   }
   case 'dose':break;
   case 'treated':{
    const dose=record(state.round);
    if(state.round>=7){
     const scheme=FinalTreatment.classify(state.round,dose.formula);
     const rows=[...current()[{stabilizer:'stable',suppressant:'ordinary',permanent:'suppress'}[scheme]]];
     const stable=FinalTreatment.stableCount(allSamples(),state.round);
     if(scheme==='stabilizer'&&stable===1)rows.push(['player',state.round===7?'这次能缓解不适，但先前衰退的能力还没有恢复。':'身体稳定了一些，但之前衰退的能力还需要继续观察。']);
     root.dataset.treatment=scheme;root.dataset.stability=stable>=2?'steady':'faint';
     lines(rows,state.round===7?'c4-lastAppointment':'c4-visitsComplete');break
    }
    let rows=dose.medicine==='stabilizer'?current().stable:current().suppress;
    if(state.round===5)rows=[...rows,['player','对于上次你提出的问题，我现在暂时没法给你一个确切的回复，我还需要一些时间去研究……'],['Vitra','好的……']];
    lines(rows,state.round===3?'question':state.round===4?'days':state.round===5?'appointment':'days');break}
   case 'question':{lines([['Vitra','对了，药剂师，我一直想问……这个和谐指数到底是根据什么计算出来的？它真的能说明我的身体有好转吗？'],['player','检测需要一些时间，下次复诊时如果出了结果我会告诉你。']],'leave');break}
   case 'leave':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊开的抑制剂让她通过了公司的评估，可小蛇的精神和她的视力反而变差了。分数高也未必等于身体好转……':'初诊开的稳定剂让她能控制一些石化反应，却没能通过公司的评估。身体的变化，似乎没有完整地反映在这个分数里。'],
    ['player','先打开电脑，把她初诊和这次复诊的病历放在一起核对：药底、官方和谐指数，以及她自己说的身体变化。']],'reviewNew');break;
   case 'reviewNew':point('查看 Vitra 完整病历','computer',()=>ComputerScene.open());idle(700,()=>hint('打开电脑中的病历，查看 Vitra 在 10 月 14 日的治疗记录。'));break;
   case 'missingBody':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊病历给抑制剂的评价很高，但她这次说身体不舒服。报告只写了能力强度降低，没有说明视力和身体机能的代价。':stabilizerThought],
    ['player','现行的和谐指数，会不会更看重能力对外界的影响，而不是患者本人的健康？只看分数，恐怕还不能决定下一次该怎么用药。'],
    ['player','旧研究记录提过身体机能检测。我把 10 月 14 日初诊的同一份留样交给旧分析仪，然后再对比看看两边的报告。']],'toLab');break;
   case 'toLab':map('oldLab');idle(2000,()=>hint('点击邮件上方的地图，前往隐藏研究室检测同一份样本。'));break;
   case 'oldLab':{
    ClinicMap.show({...mapOptions('lab'),travel:()=>go('oldLab'),back:()=>go('toLab')});
    const tested=sampleTested();
    labPoint(tested?'查看旧药剂分析仪':'检测'+firstSampleLabel(),()=>go('oldHome'));
    if(!tested)idle(1600,()=>hint('点击旧分析仪，检测「'+firstSampleLabel()+'」。'));
    break;
   }
   case 'oldHome':case 'folder':analyzerHome();break;
   case 'oldSelect':{const b=computerWindow('旧药剂分析仪');b.innerHTML='<div class=sample-chamber></div><div><h2>'+firstSampleLabel()+'</h2><p>配方成分已载入</p></div>';b.firstChild.append(BrewFinish.doseIcon(GameState.sample,'Vitra留样'));b.append(button('开始检测',()=>{go('oldTesting')}));break}
   case 'oldTesting':{
    const bottle=BrewFinish.doseIcon(GameState.sample,'正在检测留样');
    OldAnalyzerUI.readPaper(root,OldAnalyzerUI.analysisPanel('old',firstSampleLabel(),bottle));
    ClinicAudio.analyzer();later(OldAnalyzerUI.scanDuration,()=>{state.oldTested=true;go('oldResult')});break;
   }
   case 'oldResult':{
    const primary=state.oldRead||state.extended?button('返回主面板',()=>go('oldHome')):
     button('保存检测报告',()=>{state.oldRead=true;restoreItems();go('difference')});
    terminalPage(oldReport(),primary);break;
   }
   case 'difference':lines([['player','两台设备对药剂的评价正好相反……这个的评判标准到底是什么……']],'compare');break;
   case 'compare':{hint('打开左下角背包中的两份调适指南，核对其治疗目标。');break}
   case 'comparisonThought':lines([['player','两份指南的治疗目标不同：现行标准强调减少能力对外界的影响，旧标准还关注患者自己的控制和身体状况。难怪同一份留样会得到相反的评价……'],['player','旧分析仪的主面板里还有“配方资料”。回去看看，或许有改善这些身体症状的办法。']],'oldHome');break;
   case 'recipes':case 'recipeThought':case 'collect':{
    terminalPage(recipePage(),button(state.extended?'返回主面板':'收录至药方',()=>{
     if(state.extended){go('oldHome');return}
     if(!state.oldRead||!state.newRead||!state.comparison){go('oldHome');return}
     state.extended=true;GameState.flags.extendedRecipes=true;restoreItems();Chapter1.collectManual();
     DialogueJournal.action('将治愈、冷却配方收录至药方。','ch3-collect-recipes');
     ClinicAudio.unlock();go('returnClinic');ItemNotice.show('治愈与冷却已收录至药方。');
    }));
    break;
   }
   case 'returnClinic':VisitAppointment.deliver(4,()=>nextVisit(4));break;
   case 'days':SceneCurtain.title('几天后',()=>state.round===4?go('vitraAppointment'):go('mail'));break;
   case 'vitraAppointment':VisitAppointment.deliver(5,()=>nextVisit(5));break;
   case 'appointment':VisitAppointment.deliver(6,()=>nextVisit(6));break;
   case 'mail':
    point('打开电脑查看新邮件','computer',()=>ComputerScene.open('home'));
    VisitAppointment.notify('permanent',permanentMail(),()=>{state.mailRead=true;go('mailThought')});
    break;
   case 'mailThought':lines([['player','重新启用？也就是说，这种治疗方法以前就已经使用过了？'],['player','之前发现的零号计划，研究目标也是消除怪物能力……这两件事会不会有什么联系？']],'archiveMap');break;
   case 'archiveMap':bg(null);point('打开电脑查看邮件','computer',()=>ComputerScene.open('home'),false);map('archiveLab');hint('点击邮件上方的地图，前往隐藏研究室查阅历史实验记录。');break;
   case 'archiveLab':ClinicMap.show({...mapOptions('lab'),travel:()=>go('archiveLab'),back:()=>go('archiveMap')});labPoint('查看旧分析仪历史记录',()=>go('oldHome'));break;
   case 'archives':{const b=computerWindow('历史研究档案');for(const [name,moved] of [['01　能力控制治疗',false],['02　抑制药剂反应记录',false],['03　Project Zero',true],['04　治疗对象病历',true]])b.append(button(name+'　'+(moved?'原始档案已转移':'已归档'),()=>{if(moved){state.triedArchive=true;go('transferred')}else ItemNotice.show('已归档')}));b.append(button('设备维护与档案转移记录',()=>go('transferRecord')));break}
   case 'transferred':{const b=computerWindow('原始档案已转移');b.innerHTML='<p>原始档案已转移至封存区，本设备无法读取。</p>';if(!state.transferThought){state.transferThought=true;linesInline([['player','为什么这两份档案被转移了？怎么还有封存区？']],()=>idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']])))}else idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']]));break}
   case 'transferRecord':{const b=computerWindow('设备维护与档案转移记录');b.innerHTML='<p>研究项目终止后，Project Zero的原始数据及病历已停止电子调阅，相关纸质档案仍保存在本研究室的地下诊疗室。</p><p>如需查阅原始资料，请在本设备中申请调阅。</p>';b.append(button('申请调阅',()=>{if(!state.extended)return;state.permission=true;go('permission')}));linesInline([['player','这里居然还有一个地下空间……那些被封存的实验记录肯定就在那里了。']]);break}
   case 'permission':{const b=computerWindow('调阅申请已确认');b.innerHTML='<p>地下通道正在开启……</p>';ClinicFoley.play('reel',.38);later(700,()=>ClinicFoley.play('wood-door',.75));later(1600,()=>{b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';linesInline([['player','什么声音？']],()=>hint('点击右上角「关闭设备」，查看声音传来的地方。'))});break}
   case 'floor':floorPuzzle();break;
   case 'passageStatus':{const b=computerWindow('通道状态');b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';b.append(button('返回研究室',()=>go('floor')));linesInline([['player','入口已经打开了，通行权限也没有问题……']]);break}

  }
  if(['observe','medical','brew','reviewNew','toLab','archiveMap','mail','appointment','vitraAppointment'].includes(s))RoomExplore.clinic(root);
  if(['oldLab','archiveLab','compare','returnClinic'].includes(s)){
   if(['compare','returnClinic'].includes(s))ClinicMap.show(mapOptions('lab'));
   RoomExplore.lab(root);
  }
 }
 async function linesInline(rows,after){const v=version;busy=true;for(const [speaker,text] of rows){await NarrativeDialogue.say({id:'ch3-'+state.step+'-note-'+rows.indexOf(rows.find(x=>x[1]===text)),speaker,text});if(v!==version)return}await NarrativeDialogue.hide();busy=false;after?.()}
 function openMail(){state.mailRead=true;save();return permanentMail()}
 function permanentMail(){
  return {title:'关于重新启用永久调适方案的通知',sender:'医疗管理部门',subject:'关于重新启用永久调适方案',html:'<p>经医疗管理部门审核，诊所将于下一阶段重新启用永久调适方案。该方案已通过早期临床实验验证，是一种<strong class="permanent-claim">非常有效且通用的调适配方</strong>。</p><p>本次正式下发核心配方：</p><div class="mail-formula">'+[2,3,9].map(id=>'<div>'+bottleImg(id)+'<span class="rx-name"><span class="rx-code">'+RegisterScene.symbolMarkup(MedicineRegisterData.rows[id-1])+id+' 号</span> '+MedicineRegisterData.rows[id-1].name+'</span><strong>'+({2:3,3:2,9:1}[id])+' mL</strong></div>').join('')+'</div><p>另配两种针对患者症状的辅助原料。使用五种原料，经管道融合、过滤、加热、装瓶及封装后制成。</p>'};
 }
 function floorPuzzle(){
  const floorVersion=version,card=document.querySelector('#dialogue'),hatch=ResearchRoom.hatch;
  if(state.clutterVersion!==6){state.removed=[];state.dialoguePosition=null;state.clutterVersion=6;state.floorIntroduced=false;state.floorThought=null;save()}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),nodes=new Map();
  let ready=false,grabbed=null,origin,raise=0;
  const cleared=()=>pieces.every(p=>state.removed.includes(p.id));
  const obstructed=()=>!state.dialoguePosition||overlap();
  const thought={id:'ch3-floor-note-0',speaker:'player',text:'（好像有东西挡住了……）'};
  let reminder=null,sway=null;
  function syncReminders(){
   if(!ready||!cleared()||!obstructed()){
    reminder=null;sway?.cancel();return;
   }
   if(reminder)return;
   // Begin a fresh ten-second interval on the last item or a restored obstruction.
   const cycle=reminder={};
   function schedule(retype){
    idle(10000,()=>{
     if(reminder!==cycle||!ready)return;
     if(retype)NarrativeDialogue.hold(thought,{typeOnce:true});
     else if(!reduced.matches){
      // Add a small sideways movement without replacing the card's drag offset.
      sway=GameClock.animate(card,[0,-3,3,-2,1,0].map(x=>({transform:'translateX('+x+'px)'})),
       {duration:480,easing:'ease-in-out',composite:'add'});
     }
     schedule(!retype);
    },()=>!grabbed&&!document.querySelector('dialog[open],#menu-actions:not([hidden])'));
   }
   schedule(false);
  }
  const entrance=button('',()=>{
   if(!ready||!cleared()||obstructed())return;
   entrance.disabled=true;enterBasement();
  },'floor-hatch');
  entrance.setAttribute('aria-label','通往地下诊疗室的入口');
  function sprite(el,src){
   const img=new Image();img.src=src;img.alt='';img.draggable=false;
   el.append(img);root.append(el);
  }
  sprite(entrance,hatchArt);ResearchRoom.place(entrance,hatch);
  // 门板从开始就在杂物下方。移开杂物只解锁交互，不改变门板的外观。
  entrance.inert=!cleared();
  function overlap(){
   const a=card.getBoundingClientRect(),b=entrance.getBoundingClientRect();
   // 只挡住门框边缘时允许进入，挂号单本身的透明留白也不拦截入口。
   const x=b.left+.50*b.width,y=b.top+.54*b.height;
   return x>a.left&&x<a.right&&y>a.top&&y<a.bottom;
  }
  function settle(lifting,snap=false){
   const arranged=ResearchRoom.positions(lifting?[...state.removed,lifting]:state.removed,raise);
   for(const p of arranged){
    if(lifting===p.id)continue;
    const el=nodes.get(p.id);
    if(state.removed.includes(p.id)){el.hidden=true;el.disabled=true;el.style.display='none';continue}
    const before={left:el.style.left,top:el.style.top};
    ResearchRoom.place(el,p);
    const after={left:el.style.left,top:el.style.top};
    if(snap||!before.left||reduced.matches||(before.left===after.left&&before.top===after.top))continue;
    for(const a of el.getAnimations())a.cancel();
    // 下层木箱被抽走时，上层物品一起落到下一个支撑面。
    GameClock.animate(el,[before,after],{duration:210,easing:'ease-in'});
   }
  }
  function movePiece(id){
   if(!ready||state.removed.includes(id))return;
   state.removed.push(id);settle();save();
   if(!cleared())return;
   HorrorScore.cue('hatch');
   entrance.inert=false;syncReminders();
  }
  const clamp=(v,max)=>Math.max(0,Math.min(v,max));
  // 初次出现与停留时使用同一张标准挂号单。只在特殊画幅露出整个入口时补足遮挡。
  function placeCard(left,top){
   const x=clamp(left,origin.view.width-origin.width),y=clamp(top,origin.view.height-origin.height);
   card.style.setProperty('--floor-shift',(x-origin.left)+'px '+(y-origin.top)+'px');
   return [x/origin.view.width,y/origin.view.height];
  }
  function layout(){
   if(floorVersion!==version)return;
   const view=document.body.getBoundingClientRect(),r=root.getBoundingClientRect();
   card.style.removeProperty('--floor-shift');
   const edge=r.left+r.width*(hatch.x+hatch.w*.32)/1672;
   card.style.setProperty('--floor-min',Math.max(0,Math.ceil((edge-view.left-view.width/2)*2))+'px');
   const c=card.getBoundingClientRect();
   origin={view,left:c.left-view.left,top:c.top-view.top,width:c.width,height:c.height};
   // 矮屏时只给未移走的杂物留抓取空间，入口和对白框仍在原位。
   const nextRaise=clamp(721-(c.top-r.top)*941/r.height,160);
   if(!grabbed&&raise!==nextRaise){raise=nextRaise;settle(null,true)}
   const saved=state.dialoguePosition;
   if(saved)placeCard(saved[0]*view.width,saved[1]*view.height);
   else placeCard(origin.left,Math.min(origin.top,r.top-view.top+r.height*(hatch.y+hatch.h*.55)/941));
   syncReminders();
  }
  function drag(el,id){
   let grab;
   el.onpointerdown=e=>{
    if(!ready||grabbed||e.button!==0||GameClock.paused||NarrativeDialogue.active||el.disabled)return;
    e.preventDefault();
    if(!id)sway?.cancel();
    const a=el.getBoundingClientRect(),area=id?root.getBoundingClientRect():origin.view;
    grab={pointer:e.pointerId,x:e.clientX,y:e.clientY,left:id?el.offsetLeft:a.left-area.left,top:id?el.offsetTop:a.top-area.top,area,moved:false};
    grabbed=el;el.setPointerCapture(e.pointerId);
   };
   el.onpointermove=e=>{
    if(!grab||e.pointerId!==grab.pointer||GameClock.paused)return;
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y;
    if(!grab.moved){
     if(Math.hypot(dx,dy)<7)return;
     grab.moved=true;
     if(id){for(const a of el.getAnimations())a.cancel();settle(id);el.style.zIndex=16}
    }
    if(!id){grab.position=placeCard(grab.left+dx,grab.top+dy);return}
    const {width,height}=grab.area;
    el.style.left=clamp(grab.left+dx,width-el.offsetWidth)/width*100+'%';
    el.style.top=clamp(grab.top+dy,height-el.offsetHeight)/height*100+'%';
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
    if(!grab||grab.pointer!==e.pointerId)return;
    const g=grab;grabbed=grab=null;
    if(!g.moved)return;
    const dropped=e.type==='pointerup'&&!GameClock.paused;
    if(id){
     const travel=Math.hypot(e.clientX-g.x,e.clientY-g.y);
     const rect=el.getBoundingClientRect(),margin=Math.max(28,Math.min(innerWidth,innerHeight)*.08);
     // 杂物只能拖到研究室画面边缘，宽屏留边处可能够不到窗口边缘。
     const edge=rect.left<=Math.max(0,g.area.left)+margin||rect.right>=Math.min(innerWidth,g.area.right)-margin||
      rect.top<=Math.max(0,g.area.top)+margin||rect.bottom>=Math.min(innerHeight,g.area.bottom)-margin;
     if(dropped&&travel>10&&edge)movePiece(id);
     else settle();
    }else if(dropped){state.dialoguePosition=g.position;syncReminders();save()}else layout();
   };
  }
  for(const p of pieces){
   const el=button('',()=>{},'floor-clutter');el.dataset.clutter=p.id;
   el.setAttribute('aria-label','移开'+p.name);
   sprite(el,clutterArt(p));nodes.set(p.id,el);drag(el,p.id);
   el.onclick=e=>{if(!e.detail&&!GameClock.paused&&!grabbed)movePiece(p.id)};
  }
  settle();
  NarrativeDialogue.puzzleCleanup=()=>{
   ready=false;syncReminders();window.removeEventListener('resize',layout);
   delete card.dataset.floorPuzzle;card.removeAttribute('tabindex');
   card.onpointerdown=card.onpointermove=card.onpointerup=card.onpointercancel=card.onlostpointercapture=card.onkeydown=null;
  };
  window.addEventListener('resize',layout);
  labPoint('确认地下通道状态',()=>go('passageStatus'),false);
  // 首次逐字显示心声时就允许拖动，读档或返回时直接显示整句。
  const firstVisit=!state.floorIntroduced;
  state.floorIntroduced=true;
  NarrativeDialogue.hold(thought,{typeOnce:firstVisit});
  card.dataset.floorPuzzle='true';card.tabIndex=0;
  ready=true;layout();drag(card);
  card.onkeydown=e=>{
   const step={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
   if(!step||GameClock.paused||grabbed)return;
   e.preventDefault();
   const r=card.getBoundingClientRect();
   state.dialoguePosition=placeCard(r.left-origin.view.left+step[0],r.top-origin.view.top+step[1]);syncReminders();save();
  };
  // 从历史回顾跳到本句时要补回记录，普通读档由日志按 id 去重。
  DialogueJournal.record(thought);
  if(firstVisit)save();
 }
 window.addEventListener('patient-record-opened',({detail})=>{if(active&&state.step==='reviewNew'&&detail.round===1){SceneTask.hide();state.newRead=true;DialogueJournal.action('查阅了 Vitra 的初诊病历。');save()}});
 window.addEventListener('computer-closed',()=>{if(!active)return;if(['observe','medical'].includes(state.step)&&state.intakes.includes(state.round))go('brew');else if(state.step==='reviewNew'&&state.newRead)go('missingBody');else if(state.step==='mail'&&state.mailRead)go('mailThought')});
 window.addEventListener('inventory:read',({detail})=>{if(active&&state.step==='c4-badge'&&detail.type==='staff-badge'){state.badgeChecked=true;save();later(0,()=>go('c4-recognition'))}});
 window.addEventListener('pagehide',save);window.addEventListener('narrative:line',({detail})=>{if(active&&detail.id?.startsWith('ch3-'))save()});
 return {start,save,saved,legacySave,bookmark,report,warmVisit,record,allSamples,reviewAnalyzer,
  get intakeRead(){return !!state?.intakes.includes(state.round)},
  get endingCareer(){return state?.endings?.career},
  give,compareGuides,stabilizerThought,mail:openMail,permanentMail,awaitDose:()=>go('dose'),remix:()=>go('brew'),clear:()=>StoryStorage.removeItem(key),get previewEnding(){return GameState.mode==='explore'&&!!state?.previewEnding},get mailRead(){return !!state?.mailRead||state?.round>=7},get hasZeroSample(){return !!state?.sampleCollected},get step(){return state?.step},get inFourthChapter(){return active&&(!!state?.chapter4||state?.round>=7||!!state?.step?.startsWith('c4-'))},get round(){return state?.round},get active(){return active}};
})();
