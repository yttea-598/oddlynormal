// 全场景常驻的背包入口。阅读是独立覆盖层，关闭后保留原场景及密码。
window.InventoryUI=(()=>{
 const bag=document.querySelector('#inventory-bag'),hud=document.createElement('div');hud.id='inventory-hud';hud.popover='manual';hud.dataset.noSnapshot='';hud.append(bag);document.body.append(hud);
 const panel=document.createElement('div');panel.id='inventory-panel';panel.setAttribute('popover','manual');panel.innerHTML='<header><h2>随身物品</h2><button class="inventory-close" aria-label="收起">×</button></header><div id="inventory"></div>';document.body.append(panel);
 const reader=document.createElement('dialog');reader.id='inventory-reader';reader.innerHTML='<div class="item-reader-content"></div><button class="item-reader-close" aria-label="关闭资料，返回原场景">×</button>';document.body.append(reader);
 const content=reader.querySelector('.item-reader-content');let opened=false,dispose=null,onReadClose=null,returnToBag=false,previousFocus=null,dragged=null;
 function parent(){return document.querySelector('#pause-screen[open]')||reader.open&&reader||document.querySelector('#modal[open]')||document.querySelector('#name-dialog[open]')||document.querySelector('#story-prompt[open]')||document.body}
 function available(){return !document.querySelector('#save-dialog[open]')&&!reader.querySelector('#dialogue:not([hidden])')&&(GameState.mode!=='story'||!!GameState.flags.introComplete)}
 function sync(){const host=parent();hud.hidden=!available();if(hud.hidden&&opened)close();if(hud.parentElement!==host){if(hud.matches(':popover-open'))hud.hidePopover();host.append(hud)}if(hud.hidden){if(hud.matches(':popover-open'))hud.hidePopover()}else if(!hud.matches(':popover-open'))hud.showPopover();if(panel.parentElement!==host){if(panel.matches(':popover-open'))panel.hidePopover();host.append(panel);if(opened&&!GameClock.paused)panel.showPopover()}bag.disabled=GameClock.paused;bag.setAttribute('aria-expanded',String(opened))}
 function open(){if(GameClock.paused||!available())return;opened=true;sync();render();if(!panel.matches(':popover-open'))panel.showPopover();bag.setAttribute('aria-expanded','true')}
 function close(){opened=false;if(panel.matches(':popover-open'))panel.hidePopover();bag.setAttribute('aria-expanded','false');window.CabinetPuzzle?.selectReport(false)}
 function toggle(){if(GameClock.paused||!available())return;DialogueJournal.action(opened?'收起了背包。':'打开了背包。');if(opened)close();else open()}
 async function fade(opacity,duration=650){
  const from=Number(getComputedStyle(hud).opacity);let animation;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){animation=GameClock.animate(hud,[{opacity:from},{opacity}],{duration,easing:'ease-in-out',fill:'forwards'});await animation.finished}
  hud.style.opacity=String(opacity);animation?.cancel();
 }
 function render(){
  const list=panel.querySelector('#inventory');list.replaceChildren();
  const items=GameState.inventory.slice();
  if(AnalyzerScene.hasSamples()){
   const latest=VisitRecords.samples().at(-1);
   items.push({id:'sample-collection',name:'留样',renderIcon:()=>BrewFinish.doseIcon(latest)});
  }
  if(!items.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='物品栏为空';list.append(empty)}
  for(const item of items){
   const card=document.createElement('div');card.className='inventory-card';card.dataset.itemId=item.id;
   const b=document.createElement('button');b.className='inventory-item';b.dataset.itemId=item.id;const img=item.renderIcon?.()||new Image();
   if(img instanceof HTMLImageElement){img.loading='lazy';img.src=item.icon||'assets/guide-icon.svg';img.alt='';img.draggable=false}
   const label=document.createElement('span');label.textContent=item.name;b.append(img,label);b.onclick=()=>inspect(item);card.append(b);
   if(item.id==='vitra_report'){
    card.draggable=true;card.addEventListener('dragstart',e=>{if(GameClock.paused){e.preventDefault();return}dragged=item.id;e.dataTransfer.setData('application/x-clinic-item',item.id);e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setDragImage(img,img.width/2,img.height/2);card.classList.add('dragging');window.CabinetPuzzle?.selectReport(true)});
    card.addEventListener('dragend',()=>{dragged=null;card.classList.remove('dragging');window.CabinetPuzzle?.selectReport(false)});
   }
   list.append(card);
  }
 }
 function dismissReader(){
  // A popover can otherwise stay below this same dialog when a folio opens
  // the recipe book immediately. Reopen its return button in the new layer.
  reader.querySelector('.item-reader-close:popover-open')?.hidePopover();
  const closeButton=reader.querySelector('.item-reader-close');if(closeButton.parentElement!==reader)reader.append(closeButton);
  SceneMotion.cancel(reader);reader.close();
 }
 function read(title,node,{type='paper',afterClose=null,cleanup=null}={}){
  if(GameClock.paused)return;const priorClose=onReadClose;onReadClose=null;if(reader.open){dismissReader();priorClose?.()}previousFocus=document.activeElement;returnToBag=opened;close();dispose?.();dispose=cleanup;onReadClose=afterClose;reader.dataset.type=type;reader.setAttribute('aria-label',title);DialogueJournal.action('查看了「'+(type==='staff-badge'?'药剂师工作证':title)+'」。');content.replaceChildren(node);if(type==='recipe')node.append(reader.querySelector('.item-reader-close'));reader.showModal();window.dispatchEvent(new CustomEvent('inventory:read',{detail:{title,type}}));sync();GameMenu.sync();
  if(type==='staff-badge'){
   const card=new Image();card.src='art-revision/staff-credential.png';
   SceneMotion.reveal(reader,card,node.querySelector('.badge-photo'));
  }else if(type==='register')SceneMotion.reveal(reader,node.querySelector('.register-backdrop'));
  else SceneMotion.enter(reader);
  reader.querySelector('.item-reader-close').focus({preventScroll:true});
 }
 function closeReader(){if(!reader.open||GameClock.paused||reader.querySelector('#dialogue:not([hidden])'))return;DialogueJournal.action('收起了「'+(reader.dataset.type==='staff-badge'?'药剂师工作证':reader.getAttribute('aria-label'))+'」。');const callback=onReadClose;onReadClose=null;dismissReader();dispose?.();dispose=null;content.replaceChildren();sync();GameMenu.sync();callback?.();if(returnToBag)open();else if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 function readReport(){read('Vitra 的诊疗记录',PatientReport.create())}
 function inspect(item){
  if(GameClock.paused)return;
  if(window.Chapter3?.active&&Chapter3.step==='compare'&&['current_guide','old_guide'].includes(item.id)){Chapter3.compareGuides();return}
  if(item.id==='sample-collection'){AnalyzerScene.open(true);return}
  if(item.id==='medicine_register'){const view=RegisterScene.createReadView();read(item.name,view.element,{type:'register',cleanup:view.dispose});view.align();return}
  if(item.id==='current_guide'){
   const paper=document.createElement('article');
   paper.className='item-paper work-guide-paper';
   paper.innerHTML='<h1>现行调适指南</h1><div class="guide-scroll" tabindex="0" role="region" aria-label="工作说明">'+WorkGuide.html+'</div>';
   read(item.name,paper);
   paper.querySelector('.guide-scroll').focus({preventScroll:true});
   return;
  }
  if(item.id==='vitra_report'){if(CabinetPuzzle.canFile){SceneTask.show('将背包中的 Vitra 病历拖入柜内归档。',[],{placement:'top'});return}readReport();return}
  if(item.id==='old_guide'){OldGuide.open(false);return}
  close();item.inspect?.();
 }
 bag.onclick=toggle;panel.querySelector('.inventory-close').onclick=toggle;reader.querySelector('.item-reader-close').onclick=closeReader;
 reader.addEventListener('cancel',e=>{e.preventDefault();closeReader()});reader.addEventListener('keydown',e=>e.stopPropagation());
 document.addEventListener('keydown',e=>{if(reader.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeReader()}else if(opened&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});window.addEventListener('game:pause',sync);window.addEventListener('statechange',()=>{sync();if(opened)render()});
 UI.openInventory=open;UI.renderInventory=render;sync();render();
 return {open,close,toggle,read,inspect,readReport,closeReader,render,sync,fade,get active(){return opened},get readerActive(){return reader.open},get dragged(){return dragged}};
})();
