// 剧情时间统一管理：暂停保留剩余时间，不跳过阅读、提示、开场或淡化动画。
window.GameClock = (() => {
 const timers=new Map(),animations=new Set();let paused=false,musicPaused=false,nextId=1;
 function schedule(timer){timer.started=performance.now();timer.handle=setTimeout(()=>{timers.delete(timer.id);timer.callback()},timer.remaining)}
 function later(callback,ms){const timer={id:nextId++,callback,remaining:Math.max(0,ms),started:0,handle:null};timers.set(timer.id,timer);if(!paused)schedule(timer);return timer.id}
 function cancel(id){const timer=timers.get(id);if(timer){clearTimeout(timer.handle);timers.delete(id)}}
 function freeze(animation){const time=animation.currentTime;animation.pause();if(time!==null)animation.currentTime=time;animations.add(animation)}
 function animate(element,frames,options){const animation=element.animate(frames,options);if(paused)freeze(animation);return animation}
 function pause({keepMusic=false}={}){
  if(paused)return;paused=true;musicPaused=!keepMusic;
  for(const timer of timers.values()){clearTimeout(timer.handle);timer.remaining=Math.max(0,timer.remaining-(performance.now()-timer.started))}
  for(const animation of document.getAnimations()){
   const end=animation.effect.getComputedTiming().endTime;
   if((animation.playState==='running'||animation.pending)&&!(Number.isFinite(end)&&animation.currentTime>=end))freeze(animation);
  }
  window.dispatchEvent(new CustomEvent('game:pause',{detail:{paused:true}}));
 }
 function resume(){
  if(!paused)return;paused=false;musicPaused=false;
  for(const animation of animations){if(animation.playState==='paused'){
   const end=animation.effect.getComputedTiming().endTime;
   // 位于最后一帧的动画不能再次 play，否则浏览器会自动从头播放。
   if(Number.isFinite(end)&&animation.currentTime>=end)animation.finish();else animation.play();
  }}animations.clear();
  for(const timer of timers.values())schedule(timer);
  window.dispatchEvent(new CustomEvent('game:pause',{detail:{paused:false}}));
 }
 return {setTimeout:later,clearTimeout:cancel,wait:ms=>new Promise(resolve=>later(resolve,ms)),animate,pause,resume,get paused(){return paused},get musicPaused(){return musicPaused}};
})();
