// 菜单挂在当前顶层对话框内，开场、烟雾、背包与特写中均可访问。
window.GameMenu = (() => {
 const svg=PixelUI.icon;
 const toolbar=document.createElement('div');toolbar.id='game-menu';toolbar.popover='manual';toolbar.dataset.noSnapshot='';
 toolbar.innerHTML=`<div class="menu-heading"><button id="journal-open" aria-label="历史回顾" title="历史回顾" type="button" aria-haspopup="dialog">历史回顾</button><button id="menu-toggle" aria-label="菜单" aria-expanded="false" aria-controls="menu-actions">${svg('menu')}</button></div><div id="menu-actions" hidden><button id="menu-restart" type="button">返回主菜单</button><button id="menu-saves" type="button" aria-haspopup="dialog">存档 / 读档</button><button id="menu-pause" aria-label="暂停" title="暂停">${svg('pause')}</button><button id="menu-music" aria-label="背景音乐" aria-pressed="true" title="关闭背景音乐">${svg('music')}</button><button id="menu-settings" aria-label="设置" title="设置">${svg('settings')}</button></div>`;
 const overlay=document.createElement('dialog');overlay.id='pause-screen';overlay.innerHTML=`<div class="pause-message"><small>见怪不怪</small><p>歇一会儿</p><button id="resume-game" aria-label="继续游戏" title="继续游戏">${svg('play')}<span>继续游戏</span></button></div>`;
 document.body.append(toolbar,overlay);
 const toggle=toolbar.querySelector('#menu-toggle'),actions=toolbar.querySelector('#menu-actions'),pauseButton=toolbar.querySelector('#menu-pause');let previousFocus=null,focusBeforeMenu=null;
 const musicButton=toolbar.querySelector('#menu-music');
 function syncMusic(){const muted=window.ChapterMusic?.muted;musicButton.innerHTML=svg(muted?'muted':'music');musicButton.setAttribute('aria-pressed',String(!muted));musicButton.title=muted?'开启背景音乐':'关闭背景音乐'}
 musicButton.onclick=()=>{ClinicAudio.start();ChapterMusic.setMuted(!ChapterMusic.muted);DialogueJournal.action(ChapterMusic.muted?'关闭了背景音乐。':'开启了背景音乐。')};window.addEventListener('music:change',syncMusic);syncMusic();
 function panel(open){if(open&&!toolbar.contains(document.activeElement))focusBeforeMenu=document.activeElement;actions.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 function sync(){
  if(document.querySelector('#save-dialog[open]')){if(toolbar.matches(':popover-open'))toolbar.hidePopover();return}
  const parent=overlay.open?overlay:document.querySelector('#inventory-reader[open]')||document.querySelector('#modal[open]')||document.querySelector('#name-dialog[open]')||document.querySelector('#story-prompt[open]')||document.querySelector('#clinic-map[open]')||document.querySelector('.revisit-shell[open]')||document.querySelector('.map-room-visit[open]')||document.body;
  if(toolbar.parentElement!==parent){if(toolbar.matches(':popover-open'))toolbar.hidePopover();parent.append(toolbar)}
  if(!toolbar.matches(':popover-open'))toolbar.showPopover();
 }
 function pause({keepMusic=false}={}){
  if(GameClock.paused)return;DialogueJournal.action('暂停了游戏。');previousFocus=toolbar.contains(document.activeElement)?focusBeforeMenu:document.activeElement;GameClock.pause({keepMusic});overlay.showModal();pauseButton.innerHTML=svg('play');pauseButton.setAttribute('aria-label','继续');pauseButton.title='继续';panel(false);sync();overlay.querySelector('#resume-game').focus();
 }
 function resume(){
  if(!GameClock.paused)return;DialogueJournal.action('继续了游戏。');overlay.close();pauseButton.innerHTML=svg('pause');pauseButton.setAttribute('aria-label','暂停');pauseButton.title='暂停';panel(false);sync();GameClock.resume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
 function restart(){if(inHistoryReplay){JournalReplay.exit();return}DialogueJournal.action('返回了主菜单。');const url=new URL(location.href);url.search='';url.hash='';location.assign(url.href)}
 toolbar.addEventListener('focusin',e=>{if(e.relatedTarget&&!toolbar.contains(e.relatedTarget))focusBeforeMenu=e.relatedTarget});
 toolbar.querySelector('#menu-saves').onclick=()=>{panel(false);window.GameSaves?.open()};
 toolbar.querySelector('#journal-open').onclick=()=>{panel(false);DialogueJournal.open()};
 toggle.onclick=()=>{DialogueJournal.action(actions.hidden?'打开了游戏菜单。':'收起了游戏菜单。');panel(actions.hidden)};pauseButton.onclick=()=>GameClock.paused?resume():pause();toolbar.querySelector('#menu-restart').onclick=restart;toolbar.querySelector('#menu-settings').onclick=()=>{panel(false);PixelUI.openSettings()};overlay.querySelector('#resume-game').onclick=resume;
 overlay.addEventListener('cancel',e=>{e.preventDefault();resume()});
 document.addEventListener('pointerdown',e=>{if(!toolbar.contains(e.target))panel(false)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!window.GameSaves?.active&&(!actions.hidden||GameClock.paused)){e.preventDefault();e.stopImmediatePropagation();if(GameClock.paused)resume();else panel(false)}},true);
 // WebKit 进入全屏时可能把根元素放到原有弹窗和工具栏之上，导致看得见却点不到。
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement!==document.documentElement)return;
  const settings=document.querySelector('#pixel-settings[open]');
  if(settings){
   const stack=document.elementsFromPoint(innerWidth/2,innerHeight/2);
   if(settings.contains(stack[0]))return;
   // 从下至上重新置顶，保留原节点和设置值，仅忽略本次重排触发的关闭事件。
   const focus=document.activeElement;
   for(const dialog of stack.reverse().filter(el=>el.matches('dialog[open]'))){
    dialog.addEventListener('close',e=>e.stopImmediatePropagation(),{capture:true,once:true});
    dialog.close();dialog.showModal();
   }
   focus?.focus({preventScroll:true});return;
  }
  if(toolbar.matches(':popover-open')){toolbar.hidePopover();sync()}
 });
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 sync();
 return {pause,resume,restart,sync,get paused(){return GameClock.paused}};
})();
