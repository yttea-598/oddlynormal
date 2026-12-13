// The three cabinet workstations share the clinic clock and dispose their input on a scene change.
window.BrewFinish=(()=>{
 function runClock(update,interrupt){
  const events=new AbortController(),listener={signal:events.signal};
  let last=performance.now(),focused=document.hasFocus(),id,stopped=false;
  const resetTime=()=>{last=performance.now();interrupt()};
  window.addEventListener('blur',()=>{focused=false;resetTime()},listener);
  window.addEventListener('focus',()=>{focused=true;last=performance.now()},listener);
  window.addEventListener('game:pause',resetTime,listener);
  document.addEventListener('visibilitychange',resetTime,listener);
  function tick(now){
   const dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   if(focused&&!document.hidden&&!GameClock.paused)update(dt);
   if(!stopped)id=requestAnimationFrame(tick);
  }
  id=requestAnimationFrame(tick);
  return {listener,stop(){stopped=true;cancelAnimationFrame(id);events.abort()}};
 }
 function filter({body,round,say,done,saved}){
  const [needed,threshold,radius,base,variation,rest]=[
   [2,.80,24,68,0,0],[3,.85,20,83,.38,0],[3,.90,17,92,.45,.20],[4,.95,15,105,.52,.28]
  ][round-5];
  const length=Math.hypot(174,97);
  let successes=saved?.successes||0,s=0,good=0,t=0,restLeft=0,nextRest=.7,tracking=false,pointer=null,x=0,y=0,r=radius,complete=false;
  const board=document.createElement('section');board.className='drain-station';
  board.innerHTML='<div class="drain-readout"><span>引流 <b></b></span><span>整体准确率 <output></output></span></div>'+
  '<svg class="drain-glass" viewBox="0 0 600 340" aria-label="沿玻璃棒跟随绿色圆圈" role="img">'+
  '<defs><linearGradient id="brew-glass"><stop stop-color="#dfd1bd" stop-opacity=".27"/><stop offset=".5" stop-color="#c6c2aa" stop-opacity=".06"/><stop offset="1" stop-color="#ffe1ba" stop-opacity=".24"/></linearGradient></defs>'+
  '<g stroke="#9d7958" fill="none" stroke-width="6"><path d="M499 80v224m-36 2h73M499 153h-48"/></g>'+
  '<g fill="url(#brew-glass)" stroke="#e1c7a7" stroke-width="3" stroke-linejoin="round">'+
  '<path d="M353 234l7 6h103l-4 62h-101z"/><path d="M301 152h159l-67 66-9 54h-8l2-60z"/>'+
  '<path fill="#d1b58c" d="M313 157h135l-62 50z"/>'+
  '<path d="M66 40l113 56-1 7-13-2-34 62-94-48z"/></g>'+
  '<path fill="#c88b58" d="M50 95h104l-24 61-86-43z"/><path d="M56 82l12 5m-19 8 9 4m-14 7 11 4" stroke="#ede1c8" stroke-width="2"/>'+
  '<path class="drain-pool" d="M359 298h98" stroke="#8ba77e" stroke-width="3"/>'+
  '<path d="M168 97l185 103" stroke="#a69583" stroke-width="9" stroke-linecap="round"/><path d="M168 95l185 103" stroke="#e9dac6" stroke-width="3"/>'+
  '<path class="drain-stream" d="M178 101l176 98m26 74v21" fill="none" stroke="#97c99a" stroke-width="4"/>'+
  '<path class="drain-splash" d="M352 201l-6-6m10 8 8-3m-9 6 3 5" fill="none" stroke="#e6b38a" stroke-width="2"/><g class="drain-target"><circle fill="#a8d6a72e" stroke="#bbecae" stroke-width="4"/><circle r="2.5" fill="#edf6dd"/></g></svg>';
  body.prepend(board);
  const svg=board.querySelector('svg'),target=board.querySelector('.drain-target'),ring=target.firstElementChild,score=board.querySelector('output'),meter=board.querySelector('b');
  function circle(){const f=s/length;target.setAttribute('transform','translate('+(179+174*f)+' '+(103+97*f)+')');ring.setAttribute('r',r)}
  function collected(){
   meter.textContent=successes+' / '+needed;
   const depth=3+45*successes/needed;const pool=board.querySelector('.drain-pool');
   pool.setAttribute('d','M359 '+(300-depth/2)+'h98');pool.setAttribute('stroke-width',depth);
  }
  function ready(){s=good=t=restLeft=0;nextRest=.7;r=radius;tracking=false;pointer=null;board.removeAttribute('data-flow');circle()}
  function accuracy(){return (100*good/length).toFixed(1)+'%'}
  function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());x=p.x;y=p.y}
  function onTarget(){return Math.hypot(x-179-174*s/length,y-103-97*s/length)<=r}
  function tick(dt){
   if(!tracking||complete)return;
   t+=dt;
   if(rest&&t>=nextRest){restLeft=rest;nextRest=t+.75+Math.random()*.45}
   const hold=Math.min(restLeft,dt);restLeft-=hold;
   const ds=Math.min(length-s,base*(1+variation*Math.sin(5.4*t))*(dt-hold));s+=ds;
   r=round===8?radius*(1+.26*Math.sin(4.7*t)):radius;
   const hit=pointer!==null&&onTarget();if(hit)good+=ds;
   circle();board.dataset.flow=hit?'good':'warn';score.textContent=s?(100*good/s).toFixed(1)+'%':'—';
   if(s<length)return;
   const passed=good/length>=threshold;
   if(passed){successes++;collected();ClinicAudio.crystal()}
   say('本次 '+accuracy()+' · 标准 '+threshold*100+'% · '+(passed?'引流成功':'未达标，请重试'));
   if(successes===needed){complete=true;done();return}
   ready();
  }
  svg.onpointerdown=e=>{
   if(complete||pointer!==null||e.button!==0||GameClock.paused)return;
   point(e);if(!tracking&&!onTarget())return;
   tracking=true;pointer=e.pointerId;svg.setPointerCapture(pointer);e.preventDefault();
  };
  svg.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null};
  function reset(){if(complete)return;successes=0;ready();collected();score.textContent='—';say('按住绿色圆圈，沿玻璃棒跟随。整次达到 '+threshold*100+'% 即可。')}
  const clock=runClock(tick,()=>{pointer=null});ready();
  if(saved?.tracking){({s,good,t,restLeft,nextRest,r,tracking}=saved);circle()}
  collected();score.textContent=s?(100*good/s).toFixed(1)+'%':'—';say('按住绿色圆圈，沿玻璃棒跟随。整次达到 '+threshold*100+'% 即可。');
  return {stop:clock.stop,reset,skip(){if(!complete){complete=true;done()}},retry(){
   if(complete)return;ready();score.textContent='—';say('本次引流已复位。按住杯嘴旁的绿色圆圈重新开始。');
  },snapshot:()=>({successes,s,good,t,restLeft,nextRest,r,tracking})};
 }
 const keys=['KeyD','KeyF','KeyJ','KeyK','Space'];
 const keyName=code=>code==='Space'?'空格':code.slice(3);
 const corkRounds=[
  ['sss',1.28,.35],['ssss',1.12,.33],['shss',1.05,.31],['shssh',.98,.29],
  ['shdssh',.92,.27],['shdssd',.86,.25],['shdscd',.82,.23],['shdsscd',.78,.21]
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
   previous=pair.length===1?pair[0]:'';return {type,pair};
  });
  let at=2.05;
  for(const note of notes){note.at=at;at+=interval+(note.type==='h'?.65:note.type==='c'?.72:0)}
  const station=document.createElement('section');station.className='cork-station';
  station.innerHTML='<div class="seal-bench"><div class="seal-bottle"><i class="seal-stopper"></i><i class="seal-neck"></i><i class="seal-glass"></i></div><output></output></div><div class="seal-track"><i class="seal-zone"></i></div><div class="seal-keys"></div>';
  body.prepend(station);const track=station.querySelector('.seal-track'),zone=station.querySelector('.seal-zone'),keyRow=station.querySelector('.seal-keys');
  zone.style.width=(tolerance*70)+'%';
  for(const note of notes){
   const mark=document.createElement('b');mark.className='seal-note';mark.dataset.type=note.type;
   mark.textContent=note.type==='d'?note.pair.map(keyName).join(' + '):keyName(note.pair[0]);
   if(note.type==='h'||note.type==='c'){
    const tail=document.createElement('i');tail.className='seal-sustain';tail.style.width=(35*(note.type==='h'?.65:.72))+'%';track.append(tail);note.tail=tail;
    if(note.type==='c'){const second=document.createElement('b');second.className='seal-note';second.textContent='→ '+keyName(note.pair[1]);note.second=second;track.append(second)}
   }
   track.append(mark);note.mark=mark;
  }
  function paint(){
   station.querySelector('output').textContent=finished?'封装成功':'瓶塞 '+index+' / '+notes.length;
   station.style.setProperty('--pressed',(index/notes.length)*18+'px');
   notes.forEach((note,i)=>{
    const x=24+(note.at-time)*35;
    note.mark.hidden=i<index;note.mark.style.left=x+'%';
    if(note.tail){note.tail.hidden=i<index;note.tail.style.left=x+'%'}
    if(note.second){note.second.hidden=i<index;note.second.style.left=(x+.72*35)+'%'}
   });
   for(const el of keyRow.children)el.setAttribute('aria-pressed',String(held.has(el.dataset.key)));
  }
  function reset(message='跟随指令，在绿色区域内按下对应键。'){
   if(finished)return;index=0;time=0;pressedAt=null;held.clear();say(message);paint()
  }
  function fail(){reset('瓶塞滑开了。跟随新一遍指令，再试一次。')}
  function seatCork(){
   finished=true;index=notes.length;held.clear();paint();
   say('瓶塞已压紧。');
  }
  function hit(){
   ClinicAudio.wheel();index++;pressedAt=null;
   if(index===notes.length)seatCork();
   else {paint();say('瓶塞压入了一点。')}
  }
  function tick(dt){
   if(finished){
    holdRemaining-=dt;
    if(holdRemaining<=0){clock.stop();done()}
    return;
   }
   time+=dt;const n=notes[index];
   if(n.type==='h'&&pressedAt!==null&&time-pressedAt>=.65){hit();return}
   let deadline=n.at+tolerance;
   if(pressedAt!==null){
    if(n.type==='h')deadline=pressedAt+.65;
    if(n.type==='c')deadline+=.72;
    if(n.type==='d')deadline=Math.min(deadline,pressedAt+.18);
   }
   if(time>deadline){fail();return}paint();
  }
  function down(key){
   if(GameClock.paused||finished||held.has(key))return;
   held.add(key);const n=notes[index],delta=time-n.at;
   if(n.type==='c'&&pressedAt!==null){
    if(key===n.pair[1]&&held.has(n.pair[0])&&Math.abs(delta-.72)<=tolerance)hit();else fail();return;
   }
   if(Math.abs(delta)>tolerance||!n.pair.includes(key)){fail();return}
   if(n.type==='s'){hit();return}
   if(n.type==='h'&&pressedAt===null)pressedAt=time;
   else if(n.type==='d'){if(pressedAt===null)pressedAt=time;else if(time-pressedAt<=.18&&n.pair.every(k=>held.has(k)))hit();else fail()}
   else if(n.type==='c'&&key===n.pair[0]&&pressedAt===null)pressedAt=time;
   else {fail();return}
   paint();
  }
  function up(key){
   if(finished||!held.delete(key))return;
   if(pressedAt!==null&&notes[index].pair.includes(key)){
    if(notes[index].type==='h'&&time-pressedAt>=.65)hit();else fail();
   }
   paint();
  }
  const clock=runClock(tick,()=>{if(held.size)reset('按键已释放，重新对准判定区。')});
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
    index=saved.index;time=Math.max(0,Math.min(saved.time,notes[index].at-.7));paint();
   }
  }
  return {stop:clock.stop,reset,skip(){if(!finished)seatCork()},
   snapshot:()=>finished?{holdRemaining}:{pairs:notes.map(n=>n.pair),index,time}};
 }
 const fields=[['赭红','苔绿','灰蓝','藤紫','琥珀'],['☾','◇','○','✦','❄','△'],['solid','double','dashed'],['↑','↓','←','→'],['01','02','03','04','05','06','07','08']];
 const inks=['#9d5746','#637448','#486c82','#7d5a78','#90652e'];
 function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function labels({body,round,patient,formula,scheme,say,done,bottle}){
  const seed=formula.reduce((acc,t)=>acc*3+t.id*5+t.ml,round)+(scheme==='permanent'?31:scheme==='suppressant'?17:0);
  const target=fields.map((f,i)=>i===4?round-1:Math.floor(seed/(i+1))%f.length);
  const station=document.createElement('section');station.className='label-station';station.innerHTML='<div class="label-reference"><small>目标标签</small></div><div class="label-tray"></div>';body.prepend(station);
  function ticket(v,tag){
   const el=document.createElement(tag);if(tag==='button')el.type='button';el.className='specimen-tag';el.style.setProperty('--tint',inks[v[0]]);el.style.setProperty('--border',fields[2][v[2]]);
   el.setAttribute('aria-label',[patient,fields[0][v[0]],fields[1][v[1]],['单线','双线','虚线'][v[2]],fields[3][v[3]],fields[4][v[4]]].join(' '));
   el.innerHTML='<strong>'+fields[1][v[1]]+'</strong><span>'+patient+'<small>№ '+fields[4][v[4]]+'</small></span><b>'+fields[3][v[3]]+'</b>';return el;
  }
  const ref=ticket(target,'div');station.firstChild.append(ref);
  let finished=false;
  function affix(){
   if(finished)return;
   finished=true;ref.classList.add('affixed');
   const packed=document.createElement('div');packed.className='label-packed';
   const img=new Image();img.src=bottle;img.alt='已封装的药剂';packed.append(img,ref.cloneNode(true));
   station.replaceChildren(packed);ClinicAudio.crystal();done();
  }
  function reset(){
   if(finished)return;
   const options=[target],order=[1,4,0,2,3].slice(0,round===1?1:round===2?3:round===3?4:5);
   for(let i=0;i<round;i++){const v=[...target],k=order[i%order.length];v[k]=(v[k]+1+Math.floor(i/order.length))%fields[k].length;options.push(v)}
   for(const indices of [[0,1],[2,3,4]]){const v=[...target];for(const k of indices)v[k]=(v[k]+1)%fields[k].length;options.push(v)}
   const tray=station.lastChild;tray.replaceChildren();
   for(const v of shuffle(options)){
    const el=ticket(v,'button');tray.append(el);el.onclick=()=>{
     if(GameClock.paused||finished)return;
     if(v!==target){say('标签不匹配。再核对颜色、符号、边框、方向和编号。');return}
     affix();
    };
   }
   say('从候选标签中选出与目标完全相同的一张。');
  }
  reset();return {stop(){finished=true},reset,skip:affix};
 }
 return {filter,cork,labels};
})();
