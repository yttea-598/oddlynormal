// The original captions are player-paced. The soundtrack has its own clock.
window.ClinicHistory = (() => {
 const title='诊所历史记录';
 const scenes = [
  {name:'两个世界', art:'assets/history/history-01.png', lines:[
   '在这片大陆上生活着两个族群——人类和怪物。',
   '人类拥有先进科技，却缺乏自然资源。',
   '怪物世界则有着丰富的资源。']},
  {name:'战争', art:'assets/history/history-02.png', lines:[
   '多年前，为夺取资源，人类向怪物世界发动侵略战争。',
   '长期的战争，让双方损失惨重。']},
  {name:'共存协定', art:'assets/history/history-03.png', lines:[
   '最终，双方签订《共存协定》。',
   '怪物得以进入人类城市、使用先进科技；',
   '人类则通过合作开发，获取自然资源。']},
  {name:'歪歪镇', art:'assets/history/history-04.png', lines:[
   '随着交流深入，人类科技逐渐传入怪物世界。',
   '歪歪镇，也在现代化的浪潮中发展起来。']},
  {name:'现代生活的难题', art:'assets/history/history-05.png', lines:[
   '然而，新的生活也带来了困扰。',
   '例如，狼人因变身打乱工作，',
   '吸血鬼则难以适应城市的日间作息。']},
  {name:'诊所开业', art:'assets/history/history-06.png', lines:[
   '于是，人类政府成立了能力调适诊所，',
   '以药剂帮助怪物调适自身能力，',
   '适应现代城市生活。']},
  {name:'诊所关闭', art:'assets/history/history-07.png', lines:[
   '然而，在几年前，诊所突然关闭。',
   '原因无从得知，这里也逐渐被遗忘。']},
  {name:'政府派遣', art:'assets/history/history-08.png', lines:[
   '如今，人类政府决定重启诊所。',
   '而你，作为政府派遣的药剂师，',
   '将接手这里的工作。']}
 ];
 const captions=scenes.flatMap((scene,sceneIndex)=>scene.lines.map((text,lineIndex)=>({
  id:'opening-'+(sceneIndex+1)+'-'+(lineIndex+1),sceneIndex,speaker:title,text
 })));

 function create(done,{replay=false,log=true,startIndex=0,onFirstFrame=null}={}){
  const stage=document.createElement('section');
  stage.className='history-stage';
  stage.setAttribute('aria-label',title);
  stage.innerHTML='<div class="history-frame"><img class="history-art" alt=""><i class="film-grain" aria-hidden="true"></i><i class="film-scratch" aria-hidden="true"></i><p class="film-transcript" aria-live="polite"></p></div><p class="history-caption" aria-hidden="true"></p><button class="history-advance"><span></span></button>';
  let art=stage.querySelector('img'),loading=false,failed=false,waiting,retry=0;
  const caption=stage.querySelector('.history-caption');
  const advance=stage.querySelector('button');
  const hint=advance.querySelector('span');
  const music=new Audio('assets/chapter2/history-score.m4a');
  music.loop=true;
  music.preload='auto';
  stage.append(music);
  let index=startIndex,disposed=false;
  const stopReel=ClinicFoley.play('reel',.26,true),frame=stage.querySelector('.history-frame');
  const shortcut=document.createElement('small');
  shortcut.className='film-shortcut';shortcut.textContent='长按空格快进对话';
  if(!replay)stage.append(shortcut);
  let typing=false,typeTimer=null;
  const line=document.createElement('span');
  caption.append(line);
  function typeLine(text){
   GameClock.clearTimeout(typeTimer);
   shortcut.hidden=index>2;
   const glyphs=Array.from(ClinicText(text));
   let cursor=0;
   typing=true;
   line.textContent='';
   hint.textContent='';
   advance.setAttribute('aria-disabled','true');
   advance.setAttribute('aria-label','字幕播放中');
   function tick(){
    if(disposed)return;
    if(!document.hidden&&!GameClock.paused&&!DialogueJournal.active){
     const glyph=glyphs[cursor++];
     line.textContent+=glyph;
     line.dataset.remaining=glyphs.slice(cursor).join('');
     if(!/[\s，。；、—《》]/u.test(glyph))ClinicFoley.play(cursor%3?'key':'returnKey',.31);
     if(cursor===glyphs.length){
      typing=false;
      advance.removeAttribute('aria-disabled');
      hint.textContent=ClinicText('轻点任意处继续　▸');
      advance.setAttribute('aria-label',hint.textContent);
      return;
     }
    }
    typeTimer=GameClock.setTimeout(tick,window.DialogueSkip?.active?12:ClinicLanguage.en?25:65);
   }
   tick();
  }
  let fadeIn,fadeAt;
  function volume(){
   const factor=fadeAt===undefined?0:Math.min(1,(performance.now()-fadeAt)/750);
   music.volume=ChapterAudio.level('music')*factor;music.muted=ChapterMusic.muted;
  }
  music.addEventListener('playing',()=>{
   fadeAt=performance.now();
   const rise=()=>{if(disposed)return;volume();if(performance.now()-fadeAt<750)fadeIn=requestAnimationFrame(rise)};
   cancelAnimationFrame(fadeIn);rise();
  });
  function syncPlayback(){
   if(disposed||document.hidden||GameClock.paused){music.pause();return}
   if(music.paused)music.play().catch(()=>{});
  }
  async function show(){
   const current=captions[index],scene=scenes[current.sceneIndex];
   if(stage.dataset.scene!==String(current.sceneIndex+1)){
    // 不改动屏幕上的图片、字幕和回放位置，直到下一张可绘制。
    loading=true;failed=false;
    const next=new Image();next.decoding='async';
    next.className='history-art';next.alt=scene.name;next.fetchPriority='high';
    next.src=scene.art+(retry?'?retry='+retry:'');
    const status=text=>{hint.textContent=text;advance.setAttribute('aria-label',text)};
    waiting=setTimeout(()=>status('画面载入中…'),120);
    try{await next.decode()}catch{
     clearTimeout(waiting);if(disposed)return;
     loading=false;failed=true;retry++;
     status('画面未载入 · 点击重试');
     onFirstFrame?.(stage);onFirstFrame=null;
     return;
    }
    clearTimeout(waiting);if(disposed)return;
    loading=false;retry=0;art.replaceWith(next);art=next;
    frame.style.setProperty('--film-art','url("'+scene.art+'")');
    stage.dataset.scene=String(current.sceneIndex+1);
    onFirstFrame?.(stage);onFirstFrame=null;
    // 放映机只在换底片时走片一次。新图已经解码，文字和读档进度与该帧一起更新。
    stage.style.setProperty("--film-art",frame.style.getPropertyValue("--film-art"));
    frame.classList.remove("film-splice");
    void frame.offsetWidth;
    frame.classList.add("film-splice");
    ClinicFoley.play("splice",.70);
    // Give the large clinic layers several lines of lead time, behind the next slide.
    const remaining=scenes.length-1-current.sceneIndex;
    if(!replay&&!remaining){
     Clinic.prepare();
     NameEntry.prepare();
     PixelArt.warm('art-revision/staff-credential.png');
    }else{
     const clinicSoon=!replay&&remaining<=3;
     PixelArt.warm(scenes[current.sceneIndex+1]?.art,...(clinicSoon?Clinic.entryArt():[]));
    }
   }
   typeLine(current.text);
   stage.querySelector('.film-transcript').textContent=current.text;stage.dataset.line=String(index+1);

   if(!log)return;
   if(!replay)DialogueJournal.record(current);
   else if(index>0)DialogueJournal.action('重温'+title+' · '+scene.name+'：'+current.text);
  }
  function cleanup(){
   if(disposed)return;disposed=true;GameClock.clearTimeout(typeTimer);clearTimeout(waiting);stopReel?.();
   cancelAnimationFrame(fadeIn);const initial=music.volume,begin=performance.now();
   function fade(now){
    const part=Math.min(1,(now-begin)/650);music.volume=initial*(1-part);
    if(part<1)requestAnimationFrame(fade);
    else{music.pause();music.removeAttribute('src');music.load()}
   }
   requestAnimationFrame(fade);
   document.removeEventListener('visibilitychange',syncPlayback);
   window.removeEventListener('game:pause',syncPlayback);
   window.removeEventListener('music:change',volume);window.removeEventListener('volume:music',volume);
   document.body.classList.remove('history-showing');
   window.dispatchEvent(new Event('history:sound'));
  }
  advance.onclick=()=>{
   if(disposed||loading||typing||GameClock.paused||DialogueJournal.active)return;
   if(failed){show();return}
   if(index===captions.length-1){cleanup();done();return}
   index++;show();
   if(music.paused)syncPlayback(); // A new gesture can unlock audio on stricter browsers.
  };
  advance.onkeydown=e=>{if(e.repeat)e.preventDefault()};
  document.body.classList.add('history-showing');
  window.dispatchEvent(new Event('history:sound'));
  document.addEventListener('visibilitychange',syncPlayback);
  window.addEventListener('game:pause',syncPlayback);
  window.addEventListener('music:change',volume);window.addEventListener('volume:music',volume);
  volume();show();syncPlayback();
  return {element:stage,cleanup,focus:()=>advance.focus({preventScroll:true})};
 }
 return {create,captions,title,firstArt:scenes[0].art};
})();
