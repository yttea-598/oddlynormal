const CLUTTER_BOUNDS={"clutter-basket": {"size": [142, 173], "box": [0, 0, 142, 173]}, "clutter-book": {"size": [137, 34], "box": [0, 0, 137, 34]}, "clutter-box": {"size": [104, 47], "box": [0, 0, 104, 47]}, "clutter-crate": {"size": [219, 176], "box": [0, 0, 219, 176]}, "clutter-scroll": {"size": [41, 48], "box": [0, 0, 41, 48]}, "floor-hatch": {"size": [1774, 887], "box": [139, 175, 1628, 761]}};
const ORIGINAL_CLUTTER={"crate": {"x": 1242, "y": 563, "width": 219, "height": 176}, "book": {"x": 1265, "y": 533, "width": 137, "height": 34}, "box": {"x": 1313, "y": 487, "width": 104, "height": 47}, "scroll": {"x": 1397, "y": 517, "width": 41, "height": 48}, "basket": {"x": 1387, "y": 579, "width": 142, "height": 173}};
window.Chapter3=(()=>{
 const key='crock.chapter3.story.v1',root=document.createElement('section');root.id='chapter-three';root.hidden=true;document.querySelector('#scene').append(root);
 let state,active=false,version=0,timers=[],busy=false;
 const initial=()=>({version:1,round:3,step:'title',line:0,records:[],intakes:[],newRead:false,oldRead:false,comparison:false,extended:false,removed:[],dialogueMoved:false,dialoguePosition:null});
 const clone=x=>JSON.parse(JSON.stringify(x));
 function compareGuides(){InventoryUI.read('两份调适指南',compare(),{type:'comparison',afterClose:()=>{state.comparison=true;go('comparisonThought')}})}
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
 function idle(ms,fn){const v=version;let t=0;const tick=()=>{if(v!==version)return;if(!document.hidden&&!GameClock.paused&&!NarrativeDialogue.active&&!InventoryUI.active&&!InventoryUI.readerActive&&!ComputerScene.active&&!Dispensary.active&&!StoryPrompt.active)t+=250;if(t>=ms)fn();else later(250,tick)};later(250,tick)}
 function go(step,line=0){cancel();state.step=step;state.line=line;save();render()}
 function button(text,fn,cls='ch2-button'){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=()=>{if(!GameClock.paused&&!busy&&!NarrativeDialogue.active)fn()};return b}
 function point(text,x,y,w,h,fn,glow=true){const b=button('',fn,'ch3-point'+(glow?' marked':''));b.setAttribute('aria-label',text);Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});root.append(b);
  const id=text.includes('电脑')||text.includes('病历')||text.includes('新邮件')?'computer':text.includes('配药柜')?'dispensary':text==='检测治疗留样'?'medicine_analyzer':null;
  const oldMachine=(x===54&&y===32),original=!root.classList.contains('has-scenery')&&id&&document.querySelector('#hotspots [data-aura-for="'+id+'"]');
  if(original){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),aura=original.cloneNode(true);svg.classList.add('ch2-aura');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');aura.removeAttribute('data-aura-for');aura.setAttribute('class','object-aura next-object');svg.append(aura);root.append(svg);if(!glow){svg.style.visibility='hidden';b.onpointerenter=b.onfocus=()=>svg.style.visibility='visible';b.onpointerleave=b.onblur=()=>svg.style.visibility='hidden'}}
  if(oldMachine){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('ch2-aura');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.innerHTML='<g class="object-aura next-object"><path fill="white" filter="url(#pixel-aura)" d="M900 491L899 454L914 382L926 367L976 367L978 346L988 340L988 326L1000 312L1060 312L1078 322L1081 341L1113 343L1113 360L1123 363L1123 376L1113 378L1113 412L1134 421L1134 493Z"/></g>';root.append(svg);b.classList.remove('marked');if(!glow){svg.style.visibility='hidden';b.onpointerenter=b.onfocus=()=>svg.style.visibility='visible';b.onpointerleave=b.onblur=()=>svg.style.visibility='hidden'}}
  return b}
 function hint(text){SceneTask.show(text)}
 function bg(src){root.style.setProperty('--third-art',src?'url("'+src+'")':'none');root.classList.toggle('has-scenery',!!src)}
 function actions(...buttons){const nav=document.createElement('nav');nav.className='ch3-actions';nav.append(...buttons);root.append(nav);return nav}
 function paper(html,cls=''){const p=document.createElement('article');p.className='ch3-paper '+cls;p.innerHTML=html;return p}
 function item(id,name,reader,icon='assets/report-icon.svg'){GameState.addItem({id,name,icon,inspect:reader})}
 const bottle={1:'green',2:'blue',3:'ease',4:'senses',5:'vitality',6:'restore',7:'heal',8:'adapt',9:'cool'};
 function bottleImg(id){return '<img src="assets/cabinet-bottles/'+bottle[id]+'.png" alt="'+MedicineRegisterData.rows[id-1].name+'">'}
 function allSamples(){return [GameState.sample,...(state?.records||[])].filter((r,i,a)=>r&&a.findIndex(x=>x?.round===r.round)===i).sort((a,b)=>a.round-b.round)}
 function restoreItems(){
  if(state.oldRead)item('third-old-report','旧分析仪扩展报告',()=>InventoryUI.read('旧分析仪扩展报告',oldReport()));
 }
 async function start({origin=null,checkpoint=null}={}){
  if(active)return;Chapter2.stop();active=true;Clinic.prepare();
  state={...initial(),...(checkpoint||{})};
  delete state.journal;delete state.draft;
  if(state.step==='complete'){state.step='c4-title';state.chapter4=true;state.dialogueMoved=true}
  state.records=state.records.map(r=>Object.freeze({...r,formula:Object.freeze((r.formula||[]).map(x=>Object.freeze({...x})))}));
  if(!inHistoryReplay&&checkpoint){
   if(state.step==='c4-permission')state.cameraDenied=false;
   if(state.step==='c4-welcome'||state.step==='c4-scan')state.step='c4-desktop';
  }
  if(origin?.dose&&!record(2))state.records.push(origin.dose);
  if(checkpoint?.first&&!GameState.sample)GameState.recordFirstDose(checkpoint.first);
  Object.assign(GameState.flags,{introComplete:true,basicRead:true,registerRead:true,guideCollected:true,registerCollected:true,oldGuideCollected:true,labRecipes:true,undergroundOpen:!!state.dialogueMoved},checkpoint?.flags||{}, {extendedRecipes:state.extended});
  GameState.pharmacistName=GameState.flags.registeredName||checkpoint?.name||GameState.pharmacistName||'药剂师';
  if(state.needsPlayerName){
   await NameEntry.open();
   delete state.needsPlayerName;
  }
  document.querySelector('#title-screen').hidden=true;document.querySelector('#scene-curtain').hidden=true;document.querySelector('main').inert=false;InventoryUI.fade(1,0);
  document.body.classList.add('in-chapter-three');GameState.setStage('chapter3');Chapter1.collectManual();Chapter1.collectOld();Chapter1.collectGuide();restoreItems();window.Chapter4?.restoreItems(state);
  Dispensary.configureRound(state.round,current(),checkpoint?.draft);
  if(state.step==='dose'&&state.round>=7&&record(state.round))state.step='c4-doseReport';
  else if(state.step==='dose'&&!checkpoint?.draft?.pending)state.step='brew';
  if(!checkpoint)GameSaves.chapterEntry(3);save();render();
 }
 async function lines(rows,next){const v=version,stage=state.step;busy=true;
  for(;state.line<rows.length;state.line++){if(v!==version)return;save();const [speaker,text]=rows[state.line];if(speaker==='Vitra'){state.mood=PatientEmotion.mood(text);await Encounter.pose(state.mood)}if(speaker==='Nox'){await PatientEmotion.nox(root.querySelector('.ch3-nox'),text);if([6,8].includes(state.round)&&stage==='arrival'&&state.line===1)MachineActivity.react(root.querySelector('.ch3-nox'),'analyzer',root)}if(stage==='c4-endNox'&&((state.endings?.nox==='recovered'&&state.line===2)||(state.endings?.nox!=='recovered'&&state.line===1)))await Chapter4.crossWall(root.querySelector('.ch3-nox'),state.endings.nox==='recovered');if(speaker==='Vitra'&&text.includes('嘶嘶'))ClinicFoley.play('hiss',.35);await NarrativeDialogue.say({id:'ch3-'+state.round+'-'+stage+'-'+state.line,speaker,text});}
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
     const effect=GameClock.animate(ghost,[{opacity:.95},{opacity:.45},{opacity}],{duration:reduced?1:800,fill:'forwards'});
     try{await effect.finished}finally{ghost.style.opacity=String(opacity);effect.cancel()}
    }
   }
   if(v!==version)return;
  }
  if(next==='leave'||['c4-vitraCard','c4-noxCard'].includes(next)||(stage==='treated'&&state.round!==3))await departPatient();busy=false;if(v===version)go(next);
 }
 function intro(){const visit=current(),previous=visit.previous===1?GameState.sample:record(visit.previous),bad=previous?.medicine==='suppressant';return [[visit.name,visit.intro[0][bad?1:0]],...visit.intro.slice(1)]}
 async function departPatient(){const n=root.querySelector('.ch3-nox');if(n){await SceneMotion.exit(n,()=>n.remove())}else await Encounter.leave();state.mood=null}
 const noxArt=round=>round===4?'chapter2-art/nox-wound.png':'assets/chapter2/nox.png';
 function arrivalMood(round){
  const previous=ThirdChapterVisits[round].previous;
  return (previous===1?GameState.sample:record(previous))?.medicine==='suppressant'?'sad':'worried';
 }
 function warmVisit(round){
  if(ThirdChapterVisits[round].name==='Vitra')Encounter.warmPose(arrivalMood(round));
  else PixelArt.warm(noxArt(round));
 }
 function showPatient(existing){if(current().name==='Vitra'){Encounter.pose(state.mood||arrivalMood(state.round));return}Encounter.leave();const n=existing||new Image();if(!existing)n.src=noxArt(state.round);n.className='ch3-nox';n.alt='Nox';root.append(n)}

 function report(){
  const visit=current(),dose=record(state.round),prior=allSamples().filter(x=>x.patient===visit.name&&x.round<state.round),sections=[];
  if(prior.length)sections.push({title:'既往诊疗记录',text:prior.map(x=>VisitRecords.ordinal(x.round)+' · '+VisitRecords.dates[x.round]+' · '+(x.medicine==='stabilizer'?'稳定':'抑制')+' · 和谐指数 '+x.harmony).join('\n')});
  if(dose){sections.push({title:'处方',text:dose.formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ')},{title:'官方和谐指数',text:'和谐指数 '+dose.harmony+' / 100。'+(dose.round>=7?FinalTreatment.evaluation(dose):dose.medicine==='stabilizer'?'能力波动预计改善。':'能力强度预计进一步降低。')})}
  const [species,followup]=visit.kind.split(' · ');
  const p=PatientReport.visit({name:visit.name,species,portrait:visit.portrait,time:VisitRecords.dates[state.round],timeLabel:'日期',symptoms:visit.symptoms.join('；')+'。',sections});
  if(!state.intakes.includes(state.round)){state.intakes.push(state.round);PatientReport.typeSymptoms(p.querySelector('.symptoms-line'));save()}
  return p;
 }
 function give(dose){if(!active||state.step!=='dose'||record(state.round)||dose.round!==state.round||dose.patient!==current().name)return false;if(state.round>=7){const scheme=FinalTreatment.classify(state.round,dose.formula);if(!scheme||dose.medicine!==(scheme==='stabilizer'?'stabilizer':'suppressant')||dose.harmony!==FinalTreatment.score(state.round,scheme)||!(dose.sealed??dose.cooled)||!dose.filtered||!['完成','跳'].includes(dose.heat))return false;state.records.push(Object.freeze({...dose,scheme,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));restoreItems();go('c4-doseReport');return true}const cfg=ThirdChapterConfig[state.round],base=dose.medicine==='stabilizer'?1:dose.medicine==='suppressant'?2:0,required=[base,...cfg.aux],doses=[0,3,3,2,1,3,4,2,2,1];
  if(!base||dose.formula.length!==required.length||new Set(dose.formula.map(x=>x.id)).size!==required.length||!required.every(id=>dose.formula.some(t=>t.id===id&&t.ml===doses[id]))||dose.harmony!==cfg.harmony[base-1]||!(dose.sealed??dose.cooled)||!['完成','跳'].includes(dose.heat)||(state.round>=5&&!dose.filtered))return false;
  state.records.push(Object.freeze({...dose,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));GameState.treatmentRecords[current().name]=state.records.filter(x=>x.patient===current().name);restoreItems();go('treated');return true;
 }
 function oldReport(){const stable=record(3)?.medicine==='stabilizer';const p=paper('<header><h1>药剂检测报告</h1><p>旧分析仪 · '+VisitRecords.sampleLabel(3)+'</p></header><section><h2>和谐指数 '+(stable?88:48)+'</h2><p>'+(stable?'能力控制改善，未见新增机能损伤风险。':'能力减弱，但自主控制未改善；存在进一步视力衰退风险。')+'</p></section><section><h2>配方成分</h2><p>'+record(3).formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ')+'</p></section>');p.classList.add('assay-result');return p}
 function recipePage(){return paper('<header><h1>辅助原料配方</h1></header><section class="new-recipe">'+bottleImg(7)+'<h2>♡ 治愈</h2><strong>2 mL</strong></section><section class="new-recipe">'+bottleImg(9)+'<h2>❄ 冷却</h2><strong>1 mL</strong></section><section><h2>四原料制药</h2><p>融合 → 过滤 → 加热 → 装瓶 → 封装</p><p>四种及以上原料，融合后须经过滤网，再进行加热、装瓶和封装。</p></section>')}
 function compare(){const wrap=document.createElement('div');wrap.className='guide-comparison';const newGuide=paper('<h1>现行调适指南</h1>'+WorkGuide.html);newGuide.innerHTML=newGuide.innerHTML.replace('减少特殊能力对社会环境的影响','<mark>减少特殊能力对社会环境的影响</mark>');const old=paper('<h1>治疗指南</h1><h2>治疗目的</h2><p class=guide-purpose><strong><mark>帮助患者安全控制能力，改善身体状况</mark>，减少能力失控。</strong></p><h2>配方附页</h2><section class="new-recipe">'+bottleImg(8)+'<h3>适应</h3><strong>2 mL</strong></section><p>8 号 · 辅助原料</p><p>配制方法　加热 → 装瓶 → 封装</p>');newGuide.querySelector('.guide-intro').classList.add('guide-purpose');wrap.append(newGuide,old);return wrap}
 function computerWindow(title){const w=OldAnalyzerUI.create({title,view:state.step,home:state.step==='oldTesting'?null:()=>go('oldHome'),close:state.step==='oldTesting'?null:()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')});root.append(w);return w.querySelector('.terminal-body')}
 function terminalPage(page,primary){
  const controls=[primary];
  if(primary.textContent!=='返回主面板')controls.push(button('主面板',()=>go('oldHome')));
  controls.push(button('关闭设备',()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')));
  OldAnalyzerUI.readPaper(root,page,controls);
 }
 function analyzerHome(){
  const b=computerWindow('主面板'),grid=document.createElement('div');grid.className='instrument-modules';
  for(const module of [
   {type:'sample',title:'留样检测',description:'读取药剂成分与身体机能反应',locked:!record(3),onClick:()=>go('oldSelect')},
   {type:'recipes',title:'配方资料',description:state.comparison?'辅助原料与制药工艺':'核对治疗指南后开放',locked:!state.comparison,onClick:()=>go('document')},
   {type:'archives',title:'历史研究档案',description:state.round>=6?'研究记录与封存资料':'尚无调阅任务',locked:state.round<6,onClick:()=>go('archives')},
   {type:'maintenance',title:'设备维护记录',description:state.round>=6?'调阅申请与档案转移':'尚无调阅任务',locked:state.round<6,onClick:()=>go('transferRecord')}
  ])grid.append(OldAnalyzerUI.module(module));b.append(grid);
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
 async function nextVisit(n){busy=true;await SceneCurtain.cover(()=>{state.round=n;state.mood=null;state.step='arrival';state.line=0;Dispensary.configureRound(n,current());save();render({deferArrival:true})});if(active&&state.round===n&&state.step==='arrival')lines(intro(),n===5?'medical':'observe')}
 const labArt='chapter2-art/lab-clutter-v6.png',floorArt='chapter2-art/floor-cleared-v4.png';
 function warmNext(step){
  switch(step){
   case 'title':warmVisit(state.round);break;
   case 'missingBody':case 'toLab':case 'mailThought':case 'archiveMap':PixelArt.warm(labArt);break;
   case 'difference':case 'compare':PixelArt.warm('art-revision/guide-page.png','assets/polish16/aged-paper.png');break;
   case 'recipes':case 'returnClinic':warmVisit(4);break;
   case 'days':if(state.round===4)warmVisit(5);else Clinic.warmFor('mail');break;
   case 'vitraAppointment':warmVisit(5);break;
   case 'appointment':warmVisit(6);break;
   case 'transferRecord':case 'permission':case 'passageStatus':
    PixelArt.warm(floorArt,...Object.keys(CLUTTER_BOUNDS).map(id=>'chapter2-art/'+id+'.png'));break;
   case 'floor':PixelArt.warm(Chapter4.basementArt);break;
   default:Clinic.warmFor(step);
  }
 }
 function render({deferArrival=false}={}){
  if(NarrativeDialogue.held)NarrativeDialogue.hide();
  const task=document.querySelector('#scene-task');task?.style.removeProperty('top');task?.style.removeProperty('bottom');
  const v=++version;timers.forEach(t=>GameClock.clearTimeout(t));timers=[];const existingNox=root.querySelector('.ch3-nox');root.replaceChildren();root.classList.remove('light-reaction','c4-black-end');root.hidden=false;root.dataset.step=state.step;delete root.dataset.memoryFrame;delete root.dataset.treatment;delete root.dataset.stability;busy=false;SceneTask.hide();window.ClinicMap?.hide();bg(null);
  window.dispatchEvent(new Event('chapter:audio-mode'));
  if(state.step.startsWith('c4-')){Chapter4.render(state,{root,go,bg,button,point,actions,paper,hint,lines,linesInline,later,idle,save,nextVisit,departPatient,showPatient});return}
  const s=state.step,clinic=['title','arrival','observe','medical','brew','dose','treated','question','leave','reviewNew','missingBody','toLab','appointment','vitraAppointment','days','mail','mailThought'].includes(s);
  if(['observe','medical','brew','reviewNew','mail'].includes(s))ClinicMap.show(mapOptions('clinic'));
  if(clinic&&['arrival','observe','medical','brew','dose','treated','question'].includes(s))showPatient(existingNox);else Encounter.leave();
  warmNext(s);
  if(!clinic&&s!=='archiveMap')bg(['floor','passageStatus'].includes(s)?floorArt:labArt);
  if(['medical','brew','reviewNew','toLab','mail','appointment'].includes(s))point('检测治疗留样',20,32,20,13,()=>AnalyzerScene.open(),false);
  switch(s){
   case 'title':SceneCurtain.title('第三章',()=>{state.step='arrival';state.line=0;save();render({deferArrival:true})}).then(()=>{if(active&&state.step==='arrival')lines(intro(),state.round===5?'medical':'observe')});break;
   case 'arrival':if(deferArrival)busy=true;else lines(intro(),state.round===5?'medical':'observe');break;
   case 'observe':if(state.round===4){point('查看 Nox 的伤口',48,47,10,14,()=>WoundView.open(()=>go('medical')),true);idle(2200,()=>hint('点击 Nox 身体右下方的伤口，放大查看。'))}else{point('打开电脑',13,55,23,29,()=>ComputerScene.open());idle(2200,()=>hint('点击电脑，记录本次症状。'))}break;
   case 'medical':point('打开电脑',13,55,23,29,()=>ComputerScene.open());idle(2200,()=>hint('点击电脑，记录本次症状。'));break;
   case 'brew':point('打开配药柜',4,11,15,40,()=>Dispensary.open());point('查看电脑病历',13,55,23,29,()=>ComputerScene.open(),false);idle(2200,()=>hint('根据病症和药剂手册，在配药柜中完成配药。'));break;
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
    if(state.round===5)rows=[...rows,['player','对于上次你提出的问题，我现在暂时没法给你一个确切的回复，我还需要一些时间去研究……'],['Vitra','好的吧……']];
    lines(rows,state.round===3?'question':state.round===4?'days':state.round===5?'appointment':'days');break}
   case 'question':{lines([['Vitra','对了，药剂师，我一直想问……这个和谐指数到底是根据什么计算出来的？它真的能说明我的身体有好转吗？'],['player','检测需要一些时间，下次复诊时如果出了结果我会告诉你。']],'leave');break}
   case 'leave':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊开的抑制剂让她通过了公司的评估，可小蛇的精神和她的视力反而变差了。分数高，就等于身体好转吗？':'初诊开的稳定剂让她能控制一些石化反应，却没能通过公司的评估。身体的变化，似乎没有完整地反映在这个分数里。'],
    ['player','先打开电脑，把她初诊和这次复诊的病历放在一起核对：药底、官方和谐指数，以及她自己说的身体变化。']],'reviewNew');break;
   case 'reviewNew':point('查看 Vitra 完整病历',13,55,23,29,()=>ComputerScene.open());idle(700,()=>hint('打开电脑中的病历，点击左下角 Vitra 第一次就诊病历，查阅之前的治疗记录。'));break;
   case 'missingBody':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊病历给抑制剂的评价很高，但她这次说身体不舒服。报告只写了能力强度降低，没有说明视力和身体机能的代价。':'初诊病历里稳定剂的分数不高，可她已经能控制一部分能力。报告为什么只评价能力变化，却没有单独记录身体有没有好转？'],
    ['player','现行的和谐指数，会不会更看重能力对外界的影响，而不是患者本人的健康？只看分数，恐怕还不能决定下一次该怎么用药。'],
    ['player','旧研究记录提过身体机能检测。我把这次复诊的同一份留样交给旧分析仪，配方不变，只换检测设备，再对比两边的报告。']],'toLab');break;
   case 'toLab':map('oldLab');idle(2000,()=>hint('点击左上角地图，前往隐藏研究室检测同一份样本。'));break;
   case 'oldLab':ClinicMap.show({...mapOptions('lab'),travel:()=>go('oldLab'),back:()=>go('toLab')});point('检测'+VisitRecords.sampleLabel(3),54,32,15,23,()=>go('oldHome'));idle(1600,()=>hint('点击旧分析仪，检测「'+VisitRecords.sampleLabel(3)+'」。'));break;
   case 'oldHome':case 'folder':analyzerHome();break;
   case 'oldSelect':{const b=computerWindow('旧药剂分析仪');b.innerHTML='<div class=sample-chamber><img src=assets/chapter2/compound-bottle.png alt=Vitra留样></div><div><h2>'+VisitRecords.sampleLabel(3)+'</h2><p>配方成分已载入</p></div>';b.append(button('开始检测',()=>{go('oldTesting')}));break}
   case 'oldTesting':{const b=computerWindow('样本检测中');b.innerHTML='<div class="sample-chamber scanning"><img src=assets/chapter2/compound-bottle.png alt=正在检测留样><i></i></div><p>正在分析身体机能反应……</p>';ClinicAudio.printer();later(1800,()=>go('oldResult'));break}
   case 'oldResult':{terminalPage(oldReport(),button('保存检测报告',()=>{const read=state.oldRead;state.oldRead=true;restoreItems();go(read?'oldHome':'difference')}));break}
   case 'difference':lines([['player','同一份样本，怎么会得到完全不同的结果？'],['player','两台设备对药剂的评价正好相反……这个的评判标准到底是什么……']],'compare');break;
   case 'compare':{hint('打开左下角背包中的两份调适指南，核对其治疗目标。');break}
   case 'comparisonThought':lines([['player','两份指南的治疗目标不同：现行标准强调减少能力对外界的影响，旧标准还关注患者自己的控制和身体状况。难怪同一份留样会得到相反的评价……'],['player','旧分析仪的主面板里还有“配方资料”。回去看看，或许有改善这些身体症状的办法。']],'oldHome');break;
   case 'document':{const b=computerWindow('配方资料');b.append(button('辅助原料配方',()=>go('recipes')));break}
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
   case 'returnClinic':VisitAppointment.deliver(root,4,()=>nextVisit(4));break;
   case 'days':SceneCurtain.title('几天后',()=>state.round===4?go('vitraAppointment'):go('mail'));break;
   case 'vitraAppointment':ClinicAudio.mail();VisitAppointment.deliver(root,5,()=>nextVisit(5));break;
   case 'appointment':ClinicAudio.mail();VisitAppointment.deliver(root,6,()=>nextVisit(6));break;
   case 'mail':point('查看医疗管理部门的新邮件',13,55,23,29,()=>ComputerScene.open());ClinicAudio.mail();idle(2200,()=>hint('点击电脑，查看新邮件。'));break;
   case 'mailThought':lines([['player','重新启用？也就是说，这种治疗方法以前就已经使用过了？'],['player','之前发现的零号计划，研究目标也是消除怪物能力……这两件事会不会有什么联系？']],'archiveMap');break;
   case 'archiveMap':bg(null);map('archiveLab');hint('点击左上角地图，前往隐藏研究室查阅历史实验记录。');break;
   case 'archiveLab':ClinicMap.show({...mapOptions('lab'),travel:()=>go('archiveLab'),back:()=>go('archiveMap')});point('查看旧分析仪历史记录',54,32,15,23,()=>go('oldHome'));break;
   case 'archives':{const b=computerWindow('历史研究档案');for(const [name,moved] of [['01　能力控制治疗',false],['02　抑制药剂反应记录',false],['03　Project Zero',true],['04　治疗对象病历',true]])b.append(button(name+'　'+(moved?'原始档案已转移':'已归档'),()=>{if(moved){state.triedArchive=true;go('transferred')}else ItemNotice.show('已归档')}));b.append(button('设备维护与档案转移记录',()=>go('transferRecord')));break}
   case 'transferred':{const b=computerWindow('原始档案已转移');b.innerHTML='<p>原始档案已转移至封存区，本设备无法读取。</p>';b.append(button('设备维护与档案转移记录',()=>go('transferRecord')));if(!state.transferThought){state.transferThought=true;linesInline([['player','为什么这两份档案被转移了？哪有还有封存区？']],()=>idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']])))}else idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']]));break}
   case 'transferRecord':{const b=computerWindow('设备维护与档案转移记录');b.innerHTML='<p>研究项目终止后，Project Zero的原始数据及病历已停止电子调阅，相关纸质档案仍保存在本研究室的地下诊疗室。</p><p>如需查阅原始资料，请在本设备中申请调阅。</p>';b.append(button('申请调阅',()=>{if(!state.extended)return;state.permission=true;go('permission')}));linesInline([['player','这里居然还有一个地下空间……那些被封存的实验记录肯定就在那里了吧。']]);break}
   case 'permission':{const b=computerWindow('调阅申请已确认');b.innerHTML='<p>地下通道正在开启……</p>';ClinicFoley.play('reel',.38);later(700,()=>ClinicFoley.play('wood-door',.75));later(1600,()=>{b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';b.append(button('关闭旧分析仪',()=>go('floor')));linesInline([['player','什么声音？']])});break}
   case 'floor':floorPuzzle();break;
   case 'passageStatus':{const b=computerWindow('通道状态');b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';b.append(button('返回研究室',()=>go('floor')));linesInline([['player','入口已经打开了，通行权限也没有问题……']]);break}

  }
 }
 async function linesInline(rows,after,{keep=false}={}){const v=version;busy=true;for(const [speaker,text] of rows){await NarrativeDialogue.say({id:'ch3-'+state.step+'-note-'+rows.indexOf(rows.find(x=>x[1]===text)),speaker,text});if(v!==version)return}if(!keep)await NarrativeDialogue.hide();busy=false;after?.()}
 function openMail(){state.mailRead=true;save();return permanentMail()}
 function permanentMail(){
  return {title:'关于重新启用永久调适方案的通知',sender:'医疗管理部门',subject:'关于重新启用永久调适方案',html:'<p>经医疗管理部门审核，诊所将于下一阶段重新启用永久调适方案。该方案已通过早期临床实验验证，是一种<strong class="permanent-claim">非常有效且通用的调适配方</strong>。</p><p>本次正式下发核心配方：</p><div class="mail-formula">'+[2,3,9].map(id=>'<div>'+bottleImg(id)+'<span>'+MedicineRegisterData.rows[id-1].symbol+' '+id+' 号 '+MedicineRegisterData.rows[id-1].name+'</span><strong>'+({2:3,3:2,9:1}[id])+' mL</strong></div>').join('')+'</div><p>另配两种针对患者症状的辅助原料。下一阶段使用五种原料，经管道融合、过滤、加热、装瓶及封装后制成。</p>'};
 }
 function floorPuzzle(){
  const floorVersion=version,card=document.querySelector('#dialogue');
  const pieces=[
   {id:'rearcrate',art:'crate',name:'后排木箱',x:1240,y:590,z:3},
   {id:'crate',name:'大木箱',dx:0,dy:-.80,w:.82,z:6},
   {id:'book',name:'旧书',dx:.04,dy:-.98,w:.57,z:7},
   {id:'box',name:'收纳盒',dx:.22,dy:-1.23,w:.43,z:8},
   {id:'scroll',name:'卷纸',dx:.65,dy:-1.03,w:.16,z:9},
   {id:'basket',name:'卷纸篮',dx:.73,dy:-.62,w:.52,z:10}
  ];
  if(state.clutterVersion!==6){state.removed=[];state.dialoguePosition=null;state.clutterVersion=6;state.floorIntroduced=false;state.floorThought=null;save()}
  bg(floorArt);
  let baseLayout=null,clearTimer=false,ready=false,disposed=false;
  const cleared=()=>pieces.every(p=>state.removed.includes(p.id));
  const entrance=button('',()=>{
   if(!cleared()||overlap())return;
   entrance.disabled=true;enterBasement();
  },'floor-hatch');entrance.setAttribute('aria-label','通往地下诊疗室的入口');root.append(entrance);entrance.hidden=!cleared();
  const metrics=CLUTTER_BOUNDS;
  function sprite(el,id){const {size:[iw,ih],box:[x,y,x1,y1]}=metrics[id],img=new Image();img.src='chapter2-art/'+id+'.png';img.alt='';Object.assign(img.style,{width:iw/(x1-x)*100+'%',height:ih/(y1-y)*100+'%',left:-x/(x1-x)*100+'%',top:-y/(y1-y)*100+'%'});el.append(img);return (y1-y)/(x1-x)}
  const hatchRatio=sprite(entrance,'floor-hatch');
  const objects=pieces.filter(p=>!state.removed.includes(p.id)).map(p=>{const el=button('',()=>{},'floor-clutter');el.dataset.clutter=p.id;el.setAttribute('aria-label','移开'+p.name);el.style.zIndex=p.z;const ratio=sprite(el,'clutter-'+(p.art||p.id));root.append(el);drag(el,false,()=>{const a=el.getBoundingClientRect(),b=entrance.getBoundingClientRect();if(intersects(a,b))return;state.removed.push(p.id);el.remove();save();unlock()});return {el,p,ratio}});
  function intersects(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}
  function overlap(){return intersects(card.getBoundingClientRect(),entrance.getBoundingClientRect())}
  function layout(){
   if(disposed||!ready)return;
   const r=root.getBoundingClientRect(),c=card.getBoundingClientRect();
   // Record the normal, unchanged dialogue location. The hatch moves closer to it.
   if(!baseLayout)baseLayout={right:c.right,top:c.top};
   // Entrance sits entirely on the floor, with a clear gap from the cabinet feet.
   const w=r.width*250/1664,h=w*hatchRatio,left=r.width*1230/1664,top=r.height*785/936;
   Object.assign(entrance.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
   objects.forEach(({el,p,ratio})=>{if(el.dataset.moved)return;const q=ORIGINAL_CLUTTER[p.art||p.id];Object.assign(el.style,{left:(p.x??q.x-36)/1664*100+'%',top:(p.y??q.y+135)/936*100+'%',width:q.width/1664*100+'%',height:q.height/936*100+'%'})});
  }
  function unlock(){
   entrance.hidden=!cleared();card.dataset.movable=String(cleared());card.tabIndex=cleared()?0:-1;
   if(!cleared()||clearTimer)return;clearTimer=true;
   // Count only active, unobstructed play time AFTER the last object is removed.
   idle(20000,()=>{if(!overlap())return;card.dataset.nudged='true';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)GameClock.animate(card,[{translate:'0 0'},{translate:'-1px 0'},{translate:'1px 0'},{translate:'0 0'}],{duration:340,easing:'ease-in-out'});});
  }
  function drag(el,dialogue,done){let grab=null;
   el.onpointerdown=e=>{if(e.button!==0||GameClock.paused||NarrativeDialogue.active||(dialogue&&!cleared()))return;e.preventDefault();const a=el.getBoundingClientRect(),r=dialogue?{left:0,top:0}:root.getBoundingClientRect();grab={x:e.clientX,y:e.clientY,left:a.left-r.left,top:a.top-r.top,moved:false};el.setPointerCapture(e.pointerId)};
   el.onpointermove=e=>{if(!grab||GameClock.paused)return;const width=dialogue?innerWidth:root.clientWidth,height=dialogue?innerHeight:root.clientHeight,dx=e.clientX-grab.x,dy=e.clientY-grab.y;if(Math.hypot(dx,dy)<8&&!grab.moved)return;grab.moved=true;const x=Math.max(0,Math.min(width-el.offsetWidth,grab.left+dx)),y=Math.max(0,Math.min(height-el.offsetHeight,grab.top+dy));Object.assign(el.style,{left:x+'px',top:y+'px',bottom:'auto',transform:'none'});el.dataset.moved='true';if(dialogue)state.dialoguePosition=[x/innerWidth,y/innerHeight]};
   el.onpointerup=()=>{if(grab?.moved)done?.();grab=null;save()};el.onpointercancel=()=>grab=null;
  }
  function keepThought(){
   if(floorVersion!==version)return;
   NarrativeDialogue.hold({id:'ch3-floor-note-0',speaker:'player',text:'入口应该就在这些杂物下面。先把挡路的东西搬开吧……'});
   card.dataset.floorPuzzle='true';ready=true;layout();
   if(state.dialoguePosition){Object.assign(card.style,{left:state.dialoguePosition[0]*innerWidth+'px',top:state.dialoguePosition[1]*innerHeight+'px',bottom:'auto',transform:'none'})}
   drag(card,true);unlock();
   card.onkeydown=e=>{if(!cleared()||GameClock.paused||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=card.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-r.width,r.left+({ArrowLeft:-24,ArrowRight:24}[e.key]||0))),y=Math.max(0,Math.min(innerHeight-r.height,r.top+({ArrowUp:-24,ArrowDown:24}[e.key]||0)));Object.assign(card.style,{left:x+'px',top:y+'px',bottom:'auto',transform:'none'});state.dialoguePosition=[x/innerWidth,y/innerHeight];save()};
  }
  NarrativeDialogue.puzzleCleanup=()=>{disposed=true;window.removeEventListener('resize',layout);for(const key of ['floorPuzzle','movable','nudged','moved'])delete card.dataset[key];card.removeAttribute('tabindex');for(const key of ['left','top','bottom','transform'])card.style.removeProperty(key);card.onpointerdown=card.onpointermove=card.onpointerup=card.onpointercancel=card.onkeydown=null};
  window.addEventListener('resize',layout);
  point('确认地下通道状态',54,32,15,23,()=>go('passageStatus'),false);
  if(!state.floorIntroduced){state.floorIntroduced=true;save();linesInline([['player','入口应该就在这些杂物下面。先把挡路的东西搬开吧……']],keepThought,{keep:true})}else keepThought();
 }
 window.addEventListener('patient-record-opened',({detail})=>{if(active&&state.step==='reviewNew'&&detail.round===1){state.newRead=true;save()}});
 window.addEventListener('computer-closed',()=>{if(!active)return;if(state.step==='c4-doseReport')go('treated');else if(['observe','medical'].includes(state.step)&&state.intakes.includes(state.round))go('brew');else if(state.step==='reviewNew'&&state.newRead)go('missingBody');else if(state.step==='mail'&&state.mailRead)go('mailThought')});
 window.addEventListener('inventory:read',({detail})=>{if(active&&state.step==='c4-badge'&&detail.type==='staff-badge'){state.badgeChecked=true;save();later(0,()=>go('c4-recognition'))}});
 window.addEventListener('pagehide',save);window.addEventListener('narrative:line',({detail})=>{if(active&&detail.id?.startsWith('ch3-'))save()});
 return {start,save,saved,legacySave,bookmark,report,warmVisit,record,allSamples,give,compareGuides,mail:openMail,permanentMail,awaitDose:()=>go('dose'),remix:()=>go('brew'),clear:()=>StoryStorage.removeItem(key),get hasZeroSample(){return !!state?.sampleCollected},get step(){return state?.step},get inFourthChapter(){return active&&(!!state?.chapter4||state?.round>=7||!!state?.step?.startsWith('c4-'))},get round(){return state?.round},get active(){return active}};
})();
