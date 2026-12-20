window.DialogueJournal = (() => {
 let entries=[],seen=new Set(),ownsPause=false,previousFocus=null;
 const dialog=document.createElement('dialog');
 dialog.id='dialogue-journal';
 dialog.setAttribute('aria-labelledby','journal-title');
 dialog.innerHTML='<div class="journal-paper"><header><h1 id="journal-title">历史回顾</h1><button type="button" aria-label="关闭历史回顾">关闭 ×</button></header><div class="journal-scroll" tabindex="0"><ol></ol></div></div>';
 document.body.append(dialog);
 const list=dialog.querySelector('ol'),scroll=dialog.querySelector('.journal-scroll');

 let serial=0;
 function record({id,speaker,text,kind='line'}){
  if(!text||!speaker||GameState.restoring)return;
  const key=id||speaker+'|'+text;
  if(seen.has(key))return;
  // UI operations still trigger autosave, without storing a replay snapshot for each click.
  // The name marker is used by the save picker to distinguish a chosen name from the default.
  const changed=kind==='line'||kind==='notice'||id==='named';
  if(changed){
   seen.add(key);
   const entry={id:key,speaker,text,kind};
   if(kind!=='notice')entry.at=JournalReplay.capture();
   entries.push(entry);
  }
  window.dispatchEvent(new CustomEvent('journal:record',{detail:{changed}}));
 }
 function eventId(){return 'event-'+(++serial)}
 function action(text,id){record({id:id||eventId(),speaker:'player',text,kind:'action'})}
 function notice(text){
  const last=entries.at(-1);
  if(last?.kind==='notice'&&last.text===text)return;
  record({id:eventId(),speaker:'系统提示',text,kind:'notice'});
 }
 const itemLabels={opening:ClinicHistory.title,badge:'药剂师工作证',current_guide:'现行调适指南',medicine_register:'药剂登记表',manual:'药方',vitra_report:'Vitra 的纸质病历',old_guide:'旧指南'};
 function acquisition(item){return {id:item.id==='pending_dose'?eventId():'obtained-'+item.id,speaker:'player',kind:'action',text:'获得了「'+(itemLabels[item.id]||item.name)+'」。'}}
 // Old checkpoints contain progress flags. Only reconstruct lines known to have played.
 function legacy(save){
  const rows=ClinicHistory.captions.map(({id,speaker,text})=>({id,speaker,text}));
  const player=(id,text)=>rows.push({id,speaker:'player',text});
  player('clinic-arrival','这就是我要负责的诊所？看起来已经很久没有人来过了。');
  if(save.flags.vitraInterviewComplete){
   for(const {id,speaker,text} of EncounterScript)if(text)rows.push({id,speaker,text});
  }
  if(save.flags.symptomsRead&&save.stage!=='diagnosis')
   player('diagnosis-thought','她的石化能力还不稳定，而且这次事故让她很紧张。我得把两个问题都考虑进去。');
  if(save.flags.treatmentComplete&&save.sample){
   const medicine=save.sample.medicine;
   for(const [index,line] of FollowupScript.treatment[medicine].entries())
    rows.push({id:'treatment-'+medicine+'-'+index,speaker:line.speaker,text:line.text});
  }
  if(save.flags.cabinetSeen)player('cabinet-locked','柜子怎么还锁着？');
  if(save.flags.reportFiled)player('old-guide-discovery','咦？这里还有一本指南？');
  if(save.flags.oldGuideCollected)player('recipe-note','原来柜里那瓶适应原料要用 2 mL。登记表早就写了它的作用，却一直没有给我配制方法。');
  return rows;
 }
 function fromSave(save){
  const initial=Array.isArray(save.journal)?save.journal:legacy(save);
  const rows=initial.filter(r=>r&&typeof r.id==='string'&&typeof r.speaker==='string'&&typeof r.text==='string')
   .flatMap(row=>{
    if(row.id==='ch3-3-missingBody-2'&&row.text.includes('这次复诊的同一份留样'))
     return [{...row,text:row.text.replace('这次复诊的同一份留样',' 10 月 14 日初诊的同一份留样')}];
    if(row.id==='door-question'){
     const question=EncounterScript.find(e=>e.id==='door-question');
     const eyes=EncounterScript.find(e=>e.id==='door-eyes');
     const line={...row,speaker:question.speaker,text:question.text};
     return row.text.includes(eyes.text)?[line,{...eyes}]:[line];
    }
    if(row.id.includes('-c4-memory-3')&&row.text.includes('2、3、9'))return [{...row,text:'那只药瓶上有三个符号……我喝了下去。'}];
    if(row.id==='ch3-floor-note-0'&&row.text.includes('把挡路的杂物'))return [{...row,text:'杂物好像把前往通道的路挡住了，先把杂物移到两边吧。'}];
    if(row.id.includes('-c4-sample-')&&/239|这就是零号当时喝下的药/.test(row.text))return [{...row,text:row.text.includes('档案柜')?'（档案柜的密码……）':'（抑制、舒缓、冷却……这是000号当时喝下的药？）'}];
    if(row.id.startsWith('opening-'))return [{...row,speaker:ClinicHistory.title}];
    if(row.kind==='action'||row.kind==='notice')
     return [{...row,text:(row.kind==='notice'?HintText.savedPrompt(row.text):row.text).replace(/诊所历史(?=」| · |已收录至背包)/,ClinicHistory.title)}];
    return [row];
   });
  if(save.historyVersion===2)return rows;
  // Only add milestones attested by the old checkpoint. Its individual inputs were never stored.
  function insert(entry,before){
   if(rows.some(row=>row.id===entry.id))return;
   const index=before?rows.findIndex(row=>row.id===before):-1;
   rows.splice(index<0?rows.length:index,0,entry);
  }
  const f=save.flags||{};
  if(f.introComplete)insert(acquisition({id:'opening'}),'clinic-arrival');
  if(save.name)insert(acquisition({id:'badge'}),'clinic-arrival');
  for(const [flag,id] of [['guideCollected','current_guide'],['registerCollected','medicine_register'],['basicRead','manual']])
   if(f[flag])insert(acquisition({id}),'door-question');
  if(save.sample)insert({id:'dose-first',kind:'action',speaker:'player',text:'给 Vitra 使用了'+(save.sample.medicine==='stabilizer'?'稳定药':'抑制药')+'。'},'treatment-'+save.sample.medicine+'-0');
  if(f.reportCollected)insert(acquisition({id:'vitra_report'}),'cabinet-locked');
  if(f.reportFiled)insert({id:'filed-vitra',kind:'action',speaker:'player',text:'归档了 Vitra 的纸质病历。'},'old-guide-discovery');
  if(f.oldGuideCollected){
   insert({id:'unlock-adaptation',kind:'action',speaker:'player',text:'将「适应」收进了背包中的药方。'});
   insert(acquisition({id:'old_guide'}));
  }
  return rows;
 }
 function restore(save){
  entries=fromSave(save);seen=new Set(entries.map(r=>r.id));serial=0;
  for(const row of entries)if(/^event-\d+$/.test(row.id))serial=Math.max(serial,Number(row.id.slice(6)));
 }
 function reset(){entries=[];seen.clear();serial=0}
 function open(save=null){
  if(inHistoryReplay){JournalReplay.exit();return}
  if(dialog.open)return;
  const rows=save?fromSave(save):entries,name=save?.name||GameState.pharmacistName||'药剂师';
  previousFocus=document.activeElement;
  ownsPause=!GameClock.paused&&!document.body.classList.contains('history-showing');
  if(ownsPause)GameClock.pause();
  list.replaceChildren();
  // Keep original row indices for restoring earlier saves and inferring replay checkpoints.
  const shown=new Set();
  for(const [index,row] of rows.entries()){
   const tip=row.kind==='notice'||row.speaker==='诊所提示'||row.id.startsWith('ch2-hint-');
   // 旧存档只隐藏这条收录提示，保留回放索引。
   if(tip&&row.text==='工作人员档案已放入背包')continue;
   if(!tip&&((row.kind&&row.kind!=='line')||/^(?:event-\d+$|obtained-)/.test(row.id)))continue;
   const key=row.speaker+'|'+row.text.replace(/\s+/g,'');
   if(!tip&&shown.has(key))continue;
   shown.add(key);
   const li=document.createElement('li'),label=document.createElement('b'),message=document.createElement('span');
   if(tip){
    li.dataset.kind='notice';label.textContent='系统提示';message.textContent=row.text;
    li.append(label,message);list.append(li);continue;
   }
   li.dataset.kind=row.kind||'line';
   label.textContent=row.speaker==='Vitra'?'Vitra（美杜莎）':NarrativeDialogue.speakerName(row,name);
   message.textContent=NarrativeDialogue.format(row);
   const jump=document.createElement('button');jump.type='button';jump.className='journal-jump';
   const arrow=document.createElement('small');arrow.textContent='继续 ▸';arrow.setAttribute('aria-hidden','true');
   const words=document.createElement('span');words.append(label,document.createTextNode('：'),message);
   jump.append(words,arrow);jump.title='从这条记录继续游戏，替换当前自动进度';
   jump.onclick=()=>JournalReplay.open(rows,index,name,save);
   li.append(jump);list.append(li);
  }
  if(!shown.size){const li=document.createElement('li');li.textContent='还没有剧情记录。';list.append(li)}
  let note=dialog.querySelector('.journal-resume-notice');
  if(!note){
   note=document.createElement('p');note.className='journal-resume-notice';
   note.textContent='选择对话后将从该处继续，当前自动进度会更新。手动存档保留。';
   list.before(note);
  }
  dialog.showModal();dialog.querySelector('button').focus({preventScroll:true});
  scroll.scrollTop=scroll.scrollHeight;
 }
 function close(){
  if(!dialog.open)return;
  dialog.close();
  if(ownsPause){ownsPause=false;GameClock.resume()}
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
 dialog.querySelector('button').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
 window.addEventListener('keydown',event=>{
  if(dialog.open&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();if(JournalReplay.active)JournalReplay.close();else close()}
 },true);
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 window.addEventListener('narrative:line',({detail})=>record({id:detail.id,speaker:detail.role,text:detail.text}));
 window.addEventListener('inventory:added',({detail})=>record(acquisition(detail)));
 window.addEventListener('story:prompt',({detail})=>notice(detail.text));
 window.addEventListener('cabinet:codechange',({detail})=>action('把密码锁拨至 '+detail.digits.join('')+'。'));
 return {record,action,notice,has:id=>seen.has(id),restore,reset,open,get active(){return dialog.open},get entries(){return entries.slice()}};
})();
