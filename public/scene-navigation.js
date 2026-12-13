// Keep each scene's original back action and keyboard handling. The active button
// uses the viewport's top layer, including inside transformed scenes and dialogs.
(()=>{
 const $=s=>document.querySelector(s);
 const dialogButtons={
  'history-player':'header button','dialogue-journal':'header button','pause-screen':'#resume-game',
  'inventory-reader':'.item-reader-close','modal':'#close-modal'
 };
 const sources='#menu-restart,#register-back,#cabinet-scene .scene-back,#dispensary [data-act=close],[data-act=cancel-skip],.inventory-close,.item-reader-close,#close-modal,#dialogue-journal header button,#history-player header button,#resume-game,[data-scene-back]';
 let previous=null,pending=false;
 function target(){
  const top=['save-dialog','history-player','dialogue-journal','pause-screen','inventory-reader','modal','name-dialog','story-prompt'].map(id=>$('#'+id)).find(el=>el?.open);
  const menu=$('#menu-actions:not([hidden])');
  if(menu&&(!top||top.contains(menu)))return $('#menu-restart');
  const bag=$('#inventory-panel:popover-open');
  if(bag&&(!top||top.contains(bag)))return bag.querySelector('.inventory-close');
  if(top){
   if(top.id==='inventory-reader'&&(top.dataset.type==='recipe'||top.querySelector('#dialogue:not([hidden])')))return null;
   return dialogButtons[top.id]?top.querySelector(dialogButtons[top.id]):null;
  }
  const title=$('#title-screen:not([hidden])');
  if(title)return title.querySelector('[data-scene-back]');
  if($('#dispensary:not([hidden])'))return $('#dispensary [data-act=cancel-skip]')||$('#dispensary [data-act=close]:not([hidden])');
  const computer=$('#computer-scene:not([hidden])');
  if(computer)return $('#computer-back');
  if($('#register-scene:not([hidden])'))return $('#register-back');
  if($('#cabinet-scene:not([hidden])'))return $('#cabinet-scene .scene-back');
  return $('#chapter-two:not([hidden]) [data-scene-back]');
 }
 function sync(){
  pending=false;
  for(const b of document.querySelectorAll(sources)){
   if(b.matches('.item-reader-close')&&b.closest('#inventory-reader')?.dataset.type==='recipe'){
    if(b.matches(':popover-open'))b.hidePopover();b.removeAttribute('popover');b.classList.remove('corner-back');continue;
   }
   if(b.classList.contains('corner-back'))continue;
   b.classList.add('corner-back');b.popover='manual';b.dataset.noSnapshot='';
   if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.textContent.trim());
  }
  const b=target();
  if(b){const label=b.dataset.sceneBackLabel||({'menu-restart':'返回主菜单','resume-game':'继续游戏'})[b.id]||'返回';b.dataset.cornerLabel='‹　'+label}
  if(previous!==b&&previous?.matches(':popover-open'))previous.hidePopover();
  previous=b;
  if(b&&!b.hidden&&!b.matches(':popover-open'))b.showPopover();
  window.ClinicMap?.sync();
 }
 function request(){if(!pending){pending=true;queueMicrotask(sync)}}
 new MutationObserver(changes=>{
  if(changes.some(change=>change.type==='attributes'||[...change.addedNodes,...change.removedNodes].some(n=>n.nodeType===1)))request();
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','inert','data-view','data-scene-back','aria-expanded']});
 document.addEventListener('toggle',e=>{if(e.target.id==='inventory-panel')request()},true);
 // Blank-space return is bounded to the active surface, never to gameplay clicks.
 let press=null;
 document.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY}},true);
 document.addEventListener('click',e=>{
  if(e.button!==0||GameClock.paused||window.CraftTutorial?.active||StoryPrompt.active||NarrativeDialogue.active)return;
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)return;
  if(e.target.closest('button,a,input,select,textarea,[role=button],.inventory-card'))return;
  const reader=$('#inventory-reader[open]');
  if(reader){if(e.target===reader||e.target===reader.querySelector('.item-reader-content'))InventoryUI.closeReader();return}
  const bag=$('#inventory-panel:popover-open');
  if(bag){if(!bag.contains(e.target))InventoryUI.close();return}
  const back=target();if(!back||back.disabled||back.hidden)return;
  let blank=false;
  if($('#register-scene:not([hidden])'))blank=!!e.target.closest('#register-scene')&&!e.target.closest('.register-paper');
  else if($('#dispensary:not([hidden])'))blank=e.target.matches('#dispensary,.bench-layout');
  else if($('#cabinet-scene:not([hidden])')){const r=$('.cabinet-frame').getBoundingClientRect(),x=(e.clientX-r.left)/r.width;blank=e.target.matches('#cabinet-scene,.cabinet-frame,#cabinet-view')&&(x<.18||x>.84)}
  else if($('#chapter-two:not([hidden])'))blank=e.target.matches('#chapter-two,.ch2-overlay,.ch2-paper-overlay');
  else blank=e.target.matches('#modal[open],#dialogue-journal[open],#history-player[open],#title-screen.title-subpage');
  if(blank){e.stopPropagation();back.click()}
 });
 sync();
})();
