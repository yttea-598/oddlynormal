window.TitleScreen = (() => {
 const root=document.createElement('section');root.id='title-screen';root.hidden=true;document.body.append(root);
 function shell(label,heading){root.className='title-subpage';root.hidden=false;root.replaceChildren();const panel=document.createElement('div');panel.className='title-panel';
  const tag=document.createElement('p');tag.className='title-label';tag.textContent=label;const h=document.createElement('h1');h.textContent=heading;panel.append(tag,h);root.append(panel);return panel}
 function action(parent,label,fn,disabled=false){const b=PixelUI.button(label,fn,{disabled});if(['返回','返回试玩菜单','返回完整游戏','返回主菜单'].includes(label)){b.dataset.sceneBack='';b.dataset.sceneBackLabel=label}parent.append(b);return b}
 async function full(){const host=PixelUI.screenHost;try{if(!host.fullscreenElement)await host.documentElement.requestFullscreen()}catch{}}
 // 题字沿用游戏的 SVG，直接在书页上以红墨印出，离线同样可见。
 function journalCover(world){
  world.classList.add('journal-world');
  const english=ClinicLanguage.en;
  world.classList.toggle('journal-en',english);
  const fallback='seaside/cover-journal.png',source=window.bookCoverURL||fallback;
  world.innerHTML=`<svg class="journal-desk" aria-hidden="true">
   <defs>
    <svg id="journal-grain-tile" width="240" height="78" viewBox="0 0 159 61" overflow="hidden" preserveAspectRatio="none">
     <image href="${source}" width="1672" height="941"/>
    </svg>
    <pattern id="journal-grain" patternUnits="userSpaceOnUse" width="480" height="156">
     <use href="#journal-grain-tile"/>
     <use href="#journal-grain-tile" transform="translate(480 0) scale(-1 1)"/>
     <use href="#journal-grain-tile" transform="translate(0 156) scale(1 -1)"/>
     <use href="#journal-grain-tile" transform="translate(480 156) scale(-1 -1)"/>
    </pattern>
   </defs>
   <rect fill="url(#journal-grain)" width="100%" height="100%"/>
  </svg>
  <div class="journal-spread">
   <img class="title-landscape" fetchpriority="high" src="${source}" alt="" draggable="false">
   <img class="journal-vitra" src="seaside/vitra-sticker.png" alt="" draggable="false">
   <div class="journal-identity">
    ${english?'<h1 aria-label="Oddly Normal"><img src="seaside/wordmark-en.svg" alt="" draggable="false"></h1>':`<h1 aria-label="oddlynormal·见怪不怪"><img src="art-revision/title-wordmark.svg" alt="" draggable="false"></h1>
    <div class="journal-latin" aria-hidden="true"><i></i>oddlynormal<i></i></div>`}
   </div>
   <nav class="title-menu journal-menu" aria-label="${english?'Main menu':'主菜单'}"></nav>
   <svg class="journal-seal" viewBox="0 0 80 80" aria-hidden="true" fill="none">
    <defs><filter id="journal-ink"><feFlood flood-color="#863d35"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>
  <g stroke="currentColor"><circle cx="40" cy="40" r="37" stroke-width="2.1" stroke-dasharray="66 2 87 1 72 4"/><circle cx="40" cy="40" r="32" stroke-width="1.3"/><path d="M14 41h5m42 0h5M40 13v4m0 45v5" stroke-width="1.9"/></g>
  <path fill="currentColor" fill-rule="evenodd" d="M33 22h14v5H33Zm1.5 7h11v3.5a14 14 0 1 1-11 0Zm3.3 9v4.4h-4.5V47h4.5v4.5h4.5V47H47v-4.6h-4.7V38Z"/>
 </svg>
  </div>`;
  // 网页精简封面解码失败时，书页和桌面纹理一起切回原来的图片。
  if(source!==fallback){
   const img=world.querySelector('.title-landscape');
   img.addEventListener('error',e=>{
    e.stopImmediatePropagation();
    delete window.bookCoverURL;
    world.querySelector('.journal-desk image').setAttribute('href',fallback);
    img.src=fallback;
   },{once:true});
  }
 }
 function journalEntry(menu,label,handler,disabled){
  label=ClinicLanguage.menu(label);
  // Safari 默认不会把焦点移到鼠标点选的按钮。弹窗关闭后应回到目录的这一行。
  const b=PixelUI.button(label,e=>{b.focus({preventScroll:true});handler(e)},{disabled});
  b.className='journal-item';b.setAttribute('aria-label',label);
  const page=document.createElement('em');
  page.setAttribute('aria-hidden','true');page.textContent=String(menu.childElementCount+1).padStart(2,'0');
  b.append(document.createElement('i'),page);
  if(disabled)b.title=ClinicLanguage.en?'No save data':'暂无存档';
  const mark=()=>{
   if(b.disabled)return;
   menu.querySelector('.chosen')?.classList.remove('chosen');b.classList.add('chosen');
  };
  b.addEventListener('pointerenter',mark);
  b.addEventListener('focus',mark);
  if(!menu.childElementCount)mark();
  menu.append(b);return b;
 }
 // 在跳过按钮 Tab 停靠的浏览器中，也可直接从方向键进入目录。
 document.addEventListener('keydown',e=>{
  if(e.target!==document.body||e.defaultPrevented||root.hidden||root.inert||document.querySelector('dialog[open]'))return;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const menu=root.querySelector('.journal-world.art-ready .journal-menu');
  if(!menu)return;
  e.preventDefault();
  const items=menu.querySelectorAll('button:enabled');
  items[['End','ArrowUp','ArrowLeft'].includes(e.key)?items.length-1:0]?.focus({preventScroll:true});
 });
 function open(){
  const s=Chapter1.saved(),s2=Chapter2.saved(),current=window.GameSaves?.latest();
  if(Chapter2.preview){
   const p=shell('见怪不怪','第二章 试玩');
   action(p,current||s2?'继续 第二章 试玩':'开始 第二章 试玩',async()=>{if(current){await full();GameSaves.load(current);return}full();Chapter2.start({resume:!!s2,origin:s?.stage==='scene8_complete'?s:null})});
   action(p,'读取存档',()=>GameSaves.open());
   action(p,'查看诊所历史记录',()=>{root.className='film-screen';const history=ClinicHistory.create(open,{replay:true,log:false});root.replaceChildren(history.element);const back=action(root,'返回试玩菜单',()=>{history.cleanup();open()});back.className='film-preview-back';history.focus()});
   if(s2)action(p,'历史回顾',()=>DialogueJournal.open({...s2,flags:s?.flags||{},historyVersion:2}));
   if(s2)action(p,'重新试玩 第二章',()=>{const q=shell('第二章 试玩','重新开始试玩？');action(q,'重新开始',()=>{GameSaves.newJourney();Chapter2.clear();Chapter2.start({origin:s?.stage==='scene8_complete'?s:null})});action(q,'返回',open)});
   action(p,'返回完整游戏',()=>{const url=new URL(location.href);url.search='';location.assign(url)});action(p,'设置',PixelUI.openSettings);return;
  }
  root.hidden=false;root.className='title-home';root.replaceChildren();
  const world=document.createElement('div');world.className='title-world';
  const journal=document.documentElement.dataset.cover==='journal';
  if(journal)journalCover(world);
  else world.innerHTML='<div class="title-art"><img class="title-landscape" fetchpriority="high" src="seaside/cover-'+document.documentElement.dataset.cover+'.png" alt="" draggable="false"><div class="title-identity"><h1 class="title-wordmark" aria-label="oddlynormal·见怪不怪"><img src="art-revision/title-wordmark.svg" alt="" draggable="false"></h1></div></div><nav class="title-menu" aria-label="主菜单"></nav><div class="title-bottom"><span>药剂 · 诊疗 · 小镇旧事</span></div>';
  if(!journal&&ClinicLanguage.en)world.querySelector('.title-identity').innerHTML='<h1>Oddly Normal</h1>';
  const menu=world.querySelector('.title-menu');
  // Small enamel motifs for the same menu actions as the original title.
 const motifs={
  door:'<path d="M8 54V23C8 0 52 0 52 23V54Z" fill="#dfb17a"/><path d="M12 54V23C12 5 48 5 48 23V54Z" fill="#ffedbf"/><path d="M12 54V23C12 16 18 12 27 11L37 7V54L21 59Z" fill="#567184"/><path d="M17 30V22Q18 17 30 15V29ZM17 35L31 34V49L17 51Z" fill="#b0c4c3" stroke-width="1.6"/><circle cx="32" cy="32" r="3.3" fill="#edb361"/><path d="M4 55H60" stroke="#bf8c60"/><path d="M52 14v16m-7-8h14" stroke="#fff1c8" stroke-width="3.5"/>',
  book:'<path d="M13 48V11Q13 5 20 5L53 8V57H17Q12 57 12 51Z" fill="#86474a"/><path d="M12 51L12 12Q12 5 20 5L48 8V45L17 45Q12 45 12 51Z" fill="#aa5650"/><path d="M18 7L18 44" stroke="#6b3b37"/><path d="M18 45H50V55H18Q10 54 13 48Q14 45 18 45Z" fill="#ffe4b3"/><path d="M23 15L41 16V28L23 27Z" fill="#f4d4a2" stroke-width="1.6"/><path d="M29 21H35M25 35H39" stroke="#ca945c" stroke-width="2.5"/><path d="M33 48V60L38 56L43 60V48" fill="#739c9d" stroke="#334852" stroke-width="1.7"/>',
  settings:'<g fill="#d8a161"><path d="M27 6H38L39 13L45 16L52 13L58 22L51 28V35L57 41L52 50L44 47L39 50L37 58H26L24 50L18 47L11 50L6 40L12 35V28L6 23L12 13L19 16L25 13Z"/><circle cx="32" cy="32" r="15" fill="#f3cf92" stroke-width="2"/><circle cx="32" cy="32" r="7" fill="#506173"/></g>'
 };
 function entry(label,description,symbol,handler,disabled=false){
   if(journal)return journalEntry(menu,label,handler,disabled);
   const b=PixelUI.button(label,handler,{symbol,disabled});b.classList.add('title-entry');
   const icon=b.querySelector('svg');icon.setAttribute('viewBox','0 0 64 64');icon.removeAttribute('shape-rendering');icon.innerHTML='<g stroke="#694536" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+motifs[symbol]+'</g>';
   b.setAttribute('aria-label',label);const details=document.createElement('small');details.textContent=description;b.append(details);menu.append(b);return b}
  const startButton=entry('开始游戏','开启新的故事','door',()=>{if(s||s2||current){const q=shell('能力调适诊所','开启新的旅程？');q.insertAdjacentHTML('beforeend','<p class="title-confirm-copy">上次旅程将结束；手动存档仍会保留。</p>');action(q,'重新开始',begin);action(q,'返回',open)}else begin()});
  PixelArt.onIntent(startButton,()=>world.classList.contains('art-ready')?[ClinicHistory.firstArt]:[]);
  entry('继续游戏',current||s||s2?'接续上次的旅程':'暂无存档','book',async()=>{if(current){await full();GameSaves.load(current);return}full();root.hidden=true;if(s2&&(!s||s.stage==='scene8_complete'))Chapter2.start({resume:true,origin:s||{name:s2.name||'药剂师',flags:{introComplete:true,guideCollected:true,registerCollected:true,basicRead:true,oldGuideCollected:true},journal:[],historyVersion:2}});else Chapter1.restore(s)},!current&&!s&&!s2);
  const load=()=>GameSaves.open(),endings=()=>Chapter4.openEndings();
  const history=()=>DialogueJournal.open(s2&&s?.stage==='scene8_complete'?{...s,journal:s2.journal}:s);
  if(journal){
   journalEntry(menu,'读取存档',load);
   journalEntry(menu,'结局回顾',endings);
   journalEntry(menu,'设置',PixelUI.openSettings);
   if(s)journalEntry(menu,'历史回顾',history);
  }else{
   entry('设置','声音与画面','settings',PixelUI.openSettings);
   const bottom=world.querySelector('.title-bottom');
   if(s)bottom.append(PixelUI.button('历史回顾',history,{secondary:true}));
   bottom.append(PixelUI.button('结局回顾',endings,{secondary:true}),PixelUI.button('读取存档',load,{secondary:true}));
  }
  root.append(world);
  const landscape=world.querySelector('.title-landscape');
  const revealTitle=()=>world.classList.add('art-ready');
  PixelArt.watchScene(landscape,world,revealTitle,journal?undefined:'chapter2-art/title-town-matte.png');
  // Arrow navigation supplements native Tab/Enter; disabled entries are skipped.
  menu.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const entries=[...menu.querySelectorAll('button:not(:disabled)')],i=entries.indexOf(document.activeElement);const n=e.key==='Home'?0:e.key==='End'?entries.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+entries.length)%entries.length;e.preventDefault();entries[n]?.focus()});
 }
 function begin(){
  GameSaves.newJourney();HudTour.resetFirstBrew();Chapter2.clear();DialogueJournal.reset();full();try{StoryStorage.removeItem('crock.chapter1.final.v1')}catch{}
  playOpening(0);
 }
 function playOpening(startIndex){
  // 封面或确认框保留到第一张画面就绪，避免网速较慢时出现黑屏。
  if(root.hasAttribute('aria-busy'))return;
  root.hidden=false;root.inert=true;root.setAttribute('aria-busy','true');
  const wait=document.createElement('span');wait.className='scene-load-status';wait.textContent='诊所历史载入中…';
  const timer=setTimeout(()=>root.append(wait),550);
  const onFirstFrame=stage=>{
   clearTimeout(timer);root.inert=false;root.removeAttribute('aria-busy');
   root.className='film-screen';root.replaceChildren(stage);
   stage.querySelector('button').focus({preventScroll:true});
  };
  ClinicHistory.create(()=>{
   // 保留最后的派遣信画面直到章标题完全盖住，不能提前露出诊疗室。
   root.inert=true;document.querySelector('main').inert=true;
   Chapter1.newGame('intro',()=>{root.replaceChildren();root.hidden=true;root.inert=false});
  },{startIndex,onFirstFrame});
 }
 let chapterTransition=false;
 async function completed(){
  if(chapterTransition||Chapter2.active)return;
  if(inHistoryReplay){
   const p=shell('','第一章');
   action(p,'进入 第二章',()=>Chapter2.start());action(p,'历史回顾',()=>DialogueJournal.open());action(p,'回到诊疗室',()=>{root.hidden=true;document.querySelector('#scene-curtain').hidden=true;Dispensary.clearDraft();GameState.setStage('review');DialogueJournal.action('返回诊疗室。')});action(p,'返回主菜单',()=>{DialogueJournal.action('返回了主菜单。');location.reload()});return;
  }
  chapterTransition=true;root.hidden=true;document.querySelector('main').inert=true;
  try{await NarrativeDialogue.hide();await SceneCurtain.title('第二章',()=>Chapter2.start({entryTitleShown:true}),{delayBefore:2400})}finally{chapterTransition=false}
 }

 return {open,completed,playOpening};
})();
