// Map contents come from the active checkpoint, never from a later save or global unlock.
window.ClinicMap=(()=>{
 const names={clinic:'诊疗室',gallery:'隔壁房间',lab:'隐藏研究室',basement:'地下室'};
 const trigger=document.createElement('button');trigger.id='clinic-map-button';trigger.className='ch2-button';trigger.textContent='地图';trigger.title='地图';trigger.hidden=true;trigger.setAttribute('aria-label','打开诊所地图');document.body.append(trigger);
 const modal=document.createElement('dialog');modal.id='clinic-map';modal.setAttribute('aria-labelledby','clinic-map-title');document.body.append(modal);
 let routes=null,excursion=null,mapFocus=null,travelling=false;
 function current(){return excursion?.room||routes?.current||'clinic'}
 function known(){const seen={clinic:true,...routes?.discovered};if(routes?.current)seen[routes.current]=true;return seen}
 function endVisit(){if(!excursion)return;excursion.dialog.close();excursion.dialog.remove();excursion=null;}
 function hide(){if(modal.open)modal.close();endVisit();trigger.hidden=true;routes=null}
 function blocked(){
  return !!document.querySelector('main[inert],dialog[open],#inventory-panel:popover-open,#menu-actions:not([hidden]),#title-screen:not([hidden]),#scene-curtain:not([hidden]),#dialogue:not([hidden]),#dispensary:not([hidden]),#dose-decision:not([hidden]),#register-scene:not([hidden]),#computer-scene:not([hidden]),#cabinet-scene:not([hidden]),.corner-back:popover-open');
 }
 function sync(){
  const hidden=!routes||travelling||blocked();
  if(trigger.hidden!==hidden)trigger.hidden=hidden;
 }
 function show(options){if(excursion)endVisit();routes={...options,discovered:{clinic:true,...options.discovered}};sync();trigger.classList.toggle('map-needed',options.current==='clinic'&&!!options.travel)}
 function close(){modal.close();mapFocus?.focus({preventScroll:true})}
 function roomArt(room){
  if(room==='gallery')return Chapter2.galleryArt;
  if(room==='lab')return ResearchRoom.assets(known().basement);
  if(room==='basement')return [Chapter4.basementArt];
  return [document.querySelector('#background').getAttribute('src')];
 }
 function visit(room){
  if(!routes||!known()[room]||(room===current()&&!routes.door))return;
  endVisit();SceneTask.hide();
  const dialog=document.createElement('dialog');dialog.className='map-room-visit';dialog.setAttribute('aria-label',names[room]);
  const plane=document.createElement('div');plane.className='map-visit-frame map-'+room;dialog.append(plane);
  const art=new Image();art.src=roomArt(room)[0];art.alt=names[room];art.className='map-visit-scenery';art.dataset.room=room;plane.append(art);
  if(room==='gallery')plane.append(Chapter2.galleryRevisit());
  if(room==='lab')ResearchRoom.decorate(plane,known().basement);
  if(room==='clinic'){
   // 静态诊室原画含占位数字。回访取当前滚轮，不沿用占位锁。
   const lock=document.querySelector('#room-unified-lock').cloneNode(true);
   lock.removeAttribute('id');lock.classList.add('map-cabinet-lock');plane.append(lock);
  }
  // 只在等待玩家操作的节点开放地图。原场景由模态框隔离，回访中的特写仍可播放。
  RoomExplore.visit(plane,room,known(),travel);
  const nav=document.createElement('nav');nav.innerHTML='<button type="button" class="ch2-button" data-open-map aria-label="打开诊所地图">地图</button><span></span><button type="button" class="ch2-button" data-return>返回'+names[routes.current]+'</button>';if(routes.door)nav.querySelector('[data-return]').textContent='返回门前';nav.querySelector('span').textContent=names[room];dialog.append(nav);document.body.append(dialog);
  excursion={room,dialog};dialog.showModal();
  nav.querySelector('[data-open-map]').onclick=open;nav.querySelector('[data-return]').onclick=returnVisit;dialog.oncancel=e=>{e.preventDefault();returnVisit()};
 }
 // 地图回访位于顶层。旧房间和遮幕同步淡出，遮幕不透明后再切换，
 // 否则切换两个回访地点时会在中间露出剧情所在的第三个房间。
 async function roomFade(change,room){
  if(travelling)return;
  travelling=true;sync();
  const ready=Promise.all((room?roomArt(room):[]).filter(Boolean).map(src=>PixelArt.prepare(src)));
  const old=excursion?.dialog;
  const outgoing=old&&SceneMotion.exit(old,()=>old.style.opacity='0');
  try{
   await SceneCurtain.cover(async()=>{
    await Promise.all([ready,outgoing]);endVisit();
    if(change)await change();
    else if(room){visit(room);if(excursion)SceneMotion.enter(excursion.dialog)}
   });
  }finally{travelling=false;sync()}
 }
 function returnVisit(){if(!travelling)roomFade().then(()=>trigger.focus({preventScroll:true}))}
 function travel(room){
  if(travelling||!known()[room]||RoomExplore.reviewing||InventoryUI.readerActive)return;
  const here=current();if(room===here&&(!routes.door||excursion)){close();return}
  const callback=room==='clinic'?routes.back:room==='lab'?routes.travel:room==='gallery'?routes.gallery:routes.underground;
  if(modal.open)close();
  if(room===routes.current&&!routes.door){returnVisit();return}
  roomFade(typeof callback==='function'?callback:null,room);
 }
 function open(){
  if(!routes||travelling||RoomExplore.reviewing||InventoryUI.readerActive||(!excursion&&(blocked()||GameClock.paused||NarrativeDialogue.active||window.StoryPrompt?.active)))return;
  SceneTask.hide();mapFocus=document.activeElement;
  const seen=known(),here=current(),art=ClinicMapArt;
  const level=seen.basement?5:routes.stairs?4:seen.lab?3:seen.gallery?2:1;
  modal.dataset.level=level;
  const vb=seen.basement?'0 0 1028 742':seen.gallery?'0 0 1028 486':'3 0 406 451';
  const rooms=['clinic','gallery','lab','basement'].filter(id=>seen[id]);
  let drawing=art.defs+art.corridor(seen);
  for(const room of rooms){drawing+=`<g class="map-room${room===here?' current-room':''}" role="button" tabindex="0" data-room="${room}" aria-label="${names[room]}${room===here?'，当前位置':'，已探索'}" aria-current="${room===here?'location':'false'}">${art.rooms[room]}${room==='lab'&&routes.stairs?art.stairs():''}</g>`}
  drawing+=art.door(206)+(seen.gallery?art.door(822):'')+(seen.lab&&seen.gallery?art.passage:'')+(seen.lab&&(routes.stairs||seen.basement)?art.door(478):'');
  if(seen.basement)drawing+=art.connection();drawing+=art.marker(here);
  modal.innerHTML='<i class="map-corner corner-nw" aria-hidden="true"></i><i class="map-corner corner-ne" aria-hidden="true"></i><i class="map-corner corner-sw" aria-hidden="true"></i><i class="map-corner corner-se" aria-hidden="true"></i><header class="map-heading"><div><small>能力调适诊所</small><h1 id="clinic-map-title">诊所平面图</h1></div><button type="button" class="ch2-button map-close" aria-label="关闭地图">返回</button></header><div class="clinic-floorplan"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" aria-label="已探索房间与通道">'+drawing+'</svg></div><footer><span class="map-current"><i aria-hidden="true">◆</i> 当前位置 · '+names[here]+'</span><span>点击房间前往 · 仅显示已探索区域</span></footer>';
  modal.querySelector('.map-close').onclick=close;
  modal.querySelectorAll('[data-room]').forEach(room=>{
   const id=room.dataset.room;
   if(id!==here)PixelArt.onIntent(room,()=>modal.open&&known()[id]?roomArt(id):[]);
   room.onclick=()=>travel(room.dataset.room);room.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();travel(room.dataset.room)}}});
  if(!modal.open)modal.showModal();modal.querySelector('.map-close').focus({preventScroll:true});
 }
 // Earlier chapters show a clinic-only plan. Story gates still govern actual exploration.
 function firstChapter(){if(window.Chapter2?.active||window.Chapter3?.active)return;if(GameState.stage==='intro'||document.querySelector('#title-screen:not([hidden])')){hide();return}show({current:'clinic',discovered:{clinic:true}})}
 window.addEventListener('chapter:stage',firstChapter);window.addEventListener('statechange',()=>{if(!routes)firstChapter()});
 trigger.onclick=open;modal.addEventListener('cancel',e=>{e.preventDefault();close()});
 return {show,hide,open,sync,get active(){return modal.open},get travelling(){return travelling},get visiting(){return excursion?.room},get discovered(){return {...known()}}};
})();
