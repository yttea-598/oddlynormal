// The same instrument shell is reused for samples, recipes and research archives.
window.OldAnalyzerUI=(()=>{
 const housing='seaside/analyzer-home.png';
 const illustrations={
  sample:'<img alt="" src="seaside/compound.png"><img alt="" src="seaside/compound-teal.png">',
  recipes:'<img alt="" src="seaside/guide.png">',
  archives:'<img alt="" src="seaside/clutter-box.png">'
 };
 const arrow='<path fill="currentColor" d="M11 5h5v4h4v4h4v6h-4v4h-4v4h-5v-5h4v-4h4v-4h-4v-4h-4Z"/>';
 const lock='<rect x="6" y="14" width="20" height="15" rx="3" fill="currentColor"/><path d="M10 15v-4a6 6 0 0 1 12 0v4" stroke="currentColor" stroke-width="3"/><path d="M16 20v4" stroke="#dcc19b" stroke-width="3" stroke-linecap="round"/>';
 // 同一张面板由主线和回访共用。没开放的入口不挂回调。
 function home({sample,recipes,archives,close}){
  const panel=document.createElement('article');
  panel.className='analyzer-home';panel.dataset.view='oldHome';
  panel.setAttribute('aria-label','旧药剂分析仪');
  panel.innerHTML=`<img class="instrument-face" src="${housing}" alt="" fetchpriority="high">
   <h1>旧药剂分析仪</h1>
   <button type="button" class="instrument-off"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M16 4v11m-6.8-7a10.4 10.4 0 1 0 13.6 0"/></svg>关闭设备</button>
   <div class="instrument-scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
   <div class="instrument-ready">设备就绪</div><div class="instrument-options"></div>`;
  const guarded=fn=>()=>{if(!GameClock.paused&&!NarrativeDialogue.active)fn()};
  panel.querySelector('.instrument-off').onclick=guarded(close);
  for(const [type,title,description,open] of [
   ['sample','留样检测','读取药剂成分与身体机能反应',sample],
   ['recipes','配方资料',recipes?'辅助原料与制药工艺':'',recipes],
   ['archives','历史研究档案',archives?'研究记录与封存资料':'尚无调阅任务',archives]
  ]){
   const b=document.createElement('button');
   b.type='button';b.dataset.module=type;b.disabled=!open;
   b.innerHTML=`<span class="instrument-art">${illustrations[type]}</span>
    <span><strong>${title}</strong>${description?'<small>'+description+'</small>':''}</span>
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">${open?arrow:lock}</svg>`;
   if(open)b.onclick=guarded(open);
   panel.querySelector('.instrument-options').append(b);
  }
  // 等表盘和图标解码后同时显示，直接读档也不会先闪字。
  panel.classList.add('preparing');
  Promise.allSettled([...panel.querySelectorAll('img')].map(img=>img.decode())).then(()=>{
   if(!panel.querySelector('.instrument-face').naturalWidth)panel.classList.add('plain');
   panel.classList.remove('preparing');
  });
  return panel;
 }
 function create({title,view,home,close,deviceName='旧药剂分析仪'}){
  const shell=document.createElement('article');shell.className='old-analyzer';shell.dataset.view=view;shell.setAttribute('aria-label',deviceName);
  shell.innerHTML='<header class="old-analyzer-heading"><h1></h1><nav></nav></header><div class="terminal-body"></div>';
  shell.querySelector('h1').textContent=deviceName;
  shell.querySelector('.terminal-body').setAttribute('aria-label',title);
  const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(!GameClock.paused&&!NarrativeDialogue.active)fn()};shell.querySelector('nav').append(b)};
  if(home&&view!=='oldHome')add(['transferred','transferRecord'].includes(view)?'返回历史研究档案':'返回主面板',home);if(close)add('关闭设备',close);
  return shell;
 }
 function analysisPanel(key,title,...sample){
  const panel=document.createElement('section');panel.className='c4-analysis';panel.dataset.instrument=key;
  panel.setAttribute('role','status');
  panel.innerHTML=`<h1></h1>
   <div class="analysis-display" aria-hidden="true">
    <div class="analysis-cell"><i></i></div>
    <svg viewBox="0 0 180 72" preserveAspectRatio="none"><path pathLength="1" d="M0 60H15l4-3 3 3h6l5-13 4 13h6l7-41 7 41h10l5-6 3 6h9l7-26 5 26h11l4-8 4 8h10l8-49 6 49h7l4-13 4 13h20"/></svg>
   </div><p>正在读取中</p>`;
  panel.querySelector('h1').textContent=title;
  panel.querySelector('.analysis-cell').prepend(...sample);
  return panel;
 }
 function setTurn(view,next){
  view.querySelector('.paper-turn')?.remove();
  if(!next)return;
  next.setAttribute('aria-label',next.textContent);next.title=next.textContent;
  next.className='paper-turn';next.textContent='';view.append(next);
 }
 function readPaper(root,content,controls=[],next=null){
  const view=document.createElement('div');view.className='c4-reading';
  const scroll=document.createElement('div');scroll.className='c4-reading-scroll';scroll.tabIndex=0;
  if(content.classList.contains('ch3-paper'))content.classList.replace('ch3-paper','c4-document');
  if(content.classList.contains('c4-document')){
   view.classList.add('c4-folio');
   scroll.removeAttribute('tabindex');
   content.tabIndex=0;
  }
  scroll.append(content);view.append(scroll);
  setTurn(view,next);
  if(controls.length){
   const nav=document.createElement('nav');nav.className='c4-page-actions';
   nav.append(...controls);view.append(nav);
  }
  root.append(view);
  return view;
 }
 return {create,home,housing,readPaper,setTurn,analysisPanel,scanDuration:2500};
})();
window.MachineActivity=(()=>{
 async function react(img,kind){
  if(!img)return;
  if(kind==='printer')ClinicAudio.printer();else ClinicAudio.analyzer();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // 机械声让身体短暂摇摆。独立的 rotate 不抢占悬浮、穿墙或淡出的属性。
  const alpha=Number(getComputedStyle(img).opacity);
  const reaction=GameClock.animate(img,[1,.24,.92,.48,1,.16,.8,1].map((value,i)=>({
   opacity:alpha*value,rotate:(i===1?-2:i===3?1.5:i===5?-1:0)+'deg'
  })),{duration:1160,easing:'ease-in-out'});
  try{await reaction.finished}catch{}finally{reaction.cancel()}
 }
 return {react};
})();
