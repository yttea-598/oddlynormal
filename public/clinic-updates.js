// Shared appointment, dated medical history and close-up presentation.
window.VisitRecords=(()=>{
 const dates={1:'2026年10月14日 09:20',2:'2026年10月15日 14:15',3:'2026年10月18日 11:10',4:'2026年10月19日 15:40',5:'2026年10月23日 09:35',6:'2026年10月24日 13:50',7:'2026年10月29日 10:25',8:'2026年10月29日 16:05'};
 const ordinal=n=>['第一次就诊','第二次就诊','第三次就诊','第四次就诊'][Math.floor((n-1)/2)];
 const name=n=>n%2?'Vitra':'Nox';
 const label=n=>name(n)+' '+ordinal(n);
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
  function nav(page,n){page.querySelector('.record-nav')?.remove();const wrap=document.createElement('nav');wrap.className='record-nav';wrap.setAttribute('aria-label','按患者及日期查阅病历');
   const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='record-link';b.textContent=text;b.onclick=e=>{e.stopPropagation();SceneTask.hide();fn()};wrap.append(b);return b};
   available.filter(k=>name(k)===name(n)).forEach(k=>{const b=add(label(k)+'病历 · '+dates[k].slice(5,12),()=>show(k));b.setAttribute('aria-current',String(k===n));});
   add('其他病历',()=>{wrap.replaceChildren();[...new Set(available.map(name))].filter(w=>w!==name(n)).forEach(w=>add(w+'病历',()=>{wrap.replaceChildren();available.filter(k=>name(k)===w).forEach(k=>add(label(k)+'病历 · '+dates[k],()=>show(k)));add('返回当前病历',()=>show(n))}));add('返回当前病历',()=>show(n))});
   page.querySelector('.visit-sign').prepend(wrap);
  }nav(currentNode,currentRound);
 }
 return {dates,ordinal,label,sampleLabel,attach,historical,samples};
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
 function sync(){
  const unread=pending?GameState.flags.lastReadLetter!==pending.id:welcome()&&!GameState.flags.emailOpened;
  icon.classList.toggle('unread',unread);
  icon.setAttribute('aria-label',unread?'收到一封新邮件，点击查看':'查看邮件');
  icon.title=unread?'收到一封新邮件':'邮件';
 }
 function clear(){pending=null;sync()}
 function open(){
  if(GameClock.paused||ComputerScene.active||StoryPrompt.active||InventoryUI.readerActive||UI.modal.open||NarrativeDialogue.active)return;
  InventoryUI.close();
  if(welcome()){ComputerScene.open('mail');return}
  if(!pending){
   // Reopening a read message must never restart a consultation or trigger a story checkpoint.
   const id=GameState.flags.lastReadLetter;
   const previous=lastLetter&&lastLetter.id===id?lastLetter:
    /^visit-[3-8]$/.test(id)?appointment(Number(id.slice(6))):id==='permanent'?Chapter3.permanentMail():null;
   if(previous)ComputerScene.openLetter({...previous,action:'返回'});
   else if(GameState.flags.guideCollected)ComputerScene.open('mail');
   else ItemNotice.show('暂时没有新邮件。');
   return;
  }
  const message=pending;
  ItemNotice.dismissMail();
  const {id,title,sender,subject,html}=message;
  lastLetter={id,title,sender,subject,html};GameState.flags.lastReadLetter=id;sync();
  ComputerScene.openLetter({...message,accept(){
   if(message!==pending)return;
   clear();message.accept();
  }});
  window.dispatchEvent(new Event('statechange'));
 }
 function notify(id,letter,accept,action='继续'){
  pending={id,...letter,accept,action};sync();PixelArt.prepare('assets/computer-lock-000.png','low');
  if(icon.classList.contains('unread')){ClinicAudio.mail();ItemNotice.show('收到一封新邮件。')}
 }
 function appointment(round){
  const {name:patient,kind}=ThirdChapterVisits[round],visit=kind.split('·').at(-1).trim();
  const [date,time]=VisitRecords.dates[round].split(' ');
  return {title:'复诊预约',sender:'能力调适诊所',subject:patient+' · '+visit,
   html:'<p>药剂师，您好！</p><p>您有一位患者预约了复诊，请提前做好接诊准备。</p>'+
   '<dl class="mail-visit"><div><dt>患者</dt><dd>'+patient+'</dd></div><div><dt>就诊日期</dt><dd>'+date+'</dd></div><div><dt>预约时间</dt><dd>'+time+'</dd></div></dl>'
  };
 }
 function deliver(round,accept){
  notify('visit-'+round,appointment(round),accept,'准备接诊');
 }
 icon.onclick=open;
 window.addEventListener('chapter:stage',sync);window.addEventListener('computer-mail-opened',sync);sync();
 return {deliver,notify,clear,open};
})();
window.PatientEmotion=(()=>{
 function mood(text){if(/不舒服|不太舒服|难受|再次伤到|模糊|不怎么动|看不清|衰退|眼睛.*差/.test(text))return 'sad';if(/小蛇|我的蛇/.test(text))return 'pointing';if(/好的，嘶嘶|好的吧|我明白/.test(text))return 'neutral';if(/太好|好啦|好多了|痊愈|舒服|好控制|好了一些|控制能力了|控制能力|愿意|控制能力了|拥有.*控制/.test(text)&&!/没有|无法|不能/.test(text))return 'happy';if(/疲劳|特别累|模糊|衰退|看不清|不佳|伤口|没有.*能力|不怎么动|眼睛.*差/.test(text))return 'sad';return 'worried'}
 const sprites=new WeakMap(),readySprites=new Map();
 function readySprite(source){
  if(!readySprites.has(source)){const asset=new Image();asset.src=source;readySprites.set(source,asset.decode().then(()=>asset.src).catch(error=>{readySprites.delete(source);throw error}))}
  return readySprites.get(source);
 }
 async function nox(img,text){
  if(!img)return;
  let sprite=sprites.get(img);
  if(!sprite){sprite={source:img.src,version:0};sprites.set(img,sprite)}
  const version=++sprite.version,face=mood(text);img.dataset.mood=face;
  if(face!=='happy'){img.src=sprite.source;return}
  const asset=sprite.source.includes('nox-wound')?'chapter2-art/nox-wound-smiling-full.png':'chapter2-art/nox-smiling-full.png';
  try{const source=await readySprite(asset);if(sprite.version===version&&img.isConnected)img.src=source}
  catch{if(sprite.version===version)img.src=sprite.source}
 }
 return {mood,nox};
})();
window.WoundView={open(done){const d=document.createElement('dialog');d.className='wound-closeup';d.innerHTML='<div class="wound-camera"><img src="chapter2-art/nox-wound.png" alt="Nox 身体轮廓上的伤口，放大查看"></div><button class="ch2-button">返回诊疗室</button>';document.body.append(d);const close=()=>{d.close();d.remove();done()};d.querySelector('button').onclick=close;d.oncancel=e=>{e.preventDefault();close()};SceneTask.hide();d.showModal()}};
