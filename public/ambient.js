// 原有灯光与药剂仪器的轻微动态，CSS 动画自动服从 GameClock 的暂停。
(()=>{
 const layer=document.createElement('div');layer.className='clinic-ambience';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<i class="ambient-lantern"></i><i class="ambient-lamp"></i><i class="analyzer-scan"></i><i class="analyzer-bubble"></i><i class="analyzer-bubble second"></i>';
 document.querySelector('#hotspots').before(layer);
})();
