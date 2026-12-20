// 原创第一章配乐《小镇诊所的一天》。同一拍速、同一调性家族，按小节换编配。
// 乐谱与音色也供离线试听使用；不依赖下载、压缩音频解码或外部音乐服务。
window.CrockScore = (() => {
 const tempo=96, beat=60/tempo, barSeconds=beat*4, level=1.12;
 const harmony=[
  [38,50,57,61,66], [35,47,54,57,62], [31,50,55,59,66], [33,49,55,57,64],
  [38,50,57,61,66], [30,49,54,57,64], [31,50,55,59,62], [33,49,55,57,64],
  [35,47,54,57,62], [30,49,54,57,64], [31,50,55,59,66], [28,50,55,59,64],
  [31,50,55,59,62], [33,50,55,57,64], [33,49,55,57,64], [38,50,57,61,66]
 ];
 // [拍位, MIDI 音高, 时值]；留出呼吸，避免持续高频叮响。
 const melody=[
  [[0,74,.7],[1,78,.45],[1.5,81,.8],[3,78,.6]],
  [[.5,78,.45],[1,76,.5],[2,74,1.25]],
  [[0,74,.7],[1,71,.45],[1.5,74,.65],[2.5,78,.9]],
  [[0,76,.7],[1.5,73,.5],[2.5,69,.9]],
  [[0,74,.45],[.5,78,.5],[1.5,81,.9],[3,83,.5]],
  [[0,81,.85],[1.5,78,.55],[2.5,76,.9]],
  [[0,74,.7],[1,71,.45],[2,74,.5],[3,78,.45]],
  [[0,76,1.1],[2,73,.5],[3,69,.45]],
  [[.5,78,.5],[1.5,81,.75],[3,78,.5]],
  [[0,76,.7],[1.5,73,.55],[2.5,69,.9]],
  [[0,71,.5],[.5,74,.7],[2,78,1.15]],
  [[0,76,.7],[1,74,.45],[2,71,1.3]],
  [[0,74,.5],[1,78,.7],[2.5,79,.7]],
  [[0,78,.6],[1,76,.5],[2,74,1.05]],
  [[0,73,.7],[1.5,71,.45],[2.5,73,.7]],
  [[0,74,2.1]]
 ];
 const mystery=[
  [[.5,71,.5],[1.5,74,.45],[3,78,.5]], [[0,74,.5],[1,71,.5],[2.5,69,.8]],
  [[0,71,.4],[1.5,74,.4],[2.5,78,.7]], [[.5,76,.55],[2,73,.6]],
  [[0,74,.5],[1.5,78,.45],[3,81,.55]], [[.5,78,.6],[2,73,.65]],
  [[.5,74,.5],[1.5,71,.4],[3,67,.6]], [[0,69,.5],[1.5,73,.5],[3,76,.45]],
  [[0,78,.4],[1.5,74,.55],[3,71,.5]], [[.5,73,.45],[2,76,.7]],
  [[0,71,.5],[1.5,74,.5],[3,78,.4]], [[.5,76,.5],[2,71,.85]],
  [[0,74,.45],[1.5,71,.6]], [[.5,74,.5],[2,76,.65]],
  [[0,73,.55],[1.5,76,.55],[3,73,.45]], [[0,74,1.7]]
 ];
 const moods=['clinic','consultation','puzzle','discovery','exploration','basement','terminal','memory','verdict','epilogue'];
 function events(mood,bar){
  const i=((bar%16)+16)%16, cycle=Math.floor(bar/16), chord=[...harmony[i]], out=[];
  const puzzle=mood==='puzzle', quiet=mood==='consultation', discovery=mood==='discovery';
  // 解谜使用相对小调色彩，结尾仍回到温暖的大调，不加入惊吓音效。
  if(puzzle&&[0,4,15].includes(i))chord.splice(0,5,35,47,54,57,62);
  const note=(at,pitch,length,instrument,volume,pan=0)=>out.push({at:at*beat,pitch,length:length*beat,instrument,volume,pan});
  // 地下病历室《墙后的回声》。两遍共 80 秒，持续低音下藏着下行的半音和远近两次敲击。
  if(mood==='verdict'){
   // Low strings and a descending B minor phrase for the personnel decision.
   const [bass,inner,lead,answer]=[
    [35,54,66,64],[33,52,62,61],[31,50,59,57],[30,49,58,54],
    [28,47,64,62],[26,45,61,59],[30,49,58,61],[35,47,59,null]
   ][i%8];
   note(0,bass,4.4,'bow',.06,-.17);
   note(.2,inner,3.85,'bow',.038,.17);
   note(0,bass+12,3.2,'felt',.078,-.1);
   note(.7,lead,2.9,'felt',.102,.1);
   if(answer)note(2.65,answer,2.2,'felt',.074,.16);
   return out;
  }
  if(mood==='epilogue'){
   // A spare, half-time piano phrase over sustained strings.
   const [bass,third,fifth,lead,reply]=[
    [47,54,62,78,76],[43,50,59,74,71],[38,50,57,69,74],[45,52,61,73,69],
    [47,54,62,71,74],[43,50,59,76,79],[45,52,61,78,76],[38,50,57,74,69]
   ][i%8];
   note(0,bass,4.6,'bow',.057,-.18);
   note(.14,third,4.3,'bow',.031,.23);
   note(0,third,3.8,'felt',.079,-.28);
   note(.72,fifth,3.1,'felt',.07,-.1);
   note(1,lead,3.3,'felt',.116,.12);
   if(i%8!==7)note(2.8,reply,2.2,'felt',.085,.18);
   else note(1,lead+12,3,'bell',.017,.26);
   return out;
  }
  if(mood==='basement'){
   if(i%4===0)note(.6,[62,61,56,50][i/4],3.7,'felt',.06,-.23);
   return out;
  }
  if(['terminal','memory'].includes(mood)){
   const low=mood==='terminal'?31:[35,31,38,33][Math.floor(i/4)];
   note(0,low,4,'pad',mood==='terminal'?.037:.057,-.2);
   note(0,low+12,3.85,'pad',.022,.2);
   // 给小音箱保留中音区旋律，终端对白时让出人声空间。
   if(mood==='terminal')note(.65,[62,59,57,54][i%4],1.85,'felt',.059,.08);
   if(mood==='memory'&&i%2===0)note(.25,[71,69,66,64][i/2%4],2.3,'felt',.082,-.08);
   if(i%4===0)note(2,[71,66,69,62][Math.floor(i/4)],2.1,'bell',mood==='terminal'?.035:.02,.2);
   if(mood==='terminal'&&i%2===0)note(1,low+1,.4,'bass',.06,-.1);
   if(mood==='memory'&&i%2===1)note(1.5,[66,62,59,61][Math.floor(i/2)%4],1.3,'felt',.074,0);
   return out;
  }
  if(mood==='exploration'){
   const roots=[35,35,31,33],low=roots[Math.floor(i/4)];
   note(0,low,4,'pad',.055,-.2);note(0,low+7,3.8,'pad',.025,.25);
   if(i%2===0)note(1.5,[71,69,66,73][i/2%4],2.2,'bell',.045,.35);
   if(i%4===3)note(2,low+12,1.7,'flute',.045,-.3);
   return out;
  }
  const swing=at=>at%1===.5?at+.055:at;
  note(0,chord[0],1.5,'bass',quiet?.14:.18,-.1);
  if(!discovery)note(2,chord[0]+(puzzle?12:7),1.2,'bass',quiet?.10:.13,.05);
  chord.slice(1).forEach((p,n)=>note(0,p,3.5,'pad',puzzle?.013:quiet?.023:.019,(n-1.5)*.18));
  const pattern=puzzle?[0,2,1,3,1,2]:[0,2,1,3];
  const positions=puzzle?[.5,1,1.5,2.5,3,3.5]:[.5,1.5,2.5,3.5];
  positions.forEach((at,n)=>note(swing(at),chord[1+pattern[n]]+(puzzle?12:0),.55,'pluck',puzzle?.082:quiet?.044:.065,n%2?.28:-.28));
  const line=puzzle?mystery[i]:melody[i];
  line.forEach(([at,p,length],n)=>{
   // 每两遍换一个温柔的回应声部；旋律保留，减少长时间聆听的机械感。
   const instrument=quiet?'flute':discovery?'bell':cycle%2?'felt':'mallet';
   const volume=quiet?.075:discovery?.078:puzzle?.105:.115;
   note(swing(at),quiet?p-12:p,length,instrument,volume,-.12);
   if(!quiet&&!puzzle&&!discovery&&cycle%2&&n===0&&i%4===2)note(at+.5,p-12,.7,'flute',.035,.3);
  });
  if(!quiet&&!puzzle&&i%4===0)note(3.5,chord[4]+12,1.1,'bell',discovery?.045:.027,.35);
  if(!discovery&&!quiet){
   [0,2].forEach(at=>note(at,0,.18,'tap',puzzle?.025:.042));
   if(!puzzle)[.5,1.5,2.5,3.5].forEach(at=>note(swing(at),0,.16,'brush',.025,.25));
  }
  return out;
 }
 function createRack(context,destination){
  let active=0;
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*.2),context.sampleRate), samples=noise.getChannelData(0);
  let seed=1173,soft=0;for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;soft=soft*.45+(seed/4294967296*2-1)*.55;samples[i]=soft}
  function play(event,start){
   const {instrument,pitch,length,volume,pan}=event, frequency=440*2**((pitch-69)/12);
   const voices=[],nodes=[],output=context.createGain();output.gain.value=volume;nodes.push(output);
   const panner=context.createStereoPanner();panner.pan.value=pan;output.connect(panner);panner.connect(destination);nodes.push(panner);active++;
   let end=start;
   function partial(mult,amp,duration,attack=.006,type='sine',sustain=false){
    const oscillator=context.createOscillator(),env=context.createGain();oscillator.type=type;oscillator.frequency.value=frequency*mult;
    const stop=start+duration;env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(amp,start+attack);
    if(sustain){env.gain.setValueAtTime(amp*.7,Math.max(start+attack,stop-.24));env.gain.linearRampToValueAtTime(0,stop)}
    else {env.gain.exponentialRampToValueAtTime(.0001,stop-.015);env.gain.linearRampToValueAtTime(0,stop)}
    oscillator.connect(env);env.connect(output);oscillator.start(start);oscillator.stop(stop);voices.push(oscillator);nodes.push(env);end=Math.max(end,stop);
   }
   if(instrument==='bow'||instrument==='swell'){
    const swell=instrument==='swell',attack=swell?length*.65:.46;
    // Long overlapping tails and slow detuning keep the room alive between knocks.
    partial(1,.62,length,attack,'triangle',true);
    partial(1.008,.38,length,attack,'sine',true);
    partial(2.003,.21,length,attack,'sine',true);
    if(swell)voices.forEach((voice,i)=>{
     voice.frequency.setValueAtTime(voice.frequency.value,start);
     voice.frequency.exponentialRampToValueAtTime(frequency*[.949,1.015,1.92][i],start+length);
    });
   }else if(instrument==='knock'){
    partial(1,.75,length,.012);partial(2.04,.34,length*.86,.009);
    for(const v of voices){
     const f=v.frequency.value;v.frequency.setValueAtTime(f*1.52,start);
     v.frequency.exponentialRampToValueAtTime(f,start+.126);
    }
   }else if(instrument==='rail'){
    partial(1,.72,length,.015);partial(1.013,.31,length*.84,.02);
    partial(2.67,.18,length*.47,.009);partial(4.23,.06,.29,.005);
   }else if(instrument==='brush'){
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),env=context.createGain();source.buffer=noise;filter.type='bandpass';filter.frequency.value=1850;filter.Q.value=.6;
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(.6,start+.008);env.gain.exponentialRampToValueAtTime(.0001,start+.11);source.connect(filter);filter.connect(env);env.connect(output);source.start(start);source.stop(start+.12);voices.push(source);nodes.push(filter,env);end=start+.12;
   }else if(instrument==='tap'){
    partial(1,.65,.13,.003);voices[0].frequency.setValueAtTime(145,start);voices[0].frequency.exponentialRampToValueAtTime(65,start+.09);
   }else if(instrument==='bass'){
    partial(1,.75,length+.12,.012);partial(2,.12,length*.7,.009);
   }else if(instrument==='pad'){
    partial(1,.85,length+.42,.24,'sine',true);partial(2,.15,length+.42,.27,'sine',true);
   }else if(instrument==='flute'){
    partial(1,.8,length+.2,.04,'sine',true);partial(2,.07,length+.15,.045,'sine',true);
   }else if(instrument==='bell'){
    partial(1,.7,length+1.2,.009);partial(2,.17,.7,.008);partial(3,.035,.32,.006);
   }else if(instrument==='pluck'){
    partial(1,.72,length+.16,.008);partial(2,.13,.2,.006);partial(3,.04,.12,.005);
   }else{
    partial(1,.8,length+.42,.008);partial(2,instrument==='felt'?.14:.24,.26,.006);partial(4,.035,.13,.005);
   }
   let remaining=voices.length;for(const source of voices)source.onended=()=>{source.disconnect();if(--remaining===0){nodes.forEach(node=>node.disconnect());active--}};
   return end;
  }
  return {play,get active(){return active}};
 }
 return {tempo,beat,barSeconds,level,moods,events,createRack};
})();

