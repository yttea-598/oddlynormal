// A separate chamber score for the secret rooms only. All voices share the clinic
// context, so a paused game never accumulates delayed playback.
window.HorrorScore=(()=>{
 let ctx,music,duck,reverb,fx,noise,loop,beat=0,stage='',depth=0,lastClick=-1,bed=null;
 const moods={
  galleryArrival:1,frames:1,secret:2,entrance:2,labArrival:2,darkness:2,lamp:2,paperDiscovery:2,papers:2,
  ink:3,record:2,answers:2,discovery:3,solved:2,research:2,formula:1,learned:1,
  oldLab:2,oldHome:2,oldResult:2,difference:2,compare:2,comparisonThought:2,document:2,recipes:2,oldSelect:2,oldTesting:2,archiveLab:2,archives:2,transferred:3,transferRecord:3,
  permission:3,floor:2,passageStatus:2
 };
 const late={
  enter:2,case:2,caseLater:2,mailRecall:2,experimentPage:3,earlyPage:2,sample:2,samplePickup:2,sampleDetail:2,tests:2,testOld:2,testNew:2,
  discrepancy:3,experiment:3,experimentFile:3,identityForm:3,identity:3,badge:3,recognition:4,
  recoil:4,permission:4,scan:4,welcome:5,desktop:2,faces:4,evidenceFlash:5,memory:3,realization:2,
  investigation:2,revoked:3
 };
 function room(){
  const visit=window.ClinicMap?.visiting;
  if(visit)return ['basement','lab','gallery'].includes(visit)?['visit-'+visit,visit==='gallery'?1:2]:['',0];
  const three=window.Chapter3,two=window.Chapter2;
  if(three?.active){
   const s=three.step||'';
   // Chapter 2's appointment is in the lab. The same step name in chapter 3 is in the clinic.
   if(s==='appointment'||s==='vitraAppointment')return [s,0];
   if(s==='c4-memory'){
    const frame=Number(document.querySelector('#chapter-three')?.dataset.memoryFrame)||0;
    return [s,[1,2,2,3,4,5,2][frame]||2];
   }
   return [s,s.startsWith('c4-')?late[s.slice(3)]||0:moods[s]||0];
  }
  if(two?.active)return [two.step,moods[two.step]||0];
  return ['',0];
 }
 function volume(){
  if(!ctx)return;
  const now=ctx.currentTime;
  const silent=document.hidden||document.body.classList.contains('history-showing');
  music.gain.setTargetAtTime(silent||ChapterMusic.muted||!depth||stage==='c4-welcome'?0:ChapterAudio.level('music'),now,.12);
  fx.gain.setTargetAtTime(silent?0:ChapterAudio.level('sfx'),now,.018);
 }
 function attach(context){
  if(ctx)return;
  ctx=context;
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-17;limiter.knee.value=10;limiter.ratio.value=7;limiter.attack.value=.006;limiter.release.value=.18;
  limiter.connect(ctx.destination);
  music=ctx.createGain();fx=ctx.createGain();music.gain.value=0;fx.gain.value=0;
  duck=ctx.createGain();music.connect(duck).connect(limiter);fx.connect(limiter);reverb=roomReturn();volume();
 }
 function hiss(){
  if(noise)return noise;
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  return noise;
 }
 // A finite envelope per event. Delay and sweep are scheduled on the audio clock.
 function voice(bus,type,from,to,peak,len,attack=.01,delay=0,q=1){
  if(!ctx||document.hidden||GameClock.paused)return;
  const t=ctx.currentTime+delay,g=ctx.createGain(),air=type==='air';
  const src=air?ctx.createBufferSource():ctx.createOscillator();
  let filter;
  if(air){
   src.buffer=hiss();src.loop=true;filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;
   src.connect(filter).connect(g);
  }else{src.type=type;src.connect(g)}
  const f=(filter||src).frequency;
  f.setValueAtTime(from,t);f.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(bus);
  src.onended=()=>{src.disconnect();filter?.disconnect();g.disconnect()};
  src.start(t);src.stop(t+len+.01);
 }
 // Short reflections from plaster walls, then a darker diffuse tail.
 // Only the instrument sends feed this impulse. It never plays as a noise bed.
 function roomReturn(){
  const send=ctx.createConvolver(),rate=ctx.sampleRate;
  const ir=ctx.createBuffer(2,Math.floor(rate*1.48),rate);
  for(let side=0;side<2;side++){
   const data=ir.getChannelData(side);
   let last=0;
   for(let i=Math.floor(rate*.047);i<data.length;i++){
    last=last*.82+.18*(Math.random()*2-1);
    data[i]=last*Math.exp(-5.1*i/rate)*.064;
   }
   [.014,.023,.039,.057].forEach((t,i)=>data[Math.round(rate*(t+side*(i%2 ? .004 : -.002)))]=.24/(i+1));
  }
  send.normalize=false;send.buffer=ir;send.connect(music);return send;
 }
 // Each phrase leaves enough space to hear a latch answer from the other side.
 const phrases=[
  [[0,293.66,-.38],[2.24,277.18,.26]],
  [[0,146.83,.18],[1.47,220,-.3],[4.2,207.65,-.35]],
  [[.64,415.3,.5]],
  [[0,196,-.18],[3.16,146.83,.25]],
  [[0,277.18,.36],[1.76,293.66,.2],[2.48,146.83,-.4]]
 ];
 function felt(bus,hz,delay,pan){
  const pos=ctx.createStereoPanner();pos.pan.value=pan;pos.connect(bus);
  const note=(ratio,level,seconds,attack)=>voice(pos,'sine',hz*ratio,hz*ratio*.998,level,seconds,attack,delay);
  note(1,.043,5.3,.009);note(1.005,.022,4.4,.013);
  note(2.006,.019,2.8,.008);note(3.018,.014,1.65,.006);note(5.072,.006,.63,.006);
  note(4.044,.006,.73,.004);note(7.19,.003,.22,.003);
  voice(pos,'air',510,460,.058,.15,.004,delay,1.6);
 }
 function phrase(){
  if(!bed)return;
  const {bus}=bed;
  if(!document.hidden&&!GameClock.paused){
   const n=beat++%phrases.length;
   // Upstairs: widely spaced, consonant notes. No latch or bowed dissonance.
   if(bed.zone==='study'){
    const [a,b]=[[293.66,220],[196,293.66],[246.94,329.63],[220,164.81],[196,246.94]][n];
    felt(bus,a,.15,-.16);felt(bus,b,3.25,.19);
    voice(bus,'sine',a/2,a/2,.018,6.6,1.9);
    loop=GameClock.setTimeout(phrase,12200+Math.random()*2100);
    return;
   }
   const below=bed.zone==='archive';
   const recall=stage==='c4-memory';
   const pitch=recall?1.12246:stage==='c4-realization' ? .749 : below ? .841 : 1;
   const notes=phrases[n];
   for(const [delay,hz,pan] of notes)felt(bus,hz*pitch,delay,pan);
   // A bowed harmonic drifts a little flat, then dies away before the next phrase.
   const root=[146.83,138.59,110,146.83,130.81][n]*pitch;
   voice(bus,'sine',root,root*.994,.021,7.1,1.67);
   // High, uneven string harmonics linger in the gap between the two rooms.
   const bow=ctx.createStereoPanner();bow.pan.value=n%2 ? .34 : -.36;bow.connect(bus);
   const h=root*[2.83,3.01,2.12,2.996,3.17][n];
   voice(bow,'sine',h*.984,h,.012,6.4,3.85,1.32);
   voice(bow,'sine',h*1.011,h*1.003,.009,6.7,3.65,1.46);
   voice(bow,'sine',h*2.013,h*1.995,.004,4.8,2.73,2.15);
   voice(bow,'air',h*2.13,h*1.95,.031,5.3,3.04,1.87,26);
   voice(bus,'sine',root*1.5,root*1.488,.017,6,2.15);
   if(depth>=3)voice(bus,'sine',root*2.018,root*2.04,.013,5.7,2.9,.43);
   if(below){
    // An unresolved minor second draws closer, answered across the room.
    voice(bow,'sine',root*2.119,root*2.102,.018,6.1,2.8,.26);
    voice(bow,'sine',root*2.001,root*2,.016,6.8,3.4,.18);
    felt(bus,root*2.119,4.04,-bow.pan.value);
   }
   if(n%2===0){
    const side=ctx.createStereoPanner();side.pan.value=n===2?-.72:.64;side.connect(bus);
    const t=4.7+Math.random()*.8;
    voice(side,'air',945,710,.057,.12,.004,t,3);
    voice(side,'sine',711,690,.012,.26,.007,t);
    voice(side,'air',640,494,.05,.18,.009,t+.21,4);
   }
  }
  loop=GameClock.setTimeout(phrase,10000-520*depth+Math.random()*1700);
 }
 function tune(){
  if(!ctx)return;
  volume();
  // Turning a page or selecting another clue does not restart the music.
  const zone=!depth||stage==='c4-welcome'?'':stage==='c4-memory'?'memory':
   stage==='c4-realization'?'after':(stage.startsWith('c4-')||stage==='visit-basement')?'archive':'study';
  if(bed&&bed.zone===zone)return;
  GameClock.clearTimeout(loop);
  if(bed){
   const old=bed;
   old.bus.gain.setTargetAtTime(0,ctx.currentTime,.16);
   GameClock.setTimeout(()=>old.bus.disconnect(),1100);bed=null;
  }
  if(!zone)return;
  const bus=ctx.createGain();bus.gain.value=zone==='study' ? .52 : 1;
  bus.connect(music);bus.connect(reverb);
  bed={bus,zone};beat=zone==='after'?3:0;
  phrase();
 }
 function sync(){
  const [s,d]=room();if(s===stage&&d===depth)return;
  const was=depth;stage=s;depth=d;document.body.toggleAttribute('data-dread',!!d);
  if(d||was){tune();window.dispatchEvent(new Event('chapter:audio-mode'))}
 }
 // Bind reactions to authored lines, not punctuation or individual typed characters.
 const reactions=new Map(Object.entries({
  surprise:'startle',petrified:'question','old-guide-discovery':'clue','lock-symbols':'question',
  'ch2-missing-0':'startle','ch2-galleryArrival-1':'clue','ch2-discovery-0':'clue','ch2-solved-0':'question',
  'missingBody-0':'question','difference-0':'startle','mailThought-1':'question',
  'c4-sample-2':'question','c4-discrepancy-0':'clue','c4-mailRecall-1':'dread',
  'c4-badge-0':'number','c4-recognition-0':'match','c4-faces-0':'gasp',
  'c4-memory-6':'erase','c4-realization-0':'dread','c4-investigation-1':'dread'
 }));
 let lastReaction=-Infinity;
 function react(id){
  const kind=reactions.get(id?.replace(/^ch3-\d+-/,''));
  if(!kind||!ctx)return;
  // Fast-forward may cross several lines in one beat. Keep the identity match.
  if(ctx.currentTime-lastReaction<.55&&kind!=='match')return;
  lastReaction=ctx.currentTime;
  cue(kind);
 }
 function accent(kind,v){
  const note=(f,delay,amp=.055,length=.54)=>{
   v('sine',f,f*.998,amp,length,.009,delay);
   v('sine',f*2.01,f*2,amp*.26,length*.54,.005,delay);
  };
  if(kind==='sealed'){
   v('air',620,340,.096,.08,.003,.09,2);
   v('sine',245,132,.09,.16,.004,.09);
   note(784,.15,.043,.32);note(1046.5,.235,.046,.49);
  }else if(kind==='done'||kind==='ending'){
   const long=kind==='ending';
   [392,493.88,587.33].forEach((f,i)=>note(f,i*(long ? .29 : .085),.044,long?2.1:.52));
  }else if(kind==='hatch'){
   v('air',420,310,.13,.25,.018,0,2);note(159,.04,.085,.4);note(316,.23,.03,.6);
  }else if(kind==='clue'||kind==='question'){
   note(587,0,.045);note(kind==='clue'?880:554,.13,.036,.8);
  }else if(kind==='startle'){
   v('air',850,1730,.085,.24,.065);note(369,.04);note(392,.075,.045,.68);
  }else if(kind==='number'){
   note(740,0,.065,1.3);note(698.46,.17,.048,1.18);note(185,.26,.07,1.4);
  }else if(kind==='dread'||kind==='erase'){
   note(185,0,.075,1.95);note(174.61,.16,.067,1.85);
   v('sine',kind==='erase'?1108:370,277,.026,1.6,.075,.08);
  }
 }
 function cue(kind){
  if(!ctx||GameClock.paused||document.hidden||!ChapterAudio.level('sfx'))return;
  const v=(...args)=>voice(fx,...args);
  if(kind==='match'||kind==='gasp'||kind==='dread'){
   const t=ctx.currentTime;
   duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.09,t,.028);
   duck.gain.setTargetAtTime(1,t+1.18,.38);
  }
  if(kind==='match'){
   // A single involuntary intake, followed by two uneven heartbeats.
   v('sine',741,698,.048,1.54,.01);
   for(const delay of [.37,1.04]){
    v('sine',125,53,.185,.27,.012,delay);
    v('sine',96,59,.105,.2,.018,delay+.16);
   }
  }
  if(kind==='gasp'||kind==='match'){
   // A sharp intake with two rising breath resonances and a low chest impact.
   v('air',410,1460,.42,.74,.14,0,2.6);v('air',1250,3370,.24,.63,.19,.045,3.5);
   v('triangle',135,258,.036,.43,.12,.035);v('sine',108,42,.18,.42,.02,.07);
  }else if(kind==='rise'){
   v('sine',587,622,.052,3.3,2.94);
   v('sine',293,308,.065,3.4,3.02);v('sine',311,309,.047,3.4,2.95);
  }else if(kind==='home'){
   // Leave the midrange open for the terminal's voice.
   v('sine',84,36,.27,1.1,.006);
   v('air',1750,880,.17,.27);
   v('sine',75,39,.084,.55,.018,.88);
  }else if(kind==='impact'){
   v('sine',153,36,.31,.85);v('air',2000,190,.26,.63);
   v('triangle',382,72,.09,1.26,.012,.08);v('air',520,2300,.18,1.44,.08,.19,4);
   v('sine',92,39,.14,.41,.012,.58);
  }else if(kind==='reel'){
   v('air',2100,510,.11,.115);v('sine',92,56,.085,.28);
  }else if(kind==='click'){
   const f=[231,293,185,330,246,174][Math.floor(Math.random()*6)];
   v('air',1190,800,.058,.064,.003);v('sine',f,f*.99,.025+.003*depth,.36);
   v('sine',f*2.027,f*2,.012,.73,.015,.041);
  }else accent(kind,v);
 }
 function click(e){
  if(!e.isTrusted||e.repeat||GameClock.paused||document.hidden)return;
  if(e.type==='keydown'&&!['Enter','Space'].includes(e.code))return;
  if(e.target.closest?.('#pause-screen,#menu-actions,.c4-signal,#save-dialog,#clinic-map'))return;
  sync();
  if(!depth||performance.now()-lastClick<90)return;
  lastClick=performance.now();cue('click');
 }
 window.addEventListener('clinic:audio-ready',e=>{attach(e.detail.context);sync();if(depth&&!bed)tune();const box=document.querySelector('#dialogue');if(box&&!box.hidden)react(box.dataset.entry)});
 for(const name of ['music:change','volume:sfx','volume:music','history:sound','game:pause'])window.addEventListener(name,volume);
 document.addEventListener('visibilitychange',volume);
 document.addEventListener('pointerdown',click,true);document.addEventListener('keydown',click,true);
 window.addEventListener('narrative:line',e=>{sync();react(e.detail.id)});
 const observer=new MutationObserver(sync);
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-step','data-memory-frame','open','data-room','hidden']});
 window.addEventListener('chapter:stage',sync);
 if(window.ClinicAudio?.context)attach(ClinicAudio.context);
 return {sync,cue,react,get depth(){return depth}};
})();
