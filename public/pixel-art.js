// 保留原尺寸解码缓存。全章像素轮廓由独立的场景绘制层处理。
window.PixelArt=(()=>{
 const sceneWidth=1672,cache=new Map();
 const selector='#background,#room-antique-cabinet,#mug-handle-fix,#clinic-foreground img,#register-clip-foreground,.encounter-background,.computer-base,.computer-lock-fix,#computer-document>img,.register-backdrop,#cabinet-view,#inventory-bag img,.bottle-wrap img,.lock-art';
 const source=img=>img.dataset.artSource||img.getAttribute('src');
 // 小镇和诊室是首屏大图。慢连接保留菜单，失败时仅重试该图，不刷新存档。
 function watchScene(image,host,onReady=()=>{},fallback){
  const notice=document.createElement('button');
  notice.type='button';notice.className='scene-load-status';notice.hidden=true;host.append(notice);
  let timer,retries=0;
  const status=text=>{notice.textContent=text;notice.hidden=false};
  function waiting(){
   clearTimeout(timer);notice.hidden=true;notice.disabled=true;
   timer=setTimeout(()=>status('场景加载中…'),1800);
  }
  function loaded(){clearTimeout(timer);notice.hidden=true;onReady()}
  function retry(){
   const url=new URL(image.src,location.href);url.searchParams.set('retry',String(++retries));
   waiting();image.src=url.href;
  }
  function failed(){
   clearTimeout(timer);
   if(fallback){const src=fallback;fallback=null;waiting();image.src=src;return}
   if(!retries){timer=setTimeout(retry,650);return}
   onReady();notice.disabled=false;status('场景未载入 · 点击重试');
  }
  notice.onclick=retry;
  image.addEventListener('load',loaded);image.addEventListener('error',failed);
  if(image.complete)image.naturalWidth?loaded():failed();else waiting();
 }
 // Bound our references to decoded images. Visible DOM images keep their own references.
 const budget=(navigator.deviceMemory<=4?32:64)*1024*1024;
 let bytes=0;
 function touch(src,entry){cache.delete(src);cache.set(src,entry)}
 function prepare(src,priority='auto'){
  const hit=cache.get(src);
  if(hit){
   touch(src,hit);
   if(!hit.bytes&&priority!=='low')hit.image.fetchPriority='high';
   return hit.promise;
  }
  const image=new Image(),entry={image,bytes:0};
  image.fetchPriority=priority;image.decoding='async';image.src=src;
  entry.promise=image.decode().then(()=>{
   entry.bytes=image.naturalWidth*image.naturalHeight*4;
   bytes+=entry.bytes;
   for(const [key,old] of cache){
    if(bytes<=budget)break;
    if(old.bytes){cache.delete(key);bytes-=old.bytes}
   }
   return src;
  }).catch(()=>{
   // A speculative miss must never poison the normal on-demand path.
   cache.delete(src);return src;
  });
  cache.set(src,entry);
  return entry.promise;
 }
 // Wait for the actual scene layers, including CSS scenery. A missing image
 // must not trap the player behind a closed curtain.
 async function ready(images,assets=[]){
  const jobs=assets.filter(Boolean).map(src=>prepare(src,'high'));
  for(const img of images){
   if(img.dataset.artSource)jobs.push(prepare(img.dataset.artSource,'high'));
   else if(img.getAttribute('src'))jobs.push(img.decode());
  }
  if(!jobs.length)return;
  let timer;
  try{
   await Promise.race([Promise.allSettled(jobs),new Promise(done=>{timer=setTimeout(done,2500)})]);
  }finally{clearTimeout(timer)}
 }
 async function sceneReady(){
  // The timed bench has its own clock. Never cover it waiting for a hidden room.
  if(document.querySelector('#dispensary:not([hidden])'))return;
  const root=document.querySelector('#chapter-three:not([hidden]),#chapter-two:not([hidden])');
  const art=root?.style.getPropertyValue('--third-art')||root?.querySelector('.ch2-scenery')?.style.getPropertyValue('--scene-art');
  const src=art?.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
  const images=root?[...root.querySelectorAll('img[src]')]:[];
  if(!src)images.push(...document.querySelectorAll('#background,#clinic-foreground img,#encounter-scene:not([hidden]) img,#vitra-seated img,.lock-art'));
  await ready(images.filter(img=>!img.closest('[hidden]')&&img.getClientRects().length),[src]);
 }
 // Direct saves can finish rendering before their first texture is decoded.
 // Never wait for a dialogue or a puzzle to complete before lifting the mask.
 function holdEntry(){
  const html=document.documentElement;
  html.classList.add('story-loading');
  requestAnimationFrame(()=>sceneReady().finally(()=>html.classList.remove('story-loading')));
 }
 function assign(img,src){
  img.dataset.artSource=src;img.style.imageRendering='pixelated';
  return prepare(src).then(url=>{
   // 快速连续切换时只提交最新请求，旧画面保留至新图解码完成。
   if(img.dataset.artSource===src)img.src=url;
   return url;
  });
 }
 function scan(root){
  if(root.nodeType!==1)return;
  if(root.localName!=='img'&&!root.childElementCount)return;
  const mark=img=>{img.style.imageRendering='pixelated'};
  if(root.matches(selector))mark(root);
  root.querySelectorAll(selector).forEach(mark);
 }
 new MutationObserver(changes=>{
  for(const change of changes)change.addedNodes.forEach(scan);
 }).observe(document.body,{subtree:true,childList:true});
 scan(document.body);
 // One background download at a time. A new story beat supersedes queued work
 // without aborting any image that might already be on screen.
 let queue=[],intent=[],scheduled=false,working=false;
 const connection=navigator.connection;
 function available(){
  return !document.hidden&&(location.protocol==='file:'||navigator.onLine!==false)&&!connection?.saveData&&
   !['slow-2g','2g'].includes(connection?.effectiveType);
 }
 function schedule(){
  if(scheduled||working||!(intent.length||queue.length)||!available())return;
  scheduled=true;
  if(window.requestIdleCallback)window.requestIdleCallback(pump,{timeout:450});
  else setTimeout(pump,60);
 }
 async function pump(){
  scheduled=false;
  if(!(intent.length||queue.length)||!available())return;
  working=true;
  try{await prepare(intent.shift()||queue.shift(),'low')}finally{working=false;schedule()}
 }
 function warm(...assets){
  intent=[];
  queue=[...new Set(assets.filter(Boolean))];
  schedule();
 }
 // Optional destinations only get a head start on a deliberate hover or focus.
 function onIntent(node,assets){
  let timer,plan;
  const cancel=()=>{
   clearTimeout(timer);timer=null;
   if(intent===plan)intent=[];
  };
  const start=()=>{
   if(!node.isConnected||!node.getClientRects().length||!available())return;
   plan=assets().filter(Boolean);
   intent=plan;
   schedule();
  };
  // A stationary cursor under a newly rendered title must not trigger requests.
  node.addEventListener('pointermove',()=>{if(!timer)timer=setTimeout(start,140)});
  node.addEventListener('pointerleave',cancel);
  node.addEventListener('focus',start);
  node.addEventListener('blur',cancel);
 }
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('online',schedule);
 connection?.addEventListener?.('change',schedule);
 return {watchScene,prepare,ready,sceneReady,holdEntry,warm,onIntent,assign,source,sceneWidth,portraitWidth:Math.round(sceneWidth*.235)};
})();
