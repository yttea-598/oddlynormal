// Teaching is a paused, read-only layer. Demonstrations never touch a live board.
window.CraftTutorial = (() => {
 const lessons={
  stock:{title:'选择原料',demo:'stock',targets:['.reagent-rack'],text:['根据症状选择一种药底和所需的辅助原料。点选药瓶，按压滴管逐一取量。','按药方核对剂量，逐一确认取量后，点击“开始制备”。']},
  measure:{title:'原料取量',demo:'measure',targets:['.dose-apparatus','.vial-ticks','.dose-reading'],text:['点击胶头滴管，每次加入 1 mL 原料。根据配方手册取得规定剂量，再确认当前原料。取量过多时，需要重新取量。']},
  pipe:{title:'管道连接',demo:'pipe',targets:['.pipe-cell.device.goal','.pipe-cell.device:has(.source-bottle)'],text:['点击管道，使其顺时针旋转 90°。药瓶下方的小箭头是出口。用三通把所有原料汇成一条管道，再从金色箭头指示的唯一入口接入融合瓶。','金框标出本段目标，箭头表示流向。每完成一段，按新箭头连接下一台设备。']},
  heat:{title:'药液加热',demo:'heat',targets:['.safe-band','.heat-needle','#dispensary progress'],text:['长按鼠标左键升温，松开左键自然降温。通过反复长按和松开，让白色指针尽量保持在移动的绿色区域内。','指针位于绿色区域内时，加热进度增加；偏离区域时，进度下降。进度条填满即可完成加热。'],note:'在加热区内按住左键。你可以随时点击“重置本关”重新尝试。'},
  filterFlow:{round:5,title:'连续引流',demo:'drain',text:['按住杯嘴旁的绿色圆圈，随它沿玻璃棒向下移动。偏离或松手时，圆圈会继续前进。','每次引流成功，圆圈会缩小。到达滤纸时按整条路径计算准确率。未达标可重试本次引流，已收集的药液会保留。']},
  cork:{title:'塞瓶塞',demo:'keys',text:['按键会从右侧移入绿色判定区。对准刻线时按对应的键，也可以点击屏幕按键。完成整串指令即可压紧瓶塞。']},
  corkHold:{round:3,title:'塞瓶塞 · 长按',demo:'keys',text:['遇到有拖尾的指令，在刻线处按下并保持到拖尾结束。提前松开需重新塞瓶塞。']},
  corkPair:{round:5,title:'塞瓶塞 · 双键',demo:'keys',text:['两个键以加号相连时，在绿色区域内同时按下这两个键。先按的键保持到第二键按下。']},
  corkCombo:{round:7,title:'塞瓶塞 · 组合',demo:'keys',text:['遇到箭头时，在第一键到线时按住它。等箭头末端的第二键到线，再按第二键。']},
  labels:{title:'贴标签',demo:'tags',text:['对照一直显示的目标标签，核对颜色、中心符号、边框、方向和编号。点击完全相同的一张贴到药瓶上。'] }
 };
 const dialog=document.createElement('dialog');dialog.id='craft-tutorial';dialog.setAttribute('aria-labelledby','craft-tutorial-title');dialog.tabIndex=-1;document.body.append(dialog);
 let active=null,ownedPause=false,focusBefore=null,armed=false,closedAt=-Infinity; // 首次打开教程前没有需要拦截的连续点击。
 function svg(content){return '<svg viewBox="0 0 240 112" aria-hidden="true" shape-rendering="geometricPrecision">'+content+'</svg>'}
 const mouse='<g class="demo-mouse"><path d="M0 0v20h4v-8h8z" fill="#faf0d4" stroke="#332b35" stroke-width="2"/></g>';
 function demonstration(kind){
  if(kind==='stock')return svg(['green','blue','ease'].map((name,i)=>'<image href="assets/cabinet-bottles/'+name+'.png" x="'+(23+68*i)+'" y="12" width="58" height="82"/>').join('')+'<path d="M12 96h216v5H12z" fill="#9f7156"/>');
  if(kind==='measure')return svg('<path d="M60 16h24v14H60z" fill="#754c54"/><path d="M68 30h8v31h-8z" fill="#c8d7cb"/><rect class="demo-drop" x="69" y="60" width="6" height="7" fill="#75a090"/><path d="M54 70v32h38V70" fill="none" stroke="#55756b" stroke-width="3"/><path class="demo-dose" d="M57 94h32v6H57z" fill="#75a090"/><g stroke="#74624f" stroke-width="2"><path d="M87 78h8m-8 10h8m-8 10h8"/></g><text x="122" y="65">+ 1 mL</text>'+mouse);
  if(kind==='pipe'){
   const path='M36 30V76H187M108 30V76';
   const tube=(color,width)=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'" fill="none"/>';
   return svg('<image href="assets/cabinet-bottles/green.png" x="15" width="42" height="36"/><image href="assets/cabinet-bottles/ease.png" x="87" width="42" height="36"/>'+
    tube('#583f3f',16)+tube('#bd885e',12)+tube('#efd3a2',8)+
    '<path class="demo-flow" d="'+path+'" fill="none" stroke="#769784" stroke-width="5"/>'+
    '<path d="M30 41h12l-6 9zM102 41h12l-6 9zM150 70v12l9-6z" fill="#523a37"/>'+
    '<rect x="188" y="53" width="46" height="46" rx="4" fill="#ffebbd" stroke="#d6a25e" stroke-width="3"/>'+
    '<image href="assets/ui-refinement/device-mix.png" x="190" y="55" width="42" height="42"/>');
  }
  if(kind==='heat')return svg('<defs><linearGradient id="demo-temperature" x2="0" y2="1"><stop stop-color="#b37d65"/><stop offset="1" stop-color="#739b9e"/></linearGradient></defs><rect x="76" y="8" width="42" height="96" fill="url(#demo-temperature)"/><rect class="demo-band" x="70" y="36" width="54" height="28" fill="#87b88d"/><rect class="demo-needle" x="65" y="77" width="64" height="4" fill="#fff5d9"/><text class="demo-hold" x="145" y="45">按住 ↑</text><text class="demo-release" x="145" y="80">松开 ↓</text>'+mouse);
  if(kind==='drain')return svg('<g transform="translate(74 0) scale(.174)"><image href="filter-apparatus.png" width="533" height="640"/><circle class="demo-drain" cx="211" cy="124" r="23" stroke="#bbecae" stroke-width="8" fill="#a8d6a72e"/></g>');
  if(kind==='keys')return svg('<path d="M10 49h220" stroke="#9d8062" stroke-width="12"/><path d="M62 25h37v49H62z" fill="#83a282"/><text x="72" y="56">F</text><text x="147" y="56">J</text>');
  if(kind==='tags')return svg('<g fill="#dfbe89" stroke="#9b7653" stroke-width="3"><rect x="25" y="30" width="76" height="50"/><rect x="139" y="30" width="76" height="50"/></g><text x="47" y="62">◇ ↑</text><text x="159" y="62">◇ ↓</text>');
  return '';
 }
 function outline(){
  dialog.querySelectorAll('.tutorial-target').forEach(e=>e.remove());
  for(const selector of active?.targets||[]){for(const node of document.querySelectorAll('#dispensary '+selector.replace(/^#dispensary /,''))){
   const r=node.getBoundingClientRect();if(!r.width||!r.height)continue;
   const mark=document.createElement('i');mark.className='tutorial-target';mark.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`;dialog.append(mark);
  }}
 }
 function show(key,{automatic=false,round=1,targets,onSkip}={}){
  if(key==='stock'||key==='measure')onSkip=null;
  const lesson=lessons[key];if(!lesson||active||GameClock.paused)return false;
  const seen=GameState.flags.craftTutorialSeen||{};
  if(automatic&&(inHistoryReplay||seen[key]||round!==(lesson.round||1)))return false;
  focusBefore=document.activeElement;active={...lesson,key,onSkip,targets:targets||lesson.targets,keepMusic:true};armed=false;
  SceneMotion.finishEnter(document.querySelector('#dispensary'));
  ownedPause=!GameClock.paused;GameClock.pause({keepMusic:active.keepMusic});
  dialog.innerHTML='<article class="tutorial-paper"><small>操作说明</small><h2 id="craft-tutorial-title"></h2><div class="tutorial-demo" data-demo="'+(lesson.demo||'none')+'">'+demonstration(lesson.demo)+'</div><div class="tutorial-copy"></div><footer>点击任意位置继续 <span aria-hidden="true">▸</span></footer></article>';
  dialog.querySelector('h2').textContent=lesson.title;
  const copy=dialog.querySelector('.tutorial-copy');for(const line of lesson.text){const p=document.createElement('p');p.textContent=line;copy.append(p)}
  if(lesson.note){const p=document.createElement('p');p.className='tutorial-note';p.textContent=lesson.note;copy.append(p)}
  if(onSkip){
   const skip=PixelUI.button('跳过小游戏',()=>{});skip.dataset.skipCraft='';
   dialog.querySelector('footer').append(skip);
  }
  dialog.showModal();outline();dialog.focus({preventScroll:true});return true;
 }
 function finish(skip){
  const advance=skip&&active?.onSkip;
  dismiss();if(advance)advance();
 }
 function dismiss(){
  if(!active)return;
  if(!inHistoryReplay){GameState.flags.craftTutorialSeen||={};GameState.flags.craftTutorialSeen[active.key]=true;Chapter1.save();if(window.Chapter2?.active)Chapter2.save()}
  active=null;armed=false;closedAt=performance.now();dialog.close();dialog.replaceChildren();
  if(ownedPause)GameClock.resume();ownedPause=false;if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 // Capture on window, before every game handler. The whole closing gesture is eaten;
 // only a subsequent, independent gesture can operate the live game.
 for(const type of ['pointerdown','pointerup','pointermove','pointercancel','mousedown','mouseup','click','dblclick','contextmenu','touchstart','touchend','wheel']){
  window.addEventListener(type,e=>{
   if(!active){if((type==='click'||type==='dblclick')&&e.detail>1&&performance.now()-closedAt<500){e.preventDefault();e.stopImmediatePropagation()}return}
   e.stopImmediatePropagation();
   if(type==='wheel'&&e.target.closest('.tutorial-paper'))return;
   if(type==='touchstart'||type==='touchend')return;
   e.preventDefault();
   if(type==='pointerdown'&&e.button===0)armed=true;
   if(type==='pointercancel')armed=false;
   if(type==='click'&&e.button===0&&(armed||e.detail===0))finish(!!e.target.closest('[data-skip-craft]'));
  },{capture:true,passive:false});
 }
 window.addEventListener('keydown',e=>{
  if(!active)return;e.stopImmediatePropagation();
  if(e.key==='Tab')return;
  e.preventDefault();
  if(!e.repeat&&['Enter',' ','Escape'].includes(e.key))finish(e.key!=='Escape'&&!!e.target.closest('[data-skip-craft]'));
 },true);
 window.addEventListener('keyup',e=>{if(active){e.preventDefault();e.stopImmediatePropagation()}},true);
 dialog.addEventListener('cancel',e=>e.preventDefault());window.addEventListener('resize',()=>{if(active)outline()});
 return {show,get active(){return !!active},get lesson(){return active?.key||null},get keepMusic(){return !!active?.keepMusic}};
})();
