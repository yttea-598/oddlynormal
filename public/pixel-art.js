// 美术统一在版本化素材中完成。运行时只解码缓存，不缩小、量化颜色或添加滤镜。
window.PixelArt=(()=>{
 const sceneWidth=1672,cache=new Map();
 const selector='#background,#room-antique-cabinet,#mug-handle-fix,#clinic-foreground img,#register-clip-foreground,.encounter-background,.computer-base,.computer-lock-fix,#computer-document>img,.register-backdrop,#cabinet-view,#inventory-bag img,.bottle-wrap img,.lock-art';
 const source=img=>img.dataset.artSource||img.getAttribute('src');
 function prepare(src){
  if(!cache.has(src)){
   const image=new Image();image.src=src;
   // 保留已解码对象；换镜头时直接使用原尺寸资源，不再逐像素计算或创建 blob。
   cache.set(src,{image,promise:image.decode().then(()=>src).catch(()=>src)});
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
 document.addEventListener('DOMContentLoaded',()=>prepare('assets/computer-wallpaper.png'));
 return {prepare,assign,source,sceneWidth,portraitWidth:Math.round(sceneWidth*.235)};
})();
