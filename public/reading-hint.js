// 读完后的空闲提醒：非模态，不抢焦点、不拦截背景点击。
window.ReadingHint = (() => {
 const box=document.createElement('aside');box.id='reading-hint';box.className='smoke-card';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.innerHTML='<span class="smoke-copy"></span>';document.body.append(box);
 let owner=null,timer=null,generation=0,detach=null,fading=false;
 const words={computer:'阅读完毕后，点击左上角返回，或点击电脑旁的空白处。',register:'阅读完毕后，点击左上角返回，或点击纸张旁的空白处。'};
 function place(){
  if(!owner)return;
  box.dataset.scene=owner;box.dataset.placement='center';box.style.cssText='';
 }
 function fadeOut(){
  if(box.hidden||fading)return;
  fading=true;const opacity=getComputedStyle(box).opacity,token=++generation;
  box.getAnimations().forEach(animation=>animation.cancel());
  const animation=GameClock.animate(box,[{opacity},{opacity:0}],{duration:400,easing:'ease-in-out',fill:'forwards'});
  animation.finished.then(()=>{if(token===generation){box.hidden=true;fading=false;animation.cancel()}},()=>{});
 }
 function arm(scene,layer){
  stop();generation++;box.getAnimations().forEach(animation=>animation.cancel());box.hidden=true;fading=false;
  owner=scene;HintText.render(box.querySelector('span'),words[scene]);place();
  function activity(){if(GameClock.paused)return;fadeOut();GameClock.clearTimeout(timer);timer=GameClock.setTimeout(show,5000)}
  function show(){if(!owner||GameClock.paused)return;generation++;fading=false;box.getAnimations().forEach(animation=>animation.cancel());box.hidden=false;place();SceneMotion.enter(box);DialogueJournal.notice(words[scene])}
  const events=['pointerdown','pointermove','keydown','wheel','scroll'];events.forEach(name=>document.addEventListener(name,activity,{passive:true,capture:true}));
  detach=()=>events.forEach(name=>document.removeEventListener(name,activity,true));activity();
 }
 function stop(scene){if(scene&&owner!==scene)return;GameClock.clearTimeout(timer);timer=null;detach?.();detach=null;owner=null;if(!box.hidden)fadeOut();else generation++}
 window.addEventListener('resize',place);
 return {arm,stop,get active(){return !box.hidden},get scene(){return owner}};
})();
