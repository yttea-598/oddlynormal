// 保留实际场景节点，避免为每次切换重建样式表和整屏副本。
window.SceneMotion=(()=>{
 const duration=600,animations=new WeakMap(),pending=new WeakMap();
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const uiDuration=element=>element.matches('#modal,#inventory-reader,#inventory-panel,#scene-task,#item-notice,.bench-body,#dispensary,#computer-scene,#register-scene,#cabinet-scene')?170:duration;
 function cancel(element){
  const current=animations.get(element);
  if(current){animations.delete(element);current.animation.cancel()}
  pending.get(element)?.clear();
 }
 function fade(element,from,to,done){
  cancel(element);
  if(element.hidden||reduced()||from===to){done?.();return Promise.resolve()}
  const animation=GameClock.animate(element,[{opacity:from},{opacity:to}],{duration:uiDuration(element),easing:'ease-in-out',fill:'both'});
  animations.set(element,{animation,entering:to===1});
  return animation.finished.then(()=>{
   if(animations.get(element)?.animation!==animation)return;
   animations.delete(element);animation.cancel();done?.();
  },()=>{ /* 被新的切换取代，旧回调不得隐藏刚打开的场景。 */ });
 }
 function enter(element){
  const from=animations.has(element)?Number(getComputedStyle(element).opacity):0;
  return fade(element,from,1);
 }
 function exit(element,hide){
  if(pending.has(element)){cancel(element);hide();return Promise.resolve()}
  return fade(element,Number(getComputedStyle(element).opacity),0,hide);
 }
 // 特写的纸张、正文和底图同时出现。关掉后即使迟到的图片完成解码也不会重播入场。
 async function reveal(element,...images){
  cancel(element);
  const wait=document.createElement('button');
  wait.type='button';wait.className='scene-load-status detail-wait';
  wait.textContent='画面载入中…';wait.disabled=true;
  const host=element.closest('dialog')||document.body;
  const timer=setTimeout(()=>host.append(wait),650);
  const key={clear(){
   if(pending.get(element)!==key)return;
   clearTimeout(timer);wait.remove();pending.delete(element);
   element.removeAttribute('data-loading-art');
  }};
  pending.set(element,key);element.setAttribute('data-loading-art','');
  try{
   await Promise.all(images.map(image=>{image.loading='eager';return image.decode()}));
  }catch{
   if(pending.get(element)!==key)return;
   clearTimeout(timer);wait.disabled=false;
   wait.textContent='画面未载入 · 点击重试';host.append(wait);
   wait.onclick=()=>{
    if(GameClock.paused||pending.get(element)!==key)return;
    for(const img of images){
     if(img.naturalWidth)continue;
     const u=new URL(img.src,location.href);u.searchParams.set('retry',Date.now());img.src=u.href;
    }
    reveal(element,...images);
   };
   return;
  }
  if(pending.get(element)!==key)return;
  key.clear();
  if(!element.hidden)return enter(element);
 }
 function change(element,update){
  if(element.hidden||reduced()||element.matches('dialog')){update();return}
  if(element.matches('.encounter-visual')){
   // 过场只淡出一张已解码的背景，仍使用同一取景框及其布局。
   const previous=element.querySelector('.encounter-background').cloneNode(false);
   previous.setAttribute('aria-hidden','true');element.append(previous);update();
   exit(previous,()=>previous.remove());return;
  }
  exit(element,update);
 }
 function finishEnter(element){const current=animations.get(element);if(current?.entering)current.animation.finish()}
 return {duration,change,enter,exit,reveal,finishEnter,cancel};
})();
