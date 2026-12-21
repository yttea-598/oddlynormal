// 场景8：只校验玩家提交的滚轮值；查资料不会修改数字。
window.CabinetPuzzle=(()=>{
 const layer=document.querySelector('#cabinet-scene'),plane=layer.querySelector('.cabinet-plane');let busy=false,selected=false,hintTimer=null;
 const lockThought={speaker:'player',id:'lock-symbols',text:'（这几个符号……我好像在哪里见过。）'};
 const submit=document.createElement('button');submit.id='cabinet-unlock';submit.textContent='开锁';submit.hidden=true;layer.append(submit);
 const finish=document.createElement('button');finish.id='cabinet-finish-day';finish.textContent='';finish.hidden=true;finish.onclick=()=>CabinetScene.closeDoors();layer.append(finish);
 const folder='<span class="archive-folder-art" aria-hidden="true"></span><span class="archive-folder-label">病历</span>';
 const target=document.createElement('div');target.id='cabinet-file-target';target.hidden=true;target.setAttribute('role','img');target.setAttribute('aria-label','病历归档位置');target.innerHTML=folder;plane.append(target);
 const dropzone=document.createElement('div');dropzone.id='cabinet-file-dropzone';dropzone.hidden=true;dropzone.setAttribute('aria-hidden','true');plane.append(dropzone);
 const filed=document.createElement('div');filed.id='cabinet-filed-report';filed.hidden=true;filed.setAttribute('aria-label','已归档的 Vitra 病历');filed.innerHTML=folder;plane.append(filed);
 filed.onclick=()=>{if(!busy&&!GameClock.paused&&!NarrativeDialogue.active&&!StoryPrompt.active&&GameState.flags.reportFiled&&GameState.sample)InventoryUI.readReport()};
 filed.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();filed.click()}};
 const guide=document.createElement('button');guide.id='cabinet-old-guide';guide.hidden=true;guide.setAttribute('aria-label','查看治疗指南');plane.append(guide);
 function canFile(){return CabinetScene.active&&CabinetScene.view==='interior'&&GameState.flags.cabinetUnlocked&&!GameState.flags.reportFiled&&GameState.inventory.some(i=>i.id===PatientReport.id)&&!busy}
 function sync(){
  const inside=CabinetScene.active&&CabinetScene.view==='interior';submit.hidden=!(CabinetScene.active&&CabinetScene.view==='lock'&&GameState.flags.reportCollected&&!GameState.flags.cabinetUnlocked);submit.disabled=busy||CabinetScene.spinning||GameClock.paused;
  finish.hidden=true;finish.disabled=busy||CabinetScene.closing;
  const filing=GameState.stage==='filing';
  target.hidden=!inside||filing||!!GameState.flags.reportFiled;target.classList.toggle('receiving',selected&&canFile());filed.hidden=!inside||(!filing&&!GameState.flags.reportFiled);guide.hidden=!inside||!GameState.flags.reportFiled;
  guide.classList.toggle('reviewed',!!GameState.flags.oldGuideCollected);guide.disabled=busy;
  const readable=!!GameState.sample&&GameState.flags.reportFiled&&!filing;
  filed.tabIndex=readable?0:-1;filed.setAttribute('role',readable?'button':'img');
  dropzone.hidden=!canFile();dropzone.classList.toggle('dragging',selected&&canFile());
  const locked=busy||CabinetScene.closing||CabinetScene.needsGuide;
  layer.querySelector('.scene-back').disabled=locked;
  layer.querySelectorAll('.cabinet-door-hit').forEach(door=>door.disabled=locked);
 }
 function selectReport(value){selected=!!value;sync();if(selected&&canFile())archiveHint()}
 async function enter(){
  if(window.Chapter2?.active||window.Chapter3?.active){sync();return}
  if(!GameState.flags.reportCollected)return;
  SceneTask.hide();sync();
  if(GameState.flags.reportFiled){GameState.setStage('old_guide');if(GameState.flags.oldGuideCollected)SceneTask.show('请先关好柜门，再返回诊疗室。',['档案柜']);else SceneTask.show('点击柜内的指南。',['指南']);return}
  if(GameState.flags.cabinetUnlocked){GameState.setStage('archive');archiveHint();return}
  GameState.setStage('puzzle1');if(!GameState.flags.cabinetSeen){GameState.flags.cabinetSeen=true;await NarrativeDialogue.say({id:'cabinet-locked',speaker:'player',text:'柜子怎么还锁着？'});await NarrativeDialogue.hide()}
  lockHint();
 }
 async function discoverGuide(){await NarrativeDialogue.say({id:'old-guide-discovery',speaker:'player',text:'咦？这里还有一本指南？'});await NarrativeDialogue.hide();}
 function archiveHint(){SceneTask.show('将背包中的 Vitra 病历拖入柜内归档。',['归档'],{placement:'top'})}
 function dismissReminder(){
  if(NarrativeDialogue.held&&document.querySelector('#dialogue[data-entry="lock-symbols"]'))NarrativeDialogue.hide();
 }
 function cancelHint(){GameClock.clearTimeout(hintTimer);hintTimer=null;dismissReminder()}
 function atLock(){
  return CabinetScene.active&&CabinetScene.view==='lock'&&GameState.flags.reportCollected&&!GameState.flags.cabinetUnlocked;
 }
 function waitAtLock(){
  GameClock.clearTimeout(hintTimer);
  const interval=250,showAfter=8000,visibleFor=3500;
  let idle=0;
  const tick=()=>{
   if(!atLock()){cancelHint();return}
   if(busy||CabinetScene.spinning||document.hidden||InventoryUI.active||InventoryUI.readerActive||DialogueJournal.active||
      NarrativeDialogue.active||StoryPrompt.active||document.querySelector('dialog[open],#menu-actions:not([hidden])')){
    idle=0;dismissReminder();
   }else{
    idle+=interval;
    if(idle===visibleFor)dismissReminder();
    if(idle>=showAfter){
     // 复现心声时保留滚轮和背包的输入，也不重复记入历史。
     NarrativeDialogue.hold(lockThought,{typeOnce:true});idle=0;
    }
   }
   hintTimer=GameClock.setTimeout(tick,interval);
  };
  hintTimer=GameClock.setTimeout(tick,interval);
 }
 async function lockHint(){
  cancelHint();sync();if(!CabinetScene.active||!GameState.flags.reportCollected||GameState.flags.cabinetUnlocked)return;
  if(['front','left','right'].includes(CabinetScene.view)){
   let elapsed=0;
   const check=()=>{
    if(!CabinetScene.active||GameState.flags.cabinetUnlocked)return;
    if(!document.hidden&&!InventoryUI.active&&!InventoryUI.readerActive&&!DialogueJournal.active&&!NarrativeDialogue.active&&!StoryPrompt.active)elapsed+=250;
    if(elapsed>=6000){SceneTask.show('请开锁。');return}
    hintTimer=GameClock.setTimeout(check,250);
   };
   check();return;
  }
  if(CabinetScene.view!=='lock')return;
  SceneTask.hide();
  if((!GameState.flags.lockThought&&!GameState.restoring||NarrativeDialogue.resuming('lock-symbols'))&&!NarrativeDialogue.active){
   GameState.flags.lockThought=true;
   await NarrativeDialogue.say(lockThought);
   await NarrativeDialogue.hide();
  }
  if(atLock())waitAtLock();
 }
 function combination(){
  return ['☾','○','❄'].map(symbol=>MedicineRegisterData.rows.find(row=>row.symbol===symbol).number);
 }
 async function unlock(){
  if(busy||GameClock.paused||StoryPrompt.active||InventoryUI.readerActive||CabinetScene.spinning||CabinetScene.view!=='lock'||!GameState.flags.reportCollected||GameState.flags.cabinetUnlocked)return;
  cancelHint();busy=true;sync();
  const expected=combination();
  if(CabinetScene.digits.some((digit,i)=>digit!==expected[i])){DialogueJournal.action('尝试以 '+CabinetScene.digits.join('')+' 开锁，密码不符。');await StoryPrompt.show(['密码错误，请重新核对线索'],{above:'#lock-wheels'});busy=false;sync();if(atLock())waitAtLock();return}
  DialogueJournal.action('打开了档案柜的密码锁。','unlocked-cabinet');SceneTask.hide();GameState.flags.cabinetUnlocked=true;Chapter1.save('archive');ClinicAudio.unlock();await StoryPrompt.show(['档案柜已解锁。'],{above:'#lock-wheels'});await CabinetScene.showInterior();await GameClock.wait(SceneMotion.duration);GameState.setStage('archive');await StoryPrompt.show(['将背包中的 Vitra 病历拖入柜内归档。'],{placement:'top'});busy=false;sync();archiveHint();
 }
 async function archive(id,from){
  if(!from||id!==PatientReport.id||!canFile()||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active)return false;
  const source=document.querySelector('#inventory [data-item-id="vitra_report"] img')?.getBoundingClientRect();
  from||=source?{x:source.left+source.width/2,y:source.top+source.height/2}:null;
  busy=true;selected=false;SceneTask.hide();InventoryUI.close();GameState.setStage('filing');sync();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   filed.style.opacity='.48';
   if(from){
    const dest=filed.getBoundingClientRect(),paper=new Image();paper.src='assets/report-icon.svg';paper.className='archive-transfer';paper.alt='';paper.setAttribute('aria-hidden','true');paper.style.left=from.x+'px';paper.style.top=from.y+'px';document.body.append(paper);
    const dx=dest.left+dest.width/2-from.x,dy=dest.top+dest.height*.4-from.y;
    try{await GameClock.animate(paper,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.65)`,opacity:.15}],{duration:320,easing:'cubic-bezier(.2,.75,.2,1)',fill:'forwards'}).finished}finally{paper.remove()}
   }
   await GameClock.animate(filed,[{transform:'translateX(8px)',opacity:.48},{transform:'translateX(0)',opacity:1}],{duration:180,easing:'ease-out'}).finished;filed.style.removeProperty('opacity');
  }
  GameState.flags.reportFiled=true;GameState.removeItem(PatientReport.id);DialogueJournal.action('归档了 Vitra 的纸质病历。','filed-vitra');sync();
  await GameClock.wait(3000);
  await discoverGuide();
  busy=false;GameState.setStage('old_guide');sync();SceneTask.show('点击柜内的指南。',['指南']);return true;
 }
 const allowedDrag=e=>canFile()&&(InventoryUI.dragged===PatientReport.id||[...(e.dataTransfer?.types||[])].includes('application/x-clinic-item'));
 function overShelves(e){const r=dropzone.getBoundingClientRect();return target.contains(e.target)||dropzone.contains(e.target)||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)}
 function acceptDrag(e){if(!allowedDrag(e)||GameClock.paused||!overShelves(e))return;e.preventDefault();e.dataTransfer.dropEffect='move';selected=true;sync()}
 plane.addEventListener('dragenter',acceptDrag);plane.addEventListener('dragover',acceptDrag);
 plane.addEventListener('dragleave',e=>{if(!plane.contains(e.relatedTarget)){selected=false;sync()}});
 plane.addEventListener('drop',e=>{if(!allowedDrag(e)||!overShelves(e))return;e.preventDefault();e.stopPropagation();const id=e.dataTransfer.getData('application/x-clinic-item')||e.dataTransfer.getData('text/plain');archive(id,e.clientX||e.clientY?{x:e.clientX,y:e.clientY}:null)});
 guide.onclick=()=>{if(busy||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||!GameState.flags.reportFiled)return;OldGuide.open(!GameState.flags.oldGuideCollected)};
 submit.onclick=()=>unlock();
 window.addEventListener('inventory:read',e=>{
  if(e.detail.type!=='old-guide'||!CabinetScene.needsGuide)return;
  GameState.flags.oldGuideViewed=true;sync();
 });
 window.addEventListener('cabinet-opened',enter);window.addEventListener('cabinet:viewchange',lockHint);window.addEventListener('cabinet:codechange',lockHint);window.addEventListener('cabinet:ready',sync);window.addEventListener('statechange',sync);
 window.addEventListener('cabinet-closed',async()=>{cancelHint();sync();if(GameState.flags.oldGuideCollected&&GameState.flags.reportFiled&&!window.Chapter2?.active&&!window.Chapter3?.active){GameState.flags.scenes678Complete=true;GameState.setStage('scene8_complete');window.dispatchEvent(new Event('scenes678-complete'))}});
 return {combination,unlock,archive,discoverGuide,selectReport,get canFile(){return canFile()},get busy(){return busy}};
})();
