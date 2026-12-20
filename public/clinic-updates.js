// Shared appointment, dated medical history and close-up presentation.
window.VisitRecords=(()=>{
 const dates={1:'2026年10月14日 09:20',2:'2026年10月15日 14:15',3:'2026年10月18日 11:10',4:'2026年10月19日 15:40',5:'2026年10月23日 09:35',6:'2026年10月24日 13:50',7:'2026年10月29日 10:25',8:'2026年10月29日 16:05'};
 const name=n=>n%2?'Vitra':'Nox';
 const label=n=>name(n)+' 病历 · '+dates[n].split(' ')[0].split('年')[1];
 const sampleLabel=(round,patient=name(round))=>(dates[round]?.split(' ')[0]||'日期不详')+' · '+patient+'留样';
 function samples(){return window.Chapter3?.active?Chapter3.allSamples():[GameState.sample,window.Chapter2?.dose].filter(Boolean)}
 function historical(n){if(n===1&&GameState.sample)return PatientReport.create();const dose=samples().find(x=>x.round===n),who=name(n),v=n>2?ThirdChapterVisits[n]:null,sections=[];
  if(n===2)sections.push({title:'患者自述',text:'对呀！我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。',quote:true});
  if(dose)sections.push({title:'处方',text:dose.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')},{title:'官方和谐指数',text:dose.harmony+' / 100。'+(n>=7?FinalTreatment.evaluation(dose):dose.medicine==='stabilizer'?'能力波动预计改善。':'能力强度预计降低。')});
  return PatientReport.visit({name:who,species:n%2?'美杜莎':'幽灵',portrait:v?.portrait||(n%2?'assets/pixel-unified-v1/vitra-neutral.png':'assets/chapter2/nox.png'),time:dates[n],symptoms:v?v.symptoms.join('；')+'。':n===1?'非自主石化；事故后精神紧张。':'非自主穿墙；外部机械振动引起身体不稳。',sections});
 }
 function attach(content,currentRound){
  const currentNode=content.querySelector('.visit-note'),available=[...new Set([...samples().map(x=>x.round),currentRound])].filter(n=>n<=currentRound).sort((a,b)=>a-b);
  function show(n){const page=n===currentRound?currentNode:historical(n);content.replaceChildren(page);content.scrollTop=0;nav(page,n);window.dispatchEvent(new CustomEvent('patient-record-opened',{detail:{round:n,patient:name(n)}}))}
  function nav(page,n){content.backToList=null;page.querySelector('.record-nav')?.remove();const wrap=document.createElement('nav');wrap.className='record-nav';wrap.setAttribute('aria-label','按患者及日期查阅病历');
   const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='record-link';b.textContent=text;b.onclick=e=>{e.stopPropagation();fn()};wrap.append(b);return b};
   available.filter(k=>name(k)===name(n)).forEach(k=>{const b=add(label(k),()=>show(k));b.setAttribute('aria-current',String(k===n));});
   add('其他病历',()=>{content.backToList=()=>{nav(page,n);return true};wrap.replaceChildren();[...new Set(available.map(name))].filter(w=>w!==name(n)).forEach(w=>add(w+'病历',()=>{content.backToList=()=>{nav(page,n);page.querySelector('.record-nav button:last-child').click();return true};wrap.replaceChildren();available.filter(k=>name(k)===w).forEach(k=>add(label(k),()=>show(k)));add('返回当前病历',()=>show(n))}));add('返回当前病历',()=>show(n))});
   page.querySelector('.visit-sign').prepend(wrap);
  }nav(currentNode,currentRound);
 }
 return {dates,label,sampleLabel,attach,historical,samples};
})();
// A pending message is tied to the current story step. Only its read status is saved.
window.VisitAppointment=(()=>{
 const icon=document.createElement('button');
 icon.id='clinic-mail';icon.type='button';
 icon.innerHTML='<svg viewBox="0 0 32 24" shape-rendering="crispEdges" aria-hidden="true">'+
  '<path fill="#362438" d="M1 2h30v1h1v19h-1v1H1v-1H0V3h1z"/>'+
  '<path fill="#bf8b77" d="M2 4h28v17H2z"/><path fill="#f2dbc0" d="M2 5h28v14H2z"/>'+
  '<path fill="#bc917e" d="M2 17h3v-2h3v-2h3v-2h10v2h3v2h3v2h3v2H2z"/>'+
  '<path fill="#fff2d8" d="M2 19h3v-2h3v-2h3v-2h10v2h3v2h3v2h3v1H2z"/>'+
  '<path fill="#906076" d="M2 5h28v3h-3v2h-3v2h-3v2H11v-2H8v-2H5V8H2z"/>'+
  '<path fill="#fffaec" d="M2 4h28v2h-3v2h-3v2h-3v2H11v-2H8V8H5V6H2z"/>'+
  '<path fill="#913b4f" d="M14 11h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#ffba84" d="M14 12h3v1h-2v1h-1z"/></svg><b aria-hidden="true">1</b>';
 document.querySelector('#inventory-hud').prepend(icon);
 let pending=null,lastLetter=null;
 const welcome=()=>GameState.stage==='email'&&!GameState.flags.guideCollected;
 // 报到时，工作流程通知先在桌上的电脑查收，再收录到随身邮箱。
 const waitingForDesk=()=>welcome()&&!GameState.flags.emailOpened&&!GameState.flags.workGuideRead;
 function sync(){
  const unread=!!pending&&GameState.flags.lastReadLetter!==pending.id;
  icon.classList.toggle('unread',unread);
  icon.setAttribute('aria-label',unread?'收到一封新邮件，点击查看':'查看邮件');
  icon.title=unread?'收到一封新邮件':'邮件';
 }
 function clear(){pending=null;sync()}
 function open(){
  // The envelope stays next to the bag. Do not stack mail over another live task.
  if(GameClock.paused||ComputerScene.active||StoryPrompt.active||InventoryUI.readerActive||UI.modal.open||NarrativeDialogue.active||
    Dispensary.active||CabinetScene.active||RegisterScene.active||ClinicMap.visiting||document.querySelector('.story-transition,dialog[open]'))return;
  InventoryUI.close();
  if(waitingForDesk()){ComputerScene.browse('inbox');return}
  if(welcome()){ComputerScene.open('mail');return}
  if(!pending){
   // Reopening a read message must never restart a consultation or trigger a story checkpoint.
   const id=GameState.flags.lastReadLetter;
   const previous=lastLetter&&lastLetter.id===id?lastLetter:
    /^visit-[3-8]$/.test(id)?appointment(Number(id.slice(6))):id==='permanent'?Chapter3.permanentMail():null;
   if(previous)ComputerScene.openLetter({...previous,action:'返回'});
   else if(GameState.flags.guideCollected){
    if(Chapter2.active||Chapter3.active)ComputerScene.browse('mail');
    else ComputerScene.open('mail');
   }
   else ItemNotice.showMail('暂时没有新邮件。');
   return;
  }
  ComputerScene.openLetter(takeLetter());
  window.dispatchEvent(new Event('statechange'));
 }
 function takeLetter(){
  const message=pending;
  ItemNotice.dismissMail();
  const {id,title,sender,subject,html}=message;
  if(id.startsWith('visit-'))GameState.flags.lastVisitLetter=id;
  lastLetter={id,title,sender,subject,html};GameState.flags.lastReadLetter=id;sync();
  return {...message,accept(){
   if(message!==pending)return;
   clear();message.accept();
  }};
 }
 function notify(id,letter,accept,action='继续',{brief=false}={}){
  pending={id,...letter,accept,action};sync();PixelArt.prepare('assets/computer-lock-000.png','low');
  if(icon.classList.contains('unread')){ClinicAudio.mail();ItemNotice.showMail((!brief&&id.startsWith('visit-')?letter.subject.split(' · ')[0]+' 复诊预约　':'')+'收到一封新邮件。')}
 }
 function appointment(round){
  const {name:patient,kind:species,portrait}=ThirdChapterVisits[round];
  const [date,time]=VisitRecords.dates[round].split(' ');
  return {title:'复诊预约',sender:'能力调适诊所',subject:patient+' · 复诊预约',
   html:'<div class="visit-body appointment-body">'+PatientReport.patientFigure(patient,species,portrait).outerHTML+
   '<div class="visit-details"><p>药剂师，您好！</p><p>您有一位患者预约了复诊，请提前做好接诊准备。</p>'+
   '<dl class="mail-visit"><div><dt>就诊日期</dt><dd>'+date+'</dd></div><div><dt>预约时间</dt><dd>'+time+'</dd></div></dl></div></div>'
  };
 }
 // Only an outstanding invitation carries the live, single-use consultation action.
 const awaitingVisit=()=>pending?.id.startsWith('visit-')===true;
 // Rebuild old letters from the script, never save callbacks or HTML in a checkpoint.
 function inbox(){
  const messages=[];
  const current=window.Chapter3?.active?Chapter3.round:2;
  const last=Math.min(8,Math.max(current,Number(GameState.flags.lastVisitLetter?.split('-')[1])||0));
  for(let r=3;r<=last;r++)messages.push({id:'visit-'+r,...appointment(r)});
  if(window.Chapter3?.active&&Chapter3.mailRead)messages.splice(4,0,{id:'permanent',...Chapter3.permanentMail()});
  if(lastLetter&&lastLetter.id===GameState.flags.lastReadLetter&&!messages.some(m=>m.id===lastLetter.id))messages.push(lastLetter);
  if(pending){
   const i=messages.findIndex(m=>m.id===pending.id);if(i!==-1)messages.splice(i,1);
   messages.push({id:pending.id,title:pending.title,subject:pending.subject,sender:pending.sender,pending:true});
  }
  return messages.reverse();
 }
 function readMessage(message){
  if(message.pending&&pending?.id===message.id){
   const letter=takeLetter();window.dispatchEvent(new Event('statechange'));return letter;
  }
  return {...message,action:'返回收件箱'};
 }
 function deliver(round,accept,options){
  notify('visit-'+round,appointment(round),accept,'准备接诊',options);
 }
 icon.onclick=open;
 window.addEventListener('chapter:stage',sync);window.addEventListener('computer-mail-opened',sync);sync();
 return {deliver,notify,clear,open,inbox,readMessage,
  get waitingForDesk(){return waitingForDesk()},
  get awaitingVisit(){return awaitingVisit()},
  get hasVisit(){return awaitingVisit()||/^visit-[3-8]$/.test(GameState.flags.lastVisitLetter||GameState.flags.lastReadLetter)},
  get unreadVisit(){return awaitingVisit()&&pending.id!==GameState.flags.lastReadLetter},
  permanent:()=>pending?.id==='permanent'?takeLetter():null};
})();
window.PatientEmotion=(()=>{
 // 按剧本中两条初诊用药分支、后续问诊和各处方的患者台词顺序排练。
 // 三段式提示在转折词真正显示时才换表情，快进和手动展开也走同一处。
 const beats=new Map();
 function visit(round,arrival,stable,suppress,ordinary=[]){
  const script=ThirdChapterVisits[round];
  const record=(lines,faces)=>lines.forEach((text,i)=>beats.set(text,faces[i]));
  const answers=rows=>(rows||[]).filter(([actor])=>actor===script.name).map(([,text])=>text);
  record([...script.intro[0],...answers(script.intro.slice(1))],arrival);
  record(answers(script.stable),stable);record(answers(script.suppress),suppress);record(answers(script.ordinary),ordinary);
 }
 visit(3,[['neutral','但我还没有','worried'],['neutral','但感觉','worried'],'sad','worried'],['neutral'],['neutral']);
 visit(4,[['happy','不过工作','worried'],['neutral','但有时候','worried'],'worried'],['neutral'],['sad']);
 visit(5,[['happy','但还没有','neutral'],['neutral','可我的蛇','sad'],'worried'],['neutral'],['neutral']);
 visit(6,[['happy','但是工作','neutral'],['happy','可是我','worried'],'worried','sad'],['happy'],['sad']);
 visit(7,[['happy','但……','worried'],['neutral','可是我的','sad'],'worried'],['happy'],['worried','neutral'],['neutral']);
 visit(8,['happy','sad','worried'],['neutral','happy'],['worried','sad'],['worried','neutral']);
 // 第二章的治疗和复诊之外的独立对白。
 function cue(text){
  if(beats.has(text))return beats.get(text);
  if(text.startsWith('太好了，这样'))return 'happy';
  if(/^(我一听到机器|对呀！我上次|对了，药剂师|希望至少|好的……)/.test(text))return 'worried';
  return 'neutral';
 }
 function mood(text=''){const face=cue(text);return Array.isArray(face)?face[0]:face}
 const sprites=new WeakMap(),readySprites=new Map();
 function readySprite(source){
  if(!readySprites.has(source)){const asset=new Image();asset.src=source;readySprites.set(source,asset.decode().then(()=>asset.src).catch(error=>{readySprites.delete(source);throw error}))}
  return readySprites.get(source);
 }
 function wounded(alt){
  const slot=document.createElement('span'),body=new Image(),tie=new Image();
  body.src=tie.src='chapter2-art/nox-wound.png';
  body.alt=alt;tie.alt='';body.className='nox-body';tie.className='nox-tie';
  slot.className='nox-wound-pose';slot.append(body,tie);return slot;
 }
 // 白边和点击区改用人物自己的坐标。只有一份悬浮动画，暂停和换步骤都不脱节。
 function bindWound(slot,button,svg){
  if(!slot)return;
  const [x,y,w,h]=SceneTrace.extras.wound.rect;
  const left=1672*.437,top=941*.372,width=1672*.153,height=941*.28;
  svg.setAttribute('viewBox',[left,top,width,height].join(' '));
  Object.assign(button.style,{left:(x+w/2-left)*100/width+'%',top:(y+h/2-top)*100/height+'%',width:w*100/width+'%',height:h*100/height+'%'});
  slot.append(svg,button);
 }
 function faceAsset(wound,face){
  return face==='happy'?(wound?'chapter2-art/nox-wound-smiling-full.png':'chapter2-art/nox-smiling-full.png')
   :['sad','worried'].includes(face)?(wound?'seaside/nox-wound-worried.png':'seaside/nox-worried.png')
   :wound?'chapter2-art/nox-wound.png':'assets/chapter2/nox.png';
 }
 function warmNox(wound,face){return readySprite(faceAsset(wound,face)).catch(()=>{})}
 async function nox(slot,text,override){
  if(!slot||slot.matches('.at-door'))return;
  if(slot.matches('.through-wall')){
   // 穿墙镜头一直保持侧面。道歉时微微低头，询问隔间时抬头。
   slot.dataset.mood=text.startsWith('题外话')?'curious':'worried';return;
  }
  const img=slot.querySelector('.nox-body')||slot,tie=slot.querySelector('.nox-tie');
  let sprite=sprites.get(img);
  if(!sprite){sprite={version:0};sprites.set(img,sprite);slot.style.visibility='hidden'}
  const version=++sprite.version,face=override||mood(text),wound=!!tie;
  const asset=faceAsset(wound,face);
  try{
   const source=await readySprite(asset);
   if(sprite.version!==version||!img.isConnected)return;
   slot.dataset.mood=face;
   if(img.src!==source){img.src=source;if(tie)tie.src=source}
  }catch{ /* 缺图时保留上一个完整姿态。 */ }
  finally{if(sprite.version===version)slot.style.removeProperty('visibility')}
 }
 // 保留原挂号单的一色印章轮廓，眉眼、嘴角跟随当前立绘。
 const seals={
  Nox:{
   body:'M41 5q4-3 2-5 6 6 0 10 16 7 12 26l7 4q-10 7-22 4C11 44 10 30 15 19Q21 6 41 5Z',
   tie:'M26 37q9 4 16 0l-6 4 2 6-4 2-4-2 2-6Z',
   neutral:'M27 20v5m14-5v5M30 30q2 4 4 0q2 4 4 0',
   happy:'M23 24q4-8 8 0M37 24q4-8 8 0M29 29q5 8 10 0',
   curious:'M27 21v5m14-5v5M24 17l5-2M32 31h4',
   worried:'M27 22v5m14-5v5M31 33q3-5 6 0M23 18l5-2m11 0 5 2',
   sad:'M23 23q4 5 8 0M37 23q4 5 8 0M30 33q4-6 8 0M22 19l6-3M40 16l6 3'
  },
  Vitra:{
   body:'M15 43q8-12 14-6 8 8 14 1 4-5-5-6C10 31 16 6 35 6q15-8 23 6c8 14-12 19-16 13q-5-5-10 1m11 3q20 2 12 12-7 8-27 4',
   neutral:'M39 11v5m11-5v5M43 20q2 2 5 0',
   happy:'M35 15q3-6 6 0M48 15q3-6 6 0M41 19q4 6 8 0M16 10Q9 8 9 4m6 15-9 1',
   worried:'M38 14v3M51 14v3M42 22q3-4 6 0M35 11l5-2M49 9l5 2',
   sad:'M35 14q3 5 7 0M47 14q4 5 7 0M42 22q3-4 6 0M35 11l5-2M49 9l5 2',
   pointing:'M39 11v5m11-5v5M45 23q2 3 8 3m-2-2 3 4M16 10Q9 8 9 4m6 15-9 1'
  }
 };
 function stamp(role){
  const speaker=document.querySelector('#conversation-speaker'),data=seals[role];
  if(!speaker||!data||document.querySelector('#dialogue').dataset.voice!==role)return;
  const actor=document.querySelector(role==='Nox'?'.ch3-nox,.ch2-ghost':'#vitra-seated');
  const face=actor?.dataset.mood||(actor?.matches('.at-door')?'worried':'neutral');
  let mark=speaker.querySelector('.cast-stamp');
  if(!mark){
   speaker.insertAdjacentHTML('afterbegin','<svg class="cast-stamp" viewBox="0 0 74 50" fill="none" stroke="#ad4934" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+data.body+'"/>'+(data.tie?'<path fill="#ad4934" stroke="none" d="'+data.tie+'"/>':'')+'<path/></svg>');
   mark=speaker.querySelector('.cast-stamp');
  }
  mark.lastElementChild.setAttribute('d',data[face]||data.neutral);
  mark.dataset.mood=face;
 }
 let turn;
 window.addEventListener('narrative:line',({detail})=>{
  turn?.disconnect();
  if(!['Vitra','Nox'].includes(detail.role))return;
  stamp(detail.role);
  const beat=cue(detail.text);
  if(!Array.isArray(beat))return;
  const [,word,after]=beat,line=document.querySelector('#conversation-line');
  if(detail.role==='Vitra')Encounter.warmPose(after);
  turn=new MutationObserver(async ()=>{
   // English clauses can change order. Keep the original cue's relative timing.
   if(ClinicLanguage.en){
    const fraction=(detail.text.indexOf(word)+word.length)/detail.text.length;
    if(line.textContent.length<Math.floor(fraction*NarrativeDialogue.text.length))return;
   }else if(!line.textContent.includes(word))return;
   turn.disconnect();
   if(!NarrativeDialogue.active||document.querySelector('#dialogue').dataset.entry!==detail.id)return;
   if(detail.role==='Vitra')await Encounter.pose(after);
   else await nox(document.querySelector('.ch3-nox,.ch2-ghost.seated'),detail.text,after);
   if(document.querySelector('#dialogue').dataset.entry===detail.id)stamp(detail.role);
  });
  turn.observe(line,{childList:true});
 });
 return {mood,nox,wounded,bindWound,warmNox};
})();
window.WoundView={open(done){
 const dialog=document.createElement('dialog');
 dialog.className='wound-closeup wound-loupe';dialog.setAttribute('aria-label','放大查看 Nox 的伤口');
 dialog.innerHTML='<div class="nox-glass"><div><img alt="Nox 身体右侧的伤口"></div></div><button class="ch2-button">放下放大镜</button>';
 const lens=dialog.querySelector('.nox-glass'),close=dialog.querySelector('button');
 let patient=document.querySelector('#chapter-three .nox-wound-pose');
 if(!patient){patient=PatientEmotion.wounded('Nox');patient.classList.add('loupe-preview');dialog.prepend(patient)}
 const body=patient.querySelector('.nox-body'),sample=lens.querySelector('img');
 sample.src=body.src;
 function position(){
  const box=body.getBoundingClientRect(),frame=dialog.getBoundingClientRect();
  const ratio=(body.naturalWidth||324)/(body.naturalHeight||357);
  const w=Math.min(box.width,box.height*ratio),h=w/ratio;
  // 原图的伤处在左侧，诊室内水平翻转。取 contain 后的有效图框，不包含空白。
  const x=box.left-frame.left+box.width/2+w*.265,y=box.top-frame.top+box.height/2+h*.135;
  const size=Math.min(Math.max(90,h*.63),frame.height*.31,frame.width*.34);
  const offset=Math.max(size*.12,(size-h*.65)*.52);
  Object.assign(lens.style,{left:x+offset+'px',top:y+offset*.75+'px',width:size+'px',height:size+'px'});
 }
 function finish(){
  if(!dialog.isConnected)return;
  resize.disconnect();window.removeEventListener('resize',position);dialog.close();dialog.remove();done();
 }
 const resize=new ResizeObserver(position);
 close.onclick=finish;dialog.oncancel=e=>{e.preventDefault();finish()};
 document.body.append(dialog);SceneTask.hide();dialog.showModal();position();
 resize.observe(dialog);resize.observe(body);window.addEventListener('resize',position);sample.onload=position;
}};
