// Map contents come from the active checkpoint, never from a later save or global unlock.
window.ClinicMap=(()=>{
 const names={clinic:'诊疗室',gallery:'隔壁房间',lab:'隐藏房间1',basement:'隐藏房间2'};
 const trigger=document.createElement('button');trigger.id='clinic-map-button';trigger.className='ch2-button';trigger.textContent='地图';trigger.hidden=true;trigger.setAttribute('aria-label','打开诊所地图');document.body.append(trigger);
 const modal=document.createElement('dialog');modal.id='clinic-map';modal.setAttribute('aria-labelledby','clinic-map-title');document.body.append(modal);
 let routes=null,excursion=null,pauseOwned=false,mapFocus=null,travelling=false;
 function current(){return excursion?.room||routes?.current||'clinic'}
 function known(){const seen={clinic:true,...routes?.discovered};if(routes?.current)seen[routes.current]=true;return seen}
 function endVisit(){if(!excursion)return;excursion.dialog.close();excursion.dialog.remove();excursion=null;if(pauseOwned){pauseOwned=false;GameClock.resume()}}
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
  if(room==='lab')return [known().basement?'chapter2-art/floor-cleared-v4.png':'chapter2-art/lab-clutter-v6.png'];
  if(room==='basement')return [Chapter4.basementArt];
  return [document.querySelector('#background').getAttribute('src')];
 }
 function visit(room){
  if(!routes||!known()[room]||room===current())return;
  endVisit();SceneTask.hide();
  const dialog=document.createElement('dialog');dialog.className='map-room-visit';dialog.setAttribute('aria-label',names[room]);
  const [source,...paintings]=roomArt(room);
  const art=new Image();art.src=source;art.alt=names[room];art.className='map-visit-scenery';art.dataset.room=room;dialog.append(art);
  if(room==='gallery'){const wall=document.createElement('div');wall.className='map-visit-paintings';for(const painting of paintings){const frame=document.createElement('div'),img=new Image();img.src=painting;img.alt='已整理的画作';frame.append(img);wall.append(frame)}dialog.append(wall)}
  const nav=document.createElement('nav');nav.innerHTML='<button type="button" class="ch2-button" data-open-map>地图</button><span></span><button type="button" class="ch2-button" data-return>返回'+names[routes.current]+'</button>';nav.querySelector('span').textContent=names[room];dialog.append(nav);document.body.append(dialog);
  pauseOwned=!GameClock.paused;if(pauseOwned)GameClock.pause({keepMusic:true});excursion={room,dialog};dialog.showModal();
  nav.querySelector('[data-open-map]').onclick=open;nav.querySelector('[data-return]').onclick=returnVisit;dialog.oncancel=e=>{e.preventDefault();returnVisit()};
 }
 async function roomFade(change){
  if(travelling)return;travelling=true;
  // A top-layer visit dialog must not cover the transition; fade its own layer first.
  if(excursion){if(pauseOwned){pauseOwned=false;GameClock.resume()}await SceneMotion.exit(excursion.dialog,()=>endVisit())}
  try{await SceneCurtain.cover(change)}finally{travelling=false;sync()}
 }
 function returnVisit(){roomFade(()=>{}).then(()=>trigger.focus({preventScroll:true}))}
 function travel(room){
  if(travelling||!known()[room])return;
  const here=current();if(room===here){close();return}
  const callback=room==='clinic'?routes.back:room==='lab'?routes.travel:room==='gallery'?routes.gallery:routes.underground;
  close();
  if(room===routes.current){returnVisit();return}
  if(typeof callback==='function'){roomFade(callback);return}
  // Passive revisits fade their own top-layer scene before pausing simulation.
  roomFade(()=>{}).then(()=>{visit(room);if(excursion){if(pauseOwned){pauseOwned=false;GameClock.resume()}SceneMotion.enter(excursion.dialog);GameClock.setTimeout(()=>{if(excursion&&!GameClock.paused){pauseOwned=true;GameClock.pause({keepMusic:true})}},SceneMotion.duration)}});
 }

 function open(){
  if(!routes||travelling||(!excursion&&(blocked()||GameClock.paused||NarrativeDialogue.active||window.StoryPrompt?.active)))return;
  SceneTask.hide();mapFocus=document.activeElement;
  const seen=known(),here=current(),art=ClinicMapArt;
  const level=seen.basement?5:routes.stairs?4:seen.lab?3:seen.gallery?2:1;
  modal.dataset.level=level;
  const vb=seen.basement?'20 30 960 805':seen.gallery?'20 30 960 580':'25 30 405 550';
  const rooms=['clinic','gallery','lab','basement'].filter(id=>seen[id]);
  let drawing=art.defs+art.corridor(seen);
  for(const room of rooms){drawing+=`<g class="map-room${room===here?' current-room':''}" role="button" tabindex="0" data-room="${room}" aria-label="${names[room]}${room===here?'，当前位置':'，已探索'}" aria-current="${room===here?'location':'false'}">${art.rooms[room]}${room==='lab'&&routes.stairs?art.stairs():''}</g>`}
  drawing+=art.door(222)+(seen.gallery?art.door(751):'')+(seen.lab?art.door(480):'');
  if(seen.basement)drawing+=art.connection();drawing+=art.marker(here);
  modal.innerHTML='<i class="map-corner corner-nw" aria-hidden="true"></i><i class="map-corner corner-ne" aria-hidden="true"></i><i class="map-corner corner-sw" aria-hidden="true"></i><i class="map-corner corner-se" aria-hidden="true"></i><header class="map-heading"><div><small>能力调适诊所</small><h1 id="clinic-map-title">诊所平面图</h1></div><button type="button" class="ch2-button map-close" aria-label="关闭地图">返回</button></header><div class="clinic-floorplan"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" aria-label="已探索房间与通道">'+drawing+'</svg></div><footer><span class="map-current"><i aria-hidden="true">▲</i> 当前位置 · '+names[here]+'</span><span>点击房间前往 · 仅显示已探索区域</span></footer>';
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
 return {show,hide,open,sync,get active(){return modal.open},get visiting(){return excursion?.room},get discovered(){return {...known()}}};
})();
