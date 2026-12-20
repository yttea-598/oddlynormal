// Keep the answers separate from the playable controls, even while reading a saved game.
(() => {
 if(inHistoryReplay)return;
 const button=document.createElement('button');
 button.id='puzzle-help';button.type='button';button.hidden=true;
 button.setAttribute('aria-label','查看通关攻略');button.setAttribute('aria-haspopup','dialog');
 button.textContent='?';
 document.querySelector('#game-menu .menu-heading').prepend(button);

 function page(title,diagram,reason,copy,turn=''){
  const sheet=document.createElement('article');
  sheet.className='puzzle-sheet';
  sheet.innerHTML='<small>通关攻略'+(turn?'　·　'+(turn==='next'?'1 / 2':'2 / 2'):'')+'</small>'+
   '<h2 id="craft-tutorial-title">'+title+'</h2><div class="puzzle-diagram">'+diagram+'</div>'+
   '<p class="guide-reason">'+reason+'</p><p>'+copy+'</p><nav>'+(turn==='back'?'<button data-guide-page="0">上一页</button>':'')+
   '<button data-guide-close>返回解谜</button>'+(turn==='next'?'<button data-guide-page="1">下一页 · 查看答案</button>':'')+'</nav>';
  return sheet;
 }
 function lockGuide(){
  const code=CabinetPuzzle.combination();
  const clues=code.map(number=>MedicineRegisterData.rows.find(row=>row.number===number));
  const sheet=page('档案柜密码','',
   '锁上的图案和《药剂登记表》里的符号相同。从左到右依次是'+clues.map(({name,number})=>name+'（'+number+' 号）').join('、')+'。取每种原料的编号，就是密码。',
   '把中间一排调到 <strong>'+code.join(' ')+'</strong>，再点「开锁」。');
  sheet.classList.add('lock-guide');
  const lock=document.querySelector('#lock-wheels').cloneNode(true);
  lock.removeAttribute('id');lock.className='pixel-lock';lock.removeAttribute('style');lock.hidden=false;
  lock.querySelectorAll('button').forEach(b=>b.remove());
  lock.querySelectorAll('.number-strip').forEach((strip,i)=>{
   strip.style.transform='translateY(-20%)';
   strip.replaceChildren(...[-2,-1,0,1,2].map(offset=>{
    const n=document.createElement('span');n.textContent=(code[i]+offset+10)%10;return n;
   }));
  });
  sheet.querySelector('.puzzle-diagram').append(lock);
  return [sheet];
 }
 function galleryGuide(){
  return [page('画框的顺序','<div class="guide-frames">'+Chapter2.paintings.map(({src,name},i)=>
   '<figure><img alt="'+name+'" src="'+src+'"><figcaption>'+(i+1)+' · '+name+'</figcaption></figure>').join('')+'</div>',
   '回想开场的历史。人类和怪物原本分居两界，后来人类为夺取资源发动战争。双方签订《共存协定》后，怪物进入人类城市，诊所才开业，帮助他们适应新生活。',
   '按上图从左到右排好。拖动画框交换位置，或点开一幅画，选「移动这幅画」，再点另一幅。')];
 }
 function emptyGuide(){
  // Keep the paper blank until the player has actually opened the document.
  const sheet=document.createElement('article');
  sheet.className='puzzle-sheet empty-guide';
  sheet.id='craft-tutorial-title';
  sheet.setAttribute('aria-label','通关攻略');
  sheet.dataset.guideClose='';
  return [sheet];
 }
 function lampGuide(){
  const [project,goal]=Chapter2.recordAnswers;
  const writing=Chapter2.step==='answers';
  const instructions=page('拼出实验记录','<div class="guide-ink">'+['开灯','关灯','合起来'].map((label,i)=>
   '<figure><b>'+goal[0]+'</b><figcaption>'+label+'</figcaption></figure>').join('')+'</div>',
   '开灯时，纸上的字只写了一半。关灯后，发光的笔画正好补上同一个字缺失的部分。上图以第一个字为例。',
   '点台灯切换明暗，把同一位置的笔画叠起来。两种光线都看过后，点「整理记录」。',writing?'next':'');
  if(!writing)return [instructions];
  return [instructions,
   page('完整记录','<dl class="guide-record"><dt>研究项目</dt><dd>'+project+'</dd><dt>研究目标变更记录</dt><dd>'+goal+'</dd></dl>',
   '项目名称写在纸张上方。「能力控制」是原来的目标，变更说明写明研究方向已经调整。把两种光线下的笔画合起来，才能读出新的目标。',
   '回到「整理记录」，亲手填入上面两行内容，再点「整理记录」提交。','back')];
 }
 function floorGuide(){
  const cleared=!document.querySelector('#chapter-three .floor-hatch').inert;
  const sheet=page('找出地下室入口','<div class="guide-floor"><figure><div></div><figcaption>'+(cleared?'露出入口':'移开杂物')+'</figcaption></figure></div>',
   cleared?'杂物已经移开，右下角的地板还可能被对话框挡住。':'系统已经确认地下通道开启、通行权限正常。先检查右侧堆着杂物的地方。',
   cleared?'把下方的对话框向上拖，再点露出的地板入口。':'把右侧的杂物逐件拖到画面边缘，再松手。');
  const room=document.createElement('div');room.style.backgroundImage='url("'+ResearchRoom.floorArt+'")';
  ResearchRoom.decorate(room,cleared);
  sheet.querySelector('.guide-floor figure>div').append(room);
  return [sheet];
 }
 function badgeGuide(){
  return [page('核对工作人员编号','<div class="guide-badge"><img src="art-revision/staff-credential.png" alt="工作证"><div>工作编号<strong>STIN20213303</strong></div></div>',
   '《身份转换记录》写着，病人 000 的原身份已封存，诊所为其建立了工作人员档案。记录末尾的编号和你工作证上的编号完全相同。',
   '点左下角的背包，打开「工作证」，对照上图核对编号。')];
 }
 const guides={lock:lockGuide,frames:galleryGuide,empty:emptyGuide,lamp:lampGuide,floor:floorGuide,badge:badgeGuide};
 function current(){
  if(CabinetScene.active&&CabinetScene.view==='lock'&&GameState.flags.reportCollected&&!GameState.flags.cabinetUnlocked)return 'lock';
  if(Chapter2.active){
   if(Chapter2.step==='frames')return 'frames';
   if(!Chapter2.recordDone){
    if(['lamp','papers'].includes(Chapter2.step))return 'empty';
    if(['record','answers'].includes(Chapter2.step))return 'lamp';
   }
  }
  if(Chapter3.active){
   if(Chapter3.step==='floor')return 'floor';
   if(Chapter3.step==='c4-badge')return 'badge';
  }
  return null;
 }
 function playable(id){
  if(!id||document.hidden||GameClock.paused||InventoryUI.active||InventoryUI.readerActive||DialogueJournal.active||
   StoryPrompt.active||NarrativeDialogue.active||ClinicMap.active||ClinicMap.travelling||ClinicMap.visiting||
   window.RoomExplore?.reviewing||Dispensary.active||ComputerScene.active||document.querySelector('dialog[open],#menu-actions:not([hidden])'))return false;
  if(id==='lock')return !CabinetPuzzle.busy&&!CabinetScene.spinning&&!!document.querySelector('#cabinet-unlock:not([hidden])');
  if(id==='frames')return !!document.querySelector('#chapter-two:not([hidden]) .gallery-frame[draggable=true]');
  if(id==='floor')return !!document.querySelector('#dialogue[data-floor-puzzle]')&&!!document.querySelector('#chapter-three:not([hidden]) .floor-hatch:enabled');
  if(id==='badge')return !!document.querySelector('#dialogue[data-passive][data-entry$="-c4-badge-0"]');
  if(id==='lamp')return !!document.querySelector(Chapter2.step==='answers'?'#chapter-two:not([hidden]) .answer-sheet':'#chapter-two:not([hidden]) .desk-lamp');
  return id==='empty';
 }

 let id=null,elapsed=0,last=null,timer;
 function sync(){
  const next=current();
  if(next!==id){
   button.dispatchEvent(new Event('puzzle:change'));
   id=next;elapsed=0;last=null;
   clearInterval(timer);if(id)timer=setInterval(sync,250);
  }
  const visible=playable(id),now=performance.now();
  if(visible&&last!==null)elapsed+=now-last;
  last=visible?now:null;
  if(button.hidden===visible)button.hidden=!visible;
  if(visible&&id!=='empty')HudTour.introduce('help',button,'点问号，查看当前谜题的通关攻略。');
  button.classList.toggle('puzzle-pulse',visible&&elapsed>=60000&&id!=='floor'&&id!=='empty');
 }
 button.onclick=()=>{
  if(!id||id!==current()||!playable(id))return;
  if(CraftTutorial.showPuzzle(guides[id]())){
   elapsed=0;last=null;sync();
  }
 };
 const observer=new MutationObserver(sync);
 for(const node of document.querySelectorAll('#chapter-two,#chapter-three,#cabinet-scene,#cabinet-unlock,#dialogue,#menu-actions')){
  observer.observe(node,{attributes:true,attributeFilter:['data-step','hidden','data-floor-puzzle','data-passive']});
 }
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 for(const event of ['cabinet:viewchange','cabinet-closed','statechange','visibilitychange','pageshow'])window.addEventListener(event,sync,true);
 sync();
})();
