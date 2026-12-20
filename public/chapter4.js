window.Chapter4=(()=>{
 const art='chapter2-art/basement-archive-center.png?v=basement-original-1212';
 const labels={visitsComplete:'几天后',doseReport:'治疗病历',trialSign:'试营业',evidenceFlash:'封存线索',arrivalThought:'复诊来信',experimentFile:'实验报告',identityForm:'零号信息采集表',mailRecall:'方案回忆',personnel:'工作人员管理系统',title:'第四章',enter:'地下病历',case:'零号病历',earlyPage:'早期病历',caseLater:'后续病历',samplePickup:'桌上的留样',sampleDetail:'零号历史留样',experimentPage:'封存实验报告',returnAppointment:'复诊预约',sample:'历史留样',tests:'双仪器检测',testOld:'旧仪器报告',testNew:'新仪器报告',discrepancy:'历史方案',experiment:'实验报告',identity:'身份转换记录',badge:'核对工作证',recoil:'撞到主机',recognition:'身份终端',permission:'模拟身份验证',scan:'正在识别',welcome:'欢迎回家',desktop:'零号档案',faces:'身份档案',memory:'封存记忆',realization:'零号的身份',tomorrow:'第二天',lastAppointment:'最后一次复诊',endVitra:'美杜莎回访',vitraCard:'美杜莎结局',endNox:'幽灵回访',noxCard:'幽灵结局',career:'最终工作评估',careerMail:'工作评估邮件',resign:'辞职申请',newClinic:'新的诊所',inherit:'几周后',investigation:'调查通知',revoked:'执业资格',final:'旅程终点'};
 const badgeReaction='（这怎么跟我的工作编号一样？！）';
 const titleFor=s=>labels[s.replace(/^c4-/,'')];
 const treatment239=[2,3,9].map(number=>{
  const row=MedicineRegisterData.rows.find(medicine=>medicine.number===number);
  return `<span class="c4-ingredient">${RegisterScene.symbolMarkup(row)}${row.name}</span>`;
 }).join('、');
 function analysisReport(label,score,heading,note){
  return '<div class="c4-score"><span>'+label+'</span><strong>'+score+' <small>/ 100</small></strong><meter min="0" max="100" value="'+score+'" aria-label="'+label+'"></meter></div>'+
   '<div class="c4-report-row"><h2>核心成分</h2><p>' + treatment239 + '。</p></div>'+
   '<div class="c4-report-row"><h2>'+heading+'</h2><p>'+note+'</p></div>';
 }
 const docs={
  zero:['Patient #000','<p>编号：000　｜　儿童　｜　种族：吸血鬼</p><h2>治疗目标</h2><p>改善身体状况、适应外部环境，保留原有能力。</p><h2>治疗记录</h2><p>早期：多次稳定治疗。</p><p>后期：多次抑制治疗。</p><p>最终治疗：'+treatment239+'。</p><h2>最终记录</h2><p>原能力反应未检出。零号随后接受额外实验，原有记忆被消除并完成身份重建。</p><p>消除特殊能力后，另行开展记忆清除与外貌改变实验。</p>'],
  later:['Patient #000','<h2>治疗目标变更</h2><p><del>帮助患者控制能力，改善身体状况。</del></p><p>降低能力反应，继而永久消除怪物能力。</p><h2>后续实验</h2><p>'+treatment239+'：抑制怪物能力 → 消除怪物能力。原能力反应未检出。</p><p>额外外貌转换治疗。</p><p>额外记忆消除治疗。</p><p>最新记录：000 号经后续额外治疗，最终以人类身份重新登记。</p>'],
  experiment:['Project Zero · 实验报告','<p>零号实验完成后，治疗程序暂封存。</p><h2>研究目标</h2><p><del>帮助怪物安全控制自身能力。</del></p><p>永久消除怪物能力，实施后续人类化改造。</p><h2>实验结论</h2><p>该核心方案可令原能力反应消失。身体疼痛及机能变化仍需跟踪。外貌转换与原始记忆清除须另行实施。</p>'],
  identity:['身份转换记录','<p>病人 000 已符合现行人类社会适应标准。</p><p>原能力反应未检出。</p><p>接受最终治疗后，另行完成记忆消除及身份转换实验。</p><p>原有记忆已消除。</p><p>原身份封存，重新建立工作人员个人档案。</p><h2>工作人员编号</h2><strong class="zero-number">STIN20213303</strong>'],
  old:['旧药剂分析仪',analysisReport('和谐指数',55,'身体反应','身体疼痛、特殊能力大幅减弱。未见自主控制改善。')],
  modern:['新药剂分析仪',analysisReport('官方和谐指数',100,'评价','特殊能力反应已达到现行调适标准。')],
  staff:['工作人员档案','<p>工作人员编号：STIN20213303</p><p>原身份：Patient #000</p><p>原种族：吸血鬼</p><p>身份重建：已完成</p><p>记忆处理：已完成</p>']
 };
 function sheet(key){const [title,html]=docs[key],p=document.createElement('article');p.className='c4-document';p.dataset.file=key;const sample=key==='old'||key==='modern' ? '<p class="c4-report-sample">'+VisitRecords.sampleLabel(null,'000号')+'</p>' : '';
  p.innerHTML='<h1>'+title+'</h1>'+sample+html;return p}
 // A short attachment opens at the top edge of its cover report, including after a restore or resize.
 function dossier(root,page,turn=null){
  const reader=OldAnalyzerUI.readPaper(root,page,[],turn);
  reader.classList.add('c4-dossier');
  const leaf=reader.firstElementChild;
  if(turn)leaf.append(turn);
  if(page.dataset.file==='experiment')return;
  const reference=leaf.cloneNode(false);
  reference.classList.add('c4-dossier-reference');
  reference.inert=true;reference.setAttribute('aria-hidden','true');
  reference.append(sheet('experiment'));reader.append(reference);
 }
 function memoryShot(root){
  const shot=document.createElement('div');shot.className='c4-memory-shot';
  const frame=document.createElement('div');frame.className='c4-memory-frame';frame.setAttribute('aria-hidden','true');
  // One tiny, repeating emulsion layer for the whole reel, independent of the stills.
  const tile=document.createElement('canvas');tile.width=192;tile.height=144;
  const grain=tile.getContext('2d');
  for(let i=0;i<2800;i++){
   grain.fillStyle=i%2?'#fff1':'#0002';
   grain.fillRect(Math.random()*192,Math.random()*144,i%63?1:3,1);
  }
  const dust=document.createElement('i');dust.style.backgroundImage='url('+tile.toDataURL()+')';
  frame.append(dust);
  root.append(shot,frame);return shot;
 }
 function memoryCut(shot,duration=175){
  HorrorScore.cue('reel');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return Promise.resolve();
  return GameClock.animate(shot,[{opacity:0},{opacity:1}],{duration,easing:'ease-out'}).finished.catch(()=>{});
 }
 function compareSheets(left,right){
  const spread=document.createElement('div');spread.className='c4-comparison';
  for(const key of [left,right]){
   const leaf=document.createElement('div');leaf.className='c4-compare-leaf';
   const page=sheet(key);page.tabIndex=0;leaf.append(page);spread.append(leaf);
  }
  return spread;
 }
 function collect(state,...keys){
  const fresh=keys.filter(key=>!state.evidence.includes(key));
  if(!fresh.length)return false;
  state.evidence.push(...fresh);restoreItems(state);
  return true;
 }
 const bottleArt='chapter2-art/zero-sample.png?v=desk-vial-1212';
 function labelSymbols(){return [2,3,9].map(n=>RegisterScene.symbolMarkup(MedicineRegisterData.rows[n-1])).join('')}
 function sampleCard(){
  const card=document.createElement('figure');card.className='c4-sample';
  const bottle=new Image();bottle.fetchPriority='high';bottle.decoding='sync';bottle.src=bottleArt;bottle.alt='零号历史留样，直立的琥珀色玻璃瓶，瓶口塞着软木塞，瓶身横贴着微微落灰的旧纸签';const label=document.createElement('span');label.className='case-marks';
  label.innerHTML=labelSymbols();
  card.append(bottle,label);
  return card;
 }
 function analysisPanel(key){
  const panel=document.createElement('section');panel.className='c4-analysis';panel.dataset.instrument=key;
  panel.setAttribute('role','status');
  panel.innerHTML=`<h1>${VisitRecords.sampleLabel(null,'000号')}</h1>
   <div class="analysis-display" aria-hidden="true">
    <div class="analysis-cell"><img src="${bottleArt}" alt=""><span class="analysis-marks">${labelSymbols()}</span><i></i></div>
    <svg viewBox="0 0 180 72" preserveAspectRatio="none"><path pathLength="1" d="M0 60H15l4-3 3 3h6l5-13 4 13h6l7-41 7 41h10l5-6 3 6h9l7-26 5 26h11l4-8 4 8h10l8-49 6 49h7l4-13 4 13h20"/></svg>
   </div><p>正在读取中</p>`;
  return panel;
 }
 function restoreItems(state){
  for(const key of state.evidence||[]){
   if(!docs[key])continue;
   const name=key==='modern'||key==='old'?docs[key][0]+'检测报告':key==='zero'?'Patient #000 · 第一页':key==='later'?'Patient #000 · 第二页':docs[key][0];
   GameState.addItem({id:'zero-'+key,name,icon:'assets/report-icon.svg',inspect:()=>{
    const page=sheet(key);page.tabIndex=0;InventoryUI.read(name,page,{type:'zero-document'});
   }});
  }
 }
 function results(){return FinalTreatment.endings(Chapter3.allSamples())}
 function terminalView(root,distance,powered=false){
  const lens=document.createElement('div');
  lens.className='terminal-approach';lens.dataset.distance=distance;
  lens.classList.toggle('terminal-powered',powered);
  lens.setAttribute('aria-hidden' ,'true');root.prepend(lens);
  return lens;
 }
 // Synthesized in the existing audio graph. No permission or media input.
 function terminalHit(kind){
  if(kind!=='memory')HorrorScore.cue('impact');
  const ctx=ClinicAudio.context,level=ChapterAudio.level('sfx');
  if(!ctx||ctx.state!=='running'||!level)return;
  const sharp=kind==='red',echo=kind==='memory',rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,rate*(sharp?.42:.86),rate),data=buffer.getChannelData(0);
  let phase=0,noise=0;
  for(let i=0;i<data.length;i++){
   const t=i/rate,r=Math.random()*2-1;
   noise+=.18*(r-noise);
   phase+=2*Math.PI*(sharp?730+1520*Math.exp(-20*t)+90*Math.sin(97*t):46+175*Math.exp(-30*t))/rate;
   const metal=Math.sin(phase)+.42*Math.sin(phase*1.519)+.24*Math.sin(phase*3.11);
   data[i]=Math.min(1,t*700)*(.62*Math.tanh(metal*(sharp?1:2.7))*Math.exp(-(sharp?15:7)*t)
     +.36*r*Math.exp(-58*t)+noise*Math.exp(-6*t));
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.playbackRate.value=echo?.72:1;
  gain.gain.value=level*(echo?.34:sharp?.43:.66);
  src.connect(gain).connect(ctx.destination);src.start();
 }
 // Count visible frames, not wall time. A blocked frame must not consume the
 // rest of the buildup, and a hidden tab must never advance to the reveal.
 function terminalTimeline(root,element,initial,paint,done){
  let last=null,time=initial,frame,stopped=false;
  function resume(){last=null}
  function cleanup(){
   if(stopped)return;
   stopped=true;cancelAnimationFrame(frame);observer.disconnect();
   document.removeEventListener('visibilitychange',resume);
   window.removeEventListener('game:pause',resume);
   element.removeEventListener('close',cleanup);
   if(element.classList.contains('c4-signal'))ChapterMusic.terminalCut(false);
  }
  function detached(){
   if(root.hidden||!element.isConnected||!element.open){cleanup();return true}
   return false;
  }
  function tick(now){
   if(stopped||detached())return;
   if(document.hidden||GameClock.paused)last=null;
   else{
    if(last!==null)time+=Math.min(50,Math.max(0,now-last));
    last=now;
    if(paint(time)){cleanup();done();return}
   }
   frame=requestAnimationFrame(tick);
  }
  const observer=new MutationObserver(detached);
  observer.observe(root,{childList:true,attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',resume);
  window.addEventListener('game:pause',resume);
  element.addEventListener('close',cleanup,{once:true});
  frame=requestAnimationFrame(tick);
 }
 const refusalStall=1750;
 function welcomeScreen(root,finish,refused){
  const dialog=document.createElement('dialog'),canvas=document.createElement('canvas');
  dialog.className='c4-signal';dialog.setAttribute('aria-label','身份验证');
  dialog.oncancel=e=>e.preventDefault();
  dialog.append(canvas);root.append(dialog);dialog.showModal();
  ChapterMusic.terminalCut(true);
  const c=canvas.getContext('2d',{alpha:false}),random=Math.random;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // All offsets include the time spent in the unresponsive dialog.
  const wallStart=refusalStall+950,wallEnd=wallStart+3000;
  const gateAt=wallEnd+450,welcomeDuration=3000;
  let hit=refused?Infinity:1800,confirmed=false;
  function showConsent(){
   const gate=document.createElement('button');
   gate.type='button';gate.className='c4-force-consent';
   gate.innerHTML='<span>同意</span>'+
    '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">'+
    '<path d="M10 7V3M5 9L2 6M15 9L18 6"/>'+
    '<path fill="#240003" d="M8 21V10h4v4h4v1h4v2h4v9l-3 4H11l-8-9 2-2 3 2zM12 14v4m4-3v4m4-2v3"/></svg>';
   gate.onkeydown=e=>{if(e.repeat)e.preventDefault()};
   gate.onclick=()=>{
    if(GameClock.paused||confirmed||!dialog.open)return;
    confirmed=true;gate.remove();draw(0);
   };
   dialog.append(gate);gate.focus({preventScroll:true});
   terminalHit('consent');
  }
  const initial=refused?refusalStall:0;
  let struck=false,rising=false;
  let w,h,wall,signal,hero,count;
  const consent='同意';
  const moving=[];
  const typeface='"Songti SC","STSong","SimSun",serif';
  const layer=()=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')};
  function compose(){
   const scale=Math.min(1.5,1440/Math.max(innerWidth,innerHeight));
   w=canvas.width=Math.round(innerWidth*scale);h=canvas.height=Math.round(innerHeight*scale);
   signal=layer();hero=layer();
   if(refused){wall=layer();count=0;moving.length=0}
   const rows=w<h?['欢迎','回家']:['欢迎回家'];
   hero.font='900 200px '+typeface;
   const m=hero.measureText(rows[0]),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
   const gap=height*1.03;
   hero.translate(w/2,h/2);
   hero.scale(w*.946/m.width,Math.min(h*.84,w*(rows.length===1?.47:1.75))/(height+gap*(rows.length-1)));
   hero.fillStyle=hero.strokeStyle='#ff151d';hero.lineWidth=2;hero.lineJoin='round';
   hero.shadowColor='#ff0015';hero.shadowBlur=13;
   rows.forEach((text,i)=>{
    const y=m.actualBoundingBoxAscent-height/2+(i-(rows.length-1)/2)*gap;
    hero.strokeText(text,-m.width/2,y);hero.fillText(text,-m.width/2,y);
   });
  }
  function stamp(ctx,word,jump){
   const {x,y,size,angle,color,vertical}=word;
   ctx.save();ctx.translate(x+jump*size,y);ctx.rotate(angle);
   ctx.font='bold '+size+'px '+typeface;
   ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
   for(let i=0;i<consent.length;i++){
    const d=(i-.5)*size*.98;
    const slip=size*(word.slips[i]+(word.split===i?jump*.78:0));
    ctx.fillText(consent[i],vertical?slip:d,vertical?d:slip);
   }
   ctx.restore();
  }
  function infect(t){
   const word={
    x:count<=3?w*(.22+.56*random()):random()*w,
    y:count<=3?h*(.20+.6*random()):random()*h,
    size:Math.round(Math.min(w,h)*(count<=6?.083+.036*random():.034+.105*random()**2)),
    vertical:random()<.26,angle:(random()-.5)*(random()<.74?.68:2.25),
    color:['#980109','#f61213','#c50913','#ff2821','#71000a'][Math.floor(random()*5)],
    slips:Array.from({length:consent.length},()=>random()*.15-.075),next:t+random()*140,jump:0
   };
   // Bake the older impressions into the wall. Only the newest clusters twitch.
   if(reduced||random()<.52)stamp(wall,word,0);
   else{
    if(moving.length>=46)stamp(wall,moving.shift(),0);
    moving.push(word);
   }
  }
  function letterWall(t){
   const progress=Math.min(1,(t-wallStart)/(wallEnd-wallStart));
   const density=Math.min(2,Math.max(1,Math.max(w/h,h/w)/1.78));
   const target=Math.ceil((1+22*progress+470*progress**2.4)*density);
   while(count<target){infect(t);count++}
   signal.drawImage(wall.canvas,0,0);
   for(const word of moving){
    if(progress>.23&&t>=word.next){
     word.jump=word.jump?0:(random()-.5)*(1.1+progress);
     word.split=Math.floor(random()*consent.length);
     word.next=t+(word.jump?23+random()*55:50+random()*210);
    }
    stamp(signal,word,word.jump);
   }
  }
  function draw(t){
   c.fillStyle='#000';c.fillRect(0,0,w,h);
   const impact=t>=hit&&t<hit+welcomeDuration,age=t-hit;
   const wallVisible=refused&&!confirmed&&t>=wallStart&&t<gateAt;
   if(wallVisible&&!rising){rising=true;HorrorScore.cue('rise')}
   if(!wallVisible&&!impact)return;
   signal.fillStyle='#000';signal.fillRect(0,0,w,h);
   if(wallVisible)letterWall(t);
   else{
    const zoom=reduced?1:age<20?.56:age<47?.88:age<92?1.055:1;
    const kick=reduced?0:Math.max(0,1-age/240);
    signal.save();signal.translate(w*(.5+kick*(random()-.5)*.052),h*(.5+kick*(random()-.5)*.055));
    signal.scale(zoom,zoom);
    if(!reduced&&age<135){
     signal.shadowColor='#823259';signal.shadowOffsetX=w*.009*kick;
    }
    signal.globalAlpha=1;signal.drawImage(hero.canvas,-w/2,-h/2);signal.restore();
   }
   c.drawImage(signal.canvas,0,0);
   if(!reduced&&(impact?age<210:t>wallStart+700)){
    for(let i=0;i<(impact?6:15);i++){
     const y=random()*h,bh=1+random()*h*.023,dx=(random()-.5)*w*(impact?.055:.13);
     c.drawImage(signal.canvas,0,y,w,bh,dx,y,w,bh);
    }
   }
   c.fillStyle='#0002';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);
  }
  let vw=innerWidth,vh=innerHeight;
  compose();draw(initial);
  terminalTimeline(root,dialog,initial,t=>{
   if(vw!==innerWidth||vh!==innerHeight){vw=innerWidth;vh=innerHeight;compose()}
   // Continue jitter and tearing at full density right up to the forced choice.
   if(refused&&t>=gateAt&&!confirmed){
    if(!dialog.querySelector('.c4-force-consent'))showConsent();
    return false;
   }
   if(confirmed&&hit===Infinity)hit=t+1050;
   const onset=!struck&&t>=hit;
   if(onset){
    struck=true;dialog.setAttribute('aria-label','欢迎回家');terminalHit('red');
   }
   draw(onset?hit:t);
   return t>=hit+welcomeDuration+1750;
  },finish);
 }
 const frames=[
  ['memory-000-street.png','我曾经也住在歪歪镇。那时候，我每天和街上的怪物们一起玩。'],
  ['memory-000-sunlight.png','那天的阳光太强了。我抬手去挡，手已经烧伤了，只能去诊所求助。'],
  ['memory-000-medicine.png','医生一次又一次递给我药剂。可每次照镜子，脸上的烧伤都还在。'],
  ['memory-000-dose-239.png','那只药瓶上有三个符号……我喝了下去。'],
  ['memory-000-project.png','医生又检查了一遍。他们发现我的能力消失了，互相看了一眼，笑了。他们收起我的病历，拿出了另一份计划。'],
  ['memory-000-mirror.png','他们把我带进地下实验室，反复检查我的能力有没有恢复。后来我在镜子里，已经看不到原来那对尖牙了。'],
  ['memory-000-terminal.png','能力永久抑制成功。人类化改造完成。开始清除原始记忆。']
 ];
 const newClinic='chapter2-art/independent-clinic.png',trialTown='seaside/trial-town.png';
 const childPhoto=()=>GameState.flags.pharmacistGender==='female'?'chapter2-art/zero-child-female.png':'chapter2-art/zero-child-male.png';
 const adultPhoto=()=>GameState.flags.pharmacistGender==='female'?'ui-assets/pharmacist-female.png':'ui-assets/pharmacist-male.png';
 function warmNext(s){
  switch(s){
   case 'title':case 'enter':case 'case':PixelArt.warm('seaside/folio.png',bottleArt);break;
   case 'earlyPage':case 'sample':case 'samplePickup':PixelArt.prepare(bottleArt,'high');break;
   case 'identityForm':case 'badge':PixelArt.warm('art-revision/staff-credential.png',adultPhoto());break;
   case 'welcome':case 'desktop':PixelArt.warm(childPhoto(),adultPhoto(),'art-revision/guide-page.png');break;
   case 'faces':PixelArt.warm('art-revision/guide-page.png',frames[0][0]);break;
   case 'evidenceFlash':PixelArt.warm(frames[0][0]);break;
   case 'realization':case 'tomorrow':case 'arrivalThought':case 'returnAppointment':Chapter3.warmVisit(7);break;
   case 'lastAppointment':Chapter3.warmVisit(8);break;
   case 'careerMail':case 'investigation':Clinic.warmFor('mail');break;
   case 'doseReport':Clinic.warmFor('report');break;
   case 'endVitra':case 'vitraCard':PixelArt.warm('assets/chapter2/nox.png');break;
   case 'resign':case 'personnel':PixelArt.warm(newClinic);break;
  }
 }
 function render(state,a){
  const {root,go,bg,button,point,paper,hint,lines,later,save,nextVisit,departPatient}=a,s=state.step.slice(3);state.chapter4=true;state.evidence||=[];state.zeroTests||=[];
  const to=step=>go('c4-'+step),speak=(rows,next)=>lines(rows,'c4-'+next);
  const showPage=(content,...controls)=>OldAnalyzerUI.readPaper(root,content,controls);
  function departmentMail(title,html,continueStory){
   if(state.acknowledgedMail===s||state.line>0){continueStory();return}
   VisitAppointment.notify(s,{title,sender:'医疗管理部门',subject:'关于'+(s==='investigation'?'永久调适治疗结果的调查':'本次诊疗周期的工作评估'),html},()=>{
    state.acknowledgedMail=s;save();continueStory();
   });
  }
  // One cue per pickup, even for a two-page file. Restoring a scene only rebuilds inventory.
  function pickup(added,next){
   if(added&&!GameState.restoring)HorrorScore.cue('clue');
   to(next);
  }
  function keep(next,...keys){pickup(collect(state,...keys),next)}
  const clinic=['arrivalThought','personnel','visitsComplete','doseReport','tomorrow','returnAppointment','lastAppointment','endVitra','vitraCard','endNox','noxCard','career','careerMail','resign','inherit','investigation','revoked','final'].includes(s);bg(clinic?null:art);ClinicMap.hide();
  if(['case','experiment','samplePickup','returnAppointment','lastAppointment','careerMail','investigation'].includes(s))ClinicMap.show({current:clinic?'clinic':'basement',discovered:{clinic:true,gallery:true,lab:true,basement:true},stairs:true});
  if(['returnAppointment','lastAppointment','careerMail','investigation'].includes(s))RoomExplore.clinic(root);
  warmNext(s);
  switch(s){
   case 'title':root.classList.add('c4-black-end');SceneCurtain.title('第四章',()=>{}).then(()=>to('enter'));break;
   case 'enter':speak([['player','（桌上好像有什么东西，点开看看吧……）']],'case');break;
   case 'case':case 'experiment':{
    const report=s==='experiment';
    point(report?'翻开 000 号病历本中的实验报告':'查看 000 号早期病历',
     'record',()=>to(report?'experimentPage':'earlyPage'));
    RoomExplore.basement(root);
    a.idle(5000,()=>hint(report?'翻开桌上的「000」病历本，查看实验报告。':'点击桌上标注“000”的旧病历。'));
    break;
   }
   case 'earlyPage':OldAnalyzerUI.readPaper(root,sheet('zero'),[],button('下一页',()=>keep('sample','zero','later')));break;
   case 'caseLater':to('sample');break; // Checkpoints saved while the second page was open.
   case 'sample':{
    collect(state,'zero','later');
    const turn=document.createElement('button');
    turn.type='button';turn.textContent='上一页';turn.dataset.direction='previous';
    const reader=OldAnalyzerUI.readPaper(root,sheet('later'),[],turn);
    const scroll=reader.querySelector('.c4-reading-scroll');
    turn.onclick=()=>{
     if(GameClock.paused)return;
     const toFirst=turn.dataset.direction==='previous';
     const page=sheet(toFirst?'zero':'later');page.tabIndex=0;scroll.replaceChildren(page);
     scroll.scrollTop=0;
     turn.dataset.direction=toFirst?'next':'previous';
     turn.title=toFirst?'下一页':'上一页';
     turn.setAttribute('aria-label',turn.title);
    };
    speak([['player','（这些符号……看上去很眼熟。）'],['player','（档案柜的密码……）'],['player','（抑制、舒缓、冷却……这就是零号当时喝下的药？）'],['player','（这还有一支药剂，是不是就是他最后用的？我去检测一下。不过新的药剂分析仪和旧的药剂分析仪好像不一样，我得都检测一下。）']],'samplePickup');break;
   }
   case 'samplePickup':
    point('查看桌上的历史留样','sample',()=>to('sampleDetail'));
    RoomExplore.basement(root);
    a.idle(5000,()=>hint('查看病历旁横放的旧药瓶。'));break;
   case 'sampleDetail':showPage(sampleCard(),button('收起',()=>{
    const fresh=!state.sampleCollected;
    state.sampleCollected=true;pickup(fresh,'tests');
   }));break;
   case 'tests':{
    const tests=[['old','旧药剂分析仪','testOld'],['modern','新药剂分析仪','testNew']];
    const controls=tests.map(([key,title,next])=>button(title+(state.zeroTests.includes(key)?' · 已检测':''),()=>to(next)));
    if(state.zeroTests.length===2)controls.push(button('对照两份报告',()=>to('discrepancy')));
    showPage(sampleCard(),...controls);break;
   }
   case 'testOld':case 'testNew':{
    const key=s==='testOld'?'old':'modern';
    const pending=showPage(analysisPanel(key));
    later(2500,()=>{HorrorScore.cue('clue');pending.remove();showPage(sheet(key),button('收起',()=>{
     if(!state.zeroTests.includes(key))state.zeroTests.push(key);
     keep('tests',key);
    }))});break;
   }
   case 'discrepancy':{
    showPage(compareSheets('modern','old'));
    speak([['player','（和刚刚收到的方案完全一样……）']],'mailRecall');break;
   }
   case 'mailRecall':{
    const mail=Chapter3.permanentMail();
    root.append(ComputerScene.mailMemory(mail));
    speak([['player','（原来所谓的新治疗，就是这里过去做过的实验。）'],['player','（原来所谓的和谐指数百分百，就是把怪物的所有原始能力都消灭掉！！）']],'experiment');break;
   }
   case 'experimentPage':{
    dossier(root,sheet('experiment'));
    speak([['player','（他们现在让我使用特别有效的新方案，原来就是为了把这种方法用在更多怪物身上，消除他们的能力。）'],['player','（这里好像还有一些资料……）']],'experimentFile');break;
   }
   case 'experimentFile':{
    const turn=button('下一页：零号信息采集表',()=>keep('identityForm','experiment'));
    dossier(root,sheet('experiment'),turn);break;
   }
   case 'identityForm':{
    const form=paper('<h1>000 号信息采集表</h1><dl class="c4-fields"><dt>姓名</dt><dd><span class="c4-redacted" aria-label="已涂黑">██████</span></dd><dt>编号</dt><dd>000</dd><dt>附件</dt><dd>身份转换记录、封存照片</dd></dl>');
    const turn=button('查看身份转换记录',()=>keep('identity','identity'));dossier(root,form,turn);
    a.idle(10000,()=>hint('这里还有一份身份转换资料，也许可以解释 000 号的去向。'));break;
   }
   case 'identity':
    collect(state,'experiment','identity');to('badge');break;
   case 'badge':{
    if(state.badgeChecked){to('recognition');break}
    dossier(root,sheet('identity'));
    const thought={id:'ch3-'+state.round+'-c4-badge-0',speaker:'player',text:'（这不是我们诊所的工作人员编号吗？）'};
    NarrativeDialogue.hold(thought,{repeat:true});
    HorrorScore.react(thought.id);
    DialogueJournal.record(thought);
    break;
   }
   case 'recognition':{
    const rows=[['player',badgeReaction],['终端','持续识别到人员，请进行人脸识别。'],['终端','请靠近一点。'],['终端','请靠近一点。']];
    if(state.line===0){
     terminalView(root,'desk');
     const reader=document.querySelector('#inventory-reader');
     if(!reader.open||reader.dataset.type!=='staff-badge')Chapter1.badge();
     NarrativeDialogue.say({id:'ch3-'+state.round+'-c4-recognition-0',speaker:'player',text:rows[0][1]},{host:reader}).then(()=>{
      if(state.step==='c4-recognition'&&state.line===0)to('recoil');
     });
    }else{
     terminalView(root,state.line===1?'medium':state.line===2?'wake':'closer',true);
     speak(rows,'permission');
    }
    break;
   }
   case 'recoil':{
    const lens=terminalView(root,'desk'),reader=document.querySelector('#inventory-reader');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const thought={id:'ch3-'+state.round+'-c4-recognition-0',speaker:'player',text:badgeReaction};
    if(!reader.open)Chapter1.badge();
    // Timings start when the matched-number thought is fully visible.
    later(2450,()=>{
     if(reader.open&&reader.dataset.type==='staff-badge'&&!reduced){
      GameClock.animate(reader.querySelector('.staff-badge'),[{translate:'0 0',opacity:1},{translate:'0 12dvh',opacity:0}],{duration:240,fill:'forwards'});
     }
    });
    later(2690,()=>{
     NarrativeDialogue.hold(thought);
     if(reader.open&&reader.dataset.type==='staff-badge')InventoryUI.closeReader();
     InventoryUI.close();
    });
    later(3550,()=>{
     lens.dataset.distance='medium';
     if(!reduced)GameClock.animate(lens,[
      {translate:'0 0'},{translate:'-7px 5px'},{translate:'5px -4px'},{translate:'-3px 2px'},{translate:'0 0'}
     ],{duration:340,easing:'ease-out'});
    });
    later(3890,()=>lens.classList.add('terminal-powered'));
    later(4800,()=>go('c4-recognition',1));
    break;
   }
   case 'permission':{
    terminalView(root,'near',true);
    TerminalVoice.stop();
    const box=document.createElement('dialog');box.className='c4-camera';box.setAttribute('aria-labelledby','camera-title');
    box.innerHTML='<header><span class="camera-window-icon" aria-hidden="true"></span>见怪不怪</header><div class="camera-request"><span class="camera-device" aria-hidden="true"></span><h1 id="camera-title">见怪不怪正在访问你的摄像头</h1></div><nav></nav>';
    box.oncancel=e=>e.preventDefault();
    const yes=button('同意',()=>choose(true),'camera-allow');
    const no=button('拒绝',()=>choose(false),'camera-refuse');
    // Only a final choice commits the branch. Keep unfinished attempts on a checkpoint.
    let attempts=[1,2,3].includes(state.cameraAttempts)?state.cameraAttempts:0;
    box.dataset.attempts=attempts;
    function commit(allow){
     yes.disabled=no.disabled=true;
     state.cameraAllowed=allow;state.cameraDenied=!allow;
     delete state.cameraAttempts;
     box.close();to('welcome');
    }
    function choose(allow){
     if(!box.open||yes.disabled||GameClock.paused)return;
     if(allow){commit(true);return}
     if(no.disabled)return;
     const final=attempts===3;
     no.disabled=true;
     yes.disabled=final;
     box.classList.add('stalled');
     box.setAttribute('aria-busy','true');
     const wait=final?refusalStall:800+attempts*220;
     terminalTimeline(root,box,0,t=>t>=wait,()=>{
      if(final){commit(false);return}
      state.cameraAttempts=++attempts;
      box.dataset.attempts=attempts;
      box.classList.remove('stalled');
      box.removeAttribute('aria-busy');
      no.disabled=false;
      no.focus({preventScroll:true});
      save();
     });
    }
    box.querySelector('nav').append(yes,no);root.append(box);box.showModal();yes.focus();break;
   }
   case 'scan':to('welcome');break;
   case 'welcome':welcomeScreen(root,()=>to('desktop'),state.cameraDenied&&!state.cameraAllowed);break;
   case 'desktop':{
    const lens=terminalView(root,'desktop',true);
    lens.removeAttribute('aria-hidden');
    const box=document.createElement('div');box.className='c4-terminal-desktop';
    const folder=button('000 档案',()=>keep('faces','staff'),'c4-folder');
    folder.innerHTML='<img src="assets/records-folder.svg" alt="">000 档案';
    box.append(folder);lens.append(box);break;
   }
   case 'faces':{collect(state,'staff');save();const wrap=document.createElement('div');wrap.className='c4-faces';wrap.innerHTML='<figure><img alt="零号童年档案照"><figcaption><span>Patient #000</span> · 童年</figcaption></figure><figure class="current"><img alt="当前工作人员照片"><figcaption><span>STIN20213303</span> · 当前身份</figcaption></figure>';
    const [child,adult]=wrap.querySelectorAll('img');
    child.src=childPhoto();
    adult.src=adultPhoto();
    const lens=terminalView(root,'desktop',true);
    lens.removeAttribute('aria-hidden');
    const desktop=document.createElement('div');desktop.className='c4-terminal-desktop';
    desktop.append(wrap);lens.append(desktop);Promise.all([...wrap.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{if(state.step==='c4-faces')speak([['player','（！！！）'],['player','（怎么可能……这个人是我……吗？？）']],'evidenceFlash')});break}
   case 'evidenceFlash':{
    const shot=memoryShot(root),flash=document.createElement('div');flash.className='c4-flashback';shot.append(flash);
    const cut=content=>{flash.classList.remove('sealed');flash.replaceChildren(content);memoryCut(shot)};
    const photo=(src,alt)=>{const img=new Image();img.src=src;img.alt=alt;return img};
    const marks=paper('<h1>最终治疗</h1>'+treatment239);
    const pair=document.createElement('div');pair.className='c4-comparison';pair.append(sheet('modern'),sheet('old'));
    const child=photo(childPhoto(),'零号童年档案照');
    const stamp=document.createElement('b');stamp.textContent='变成人类';
    const guide=photo('art-revision/guide-page.png','旧指南'),adult=photo(adultPhoto(),'当前工作人员照片');
    adult.className='c4-flash-present';
    for(const img of [guide,child,adult,...pair.querySelectorAll('img')])img.decode().catch(()=>{});
    PixelArt.prepare(frames[0][0],'low');
    terminalHit('memory');cut(marks);
    later(740,()=>cut(guide));
    later(1480,()=>cut(pair));
    later(2320,()=>cut(sheet('zero')));
    later(3100,()=>cut(child));
    later(3560,()=>{terminalHit('memory');flash.append(stamp)});
    later(4050,()=>flash.classList.add('sealed'));
    later(4470,()=>cut(adult));
    later(5500,async()=>{
     await PixelArt.prepare(frames[0][0]);
     if(shot.isConnected&&state.step==='c4-evidenceFlash')to('memory');
    });break;
   }
   case 'memory':{
    const shot=memoryShot(root);
    const current=()=>shot.isConnected&&state.step==='c4-memory';
    const prepare=i=>{
     const img=new Image();img.alt='';img.decoding='async';img.src=frames[i][0];
     return img.decode().then(()=>img,()=>null);
    };
    (async()=>{
     let i=state.memoryIndex||0,ready=i<frames.length&&prepare(i);
     for(;i<frames.length;i++){
      const img=await ready;if(!current())return;
      ready=i+1<frames.length&&prepare(i+1);
      state.memoryIndex=i;root.dataset.memoryFrame=i;save();
      if(img){
       const previous=shot.lastElementChild;shot.append(img);
       await memoryCut(img,340);previous?.remove();if(!current())return;
      }
      await NarrativeDialogue.say({id:'ch3-'+state.round+'-c4-memory-'+i,speaker:i===6?'电脑记录':'回忆',text:frames[i][1]});
      if(!current())return;
     }
     await NarrativeDialogue.hide();if(!current())return;
     state.memoryIndex=0;to('realization');
    })();break;
   }
   case 'realization':{
    showPage(sheet('zero'));
    speak([['player','（我原来是只怪物。他们把我的能力和记忆消除了，把我登记成新的身份……然后让我用同样的方法治疗其他怪物。）'],['player','（他们重开这家诊所，是想让同样的事情发生在更多怪物身上。）'],['player','……'],['player','（我该怎么办？）']],'tomorrow');break;
   }
   case 'tomorrow':SceneCurtain.title('第二天',()=>{}).then(()=>to('arrivalThought'));break;
   case 'arrivalThought':to('returnAppointment');break;
   case 'returnAppointment':{
    const reaction=[['player','（有人来复诊了……我先去工作吧……）']];
    let accepted=false;
    const react=()=>{
     if(state.arrivalThoughtSeen)return;
     state.arrivalThoughtSeen=true;save();
     a.linesInline(reaction,()=>{if(accepted)nextVisit(7)});
    };
    VisitAppointment.deliver(7,()=>{
     accepted=true;
     if(state.arrivalThoughtSeen)nextVisit(7);
     else later(400,react);
    });
    if(!state.arrivalThoughtSeen)a.idle(1050,react);
    break;
   }
   case 'lastAppointment':VisitAppointment.deliver(8,()=>nextVisit(8));break;
   case 'doseReport':ComputerScene.open('report');break;
   case 'visitsComplete':SceneCurtain.title('几天后',()=>{},{reveal:'fade'}).then(()=>to('endVitra'));break;
   case 'endVitra':{
    const end=results();if(!end){hint('尚有诊疗记录未完成，请返回存档继续接诊。');break}
    state.endings=end;save();
    const strong=FinalTreatment.stableCount(Chapter3.allSamples(),7)>=3;
    const texts=end.vitra==='recovered'?['公司终于让我重新参与项目了！',strong?'虽然有些时候我还是需要戴着护目镜，但现在至少知道怎么控制它了。':'虽然我的能力还没有完全恢复，有时候也还是需要戴着护目镜，但现在已经比以前好多了。','谢谢你帮助我控制能力！']:
     end.vitra==='permanent'?['我通过公司的安全评估了。','他们说，以后再也不用担心我把同事变成石头了。','不过……我的蛇再也没有动过。我以前还嫌它们太吵，现在倒是有点想念了。']:
     ['我通过公司的安全评估了。','他们说，我现在已经可以安全地继续工作了。','偶尔还能感觉到她们动一下，可再也不像以前那样活泼了。我以前还嫌它们太吵，现在倒是有点想念了。'];
    speak(texts.map(text=>['Vitra',text]),'vitraCard');break;
   }
   case 'vitraCard':case 'noxCard':{
    const end=state.endings||results(),vitra=s==='vitraCard',who=vitra?'vitra':'nox';
    const name=vitra?'Vitra':'Nox',outcome=end[who],good=outcome==='recovered';
    const title=vitra?(good?'完好无损':'最安全的员工'):(good?'自由穿行':'请走正门');
    async function proceed(){
     await departPatient();HorrorScore.cue(good?'ending':'dread');await SceneCurtain.title(name+' · '+title,()=>{},{reveal:'fade'});
     if(state.previewEnding&&GameState.mode==='explore'){location.replace('?mode=explore&demo=endings');return}
     Chapter4Endings.record(who,end);
     if(inHistoryReplay&&state.replayEnding===who)JournalReplay.exit();else to(vitra?'endNox':'career');
    }
    proceed();
    break;
   }
   case 'endNox':{
    const end=state.endings||results(),n=new Image();n.src='assets/chapter2/nox.png';n.className='ch3-nox';n.alt='Nox';root.append(n);
    const strong=FinalTreatment.stableCount(Chapter3.allSamples(),8)>=3;
    if(end.nox==='recovered'){
     MachineActivity.react(n,'printer');
     speak([['Nox','以前每次听到机器声，我都会担心自己突然掉进地板里。'],['Nox',strong?'现在好多了！虽然偶尔还是会有点不舒服，但我已经能控制住了。':'现在好多了！虽然有时候还是会控制不住，穿墙也没有以前那么轻松，但至少我已经能慢慢控制自己的能力了。'],['Nox','看！这次可是我自己决定的！']],'noxCard');
    }else speak([['Nox','我昨天想穿过家里的墙，突然发现自己做不到了。'],['Nox',end.nox==='permanent'?'原来不会失控，也可能是因为根本没有能力了。':'以前总是担心自己会突然穿过去，现在想穿过去，反而做不到了。']],'noxCard');break;
   }
   case 'career':to(state.endings.career==='new'?'careerMail':'inherit');break;
   case 'careerMail':
    departmentMail('最终工作评估',
     '<p>本次诊疗周期已结束。</p><p>经审核，你未采用医疗管理部门推荐的永久调适方案。</p><p>现要求你继续执行现行诊疗标准，并在下一诊疗周期重新评估患者的能力调适情况。</p>',
     ()=>speak([['player','又是一样的要求……他们还是不满意。'],['player',['明明是想帮助他们，最后却让他们失去了那么多……我真的做对了吗？','如果当时能作出不同的选择，结果应该会更圆满吧？','可是，他们明明已经比以前好多了。'][Chapter4Endings.goodCount(state.endings)]]],'resign'));break;
   case 'resign':{
    showPage(compareSheets('staff','zero'));
    speak([['player','以前他们决定了我的一切，一直在操控我……'],['player','但现在，我可以自己决定要不要继续留在这里。']],'personnel');break;
   }
   case 'personnel':{
    const manage=paper(`<header><span>能力调适诊所　／　人事管理</span><span>离职申请</span></header>
     <h1>辞职申请书</h1>
     <div class="resign-staff"><img alt="工作人员证件照"><dl>
      <div><dt>申请人</dt><dd class="staff-name"></dd></div>
      <div><dt>工作编号</dt><dd>STIN20213303</dd></div>
      <div><dt>现任岗位</dt><dd>药剂师</dd></div>
     </dl></div>
     <p>医疗管理部门：</p>
     <p>经慎重考虑，我决定辞去能力调适诊所药剂师一职。今后，我希望由自己决定如何行医，也希望患者能自己选择接受怎样的治疗。</p>
     <p>离岗前，我会逐一核对在诊患者的病历、处方和复诊安排，清点药剂与留样，按规定办理工作交接。恳请批准。</p>
     <footer>申请人　<span class="staff-name"></span></footer>`,'resignation');
    manage.querySelector('img').src=adultPhoto();
    manage.querySelectorAll('.staff-name').forEach(el=>el.textContent=GameState.pharmacistName||'药剂师');
    showPage(manage,button('提交辞职申请',async()=>{
     if(manage.dataset.submitted)return;manage.dataset.submitted='true';
     if(!inHistoryReplay){state.resigned=true;save()}
     await SceneCurtain.title('辞职申请已提交',()=>{},{reveal:'fade'});to('newClinic');
    }));break;
   }
   case 'newClinic':{
    bg(newClinic);
    const p=paper('<h1>怪物能力诊所</h1><p>帮助每一位患者了解并控制自己的能力，<br>根据他们的实际需要选择治疗方式。</p>');
    p.classList.add('c4-new-guide');root.append(p);
    const rows=[['？？？','请问，这里可以看诊吗？'],['player','当然，请进。']];
    const special=!state.legacyCareer&&Chapter4Endings.goodCount(state.endings)===0;
    if(special)PixelArt.warm(trialTown);
    if(special)rows.push(['？？？','您之前有治疗怪物的经验吗？'],['player','……有一点。']);
    speak(rows,special?'trialSign':'final');break;
   }
   case 'trialSign':{
    bg(trialTown);
    later(4900,()=>to('final'));break;
   }
   case 'inherit':SceneCurtain.title('几周后',()=>{},{reveal:'fade'}).then(()=>to('investigation'));break;
   case 'investigation':
    departmentMail('关于永久调适治疗结果的调查通知',
     '<p>近期复查发现，你负责的下列永久调适治疗记录出现不可逆的能力损伤及持续性身体异常。</p><p>'+state.endings.permanentRounds.map(n=>'第 '+n+' 轮 · '+(n===7?'Vitra':'Nox')).join('　／　')+'</p><p>经调查，相关药剂由你负责配制并确认给药。</p><p>按照诊疗管理规定，药剂师应对最终给药决定及患者后续治疗结果承担相应责任。</p><p>现决定撤销你的药剂师执业资格，并终止你在本诊所的工作。</p>',
     ()=>speak([['player','等等……'],['player','这不是他们批准的方案吗？']],'revoked'));break;
   case 'revoked':{const p=sheet('staff');p.insertAdjacentHTML('beforeend','<h2>工作状态：执业资格已撤销</h2>');showPage(p,button('继续',()=>to('final')));break}
   case 'final':{
    root.classList.add('c4-black-end');ClinicMap.hide();
    const end=state.endings||results();
    const trial=!state.legacyCareer&&end.career==='new'&&!Chapter4Endings.goodCount(end);
    const title=end.career==='revoked'?'零号的继承者':trial?'试营业':'新的开始';
    const card=document.createElement('div');card.className='c4-credits';
    card.dataset.career=end.career;
    const backdrop=new Image();backdrop.className='ending-scene';backdrop.alt='';
    backdrop.src=end.career==='revoked'?art:newClinic;
    root.append(backdrop);
    card.innerHTML='<p>'+(trial?'特殊结局':'结局')+'</p><h1>'+title+'</h1>';
    const outcomes=document.createElement('div');outcomes.className='ending-outcomes';
    for(const [key,name,good,bad] of [['vitra','Vitra','完好无损','最安全的员工'],['nox','Nox','自由穿行','请走正门']]){
     const item=document.createElement('span');
     item.textContent=name+' · '+(end[key]==='recovered'?good:bad);outcomes.append(item);
    }
    card.append(outcomes);root.append(card);HorrorScore.cue(end.career==='revoked'?'erase':'ending');
    later(9200,()=>{
     const preview=GameState.mode==='explore'&&['trial','endings'].includes(new URLSearchParams(location.search).get('demo'));
     if(inHistoryReplay){JournalReplay.exit();return}
     const finish=()=>{if(preview){location.replace('?mode=explore&demo=endings');return}if(Chapter4Endings.record('career',end))location.reload()};
     if(!trial||(!preview&&Chapter4Endings.achieved())){finish();return}
     const reward=button('',finish,'c4-reward');
     reward.innerHTML='<span>隐藏成就已解锁</span><strong>'+Chapter4Endings.achievement+'</strong><span>'+Chapter4Endings.description+'</span>';
     card.hidden=true;root.append(reward);HorrorScore.cue('done');reward.focus();
    });break;
   }
  }
 }
 const openEndings=()=>Chapter4Endings.open();
 async function crossWall(img,good){
  if(!img?.isConnected||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // 以诊室实际宽度为准。失败分支先碰壁，再回到椅子上方，不能在取消动画时瞬移。
  const span=img.parentElement.clientWidth*.252;
  const frame=(ratio,offset,opacity=1)=>({transform:'translateX('+span*ratio+'px)',opacity,offset});
  const frames=good
   ?[frame(0,0),frame(.84,.4),frame(1,.52,0),frame(-1,.64,0),frame(-.84,.78),frame(0,1)]
   :[frame(0,0),frame(1,.48),frame(.91,.56),frame(.92,.64),frame(0,1)];
  const flight=GameClock.animate(img,frames,{duration:good?2200:1500,easing:'ease-in-out',fill:'forwards'});
  try{await flight.finished}catch{}finally{flight.cancel()}
 }
 return {render,basementArt:art,restoreItems,titleFor,results,openEndings,docs,crossWall,sampleCard};
})();

window.addEventListener('narrative:line',({detail})=>{
 const lens=document.querySelector('.terminal-approach');
 if(!lens||detail.role!=='终端')return;
 const first=detail.text.includes('持续识别');
 lens.dataset.distance=first?'wake':detail.id.endsWith('-2')?'closer':'near';
 // Leave two seconds after the recorded prompt. A manual advance cancels this page's turn.
 GameClock.setTimeout(()=>{
  const dialogue=document.querySelector('#dialogue');
  if(lens.isConnected&&Chapter3.step==='c4-recognition'&&dialogue.dataset.entry===detail.id&&NarrativeDialogue.active)NarrativeDialogue.next();
 },(first?3940:1440)+2000);
});
window.TerminalVoice=(()=>{let voice=null,resume=false;function stop(){voice?.pause();voice=null;resume=false}function play(key){stop();voice=new Audio('chapter2-art/terminal-'+key+'.wav');voice.volume=ChapterAudio.level('sfx')*.7;voice.play().catch(()=>{});return voice}window.addEventListener('narrative:line',e=>{stop();if(e.detail.role==='终端')play(e.detail.text.includes('持续识别')?'recognize':'closer')});window.addEventListener('game:pause',e=>{if(e.detail.paused){resume=!!voice&&!voice.paused;voice?.pause()}else if(resume){resume=false;voice?.play().catch(()=>{})}});window.addEventListener('volume:sfx',()=>{if(voice)voice.volume=ChapterAudio.level('sfx')*.7});window.addEventListener('pagehide',stop);return {play,stop};})();
