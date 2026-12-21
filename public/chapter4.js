window.Chapter4=(()=>{
 const art='chapter2-art/basement-archive-center.png?v=basement-original-1212';
 const labels={visitsComplete:'两周后',doseReport:'治疗病历',trialSign:'试营业',evidenceFlash:'封存线索',arrivalThought:'复诊来信',experimentFile:'实验报告',identityForm:'零号信息采集表',mailRecall:'方案回忆',personnel:'工作人员管理系统',title:'第四章',enter:'地下病历',case:'零号病历',earlyPage:'早期病历',caseLater:'后续病历',samplePickup:'桌上的留样',sampleDetail:'零号历史留样',experimentPage:'封存实验报告',returnAppointment:'复诊预约',sample:'历史留样',tests:'双仪器检测',testOld:'旧仪器报告',testNew:'新仪器报告',discrepancy:'历史方案',experiment:'实验报告',identity:'身份转换记录',badge:'核对工作证',recoil:'撞到主机',recognition:'身份终端',permission:'模拟身份验证',scan:'正在识别',welcome:'欢迎回家',desktop:'零号档案',faces:'身份档案',memory:'封存记忆',realization:'零号的身份',tomorrow:'第二天',lastAppointment:'Nox 复诊预约',endVitra:'美杜莎回访',vitraCard:'美杜莎结局',endNox:'幽灵回访',noxCard:'幽灵结局',career:'最终工作评估',careerMail:'工作评估邮件',resign:'辞职申请',newClinic:'新的诊所',inherit:'几周后',investigation:'调查通知',revoked:'执业资格',final:'旅程终点'};
 const badgeReaction='（这怎么跟我的工作编号一样？！）';
 const titleFor=s=>labels[s.replace(/^c4-/,'')];
 const treatment239=[2,3,9].map(number=>{
  const row=MedicineRegisterData.rows.find(medicine=>medicine.number===number);
  return `<span class="c4-ingredient">${RegisterScene.symbolMarkup(row)}${row.name}</span>`;
 }).join('、');
 const paperArt='seaside/archive-binder.png';
 const row=(label,value)=>'<tr><th scope="row">'+label+'</th><td>'+value+'</td></tr>';
 const note=text=>'<tr><td colspan="2">'+text+'</td></tr>';
 function analysisReport(label,score,heading,result){
  return row(label,'<div class="c4-score"><strong>'+score+' <small>/ 100</small></strong><meter min="0" max="100" value="'+score+'" aria-label="'+label+'"></meter></div>')+
   row('核心成分','<p>'+treatment239+'。</p>')+row(heading,result);
 }
 const employee='<strong class="zero-number">STIN20213303</strong>';
 const docs={
  zero:['Patient #000',note('编号：000　｜　儿童　｜　种族：吸血鬼')+
   row('治疗目标','改善身体状况、适应外部环境，保留原有能力。')+
   row('治疗记录','<p>早期：多次稳定治疗。</p><p>后期：多次抑制治疗。</p><p>最终治疗：'+treatment239+'。</p>')+
   row('最终记录','<p>原能力反应未检出。零号随后接受额外实验，原有记忆被消除并完成身份重建。</p><p>消除特殊能力后，另行开展记忆清除与外貌改变实验。</p>')],
  later:['Patient #000',
   row('治疗目标变更','<p><del>帮助患者控制能力，改善身体状况。</del></p><p>降低能力反应，继而永久消除怪物能力。</p>')+
   row('后续实验','<p>'+treatment239+'：抑制怪物能力 → 消除怪物能力。原能力反应未检出。</p><p>额外外貌转换治疗。</p><p>额外记忆消除治疗。</p><p>最新记录：000 号经后续额外治疗，最终以人类身份重新登记。</p>')],
  modern:['新药剂分析仪',analysisReport('官方和谐指数',100,'评价',AnalyzerScene.suppressantEvaluation)],
  old:['旧药剂分析仪',analysisReport('和谐指数',55,'身体反应','身体疼痛、特殊能力大幅减弱。未见自主控制改善。')],
  experiment:['Project Zero · 实验报告',note('零号实验完成后，治疗程序暂封存。')+
   row('研究目标','<p><del>帮助怪物安全控制自身能力。</del></p><p>永久消除怪物能力，实施后续人类化改造。</p>')+
   row('实验结论','该核心方案可令原能力反应消失。身体疼痛及机能变化仍需跟踪。外貌转换与原始记忆清除须另行实施。')],
  form:['000 号信息采集表',row('姓名','<span class="c4-redacted" aria-label="已涂黑">██████</span>')+
   row('编号','000')+row('附件','身份转换记录、封存照片')],
  identity:['身份转换记录',
   row('评估结果','已符合现行人类社会适应标准。<br>原能力反应未检出。')+
   row('实验记录','接受最终治疗后，<br>另行完成记忆消除及身份转换实验。')+
   row('处理结果','原有记忆已消除。<br>原身份封存，重新建立工作人员个人档案。')+
   row('工作人员编号',employee)],
  staff:['工作人员档案',row('工作人员编号',employee)+row('原身份','Patient #000')+row('原种族','吸血鬼')+
   row('身份重建','已完成')+row('记忆处理','已完成')]
 };
 const seal='<svg aria-hidden="true" viewBox="0 0 50 52" fill="currentColor"><rect x="15" y="1" width="20" height="6" rx="1.6"/><path fill-rule="evenodd" d="M19 9h12v7a18.7 18.7 0 1 1-12 0ZM22 23v7h-7v6h7v7h6v-7h7v-6h-7v-7Z"/></svg>';
 function recordPage(key){
  const [title,rows]=docs[key],keys=Object.keys(docs);
  const sample=key==='old'||key==='modern'?note(VisitRecords.sampleLabel(null,'000号')):'';
  const number=String(keys.indexOf(key)+1).padStart(2,'0')+' / '+String(keys.length).padStart(2,'0');
  const stamp=key==='form'||key==='identity'?'<i class="archive-stamp" aria-hidden="true">'+seal+'</i>':'';
  return '<section class="archive-page"><div class="archive-heading"><h1>'+seal+title+'</h1>'+
   '<span><span>病人</span> 000 · <b>'+number+'</b></span></div>'+
   '<table aria-label="'+title+'"><colgroup><col class="archive-label"><col></colgroup><tbody>'+sample+rows+'</tbody></table>'+stamp+'</section>';
 }
 // The complete stock is one image. Keep its text and controls out of the first
 // paint until both the paper and the game typeface are ready, including cold restores.
 function sheet(key,withLater=false){
  const page=document.createElement('article'),stock=new Image();
  page.className='c4-document archive-sheet';page.dataset.file=key;page.dataset.pending='';
  page.innerHTML='<div class="archive-ink" tabindex="0">'+recordPage(key)+(withLater?recordPage('later'):'')+'</div>';
  stock.alt='';stock.className='archive-stock';stock.fetchPriority='high';
  const printed=new Promise(resolve=>{
   stock.onload=()=>stock.decode().then(resolve,resolve);
   stock.onerror=()=>{stock.remove();resolve()}; // Fall back to plain stock if the file is unavailable.
   stock.src=paperArt;
  });
  page.prepend(stock);
  const font=document.fonts.load('20px IPix',ClinicLanguage.en?'Patient #000':page.textContent);
  page.paperReady=Promise.allSettled([printed,font]).then(()=>{delete page.dataset.pending});
  return page;
 }
 function dossier(root,key,turn=null){
  const view=root.querySelector('.c4-dossier');
  if(!view){
   OldAnalyzerUI.readPaper(root,sheet(key),[],turn).classList.add('c4-dossier');
   return;
  }
  const page=view.querySelector('.archive-sheet');
  if(page.dataset.file!==key){
   const ink=page.querySelector('.archive-ink');
   page.dataset.file=key;ink.innerHTML=recordPage(key);ink.scrollTop=0;
  }
  OldAnalyzerUI.setTurn(view,turn);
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
  const bottle=new Image();bottle.src=bottleArt;bottle.alt='';
  const marks=document.createElement('span');marks.className='analysis-marks';marks.innerHTML=labelSymbols();
  return OldAnalyzerUI.analysisPanel(key,VisitRecords.sampleLabel(null,'000号'),bottle,marks);
 }
 function restoreItems(state){
  const evidence=state.evidence||[];
  for(const key of new Set(evidence.map(k=>k==='later'?'zero':k))){
   if(!docs[key])continue;
   const name=key==='modern'||key==='old'?docs[key][0]+'检测报告':key==='zero'?'Patient #000 病例':docs[key][0];
   GameState.addItem({id:'zero-'+key,name,icon:'assets/report-icon.svg',inspect:()=>{
    const page=sheet(key,key==='zero'&&state.evidence.includes('later'));
    InventoryUI.read(name,page,{type:'zero-document'});page.scrollTop=0;
   }});
  }
 }
 function results(){return FinalTreatment.endings(Chapter3.allSamples())}
 function terminalView(root,distance,powered=false){
  const lens=root.querySelector('.terminal-approach')||document.createElement('div');
  lens.classList.add('terminal-approach');lens.dataset.distance=distance;
  lens.classList.toggle('terminal-powered',powered);
  if(!lens.isConnected){lens.setAttribute('aria-hidden','true');root.prepend(lens)}
  return lens;
 }
 // Synthesized in the existing audio graph. No permission or media input.
 function terminalHit(kind){
  if(kind!=='memory')HorrorScore.cue(kind==='red'?'home':'impact');
  const ctx=ClinicAudio.context,level=ChapterAudio.level('sfx');
  if(!ctx||ctx.state!=='running'||!level)return;
  const sharp=kind==='red',echo=kind==='memory',rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,rate*(sharp?.42:.86),rate),data=buffer.getChannelData(0);
  let phase=0,noise=0;
  for(let i=0;i<data.length;i++){
   const t=i/rate,r=Math.random()*2-1;
   noise+=.18*(r-noise);
   phase+=2*Math.PI*(sharp?183+32*Math.exp(-55*t):46+175*Math.exp(-30*t))/rate;
   if(sharp){
    // Relay slam. Let the voice carry the pitch instead of a rising alarm.
    const clang=Math.sin(phase)+.65*Math.sin(phase*3.79)+.38*Math.sin(phase*6.41);
    data[i]=Math.min(1,t*1100)*Math.tanh(1.4*clang*Math.exp(-22*t)+1.2*r*Math.exp(-44*t)+1.45*noise*Math.exp(-13*t));
    continue;
   }
   const metal=Math.sin(phase)+.42*Math.sin(phase*1.519)+.24*Math.sin(phase*3.11);
   data[i]=Math.min(1,t*700)*(.62*Math.tanh(metal*2.7)*Math.exp(-7*t)
     +.36*r*Math.exp(-58*t)+noise*Math.exp(-6*t));
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.playbackRate.value=echo?.72:1;
  gain.gain.value=level*(echo?.34:sharp?.19:.66);
  src.connect(gain).connect(ctx.destination);src.start();
 }
 // Count visible frames, not wall time. A blocked frame must not consume the
 // rest of the buildup, and a hidden tab must never advance to the reveal.
 function terminalTimeline(root,element,paint,done,dispose){
  let last=null,time=0,frame,stopped=false;
  function resume(){last=null}
  function cleanup(){
   if(stopped)return;
   stopped=true;cancelAnimationFrame(frame);observer.disconnect();
   document.removeEventListener('visibilitychange',resume);
   window.removeEventListener('game:pause',resume);
   element.removeEventListener('close',cleanup);
   dispose?.();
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
 function welcomeScreen(root,finish,refused){
  const dialog=document.createElement('dialog'),canvas=document.createElement('canvas');
  dialog.className='c4-signal';dialog.setAttribute('aria-label','身份验证');
  dialog.oncancel=e=>e.preventDefault();
  dialog.append(canvas);root.append(dialog);dialog.showModal();
  ChapterMusic.terminalCut(true);
  const c=canvas.getContext('2d',{alpha:false}),random=Math.random;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const refusalBlackout=1000,wallDuration=3000,gateAt=wallDuration+450;
  const welcomeDuration=3100,blackout=1500;
  let gate,terminal,typingAt,hit=Infinity,struck=false,wallStarted=false;
  function beginTyping(){
   terminal=ArchiveTerminal.begin(dialog);
   draw(0);
  }
  function showConsent(){
   gate=document.createElement('button');
   gate.type='button';gate.className='c4-force-consent';
   gate.textContent='同意';
   gate.onkeydown=e=>{if(e.repeat)e.preventDefault()};
   gate.onclick=()=>{
    if(GameClock.paused||terminal||!dialog.open)return;
    gate.remove();beginTyping();
   };
   dialog.append(gate);gate.focus({preventScroll:true});
   terminalHit('consent');
  }
  let w,h,wall,signal,hero,count;
  const consent=ClinicText('同意');
  const moving=[];
  const typeface='"Songti SC","STSong","SimSun",serif';
  const layer=()=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')};
  function compose(){
   const scale=Math.min(1.5,1440/Math.max(innerWidth,innerHeight));
   w=canvas.width=Math.round(innerWidth*scale);h=canvas.height=Math.round(innerHeight*scale);
   signal=layer();hero=layer();
   if(refused&&!terminal){wall=layer();count=0;moving.length=0}
   const rows=ClinicLanguage.en?(w<h?['WELCOME','HOME']:['WELCOME HOME']):w<h?['欢迎','回家']:['欢迎回家'];
   hero.font='900 200px '+typeface;
   const m=hero.measureText(rows[0]),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
   const gap=height*1.03;
   hero.translate(w/2,h/2);
   hero.scale(w*.975/m.width,h*.97/(height+gap*(rows.length-1)));
   hero.fillStyle=hero.strokeStyle='#ff151d';hero.lineWidth=2;hero.lineJoin='round';
   hero.shadowColor='#ff0015';hero.shadowBlur=13;
   rows.forEach((text,i)=>{
    const y=m.actualBoundingBoxAscent-height/2+(i-(rows.length-1)/2)*gap;
    const x=-hero.measureText(text).width/2;
    hero.strokeText(text,x,y);hero.fillText(text,x,y);
   });
  }
  function stamp(ctx,word,jump,opacity=1){
   const {x,y,size,angle,color,vertical}=word;
   ctx.save();ctx.translate(x+jump*size,y);ctx.rotate(angle);
   ctx.globalAlpha=opacity;
   ctx.font='bold '+size+'px '+typeface;
   ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
   for(let i=0;i<consent.length;i++){
    const d=(i-(consent.length-1)/2)*size*(ClinicLanguage.en&&!vertical ? .62 : .98);
    const slip=size*((word.slips[i]||0)+(word.split===i?jump*.78:0));
    ctx.fillText(consent[i],vertical?slip:d,vertical?d:slip);
   }
   ctx.restore();
  }
  function infect(born){
   const word=count===0?{
    x:w/2,y:h/2,size:Math.round(Math.min(w,h)*.1),vertical:false,angle:0,
    color:'#f61213',slips:[0,0],born,jump:0,next:Infinity
   }:{
    x:count<=3?w*(.22+.56*random()):random()*w,
    y:count<=3?h*(.20+.6*random()):random()*h,
    size:Math.round(Math.min(w,h)*(count<=6?.083+.036*random():.034+.105*random()**2)),
    vertical:random()<.26,angle:(random()-.5)*(random()<.74?.68:2.25),
    color:['#980109','#f61213','#c50913','#ff2821','#71000a'][Math.floor(random()*5)],
    slips:Array.from({length:consent.length},()=>random()*.15-.075),born,next:born+180+random()*140,jump:0
   };
   // Keep earlier words on the canvas while the newest ones fade in.
   if(moving.length>=46)stamp(wall,moving.shift(),0);
   moving.push(word);
  }
  function letterWall(t){
   const progress=Math.min(1,t/wallDuration);
   const density=Math.min(2,Math.max(1,Math.max(w/h,h/w)/1.78));
   // Start with one word, then accelerate. Reuse the same timing after a resize.
   const extra=Math.round(492*density),curve=3.25;
   const target=1+Math.floor(extra*progress**curve);
   while(count<target){
    infect(wallDuration*(count/extra)**(1/curve));
    count++;
   }
   signal.drawImage(wall.canvas,0,0);
   for(const word of moving){
    if(!reduced&&progress>.32&&t>=word.next){
     word.jump=word.jump?0:(random()-.5)*(1.1+progress);
     word.split=Math.floor(random()*consent.length);
     word.next=t+(word.jump?23+random()*55:50+random()*210);
    }
    const fade=word.born===0?300:Math.max(45,180*(1-progress));
    stamp(signal,word,word.jump,Math.min(1,Math.max(0,(t-word.born)/fade)));
   }
  }
  function draw(t){
   c.fillStyle='#000';c.fillRect(0,0,w,h);
   const impact=t>=hit&&t<hit+welcomeDuration,age=t-hit;
   const wallVisible=refused&&!terminal;
   if(!wallVisible&&!impact)return;
   signal.fillStyle='#000';signal.fillRect(0,0,w,h);
   if(wallVisible)letterWall(t);
   else{
    const zoom=!reduced&&age<92?1.045:1;
    const kick=reduced?0:Math.max(0,1-age/240);
    signal.save();signal.translate(w*(.5+kick*(random()-.5)*.052),h*(.5+kick*(random()-.5)*.055));
    signal.scale(zoom,zoom);
    if(!reduced&&age<135){
     signal.shadowColor='#823259';signal.shadowOffsetX=w*.009*kick;
    }
    signal.globalAlpha=1;signal.drawImage(hero.canvas,-w/2,-h/2);signal.restore();
   }
   c.drawImage(signal.canvas,0,0);
   if(!reduced&&(impact?age<210:t>950)){
    for(let i=0;i<(impact?6:15);i++){
     const y=random()*h,bh=1+random()*h*.023,dx=(random()-.5)*w*(impact?.055:.13);
     c.drawImage(signal.canvas,0,y,w,bh,dx,y,w,bh);
    }
   }
   c.fillStyle='#0002';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1);
  }
  let vw=innerWidth,vh=innerHeight;
  compose();
  if(!refused)beginTyping();
  terminalTimeline(root,dialog,t=>{
   const resized=vw!==innerWidth||vh!==innerHeight;
   if(resized){vw=innerWidth;vh=innerHeight;compose()}
   if(!terminal){
    // Keep the opaque canvas black until the wall and its sound start together.
    const wallTime=t-refusalBlackout;
    if(wallTime<0)return false;
    if(!wallStarted){wallStarted=true;HorrorScore.cue('rise')}
    if(!gate||resized)draw(wallTime);
    if(!gate&&wallTime>=gateAt)showConsent();
    return false;
   }
   if(hit===Infinity){
    typingAt??=t;
    if(terminal.type(t-typingAt))hit=t+blackout;
    return false;
   }
   if(t<hit)return false;
   const onset=!struck;
   if(onset){
    struck=true;dialog.dataset.phase='welcome';dialog.setAttribute('aria-label','欢迎回家');
    terminal.voice();terminalHit('red');
   }
   if(resized||t-hit<270)draw(onset?hit:t);
   if(t>=hit+welcomeDuration&&dialog.dataset.phase==='welcome'){
    draw(t);dialog.dataset.phase='after';
   }
   return t>=hit+welcomeDuration+1750;
  },finish,()=>terminal?.stop());
 }
 const frames=[
  ['memory-000-street.png','我曾经也住在歪歪镇。那时候，我每天和街上的怪物朋友们一起玩。'],
  ['memory-000-sunlight.png','那天的阳光太强了。我抬手去挡，但是手和脸都已经被烧伤了，只能去诊所求助。'],
  ['memory-000-medicine.png','医生一次又一次递给我药剂。可每次照镜子，脸上的烧伤都还在。'],
  ['memory-000-dose-239.png','那只药瓶上有三个符号……我喝了下去。'],
  ['memory-000-project.png','医生又检查了一遍。他们发现我的能力消失了。几天后，他们收起我的病历，拿出了另一份计划。'],
  ['memory-000-mirror.png','他们把我带进地下实验室，反复检查我的能力有没有恢复。后来我在镜子里，已经看不到原来那对尖牙了。'],
  ['memory-000-terminal.png','能力永久抑制成功。人类化改造完成。开始清除原始记忆。']
 ];
 const newClinic='chapter2-art/independent-clinic.png',plaque='seaside/clinic-plaque.png';
 const childPhoto=()=>GameState.flags.pharmacistGender==='female'?'chapter2-art/zero-child-female.png':'chapter2-art/zero-child-male.png';
 const adultPhoto=()=>GameState.flags.pharmacistGender==='female'?'ui-assets/pharmacist-female.png':'ui-assets/pharmacist-male.png';
 function warmNext(s){
  switch(s){
   case 'title':case 'enter':case 'case':PixelArt.prepare(paperArt,'high');PixelArt.warm(bottleArt);break;
   case 'tests':case 'testNew':case 'testOld':case 'experiment':case 'mailRecall':PixelArt.prepare(paperArt,'high');break;
   case 'earlyPage':case 'sample':case 'samplePickup':PixelArt.prepare(bottleArt,'high');break;
   case 'identityForm':case 'badge':PixelArt.warm('art-revision/staff-credential.png',adultPhoto());break;
   case 'welcome':case 'desktop':PixelArt.warm(childPhoto(),adultPhoto(),'art-revision/guide-page.png');break;
   case 'faces':PixelArt.warm(paperArt,'art-revision/guide-page.png',frames[0][0]);break;
   case 'evidenceFlash':PixelArt.warm(frames[0][0]);break;
   case 'realization':case 'tomorrow':case 'arrivalThought':case 'returnAppointment':Chapter3.warmVisit(7);break;
   case 'lastAppointment':Chapter3.warmVisit(8);break;
   case 'careerMail':case 'investigation':Clinic.warmFor('mail');break;
   case 'endVitra':case 'vitraCard':PixelArt.warm('assets/chapter2/nox.png');break;
   case 'resign':case 'personnel':PixelArt.warm(newClinic,plaque);break;
  }
 }
 // Show each time jump over a single fade to black. Render the next room
 // before lifting the curtain, so the previous scene never flashes back.
 function interlude(state,go,departPatient){
  const s=state.step.slice(3);
  const next={title:'enter',tomorrow:'arrivalThought',visitsComplete:'endVitra',inherit:'investigation'}[s];
  if(next){
   ClinicMap.hide();warmNext(s);
   // “两周后”在患者回访前。“几周后”属于撤销资格结局。
   SceneCurtain.title(labels[s],()=>go('c4-'+next),{ending:s==='inherit'});
   return true;
  }
  if(s!=='vitraCard'&&s!=='noxCard')return false;
  const end=state.endings||results(),vitra=s==='vitraCard',who=vitra?'vitra':'nox';
  const preview=state.previewEnding&&GameState.mode==='explore';
  const exitReplay=inHistoryReplay&&state.replayEnding===who;
  const captions=[Chapter4Endings.caption(who,end)];
  const investigate=!vitra&&!preview&&!exitReplay&&end.career==='revoked';
  if(investigate)captions.push(labels.inherit);
  if(end[who]==='recovered')HorrorScore.cue('ending');
  SceneCurtain.title(captions,async()=>{
   await departPatient();
   if(preview){
    if(vitra&&state.previewEnding==='pair')go('c4-endNox');
    else location.replace('?mode=explore&demo=endings');
    return;
   }
   Chapter4Endings.record(who,end);
   if(exitReplay)JournalReplay.exit();
   else go(vitra?'c4-endNox':investigate?'c4-investigation':'c4-career');
  },{ending:true});
  return true;
 }
 function clinicSign(){
  const sign=document.createElement('section');sign.className='clinic-plaque';
  sign.innerHTML='<img alt=""><div><h1>好好诊所</h1><p>帮助每一位患者了解并控制自己的能力</p></div>';
  sign.firstChild.src=plaque;return sign;
 }
 function render(state,a){
  const trialClinic=ClinicLanguage.en?'seaside/clinic-bay-en.png':'seaside/clinic-bay.png';
  const {root,go,bg,button,point,paper,hint,lines,later,save,nextVisit}=a,s=state.step.slice(3);state.chapter4=true;state.evidence||=[];state.zeroTests||=[];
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
    speak([['player','（这些符号……看上去很眼熟。）'],['player','（档案柜的密码……）'],['player','（抑制、舒缓、冷却……这是000号当时喝下的药？）'],['player','（这还有一支药剂，是不是就是他最后用的？我去检测一下。不过新的药剂分析仪和旧的药剂分析仪好像不一样，我得都检测一下。）']],'samplePickup');break;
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
    later(OldAnalyzerUI.scanDuration,()=>{HorrorScore.cue('clue');pending.remove();showPage(sheet(key),button('收起',()=>{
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
    dossier(root,'experiment');
    speak([['player','（他们现在让我使用特别有效的新方案，原来就是为了把这种方法用在更多怪物身上，消除他们的能力。）'],['player','（这里好像还有一些资料……）']],'experimentFile');break;
   }
   case 'experimentFile':{
    const turn=button('下一页：零号信息采集表',()=>keep('identityForm','experiment'));
    dossier(root,'experiment',turn);break;
   }
   case 'identityForm':{
    const turn=button('查看身份转换记录',()=>keep('identity','identity'));dossier(root,'form',turn);
    a.idle(10000,()=>hint('这里还有一份身份转换资料，也许可以解释 000 号的去向。'));break;
   }
   case 'identity':
    collect(state,'experiment','identity');to('badge');break;
   case 'badge':{
    if(state.badgeChecked){to('recognition');break}
    dossier(root,'identity');
    const thought={id:'ch3-'+state.round+'-c4-badge-0',speaker:'player',text:'（这不是我们诊所的工作人员编号吗？）'};
    NarrativeDialogue.hold(thought,{repeatEvery:8000});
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
    TerminalVoice.stop();ArchiveTerminal.prepare();
    const box=document.createElement('dialog');box.className='c4-camera';box.setAttribute('aria-labelledby','camera-title');
    box.innerHTML='<header><span class="camera-window-icon" aria-hidden="true"></span>见怪不怪</header><div class="camera-request"><span class="camera-device" aria-hidden="true"></span><h1 id="camera-title">见怪不怪正在访问你的摄像头</h1></div><nav></nav>';
    box.oncancel=e=>e.preventDefault();
    const yes=button('同意',()=>choose(true),'camera-allow');
    const no=button('拒绝',()=>choose(false),'camera-refuse');
    function choose(allow){
     if(!box.open||yes.disabled||GameClock.paused)return;
     yes.disabled=no.disabled=true;
     state.cameraAllowed=allow;state.cameraDenied=!allow;
     delete state.cameraAttempts;
     box.close();to('welcome');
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
    desktop.append(wrap);lens.append(desktop);Promise.all([...wrap.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{if(state.step==='c4-faces')speak([['player','（！！！）'],['player','（怎么可能……这个人是我……吗？？）'],['player','（我的头好疼！）']],'evidenceFlash')});break}
   case 'evidenceFlash':{
    const shot=memoryShot(root),flash=document.createElement('div');flash.className='c4-flashback';shot.append(flash);
    const cut=content=>{flash.replaceChildren(content);memoryCut(shot)};
    const photo=(src,alt)=>{const img=new Image();img.src=src;img.alt=alt;return img};
    const marks=paper('<h1>最终治疗</h1>'+treatment239);
    const pair=document.createElement('div'),chart=sheet('zero');pair.className='c4-comparison';pair.append(sheet('modern'),sheet('old'));
    const child=photo(childPhoto(),'零号童年档案照');
    const stamp=document.createElement('b');stamp.textContent='变成人类';
    // Both leaves use the same text as the guide in the bag. The artwork is only paper.
    const guide=document.createElement('div');guide.className='c4-flash-guide';
    for(const html of [OldGuide.purpose,OldGuide.recipe]){
     const leaf=document.createElement('article');leaf.innerHTML=html;guide.append(leaf);
    }
    const adult=photo(adultPhoto(),'当前工作人员照片');
    const portrait=document.createElement('div');portrait.className='c4-flash-portrait';
    adult.className='c4-flash-present';
    const portraitsReady=Promise.all([child,adult].map(img=>img.decode().catch(()=>{})));
    for(const img of guide.querySelectorAll('img'))img.decode().catch(()=>{});
    PixelArt.prepare(frames[0][0],'low');
    terminalHit('memory');cut(marks);
    later(740,()=>cut(guide));
    // Slow restores keep the previous frame until the next set of pages is ready.
    later(2160,async()=>{
     await Promise.all([chart,...pair.children].map(page=>page.paperReady));
     if(!shot.isConnected||state.step!=='c4-evidenceFlash')return;
     cut(pair);
     later(1560,()=>cut(chart));
     later(2760,showPortraits);
    });
    // 等照片解码完成再计时。印章和成年照叠在同一张童年照上，转场不清空相框。
    async function showPortraits(){
     await portraitsReady;
     if(!shot.isConnected||state.step!=='c4-evidenceFlash')return;
     if(child.naturalWidth){
      portrait.append(child);cut(portrait);
      later(460,()=>{terminalHit('memory');portrait.append(stamp)});
     }
     later(1370,()=>{
      if(!adult.naturalWidth)return;
      if(!portrait.isConnected)cut(portrait);
      portrait.append(adult);
     });
     later(2400,async()=>{
      await PixelArt.prepare(frames[0][0]);
      if(shot.isConnected&&state.step==='c4-evidenceFlash')to('memory');
     });
    }
    break;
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
   case 'endVitra':case 'endNox':{
    const end=state.endings||results();
    if(!end){hint('尚有诊疗记录未完成，请返回存档继续接诊。');break}
    state.endings=end;save();
    PatientReturns.play(s==='endVitra'?'vitra':'nox',end,a);break;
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
    const manage=document.createElement('article');manage.className='resignation';
    manage.innerHTML=`<header><span>能力调适诊所　／　人事管理</span><span>离职申请</span></header>
     <h1>辞职申请书</h1>
     <div class="resign-staff"><img alt="工作人员证件照"><dl>
      <div><dt>申请人</dt><dd class="staff-name"></dd></div>
      <div><dt>工作编号</dt><dd>STIN20213303</dd></div>
      <div><dt>现任岗位</dt><dd>药剂师</dd></div>
     </dl></div>
     <p>医疗管理部门：</p>
     <p>经慎重考虑，我决定辞去能力调适诊所药剂师一职。今后，我希望由自己决定如何行医，也希望患者能自己选择接受怎样的治疗。</p>
     <p>离岗前，我会逐一核对在诊患者的病历、处方和复诊安排，清点药剂与留样，按规定办理工作交接。恳请批准。</p>
     <footer>申请人　<span class="staff-name"></span></footer>`;
    manage.querySelector('img').src=adultPhoto();
    manage.querySelectorAll('.staff-name').forEach(el=>el.textContent=GameState.pharmacistName||'药剂师');
    root.append(ComputerScene.personnelFile(manage,button('提交辞职申请',async()=>{
     if(manage.dataset.submitted)return;manage.dataset.submitted='true';
     if(!inHistoryReplay){state.resigned=true;save()}
     const ready=Promise.all([PixelArt.prepare(newClinic),PixelArt.prepare(plaque)]);
     await SceneCurtain.title('半年后',async()=>{await ready;to('newClinic')},{ending:true});
    })));break;
   }
   case 'newClinic':{
    bg(newClinic);
    root.append(clinicSign());
    const rows=[['？？？','请问，这里可以看诊吗？'],['player','当然，请进。']];
    const special=!state.legacyCareer&&Chapter4Endings.goodCount(state.endings)===0;
    if(special)PixelArt.warm(trialClinic);
    if(special)rows.push(['？？？','您之前有治疗怪物的经验吗？'],['player','……有一点。']);
    speak(rows,special?'trialSign':'final');break;
   }
   case 'trialSign':{
    bg(trialClinic);
    PixelArt.prepare(trialClinic).then(()=>{if(state.step==='c4-trialSign')later(6000,()=>to('final'))});break;
   }
   case 'investigation':
    departmentMail('关于永久调适治疗结果的调查通知',
     '<p>近期复查发现，你负责的下列永久调适治疗记录出现不可逆的能力损伤及持续性身体异常。</p><p class="investigation-visits">'+state.endings.permanentRounds.map(n=>'<strong>'+ThirdChapterVisits[n].name+'</strong>　就诊日期　'+VisitRecords.dates[n]).join('<br>')+'</p><p>经调查，相关药剂由你负责配制并确认给药。</p><p>按照诊疗管理规定，药剂师应对最终给药决定及患者后续治疗结果承担相应责任。</p><p>现决定撤销你的药剂师执业资格，并终止你在本诊所的工作。</p>',
     ()=>speak([['player','等等……'],['player','这不是他们批准的方案吗？']],'revoked'));break;
   case 'revoked':{
    const file=document.createElement('article');file.className='staff-verdict';
    file.innerHTML=`<header><h1>工作人员档案</h1><span>医疗管理部门</span></header>
     <section><figure><img alt="工作人员证件照"><figcaption></figcaption></figure>
      <dl><div><dt>工作人员编号</dt><dd>STIN20213303</dd></div>
       <div><dt>原身份</dt><dd>Patient #000</dd></div>
       <div><dt>原种族</dt><dd>吸血鬼</dd></div>
       <div><dt>身份重建</dt><dd>已完成</dd></div>
       <div><dt>记忆处理</dt><dd>已完成</dd></div></dl>
     </section><footer>工作状态<strong>执业资格已撤销</strong></footer>`;
    file.querySelector('img').src=adultPhoto();
    file.querySelector('figcaption').textContent=GameState.pharmacistName||'药剂师';
    root.append(ComputerScene.personnelFile(file,button('继续',()=>to('final'))));break;
   }
   case 'final':{
    root.classList.add('c4-black-end');ClinicMap.hide();
    const end=state.endings||results();
    const trial=!state.legacyCareer&&end.career==='new'&&!Chapter4Endings.goodCount(end);
    const title=end.career==='revoked'?'零号的继承者':trial?'试营业':'新的开始';
    const card=document.createElement('div');card.className='c4-credits';
    card.dataset.career=end.career;
    const room=new Image();room.alt='';
    room.src=end.career==='revoked'?art:trial?trialClinic:newClinic;
    let backdrop=room;
    if(!trial&&end.career==='new'){
     backdrop=document.createElement('div');
     backdrop.className='ending-interior';
     backdrop.append(room,clinicSign());
    }
    backdrop.classList.add('ending-scene');
    root.append(backdrop);
    card.innerHTML='<p>'+(trial?'特殊结局':'结局')+'</p><h1>'+title+'</h1>';
    const outcomes=document.createElement('div');outcomes.className='ending-outcomes';
    for(const key of ['vitra','nox']){
     const item=document.createElement('span');
     item.textContent=Chapter4Endings.caption(key,end);outcomes.append(item);
    }
    card.append(outcomes);
    const preview=GameState.mode==='explore'&&['trial','endings'].includes(new URLSearchParams(location.search).get('demo'));
    const unlock=trial&&!inHistoryReplay&&(preview||!Chapter4Endings.achieved());
    const duration=unlock?12000:9200;
    if(unlock){
     // Reserve the space before the title fades in so the two outcomes never shift.
     const reward=Chapter4Endings.rewardNotice();
     card.append(reward);
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
     later(reduced?0:duration*.57,()=>{reward.classList.add('revealed');HorrorScore.cue('done')});
    }
    for(const el of [backdrop,card])el.style.setProperty('--ending-duration',duration+'ms');
    root.append(card);HorrorScore.cue(end.career==='revoked'?'erase':'ending');
    later(duration,()=>{
     if(inHistoryReplay){JournalReplay.exit();return}
     if(preview){location.replace('?mode=explore&demo=endings');return}
     if(Chapter4Endings.record('career',end))location.reload();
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
 return {render,interlude,basementArt:art,restoreItems,titleFor,results,openEndings,docs,crossWall,sampleCard};
})();

window.addEventListener('narrative:line',({detail})=>{
 const lens=document.querySelector('.terminal-approach');
 if(!lens||detail.role!=='终端')return;
 const first=detail.text.includes('持续识别');
 // Commit the starting distance even when the first line follows mounting immediately.
 lens.getBoundingClientRect();
 lens.dataset.distance=first?'wake':detail.id.endsWith('-2')?'closer':'near';
 // Leave two seconds after the recorded prompt. A manual advance cancels this page's turn.
 GameClock.setTimeout(()=>{
  const dialogue=document.querySelector('#dialogue');
  if(lens.isConnected&&Chapter3.step==='c4-recognition'&&dialogue.dataset.entry===detail.id&&NarrativeDialogue.active)NarrativeDialogue.next();
 },(first?3940:1440)+2000);
});
window.TerminalVoice=(()=>{let voice=null,resume=false;function stop(){voice?.pause();voice=null;resume=false}const file=key=>'chapter2-art/terminal-'+key+(ClinicLanguage.en?'-en':'')+'.wav';function play(key){stop();voice=new Audio(file(key));voice.volume=ChapterAudio.level('sfx')*.7;voice.play().catch(()=>{});return voice}window.addEventListener('narrative:line',e=>{stop();if(e.detail.role==='终端')play(e.detail.text.includes('持续识别')?'recognize':'closer')});window.addEventListener('game:pause',e=>{if(e.detail.paused){resume=!!voice&&!voice.paused;voice?.pause()}else if(resume){resume=false;voice?.play().catch(()=>{})}});window.addEventListener('volume:sfx',()=>{if(voice)voice.volume=ChapterAudio.level('sfx')*.7});window.addEventListener('pagehide',stop);return {file,play,stop};})();
