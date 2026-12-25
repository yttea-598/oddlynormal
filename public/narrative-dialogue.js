// 玩家点击可先展开整句，再次点击继续。连续台词不反复淡入/淡出框体。
window.NarrativeDialogue=(()=>{
 const box=document.querySelector('#dialogue');document.body.append(box);box.innerHTML='<button id="conversation-next" type="button"><span id="conversation-speaker"></span><span class="conversation-text"><span id="conversation-measure" aria-hidden="true"></span><span id="conversation-line" aria-hidden="true"></span></span><small id="conversation-continue">轻点任意处继续 ▸</small></button>';
 const button=box.querySelector('button'),speaker=box.querySelector('#conversation-speaker'),line=box.querySelector('#conversation-line'),more=box.querySelector('small');
 let text='',sourceText='',characters=[],cursor=0,timer=null,resolveLine=null,opening=false,typing=false,visibilityAnimation=null,visibilityVersion=0;
 let endOnReveal=false;
 function speakerName(entry,playerName=GameState.pharmacistName){
  if(entry.speaker==='player')return playerName;
  if(entry.speaker==='终端'&&entry.id?.includes('-c4-recognition-'))return '？？？';
  return entry.speaker;
 }
 function finishPage(){const finish=resolveLine;resolveLine=null;finish?.()}
 // Leave the unrevealed suffix in the same inline formatting context.
 function paintLine(){
  line.dataset.tail=characters.slice(cursor).join('');
  line.textContent=characters.slice(0,cursor).join('');
 }
 function reveal(){
  GameClock.clearTimeout(timer);timer=null;cursor=characters.length;paintLine();typing=false;
  if(endOnReveal){more.hidden=true;finishPage();return}
  more.textContent=ClinicText('轻点任意处继续 ▸');more.hidden=false;
 }
 function tick(){if(cursor>=characters.length){reveal();return}cursor++;paintLine();if(endOnReveal&&cursor===characters.length){reveal();return}timer=GameClock.setTimeout(tick,ClinicLanguage.en?12:26)}
 async function showPage(entry,{host=document.body,advanceOnReveal=false}={}){
  if(!entry?.text?.trim())return;
  if(resolveLine)throw Error('上一句对话尚未完成');
  const version=++visibilityVersion;
  visibilityAnimation?.cancel();visibilityAnimation=null;
  GameClock.clearTimeout(timer);
  delete box.dataset.passive;
  if(box.parentNode!==host)host.append(box);
  box.dataset.entry=entry.id||'';
  box.dataset.kind=entry.speaker==='player'&&entry.text.startsWith('（')?'thought':'speech';
  endOnReveal=advanceOnReveal;
  const wasHidden=box.hidden;opening=wasHidden;button.disabled=false;sourceText=entry.text;text=ClinicText(sourceText);characters=Array.from(text);cursor=1;typing=true;paintLine();box.querySelector('#conversation-measure').textContent=text;
  box.dataset.voice=entry.speaker;speaker.textContent=speakerName(entry);
  speaker.style.fontSize=Array.from(speaker.textContent).length>8?'clamp(17px,1.7vw,23px)':'';
  button.setAttribute('aria-label',ClinicText(speaker.textContent)+(ClinicLanguage.en?': ':'：')+text+(endOnReveal?'':ClinicLanguage.en?' Click to continue.':'。点击继续'));more.textContent='';more.hidden=true;
  const completed=new Promise(resolve=>resolveLine=resolve);
  // 首个字与框体同时出现，打字与入场并行；连续台词不留下空白帧。
  box.hidden=false;timer=GameClock.setTimeout(tick,ClinicLanguage.en?12:26);
  window.dispatchEvent(new CustomEvent('narrative:line',{detail:{...entry,role:entry.speaker,speaker:speaker.textContent}}));window.dispatchEvent(new Event('statechange'));
  if(wasHidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){visibilityAnimation=GameClock.animate(box,[{opacity:0},{opacity:1}],{duration:200,easing:'ease-in-out'});try{await visibilityAnimation.finished}catch{}}
  if(version!==visibilityVersion)return completed;
  opening=false;if(!GameClock.paused)button.focus({preventScroll:true});
  return completed;
 }
 // Dialogue IDs remain stable so old journals still reach the same scene.
 const thoughts=new Set(['clinic-arrival','diagnosis-thought','cabinet-locked','old-guide-discovery','recipe-note','ch2-crossing-3']);
 const breaks={
  accident:['他已经恢复了','我一想到会石化别人'],
  'diagnosis-thought':['我得把两个问题'],
  'recipe-note':['登记表早就'],
  'ch2-arrival-1':['但我其实并不害怕'],
  'ch2-diagnosis-0':['这和 Vitra'],
  'ch2-galleryArrival-0':['奇怪'],
  'ch2-solved-0':['可是旧版','这里到底']
 };
 let resumePage=null;
 function format(entry){
  const id=(entry.id||'').split('~')[0];
  const thought=entry.speaker==='player'&&(/^ch3-\d+-(leave|missingBody|difference|comparisonThought|recipeThought|mailThought)-|^ch3-(transferred|transferRecord|permission|passageStatus)-note-/.test(id)||thoughts.has(id)||/^ch2-(hint|missing|diagnosis|galleryArrival|secret|labArrival|darkness|ink|discovery|solved|learned)-/.test(id));
  return thought&&!entry.text.startsWith('（')?'（'+entry.text+'）':entry.text;
 }
 async function say(entry,options){
  if(!entry?.text)return;
  let tail=entry.text.replace(/(?<!\.)\.\.\.(?!\.)/g,'……').replace(/(?<!…)…(?!…)/g,'……');
  const pages=[];
  for(const marker of breaks[entry.id]||[]){
   const split=tail.indexOf(marker);
   if(split>0){pages.push(tail.slice(0,split));tail=tail.slice(split)}
  }
  pages.push(tail);
  const target=resumePage?.split('~');
  const first=target?.[0]===entry.id?Math.min(pages.length-1,Math.max(0,Number(target[1]||1)-1)):0;
  if(target?.[0]===entry.id)resumePage=null;
  for(let i=first;i<pages.length;i++){
   const part={...entry,id:i?entry.id+'~'+(i+1):entry.id,text:pages[i]};
   await showPage({...part,text:format(part)},options);
  }
 }
 function next(){if(GameClock.paused||opening||box.hidden||!resolveLine)return;if(typing){reveal();return}finishPage()}
 // Keep a completed thought in the same dialogue frame without capturing puzzle input.
 function hold(entry,{repeatEvery=0,typeOnce=false}={}){
  if(resolveLine||!entry?.text)return;
  ++visibilityVersion;visibilityAnimation?.cancel();visibilityAnimation=null;
  GameClock.clearTimeout(timer);timer=null;opening=false;typing=false;
  sourceText=format(entry);text=ClinicText(sourceText);characters=Array.from(text);cursor=characters.length;
  box.dataset.entry=entry.id||'';box.dataset.kind='thought';box.dataset.passive='true';
  box.dataset.voice=entry.speaker;speaker.textContent=speakerName(entry);
  paintLine();box.querySelector('#conversation-measure').textContent=text;
  more.hidden=true;button.disabled=true;button.setAttribute('aria-label',ClinicText(speaker.textContent)+(ClinicLanguage.en?': ':'：')+text);
  if(box.parentNode!==document.body)document.body.append(box);box.hidden=false;
  if(repeatEvery||typeOnce){
   // Reuse the passive frame so the bag remains operable while the thought repeats.
   const letterDelay=ClinicLanguage.en?15:32;
   // 从本次首字到下次首字计时，暂停时仍由 GameClock 保留剩余时间。
   const rest=Math.max(letterDelay,repeatEvery-(characters.length-1)*letterDelay);
   function typeThought(){
    if(!box.dataset.passive||box.dataset.entry!==entry.id)return;
    cursor++;paintLine();
    if(cursor===characters.length){
     if(repeatEvery){cursor=0;timer=GameClock.setTimeout(typeThought,rest)}
    }else timer=GameClock.setTimeout(typeThought,letterDelay);
   }
   cursor=0;typeThought();
  }
  window.dispatchEvent(new Event('statechange'));
 }
 async function hide(){
  window.NarrativeDialogue?.puzzleCleanup?.();if(window.NarrativeDialogue)NarrativeDialogue.puzzleCleanup=null;
  if(box.hidden)return;const version=++visibilityVersion;GameClock.clearTimeout(timer);typing=false;opening=true;
  const opacity=Number(getComputedStyle(box).opacity);visibilityAnimation?.cancel();
  let exit;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){exit=GameClock.animate(box,[{opacity},{opacity:0}],{duration:160,easing:'ease-in-out',fill:'forwards'});visibilityAnimation=exit;try{await exit.finished}catch{}}
  if(version!==visibilityVersion)return;
  // 隐藏后才解除末帧，避免淡出完成又亮回一帧。
  box.hidden=true;delete box.dataset.passive;if(box.parentNode!==document.body)document.body.append(box);exit?.cancel();visibilityAnimation=null;opening=false;window.dispatchEvent(new Event('statechange'));
 }
 button.onclick=next;
 UI.dialogue=async rows=>{for(const row of rows)await say(row);await hide()};UI.next=next;
 return {say,next,hide,hold,format,speakerName,resuming:id=>resumePage?.split('~')[0]===id,resumeAt:id=>{resumePage=id},get active(){return !box.hidden&&!box.dataset.passive},get held(){return !box.hidden&&!!box.dataset.passive},get typing(){return typing},get busy(){return opening},get sourceText(){return sourceText},get text(){return text},get speaker(){return speaker.textContent}};
})();
