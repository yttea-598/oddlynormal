/* Shared, code-drawn UI primitives. Art, scene coordinates and story state stay independent. */
window.PixelUI = (() => {
 const shapes = {
  menu:'M3 4h18v3H3zM3 11h18v3H3zM3 18h18v3H3z',
  pause:'M5 3h5v18H5zM14 3h5v18h-5z',
  play:'M6 3h3v3h4v3h4v3h3v3h-3v3h-4v3H6z',
  door:'M5 2h13v20h-4V5H8v17H3v-3h2zM10 12h2v3h-2z',
  book:'M3 3h8v2h2V3h8v18h-8v1h-2v-1H3zM5 5v14h5V6H5zM14 6v13h5V5h-5z',
  settings:'M9 2h6v3h3v3h3v8h-3v3h-3v3H9v-3H6v-3H3V8h3V5h3zM9 9v6h6V9z',
  music:'M9 4h12v13h-3v3h-5v-6h5V8h-6v11H9v3H4v-6h5z',
  muted:'M9 4h12v7h-3V8h-6v11H9v3H4v-6h5zM15 13h3v3h3v3h-3v3h-3v-3h-3v-3h3z',
  bottle:'M8 2h8v3h-1v4h3v3h2v9H4v-9h2V9h3V5H8zM8 12v6h8v-6z',
  arrow:'M8 3h3v3h3v3h3v6h-3v3h-3v3H8v-6h3V9H8z',
  close:'M4 3h3v3h3v3h4V6h3V3h3v4h-3v3h-3v4h3v3h3v4h-3v-3h-3v-3h-4v3H7v3H4v-4h3v-3h3v-4H7V7H4z'
 };
 function icon(name){return `<svg class="pixel-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${shapes[name]||shapes.book}"/></svg>`}
 function button(label,handler,{symbol,secondary=false,disabled=false}={}){
  const b=document.createElement('button');b.type='button';b.className='pixel-button'+(secondary?' secondary':'');b.disabled=disabled;
  if(symbol)b.innerHTML=icon(symbol);const text=document.createElement('span');text.textContent=label;b.append(text);b.onclick=handler;return b;
 }
 const settings=document.createElement('dialog');settings.id='pixel-settings';settings.setAttribute('aria-labelledby','pixel-settings-title');
 settings.innerHTML='<form method="dialog" class="pixel-settings-paper"><header><p>见怪不怪</p><h1 id="pixel-settings-title">设置</h1><button class="pixel-close" aria-label="关闭设置" value="close">×</button></header><div class="pixel-audio-options"></div><footer></footer></form>';
 settings.querySelector('.pixel-close').dataset.sceneBack='';
 let lastFocus=null,resumeAfter=false;
 function closeSettings(){if(settings.open)settings.close()}
 const language=button(ClinicLanguage.en?'Language':'语言',ClinicLanguage.open,{secondary:true});
 language.id='settings-language';
 language.setAttribute('aria-haspopup','dialog');
 language.setAttribute('aria-controls','language-picker');
 const current=document.createElement('span');
 current.textContent=ClinicLanguage.en?'English':'中文';
 language.append(current);
 settings.querySelector('.pixel-audio-options').append(language);
 for(const [key,label] of [['music','背景音乐'],['sfx','游戏音效']]){
  const row=document.createElement('label');row.className='pixel-audio-row';
  row.innerHTML=`<span>${label}</span><output for="volume-${key}"></output><input id="volume-${key}" type="range" min="0" max="100" step="1" aria-label="${label}">`;
  const input=row.querySelector('input'),output=row.querySelector('output');
  input.oninput=()=>{ChapterAudio.set(key,Number(input.value)/100);output.value=input.value+'%'};
  settings.querySelector('.pixel-audio-options').append(row);
 }
 const screenHost=window.frameElement?.id==='save-session'?parent.document:document;
 const fullscreen=button('进入全屏',async()=>{try{if(screenHost.fullscreenElement)await screenHost.exitFullscreen();else await screenHost.documentElement.requestFullscreen()}catch{fullscreen.textContent='此窗口不支持全屏'}},{secondary:true});
 const syncFull=()=>{fullscreen.querySelector('span')?.replaceChildren(document.createTextNode(screenHost.fullscreenElement?'退出全屏':'进入全屏'))};
 settings.querySelector('footer').append(fullscreen,button('完成',closeSettings));
 screenHost.addEventListener('fullscreenchange',syncFull);
 if(screenHost!==document)window.addEventListener('pagehide',()=>screenHost.removeEventListener('fullscreenchange',syncFull),{once:true});
 document.addEventListener('keydown',e=>{if(settings.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeSettings()}},true);
 settings.addEventListener('cancel',e=>{e.preventDefault();closeSettings()});
 settings.addEventListener('close',()=>{if(resumeAfter)window.GameMenu?.resume();resumeAfter=false;if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
 document.body.append(settings);
 function openSettings(){
  if(settings.open)return;lastFocus=document.activeElement;
  const titleOpen=document.querySelector('#title-screen:not([hidden]):not(.film-screen)');
  resumeAfter=!titleOpen&&!GameClock.paused;if(resumeAfter)window.GameMenu?.pause({keepMusic:true});
  for(const key of ['music','sfx']){const input=settings.querySelector('#volume-'+key);input.value=Math.round(ChapterAudio.level(key)*100);input.previousElementSibling.value=input.value+'%'}
  syncFull();settings.showModal();settings.querySelector('input').focus({preventScroll:true});
 }
 return {icon,button,openSettings,screenHost};
})();