window.ChapterMusic = (() => {
 let context,mix,duckGain,volumeGain,timer,started=false,ended=false,muted=false;
 let nextBar=0,nextTime=0,current='clinic',wanted='clinic',duckUntil=0,scheduled=0;
 const history=[],tracks=new Map(),crossfadeSeconds=1.65;
 let transition=null;
 const mutedKey=clinicStoragePrefix+'crock.music.muted';
 try{muted=localStorage.getItem(mutedKey)==='true'}catch{}
 let terminalSilent=false;
 function terminalCut(value){
  terminalSilent=value;
  if(!volumeGain||ended)return;
  const now=context.currentTime,param=volumeGain.gain;
  param.cancelScheduledValues(now);param.setValueAtTime(0,now);
  if(!value)param.linearRampToValueAtTime(musicLevel(),now+.95);
 }
 function musicLevel(){return terminalSilent||muted||document.body.classList.contains('history-showing')?0:CrockScore.level*ChapterAudio.level('music')*(window.HorrorScore?.depth ? 0 : 1)}
 function syncVolume(){if(volumeGain&&!ended){const now=context.currentTime;volumeGain.gain.cancelScheduledValues(now);volumeGain.gain.setTargetAtTime(musicLevel(),now,.22)}}
 window.addEventListener('history:sound',syncVolume);window.addEventListener('chapter:audio-mode',()=>{chooseMood();syncVolume()});
 function hold(param,time){if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(time);else{const value=param.value;param.cancelScheduledValues(time);param.setValueAtTime(value,time)}}
 function chooseMood(){
  const state=window.GameState,stage=state?.stage;
  // A map visit keeps the story checkpoint unchanged. Score the room on screen.
  const visit=window.ClinicMap?.visiting;
  if(visit){wanted=visit==='basement'?'basement':visit==='clinic'?'consultation':'exploration';return}
  if(window.Chapter3?.active){
   const step=Chapter3.step;
   if(step.startsWith('c4-')){
    const part=step.slice(3);
    if(['career','careerMail','resign','personnel','inherit','investigation','revoked'].includes(part)||
       (part==='final'&&Chapter3.endingCareer==='revoked'))wanted='verdict';
    else if(['recognition','permission','scan','welcome','desktop','faces'].includes(part))wanted='terminal';
    else if(['memory','mailRecall','evidenceFlash','realization'].includes(part))wanted='memory';
    else if(['newClinic','trialSign','final'].includes(part))wanted='epilogue';
    else if(['arrivalThought','returnAppointment','visitsComplete','tomorrow','lastAppointment','endVitra','vitraCard','endNox','noxCard'].includes(part))wanted='consultation';
    else wanted='basement';
   }else wanted=['title','arrival','observe','medical','brew','dose','treated','question','leave','reviewNew','missingBody','toLab','appointment','vitraAppointment','days','mail','mailThought','archiveMap'].includes(step)?'consultation':'exploration';
   return;
  }
  if(window.Chapter2?.active){wanted=['labArrival','darkness','lamp','paperDiscovery','papers','ink','discovery','record','answers','solved','research','formula','learned'].includes(Chapter2.step)?'exploration':'consultation';return}
  if(state?.flags.reportFiled||stage==='old_guide')wanted='discovery';
  else if(window.CabinetScene?.active&&!state?.flags.cabinetUnlocked&&CabinetScene.view==='lock')wanted='puzzle';
  else if(['brew','dose'].includes(stage))wanted='puzzle';
  else if(['vitra','treatment'].includes(stage))wanted='consultation';
  else wanted='clinic';
 }
 function track(mood){
  if(!tracks.has(mood)){const gain=context.createGain();gain.gain.value=0;gain.connect(mix);tracks.set(mood,{gain,rack:CrockScore.createRack(context,gain)})}
  return tracks.get(mood);
 }
 function playBar(mood,bar,time){
  if(window.HorrorScore?.depth)return;
  for(const event of CrockScore.events(mood,bar)){track(mood).rack.play(event,time+event.at);scheduled++}
 }
 function schedule(){
  if(!started||ended||context.state!=='running')return;
  const now=context.currentTime;
  // 若设备繁忙超过预排窗口，只跳过已经错过的小节，不挤在一起补播音符。
  if(nextTime<now-.08){const missed=Math.ceil((now-nextTime)/CrockScore.barSeconds);nextBar+=missed;nextTime+=missed*CrockScore.barSeconds}
  while(nextTime<now+.3){
   chooseMood();if(ended)return;
   if(!history.length)track(wanted).gain.gain.setValueAtTime(1,nextTime);
   else if(current!==wanted){
    // 两段编曲沿用同一拍点与和声，在小节交界短暂交叠，避免切换时断音。
    const outgoing=track(current).gain.gain,incoming=track(wanted).gain.gain;
    outgoing.setValueAtTime(1,nextTime);outgoing.linearRampToValueAtTime(0,nextTime+crossfadeSeconds);
    incoming.setValueAtTime(0,nextTime);incoming.linearRampToValueAtTime(1,nextTime+crossfadeSeconds);
    playBar(current,nextBar,nextTime);
    transition={from:current,to:wanted,time:nextTime,duration:crossfadeSeconds};
   }
   current=wanted;history.push({bar:nextBar,mood:current,time:nextTime});if(history.length>64)history.shift();
   playBar(current,nextBar,nextTime);
   nextBar++;nextTime+=CrockScore.barSeconds;
  }
 }
 function attach(audioContext){
  if(context||ended)return;context=audioContext;
  mix=context.createBiquadFilter();mix.type='lowpass';mix.frequency.value=6200;mix.Q.value=.45;
  duckGain=context.createGain();volumeGain=context.createGain();duckGain.gain.value=1;volumeGain.gain.value=0;
  mix.connect(duckGain);duckGain.connect(volumeGain);volumeGain.connect(context.destination);
  context.addEventListener('statechange',begin);begin();
 }
 function begin(){
  if(!context||context.state!=='running'||GameClock.musicPaused||document.hidden||ended)return;
  if(!started){
   started=true;chooseMood();if(ended)return;nextTime=context.currentTime+.09;
   volumeGain.gain.setValueAtTime(0,context.currentTime);volumeGain.gain.linearRampToValueAtTime(musicLevel(),context.currentTime+1.5);
   timer=setInterval(schedule,100);schedule();
  }else schedule();
 }
 function duck(seconds,delay=0){
  if(!started||ended)return;const now=context.currentTime;
  duckUntil=Math.max(duckUntil,now+delay+seconds+.08);hold(duckGain.gain,now);
  duckGain.gain.linearRampToValueAtTime(.18,now+.018);duckGain.gain.setValueAtTime(.18,duckUntil);duckGain.gain.linearRampToValueAtTime(1,duckUntil+.65);
 }
 function finish(){
  if(ended)return;ended=true;clearInterval(timer);
  if(volumeGain){const now=context.currentTime;hold(volumeGain.gain,now);volumeGain.gain.linearRampToValueAtTime(0,now+1.9)}
 }
 function setMuted(value){
  muted=!!value;try{localStorage.setItem(mutedKey,String(muted))}catch{}
  if(volumeGain&&!ended){const now=context.currentTime;hold(volumeGain.gain,now);volumeGain.gain.linearRampToValueAtTime(musicLevel(),now+.25)}
  window.dispatchEvent(new CustomEvent('music:change',{detail:{muted}}));return muted;
 }
 window.addEventListener('clinic:audio-ready',event=>attach(event.detail.context));
 window.addEventListener('clinic:sfx',event=>duck(event.detail.duration,event.detail.delay));
 for(const event of ['statechange','cabinet-opened','cabinet:viewchange','cabinet-closed'])window.addEventListener(event,chooseMood);
 window.addEventListener('pagehide',()=>{clearInterval(timer);if(context)context.suspend().catch(()=>{})});
 window.addEventListener('pageshow',event=>{if(event.persisted&&!ended){if(started)timer=setInterval(schedule,100);window.ClinicAudio?.start()}});
 if(window.ClinicAudio?.context)attach(ClinicAudio.context);
 return {terminalCut,setMuted,get muted(){return muted},get status(){return {started,ended,muted,current,wanted,bar:nextBar,time:context?.currentTime||0,audioState:context?.state||'locked',level:CrockScore.level,volume:volumeGain?.gain.value||0,duck:duckGain?.gain.value??1,activeVoices:[...tracks.values()].reduce((sum,t)=>sum+t.rack.active,0),scheduled,history:[...history],transition:transition&&{...transition},gains:Object.fromEntries([...tracks].map(([mood,t])=>[mood,t.gain.gain.value]))}}};
})();
