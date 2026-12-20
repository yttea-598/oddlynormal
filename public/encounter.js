// 场景3：独立镜头、情绪立绘与原门诊共存。所有等待和动作都服从 GameClock。
window.Encounter=(()=>{
 const root='assets/scene345/';
 const portraits={neutral:'assets/pixel-unified-v1/vitra-neutral.png',happy:'assets/pixel-unified-v1/vitra-happy.png',worried:'assets/pixel-unified-v1/vitra-worried.png',sad:'assets/pixel-unified-v1/vitra-sad.png',pointing:'assets/pixel-unified-v1/vitra-pointing.png'};
 portraits.bare='seaside/vitra-bare.png';
 portraits.holding='seaside/vitra-holding.png';
 const images={door:'assets/scene345/door-closed.png','look-down':'assets/polish17/door-look-down.png',goggles:'assets/pixel-unified-v1/broken-goggles.png'};
 const layer=document.createElement('section');layer.id='encounter-scene';layer.hidden=true;layer.setAttribute('aria-label','首次接诊');
 layer.innerHTML='<div class="encounter-visual"><img class="encounter-background" alt=""></div><button id="inspect-goggles" hidden aria-label="查看破损护目镜，点击继续"><span>轻点任意处继续 ▸</span></button>';
 document.body.append(layer);
 const visual=layer.querySelector('.encounter-visual'),backdrop=layer.querySelector('.encounter-background'),inspect=layer.querySelector('#inspect-goggles');
 const scene=document.querySelector('#scene'),hotspots=document.querySelector('#hotspots');
 // 诊室和空椅共用一张底图。人物位于桌沿后。
 const portrait=document.createElement('div');portrait.id='vitra-seated';portrait.className='encounter-portrait';portrait.hidden=true;portrait.setAttribute('aria-label','Vitra 坐在病人椅上');hotspots.before(portrait);
 const foreground=document.createElement('div');foreground.id='clinic-foreground';foreground.innerHTML='<img class="desk-foreground" alt=""><img class="foreground-mug-copy" data-clinic="assets/clinic-single-handle-source.png" alt="">';foreground.querySelector('.desk-foreground').dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(foreground);
 // 黄铜夹子高出桌沿，独立前景必须包含它的完整轮廓，不能按水平桌沿截断。
 const registerClip=document.createElement('img');registerClip.id='register-clip-foreground';registerClip.alt='';registerClip.dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(registerClip);
 // 以“担忧”在诊室里的实际颜色为准。坐姿与病历头像共用这两组 sRGB 校色。
 const palette=document.createElementNS('http://www.w3.org/2000/svg','svg');
 palette.setAttribute('aria-hidden','true');palette.setAttribute('width','0');palette.setAttribute('height','0');
 palette.style.position='absolute';
 function portraitTone(id,r,g,b,matrix=''){
  const channel=(c,levels)=>'<feFunc'+c+' type="table" tableValues="'+levels.map(n=>(n/255).toFixed(4)).join(' ')+'"/>';
  return '<filter id="'+id+'" color-interpolation-filters="sRGB"><feComponentTransfer>'+
   channel('R',r)+channel('G',g)+channel('B',b)+'</feComponentTransfer>'+
   (matrix?'<feColorMatrix type="matrix" values="'+matrix+'"/>':'')+'</filter>';
 }
 // 其余四张的金发和肤色亮度接近。按色差分开调节，保留金色、粉色和外套的冷棕阴影。
 palette.innerHTML='<defs>'+portraitTone('vitra-daylight',
  [0,18,36,52,68,86,103,120,141,160,176,190,201,216,232,242,247],
  [0,20,42,61,78,96,112,125,138,150,161,174,188,206,223,239,255],
  [0,30,56,72,90,103,114,125,139,156,167,182,196,210,225,240,255],
  '1 0 0 0 0  -.04 1.2 -.16 0 0  -.06 .13 .93 0 0  0 0 0 1 0')+
  portraitTone('vitra-daylight-worried',
  [0,32,66,103,144,176,199,223,248],[0,34,76,116,137,160,186,222,255],[0,47,86,108,133,164,193,224,255])+'</defs>';
 document.body.append(palette);
 const seated=portrait;
 let active=false,started=false,current='',inspectResolve=null,inspectReady=false;
 const frames=new Map(),pendingFrames=new Map();

 async function decode(src){
  const img=new Image();img.src=src;
  try{await img.decode()}catch{await GameClock.wait(120);await img.decode()}
  return img;
 }
 function warmPose(mood){
  if(!frames.has(mood)&&!pendingFrames.has(mood)&&portraits[mood])
   PixelArt.warm(portraits[mood]);
 }
 function prepareFrame(mood){
  if(frames.has(mood))return Promise.resolve();
  if(pendingFrames.has(mood))return pendingFrames.get(mood);
  const task=decode(portraits[mood]).then(img=>{
   // Use the same detail scale for the high-resolution worried pose and the four 575px originals.
   const source=document.createElement('canvas');source.height=575;
   source.width=Math.round(img.naturalWidth*source.height/img.naturalHeight);
   const brush=source.getContext('2d');brush.imageSmoothingQuality='high';
   brush.drawImage(img,0,0,source.width,source.height);
   const cached=canvas(),ctx=cached.getContext('2d'),w=source.width*cached.height/source.height;
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   // 各立绘裁边不同。按衬衫纽扣中心定位，抬手时身体也留在椅子正中。
   const anchor={neutral:.535,happy:.546,worried:.564,sad:.546,pointing:.517,bare:.534,holding:.534}[mood]??.5;
   ctx.drawImage(source,cached.width*.53-w*anchor,0,w,cached.height);
   const width=cached.width,h=cached.height,lap=Math.round(h*.77);
   const lower=document.createElement('canvas');lower.width=width;lower.height=h-lap;
   lower.getContext('2d').drawImage(cached,0,-lap);
   ctx.clearRect(0,lap,width,h-lap);
   ctx.imageSmoothingQuality='low';
   for(let y=lap;y<h;y++){
    const t=Math.min(1,(y-lap)/(h*.16)),inset=width*.24*t*t*(3-2*t);
    ctx.drawImage(lower,0,y-lap,width,1,inset*.53,y,width-inset,1);
   }
   frames.set(mood,cached);
  }).catch(e=>console.warn('Portrait unavailable',mood,e)).finally(()=>pendingFrames.delete(mood));
  pendingFrames.set(mood,task);return task;
 }
 function canvas(){const c=document.createElement('canvas');c.width=1344;c.height=1470;c.className='vitra-body';return c}
 const surface=canvas();surface.setAttribute('role','img');portrait.append(surface);
 const ink=surface.getContext('2d');ink.imageSmoothingEnabled=true;
 let poseRequest=0,lastMood='neutral',departure=null;
 function makePortrait(target,mood){
  const ready=frames.get(mood);if(!ready)return false;
  // 所有镜头复用同一张已对齐的坐姿，表情切换只需一次绘制。
  ink.clearRect(0,0,surface.width,surface.height);
  ink.drawImage(ready,0,0);
  const farewell={bare:'没有戴护目镜，蛇发静静地垂着',holding:'低落地捧着摘下的护目镜'}[mood];
  target.dataset.mood=({bare:'worried',holding:'sad'})[mood]||mood;
  surface.dataset.artSource=portraits[mood];surface.dataset.ready='true';
  surface.setAttribute('aria-label','Vitra：'+(farewell||({neutral:'平静',happy:'和小蛇一起开心地微笑',worried:'担忧',sad:'低落',pointing:'指着头发上的小蛇'}[mood])+'，所有小蛇佩戴双镜片护目镜'));
  lastMood=mood;GameState.flags.vitraMood=mood;
  window.dispatchEvent(new CustomEvent('encounter:pose',{detail:{mood}}));
  return true;
 }
 // 两个姿势的手臂与蛇头轮廓不同，整帧替换，避免叠化时一瞬间多出手和蛇头。
 function changePose(next){
  if(lastMood!==next||!surface.dataset.ready)makePortrait(portrait,next);
 }
 async function shot(next){
  if(current===next)return;
  if(portraits[next])await prepareFrame(next);
  else if(images[next])await PixelArt.prepare(images[next]);
  const initial=layer.hidden,wasPortrait=!!portraits[current],isPortrait=!!portraits[next];
  const changeBackdrop=()=>{
   // Give the door shot a narrow margin so the knock never reveals the frame edge.
   visual.style.scale=next==='door'&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'1.016':'';
   backdrop.hidden=false;PixelArt.assign(backdrop,images[next]);backdrop.alt=next==='goggles'?'桌面上的破损护目镜':next==='look-down'?'向下看门槛与迈入的双脚，没有镜子':'诊所门口';
  };
  layer.hidden=false;
  if(wasPortrait&&isPortrait)await changePose(next);
  else if(isPortrait){
   // 人物已在门诊中就位，仅把上一个特写镜头移走。
   makePortrait(portrait,next);portrait.hidden=false;
   if(initial)backdrop.hidden=true;else await SceneMotion.exit(visual,()=>{backdrop.hidden=true});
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
  // 三下敲门跟随原声，受力后逐次回弹。台词和操作按钮保持稳定。
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const taps=[[0,1],[380,.87],[790,1.08]];
   for(const [delay,weight] of taps)GameClock.setTimeout(()=>{
    if(current!=='door')return;
    const force=Math.min(10,visual.clientWidth*.0065)*weight;
    const kick=[[0,0],[.14,-1],[.32,.68],[.53,-.4],[.75,.17],[1,0]];
    GameClock.animate(visual,kick.map(([offset,x])=>({
     offset,transform:'translate('+force*x+'px,'+force*x*.16+'px)',easing:'ease-out'
    })),{duration:255});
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
  ++poseRequest;layer.hidden=true;active=false;current='';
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
