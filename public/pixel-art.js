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
 function prepare(src,priority){
  if(!cache.has(src)){
   const image=new Image();if(priority==='low')image.fetchPriority='low';image.src=src;
   // 保留已解码对象；换镜头时直接使用原尺寸资源，不再逐像素计算或创建 blob。
   cache.set(src,{image,promise:image.decode().then(()=>src).catch(()=>{
    cache.delete(src);return src;
   })});
  }
  return cache.get(src).promise;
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
  const mark=img=>{img.style.imageRendering='pixelated'};
  if(root.matches(selector))mark(root);
  root.querySelectorAll(selector).forEach(mark);
 }
 new MutationObserver(changes=>{
  for(const change of changes)change.addedNodes.forEach(scan);
 }).observe(document.body,{subtree:true,childList:true});
 scan(document.body);
 // Only warm the immediate next scene. Never let off-screen art compete with the title.
 function warm(...assets){for(const src of assets)prepare(src,'low')}
 return {watchScene,prepare,warm,assign,source,sceneWidth,portraitWidth:Math.round(sceneWidth*.235)};
})();
