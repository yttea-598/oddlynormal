// Scene 6—7 接续控制：一次选药、单一分支、提示后收取、再开放柜子。
window.SceneCurtain=(()=>{
 const veil=document.createElement('div');veil.id='scene-curtain';veil.hidden=true;veil.setAttribute('aria-hidden','true');document.body.append(veil);
 async function fade(from,to,duration){
  const bag=InventoryUI.fade(1-to,duration);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await GameClock.animate(veil,[{opacity:from},{opacity:to}],{duration,fill:'forwards',easing:'ease-in-out'}).finished;
  veil.style.opacity=String(to);veil.getAnimations().forEach(a=>a.cancel());await bag;
 }
 async function cover(change){InventoryUI.close();veil.hidden=false;veil.style.opacity='0';await fade(0,1,650);await change();await PixelArt.sceneReady();await fade(1,0,750);veil.hidden=true}
 async function dim(){InventoryUI.close();veil.hidden=false;veil.style.opacity='0';await fade(0,.78,1600)}
 // Change the artwork only at full opacity. Dialogue and entrance cues wait
 // for the scene to be visible, even if the new scene starts while covered.
 let visible=Promise.resolve();
 async function typeCaption(heading,caption){
  // 先翻译完整字幕，再像对白一样给未打出的字留位，避免居中标题左右移动。
  const letters=Array.from(ClinicText(caption));
  heading.setAttribute('aria-busy','true');
  for(let i=1;i<=letters.length;i++){
   await GameClock.wait(ClinicLanguage.en?60:210);
   heading.dataset.tail=letters.slice(i).join('');
   heading.textContent=letters.slice(0,i).join('');
  }
  heading.removeAttribute('aria-busy');
  await GameClock.wait(1200);
  heading.textContent='';
  delete heading.dataset.tail;
 }
 async function title(text,change=()=>{},{delayBefore=0,ending=false}={}){
  let release;
  visible=new Promise(resolve=>{release=resolve});
  SceneTask.hide();InventoryUI.close();const card=document.createElement('div');card.className='story-transition';card.style.opacity='0';card.setAttribute('role','status');const heading=document.createElement('h1');card.append(heading);document.body.append(card);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function opacity(element,from,to,duration){
   if(!reduced){const animation=GameClock.animate(element,[{opacity:from},{opacity:to}],{duration,fill:'forwards',easing:'ease-in-out'});await animation.finished;element.style.opacity=String(to);animation.cancel()}else element.style.opacity=String(to);
  }
  try{
   if(delayBefore)await GameClock.wait(delayBefore);
   await opacity(card,0,1,text?650:360);
   for(const caption of Array.isArray(text)?text:[text]){
    if(!caption)continue;
    if(!ending){await typeCaption(heading,caption);continue}
    heading.style.opacity='0';heading.textContent=caption;
    await opacity(heading,0,1,650);
    await GameClock.wait(900);
    await opacity(heading,1,0,450);
   }
   await change();
   await PixelArt.sceneReady();
   await opacity(card,1,0,text?750:440);
  }finally{card.remove();release()}
 }
 return {cover,dim,title,transition:change=>title(null,change),whenVisible:()=>visible};
})();
window.SceneTask=(()=>{
 const el=document.createElement('div');el.id='scene-task';el.className='smoke-card';el.hidden=true;el.setAttribute('role','status');document.body.append(el);
 const copy=document.createElement('span');copy.className='smoke-copy';el.append(copy);
 // 任务由完成操作或剧情换步结束。回访档案柜时，暂存原房间的任务。
 const tasks=new Map();
 const scope=()=>window.CabinetScene?.active?'cabinet':'room';
 let current;
 function sync(){
  const task=tasks.get(scope());
  if(current===task)return;
  current=task;
  el.getAnimations().forEach(a=>a.cancel());
  el.hidden=!task;
  if(!task)return;
  el.dataset.placement=task.placement;
  HintText.render(copy,task.text,task.emphasis);
  SceneMotion.enter(el);
 }
 function show(text,emphasis=[],{placement='center'}={}){
  const owner=scope();
  if(tasks.get(owner)?.text!==text)DialogueJournal.notice(text);
  tasks.set(owner,{text,emphasis,placement});
  sync();
 }
 function hide(){tasks.delete(scope());sync()}
 window.addEventListener('cabinet-opened',sync);
 window.addEventListener('cabinet-closed',()=>{tasks.delete('cabinet');sync()});
 return {show,hide};
})();
window.ItemNotice=(()=>{
 const stack=document.createElement('div');stack.className='hud-notices';
 document.querySelector('#inventory-hud').append(stack);
 // 邮件与背包可以同时更新，各自计时，读信不会收起背包回执。
 function channel(id){
  const el=document.createElement('div');el.id=id;el.className='hud-notice';
  el.hidden=true;el.setAttribute('role','status');stack.append(el);
  let timer,current;
  function show(text){
   window.DialogueJournal?.notice(text);
   GameClock.clearTimeout(timer);current=text;
   el.textContent=text;el.hidden=false;SceneMotion.enter(el);
   timer=GameClock.setTimeout(()=>SceneMotion.change(el,()=>el.hidden=true),3300);
  }
  function dismiss(text){
   if(text!==undefined&&text!==current)return;
   GameClock.clearTimeout(timer);SceneMotion.cancel(el);el.hidden=true;
  }
  return {el,show,dismiss};
 }
 const mail=channel('mail-notice'),bag=channel('item-notice');
 const {show,dismiss}=bag;
 mail.el.onclick=()=>document.getElementById('clinic-mail').click();
 window.addEventListener('inventory:added',({detail:item})=>{
  // 工作人员档案静默收录，旧分析仪报告在返回诊疗室时单独提示。
  if(GameState.restoring||item.id==='zero-staff'||item.id==='third-old-report'||window.Chapter3?.previewEnding)return;
  const label={badge:'工作证',vitra_report:'病历',old_guide:'旧指南'}[item.id]||item.name;
  show(item.id==='pending_dose'?'成品已放入背包':label+'已放入背包');
 });
 return {show,dismiss,showMail:mail.show,dismissMail:()=>mail.dismiss()};
})();
window.FollowupChapter=(()=>{
 let started=false,printing=false,collecting=false,printRequested=false;
 const scene=document.querySelector('#scene');
 const output=document.createElement('div');output.id='printer-output';scene.append(output);
 const paper=document.createElement('button');paper.id='printed-report';paper.hidden=true;paper.disabled=true;paper.setAttribute('aria-label','收取打印机出纸口的 Vitra 纸质病历');paper.innerHTML='<span class="printed-sheet"><b>病历 · Vitra</b><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></span>';output.append(paper);
 const working=document.createElement('div');working.id='printer-working';working.hidden=true;working.setAttribute('role','status');working.textContent='正在打印……';scene.append(working);
 async function start(first=0){
  const medicine=GameState.selectedMedicine;if(started||!medicine||!FollowupScript.treatment[medicine.id])return;
  started=true;GameState.setStage('treatment');AnalyzerScene.close();InventoryUI.close();document.querySelector('main').inert=true;await GameClock.wait(SceneMotion.duration);
  // Resume at the last explicit emotion, never insert a neutral frame before the branch.
  first=Number.isInteger(first)?Math.max(0,Math.min(first,FollowupScript.treatment[medicine.id].length-1)):0;
  const preceding=FollowupScript.treatment[medicine.id].slice(0,first).reverse().find(line=>line.mood);
  await Encounter.pose(FollowupScript.treatment[medicine.id][first]?.mood||preceding?.mood||GameState.flags.vitraMood||Encounter.mood);
  for(const [i,line] of FollowupScript.treatment[medicine.id].entries()){if(i<first)continue;if(line.mood)await Encounter.pose(line.mood);await NarrativeDialogue.say({...line,id:'treatment-'+medicine.id+'-'+i})}
  await NarrativeDialogue.hide();await Encounter.leave();document.querySelector('main').inert=false;GameState.flags.treatmentComplete=true;GameState.flags.reportAvailable=true;GameState.setStage('report');ClinicAudio.mail();
  await StoryPrompt.show(['Vitra 的病历报告已生成，请点击电脑查看。']);
 }
 function requestPrint(){if(!printing&&!GameState.flags.reportPrinted&&GameState.flags.reportOpened&&['report','print'].includes(GameState.stage))printRequested=true}
 async function reportClosed(){
  if(printRequested){
   printRequested=false;GameState.flags.reportReviewed=true;GameState.setStage('print');
   await GameClock.wait(SceneMotion.duration+50);await print();return;
  }
  if(GameState.stage!=='report'||!GameState.flags.reportOpened||GameState.flags.reportReviewed)return;
  GameState.flags.reportReviewed=true;await GameClock.wait(SceneMotion.duration+50);
  GameState.setStage('print');await StoryPrompt.show(['可在病历签名旁点击“打印病历”，也可以点击诊疗室的打印机。']);
 }
 async function print(){
  if(printing||GameState.stage!=='print'||!GameState.flags.reportReviewed||GameState.flags.reportPrinted||GameClock.paused)return;
  DialogueJournal.action('打印了 Vitra 的病历。');printing=true;SceneTask.hide();GameState.setStage('printing');paper.hidden=false;paper.disabled=true;working.hidden=false;ClinicAudio.printer();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){await GameClock.animate(paper,[{transform:'translateY(-96%)'},{transform:'translateY(-60%)',offset:.32},{transform:'translateY(-34%)',offset:.6},{transform:'translateY(0)'}],{duration:1450,fill:'forwards',easing:'linear'}).finished}else await GameClock.wait(550);
  paper.style.transform='translateY(0)';paper.getAnimations().forEach(a=>a.cancel());working.hidden=true;printing=false;paper.disabled=false;GameState.flags.reportPrinted=true;GameState.setStage('collect_report');SceneTask.show('打印完成，点击打印机出纸口的病历。',['出纸口','病历']);
 }
 async function collect(){
  if(GameClock.paused||GameState.stage!=='collect_report'||!GameState.flags.reportPrinted||collecting)return;
  DialogueJournal.action('从出纸口取下了病历。');collecting=true;paper.hidden=true;SceneTask.hide();GameState.setStage('report_notice');
  await StoryPrompt.show([{text:'病历已保存至物品栏',onShown:()=>{GameState.flags.reportCollected=true;GameState.addItem(PatientReport.item())}},{text:'点击档案柜，将纸质病历归档。',onEnter:()=>GameState.setStage('archive')}]);
 }
 paper.onclick=collect;
 window.addEventListener('medicine-selected',start);window.addEventListener('patient-report-closed',reportClosed);
 return {start,print,collect,requestPrint,get printing(){return printing}};
})();
window.OldGuide={
 get purpose(){return `<header><span>能力调适诊所</span><span>Ⅰ</span></header><h1>治疗指南</h1><h2>治疗目的</h2><blockquote>帮助患者安全控制能力。</blockquote><p>改善身体状况，减少能力失控。</p>`},
 get recipe(){return `<header><span>配方附页</span><span>Ⅱ</span></header><h1><img class="folio-reagent" src="assets/cabinet-bottles/adapt.png" alt="适应药剂图标">适应</h1><dl><div><dt>原料</dt><dd><span class="rx-code">${RegisterScene.symbolMarkup(MedicineRegisterData.rows[7])}8 号</span> · 辅助原料</dd></div><div><dt>规定剂量</dt><dd><strong>2 mL</strong></dd></div><div><dt>配制方法</dt><dd>加热→装瓶→封装</dd></div></dl>`},
 get paperReady(){return PixelArt.prepare('art-revision/guide-page.png')},
 async open(collect=true){
  await OldGuide.paperReady;
  const book=document.createElement('div');book.className='archive-book';
  book.classList.add('single-sheets');
  book.classList.toggle('collecting-guide',collect);
  book.innerHTML=`<div class="folio-stack">
   <section class="folio-spread" data-spread="0" aria-label="治疗指南第一页">
    <article class="archive-leaf">${this.purpose}<button type="button" class="folio-turn forward" data-turn="1" aria-label="翻到第二页，查看配方">下一页 ▶</button></article>
   </section>
   <section class="folio-spread" data-spread="1" aria-label="治疗指南第二页：适应配方" hidden>
    <article class="archive-leaf">${this.recipe}<button type="button" class="folio-turn backward" data-turn="0" aria-label="翻回第一页，查看治疗目的">◀ 上一页</button></article>
   </section>
  </div><div class="folio-action"><button type="button" data-transcribe hidden>收录至药方</button></div>`;
  const spreads=[...book.querySelectorAll('[data-spread]')],turns=[...book.querySelectorAll('[data-turn]')],add=book.querySelector('[data-transcribe]'),stack=book.querySelector('.folio-stack');
  let page=0,thinking=false,turning=false,disposed=false;
  function paint(){
   spreads.forEach((spread,i)=>spread.hidden=i!==page);
   turns.forEach(turn=>turn.disabled=thinking||turning);
   add.hidden=page!==1||thinking||turning||!collect||!!GameState.flags.oldGuideCollected;
   book.dataset.page=String(page);
  }
  async function turn(index){
   if(page===index||thinking||turning||GameClock.paused)return;
   turning=true;paint();
   DialogueJournal.action(index?'翻到了旧指南的配方附页。':'翻回了治疗指南。');
   // Turn the leaf inside a fixed-size booklet; the outer paper never moves.
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    await GameClock.animate(spreads[page],[{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'}).finished;
   }
   if(disposed)return;
   page=index;turning=false;
   thinking=index===1&&collect&&!GameState.flags.oldGuideCollected&&(!DialogueJournal.has('recipe-note')||NarrativeDialogue.resuming('recipe-note'));
   paint();
   if(thinking){
    await NarrativeDialogue.say({id:'recipe-note',speaker:'player',text:'原来柜里那瓶适应原料要用 2 mL。登记表早就写了它的作用，却一直没有给我配制方法。'},{host:book.closest('dialog')});
    await NarrativeDialogue.hide();if(disposed)return;thinking=false;paint();add.focus({preventScroll:true});
   }else book.querySelector('[data-spread="'+page+'"] [data-turn]').focus({preventScroll:true});
  }
  turns.forEach(button=>button.onclick=()=>turn(Number(button.dataset.turn)));
  function arrows(e){
   if(GameClock.paused||thinking||!book.closest('dialog')?.open)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:0)}
  }
  add.onclick=async()=>{
   if(GameClock.paused||thinking||turning||page!==1||!collect||GameState.flags.oldGuideCollected)return;
   add.disabled=true;GameState.flags.oldGuideCollected=true;
   DialogueJournal.action('将「适应」收进了背包中的药方。','unlock-adaptation');
   Chapter1.collectOld();InventoryUI.closeReader();
   window.dispatchEvent(new Event('statechange'));
   await StoryPrompt.show(['适应已收录至药方。']);
   SceneTask.show('请先关好柜门，再返回诊疗室。',['档案柜']);
  };
  paint();InventoryUI.read('旧指南',book,{type:'old-guide',cleanup:()=>{disposed=true;document.removeEventListener('keydown',arrows,true)}});
  document.addEventListener('keydown',arrows,true);turns[0].focus({preventScroll:true});
 }
};
