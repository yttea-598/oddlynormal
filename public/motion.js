// 快照共享一次解析的样式，在 Shadow DOM 内保留选择器及阅读位置。
// 无须逐元素复制数百个 computedStyle，也不会产生重复 ID 或参与交互。
window.SceneMotion=(()=>{
 const duration=600,snapshots=new WeakMap(),entrances=new WeakMap(),exits=new WeakMap();let styles=null;
 const uiDuration=element=>element.matches('#modal,#inventory-reader,#inventory-panel,#scene-task,#item-notice,.bench-body')?170:duration;
 function snapshotStyles(){
  if(styles)return styles;
  styles=new CSSStyleSheet();
  const rules=[...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules].map(rule=>rule.cssText)}catch{return []}});
  styles.replaceSync(rules.join('\n')+'\n*{animation:none!important;transition:none!important;caret-color:transparent!important}');
  return styles;
 }
 function change(element,update,{zIndex=60}={}){
  snapshots.get(element)?.remove();
  if(element.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches){update();return}
  const rect=element.getBoundingClientRect(),copy=element.cloneNode(true);
  let opacity=1;
  // 特写尚在进入时点击附件，也按当前可见程度保留旧画面，不能突然亮到 100%。
  for(let node=element;node&&node!==document.documentElement;node=node.parentElement)opacity*=Number(getComputedStyle(node).opacity);
  const sources=[element,...element.querySelectorAll('*')],targets=[copy,...copy.querySelectorAll('*')];
  // cloneNode 不复制 canvas 像素，必须在快照入场前同步绘制已完成的人物帧。
  sources.forEach((node,i)=>{if(node instanceof HTMLCanvasElement)targets[i].getContext('2d').drawImage(node,0,0)});
  const scrolls=sources.map((node,i)=>({node:targets[i],top:node.scrollTop,left:node.scrollLeft})).filter(s=>s.top||s.left);
  copy.querySelectorAll('[data-no-snapshot]').forEach(node=>node.remove());
  const host=document.createElement('div');host.className='scene-snapshot';host.inert=true;host.setAttribute('aria-hidden','true');
  Object.assign(host.style,{position:'fixed',inset:'0',zIndex:String(zIndex),pointerEvents:'none',contain:'layout style paint',willChange:'opacity'});
  const shadow=host.attachShadow({mode:'open'});shadow.adoptedStyleSheets=[snapshotStyles()];
  // 父层空壳只保留 data-view、容器选择器与继承字体，不改变布局。
  let branch=copy;
  for(let parent=element.parentElement;parent&&parent!==document.documentElement;parent=parent.parentElement){
   const shell=parent.cloneNode(false);shell.removeAttribute('hidden');shell.style.display='contents';shell.append(branch);branch=shell;
  }
  Object.assign(copy.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',right:'auto',bottom:'auto',width:rect.width+'px',height:rect.height+'px',maxWidth:'none',maxHeight:'none',transform:'none',translate:'none',scale:'none',margin:'0',opacity,pointerEvents:'none'});
  shadow.append(branch);document.body.append(host);scrolls.forEach(s=>{s.node.scrollTop=s.top;s.node.scrollLeft=s.left});
  snapshots.set(element,host);update();
  GameClock.animate(host,[{opacity:1},{opacity:0}],{duration:uiDuration(element),easing:'ease-in-out'}).finished.then(()=>host.remove(),()=>host.remove());
 }
 function enter(element){
  exits.get(element)?.cancel();exits.delete(element);
  entrances.get(element)?.cancel();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const previous=element.style.willChange;element.style.willChange='opacity';
   const animation=GameClock.animate(element,[{opacity:0},{opacity:1}],{duration:uiDuration(element),easing:'ease-in-out'});entrances.set(element,animation);
   const release=()=>{if(entrances.get(element)===animation)element.style.willChange=previous};animation.finished.then(release,release);
  }
 }
 async function exit(element,hide){
  const opacity=Number(getComputedStyle(element).opacity);
  entrances.get(element)?.cancel();exits.get(element)?.cancel();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){hide();return}
  const animation=GameClock.animate(element,[{opacity},{opacity:0}],{duration:uiDuration(element),easing:'ease-in-out',fill:'forwards'});
  exits.set(element,animation);
  try{await animation.finished;if(exits.get(element)===animation){hide();exits.delete(element);animation.cancel()}}catch{}
 }

 // Tutorials pause simulation only after their underlying scene is fully visible.
 function finishEnter(element){const animation=entrances.get(element);if(animation&&animation.playState!=='finished'&&animation.playState!=='idle')animation.finish()}
 return {duration,change,enter,exit,finishEnter};
})();
