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
  if(home)add('主面板',home);if(close)add('关闭设备',close);
  return shell;
 }
 function module({type,title,description,locked=false,onClick}){const b=document.createElement('button');b.type='button';b.className='instrument-module';b.dataset.module=type;b.disabled=locked;b.innerHTML=icon(type)+'<strong></strong><small></small>';b.querySelector('strong').textContent=title;b.querySelector('small').textContent=description;b.onclick=onClick;return b}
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
 return {create,module,readPaper};
})();
window.MachineActivity=(()=>{
 function notice(kind,host){host.querySelector('.machine-notice')?.remove();const note=document.createElement('div');note.className='machine-notice '+kind;note.setAttribute('role','status');note.textContent=kind==='printer'?'打印机刚才启动，发出一阵运转声……':'药剂分析仪刚才突然运转了……';host.append(note);GameClock.setTimeout(()=>note.remove(),3400);return note}
 async function react(img,kind,host){if(!img)return;notice(kind,host);if(kind==='printer')ClinicAudio.printer();else ClinicFoley.play('reel',.8);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=GameClock.animate(img,[{opacity:1},{opacity:.5},{opacity:1},{opacity:.35},{opacity:1}],{duration:1100,easing:'linear'});try{await a.finished}finally{a.cancel()}}
 return {notice,react};
})();
