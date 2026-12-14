// 场景3：独立镜头、情绪立绘与原门诊共存。所有等待和动作都服从 GameClock。
window.Encounter=(()=>{
 const root='assets/scene345/';
 const portraits={neutral:'assets/pixel-unified-v1/vitra-neutral.png',happy:'assets/pixel-unified-v1/vitra-happy.png',worried:'assets/pixel-unified-v1/vitra-worried.png',sad:'assets/pixel-unified-v1/vitra-sad.png',pointing:'assets/pixel-unified-v1/vitra-pointing.png'};
 const images={door:'assets/scene345/door-closed.png','look-down':'assets/polish17/door-look-down.png',goggles:'assets/pixel-unified-v1/broken-goggles.png'};
 const layer=document.createElement('section');layer.id='encounter-scene';layer.hidden=true;layer.setAttribute('aria-label','首次接诊');
 layer.innerHTML='<div class="encounter-visual"><img class="encounter-background" alt=""></div><button id="inspect-goggles" hidden aria-label="查看破损护目镜，点击继续"><span>点击继续 ▸</span></button>';
 document.body.append(layer);
 const visual=layer.querySelector('.encounter-visual'),backdrop=layer.querySelector('.encounter-background'),inspect=layer.querySelector('#inspect-goggles');
 const scene=document.querySelector('#scene'),hotspots=document.querySelector('#hotspots');
 // 接诊时用固定的同一款椅子覆盖原空椅；离开时恢复原背景。
 // 椅子与人物合成到同一个离屏帧，桌沿和完整黄铜夹子在最前。
 const portrait=document.createElement('div');portrait.id='vitra-seated';portrait.className='encounter-portrait';portrait.hidden=true;portrait.setAttribute('aria-label','Vitra 坐在病人椅上');hotspots.before(portrait);
 const foreground=document.createElement('div');foreground.id='clinic-foreground';foreground.innerHTML='<img class="desk-foreground" alt=""><img class="foreground-mug-copy" data-clinic="assets/clinic-single-handle-source.png" alt="">';foreground.querySelector('.desk-foreground').dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(foreground);
 // 黄铜夹子高出桌沿，独立前景必须包含它的完整轮廓，不能按水平桌沿截断。
 const registerClip=document.createElement('img');registerClip.id='register-clip-foreground';registerClip.alt='';registerClip.dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(registerClip);
 const seated=portrait;
 let active=false,started=false,current='',inspectResolve=null,inspectReady=false;
 // Native-size, integer-positioned art: no per-expression stretching or recolouring.
 // Anchors align the bridge of the goggles despite the slightly different source crops.
 const anchors={neutral:[548,608],sad:[548,608],happy:[548,608],worried:[548,608],pointing:[548,608]};
 // Decode only the required expression and the shared chair. Cache the final frames,
 // not five more decoded full-size copies of their inputs.
 const frames=new Map(),pendingFrames=new Map();
 let chair;
 async function decode(src){
  const img=new Image();img.src=src;
  try{await img.decode()}catch{await GameClock.wait(120);await img.decode()}
  return img;
 }
 function warmPose(mood){
  if(!frames.has(mood)&&!pendingFrames.has(mood)&&portraits[mood])
   PixelArt.warm(!chair&&root+'v9/chair-fill.png',portraits[mood]);
 }
 function prepareFrame(mood){
  if(frames.has(mood))return Promise.resolve();
  if(pendingFrames.has(mood))return pendingFrames.get(mood);
  chair??=decode(root+'v9/chair-fill.png').catch(()=>{chair=null;return null});
  const task=Promise.all([chair,decode(portraits[mood])]).then(([chairFill,img])=>{
   const cached=canvas(),ctx=cached.getContext('2d');ctx.imageSmoothingEnabled=false;
   if(chairFill)ctx.drawImage(chairFill,45,426);
   const [x,y]=anchors[mood];ctx.drawImage(img,694-x,620-y);
   frames.set(mood,cached);
  }).catch(e=>console.warn('Portrait unavailable',mood,e)).finally(()=>pendingFrames.delete(mood));
  pendingFrames.set(mood,task);return task;
 }
 function canvas(){const c=document.createElement('canvas');c.width=1344;c.height=1470;c.className='vitra-body';return c}
 const surface=canvas(),previous=canvas();surface.setAttribute('role','img');previous.setAttribute('aria-hidden','true');previous.hidden=true;portrait.append(surface,previous);
 const ink=surface.getContext('2d'),oldInk=previous.getContext('2d');ink.imageSmoothingEnabled=oldInk.imageSmoothingEnabled=false;
 let poseRequest=0,poseAnimation=null,lastMood='neutral',departure=null;
 function makePortrait(target,mood){
  const ready=frames.get(mood);if(!ready)return false;
  ink.globalCompositeOperation='copy';ink.drawImage(ready,0,0);
  target.dataset.mood=mood;surface.dataset.artSource=portraits[mood];surface.dataset.ready='true';
  surface.setAttribute('aria-label','Vitra：'+({neutral:'平静',happy:'和小蛇一起开心地微笑',worried:'担忧',sad:'低落',pointing:'指着头发上的小蛇'}[mood])+'，所有小蛇佩戴双镜片护目镜');
  lastMood=mood;GameState.flags.vitraMood=mood;
  window.dispatchEvent(new CustomEvent('encounter:pose',{detail:{mood}}));
  return true;
 }
 function cancelPose(){poseAnimation?.cancel();poseAnimation=null;previous.hidden=true}
 async function changePose(next){
  if(portrait.dataset.mood===next&&surface.dataset.ready)return;
  if(!frames.has(next))return; // A failed optional image must never erase the visible frame.
  cancelPose();
  const blend=!portrait.hidden&&surface.dataset.ready&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(blend){oldInk.globalCompositeOperation='copy';oldInk.drawImage(surface,0,0);previous.hidden=false}
  makePortrait(portrait,next);
  if(blend){
   const animation=GameClock.animate(previous,[{opacity:1},{opacity:0}],{duration:140,easing:'ease-out',fill:'forwards'});poseAnimation=animation;
   try{await animation.finished}catch{} // Superseded requests and leaving cancel safely.
   if(poseAnimation===animation){previous.hidden=true;animation.cancel();poseAnimation=null}
  }
 }
 async function shot(next){
  if(current===next)return;
  if(portraits[next])await prepareFrame(next);
  else if(images[next])await PixelArt.prepare(images[next]);
  const initial=layer.hidden,wasPortrait=!!portraits[current],isPortrait=!!portraits[next];
  const changeBackdrop=()=>{backdrop.hidden=false;PixelArt.assign(backdrop,images[next]);backdrop.alt=next==='goggles'?'桌面上的破损护目镜':next==='look-down'?'向下看门槛与迈入的双脚，没有镜子':'诊所门口'};
  layer.hidden=false;
  if(wasPortrait&&isPortrait)await changePose(next);
  else if(isPortrait){
   // 人物已在门诊中就位，仅把上一个特写镜头移走。
   makePortrait(portrait,next);portrait.hidden=false;
   await SceneMotion.exit(visual,()=>{backdrop.hidden=true});
  }else if(wasPortrait){
   changeBackdrop();SceneMotion.enter(visual);await GameClock.wait(SceneMotion.duration);
   portrait.hidden=true;
  }else{
   if(initial){changeBackdrop();SceneMotion.enter(layer)}else SceneMotion.change(visual,changeBackdrop,{zIndex:26});
   await GameClock.wait(SceneMotion.duration);
  }
  current=next;layer.dataset.shot=next;
  window.dispatchEvent(new CustomEvent('encounter:shot',{detail:{shot:next}}));
 }
 async function showInsert(){
  await NarrativeDialogue.hide();await shot('goggles');inspect.hidden=false;inspectReady=false;inspect.focus();
  const next=new Promise(resolve=>inspectResolve=resolve);await GameClock.wait(650);inspectReady=true;await next;inspect.hidden=true;
 }
 inspect.onclick=()=>{if(!inspectReady||GameClock.paused)return;inspectReady=false;DialogueJournal.action('查看了破损的护目镜。');inspectResolve?.();inspectResolve=null};
 async function start(fromId=null){
  if(started||active)return;started=true;active=true;GameState.setStage('vitra');document.querySelector('main').inert=true;
  const first=Math.max(0,EncounterScript.findIndex(e=>e.id===fromId));
  if(!first){await shot('door');ClinicAudio.knock();
  // 三下敲门与音效同节奏；仅门口镜头轻震，台词与 UI 保持稳定。
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const taps=[0,380,790];
   for(const delay of taps)GameClock.setTimeout(()=>{
    if(current!=='door')return;
    GameClock.animate(visual,[{transform:'translateX(0)'},{transform:'translateX(-3px)',offset:.16},{transform:'translateX(2px)',offset:.38},{transform:'translateX(-1px)',offset:.65},{transform:'translateX(0)'}],{duration:210,easing:'ease-out'});
   },delay);
  }
  await GameClock.wait(1300);
  }else if(!EncounterScript[first].shot&&!EncounterScript[first].insert){
   const prior=EncounterScript.slice(0,first).reverse().find(e=>e.shot);
   await shot(prior?.shot||'door');
  }
  for(let i=first;i<EncounterScript.length;i++){
   const entry=EncounterScript[i];
   const future=EncounterScript.slice(i+1).find(row=>row.insert||row.shot);
   if(future?.insert)PixelArt.warm(images.goggles);
   else if(portraits[future?.shot])warmPose(future.shot);
   else if(images[future?.shot])PixelArt.warm(images[future.shot]);
   if(entry.insert){await showInsert();continue}if(entry.shot){if(entry.shot==='look-down'||(!portraits[current]&&portraits[entry.shot]))await NarrativeDialogue.hide();await shot(entry.shot)}await NarrativeDialogue.say(entry)}
  await NarrativeDialogue.hide();seated.hidden=false;
  layer.hidden=true;active=false;
  GameState.flags.vitraInterviewComplete=true;document.querySelector('main').inert=false;GameState.setStage('diagnosis');
  await StoryPrompt.show(['观察 Vitra 的反应后，点击电脑打开病历，记录本次症状。']);
  document.querySelector('[data-id="computer"]')?.focus({preventScroll:true});
 }
 async function pose(mood=lastMood){
  if(!portraits[mood])return;
  departure?.cancel();departure=null;portrait.style.removeProperty('opacity');const request=++poseRequest;await prepareFrame(mood);if(request!==poseRequest)return;
  await changePose(mood);if(request!==poseRequest)return;
  if(surface.dataset.ready){portrait.hidden=false;current=portrait.dataset.mood}
 }
 async function leave(){
  ++poseRequest;cancelPose();layer.hidden=true;active=false;current='';
  if(portrait.hidden)return;
  if(departure){try{await departure.finished}catch{}return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){portrait.hidden=true;return}
  const fade=GameClock.animate(portrait,[{opacity:Number(getComputedStyle(portrait).opacity)},{opacity:0}],{duration:550,easing:'ease-in-out',fill:'forwards'});departure=fade;
  try{await fade.finished;if(departure===fade){portrait.hidden=true;fade.cancel();departure=null}}catch{}
 }
 window.addEventListener('chapter:stage',({detail})=>{
  if(detail==='prepare')PixelArt.warm('art-revision/workbench.png',images.door,images['look-down']);
 });
 const previewMood=new URLSearchParams(location.search).get('portrait');if(GameState.mode==='explore'&&portraits[previewMood])pose(previewMood);
 return {start,pose,warmPose,leave,get ready(){return prepareFrame(lastMood)},get mood(){return lastMood},get active(){return active},get shot(){return current},get inspecting(){return !inspect.hidden},get inspectReady(){return inspectReady}};
})();
