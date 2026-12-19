// 任务热点优先。回访只使用本次存档已经取得的物品和记录。
window.RoomExplore=(()=>{
 const names={filing_cabinet:'打开档案柜',medicine_register:'查看药剂登记表',dispensary:'查阅配药柜',computer:'查阅电脑',printer:'查看打印的病历',medicine_analyzer:'检测治疗留样'};
 const layers={computer:'computer-scene',medicine_register:'register-scene',dispensary:'dispensary',filing_cabinet:'cabinet-scene'};
 const acquired=id=>GameState.inventory.find(item=>item.id===id);
 function known(id){
  const f=GameState.flags;
  switch(id){
   case 'computer':return f.emailOpened||f.guideCollected||VisitAppointment.hasVisit||['c4-returnAppointment','c4-lastAppointment'].includes(window.Chapter3?.step);
   case 'medicine_register':return f.registerCollected||f.registerRead;
   case 'filing_cabinet':return f.cabinetUnlocked;
   case 'dispensary':return f.basicRead;
   case 'printer':return !!GameState.sample&&(f.reportCollected||f.reportFiled);
   case 'medicine_analyzer':return true;
   default:return false;
  }
 }
 // 把同一个特写临时放到地图的顶层，保留原位置、监听器和焦点。
 let review=null;
 function openLayer(id,open){
  const layer=document.getElementById(layers[id]);
  if(!layer.hidden||review)return;
  const focus=document.activeElement;
  let shell,anchor;
  if(ClinicMap.visiting){
   anchor=document.createComment('revisit');layer.before(anchor);
   shell=document.createElement('dialog');shell.className='revisit-shell';
   shell.oncancel=e=>e.preventDefault();document.body.append(shell);shell.append(layer);shell.showModal();
  }
  function finish(){
   if(!layer.hidden)return;
   observer.disconnect();review=null;
   if(shell){anchor.replaceWith(layer);shell.close();shell.remove()}
   if(focus?.isConnected)focus.focus({preventScroll:true});
  }
  const observer=new MutationObserver(finish);
  observer.observe(layer,{attributes:true,attributeFilter:['hidden']});review=id;
  try{open()}finally{finish()}
 }
 function inspect(id){
  if(!known(id)||GameClock.paused||review)return;
  SceneTask.hide();
  switch(id){
   case 'medicine_register':return openLayer(id,()=>RegisterScene.open());
   case 'filing_cabinet':return openLayer(id,()=>CabinetScene.open());
   case 'computer':return openLayer(id,()=>ComputerScene.browse());
   case 'dispensary':return openLayer(id,()=>Dispensary.browse());
   case 'printer':return InventoryUI.readReport();
   case 'medicine_analyzer':return AnalyzerScene.open();
  }
 }
 function point(root,id,label,fn){
  if(root.querySelector('[data-trace="'+id+'"]'))return;
  const button=document.createElement('button');
  button.type='button';button.className='revisit-point';button.setAttribute('aria-label',label);
  button.onclick=()=>{
   if(GameClock.paused||ClinicMap.travelling||review||InventoryUI.readerActive||InventoryUI.active||NarrativeDialogue.active||StoryPrompt.active||document.querySelector('#scene-curtain:not([hidden])'))return;
   SceneTask.hide();fn();
  };
  root.append(button);
  if(id==='hatch')ResearchRoom.place(button,{...ResearchRoom.hatch,z:6});
  else SceneTrace.light(root,button,id,false);
 }
 function clinic(root){
  for(const [id,label] of Object.entries(names))if(known(id))point(root,id,label,()=>inspect(id));
 }
 function files(title,entries){
  entries=entries.filter(Boolean);
  if(entries.length===1)return entries[0].inspect();
  const paper=document.createElement('article');paper.className='item-paper assay';
  const h=document.createElement('h1');h.textContent=title;paper.append(h);
  if(!entries.length){
   const note=document.createElement('p');note.textContent='这台旧药剂分析仪积了好多灰……现在还不知道该怎么用。';paper.append(note);
  }
  const controls=document.createElement('div');controls.className='assay-samples';
  for(const item of entries){
   const b=document.createElement('button');b.type='button';b.textContent=item.name;
   b.onclick=()=>{InventoryUI.closeReader();item.inspect()};controls.append(b);
  }
  paper.append(controls);InventoryUI.read(title,paper);
 }
 function lab(root,lit=true){
  const scene=root.querySelector('.ch2-scenery');
  if(!scene&&!root.querySelector('.lamp-shade')){
   const shade=document.createElement('div');shade.className='lamp-shade';root.append(shade);
  }
  function illuminate(on){
   if(scene){
    scene.classList.toggle('clutter-dark-room',!on);
    scene.classList.toggle('research-lamp-on',on);
   }else root.classList.toggle('revisit-dark',!on);
  }
  illuminate(lit);
  point(root,'lamp','开关台灯',()=>{lit=!lit;illuminate(lit);ClinicFoley.play('switch',.75)});
  if(GameState.flags.labRecipes)point(root,'papers','查看桌上的两张纸',()=>files('实验记录与药方',[
   acquired('zero_record'),{name:'辅助原料配方',inspect:Chapter2.readFormula}
  ]));
  point(root,'lab','查看旧药剂分析仪',()=>files('旧药剂分析仪',[
   acquired('third-old-report'),GameState.flags.extendedRecipes&&{name:'配方资料',inspect:()=>Dispensary.recipe()}
  ]));
 }
 function basement(root){
  const docs=GameState.inventory.filter(x=>x.id.startsWith('zero-')&&x.inspect);
  if(docs.length)point(root,'record','查阅 000 号病历本',()=>files('000 号病历本',docs));
  if(Chapter3.hasZeroSample)point(root,'sample','查看历史留样',()=>InventoryUI.read('零号历史留样',Chapter4.sampleCard(),{type:'zero-sample'}));
 }
 function visit(root,room,seen,travel){
  if(room==='clinic')clinic(root);
  if(room==='gallery'&&seen.lab)point(root,'entrance','进入隐藏研究室',()=>Chapter2.openLabDoor(root,()=>travel('lab')));
  if(room==='lab'){
   lab(root);
   if(seen.basement)point(root,'hatch','进入地下室',()=>travel('basement'));
  }
  if(room==='basement')basement(root);
 }
 return {known,inspect,clinic,lab,basement,visit,get reviewing(){return !!review}};
})();
