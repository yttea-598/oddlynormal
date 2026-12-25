// First shift only. Let the same click dismiss the tips AND operate its target.
window.HudTour=(()=>{
 const controls=[
  ['clinic-map-button','地图','前往已探索的房间','east'],
  ['journal-open','历史回顾','重看对白和剧情','west'],
  ['menu-toggle','菜单','存档、声音和设置','south'],
  ['clinic-mail','邮件','查看通知和预约','east'],
  ['inventory-bag','背包','查阅物品和资料','east']
 ];
 let active=null;
 function show(){
  if(active||inHistoryReplay||GameState.stage!=='email')return;
  ItemNotice.dismiss('工作证已放入背包');
  const layer=document.createElement('div');
  layer.id='hud-tour';layer.popover='manual';layer.dataset.noSnapshot='';
  layer.setAttribute('role','status');layer.setAttribute('aria-label','诊所操作说明');
  document.body.append(layer);layer.showPopover();
  const tips=controls.map(([id,title,copy,side])=>{
   const tip=document.createElement('div');tip.className='tour-'+side;
   tip.innerHTML='<strong>'+ClinicText(title)+'</strong><span>'+ClinicText(copy)+'</span>';layer.append(tip);
   return [document.getElementById(id),tip,side];
  });
  const shortcut=document.createElement('div');
  shortcut.className='tour-skip';shortcut.textContent=ClinicText('长按空格快进对话');layer.append(shortcut);
  const events=new AbortController();
  function close(){
   events.abort();observer.disconnect();layer.remove();active=null;
  }
  function layout(){
   if(!layer.isConnected)return;
   const viewport=layer.getBoundingClientRect();
   for(const [button,tip,side] of tips){
    const rect=button?.getBoundingClientRect();
    tip.hidden=!rect?.width||!rect.height||getComputedStyle(button).visibility==='hidden'||button.closest('[hidden]');
    if(tip.hidden)continue;
    const x=rect.left-viewport.left+rect.width/2,y=rect.top-viewport.top+rect.height/2;
    const left=side==='east'?x+rect.width/2+10:side==='west'?x-rect.width/2-10-tip.offsetWidth:x-tip.offsetWidth+16;
    const top=side==='south'?y+rect.height/2+10:y-tip.offsetHeight/2;
    tip.style.left=Math.round(Math.max(4,Math.min(left,viewport.width-tip.offsetWidth-4)))+'px';
    tip.style.top=Math.round(Math.max(4,Math.min(top,viewport.height-tip.offsetHeight-4)))+'px';
   }
  }
  const observer=new ResizeObserver(layout);
  for(const [control] of tips)if(control)observer.observe(control);
  observer.observe(layer);active=close;
  for(const type of ['pointerdown','keydown','chapter:stage'])window.addEventListener(type,close,{capture:true,signal:events.signal});
  layout();requestAnimationFrame(layout);
 }
 // A control can be recreated many times, including after loading a different save.
 // Share its introduction across chapters, but keep demos and replays isolated.
 const seen=new Set();
 const storageKey=key=>'controlIntro.'+GameState.mode+'.'+key;
 function remember(key){
  seen.add(key);
  try{StoryStorage.setItem(storageKey(key),'1')}catch{}
 }
 function introduce(key,button,copy,{cabinet=false,once=cabinet?'cabinetHelp':key}={}){
  // 配药柜要单独介绍一次，旧版通用问号记录、其他谜题均不能提前消耗它。
  if(!button||inHistoryReplay||seen.has(once))return;
  try{if(StoryStorage.getItem(storageKey(once))){seen.add(once);return}}catch{}
  if(document.hidden||!button.isConnected||button.disabled||!button.getClientRects().length||
     getComputedStyle(button).visibility==='hidden')return;
  const tip=document.createElement('div');
  tip.className='control-intro';tip.dataset.intro=key;tip.dataset.noSnapshot='';
  tip.setAttribute('role','status');
  copy=ClinicText(copy);
  if(cabinet){
   const body=document.createElement('span');
   body.textContent=copy;
   tip.classList.add('cabinet-intro');tip.append(body);
  }else tip.textContent=copy;
  if(button.closest('.tutorial-paper')){
   // Keep the instruction next to its action, inside the paused tutorial.
   button.after(tip);
  }else{
   if(GameClock.paused||document.querySelector('dialog[open]'))return;
   tip.popover='manual';document.body.append(tip);tip.showPopover();
   const events=new AbortController();
   function close(){
    observer.disconnect();events.abort();tip.remove();
   }
   function layout(){
    const r=button.getBoundingClientRect();
    if(!button.isConnected){close();return}
    // 菜单、背包和回顾会暂时隐藏谜题问号，回到同一谜题时恢复提示。
    if(!r.width||!r.height){
     if(button.id==='puzzle-help')tip.style.visibility='hidden';
     else close();
     return;
    }
    tip.style.visibility='';
    const above=r.top>innerHeight/2;
    const x=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,r.right-tip.offsetWidth));
    tip.classList.toggle('above',above);
    tip.style.left=x+'px';
    tip.style.top=(above?r.top-tip.offsetHeight-10:r.bottom+10)+'px';
    tip.style.setProperty('--point',Math.max(16,Math.min(tip.offsetWidth-16,r.left+r.width/2-x))+'px');
   }
   // 问号气泡保留到打开攻略或离开当前操作。
   const observer=new ResizeObserver(layout);
   observer.observe(button);observer.observe(tip);
   button.addEventListener('click',close,{capture:true,signal:events.signal});
   button.addEventListener('puzzle:change',close,{signal:events.signal});
   for(const type of ['chapter:stage','brew:stage'])
    window.addEventListener(type,close,{signal:events.signal});
   window.addEventListener('resize',layout,{signal:events.signal});
   layout();
  }
  remember(once);
  if(once==='firstBrewHelp')remember('cabinetHelp');
  if(cabinet)remember(key);
 }
 function brewingControls(){
  if(!window.Dispensary?.active||GameClock.paused||inHistoryReplay)return;
  const cabinet=Dispensary.phase==='stock';
  const once=cabinet?(Dispensary.firstBrew?'firstBrewHelp':'cabinetHelp'):'help';
  const shelf=document.querySelector('#dispensary');
  if(seen.has(once)||shelf.hasAttribute('data-stock-loading'))return;
  const entering=shelf.getAnimations().find(a=>a.playState==='running'&&a.effect.getKeyframes().some(k=>'opacity' in k));
  if(entering){entering.finished.then(brewingControls,()=>{});return}
  const copy=cabinet?'查看制药攻略和操作教程，部分小游戏还可在这里选择跳过':'点问号，查看操作说明或通关攻略。';
  introduce('help',document.getElementById('brewing-help'),copy,{cabinet,once});
 }
 // Automatic tutorials may cover the controls on arrival. Wait until they are usable.
 for(const event of ['brew:stage','brew:stock-ready','visibilitychange','game:pause','close'])
  window.addEventListener(event,()=>requestAnimationFrame(brewingControls),true);
 function resetFirstBrew(){
  seen.delete('firstBrewHelp');
  try{StoryStorage.removeItem(storageKey('firstBrewHelp'))}catch{}
 }
 return {show,introduce,resetFirstBrew,hide(){active?.()}};
})();
