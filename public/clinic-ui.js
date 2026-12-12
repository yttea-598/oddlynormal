// Presentation only: cue visibility follows existing preparation state.
// It never owns input, awards inventory, or advances a story step.
(()=>{
 const cue=document.createElement('aside');cue.id='recipe-cue';cue.popover='manual';cue.setAttribute('aria-hidden','true');cue.dataset.noSnapshot='';
 cue.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#38282c" d="M10 2h4v4h4v4h4v4h-4v4h-4v4h-4v-6H0V8h10z"/><path fill="#b28a55" d="M12 4h2v4h4v4h2v2h-4v4h-4v-4H2v-4h10z"/><path fill="#f5dfac" d="M12 6h2v4h4v2h-6V10H2v2h10z"/></svg>';
 document.body.append(cue);let pending=false,observedTarget=null;
 const layoutObserver=new ResizeObserver(()=>request());
 function update(){
  pending=false;
  const shelf=document.querySelector('#dispensary'),target=shelf?.querySelector('[data-act=recipe]');
  if(target!==observedTarget){layoutObserver.disconnect();observedTarget=target;if(target){layoutObserver.observe(target);layoutObserver.observe(shelf.querySelector('.bench-panel'))}}
  const show=target&&!shelf.hidden&&shelf.dataset.phase==='stock'&&shelf.dataset.recipeCue==='true'&&!window.InventoryUI?.readerActive&&!window.CraftTutorial?.active&&!window.GameClock?.paused&&!document.querySelector('#pixel-settings[open]');
  if(!show){if(cue.matches(':popover-open'))cue.hidePopover();return}
  const r=target.getBoundingClientRect();
  if(!r.width||!r.height)return;
  // Re-add above a newly opened prompt, without moving/focusing any control.
  if(!cue.matches(':popover-open'))cue.showPopover();
  cue.dataset.direction='right';
  const w=cue.offsetWidth,h=cue.offsetHeight;
  if(r.left>w+20){cue.style.left=Math.round(r.left-w-12)+'px';cue.style.top=Math.round(Math.max(8,r.top+(r.height-h)/2))+'px'}
  else {cue.dataset.direction='down';cue.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2)))+'px';cue.style.top=Math.round(Math.max(8,r.top-h-10))+'px'}
 }
 function request(){
  const shelf=document.querySelector('#dispensary');
  if(cue.matches(':popover-open')&&(!shelf||shelf.hidden||shelf.dataset.recipeCue!=='true'||window.InventoryUI?.readerActive||window.CraftTutorial?.active||window.GameClock?.paused))cue.hidePopover();
  if(!pending){pending=true;requestAnimationFrame(update)}
 }
 window.addEventListener('story:prompt',()=>{if(cue.matches(':popover-open'))cue.hidePopover();request()});
 for(const name of ['statechange','game:pause','resize'])window.addEventListener(name,request);
 document.addEventListener('toggle',request,true);
 new MutationObserver(request).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','data-phase','data-recipe-cue']});
 document.fonts.ready.then(request);
 document.fonts.addEventListener('loadingdone',request);
 request();
})();
