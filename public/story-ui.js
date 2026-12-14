// 连续提示使用原烟雾轮廓，只切换正文；常驻 HUD 独立于提示定位。
window.StoryPrompt = (() => {
 const dialog=document.createElement('dialog');dialog.id='story-prompt';
 dialog.innerHTML='<button class="smoke-card" type="button" aria-label="继续"><span class="smoke-copy" aria-live="polite"></span><small>点击继续 ▸</small></button>';
 document.body.append(dialog);
 const card=dialog.querySelector('button'),copy=dialog.querySelector('.smoke-copy');
 let pages=[],index=0,busy=false,done=null,previousFocus=null,anchor=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function size(){
  const css=getComputedStyle(card),small=card.querySelector('small');
  const contentHeight=copy.scrollHeight+small.offsetHeight+parseFloat(css.rowGap);
  const byPatient=dialog.dataset.placement==='patient';
  const padding=innerHeight<600?28:38;
  card.style.paddingBlock=padding+'px';
  card.style.height=Math.ceil(contentHeight+padding*2+parseFloat(css.borderTopWidth)+parseFloat(css.borderBottomWidth))+'px';
  if(anchor){const target=document.querySelector(anchor);if(target){const r=target.getBoundingClientRect();dialog.style.top=Math.max(4,r.top-card.offsetHeight-(byPatient?5:18))+'px'}}
 }
 async function display(first=false){
  busy=true;card.disabled=true;const page=pages[index];HintText.render(copy,page.text,page.emphasis);dialog.dataset.page=String(index);dialog.dataset.kind=/已解锁|已收入|已放入|获得|已收好/.test(page.text)?'reward':/失败|错误|不符|不能/.test(page.text)?'error':'instruction';size();
  window.dispatchEvent(new CustomEvent('story:prompt',{detail:{text:page.text,index}}));page.onEnter?.();
  if(first&&!reduced())await GameClock.animate(card,[{opacity:0},{opacity:1}],{duration:140,easing:'ease-in-out'}).finished;
  // 连续正文切换不动画，但仍确保获得提示已绘制后再发放物品。
  await GameClock.wait(first?10:80);page.onShown?.();busy=false;card.disabled=false;
  if(!GameClock.paused)card.focus({preventScroll:true});
 }
 function show(entries,options={}){
  if(dialog.open)throw Error('系统提示不可重叠');
  pages=entries.map(p=>typeof p==='string'?{text:p}:p);index=0;previousFocus=document.activeElement;
  const patient=document.querySelector('#vitra-seated');
  anchor=null;
  const visiblePatient=[patient,document.querySelector('.ch2-ghost')].some(el=>el&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  dialog.dataset.placement=options.placement==='top'?'top':visiblePatient&&!options.center?'patient':'center';dialog.style.removeProperty('top');
  dialog.showModal();window.GameMenu?.sync();window.dispatchEvent(new Event('statechange'));display(true);
  return new Promise(resolve=>{done=resolve});
 }
 async function next(){
  if(busy||!dialog.open||GameClock.paused)return;
  pages[index].onLeave?.();
  if(index+1<pages.length){index++;display(false);return}
  busy=true;card.disabled=true;
  if(!reduced()){await GameClock.animate(card,[{opacity:1},{opacity:0}],{duration:120,easing:'ease-in-out',fill:'forwards'}).finished;await GameClock.wait(10)}
  dialog.close();
  card.getAnimations().forEach(animation=>animation.cancel());window.GameMenu?.sync();window.InventoryGuidance?.sync();busy=false;const resolve=done;done=null;
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});window.dispatchEvent(new Event('statechange'));resolve?.();
 }
 card.onclick=next;dialog.addEventListener('cancel',e=>e.preventDefault());
 new ResizeObserver(size).observe(copy);window.addEventListener('resize',size);
 return {show,next,get active(){return dialog.open},get busy(){return busy},get text(){return copy.textContent}};
})();

// 音乐与音效共用音频时钟；第二章教程只暂停操作，保留配乐时钟。
window.ClinicAudio=(()=>{
 let context=null;
 function syncContext(){if(!context)return;if(GameClock.musicPaused||document.hidden){if(context.state==='running')context.suspend().catch(()=>{})}else if(context.state==='suspended')context.resume().catch(()=>{})}
 function unlock(){try{if(!context){context=new (window.AudioContext||window.webkitAudioContext)();window.dispatchEvent(new CustomEvent('clinic:audio-ready',{detail:{context}}))}syncContext()}catch{}}
 function effect(duration,delay=0){window.dispatchEvent(new CustomEvent('clinic:sfx',{detail:{duration,delay}}))}
 document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});
 window.addEventListener('game:pause',syncContext);document.addEventListener('visibilitychange',syncContext);
 // 每种声音只合成一次，使用同一响度标准，音效出现时让配乐轻轻让位。
 const soundBuffers=new Map();
 async function play(kind,volume=1,delay=0){
  if(window.Chapter3?.inFourthChapter&&!['drop','mail','printer','analyzer'].includes(kind))return;unlock();if(!context||GameClock.paused||document.hidden)return;
  if(context.state==='suspended'){try{await context.resume()}catch{return}}
  if(context.state!=='running')return;
  let sound=soundBuffers.get(kind);if(!sound){sound=ClinicSoundDesign.create(context,kind);soundBuffers.set(kind,sound)}
  effect(sound.duration,delay);
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=sound.buffer;gain.gain.value=volume*ChapterAudio.level('sfx');
  source.connect(gain);gain.connect(context.destination);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(context.currentTime+delay);
 }
 function mail(){play('mail')}
 function knock(){[0,.38,.79].forEach((delay,index)=>play('knock',index===1?.85:.9,delay))}
 function wheel(){play('wheel',.9)}
 function printer(){return play('printer',1.1)}
 function unlockChime(){play('unlock',.95)}

 function tone(frequency,end,seconds,kind='sine'){
  if(window.Chapter3?.inFourthChapter)return;unlock();if(!context)return;const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime;
  osc.type=kind;osc.frequency.setValueAtTime(frequency,t);osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
  gain.gain.setValueAtTime(.05*ChapterAudio.level('sfx'),t);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  osc.connect(gain);gain.connect(context.destination);osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start();osc.stop(t+seconds);
 }
 function burn(){if(window.Chapter3?.inFourthChapter)return null;unlock();if(!context)return null;const osc=context.createOscillator(),gain=context.createGain();osc.type='triangle';osc.frequency.value=72;gain.gain.value=.025*ChapterAudio.level('sfx');osc.connect(gain);gain.connect(context.destination);osc.start();return {stop(){osc.stop();osc.disconnect();gain.disconnect()}}}
 return {burn,drop:()=>play('drop',.76),crystal:()=>tone(780,1120,.13),flow:()=>tone(270,580,.32,'triangle'),mail,knock,wheel,printer,analyzer:()=>play('analyzer'),unlock:unlockChime,start:unlock,get context(){return context}};
})();
