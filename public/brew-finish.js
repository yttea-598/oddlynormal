// The three cabinet workstations share the clinic clock and dispose their input on a scene change.
window.BrewFinish=(()=>{
 function runClock(update,interrupt){
  const events=new AbortController(),listener={signal:events.signal};
  let last,focused=document.hasFocus(),id,stopped=false;
  const active=()=>focused&&!document.hidden&&!GameClock.paused&&!stopped;
  function resetTime(){
   cancelAnimationFrame(id);
   last=performance.now();
   if(active())id=requestAnimationFrame(tick);
   else interrupt();
  }
  window.addEventListener('blur',()=>{focused=false;resetTime()},listener);
  window.addEventListener('focus',()=>{focused=true;resetTime()},listener);
  window.addEventListener('game:pause',resetTime,listener);
  document.addEventListener('visibilitychange',resetTime,listener);
  function tick(now){
   const dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   if(active()&&dt)update(dt);
   if(active())id=requestAnimationFrame(tick);
  }
  resetTime();
  return {listener,stop(){stopped=true;cancelAnimationFrame(id);events.abort()}};
 }
 function filter({body,round,say,done,saved}){
  const [needed,threshold,radius,shrink,base,variation,rest]=[
   [2,.80,34,6,68,0,0],[3,.85,27,5,83,.38,0],[3,.90,21,4,92,.45,.20],[4,.95,16,4,105,.52,.28]
  ][round-5];
  const length=Math.hypot(174,97);
  let successes=saved?.successes||0,s=0,good=0,t=0,restLeft=0,nextRest=.7,tracking=false,pointer=null,x=0,y=0,r=radius,complete=false;
  const board=document.createElement('section');board.className='drain-station';
  board.innerHTML='<div class="drain-readout"><span>引流 <b></b></span><span>整体准确率 <output></output></span></div>'+
  '<svg class="drain-glass" viewBox="0 0 533 640" aria-label="从杯嘴沿玻璃棒跟随绿色圆圈至漏斗内" role="img">'+
  'inline:filter-apparatus'+
  '<defs><clipPath id="flask-interior"><path d="M181 547L232 448H310L361 547Q361 571 274 571Q181 571 181 547Z"/></clipPath></defs>'+
  '<g clip-path="url(#flask-interior)"><rect class="drain-pool" x="175" width="190" fill="#b35d03" opacity=".85"/></g>'+
  '<path class="filter-drop" d="M274 396l-3 6v3h6v-3z"/>'+
  '<path class="drain-stream" d="M183 67L276 270" fill="none" stroke="#c89855" stroke-width="3"/>'+
  '<path class="drain-splash" d="M276 270l-8-6m12 7 8-3m-10 6 3 5" fill="none" stroke="#e6b38a" stroke-width="2"/>'+
  '<g class="drain-target"><circle fill="#a8d6a72e" stroke="#bbecae" stroke-width="4"/><circle r="2.5" fill="#edf6dd"/></g></svg>';
  body.prepend(board);
  const svg=board.querySelector('svg'),target=board.querySelector('.drain-target'),ring=target.firstElementChild,score=board.querySelector('output'),meter=board.querySelector('b');
  // Keep the original timing units for saved runs. Draw and hit-test on the same rod.
  const rodX=()=>183+93*s/length,rodY=()=>67+203*s/length;
  // The displayed radius is also the hit radius. On retry only the current pass restarts.
  const touchScale=matchMedia('(pointer: coarse)').matches?1.2:1;
  function circle(){
   r=(radius-shrink*(successes+s/length)/needed)*touchScale;
   target.setAttribute('transform','translate('+rodX()+' '+rodY()+')');ring.setAttribute('r',r);
  }
  const cup=svg.querySelector('.drain-tilt'),source=svg.querySelector('.drain-source');
  const brace=svg.querySelector('.drain-brace'),lip=svg.querySelector('.drain-lip'),pool=svg.querySelector('.drain-pool');
  // Cup interior: x=5..106, floor y=110, pivot (122,0). Area below
  // the horizontal surface is the difference of two triangles cut by the rim.
  function remainingArea(slope){
   const near=Math.max(0,110-16*slope),far=Math.max(0,110-117*slope);
   return (near*near-far*far)/(2*slope);
  }
  const initialSlope=Math.tan(24*Math.PI/180),capacity=remainingArea(initialSlope);
  function liquidLevels(){
   const fraction=Math.min(1,(successes+s/length)/needed);
   const remaining=capacity*(1-fraction);
   let low=initialSlope,high=110/16;
   for(let i=0;i<14;i++){
    const mid=(low+high)/2;
    if(remainingArea(mid)>remaining)low=mid;else high=mid;
   }
   const angle=Math.atan(low),degrees=angle*180/Math.PI;
   cup.setAttribute('transform','translate(183 57) rotate('+degrees+') translate(-122 0)');
   source.setAttribute('transform','translate(122 0) rotate('+(-degrees)+')');
   lip.style.opacity=fraction<1?'1':'0';
   // The bracket pivots with the glass. The spout and target stay on the rod.
   const x=183-95*Math.cos(angle)-81*Math.sin(angle),y=57-95*Math.sin(angle)+81*Math.cos(angle);
   brace.setAttribute('d','M56 82L'+x+' '+y);
   const depth=85*fraction;
   pool.setAttribute('y',570-depth);pool.setAttribute('height',depth);
   board.style.setProperty('--drip-travel',(165-depth)+'px');
  }
  function ready(){
   s=good=t=restLeft=0;nextRest=.7;tracking=false;pointer=null;board.removeAttribute('data-flow');
   meter.textContent=successes+' / '+needed;circle();liquidLevels();
  }
  function accuracy(){return (100*good/length).toFixed(1)+'%'}
  let latestPointer=null;
  function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());x=p.x;y=p.y}
  function onTarget(){return Math.hypot(x-rodX(),y-rodY())<=r}
  function tick(dt){
   if(!tracking||complete)return;
   // Coalesce high-frequency pointer samples before reading the SVG transform.
   if(latestPointer){point(latestPointer);latestPointer=null}
   // Never charge more than one 24 fps frame for a stale pointer after a slow repaint.
   dt=Math.min(dt,1/24);t+=dt;
   if(rest&&t>=nextRest){restLeft=rest;nextRest=t+.75+Math.random()*.45}
   const hold=Math.min(restLeft,dt);restLeft-=hold;
   const ds=Math.min(length-s,base*(1+variation*Math.sin(5.4*t))*(dt-hold));s+=ds;
   if(!ds)return;
   circle();liquidLevels();
   const hit=pointer!==null&&onTarget();if(hit)good+=ds;
   const flow=hit?'good':'warn',value=s?(100*good/s).toFixed(1)+'%':'—';
   if(board.dataset.flow!==flow)board.dataset.flow=flow;
   if(score.textContent!==value)score.textContent=value;
   if(s<length)return;
   const passed=good/length>=threshold;
   if(passed){successes++;ClinicAudio.crystal()}
   say('本次 '+accuracy()+' · 标准 '+threshold*100+'% · '+(passed?'引流成功':'未达标，请重试'));
   if(successes===needed){complete=true;done();return}
   ready();
  }
  svg.onpointerdown=e=>{
   if(complete||pointer!==null||e.button!==0||GameClock.paused)return;
   latestPointer=null;point(e);if(!tracking&&!onTarget())return;
   tracking=true;pointer=e.pointerId;svg.setPointerCapture(pointer);e.preventDefault();
  };
  svg.onpointermove=e=>{if(e.pointerId===pointer)latestPointer=e};
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null};
  const clock=runClock(tick,()=>{pointer=latestPointer=null});ready();
  if(saved?.tracking||saved?.s>0){({s,good,t,restLeft,nextRest}=saved);circle()}
  liquidLevels();score.textContent=s?(100*good/s).toFixed(1)+'%':'—';say('按住绿色圆圈，沿玻璃棒跟随。整次达到 '+threshold*100+'% 即可。');
  return {stop:clock.stop,skip(){if(!complete){complete=true;done()}},retry(){
   if(complete)return;ready();score.textContent='—';say('按住杯嘴旁的绿色圆圈，重新引流。');
  },snapshot:()=>({successes,s,good,t,restLeft,nextRest,r,tracking})};
 }
 // Keep feedback local to the strike. Neither the hitbox nor the moving pointer shifts.
 const quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function confirmStrike(target,mechanism,step){
  ClinicAudio.craftCue(step);
  if(!target.isConnected)return;
  const glow={boxShadow:'inset 0 0 0 3px #fff2b7',backgroundColor:step?'var(--seal-success)':'#bbe89a'};
  const frames=step?[glow,{...glow,offset:.5}]:[glow];
  GameClock.animate(target,[...frames,{boxShadow:'inset 0 0 0 0 #fff2b700'}],{duration:step?340:230,easing:'ease-out'});
  if(quietMotion.matches)return;
  GameClock.animate(mechanism,[{translate:'0 0'},{translate:'0 2px'},{translate:'0 -1px'},{translate:'0 0'}],{duration:145});
  if(step){
   const spark=document.createElement('span');spark.className='seal-hit';spark.setAttribute('aria-hidden','true');
   target.append(spark);
   const flash=GameClock.animate(spark,[{transform:'scale(.45)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.22},{transform:'translateY(-18%) scale(.98)',opacity:1,offset:.65},{transform:'translateY(-34%)',opacity:0}],{duration:310});
   flash.onfinish=flash.oncancel=()=>spark.remove();
  }
 }
 const keys=['KeyD','KeyF','KeyJ','KeyK','Space'];
 const keyName=code=>code==='Space'?'空格':code.slice(3);
 const corkRounds=[
  ['sss',1.20,.32],['ssss',1.08,.30],['shss',1.00,.28],['shssh',.91,.255],
  ['shdssh',.85,.235],['shdssd',.79,.215],['shdscd',.73,.19],['shdsscd',.67,.165]
 ];
 function cork({body,round,say,done,saved}){
  const [types,interval,tolerance]=corkRounds[round-1],held=new Set(),poolPick=a=>a[Math.floor(Math.random()*a.length)];
  let previous='',time=0,index=0,pressedAt=null,finished=false;
  let holdRemaining=2;
  const notes=Array.from(types,(type,index)=>{
   let pair;
   if(type==='d'||type==='c'){pair=[poolPick(keys.slice(0,2)),poolPick(keys.slice(2,4))];if(Math.random()<.5)pair.reverse()}
   else pair=[poolPick(keys.filter(k=>k!==previous))];
   const stored=saved?.pairs?.[index];
   if(Array.isArray(stored)&&stored.length===pair.length&&stored.every(k=>keys.includes(k)))pair=stored;
   previous=pair.length===1?pair[0]:'';return {type,pair,duration:type==='h' ? .65 : type==='c' ? .72 : 0};
  });
  let at=2.05;
  for(const note of notes){note.at=at;at+=interval+note.duration}
  const station=document.createElement('section');station.className='cork-station';
  station.innerHTML='<div class="seal-bench"><div class="seal-bottle"><i class="seal-stopper"></i><i class="seal-neck"></i><i class="seal-glass"></i></div><output></output></div><div class="seal-track"><i class="seal-zone"></i></div><div class="seal-keys"></div>';
  body.prepend(station);const track=station.querySelector('.seal-track'),zone=station.querySelector('.seal-zone'),keyRow=station.querySelector('.seal-keys');
  // Keep the hit line stationary and move all notes on one composited layer.
  const belt=document.createElement('div');belt.className='seal-belt';track.append(belt);
  const travel=35;
  zone.style.width=(2*tolerance*travel)+'%';
  for(const note of notes){
   const mark=document.createElement('b');mark.className='seal-note';mark.dataset.type=note.type;
   mark.textContent=note.type==='d'?note.pair.map(keyName).join(' + '):keyName(note.pair[0]);
   if(note.type==='h'||note.type==='c'){
    const tail=document.createElement('i');tail.className='seal-sustain';note.fill=document.createElement('i');tail.append(note.fill);
    belt.append(tail);note.tail=tail;
    if(note.type==='c'){const second=document.createElement('b');second.className='seal-note';second.textContent='→ '+keyName(note.pair[1]);note.second=second;belt.append(second)}
   }
   belt.append(mark);note.mark=mark;
   mark.style.left=(24+note.at*travel)+'%';
   if(note.second)note.second.style.left=(24+(note.at+note.duration)*travel)+'%';
  }
  // 判定点仍在键帽中心。只在键帽尺寸变化时测量，拖尾从右边缘画到下一个键帽左侧。
  const sustained=notes.filter(note=>note.tail);
  function placeTails(){
   // Measure all keys before changing any tail width to avoid forced layout per note.
   const sizes=sustained.filter(n=>!n.mark.hidden).map(({mark,second,tail,duration})=>({
    mark,tail,duration,start:mark.offsetWidth/2+2,end:second?second.offsetWidth/2+2:0
   }));
   for(const {mark,tail,duration,start,end} of sizes){
    tail.style.left='calc('+mark.style.left+' + '+start+'px)';
    tail.style.width='max(0px, calc('+travel*duration+'% - '+(start+end)+'px))';
   }
  }
  const sizes=new ResizeObserver(placeTails);
  for(const {mark,second} of sustained){
   sizes.observe(mark);
   if(second)sizes.observe(second);
  }
  const counter=station.querySelector('output');
  // A single compositor animation carries the whole sequence. The game clock
  // remains authoritative on pauses, retries, slow frames and saved checkpoints.
  const press=station.querySelector('.seal-bottle');
  const motion=GameClock.animate(belt,[{transform:'translate3d(0,0,0)'},{transform:'translate3d('+(-at*travel)+'%,0,0)'}],{duration:at*1000,fill:'both'});
  function syncMotion(){
   motion.currentTime=time*1000;
   if(!document.hasFocus()||document.hidden||GameClock.paused||finished)motion.pause();
   else if(motion.playState!=='running')motion.play();
  }
  let lastIndex=-1;
  function paint(){
   if(index!==lastIndex){
    lastIndex=index;counter.textContent=finished?'封装成功':'瓶塞 '+index+' / '+notes.length;
    press.style.setProperty('--pressed',(index/notes.length)*18+'px');
    notes.forEach((note,i)=>{
     if(note.mark.hidden===(i<index))return;
     note.mark.hidden=i<index;
     if(note.tail)note.tail.hidden=i<index;
     if(note.second)note.second.hidden=i<index;
    });
   }

  }
  function paintKeys(){
   for(const el of keyRow.children){
    const pressed=String(held.has(el.dataset.key));
    if(el.getAttribute('aria-pressed')!==pressed)el.setAttribute('aria-pressed',pressed);
   }
  }
  function reset(message='跟随指令，在绿色区域内按下对应键。'){
   if(finished)return;
   zone.classList.remove('sustaining','sealed');
   for(const animation of zone.getAnimations())animation.cancel();
   for(const note of notes)if(note.fill)note.fill.style.transform='scaleX(0)';
   index=0;time=0;pressedAt=null;held.clear();paintKeys();say(message);paint();syncMotion()
  }
  function fail(){reset('瓶塞滑开了。跟随新一遍指令，再试一次。')}
  function seatCork(){
   zone.classList.remove('sustaining');zone.classList.add('sealed');
   finished=true;index=notes.length;held.clear();paintKeys();paint();syncMotion();
   say('瓶塞已压紧。');
  }
  function hit(){
   zone.classList.remove('sustaining');
   index++;pressedAt=null;confirmStrike(zone,press,index);
   if(index===notes.length){seatCork();HorrorScore.cue('sealed')}
   else {paint();say('瓶塞压入了一点。')}
  }
  function tick(dt){
   if(finished){
    holdRemaining-=dt;
    if(holdRemaining<=0){clock.stop();done()}
    return;
   }
   // Read the same timeline that moves the notes. Only seek after a stall
   // long enough to lose a playable frame, never to correct normal RAF jitter.
   const shown=motion.currentTime/1000;
   if(shown>=time&&shown-time<=.08)time=shown;
   else {time+=dt;syncMotion()}
   const n=notes[index];
   if(n.fill&&pressedAt!==null){
    // Elapsed hold time, not the distance of the head from the marker.
    const end=(n.type==='h'?pressedAt:n.at)+n.duration;
    n.fill.style.transform='scaleX('+Math.min(1,(time-pressedAt)/(end-pressedAt))+')';
   }
   if(n.type==='h'&&pressedAt!==null&&time-pressedAt>=n.duration){hit();return}
   let deadline=n.at+tolerance;
   if(pressedAt!==null){
    if(n.type==='h')deadline=pressedAt+n.duration;
    if(n.type==='c')deadline+=n.duration;
    if(n.type==='d')deadline=Math.min(deadline,pressedAt+.18);
   }
   if(time>deadline)fail();
  }
  function down(key){
   if(GameClock.paused||finished||held.has(key))return;
   held.add(key);paintKeys();const n=notes[index],delta=time-n.at;
   if(n.type==='c'&&pressedAt!==null){
    if(key===n.pair[1]&&held.has(n.pair[0])&&Math.abs(delta-n.duration)<=tolerance)hit();else fail();return;
   }
   if(Math.abs(delta)>tolerance||!n.pair.includes(key)){fail();return}
   if(n.type==='s'){hit();return}
   if(n.type==='h'&&pressedAt===null)pressedAt=time;
   else if(n.type==='d'){if(pressedAt===null)pressedAt=time;else if(time-pressedAt<=.18&&n.pair.every(k=>held.has(k)))hit();else fail()}
   else if(n.type==='c'&&key===n.pair[0]&&pressedAt===null)pressedAt=time;
   else {fail();return}
   if(n.tail&&pressedAt!==null)zone.classList.add('sustaining');
   paint();
  }
  function up(key){
   if(finished||!held.delete(key))return;
   paintKeys();
   if(pressedAt!==null&&notes[index].pair.includes(key)){
    if(notes[index].type==='h'&&time-pressedAt>=notes[index].duration)hit();else fail();
   }
   paint();
  }
  const clock=runClock(tick,()=>{if(held.size)reset('按键已释放，重新对准判定区。')});
  for(const event of ['blur','focus','game:pause','visibilitychange']){
   (event==='visibilitychange'?document:window).addEventListener(event,syncMotion,clock.listener);
  }
  clock.listener.signal.addEventListener('abort',()=>{sizes.disconnect();motion.cancel()},{once:true});
  for(const code of keys){
   const b=document.createElement('button');b.type='button';b.textContent=keyName(code);b.dataset.key=code;
   b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);down(code)};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>up(code);keyRow.append(b);
  }
  window.addEventListener('keydown',e=>{if(!keys.includes(e.code)||GameClock.paused)return;e.preventDefault();if(!e.repeat)down(e.code)},clock.listener);
  window.addEventListener('keyup',e=>{if(!keys.includes(e.code))return;if(!GameClock.paused)e.preventDefault();up(e.code)},clock.listener);
  if(saved?.holdRemaining>0){
   holdRemaining=Math.min(2,saved.holdRemaining);seatCork();
  }else{
   reset();
   if(Number.isInteger(saved?.index)&&saved.index>=0&&saved.index<notes.length&&Number.isFinite(saved.time)){
    index=saved.index;time=Math.max(0,Math.min(saved.time,notes[index].at-.7));paint();syncMotion();
   }
  }
  return {stop:clock.stop,skip(){if(!finished)seatCork()},
   snapshot:()=>finished?{holdRemaining}:{pairs:notes.map(n=>n.pair),index,time}};
 }
 const fields=[['赭红','苔绿','灰蓝','藤紫','琥珀'],['☾','◇','○','✦','❄','△','□','♥︎'],['solid','double','dashed'],['↑','↓','←','→'],['01','02','03','04','05','06','07','08']];
 const inks=['#9d5746','#637448','#486c82','#7d5a78','#90652e'];
 function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function targetFor(round,formula,scheme){
  const seed=formula.reduce((acc,t)=>acc*3+t.id*5+t.ml,round)+(scheme==='permanent'?31:scheme==='suppressant'?17:0);
  return fields.map((f,i)=>i===4?round-1:Math.floor(seed/(i+1))%f.length);
 }
 function ticket(v,tag,patient){
   const el=document.createElement(tag);if(tag==='button')el.type='button';el.className='specimen-tag';el.style.setProperty('--tint',inks[v[0]]);el.style.setProperty('--border',fields[2][v[2]]);
   el.setAttribute('aria-label',[patient,fields[0][v[0]],fields[1][v[1]],['单线','双线','虚线'][v[2]],fields[3][v[3]],fields[4][v[4]]].join(' '));
   el.innerHTML='<strong>'+fields[1][v[1]]+'</strong><span>'+patient+'<small>№ '+fields[4][v[4]]+'</small></span><b>'+fields[3][v[3]]+'</b>';return el;
  }
 // The blank paper is already painted on the bottle. Overlay just the player's chosen print.
 function bottleView(bottle){
  const packed=document.createElement('div');packed.className='label-bottle';
  const img=new Image();img.className='dose-bottle';img.src=bottle;img.alt='已封装的药剂';
  packed.append(img);return packed;
 }
 function printLabel(packed,label){
  packed.classList.add('label-packed');packed.append(label);
 }
 function packaged({round,formula,scheme,patient,bottle}){
  const packed=bottleView(bottle);
  printLabel(packed,ticket(targetFor(round,formula,scheme),'div',patient));return packed;
 }
 function compoundBottle(round){return round%2?'assets/chapter2/compound-bottle.png':'assets/chapter2-refined/compound-teal.png'}
 function doseIcon(dose,alt='',bottle=compoundBottle(dose?.round||1)){
  const complete=dose?.formula?.length&&dose.round>=1&&dose.round<=8;
  const icon=complete?packaged({...dose,patient:dose.patient||(dose.round%2?'Vitra':'Nox'),
   scheme:FinalTreatment.direction(dose.formula.map(t=>t.id)),bottle}):bottleView(bottle);
  icon.classList.add('dose-icon');icon.querySelector('img').alt=alt;
  if(!alt)icon.setAttribute('aria-hidden','true');
  return icon;
 }
 // Try whole rows in the space between the bottle and each wooden edge.
 // A tall, narrow bay puts one bank below the reference instead.
 function ticketLayout(width,height,count){
  const portrait=width<height&&width<520;
  const perBank=portrait?count:count/2;
  const gx=portrait?Math.max(2,width*.012):Math.max(2.6,Math.min(width*.009,height*.017));
  const gy=portrait?gx:Math.max(2,Math.min(width*.009,height*.0132));
  const bottle=Math.min(width*.26,height*.44);
  const bank=portrait?width:(width-bottle-Math.max(width*.028,10))/2;
  const available=portrait?height*.78:height;
  let best;
  for(let cols=portrait?2:1;cols<=Math.min(perBank,portrait?7:6);cols++){
   const rows=Math.ceil(perBank/cols);
   const rowH=(available-(rows-1)*gy)/rows;
   const w=Math.min(width*(portrait?.394:.23),(bank-(cols-1)*gx)/cols,portrait?Infinity:rowH*2.24);
   const h=Math.min(w*(portrait?.57:.61),rowH,height*(portrait?.112:.21));
   // Balance reading size and click area. Prefer fewer empty slots for close ties.
   const score=portrait?Math.min(w*.49,h)*.64+Math.sqrt(h*w)*.36:
    Math.sqrt(w*h)+Math.min(w*.141,h*.338)*1.8-w*(cols*rows-perBank)*.006;
   if(!best||score>best.score)best={cols,rows,w,h,score};
  }
  const {cols,rows,w,h}=best;
  const top=(available-rows*h-(rows-1)*gy)/2;
  const counts=Array(rows).fill(cols);
  // Split the short rows between top and bottom. Centre each independently.
  if(portrait)counts[rows-1]-=rows*cols-perBank;
  else for(let i=0;i<rows*cols-perBank;i++)counts[i%2?Math.floor(i/2):rows-1-Math.floor(i/2)]--;
  const slots=[],far=[];
  counts.forEach((n,r)=>{
   for(const offset of portrait?[0]:[0,width-bank]){
    const left=offset+(bank-n*w-(n-1)*gx)/2;
    for(let col=0;col<n;col++){
     const x=left+col*(w+gx),y=top+r*(h+gy);
     if(portrait?y>=available*.29:Math.abs(x+w/2-width/2)>=w*.92+bank*.41||y>height*.5)far.push(slots.length);
     slots.push({x,y});
    }
   }
  });
  return {cols,w,h,slots,far};
 }

 function labels(config){
  const {body,round,patient,formula,scheme,say,done,saved}=config;
  const target=targetFor(round,formula,scheme);
  const station=document.createElement('section');station.className='label-station';
  station.innerHTML='<div class="label-reference"><small>目标标签</small></div><div class="label-tray"></div>';
  const [reference,tray]=station.children;
  const ref=ticket(target,'div',patient),bottle=bottleView(config.bottle);
  reference.append(ref);station.append(bottle);body.prepend(station);
  const count=8*round;
  const slots=Array.from({length:count},(_,i)=>i);
  let finished=false,order;
  function fit(width,height){
   if(finished||!width||!height)return;
   const {cols,w,h,slots:positions,far}=ticketLayout(width,height,count);
   station.style.setProperty('--side-cols',cols);
   station.style.setProperty('--tag-w',w+'px');
   station.style.setProperty('--tag-h',h+'px');
   // Only move the printed tickets. A resize must not reshuffle the saved order.
   const answer=order.indexOf(0);
   if(far.length&&!far.includes(answer)){
    const swap=far[(answer+order[0]+order[count-1])%far.length];
    [positions[answer],positions[swap]]=[positions[swap],positions[answer]];
   }
   positions.forEach(({x,y},i)=>{
    const tag=tray.children[i];
    tag.style.left=x+'px';tag.style.top=y+'px';
   });
  }
  const sizes=new ResizeObserver(([entry])=>fit(entry.contentRect.width,entry.contentRect.height));
  // The symbol identifies a ticket within its group of eight. Each group has
  // a distinct direction/number pair, independent of tint and border style.
  function candidate(i){
   const v=target.slice(),group=Math.floor(i/fields[1].length);
   v[1]=(v[1]+i)%fields[1].length;
   v[3]=(v[3]+group%2)%fields[3].length;
   v[4]=(v[4]+Math.floor(group/2))%fields[4].length;
   if(i%3===1)v[0]=(v[0]+i)%inks.length;
   if(i%3===2)v[2]=(v[2]+1)%fields[2].length;
   return v;
  }
  function affix(skipped=false){
   if(finished)return;
   finished=true;sizes.disconnect();
   // Keep the bottle in its original slot during the animation, on output and after a save.
   const start=bottle.getBoundingClientRect();
   printLabel(bottle,ref);ref.classList.add('affixed');
   reference.remove();tray.remove();
   const end=bottle.getBoundingClientRect();
   if(start.width!==end.width&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const dx=start.x+start.width/2-end.x-end.width/2,dy=start.y+start.height/2-end.y-end.height/2;
    GameClock.animate(bottle,[{transform:'translate('+dx+'px,'+dy+'px) scale('+start.width/end.width+')'},{transform:'none'}],{duration:320,easing:'ease-out'});
   }
   if(!skipped)HorrorScore.cue('done');
   done();
  }
  function fillTray(restore){
   // Reshuffle legacy trays whose size no longer matches the round.
   const size=restore?.order?.length;
   const keep=Array.isArray(restore?.order)&&size===count&&
    new Set(restore.order).size===size&&restore.order.every(i=>Number.isInteger(i)&&i>=0&&i<size);
   order=keep?restore.order.slice():shuffle(slots.slice());
   tray.replaceChildren();
   for(const i of order){
    const el=ticket(candidate(i),'button',patient);tray.append(el);el.onclick=()=>{
     if(GameClock.paused||finished)return;
     if(i!==0){say('标签不匹配。再核对颜色、符号、边框、方向和编号。');return}
     affix();
    };
   }
   const bounds=station.getBoundingClientRect();
   fit(bounds.width,bounds.height);
   say('从候选标签中选出与目标完全相同的一张。');
  }
  fillTray(saved);sizes.observe(station);
  return {stop(){finished=true;sizes.disconnect()},skip:()=>affix(true),snapshot:()=>({order})};
 }
 return {filter,cork,labels,confirmStrike,packaged,doseIcon,compoundBottle};
})();
