// The same instrument shell is reused for samples, recipes and research archives.
window.OldAnalyzerUI=(()=>{
 const icons={sample:'<path d="M12 3h8v4h-2v8l7 11v3H7v-3l7-11V7h-2z"/><path d="M11 22h10"/>',recipes:'<path d="M4 9h10l3-4h11v23H4z"/><path d="M10 15h12M10 20h12"/>',archives:'<path d="M5 4h22v25H5zM5 16h22M12 10h8M12 22h8"/>',maintenance:'<path d="M5 5h22v22H5zM10 11h12M10 16h12M10 21h7"/>'};
 function icon(type){return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges">'+icons[type]+'</svg>'}
 function create({title,view,home,close,deviceName='旧药剂分析仪'}){
  const shell=document.createElement('article');shell.className='old-analyzer';shell.dataset.view=view;shell.setAttribute('aria-label',deviceName);
  shell.innerHTML='<header class="old-analyzer-heading"><h1></h1><nav></nav></header><div class="terminal-body"></div>';
  shell.querySelector('h1').textContent=deviceName;
  shell.querySelector('.terminal-body').setAttribute('aria-label',title);
  const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(!GameClock.paused&&!NarrativeDialogue.active)fn()};shell.querySelector('nav').append(b)};
  if(home&&view!=='oldHome')add(['transferred','transferRecord'].includes(view)?'返回历史研究档案':'返回主面板',home);if(close)add('关闭设备',close);
  return shell;
 }
 function module({type,title,description,locked=false,onClick}){const b=document.createElement('button');b.type='button';b.className='instrument-module';b.dataset.module=type;b.disabled=locked;b.innerHTML=icon(type)+'<strong></strong><small></small>';b.querySelector('strong').textContent=title;b.querySelector('small').textContent=description;b.onclick=onClick;return b}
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
  if(next){
   next.setAttribute('aria-label',next.textContent);next.title=next.textContent;
   next.className='paper-turn';next.textContent='';view.append(next);
  }
  if(controls.length){
   const nav=document.createElement('nav');nav.className='c4-page-actions';
   nav.append(...controls);view.append(nav);
  }
  root.append(view);
  return view;
 }
 return {create,module,readPaper,analysisPanel,scanDuration:2500};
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
