// Shared appointment, dated medical history and close-up presentation.
window.VisitRecords=(()=>{
 const dates={1:'2026年10月14日 09:20',2:'2026年10月15日 09:40',3:'2026年10月18日 10:00',4:'2026年10月19日 09:30',5:'2026年10月23日 10:00',6:'2026年10月24日 09:30',7:'2026年10月29日 10:00',8:'2026年10月29日 14:00'};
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
window.VisitAppointment=(()=>{
 function notification(openLetter){
  const note=document.createElement('div');
  note.className='appointment-incoming';
  note.innerHTML='<button type="button" aria-label="打开预约通知"><svg class="appointment-envelope" viewBox="0 0 24 18" shape-rendering="crispEdges" aria-hidden="true"><path fill="#503843" d="M0 0h24v18H0z"/><path fill="#d9a875" d="M2 2h20v14H2z"/><path fill="#ffe6b3" d="M2 2h20v2h-3v2h-3v2h-3v2h-2V8H8V6H5V4H2z"/><path fill="#805668" d="M2 4h3v2H2zm3 2h3v2H5zm3 2h8v2H8zm8-2h3v2h-3zm3-2h3v2h-3zM2 13h3v2H2zm3-2h3v2H5zm11 0h3v2h-3zm3 2h3v2h-3z"/><path fill="#993e4d" d="M10 8h4v1h1v4h-1v1h-4v-1H9V9h1z"/><path fill="#f1a879" d="M10 9h3v1h-3z"/></svg><span><small>能力调适诊所</small>新的复诊预约</span><b aria-hidden="true">›</b></button>';
  note.querySelector('button').onclick=event=>{if(!GameClock.paused){event.currentTarget.disabled=true;openLetter()}};
  return note;
 }
 function card(round,accept){
  const el=document.createElement('article');
  el.className='visit-appointment';
  el.setAttribute('aria-label','复诊预约卡');
  el.innerHTML='<header><i class="appointment-cross" aria-hidden="true"></i>能力调适诊所</header><section><h1></h1><strong></strong><dl><div><dt>就诊日期</dt><dd></dd></div><div><dt>预约时间</dt><dd></dd></div></dl><button type="button" aria-label="准备接诊">准备接诊 <span aria-hidden="true">→</span></button></section>';
  el.querySelector('h1').textContent=['第一次复诊','第二次复诊','第三次复诊'][Math.floor((round-3)/2)];
  el.querySelector('strong').textContent=round%2?'Vitra':'Nox';
  const [date,time]=VisitRecords.dates[round].split(' ');
  const fields=el.querySelectorAll('dd');fields[0].textContent=date;fields[1].textContent=time;
  el.querySelector('button').onclick=e=>{if(!GameClock.paused){e.currentTarget.disabled=true;accept()}};
  return el;
 }
 function deliver(root,round,accept){
  const incoming=notification(()=>{
   const letter=card(round,accept);
   incoming.replaceWith(letter);
   letter.querySelector('button').focus({preventScroll:true});
  });
  root.append(incoming);
 }
 return {card,notification,deliver};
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
