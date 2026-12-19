// Keep the answers separate from the playable controls, even while reading a saved game.
(() => {
 if(inHistoryReplay)return;
 const button=document.createElement('button');
 button.id='puzzle-help';button.type='button';button.hidden=true;
 button.setAttribute('aria-label','查看解谜教程');button.setAttribute('aria-haspopup','dialog');
 button.innerHTML='?<span role="status" hidden>暂时没思路？点这里查看解谜教程。</span>';
 const tip=button.querySelector('span');
 document.querySelector('#game-menu .menu-heading').prepend(button);

 function page(title,diagram,copy,turn=''){
  const sheet=document.createElement('article');
  sheet.className='puzzle-sheet';
  sheet.innerHTML='<small>解谜教程'+(turn?'　·　'+(turn==='next'?'1 / 2':'2 / 2'):'')+'</small>'+
   '<h2 id="craft-tutorial-title">'+title+'</h2><div class="puzzle-diagram">'+diagram+'</div>'+
   '<p>'+copy+'</p><nav>'+(turn==='back'?'<button data-guide-page="0">上一页</button>':'')+
   '<button data-guide-close>返回解谜</button>'+(turn==='next'?'<button data-guide-page="1">下一页 · 查看答案</button>':'')+'</nav>';
  return sheet;
 }
 function lockGuide(){
  const code=CabinetPuzzle.combination();
  const sheet=page('档案柜密码','', '把中间一排调到 <strong>'+code.join(' ')+'</strong>，再点「开锁」。');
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
   '从左到右按上图排列。拖动两幅画交换位置，也可以点开一幅画，选「移动这幅画」，再点另一幅。')];
 }
 function lampGuide(){
  const [project,goal]=Chapter2.recordAnswers;
  return [page('拼出实验记录','<div class="guide-ink">'+['开灯','关灯','合起来'].map((label,i)=>
   '<figure><b>'+goal[0]+'</b><figcaption>'+label+'</figcaption></figure>').join('')+'</div>',
   '打开台灯，点桌上的纸。再点台灯切换明暗，把同一位置的两半笔画拼起来。两种光线都看过后，点「整理记录」。','next'),
   page('完整记录','<dl class="guide-record"><dt>研究项目</dt><dd>'+project+'</dd><dt>研究目标变更记录</dt><dd>'+goal+'</dd></dl>',
   '回到「整理记录」，把上面两行分别填入对应的空格，再提交核对。','back')];
 }
 function floorGuide(){
  const sheet=page('找出地下室入口','<div class="guide-floor"><figure><div></div><figcaption>移开杂物</figcaption></figure><figure><div></div><figcaption>露出入口</figcaption></figure></div>',
   '把右边的六件杂物逐件拖到画面边缘再松手。按住下方的药剂师对话框往上拖，让出右下角，再点地板上的入口。');
  sheet.querySelectorAll('.guide-floor figure>div').forEach((crop,i)=>{
   const room=document.createElement('div');room.style.backgroundImage='url("'+ResearchRoom.floorArt+'")';
   ResearchRoom.decorate(room,!!i);crop.append(room);
  });
  return [sheet];
 }
 function badgeGuide(){
  return [page('核对工作人员编号','<div class="guide-badge"><img src="art-revision/staff-credential.png" alt="工作证"><div>工作编号<strong>STIN20213303</strong></div></div>',
   '点左下角的背包，打开「工作证」。把证上的工作编号和身份转换记录里的工作人员编号逐位对照。')];
 }
 const guides={lock:lockGuide,frames:galleryGuide,lamp:lampGuide,floor:floorGuide,badge:badgeGuide};
 function current(){
  if(CabinetScene.active&&CabinetScene.view==='lock'&&GameState.flags.reportCollected&&!GameState.flags.cabinetUnlocked)return 'lock';
  if(Chapter2.active){
   if(Chapter2.step==='frames')return 'frames';
   if(!Chapter2.recordDone&&['lamp','papers','paperDiscovery','ink','record','discovery','answers'].includes(Chapter2.step))return 'lamp';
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
  if(id==='lock')return !CabinetPuzzle.busy;
  if(id==='floor')return !!document.querySelector('#dialogue[data-floor-puzzle]');
  if(id==='lamp')return ['lamp','papers','record','answers'].includes(Chapter2.step);
  return true;
 }

 // The invitation is shared across puzzles and reloads. Preview sessions do not consume the story invitation.
 const seenKey=clinicStoragePrefix+'puzzleHelp.intro.'+GameState.mode;
 let encountered=false;
 try{encountered=!!localStorage.getItem(seenKey)}catch{}
 let id=null,first=false,elapsed=0,last=null,timer;
 function sync(){
  const next=current();
  if(next!==id){
   id=next;elapsed=0;last=null;first=false;
   clearInterval(timer);if(id)timer=setInterval(sync,250);
  }
  const visible=playable(id),now=performance.now();
  if(visible&&!encountered){
   first=id!=='floor';encountered=true;
   try{localStorage.setItem(seenKey,'1')}catch{}
  }
  if(visible&&last!==null)elapsed+=now-last;
  last=visible?now:null;
  if(button.hidden===visible)button.hidden=!visible;
  const invite=visible&&first&&elapsed>=30000&&elapsed<38000;
  if(tip.hidden===invite)tip.hidden=!invite;
  button.classList.toggle('puzzle-pulse',visible&&elapsed>=60000);
 }
 button.onclick=()=>{
  if(!id||id!==current()||!playable(id))return;
  if(CraftTutorial.showPuzzle(guides[id]())){
   first=false;elapsed=0;last=null;sync();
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
