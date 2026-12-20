// 诊疗室灯光跟随 GameClock 暂停。
(()=>{
 const layer=document.createElement('div');layer.className='clinic-ambience';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<i class="ambient-lantern"></i><i class="ambient-lamp"></i>';
 document.querySelector('#hotspots').before(layer);
})();
