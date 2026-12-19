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
   tip.innerHTML='<strong>'+title+'</strong><span>'+copy+'</span>';layer.append(tip);
   return [document.getElementById(id),tip,side];
  });
  const shortcut=document.createElement('div');
  shortcut.className='tour-skip';shortcut.textContent='长按空格快进对话';layer.append(shortcut);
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
 return {show,hide(){active?.()}};
})();
