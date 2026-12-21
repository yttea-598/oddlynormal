// Teaching is a paused, read-only layer. Demonstrations never touch a live board.
window.CraftTutorial = (() => {
 const lessons={
  stock:{title:'选择原料',demo:'stock',targets:['.reagent-rack'],text:['根据症状选择一种药底和所需的辅助原料。点选药瓶，按压滴管逐一取量。','按药方核对剂量，逐一确认取量后，点击“开始制备”。']},
  measure:{title:'原料取量',demo:'measure',targets:['.dose-apparatus','.vial-ticks','.dose-reading'],text:['点击胶头滴管，每次加入 1 mL 原料。量杯可取 1 至 5 mL。点「确认取量」后才核对剂量。']},
  heat:{title:'药液加热',demo:'heat',targets:['.safe-band','.heat-needle','#dispensary .heat-meter'],text:['按住空格键升温，松开降温。也可以用鼠标按住加热区。','让白色指针尽量留在移动的绿色区域内。指针在绿色区域内时进度增加，偏离时进度下降。进度条填满即可完成加热。']},
  filterFlow:{round:5,title:'连续引流',demo:'drain',text:['按住杯嘴旁的绿色圆圈，随它沿玻璃棒向下移动。偏离或松手时，圆圈会继续前进。','每次引流成功，圆圈会缩小。到达滤纸时按整条路径计算准确率。未达标可重试本次引流，已收集的药液会保留。']},
  cork:{title:'塞瓶塞',demo:'keys',text:['按键会从右侧移入绿色判定区。对准刻线时按对应的键，也可以点击屏幕按键。完成整串指令即可压紧瓶塞。']},
  corkHold:{round:3,title:'塞瓶塞 · 长按',demo:'keysHold',text:['遇到有拖尾的指令，在刻线处按下并保持到拖尾变满。提前松开需重新塞瓶塞。']},
  corkPair:{round:5,title:'塞瓶塞 · 双键',demo:'keysPair',text:['两个键以加号相连时，在绿色区域内同时按下这两个键。先按的键保持到第二键按下。']},
  corkCombo:{round:7,title:'塞瓶塞 · 组合',demo:'keysCombo',text:['遇到箭头时，在第一键到线时按住它。等箭头末端的第二键到线，再按第二键。']},
  labels:{title:'贴标签',demo:'tags',text:['对照一直显示的目标标签，核对颜色、中心符号、边框、方向和编号。点击完全相同的一张贴到药瓶上。'] }
 };
 const dialog=document.createElement('dialog');dialog.id='craft-tutorial';dialog.setAttribute('aria-labelledby','craft-tutorial-title');dialog.tabIndex=-1;document.body.append(dialog);
 let active=null,ownedPause=false,focusBefore=null,armed=false,closedAt=-Infinity; // 首次打开教程前没有需要拦截的连续点击。
 function svg(content){return '<svg viewBox="0 0 240 112" aria-hidden="true" shape-rendering="geometricPrecision">'+content+'</svg>'}
 const mouse='<g class="demo-mouse"><path d="M0 0v20h4v-8h8z" fill="#faf0d4" stroke="#332b35" stroke-width="2"/></g>';
 function demonstration(kind){
  if(kind==='stock')return svg(['green','blue','ease'].map((name,i)=>'<image href="assets/cabinet-bottles/'+name+'.png" x="'+(23+68*i)+'" y="12" width="58" height="82"/>').join('')+'<path d="M12 96h216v5H12z" fill="#9f7156"/>');
  if(kind==='measure')return svg('<path d="M60 16h24v14H60z" fill="#754c54"/><path d="M68 30h8v31h-8z" fill="#c8d7cb"/><rect class="demo-drop" x="69" y="60" width="6" height="7" fill="#75a090"/><path d="M54 70v32h38V70" fill="none" stroke="#55756b" stroke-width="3"/><path class="demo-dose" d="M57 94h32v6H57z" fill="#75a090"/><g stroke="#74624f" stroke-width="2"><path d="M87 78h8m-8 10h8m-8 10h8"/></g><text x="122" y="65">+ 1 mL</text>'+mouse);
  if(kind==='heat')return svg('<defs><linearGradient id="demo-temperature" x2="0" y2="1"><stop stop-color="#b37d65"/><stop offset="1" stop-color="#739b9e"/></linearGradient></defs><rect x="76" y="8" width="42" height="96" fill="url(#demo-temperature)"/><rect class="demo-band" x="70" y="36" width="54" height="28" fill="#87b88d"/><rect class="demo-needle" x="65" y="77" width="64" height="4" fill="#fff5d9"/><text class="demo-hold" x="145" y="45">按住 ↑</text><text class="demo-release" x="145" y="80">松开 ↓</text>'+mouse);
  if(kind==='drain')return svg('<g transform="translate(74 0) scale(.174)"><image href="filter-apparatus.png" width="533" height="640"/><circle class="demo-drain" cx="211" cy="124" r="23" stroke="#bbecae" stroke-width="8" fill="#a8d6a72e"/></g>');
  if(kind?.startsWith('keys')){
   const key=(x,label,width=36)=>`<rect x="${x-width/2}" y="37" width="${width}" height="38" rx="5" fill="#ffedc5" stroke="#74452e" stroke-width="3"/><text x="${x}" y="63" text-anchor="middle">${label}</text>`;
   const track='<rect x="7" y="29" width="226" height="54" rx="9" fill="#695042"/><rect x="33" y="29" width="70" height="54" fill="#7cab80"/><path d="M68 20v72" stroke="#ffe4a4" stroke-width="3"/>';
   const tail='<rect x="68" y="49" width="119" height="14" rx="7" fill="#9cdaba" stroke="#467365" stroke-width="2"/>';
   if(kind==='keysPair')return svg(track+key(68,'F+J',64));
   if(kind==='keysHold')return svg(track+tail+key(68,'F'));
   if(kind==='keysCombo')return svg(track+tail+'<path d="m142 49 8 7-8 7m10-14 8 7-8 7" fill="none" stroke="#326055" stroke-width="3"/>'+key(68,'F')+key(187,'J'));
   return svg(track+key(68,'F')+key(157,'J'));
  }
  if(kind==='tags')return svg('<g fill="#dfbe89" stroke="#9b7653" stroke-width="3"><rect x="25" y="30" width="76" height="50"/><rect x="139" y="30" width="76" height="50"/></g><text x="47" y="62">◇ ↑</text><text x="159" y="62">◇ ↓</text>');
  return '';
 }
 // The tutorial gets a snapshot of the rotations and copies of the real device art.
 // It never calls pipeView, which can advance the stage and schedule transport.
 function pipeLesson({board,cells,step,grid,names,side},round){
  const [sources,target]=board.routes[step];
  const icon=key=>grid.children[board.layout.indexOf(key)].querySelector('.device-icon').cloneNode(true);
  const from=step===0?'全部原料':names[sources[0]],to=names[target];
  const exit=side[board.devices[sources[0]].out],entry=side[board.devices[target].in];
  const direction=step===0?'从各药瓶下方出发，用三通把所有原料汇成一路，从'+entry+'方接入烧杯。':
   '从'+from+'的'+exit+'方引出，接到'+to+'的'+entry+'方入口。这一段只需接通这两处。';
  const strip=document.createElement('div');strip.className='route-strip';
  for(const key of sources)strip.append(icon(key));
  strip.append('→',icon(target));
  function reveal(){
   const plan=board.solve(cells,step);
   if(!plan){
    dialog.querySelector('.tutorial-copy').textContent='没有找到能通过核查的接法，请返回检查本段管道。';
    return;
   }
   const panel=document.createElement('article');panel.className='route-sheet';
   panel.innerHTML='<div class="route-board"></div><section><small></small><h2 id="craft-tutorial-title"></h2><div class="route-from"></div><p></p><div class="route-rule"><b>2</b><span>数字表示还要点几次。<br>没有数字的格子不用转。</span></div><div class="route-controls"><button type="button" data-counts>隐藏次数</button><button type="button" data-return-pipe>返回游戏</button></div></section>';
   panel.querySelector('small').textContent='第 '+round+' 关　·　管道 '+(step+1)+' / '+board.routes.length;
   panel.querySelector('h2').textContent=from+' → '+to;
   panel.querySelector('.route-from').replaceWith(strip.cloneNode(true));
   panel.querySelector('p').textContent=direction;
   const diagram=panel.querySelector('.route-board');
   diagram.style.setProperty('--columns',board.size);
   diagram.setAttribute('role','img');
   const instructions=[];
   plan.solved.forEach((ports,i)=>{
    const tile=document.createElement('div');tile.className='route-cell';
    if(board.devices[ports]){
     tile.append(icon(ports));
     const port=grid.children[i].querySelector('.port-arrow');
     if(port){
      tile.classList.add(ports===target?'inlet':'outlet');
      tile.append(port.cloneNode(true));
     }else tile.classList.add('route-idle');
    }else if(ports!=='-'){
     tile.innerHTML=AlchemyArt.pipe(ports,'#99dfbc');
     if(!plan.route.has(i))tile.classList.add('route-idle');
     if(plan.turns[i]){
      const count=document.createElement('b');count.textContent=plan.turns[i];tile.append(count);
      instructions.push('第'+(Math.floor(i/board.size)+1)+'行第'+(i%board.size+1)+'列点'+plan.turns[i]+'次');
     }
    }
    diagram.append(tile);
   });
   diagram.setAttribute('aria-label','本段接通图。'+instructions.join('，'));
   active.paper=dialog.querySelector('.tutorial-paper');active.markers=active.targets;
   active.targets=[];active.showingRoute=true;
   dialog.replaceChildren(panel,back);
   dialog.querySelector('[data-return-pipe]').focus({preventScroll:true});
  }
  return {title:'管道连接 · 第 '+(step+1)+' 段',demo:'pipe',strip,reveal,
   targets:['.pipe-cell.inlet','.pipe-cell.outlet'],
   text:[direction,'每点一次，管道顺时针转 90°。金框是目标。'],
   note:'点「重置本段管道」可还原本段的起始布局。'};
 }
 // A pending skip is local to one button. Other input or a timeout cancels it.
 let confirmation=null;
 function cancelSkip(){
  if(!confirmation)return;
  const {button,timer,label}=confirmation;
  clearTimeout(timer);button.textContent=label;delete button.dataset.confirmSkip;
  confirmation=null;
 }
 function confirmSkip(button){
  if(confirmation?.button===button){cancelSkip();return true}
  cancelSkip();
  const label=button.textContent;
  button.textContent='确认跳过？';button.dataset.confirmSkip='';
  confirmation={button,label,timer:setTimeout(cancelSkip,5000)};
  return false;
 }
 window.addEventListener('pointerdown',e=>{
  if(confirmation&&!confirmation.button.contains(e.target))cancelSkip();
 },true);
 window.addEventListener('keydown',e=>{
  if(confirmation&&(!['Enter',' '].includes(e.key)||e.target!==confirmation.button))cancelSkip();
 },true);
 function outline(){
  dialog.querySelectorAll('.tutorial-target').forEach(e=>e.remove());
  for(const selector of active?.targets||[]){for(const node of document.querySelectorAll('#dispensary '+selector.replace(/^#dispensary /,''))){
   const r=node.getBoundingClientRect();if(!r.width||!r.height)continue;
   const mark=document.createElement('i');mark.className='tutorial-target';mark.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`;dialog.append(mark);
  }}
 }
 const back=document.createElement('button');
 back.type='button';back.textContent='‹　返回';back.className='guide-back';
 function previous(){
  if(active.showingRoute){
   active.showingRoute=false;active.targets=active.markers;
   dialog.replaceChildren(active.paper,back);outline();
   dialog.querySelector('[data-pipe-guide]').focus({preventScroll:true});return;
  }
  if(active.page>0)return turnPage(0);
  finish(false);
 }
 function show(key,{automatic=false,round=1,targets,onSkip,pipe}={}){
  // Only the player's explicit help request may expose the skip control.
  if(automatic||key==='stock'||key==='measure'||key==='pipe')onSkip=null;
  const lesson=pipe?pipeLesson(pipe,round):lessons[key];if(!lesson||active||GameClock.paused)return false;
  const seen=GameState.flags.craftTutorialSeen||{};
  if(automatic&&(inHistoryReplay||seen[key]||round!==(lesson.round||1)))return false;
  focusBefore=document.activeElement;active={...lesson,key,onSkip,targets:targets||lesson.targets,keepMusic:true};armed=false;
  SceneMotion.finishEnter(document.querySelector('#dispensary'));
  ownedPause=!GameClock.paused;GameClock.pause({keepMusic:active.keepMusic});
  dialog.innerHTML='<article class="tutorial-paper"><small>操作说明</small><h2 id="craft-tutorial-title"></h2><div class="tutorial-demo" data-demo="'+(lesson.demo||'none')+'">'+demonstration(lesson.demo)+'</div><div class="tutorial-copy"></div><footer>点击任意位置继续 <span aria-hidden="true">▸</span></footer></article>';
  dialog.querySelector('h2').textContent=lesson.title;
  const copy=dialog.querySelector('.tutorial-copy');for(const line of lesson.text){const p=document.createElement('p');p.textContent=line;copy.append(p)}
  if(lesson.note){const p=document.createElement('p');p.className='tutorial-note';p.textContent=lesson.note;copy.append(p)}
  if(pipe){
   dialog.querySelector('.tutorial-demo').append(lesson.strip);
   const help=PixelUI.button('通关攻略',()=>{});help.dataset.pipeGuide='';
   dialog.querySelector('footer').append(help);
  }else if(onSkip){
   const skip=PixelUI.button('跳过小游戏',()=>{});skip.dataset.skipCraft='';
   dialog.querySelector('footer').append(skip);
  }
  dialog.append(back);dialog.showModal();outline();dialog.focus({preventScroll:true});
  HudTour.introduce('tutorial',dialog.querySelector('[data-pipe-guide]'),'点「通关攻略」查看接通图和旋转次数。');
  return true;
 }
 function showPuzzle(pages){
  if(active||GameClock.paused||!pages.length)return false;
  focusBefore=document.activeElement;
  active={key:'puzzle',pages,page:0,targets:[],keepMusic:true};armed=false;
  ownedPause=true;GameClock.pause({keepMusic:true});
  dialog.replaceChildren(pages[0],back);dialog.showModal();dialog.focus({preventScroll:true});
  return true;
 }
 // Keep the measuring demo mounted while switching recipes. Neither panel touches the live cups.
 function showIngredientGuide(recipes){
  if(!recipes.length)return;
  const pair=document.createElement('div');
  pair.className='mixing-help';
  const lesson=lessons.measure,sheet=document.createElement('article');
  sheet.className='puzzle-sheet measure-guide';
  sheet.innerHTML='<small>操作说明</small><h2>滴管取量</h2>'+
   '<div class="tutorial-demo" data-demo="'+lesson.demo+'">'+demonstration(lesson.demo)+'</div>'+
   '<p>点选药瓶，再按药方取量。</p>'+lesson.text.map(line=>'<p>'+line+'</p>').join('')+
   '<p>量少了就继续滴加。量多了，点「清空量杯」重新取量。</p>'+
   '<p>每种原料都确认后，点「开始制备」。</p>';
  const close=document.createElement('button');
  close.type='button';close.dataset.guideClose='';close.textContent='返回配药';
  pair.append(sheet,recipes[0],close);
  if(showPuzzle([pair]))active.recipes=recipes;
 }
 function turnPage(page){
  active.page=page;
  const sheet=active.pages[page];
  dialog.replaceChildren(sheet,back);
  sheet.scrollTop=0;
  sheet.querySelector('[data-guide-page]').focus({preventScroll:true});
 }
 function activate(target){
  armed=false;
  if(target===back||target===dialog){previous();return}
  if(active.pages){
   const recipe=target.closest('[data-guide-recipe]'),turn=target.closest('[data-guide-page]');
   if(recipe){
    const next=active.recipes[Number(recipe.dataset.guideRecipe)];
    recipe.closest('.ingredient-guide').replaceWith(next);
    next.scrollTop=0;
    next.querySelector('[aria-pressed=true]').focus({preventScroll:true});
   }else if(turn)turnPage(Number(turn.dataset.guidePage));
   else if(target.closest('[data-guide-close]'))finish(false);
   return;
  }
  if(target.closest('[data-pipe-guide]')){active.reveal();return}
  if(active.showingRoute){
   const toggle=target.closest('[data-counts]');
   if(toggle){
    const hidden=dialog.querySelector('.route-board').classList.toggle('no-counts');
    toggle.textContent=hidden?'显示次数':'隐藏次数';
    return;
   }
   if(target!==dialog&&!target.closest('[data-return-pipe]'))return;
  }
  const skip=target.closest('[data-skip-craft]');
  if(skip&&!confirmSkip(skip))return;
  finish(!!skip);
 }
 function finish(skip){
  const advance=skip&&active?.onSkip;
  dismiss();if(advance)advance();
 }
 function dismiss(){
  if(!active)return;
  if(!active.pages&&!inHistoryReplay){GameState.flags.craftTutorialSeen||={};GameState.flags.craftTutorialSeen[active.key]=true;Chapter1.save();if(window.Chapter2?.active)Chapter2.save()}
  cancelSkip();active=null;armed=false;closedAt=performance.now();dialog.close();dialog.replaceChildren();
  if(ownedPause)GameClock.resume();ownedPause=false;if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 // Capture on window, before every game handler. The whole closing gesture is eaten;
 // only a subsequent, independent gesture can operate the live game.
 for(const type of ['pointerdown','pointerup','pointermove','pointercancel','mousedown','mouseup','click','dblclick','contextmenu','touchstart','touchend','wheel']){
  window.addEventListener(type,e=>{
   if(!active){if((type==='click'||type==='dblclick')&&e.detail>1&&performance.now()-closedAt<500){e.preventDefault();e.stopImmediatePropagation()}return}
   e.stopImmediatePropagation();
   if(type==='wheel'&&e.target.closest('.tutorial-paper,.puzzle-sheet'))return;
   if(type==='touchstart'||type==='touchend')return;
   e.preventDefault();
   if(type==='pointerdown'&&e.button===0)armed=true;
   if(type==='pointercancel')armed=false;
   if(type==='click'&&e.button===0&&(armed||e.detail===0))activate(e.target);
  },{capture:true,passive:false});
 }
 window.addEventListener('keydown',e=>{
  if(!active)return;e.stopImmediatePropagation();
  if(e.key==='Tab')return;
  if(active.recipes&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(!e.repeat&&(e.key==='Escape'||e.code==='Space'))previous();
  else if(!e.repeat&&e.key==='Enter')activate(e.target);
 },true);
 window.addEventListener('keyup',e=>{if(active){e.preventDefault();e.stopImmediatePropagation()}},true);
 dialog.addEventListener('cancel',e=>e.preventDefault());window.addEventListener('resize',()=>{if(active)outline()});
 return {show,showPuzzle,showIngredientGuide,get active(){return !!active},get lesson(){return active?.key||null},get keepMusic(){return !!active?.keepMusic}};
})();
