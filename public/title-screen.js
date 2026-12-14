window.TitleScreen = (() => {
 const root=document.createElement('section');root.id='title-screen';root.hidden=true;document.body.append(root);
 function shell(label,heading){root.className='title-subpage';root.hidden=false;root.replaceChildren();const panel=document.createElement('div');panel.className='title-panel';
  const tag=document.createElement('p');tag.className='title-label';tag.textContent=label;const h=document.createElement('h1');h.textContent=heading;panel.append(tag,h);root.append(panel);return panel}
 function action(parent,label,fn,disabled=false){const b=PixelUI.button(label,fn,{disabled});if(['返回','返回试玩菜单','返回完整游戏','返回主菜单'].includes(label)){b.dataset.sceneBack='';b.dataset.sceneBackLabel=label}parent.append(b);return b}
 function full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen()?.catch(()=>{})}catch{}}
 function open(){
  const s=Chapter1.saved(),s2=Chapter2.saved(),current=window.GameSaves?.latest();
  if(Chapter2.preview){
   const p=shell('见怪不怪','第二章 试玩');
   action(p,current||s2?'继续 第二章 试玩':'开始 第二章 试玩',()=>{full();if(current){GameSaves.load(current);return}Chapter2.start({resume:!!s2,origin:s?.stage==='scene8_complete'?s:null})});
   action(p,'读取存档',()=>GameSaves.open());
   action(p,'查看诊所历史记录',()=>{root.className='film-screen';const history=ClinicHistory.create(open,{replay:true,log:false});root.replaceChildren(history.element);const back=action(root,'返回试玩菜单',()=>{history.cleanup();open()});back.className='film-preview-back';history.focus()});
   if(s2)action(p,'历史回顾',()=>DialogueJournal.open({...s2,flags:s?.flags||{},historyVersion:2}));
   if(s2)action(p,'重新试玩 第二章',()=>{const q=shell('第二章 试玩','重新开始试玩？');action(q,'重新开始',()=>{GameSaves.newJourney();Chapter2.clear();Chapter2.start({origin:s?.stage==='scene8_complete'?s:null})});action(q,'返回',open)});
   action(p,'返回完整游戏',()=>{const url=new URL(location.href);url.search='';location.assign(url)});action(p,'设置',PixelUI.openSettings);return;
  }
  root.hidden=false;root.className='title-home';root.replaceChildren();
  const world=document.createElement('div');world.className='title-world';
  world.innerHTML='<div class="title-art"><img class="title-landscape" fetchpriority="high" src="town-lossless.webp" alt="蓝天白云下的小镇街道与药剂诊所" draggable="false"><div class="title-identity"><h1 class="title-wordmark" aria-label="见怪不怪"><img src="art-revision/title-wordmark.svg" alt="" draggable="false"></h1></div></div><nav class="title-menu" aria-label="主菜单"></nav><div class="title-bottom"><span>药剂 · 诊疗 · 小镇旧事</span></div>';
  const menu=world.querySelector('.title-menu');
  function entry(label,description,symbol,handler,disabled=false){const b=PixelUI.button(label,handler,{symbol,disabled});b.classList.add('title-entry');b.setAttribute('aria-label',label);const details=document.createElement('small');details.textContent=description;b.append(details);menu.append(b);return b}
  const startButton=entry('开始游戏','开启新的故事','door',()=>{if(s||s2||current){const q=shell('旅程档案','开启新的旅程？');q.insertAdjacentHTML('beforeend','<p class="title-confirm-copy">上次旅程将结束；手动存档仍会保留。</p>');action(q,'重新开始',begin);action(q,'返回',open)}else begin()});
  PixelArt.onIntent(startButton,()=>world.classList.contains('art-ready')?[ClinicHistory.firstArt]:[]);
  entry('继续游戏',current||s||s2?'接续上次的旅程':'暂无存档','book',()=>{full();if(current){GameSaves.load(current);return}root.hidden=true;if(s2&&(!s||s.stage==='scene8_complete'))Chapter2.start({resume:true,origin:s||{name:s2.name||'药剂师',flags:{introComplete:true,guideCollected:true,registerCollected:true,basicRead:true,oldGuideCollected:true},journal:[],historyVersion:2}});else Chapter1.restore(s)},!current&&!s&&!s2);
  entry('设置','声音与画面','settings',PixelUI.openSettings);
  if(s){const journal=PixelUI.button('历史回顾',()=>DialogueJournal.open(s2&&s?.stage==='scene8_complete'?{...s,journal:s2.journal}:s),{secondary:true});world.querySelector('.title-bottom').append(journal)}
  world.querySelector('.title-bottom').append(PixelUI.button('结局回顾',()=>Chapter4.openEndings(),{secondary:true}));
  world.querySelector('.title-bottom').append(PixelUI.button('读取存档',()=>GameSaves.open(),{secondary:true}));
  root.append(world);
  const landscape=world.querySelector('.title-landscape');
  const revealTitle=()=>world.classList.add('art-ready');
  PixelArt.watchScene(landscape,world,revealTitle,'chapter2-art/title-town-matte.png');
  // Arrow navigation supplements native Tab/Enter; disabled entries are skipped.
  menu.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const entries=[...menu.querySelectorAll('button:not(:disabled)')],i=entries.indexOf(document.activeElement);const n=e.key==='Home'?0:e.key==='End'?entries.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+entries.length)%entries.length;e.preventDefault();entries[n]?.focus()});
 }
 function begin(){
  GameSaves.newJourney();Chapter2.clear();DialogueJournal.reset();full();try{StoryStorage.removeItem('crock.chapter1.final.v1')}catch{}
  playOpening(0);
 }
 function playOpening(startIndex){
  root.hidden=false;root.className='film-screen';
  const history=ClinicHistory.create(()=>{root.replaceChildren();root.hidden=true;document.querySelector('main').inert=true;Chapter1.newGame()},{startIndex});
  root.replaceChildren(history.element);history.focus();
 }
 let chapterTransition=false;
 async function completed(){
  if(chapterTransition||Chapter2.active)return;
  if(inHistoryReplay){
   const p=shell('','第一章');
   action(p,'进入 第二章',()=>Chapter2.start());action(p,'历史回顾',()=>DialogueJournal.open());action(p,'回到诊疗室',()=>{root.hidden=true;document.querySelector('#scene-curtain').hidden=true;Dispensary.clearDraft();GameState.setStage('review');DialogueJournal.action('返回诊疗室。')});action(p,'返回主菜单',()=>{DialogueJournal.action('返回了主菜单。');location.reload()});return;
  }
  chapterTransition=true;root.hidden=true;document.querySelector('main').inert=true;
  try{await NarrativeDialogue.hide();await SceneCurtain.title('第二章',()=>{},{delayBefore:2400,reveal:'fade'});await Chapter2.start({entryTitleShown:true})}finally{chapterTransition=false}
 }

 return {open,completed,playOpening};
})();
