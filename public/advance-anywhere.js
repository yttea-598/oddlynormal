// 共用一次真实点击。仅在当前阅读层有明确的继续动作时，才把空白处的点击交给它。
// 在捕获阶段分流，避免第二章场景拦截对白，或同一次点击又命中下一幕。
(() => {
 const $=selector=>document.querySelector(selector);
 const controls='button,a,input,select,textarea,label,summary,[role="button"]:not([aria-disabled="true"]),[contenteditable="true"],#game-menu,#inventory-hud,#inventory-panel,.inventory-card';
 function actionFor(target){
  const dialog=target.closest('dialog[open]');
  // 回顾正文只读，仅点击弹窗外的空白可代为关闭。
  if(dialog?.id==='dialogue-journal')return target===dialog?dialog.querySelector('header button'):null;
  if(GameClock.paused||DialogueJournal.active||CraftTutorial.active||JournalReplay.active)return null;
  if(dialog){
   if(dialog.id==='story-prompt')return dialog.querySelector('.smoke-card');
   if(dialog.classList.contains('wound-closeup'))return dialog.querySelector('button');
   if(dialog.id!=='inventory-reader'||dialog.hasAttribute('data-loading-art'))return null;
   if(dialog.dataset.type==='history')return dialog.querySelector('.history-advance');
   if(dialog.contains($('#dialogue'))&&NarrativeDialogue.active)return $('#conversation-next');
   if(dialog.dataset.type==='staff-badge')return dialog.querySelector('.item-reader-close');
   return null;
  }
  if($('dialog[open],#scene-curtain:not([hidden]),.story-transition'))return null;
  if(NarrativeDialogue.active)return $('#conversation-next');
  if(Encounter.inspecting)return $('#inspect-goggles');
  if(ComputerScene.active){
   // Only the open letter advances. Its surroundings belong to the back action.
   if(!target.closest('#computer-scene .mail-copy'))return null;
   const next=$('#computer-scene:not([inert],[data-loading-art]) .mail-accept');
   return next?.textContent===ClinicText('继续')?next:null;
  }
  return $('#title-screen.film-screen:not([hidden]) .history-advance,#chapter-three[data-step="c4-revoked"]:not([hidden]) .c4-page-actions button');
 }
 // 菜单在按下时已自行收起，松手时不能再推进。移动后回到起点也按拖动处理。
 // iOS WebKit 只在可点击元素及其后代合成 click。让场景空白也触发同一个 click，
 // 避免同时监听 touchend 导致一次触摸翻两页。
 document.body.addEventListener('click',()=>{},{passive:true});
 let press=null;
 window.addEventListener('pointerdown',event=>{
  const {button,clientX:x,clientY:y,pointerId,target}=event;
  press=button===0?{x,y,pointerId,action:actionFor(target),menu:!!$('#menu-actions:not([hidden])'),moved:false}:null;
 },true);
 function track(event){
  if(press&&press.pointerId===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>8)press.moved=true;
 }
 window.addEventListener('pointermove',track,true);
 window.addEventListener('pointerup',track,true);
 for(const type of ['pointercancel','dragstart','scroll']){
  window.addEventListener(type,()=>{if(press)press.moved=true},true);
 }
 window.addEventListener('click',event=>{
  if(event.button!==0||event.detail===0||event.defaultPrevented)return;
  const down=press;press=null;
  const target=event.target,action=actionFor(target);
  if(!action)return;
  const native=action.contains(target);
  // 已锁定的场景物品只是本句的背景。仍可操作的输入、翻页、跳转和 HUD 优先。
  const blocked=NarrativeDialogue.active&&target.closest('#chapter-two .gallery-frame,#cabinet-lock-hotspot,.wheel-hit,.cabinet-door-hit');
  if(!native&&!blocked&&target.closest(controls))return;
  const cancel=()=>{event.preventDefault();event.stopImmediatePropagation()};
  if(!down||down.action!==action||down.moved||down.menu){cancel();return}
  if(InventoryUI.active&&!DialogueJournal.active){
   cancel();InventoryUI.close();return;
  }
  if(native)return;
  cancel();
  if(!action.disabled)action.click();
 },true);
})();

// Space is owned by the reading layer only. Never forward auto-repeat to a newly focused choice.
window.DialogueSkip=(()=>{
 let owner=null,timer=null,active=false;
 function reading(){
  if(document.hidden||GameClock.paused||DialogueJournal.active||CraftTutorial.active||
     document.querySelector('#menu-actions:not([hidden]),.story-transition,#scene-curtain:not([hidden])'))return null;
  const modal=document.querySelector('dialog[open]:modal');
  if(modal&&modal.id!=='inventory-reader')return null;
  if(NarrativeDialogue.active){
   const next=document.getElementById('conversation-next');
   return !modal||modal.contains(next)?next:null;
  }
  return modal?modal.querySelector('.history-advance'):document.querySelector('#title-screen.film-screen:not([hidden]) .history-advance');
 }
 function stop(){clearTimeout(timer);active=false;owner=null}
 function step(){
  if(!owner||owner!==reading()){stop();return}
  active=true;
  if(owner.id==='conversation-next')NarrativeDialogue.next();
  else if(!owner.hasAttribute('aria-disabled'))owner.click();
  timer=setTimeout(step,180);
 }
 window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,select,textarea,[contenteditable=true]'))return;
  if(!e.repeat&&!owner){
   owner=reading();
   if(!owner)return;
   timer=setTimeout(step,380);
  }
  if(owner){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('keyup',e=>{
  if(e.code!=='Space'||!owner)return;
  e.preventDefault();e.stopImmediatePropagation();
  const short=!active&&owner===reading()?owner:null;
  stop();short?.click();
 },true);
 for(const type of ['blur','game:pause','pointerdown','pagehide'])window.addEventListener(type,stop,true);
 document.addEventListener('visibilitychange',stop);
 return {get active(){return active}};
})();
