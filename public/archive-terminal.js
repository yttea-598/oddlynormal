// Chapter 4. The permission window is entirely in-game. The terminal uses
// the same visible-time clock for both choices, the keystrokes and the cut.
window.ArchiveTerminal=(()=>{
 const rows=[
  ['正在验证工作人员身份......',340],
  ['USER: STIN20213303',210],
  ['ACCESS GRANTED',470],
  ['检测到重复身份记录。',370,'alert'],
  ['正在比对封存档案......',330],
  ['IDENTITY MATCH: 100%',470,'alert'],
  ['ORIGINAL ID: 000',840,'original']
 ];
 // A separate, pre-rendered four-syllable vocoder cue.
 // Request it only at the terminal, never when loading the main menu.
 let request,recording;
 function prepare(){
  if(!request&&location.protocol!=='file:'){
   // If the early request failed, allow the typing phase to try again.
   request=fetch(TerminalVoice.file('home-000')).then(r=>r.ok?r.arrayBuffer():null)
    .catch(()=>null).then(bytes=>{if(!bytes)request=null;return bytes});
  }
 }
 function keySample(ctx,heavy){
  const rate=ctx.sampleRate,buffer=ctx.createBuffer(1,Math.ceil(rate*(heavy?.19:.083)),rate);
  const samples=buffer.getChannelData(0);
  let low=0;
  for(let i=0;i<samples.length;i++){
   const t=i/rate,noise=Math.random()*2-1;
   low+=.31*(noise-low);
   // A metal spring, a plastic key bottoming out, then a much softer release.
   const d=t-(heavy?.056:.028);
   const contact=(noise-low)*Math.exp(-t*275)+low*.7*Math.exp(-t*116);
   const ring=(Math.sin(6.283*t*1854)+.55*Math.sin(6.283*t*2872))*Math.exp(-t*104);
   const thunk=Math.sin(6.283*t*(heavy?133:302))*Math.exp(-t*(heavy?26:79));
   const release=d<0?0:(.31*noise+.23*Math.sin(6.283*d*867))*Math.exp(-d*134);
   samples[i]=Math.min(1,t*2600)*(.22*contact+.061*ring+.125*thunk+.19*release);
  }
  return buffer;
 }
 function audio(){
  ClinicAudio.start();
  const ctx=ClinicAudio.context;
  if(!ctx)return {key(){},voice(){},stop(){}};
  const bus=ctx.createGain(),keys=[keySample(ctx,false),keySample(ctx,true)];
  const volume=()=>{bus.gain.value=ChapterAudio.level('sfx')};
  volume();bus.connect(ctx.destination);window.addEventListener('volume:sfx',volume);
  prepare();
  if(!recording&&request)request.then(bytes=>{
   if(bytes)return ctx.decodeAudioData(bytes.slice(0)).then(sound=>{recording=sound});
  }).catch(()=>{});
  function play(buffer,rate,gain){
   const src=ctx.createBufferSource(),level=ctx.createGain();
   src.buffer=buffer;src.playbackRate.value=rate;level.gain.value=gain;
   src.connect(level).connect(bus);src.onended=()=>{src.disconnect();level.disconnect()};
   src.start();
  }
  return {
   key(digit){
    if(digit>0)play(keys[1],1.06-.09*digit,1.1);
    else play(keys[0],.89+Math.random()*.22,.69+Math.random()*.16);
   },
   voice(){
    if(recording)play(recording,1,.84);
    else TerminalVoice.play('home-000');
   },
   stop(){
    window.removeEventListener('volume:sfx',volume);
    bus.disconnect();TerminalVoice.stop();
   }
  };
 }
 function begin(dialog){
  const screen=document.createElement('section'),sound=audio();
  screen.className='archive-terminal';
  screen.innerHTML='<div class="archive-band"><span>STIN ARCHIVE SYSTEM</span><span>● CONNECTED</span></div>'+
   '<div class="archive-log"></div>'+
   '<div class="archive-band"><span>LOCAL TERMINAL</span><span>SESSION ACTIVE</span></div>';
  const log=screen.querySelector('.archive-log'),cursor=document.createElement('i');
  cursor.className='archive-cursor';
  const events=[];
  let time=0,index=0;
  for(const [source,wait,style] of rows){
   const text=ClinicText(source);
   const row=document.createElement('div');
   row.className='archive-line '+(style||'');
   events.push({at:time,row});time+=105;
   for(let i=0;i<text.length;i++){
    const char=text[i],digit=style==='original'&&char==='0'?i-text.length+4:0;
    if(digit)time+=digit===1?280:185;
    events.push({at:time,row,char,digit});
    time+=(char==='.'?89:char.charCodeAt(0)>127?72:style==='original'?66:39)+(i*7%15);
   }
   time+=wait;
  }
  dialog.append(screen);dialog.dataset.phase='typing';
  function type(elapsed){
   while(index<events.length&&elapsed>=events[index].at){
    const {row,char,digit}=events[index++];
    if(!char){log.append(row);row.append(cursor);continue}
    if(digit===2){
     const glyph=document.createElement('span');
     glyph.className='archive-alert';
     glyph.textContent=char;cursor.before(glyph);
    }else cursor.before(char);
    if(char!==' ')sound.key(digit);
    if(digit===3)cursor.remove();
   }
   if(elapsed<time)return false;
   screen.remove();dialog.dataset.phase='blackout';
   return true;
  }
  return {type,voice:sound.voice,stop:sound.stop};
 }
 return {begin,prepare};
})();
