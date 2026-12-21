// 统一锁组件：所有镜头共用同一 PNG、符号、数字状态。
window.CabinetScene=(()=>{
 const digits=[0,0,0],widgets=[],busy=[false,false,false];let active=false,closeup=false,interior=false,closingDoors=false,leaving=false,awaitingReturn=false,angle=0,previousFocus=null;
 const asset='assets/lock-pixel-unified.png',front='assets/cabinet-glass-front.png',openedArt='art-revision/cabinet-open.png';
 // 连续手势按距离逐格拨动；只缓存下一格，停手后不会积压很多步。
 const wheelGesture={lastEvent:-Infinity,travel:0,roller:-1},pending=[0,0,0];
 function clearWheel(){pending.fill(0);wheelGesture.travel=0;wheelGesture.roller=-1;wheelGesture.lastEvent=-Infinity}
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const symbolPaths=["<path d=\"M12 1H8v2H5v3H3v8h2v3h3v2h6v-2h-4v-2H8v-3H7V7h1V4h2V2h2z\"/>", "<path d=\"M6 2h8v2h2v2h2v8h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "<path d=\"M10 1v18M2 5l16 10M2 15L18 5M6 2l4 3 4-3M6 18l4-3 4 3M2 9l4-2V3M18 11l-4 2v4M2 11l4 2v4M18 9l-4-2V3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>"];
 function makeLock(interactive=false){const el=document.createElement('div');el.className='pixel-lock';el.innerHTML='<img class="lock-art" data-clinic="'+asset+'" alt="三位黄铜滚轮锁"><div class="lock-symbols" aria-label="从左到右：月牙、圆圈、雪花">'+symbolPaths.map(p=>'<svg viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges">'+p+'</svg>').join('')+'</div><div class="unified-wheels"></div>';const strips=[];
 for(let i=0;i<3;i++){const roller=document.createElement('div');roller.className='unified-roller';const strip=document.createElement('div');strip.className='number-strip';roller.append(strip);strips.push(strip);if(interactive){attachWheel(roller,i);for(let row=0;row<3;row++){const b=document.createElement('button');b.className='wheel-hit row-'+row;b.setAttribute('aria-label','第'+(i+1)+'位'+(row===0?'减一':'加一'));b.onclick=()=>step(i,row===0?-1:1);b.onkeydown=e=>{if(/^\d$/.test(e.key)){e.preventDefault();e.stopPropagation();setDigit(i,Number(e.key));return}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();step(i,e.key==='ArrowUp'?-1:1)}};roller.append(b)}}el.querySelector('.unified-wheels').append(roller)}widgets.push({el,strips});return el}
 function refresh(only){for(const w of widgets)w.strips.forEach((strip,i)=>{if(only!==undefined&&only!==i)return;strip.replaceChildren();for(let j=-2;j<=2;j++){const n=document.createElement('span');n.textContent=(digits[i]+j+10)%10;strip.append(n)}strip.style.transform='translateY(-20%)';w.el.dataset.code=digits.join('')})}
 function canTurn(){return active&&!leaving&&closeup&&!GameClock.paused&&!StoryPrompt.active&&!NarrativeDialogue.active&&!UI.modal.open&&!window.InventoryUI?.readerActive&&!window.CabinetPuzzle?.busy}
 function attachWheel(roller,i){
  roller.addEventListener('wheel',event=>{
   if(event.ctrlKey||!canTurn())return;
   event.preventDefault();event.stopPropagation();
   const now=event.timeStamp,delta=event.deltaY*(event.deltaMode===1?18:event.deltaMode===2?160:1);
   if(!delta)return;
   const direction=Math.sign(delta);
   const fresh=wheelGesture.roller!==i||now-wheelGesture.lastEvent>155||direction!==wheelGesture.direction;
   wheelGesture.lastEvent=now;wheelGesture.roller=i;wheelGesture.direction=direction;
   if(fresh){wheelGesture.travel=0;wheelGesture.consumed=false}
   if(wheelGesture.consumed)return;
   wheelGesture.travel+=Math.abs(delta);
   if(wheelGesture.travel<12&&event.deltaMode===0)return;
   wheelGesture.consumed=true;
   if(busy[i])pending[i]=direction;else step(i,direction);
  },{passive:false});
 }
 async function step(i,d){
  if(!canTurn()||busy[i]||!Number.isInteger(i)||i<0||i>2)return;
  d=Math.sign(d);if(!d)return;
  busy[i]=true;ClinicAudio.wheel();
  const strip=detailLock.querySelectorAll('.number-strip')[i];
  try{
   if(!reduced())await GameClock.animate(strip,[{transform:'translateY(-20%)'},{transform:'translateY('+(-20-d*20)+'%)'}],{duration:130,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'}).finished;
   digits[i]=(digits[i]+d+10)%10;strip.getAnimations().forEach(a=>a.cancel());refresh(i);
   window.dispatchEvent(new CustomEvent('cabinet:codechange',{detail:{digits:[...digits]}}));
  }finally{
   busy[i]=false;const next=pending[i];pending[i]=0;if(next&&canTurn())step(i,next);
   window.dispatchEvent(new Event('cabinet:ready'));
  }
 }
 // 仅显示生成图中的柜体区域，原门诊其余像素继续使用原背景。
 const roomCabinet=document.createElement('img');roomCabinet.id='room-antique-cabinet';roomCabinet.dataset.clinic='assets/clinic-glass-cabinet.png';roomCabinet.alt='';roomCabinet.setAttribute('aria-hidden','true');roomCabinet.draggable=false;document.querySelector('#background').after(roomCabinet);
 const roomLock=makeLock();roomLock.id='room-unified-lock';roomLock.setAttribute('aria-hidden','true');document.querySelector('#scene').append(roomLock);
 // 主场景柜门右侧更接近镜头；锁和数字整体投影，景深随场景尺寸等比变化。
 new ResizeObserver(()=>roomLock.style.setProperty('--lock-depth',roomLock.offsetWidth*3+'px')).observe(roomLock);
 const layer=document.createElement('section');layer.id='cabinet-scene';layer.hidden=true;layer.setAttribute('aria-label','玻璃病历柜');layer.innerHTML='<div class="cabinet-frame"><div class="cabinet-plane"><img id="cabinet-view" loading="lazy" src="'+front+'" alt="玻璃病历柜正面" draggable="false"></div></div><button class="scene-back" aria-label="返回门诊">↩</button>';
 document.body.append(layer);const frame=layer.querySelector('.cabinet-frame'),plane=layer.querySelector('.cabinet-plane'),back=layer.querySelector('.scene-back');
 const facade=plane.querySelector('#cabinet-view'),shelves=new Image();
 shelves.className='cabinet-shelves';shelves.alt='';shelves.draggable=false;shelves.loading='lazy';shelves.src=openedArt;plane.append(shelves);
 // 仅门框、玻璃和锁跟随各自的铰链，卷宗、画框、地面始终留在同一位置。
 const doors=['left','right'].map(side=>{
  const door=document.createElement('div');door.className='cabinet-leaf '+side;
  door.setAttribute('aria-hidden','true');plane.append(door);return door;
 });
 const cabinetLock=makeLock();cabinetLock.classList.add('cabinet-mounted-lock');doors[0].append(cabinetLock);
 const lockBack=document.createElement('div');lockBack.className='cabinet-lock-back';doors[0].append(lockBack);
 const hotspot=document.createElement('button');hotspot.id='cabinet-lock-hotspot';hotspot.className='cabinet-mounted-lock';hotspot.setAttribute('aria-label','查看密码锁');hotspot.onclick=near;plane.append(hotspot);
 const detailLock=makeLock(true);detailLock.id='lock-wheels';detailLock.hidden=true;plane.append(detailLock); // 特写沿用柜门坐标与镜头，不再把锁单独放大覆盖。
 hotspot.onpointerenter=()=>cabinetLock.classList.add('glowing');hotspot.onpointerleave=()=>cabinetLock.classList.remove('glowing');hotspot.onfocus=()=>cabinetLock.classList.add('glowing');hotspot.onblur=()=>cabinetLock.classList.remove('glowing');
 const doorHits=['left','right'].map(side=>{const b=document.createElement('button');b.type='button';b.className='cabinet-door-hit';b.dataset.side=side;b.hidden=true;b.setAttribute('aria-label','点击'+(side==='left'?'左':'右')+'柜门，合上档案柜');b.onclick=closeDoors;plane.append(b);return b});
 function needsGuide(){
  return interior&&!window.Chapter2?.active&&!window.Chapter3?.active&&
   (GameState.flags.reportCollected||GameState.flags.reportFiled)&&!GameState.flags.oldGuideViewed&&!GameState.flags.oldGuideCollected;
 }
 async function closeDoors(){
  if(!active||!interior||needsGuide()||closingDoors||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||InventoryUI.readerActive||window.CabinetPuzzle?.busy)return;
  closingDoors=true;back.disabled=true;doorHits.forEach(b=>b.disabled=true);SceneTask.hide();
  DialogueJournal.action('点击柜门，合上了档案柜。');ClinicAudio.wheel();
  interior=false;closeup=false;angle=0;render();
  if(!reduced()){
   // 按实际转动完成时间解锁返回键，暂停或切换低动态模式时也能结算。
   await Promise.allSettled(doors.flatMap(door=>door.getAnimations().map(a=>a.finished)));
  }
  closingDoors=false;awaitingReturn=true;apply();SceneTask.show('柜门已经关好，可以点击左上角返回诊室。');
 }

 function apply(){layer.dataset.view=interior?'interior':closeup?'lock':angle<0?'left':angle>0?'right':'front';plane.classList.toggle('closeup',closeup&&!interior);plane.classList.toggle('interior',interior);plane.style.setProperty('--camera-x',angle*2+'%');plane.classList.toggle('report-on-shelf',!!GameState.flags.reportFiled);cabinetLock.hidden=closeup;hotspot.hidden=closeup||interior||awaitingReturn||closingDoors;hotspot.disabled=closingDoors||awaitingReturn;if(awaitingReturn)cabinetLock.classList.remove('glowing');hotspot.setAttribute('aria-label',GameState.flags.cabinetUnlocked?'打开档案柜':'查看密码锁');doorHits.forEach(b=>{b.hidden=!interior;b.disabled=closingDoors});back.disabled=closingDoors||!!window.CabinetPuzzle?.busy;detailLock.hidden=!closeup||interior;back.setAttribute('aria-label',interior?'先关好柜门':'返回诊疗室');back.textContent=interior?'关好柜门':'返回诊疗室';window.dispatchEvent(new Event('cabinet:viewchange'))}
 function render(){clearWheel();apply()}

 function open(){if(active||GameClock.paused)return;PixelArt.warm(openedArt,'assets/polish16/aged-paper.png');DialogueJournal.action('打开了档案柜视图。');previousFocus=document.activeElement;active=true;awaitingReturn=false;closeup=false;interior=!!GameState.flags.cabinetUnlocked;angle=0;document.querySelector('main').inert=true;layer.hidden=false;apply();SceneMotion.reveal(layer,facade,shelves);back.focus({preventScroll:true});window.dispatchEvent(new Event('cabinet-opened'))}
 async function close(){if(!active||leaving||interior||closingDoors||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||InventoryUI.readerActive||window.CabinetPuzzle?.busy)return;leaving=true;clearWheel();await SceneMotion.exit(layer,()=>{leaving=false;active=false;layer.hidden=true;document.querySelector('main').inert=false;previousFocus?.focus({preventScroll:true});DialogueJournal.action('关闭了档案柜，返回诊疗室。');window.dispatchEvent(new Event('cabinet-closed'))})}

 function near(){if(!active||leaving||closeup||interior||closingDoors||awaitingReturn||GameClock.paused||StoryPrompt.active)return;if(GameState.flags.cabinetUnlocked){showInterior();return}DialogueJournal.action('查看了柜门上的密码锁。');closeup=true;cabinetLock.classList.remove('glowing');render();detailLock.querySelector('button').focus({preventScroll:true})}
 function move(){ /* Cabinet angles are intentionally fixed to the usable front view. */ }
 back.onclick=()=>{if(StoryPrompt.active||NarrativeDialogue.active||window.CabinetPuzzle?.busy)return;if(interior)closeDoors();
  else if(closeup){
   if(busy.some(Boolean))return;
   clearWheel();closeup=false;render();hotspot.focus({preventScroll:true});
  }else close()};
 document.addEventListener('keydown',e=>{if(!active||UI.modal.open||window.InventoryUI?.readerActive||StoryPrompt.active||NarrativeDialogue.active||GameClock.paused)return;if(e.key==='Escape'){e.preventDefault();back.click()}});
 window.addEventListener('game:pause',event=>{if(event.detail.paused)clearWheel()});
 refresh();
 function setDigit(i,value){if(!canTurn()||busy.some(Boolean)||!Number.isInteger(i)||i<0||i>2||!Number.isInteger(value)||value<0||value>9)return;if(digits[i]===value)return;ClinicAudio.wheel();digits[i]=value;refresh(i);window.dispatchEvent(new CustomEvent('cabinet:codechange',{detail:{digits:[...digits]}}))}
 async function showInterior(){if(!active||leaving||closingDoors||awaitingReturn)return;await PixelArt.prepare(openedArt);if(!active||leaving||closingDoors||awaitingReturn)return;interior=true;closeup=false;angle=0;render()}
 return {open,close,closeDoors,get needsGuide(){return needsGuide()},near,move,step,setDigit,showInterior,get closing(){return closingDoors},get spinning(){return busy.some(Boolean)},get active(){return active},get view(){return layer.dataset.view},get digits(){return [...digits]}};
})();
