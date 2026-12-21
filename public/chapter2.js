// 第二章初访、地图回访和第三章移物都使用研究室的 1672 × 941 画稿坐标。
window.ResearchRoom=(()=>{
 const floorArt='chapter2-art/floor-cleared-v4.png';
 const hatchArt='chapter2-art/floor-hatch.png';
 const clutterArt=p=>'seaside/clutter-'+(p.art||p.id)+'.png';
 const hatch={x:1190,y:763,w:276,h:123};
 // y 是摆在地面时的上缘。叠在木箱上的物品只抬高箱身的高度，保留箱盖的透视深度。
 // 读档和回访时只画未移走的物品。
 const pieces=[
  {id:'rearcrate',art:'crate',name:'后排木箱',x:1378,y:606,w:179,z:3,lift:143,rest:[188,620]},
  {id:'crate',name:'大木箱',x:1191,y:629,w:210,z:5,lift:165,rest:[402,581]},
  {id:'box',name:'收纳盒',x:1220,y:702,w:164,z:6,lift:99,on:'crate',rest:[292,722]},
  {id:'book',name:'旧书',x:1242,y:754,w:116,z:7,on:'box',rest:[524,774]},
  {id:'scroll',name:'卷纸',x:1442,y:707,w:53,z:8,on:'rearcrate',angle:93,rest:[375,831]},
  {id:'basket',name:'卷纸篮',x:1464,y:663,w:171,z:9,rest:[79,641]}
 ];
 function positions(removed,raise=0){
  const top=new Map();
  return pieces.map(p=>{
   if(removed.includes(p.id))return {...p,x:p.rest[0],y:p.rest[1]};
   // 抽走收纳盒时，书应落在仍在场的木箱上。两个支撑物都已移开时，
   // 让书落到箱子原先占用的地面，避免沉到挂号单后面。
   const support=p.id==='book'&&!top.has('box')?'crate':p.on;
   const lift=top.get(support)||0;
   const ground=(!lift&&({book:76,box:40})[p.id])||0;
   top.set(p.id,lift+ground+(p.lift||0));
   return {...p,y:p.y-lift-ground-raise};
  });
 }
 function assets(clear=false){
  return [floorArt,...pieces.map(clutterArt),...(clear?[hatchArt]:[])];
 }
 function place(el,{x,y,w,h,z,angle}){
  Object.assign(el.style,{left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',zIndex:z||0});
  if(h)Object.assign(el.style,{height:h/941*100+'%',objectFit:'fill'});
  if(angle)el.style.setProperty('rotate',angle+'deg','important');
 }
 function decorate(root,clear=false,removed=[]){
  const layer=document.createElement('div');layer.className='still-props';layer.setAttribute('aria-hidden','true');
  const props=clear?[]:positions(removed).filter(p=>!removed.includes(p.id));
  if(clear||pieces.every(p=>removed.includes(p.id)))props.push(hatch);
  for(const p of props){
   const el=new Image();el.src=p===hatch?hatchArt:clutterArt(p);el.alt='';el.draggable=false;
   place(el,p);layer.append(el);
  }
  root.append(layer);
 }
 return {floorArt,pieces,hatch,hatchArt,clutterArt,assets,positions,place,decorate};
})();
window.Chapter2=(()=>{
 const preview=new URLSearchParams(location.search).get('chapter')==='2';
 const key=preview?'crock.chapter2.preview.v1':'crock.chapter2.story.v1';
 const nox='assets/chapter2/nox.png',litRoom=ResearchRoom.floorArt;
 const overhead='chapter2-art/desk-two-sheets-matte.png',sideDoor='chapter2-art/side-door-clinic.png';
 const galleryRoom='chapter2-art/storeroom.png';
 const art=['assets/chapter2-refined/painting-1.png','assets/chapter2-refined/painting-2.png','assets/chapter2-refined/painting-3.png','assets/chapter2-refined/painting-4.png'];
 // 与第三章共用同一张 1672 × 941 研究室画稿。
 const labAnalyzer={path:SceneTrace.extras.lab.path,rect:SceneTrace.extras.lab.rect.map((n,i)=>n*100/(i%2?941:1672))};
 const paintingNames=['两界','烽火','盟约','开业'];
 const fullGoal='研究目标变更为消除怪物能力';
 const symptoms='非自主穿墙；外部机械振动引起身体不稳。';
 const root=document.createElement('section');root.id='chapter-two';root.hidden=true;
 document.querySelector('#scene').append(root);
 root.addEventListener('click',e=>{if(GameClock.paused||NarrativeDialogue.active){e.preventDefault();e.stopImmediatePropagation()}},true);
 const sequences={
  arrival:[['Nox','不好意思……我想我可能需要一点帮助。','door'],['Nox','我一听到机器运作的声音，就会莫名其妙地穿到隔壁的办公室或者穿过桌子。但我其实并不害怕这种声音。','sit'],['player','平时想穿墙时，也控制不了吗？'],['Nox','对呀！我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。']],
  diagnosis:[['player','机器在运转时身体就会不稳定，可 Nox 并不害怕。这和 Vitra 的情况不太一样。']],
  missing:[['player','……Nox 去哪里了？','vanish']],
  crossing:[['Nox','抱歉，我没控制好自己，我又不小心穿墙了……','return'],['Nox','题外话，你们里边那个房间多久没打扫了？全是灰，还有台特别旧的机器。'],['player','啊？我才打扫过啊！'],['Nox','那里特别窄，而且好黑呀！'],['player','现在不是白天吗？怎么会黑，先去隔壁看看吧。']],
  galleryArrival:[['player','这不是很亮吗？'],['player','这几幅画好像可以动……'],['player','难不成是传说中的密室。'],['player','奇怪……这几幅画好像在哪里见过。']],
  labArrival:[['player','这里落了好多灰……桌上放着文件，旁边那台旧机器，好像是药剂分析仪。'],['player','那里有个台灯，说不定还能用。']],
  paperDiscovery:[['player','（这两张纸上好像写着些什么东西。）']],
  secret:[['player','原来这里真的还有一个房间。']],
  ink:[['player','奇怪……为什么这些字只写了一半？'],['player','刚才纸上是不是有什么东西亮了一下？','flicker']],
  discovery:[['player','这些字迹……好像刚好对应之前缺失的部分。']],
  solved:[['player','消除怪物能力？可是旧版指南里明明说，诊所的目的是帮助怪物控制自己的能力……这里到底发生过什么？']],
  learned:[['player','现在了解更多药的用法了，以后就能处理更复杂的病情了。']]
 };
 const after={arrival:'medical',diagnosis:'brew',treated:'missing',missing:'crossing',crossing:'nextRoom',galleryArrival:'frames',secret:'entrance',labArrival:'lamp',paperDiscovery:'papers',darkness:'lamp',ink:'record',discovery:'record',solved:'research',learned:'appointment'};
 let suppressCue=false;
 let state=null,active=false,booting=false,selected=null,hintTimer=null,dragFrom=null,suppressClick=false;
 const initial=()=>({version:1,step:'title',line:0,dose:null,recorded:false,order:[2,0,3,1],lit:false,seenLit:false,seenDark:false,recordDone:false,recipes:false,draftAnswers:['',''],journal:[]});
 function saved(){try{const data=JSON.parse(StoryStorage.getItem(key));return data?.version===1&&Array.isArray(data.order)&&typeof data.step==='string'?data:null}catch{return null}}
 function sealDose(dose){
  const formula=Object.freeze(dose.formula.map(t=>Object.freeze({...t})));
  return Object.freeze({...dose,formula});
 }
 function save(){
  if(!active||booting||GameState.restoring)return;
  try{StoryStorage.setItem(key,JSON.stringify({...state,name:GameState.pharmacistName,journal:DialogueJournal.entries,
   brew:['brew','dose'].includes(state.step)?Dispensary.checkpoint():null}))}
  catch{ItemNotice.show('第二章暂时只保存在本页。')}
 }
 function action(text,id){DialogueJournal.action(text,id)}
 async function roomTravel(step){
  if(root.dataset.travelling)return;
  root.dataset.travelling='true';
  SceneTask.hide();
  await NarrativeDialogue.hide();
  const artSet=step==='galleryArrival'?[galleryRoom,...art]:ResearchRoom.assets();
  const ready=Promise.all(artSet.map(src=>PixelArt.prepare(src)));
  try{
   await SceneCurtain.cover(async()=>{
    await ready;if(!active)return;
    state.step=step;state.line=0;state.pageId=null;save();render(null,{deferDialogue:true});
    // Keep the transition opaque until the incoming scene has painted.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   });
  }finally{delete root.dataset.travelling}
  if(active&&state.step===step)playLines(step,sequences[step]);
 }
 function transition(step){
  const change=()=>{state.step=step;state.line=0;state.pageId=null;save();render()};
  if(step==='nextRoom'||(roomFor(step)==='desk')!==(roomFor(state.step)==='desk')){
   SceneCurtain.transition(change);
  }else change();
 }
 const btn=(text,cls,click)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;if(['放回桌上','再看字迹','回到诊疗室','返回主菜单'].includes(text)){b.dataset.sceneBack='';b.dataset.sceneBackLabel=text}b.onclick=click;return b};
 function tool(text,click){return btn(text,'ch2-button',click)}
 function item(id,name,inspect){GameState.addItem({id,name,icon:'assets/report-icon.svg',inspect})}
 function readCompleteRecord(){InventoryUI.read('完整实验记录',recordPaper('full'),{type:'lab-archive'})}
 function recordItem(){item('zero_record','完整实验记录',readCompleteRecord)}
 function recipeItem(){Chapter1.collectManual()}
 function point(name,id,click,glow=true){
  const b=btn('','ch2-point'+(glow?' marked':''),()=>{if(!GameClock.paused)click()});
  b.setAttribute('aria-label',name);root.append(b);
  SceneTrace.light(root,b,id,glow);
  return b;
 }
 function cue(text){
  if(suppressCue||Dispensary.active||StoryPrompt.active)return;
  const step=state.step;
  queueMicrotask(()=>{
   if(ClinicMap.visiting||RoomExplore.reviewing||step!==state.step||StoryPrompt.active||InventoryUI.readerActive||Dispensary.active)return;
   SceneTask.show(text,[],{placement:step==='medical'?'computer':'center'});
  });
 }
 function deskGrain(art){
  if(art.querySelector('.desk-grain'))return;
  const grain=document.createElement('span');grain.className='desk-grain';art.append(grain);
 }
 function backdrop(image){
  root.style.backgroundImage='none';
  let scenery=root.querySelector('.ch2-scenery');
  if(!image){scenery?.remove();return}
  if(!scenery){scenery=document.createElement('div');scenery.className='ch2-scenery';scenery.setAttribute('aria-hidden','true');root.prepend(scenery)}
  scenery.dataset.room=image===litRoom?'lab':image===overhead?'desk':image===galleryRoom?'gallery':'';
  if(image===overhead)deskGrain(scenery);
  const art='url("'+image+'")';
  scenery.style.setProperty('--scene-art',art);
  document.getElementById('stage').style.setProperty('--chapter-two-art',art);
  scenery.classList.toggle('clutter-dark-room',image===litRoom&&!state.lit);
  scenery.classList.toggle('research-lamp-on',image===litRoom&&state.lit);
  if(image===litRoom&&!scenery.querySelector('.still-props'))ResearchRoom.decorate(scenery);
 }
 function ghost(pose='seated'){
  let img=root.querySelector('.ch2-ghost');
  if(!img){img=new Image();img.alt='Nox，系红领结的幽灵';root.append(img)}
  if(!img.classList.contains(pose)){
   img.src=pose==='at-door'?'seaside/nox-right.png':pose==='through-wall'?'seaside/nox-left.png':nox;
   img.style.removeProperty('opacity');img.className='ch2-ghost '+pose;
  }
  return img;
 }
 async function drift(frames,duration){
  const img=root.querySelector('.ch2-ghost');if(!img)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){img.style.opacity=frames.at(-1).opacity;return}
  const flight=GameClock.animate(img,frames,{duration,easing:'ease-in-out',fill:'forwards'});
  await flight.finished;img.style.opacity=frames.at(-1).opacity;flight.cancel();
 }
 // The second thought is unlocked by an intentional interaction, not a timer.
 function noticeFrames(){
  const rail=root.querySelector('.painting-rail');
  rail.classList.add('awaiting-frame');
  return new Promise(resolve=>{
   function notice(event){
    const frame=event.target.closest('.gallery-frame');
    if(!frame||GameClock.paused||InventoryUI.readerActive||StoryPrompt.active)return;
    rail.classList.remove('awaiting-frame');
    frame.classList.add('noticed');
    for(const type of events)rail.removeEventListener(type,notice);
    state.noticedFrames=true;save();resolve();
   }
   const events=['pointermove','pointerdown','focusin','click'];
   for(const type of events)rail.addEventListener(type,notice);
  });
 }
 function pictureWall(pictures){
  backdrop(galleryRoom);const rail=document.createElement('div');rail.className='painting-rail';
  // 直接预览已开门的场景也要保持解谜后的顺序，不改存档中的排序。
  const solved=['secret','entrance'].includes(state.step);
  (solved?[0,1,2,3]:state.order).forEach((picture,i)=>{
   const b=btn('','gallery-frame',()=>{if(suppressClick)return;if(state.step==='entrance')return viewPainting(picture);if(state.step==='frames')examine(i)});
   b.draggable=state.step==='frames';b.setAttribute('aria-label','查看画框「'+paintingNames[picture]+'」');b.dataset.slot=i;
   // Move decoded images with the paintings when their slots change.
   const img=pictures.get(art[picture])||new Image();
   if(!img.hasAttribute('src'))img.src=art[picture];
   img.alt=paintingNames[picture];img.draggable=false;b.append(img);
   b.ondragstart=e=>{dragFrom=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.setDragImage(b,b.offsetWidth/2,b.offsetHeight/2);e.dataTransfer.effectAllowed='move';b.classList.add('moving')};
   b.ondragover=e=>{if(dragFrom!==null)e.preventDefault()};
   b.ondrop=e=>{e.preventDefault();const from=dragFrom;dragFrom=null;if(from!==null)swap(from,i)};
   b.ondragend=()=>{dragFrom=null;b.classList.remove('moving')};
   // Touchscreens can select a frame from its close-up, then choose a destination.
   if(!solved&&selected!==null){b.classList.toggle('picked',selected===i);b.onclick=()=>swap(selected,i)}
   rail.append(b);
  });root.append(rail);
  if(solved)rail.before(slidingWall([...rail.children],state.step==='entrance'));
 }
 function slidingWall(frames,opened){
  const recess=document.createElement('div');recess.className='secret-recess';
  if(opened)recess.classList.add('opened');
  recess.innerHTML=`<div class="short-hall" aria-hidden="true"><div class="hall-space">
    <div class="hall-left"></div><div class="hall-right"></div>
    <div class="hall-ceiling"></div><div class="hall-floor"></div>
    <div class="hall-end"><div class="hall-jamb"><div class="lab-door"></div></div></div>
   </div></div>`;
  const glimpse=new Image();glimpse.alt="";glimpse.src=ResearchRoom.assets()[0];
  recess.querySelector(".hall-jamb").prepend(glimpse);
  for(const column of [0,1]){
   const panel=document.createElement('div');
   panel.className='secret-panel '+(column===0?'hinge-left':'hinge-right');
   for(const i of [column*2,column*2+1]){
    const frame=frames[i];
    if(frame.parentNode){
     const spacer=document.createElement('i');spacer.className='frame-spacer';
     frame.replaceWith(spacer);frame.disabled=!opened;
    }
    panel.append(frame);
   }
   recess.append(panel);
  }
  return recess;
 }
 async function openLabDoor(scene,enter){
  const door=scene.querySelector('.lab-door');
  if(!door||matchMedia('(prefers-reduced-motion: reduce)').matches)return enter();
  if(door.dataset.opening)return;
  door.dataset.opening='true';
  const swing=GameClock.animate(door,[{transform:'rotateY(0deg)'},{transform:'rotateY(78deg)'}],
   {duration:510,easing:'cubic-bezier(.36,.07,.36,1)',fill:'forwards'});
  try{
   await swing.finished;
   if(door.isConnected)enter();
  }finally{
   if(door.isConnected)GameClock.setTimeout(()=>{swing.cancel();delete door.dataset.opening},800);
  }
 }
 function galleryRevisit(){
  return slidingWall(art.map((src,i)=>{
   const frame=btn('','gallery-frame',()=>viewPainting(i)),img=new Image();frame.setAttribute('aria-label','查看画框「'+paintingNames[i]+'」');
   img.src=src;img.alt=paintingNames[i];frame.append(img);return frame;
  }),true);
 }
 function swap(from,to){
  if(state.step!=='frames'||GameClock.paused||NarrativeDialogue.active)return;selected=null;if(from===to){render();return}
  [state.order[from],state.order[to]]=[state.order[to],state.order[from]];
  suppressClick=true;setTimeout(()=>suppressClick=false,300);
  action('交换了第 '+(from+1)+' 幅与第 '+(to+1)+' 幅画。');save();
  if(state.order.every((v,i)=>v===i))openPassage();
  else render('没有反应。')
 }
 function openPassage(){selected=dragFrom=null;ItemNotice.dismiss('没有反应。');ClinicAudio.unlock();transition('secret')}
 function finishRecord(){
  state.recordDone=true;state.draftAnswers=['Project Zero',fullGoal];
  ClinicAudio.unlock();action('还原了实验记录。','ch2-zero');recordItem();transition('solved');
 }
 function examine(slot){
  viewPainting(state.order[slot],slot);
 }
 function viewPainting(id,slot){
  const page=document.createElement('article');page.className='painting-detail';const img=new Image();img.src=art[id];img.alt=paintingNames[id];page.append(img);
  if(slot!==undefined)page.append(tool('移动这幅画',()=>{InventoryUI.closeReader();selected=slot;render()}));
  InventoryUI.read('画框 · '+paintingNames[id],page);
 }
 // Count quiet time in the scene itself. Reading a document or opening the
 // journal suspends hints, and a new interaction starts the idle interval over.
 let activity=0,renderVersion=0;
 const touched=()=>activity++;
 document.addEventListener('pointerdown',touched,true);
 document.addEventListener('keydown',touched,true);
 document.addEventListener('visibilitychange',touched);
 window.addEventListener('game:pause',touched);
 function available(){
  return !document.hidden&&!ClinicMap.visiting&&!ClinicMap.active&&!RoomExplore.reviewing&&!GameClock.paused&&!InventoryUI.active&&!InventoryUI.readerActive&&!DialogueJournal.active&&!StoryPrompt.active&&!NarrativeDialogue.active&&!Dispensary.active&&!ComputerScene.active;
 }
 function idle(ms,callback,resetOnActivity=true){
  const version=renderVersion;let quiet=0,lastActivity=activity;
  const check=()=>{
   if(version!==renderVersion)return;
   if(resetOnActivity&&lastActivity!==activity){lastActivity=activity;quiet=0}
   if(available())quiet+=250;
   if(quiet>=ms){callback();return}
   hintTimer=GameClock.setTimeout(check,250);
  };
  hintTimer=GameClock.setTimeout(check,250);
 }
 async function thought(id,text){
  await NarrativeDialogue.say({id:'ch2-hint-'+id,speaker:'player',text});
  await NarrativeDialogue.hide();
 }
 // Reuse the original thought without recording a second line or blocking the switch.
 function dismissLampHint(){
  if(NarrativeDialogue.held&&document.querySelector('#dialogue:is([data-entry="ch2-labArrival-1"],[data-entry="ch2-ink-1"])'))NarrativeDialogue.hide();
 }
 function waitForLamp(){
  const arrival=state.step==='lamp';
  const pending=()=>active&&!inHistoryReplay&&(arrival?!state.lit:
   state.lit&&state.seenLit&&!state.seenDark&&!state.inkLampOff&&!state.recordDone);
  if(!pending())return;
  const scene=arrival?'labArrival':'ink';
  const [speaker,text]=sequences[scene][1];
  const interval=8000,visibleFor=3500;
  function remind(){
   if(!pending())return;
   NarrativeDialogue.hold({id:'ch2-'+scene+'-1',speaker,text},{typeOnce:true});
   idle(visibleFor,()=>{
    dismissLampHint();
    if(pending())idle(interval-visibleFor,remind,false);
   },false);
  }
  idle(interval,remind,false);
 }
 // Use the same paper and dimmer as a real switch, without marking the dark ink as seen.
 async function revealInk(){
  if(!active||state.step!=='ink'||!state.lit||state.inkHintShown)return;
  state.inkHintShown=true;save();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)ClinicFoley.play('switch',.45);
  // A single 220 ms pulse, separate from the longer manual switch fades.
  root.classList.add('ink-peek','unlit-desk');
  await GameClock.wait(120);
  if(!root.classList.contains('ink-peek'))return;
  root.classList.remove('unlit-desk');
  await GameClock.wait(100);
  root.classList.remove('ink-peek');
 }
 function recordPaper(mode){
  const paper=document.createElement('article');paper.className='lab-paper ink-'+mode;
  paper.innerHTML='<header><h1>能力调试记录</h1></header><section><h2>研究项目</h2><p class="project-id"><span>Project</span> <span>Zero</span></p></section><section><h2>研究目标变更记录</h2><p class="ink-glyphs"></p></section><div class="lab-notes"><div class="former-goal"><h2>原研究目标</h2><p>能力控制</p></div><div><h2>变更说明</h2><p>经医疗管理部门批准，本项目将调整原有研究方向。后续实验不再以帮助患者控制特殊能力为主要目标。</p></div><div><h2>检测要求</h2><p>抑制作用可能掩盖患者的真实身体反应。除特殊能力外，分析仪还应检测患者的身体机能，并记录相关变化。</p></div></div><footer><b>研究室留存</b></footer>';
  const strips=['left','upper','upper','left','upper','left','upper','left','narrow','narrow','left','wide','upper'];
  const ink=paper.querySelector('.ink-glyphs');
  let group=ink;
  Array.from(ClinicText(fullGoal)).forEach((ch,i)=>{
   if(ClinicLanguage.en){
    if(ch===' '){ink.append(' ');group=ink;return}
    if(group===ink){group=document.createElement('span');group.className='ink-word';ink.append(group)}
   }
   const g=document.createElement('span');g.textContent=ch;g.className='glyph '+strips[i%strips.length];group.append(g);
  });
  const project=paper.querySelector('.project-id');project.textContent='';for(const ch of 'Project Zero'){const g=document.createElement('span');g.className='project-fragment';g.textContent=ch===' '?'\u00a0':ch;project.append(g)}
  return paper;
 }
 function formulary(){
  const paper=document.createElement('article');paper.className='lab-paper formula-sheet';
  paper.innerHTML='<header><h1>辅助原料配方</h1></header><dl><div><dt><img src="assets/cabinet-bottles/vitality.png" alt="活力药瓶"><span>活力<small>原料 05</small></span></dt><dd>3 mL</dd></div><div><dt><img src="assets/cabinet-bottles/senses.png" alt="感官增强药瓶"><span>感官增强<small>原料 04</small></span></dt><dd>1 mL</dd></div></dl><footer>★ 配制方法　 加热 → 装瓶 → 封装</footer>';return paper;
 }
 function overlay(paper){
  const wrap=document.createElement('div');wrap.className='lab-inspector';const controls=document.createElement('nav');controls.className='lab-actions';wrap.append(paper,controls);root.append(wrap);return controls;
 }
 function light(){
  state.lit=!state.lit;ClinicFoley.play('switch',.75);
  // Switching off in the room also ends the reminder, but doesn't reveal the dark ink.
  if(!state.lit&&state.seenLit&&!state.seenDark){
   state.inkLampOff=true;
   GameClock.clearTimeout(hintTimer);dismissLampHint();
  }
  action(state.lit?'打开了研究室的台灯。':'关闭了研究室的台灯。');save();
 }
 function observeInk(){
  if(state.lit)state.seenLit=true;else state.seenDark=true;save();
 }
 function lampInPaper(){
  light();const firstDark=!state.lit&&!state.seenDark;observeInk();
  transition(firstDark?'discovery':'record');
 }
 function inspectOldAnalyzer(){
  if(NarrativeDialogue.active)return;
  thought('old-analyzer','这台旧药剂分析仪积了好多灰……现在还不知道该怎么用。');
 }
 function reviewDesk(){
  const desk=document.createElement('div');desk.className='review-desk research-desk';
  const art=document.createElement('div');art.className='ch2-scenery';art.style.setProperty('--scene-art','url("'+overhead+'")');
  const pages=[recordPaper('full'),formulary()];
  for(const p of pages){p.classList.add('desk-document');p.tabIndex=0}
  deskGrain(art);desk.append(art,...pages);
  InventoryUI.read('实验记录与药方',desk,{type:'research-desk'});
 }
 function deskView(){
  const formula=['formula','learned'].includes(state.step);
  if(!root.querySelector('.desk-document')){
   const paper=recordPaper(state.recordDone?'full':'lit');
   paper.classList.add('desk-document');root.append(paper);
   if(!state.recordDone){
    const glow=recordPaper('dark');
    glow.classList.add('desk-document','ink-overlay');
    glow.setAttribute('aria-hidden','true');root.append(glow);
    paper.addEventListener('scroll',()=>{glow.scrollTop=paper.scrollTop});
   }
   const recipe=formulary();recipe.classList.add('desk-document');root.append(recipe);
  }
  const sheet=root.querySelector('.formula-sheet');
  sheet.querySelector('.desk-actions')?.remove();
  sheet.classList.toggle('unread-formula',!formula);
  const interactive=['papers','record','research','formula'].includes(state.step);
  if(!interactive)return;
  if(!state.recordDone)observeInk();
  if(state.step==='record'&&!state.recordDone){
   root.append(tool('放回桌上',()=>transition('papers')));
  }
  const lamp=point(state.lit?'关闭台灯':'打开台灯','overheadLamp',()=>{
   if(state.recordDone){light();render();return}
   lampInPaper();
  },false);lamp.classList.add('desk-lamp');lamp.title=state.lit?'关闭台灯':'打开台灯';
  const nav=document.createElement('nav');nav.className='desk-actions';
  if(state.recordDone)sheet.querySelector('dl').after(nav);
  else root.append(nav);
  if(!state.recordDone&&state.seenLit&&state.seenDark)nav.append(tool('整理记录',()=>{action('开始整理实验记录。');transition('answers')}));
  if(state.recordDone&&!formula){
   const view=tool('查看辅助原料配方',()=>{if(!state.lit)light();action('翻看了桌上的辅助原料药方。');transition('formula')});
   view.classList.add('view-formula');
   nav.append(view);
  }
  if(formula&&state.lit)nav.append(tool('收录药方',()=>{
   if(!state.recordDone||!state.lit)return;
   GameState.flags.labRecipes=state.recipes=true;recipeItem();action('获得了「活力」和「感官增强」药方。','ch2-formula');
   ItemNotice.show('活力与感官增强已收录至药方');ClinicAudio.unlock();transition('learned');
  }));
 }
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'').replace(/[標變為]/gu,c=>({標:'标',變:'变',為:'为'})[c]);
 function answers(){
  const form=document.createElement('form');form.className='lab-paper answer-sheet';
  form.innerHTML='<header><h1>整理实验记录</h1></header><label>研究项目名称<input name="project" autocomplete="off" required maxlength="80"></label><label>研究目标变更记录<input name="goal" autocomplete="off" required maxlength="100"></label><p class="answer-feedback" role="status"></p>';
  const fields=[...form.querySelectorAll('input')];fields.forEach((f,i)=>{f.value=state.draftAnswers[i]===fullGoal?ClinicText(fullGoal):state.draftAnswers[i];f.oninput=()=>{state.draftAnswers[i]=f.value;save()}});
  const nav=overlay(form);const submit=tool('整理记录',()=>form.requestSubmit());nav.append(tool('再看字迹',()=>transition('record')),submit);
  form.onsubmit=e=>{e.preventDefault();if(normalize(fields[0].value)!=='projectzero'||![fullGoal,normalize(EnglishText[fullGoal]),'eliminatemonsterpowers'].includes(normalize(fields[1].value))){
   form.querySelector('.answer-feedback').textContent='记录内容有误，请重新核对实验记录。';action('核对了实验记录，字迹尚未还原。');return}
   finishRecord();
  };fields[0].focus({preventScroll:true});
 }
 function clinicNode(stage){
  if(stage==='nextRoom'){backdrop(sideDoor);return}
  if(stage==='arrival'&&!state.line){PixelArt.warm('seaside/nox-right.png',nox);backdrop('assets/scene345/door-closed.png');ghost('at-door')}
  else if(stage==='crossing'){const n=ghost('through-wall');if(!state.line)n.style.opacity='0'}
  else if(!['title','nextRoom','done'].includes(stage)){
   const n=ghost();
   // 读档恰好落在玩家发言或记录病历时，也接上 Nox 上一句的表情。
   if(!n.dataset.mood&&stage!=='missing'&&(stage!=='arrival'||state.line>1))PatientEmotion.nox(n,sequences.arrival.at(-1)[1]);
  }
  if(['observe','medical','brew','dose','treated','crossing','nextRoom'].includes(stage)&&state.recorded&&stage!=='medical'&&stage!=='crossing'&&stage!=='treated')
   point('查看电脑病历','computer',()=>ComputerScene.open(),false);
 }
 function treatmentLines(){
  return state.dose.medicine==='stabilizer'?[['player','我会帮助你学会控制穿墙，减少环境对你的影响。'],['Nox','太好了，这样我就能慢慢学会控制它了。']]:
   [['player','这瓶药会降低你穿墙的能力，从根源上减少意外。'],['Nox','希望至少能让我安心工作吧。']];
 }
 async function machineReaction(){
  await MachineActivity.react(root.querySelector('.ch2-ghost'),'printer');
 }
 async function playLines(stage,lines){
  await SceneCurtain.whenVisible();
  if(!active||state.step!==stage)return;
  if(stage==='secret'){
   const door=root.querySelector('.secret-recess');
   const duration=2750;
   ClinicFoley.play('wood-door',.82);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const panels=[...door.querySelectorAll('.secret-panel')];
    // 两块墙板连画在同一条水平轨道上滑动。终点与读档、回看共用。
    await Promise.all(panels.map(panel=>GameClock.animate(panel,[
     {transform:'translateX(0)'},{transform:'translateX(var(--gallery-travel))'}
    ],{duration,easing:'cubic-bezier(.42,.07,.23,1)',fill:'forwards'}).finished));
   }else await GameClock.wait(duration);
   door.classList.add('opened');
   await GameClock.wait(850);
  }
  if(['ink','discovery','solved','galleryArrival','learned'].includes(stage))await GameClock.wait(1850);
  for(;state.line<lines.length;state.line++){
   const [speaker,text,effect]=lines[state.line];save();
   if(stage==='galleryArrival'&&state.line===1&&!state.noticedFrames){
    await NarrativeDialogue.hide();
    await noticeFrames();
    if(!active||state.step!==stage)return;
   }
   if(effect==='sit'){
    const entering=root.querySelector('.ch2-ghost.at-door');
    if(entering)await drift([{opacity:1},{opacity:0,transform:'translate(-8%,2%)'}],360);
    const seated=ghost();if(entering)seated.style.opacity='0';
    await PatientEmotion.nox(seated,text);if(!seated.isConnected)return;
    if(entering){
     await NarrativeDialogue.hide();
     await SceneCurtain.transition(()=>backdrop(null));
    }else backdrop(null);
    if(entering)await drift([{opacity:0,transform:'translate(5%,1%)'},{opacity:1,transform:'none'}],480);
    await machineReaction();
   }
   if(speaker==='Nox'&&effect!=='sit')await PatientEmotion.nox(root.querySelector('.ch2-ghost'),text);
   if(effect==='vanish'){
    PixelArt.warm('seaside/nox-left.png');
    const profile=ghost(),ready=PixelArt.prepare('seaside/nox-side.png');
    await NarrativeDialogue.hide();await machineReaction();
    const url=await ready;if(!profile.isConnected)return;
    profile.src=url;
    const distance=root.clientWidth*.25;
    await drift([{opacity:1},{opacity:.7,transform:'translate('+distance*.65+'px,-4%)',offset:.7},{opacity:0,transform:'translate('+distance+'px,-4%)'}],1100);
    await GameClock.wait(1000);
   }
   if(effect==='return'){
    await NarrativeDialogue.hide();
    await Promise.all([GameClock.wait(650),PixelArt.prepare('seaside/nox-left.png')]);
    ghost('through-wall');
    await drift([{opacity:0,transform:'translate(11.11%,-4%)'},{opacity:1,transform:'none'}],700);
    ClinicFoley.play('sneeze');
   }

   if(effect==='flicker'){await NarrativeDialogue.hide();await revealInk();if(!active||state.step!==stage)return}
   await NarrativeDialogue.say({id:'ch2-'+stage+'-'+state.line,speaker,text});
  }
  if(stage==='crossing')await drift([{opacity:1},{opacity:0,transform:'translate(14%,-5%)'}],650);
  await NarrativeDialogue.hide();
  if(stage==='treated')action('已保存 Nox 的病历和官方和谐指数。','ch2-nox-filed');
  if(stage==='treated')await GameClock.wait(700);
  if(stage==='solved'&&!state.lit)light();
  transition(after[stage]);
 }
 function report(){
  if(state.step==='medical')SceneTask.hide();
  const sections=[{title:'患者自述',text:'我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。',quote:true}];
  if(state.dose)sections.push({title:'给药记录 · 和谐指数 '+state.dose.harmony,text:(state.dose.medicine==='stabilizer'?'稳定':'抑制')+' 3 mL ＋ 适应 2 mL。'+TreatmentRatings.chart(state.dose)});
  const page=PatientReport.visit({name:'Nox',species:'幽灵',portrait:nox,time:VisitRecords.dates[2],symptoms,sections});
  if(!state.recorded){state.recorded=true;save();PatientReport.typeSymptoms(page.querySelector('.symptoms-line'))}
  return page;
 }
 function warmNext(step){
  switch(step){
   case 'title':PixelArt.warm('assets/scene345/door-closed.png','seaside/nox-right.png',nox);break;
   case 'arrival':PixelArt.warm('seaside/nox-worried.png','chapter2-art/nox-smiling-full.png');break;
   case 'treated':case 'missing':PixelArt.warm('seaside/nox-side.png','seaside/nox-left.png',sideDoor,galleryRoom,...art);break;
   // The paintings total about 15 MB. Start during Nox's dialogue, door first.
   case 'crossing':PixelArt.warm(sideDoor,galleryRoom,...art);break;
   case 'nextRoom':PixelArt.warm(galleryRoom,...art);break;
   case 'galleryArrival':case 'frames':
   case 'secret':case 'entrance':PixelArt.warm(...ResearchRoom.assets());break;
   case 'labArrival':case 'lamp':Dispensary.prepareBottles(5,4);PixelArt.warm(overhead);break;
   case 'paperDiscovery':case 'papers':PixelArt.warm(overhead);break;
   case 'learned':case 'appointment':case 'notice':Chapter3.warmVisit(3);break;
   default:Clinic.warmFor(step);
  }
 }
 function roomFor(step){
  if(['research','ink','discovery','record','answers','solved','formula','learned'].includes(step))return 'desk';
  if(['labArrival','darkness','lamp','paperDiscovery','papers','appointment','notice'].includes(step))return 'lab';
  return '';
 }
 function render(message,{deferDialogue=false}={}){
  const seated=['diagnosis','observe','medical','brew','dose','treated','missing'].includes(state.step)&&root.querySelector('.ch2-ghost.seated');
  VisitAppointment.clear();renderVersion++;GameClock.clearTimeout(hintTimer);dismissLampHint();SceneTask.hide();
  // 对话时保留幽灵节点。开关灯时保留已解码的同一张画和静物，不先闪出空场景。
  // Keep the open wall and its textures mounted while the last line fades out.
  const pictures=new Map(Array.from(root.querySelectorAll('.gallery-frame img'),img=>[img.getAttribute('src'),img]));
  const keepWall=state.step==='entrance'&&root.dataset.step==='secret'&&root.querySelector('.secret-recess.opened');
  const lab=roomFor(state.step),keep=seated||(lab&&root.querySelector('.ch2-scenery[data-room="'+lab+'"]'));
  // Retain the scroll position and both ink layers while the lamp changes.
  const reading=lab==='desk';
  const keepPages=reading&&root.querySelector(state.recordDone?'.desk-document.ink-full':'.desk-document.ink-lit');
  if(keepWall){keepWall.querySelectorAll("button").forEach(b=>b.disabled=false)}
  else if(keep){
   for(const child of Array.from(root.children)){
    if(child===keep||keepPages&&child.classList.contains('desk-document'))continue;
    child.remove();
   }
  }
  else root.replaceChildren();
  root.className=reading?'research-desk':'';root.hidden=false;
  root.classList.toggle('unlit-desk',lab==='desk'&&!state.lit);
  if(state.step==='darkness')state.step='lamp';
  const documentView=false;
  const host=documentView?document.body:document.querySelector('#scene');
  if(root.parentNode!==host)host.append(root);
  root.classList.toggle('document-view',documentView);
  const s=state.step;root.dataset.step=s;root.style.backgroundImage='none';
  warmNext(s);
  const gallery=['galleryArrival','frames','secret','entrance'].includes(s);
  // 这条路线单向推进，回放和旧档只按当前剧情可达的最远房间绘图。
  state.mapSeen={clinic:true};
  if(gallery||lab||s==='done')state.mapSeen.gallery=true;
  if(lab||s==='done')state.mapSeen.lab=true;
  if(!['observe','medical','brew','nextRoom','frames','entrance','lamp','papers','appointment'].includes(s))window.ClinicMap?.hide();
  else window.ClinicMap?.show({current:gallery?'gallery':lab?'lab':'clinic',door:s==='nextRoom',discovered:state.mapSeen});
  if(gallery){if(!keepWall)pictureWall(pictures)}
  else if(lab)backdrop(lab==='desk'?overhead:litRoom);
  else clinicNode(s);
  if(reading)deskView();
  if(['labArrival','lamp','papers','appointment'].includes(s))point('旧药剂分析仪','lab',inspectOldAnalyzer,false);
  if(['observe','medical','brew'].includes(s))point('检测治疗留样','medicine_analyzer',()=>AnalyzerScene.open(),false);
  if(sequences[s]||s==='treated'){if(!deferDialogue)playLines(s,sequences[s]||treatmentLines());return}
  switch(s){
   case 'title':SceneCurtain.title('第二章',async()=>{
    await Promise.all(['assets/scene345/door-closed.png','seaside/nox-right.png'].map(src=>PixelArt.prepare(src)));
    if(!active||state.step!=='title')return;
    state.step='arrival';state.line=0;state.pageId=null;save();render(null,{deferDialogue:true});
   },{delayBefore:2400}).then(()=>{if(active&&state.step==='arrival')playLines('arrival',sequences.arrival)});break;
   case 'observe':transition('medical');break;
   case 'medical':
    cue('点击电脑打开病历，记录本次症状。');point('打开电脑','computer',()=>ComputerScene.open());break;
   case 'brew':
    idle(2000,()=>cue('根据本次症状，在配药柜中配制药剂。'));
    point('打开配药柜','dispensary',()=>{GameClock.clearTimeout(hintTimer);Dispensary.open()});break;
   case 'dose':break;
   case 'nextRoom':
    point('前往隔壁房间','door',()=>{action('前往隔壁房间。');roomTravel('galleryArrival')},false);
    idle(8000,()=>cue('前往隔壁房间。'));break;
   case 'frames':
    if(message)ItemNotice.show(message);
    break;
   case 'entrance':
    point('进入隐藏研究室','entrance',()=>openLabDoor(root,()=>{action('穿过画后的暗道，走进了隐藏研究室。');roomTravel('labArrival')}),false);
    idle(9000,()=>cue('画后露出了一条通道。'));break;
   case 'lamp':
    point('台灯','lamp',()=>{if(!state.lit)light();transition('paperDiscovery')},false);
    waitForLamp();
    break;
   case 'papers':
    waitForLamp();
    point('开关台灯','lamp',()=>{light();backdrop(litRoom)},false);
    point('查看桌上的两张纸','papers',async()=>{
     const v=renderVersion;
     await PixelArt.prepare(overhead,'high');
     if(v!==renderVersion||!active||GameClock.paused)return;
     const viewed=state.seenIntro&&(state.lit?state.seenLit:state.seenDark);
     state.seenIntro=true;observeInk();action('查看了桌上的实验记录。');transition(viewed?'record':state.lit?'ink':'discovery');
    },true);break;
   case 'research':
    idle(2000,()=>thought('research-2','记录旁边还压着一份辅助原料配方。'));
    break;
   case 'record':waitForLamp();break;
   case 'answers':answers();break;
   case 'formula':break;
   case 'appointment':case 'notice':
    VisitAppointment.deliver(3,()=>transition('done'));
    if(s==='notice'){state.step='appointment';root.dataset.step=state.step;VisitAppointment.open()} // Older saves had already opened the appointment.
    break;
   case 'done':{if(window.Chapter3){active=false;root.hidden=true;document.body.classList.remove('in-chapter-two');Chapter3.start({origin:bookmark()})}break}
  }
  if(['medical','brew'].includes(s))RoomExplore.clinic(root);
  if(s==='appointment')RoomExplore.lab(root,state.lit);
 }
 async function start({resume=false,origin=null,checkpoint=null,quietEntry=false,entryTitleShown=false}={}){
  if(active)return;
  active=true;booting=true;
  Clinic.prepare();
  state=checkpoint?{...initial(),...checkpoint}:(resume&&saved())||initial();if(entryTitleShown&&state.step==='title')state.step='arrival';document.body.classList.add('in-chapter-two');
  document.querySelector('#title-screen').hidden=true;document.querySelector('#scene-curtain').hidden=true;
  InventoryUI.fade(1,0);
  if(origin)await Chapter1.restore(origin,{handoff:true});
  else if(preview){
   const flags={introComplete:true,guideCollected:true,registerCollected:true,basicRead:true,oldGuideCollected:true};
   await Chapter1.restore({name:state.name||'药剂师',flags,historyVersion:2,journal:[],stage:'scene8_complete'},{handoff:true});
   if(!state.name)await NameEntry.open();
  }
  if(resume&&state.pageId)NarrativeDialogue.resumeAt(state.pageId);
  if(resume)DialogueJournal.restore({...state,flags:GameState.flags,historyVersion:2});
  Object.assign(GameState.flags,{registerCollected:true,registerRead:true,guideCollected:true,basicRead:true,oldGuideCollected:true,cabinetUnlocked:true,reportFiled:true,labRecipes:!!state.recipes});
  GameState.setStage('chapter2');
  if(state.dose){state.dose=sealDose(TreatmentRatings.restore(state.dose));GameState.treatmentRecords.Nox=[state.dose]}
  GameState.restoring=true;
  try{if(state.recordDone)recordItem();if(state.recipes)recipeItem()}finally{GameState.restoring=false}
  document.querySelector('main').inert=false;booting=false;
  Dispensary.secondRound(state.brew);save();
  if(!resume&&!checkpoint)window.GameSaves?.chapterEntry(2);
  suppressCue=quietEntry;render();suppressCue=false;
 }
 function give(dose){
  const base=dose.medicine==='stabilizer'?1:dose.medicine==='suppressant'?2:0;
  if(state.dose||state.step!=='dose'||dose.round!==2||dose.patient!=='Nox'||!base||dose.harmony!==TreatmentRatings.score(2,dose.medicine)||!(dose.sealed??dose.cooled)||
     !['完成','跳'].includes(dose.heat)||dose.formula.length!==2||!dose.formula.some(t=>t.id===base&&t.ml===3)||!dose.formula.some(t=>t.id===8&&t.ml===2))return;
  state.dose=sealDose(dose);GameState.treatmentRecords.Nox=[state.dose];
  action('将调配好的药剂交给了 Nox。','dose-second');transition('treated');
 }
 window.addEventListener('narrative:line',({detail})=>{
  if(active&&detail.id?.startsWith('ch2-')){state.pageId=detail.id;save()}
 });
 window.addEventListener('journal:record',e=>{if(e.detail?.changed!==false)save()});window.addEventListener('pagehide',save);
 window.addEventListener('computer-closed',()=>{if(active&&state.step==='medical'&&state.recorded)transition('diagnosis')});
 function bookmark(){
  const {step,line,order,lit,seenIntro,seenLit,seenDark,inkHintShown,inkLampOff,recorded,recordDone,recipes,draftAnswers,dose}=state;
  return {step,line,order:[...order],lit,seenIntro,seenLit,seenDark,inkHintShown,inkLampOff,recorded,recordDone,recipes,draftAnswers:[...draftAnswers],dose,mapSeen:{...state.mapSeen}};
 }
 async function revisitThought(row){
  if(NarrativeDialogue.active)return;
  renderVersion++;GameClock.clearTimeout(hintTimer);
  await NarrativeDialogue.say({id:row.id,speaker:'player',text:row.text});
  await NarrativeDialogue.hide();
  if(state.step==='research'){
   idle(10000,()=>cue('也许该翻看另一张纸了。'));
  }
  else if(state.step==='record')render();
 }
 function reopenPainting(name){
  const slot=state.order.indexOf(paintingNames.indexOf(name));if(slot>=0)examine(slot);
 }
 return {labAnalyzer,bookmark,reopenPainting,revisitThought,preview,saved,start,save,report,give,awaitDose:()=>transition('dose'),remix:()=>transition('brew'),
  galleryRevisit,openLabDoor,reviewDesk,recordItem,readFormula:()=>InventoryUI.read('辅助原料配方',formulary(),{type:'lab-archive'}),
  get paintings(){return art.map((src,i)=>({src,name:paintingNames[i]}))},
  get recordAnswers(){return ['Project Zero',ClinicText(fullGoal)]},
  get intakeRead(){return !!state?.recorded},
  get recordDone(){return state?.recordDone},
  get galleryArt(){return [galleryRoom,...art]},
  clear:()=>{try{StoryStorage.removeItem(key)}catch{}},stop:()=>{active=false;renderVersion++;GameClock.clearTimeout(hintTimer);dismissLampHint();root.hidden=true;document.body.classList.remove('in-chapter-two')},get active(){return active},get dose(){return state?.dose},get step(){return state?.step}};
})();
