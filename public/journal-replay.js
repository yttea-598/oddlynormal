// Bookmarks describe a live game entry point. The original page stays paused under the rehearsal.
window.JournalReplay=(()=>{
 const labelForReader=()=>document.querySelector('#inventory-reader[open]')?.getAttribute('aria-label');
 function capture(){
  if(inHistoryReplay)return;
  const at={stage:GameState.stage,flags:{...GameState.flags}};
  if(Chapter2.active)at.two=Chapter2.bookmark();
  if(window.Chapter3?.active)at.three=Chapter3.bookmark();
  // 回访不改变剧情。读档回到任务所在房间，避免把只读特写当作任务执行。
  if(window.ClinicMap?.visiting||window.RoomExplore?.reviewing||ComputerScene.readingArchive)return at;
  if(ComputerScene.active)at.computer=ComputerScene.view;
  if(RegisterScene.active)at.register=true;
  if(CabinetScene.active){at.cabinet=CabinetScene.view;at.digits=CabinetScene.digits}
  const bench=Dispensary.bookmark();if(bench)at.bench=bench;
  const reader=labelForReader();if(reader)at.reader=reader;
  if(InventoryUI.active)at.bag=true;
  if(StoryPrompt.active)at.prompt=StoryPrompt.text;
  if(NarrativeDialogue.active)at.line=document.querySelector('#dialogue').dataset.entry;
  else if(Encounter.inspecting)at.line='goggles';
  const guide=document.querySelector('#inventory-reader[open] .archive-book');if(guide)at.guidePage=Number(guide.dataset.page);
  const film=document.querySelector('.history-stage');
  if(film?.dataset.line)at.film=Number(film.dataset.line)-1;
  return at;
 }

 // Earlier saves contain dialogue IDs and a chronological action log, but no per-click puzzle state.
 const secondStages=['arrival','observe','medical','diagnosis','brew','dose','treated','crossing','nextRoom','galleryArrival','frames','secret','entrance','darkness','lamp','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice','done'];
 function legacyBench(rows,index){
  // Actions in old logs include every port rotation and crystal index.
  let b=null;
  for(let k=0;k<=index;k++){
   const {text}=rows[k];
   const mix=text.match(/^开始制备：(稳定|抑制) 3 mL ＋ (舒缓|适应) 2 mL/);
   if(mix){
    const aux=mix[2]==='适应'?8:3,base=mix[1]==='稳定'?1:2;
    b={phase:'pipe',step:0,activeId:aux,tubes:{[base]:{ml:3,ok:true},[aux]:{ml:2,ok:true}},cells:[],crystals:[],turns:0,pending:null,heatResult:''};
    b.cells=(aux===8?SecondPipeBoard:FirstPipeBoard).layout.slice();continue;
   }
   if(!b)continue;
   if(k===index&&/跳过了本轮加热|完成了加热|翻转了冷却盘/.test(text))break;
   if(/关闭了配药柜|决定重新配药|从成品瓶取出|给 (Nox|Vitra) 使用/.test(text)){b=null;continue}
   const second=!!b.tubes[8],board=second?SecondPipeBoard:FirstPipeBoard;
   const rotate=text.match(/^转动第 (\d) 行第 (\d) 列的管道/);
   if(rotate){const i=(Number(rotate[1])-1)*6+Number(rotate[2])-1;b.cells[i]=board.rotate(b.cells[i])}
   if(text==='重置了管道。'){b.step=0;b.phase='pipe';b.cells=board.layout.slice();b.heatResult=''}
   if(text==='接通了融合容器。')b.step=1;
   if(text==='接通了加热器。')b.phase='heat';
   if(text==='跳过了本轮加热。'||text==='完成了加热。'){b.heatResult=text.startsWith('跳')?'跳':'完成';b.step=2;b.phase='pipe'}
   if(text==='接通了冷却器。'||text==='重置了冷却盘。'){b.phase='cool';b.crystals=second?[1,0,0,0,1,0,0,0,1]:[1,0,1,1,0,1,0,1,0];b.turns=0}
   const crystal=text.match(/^翻转了冷却盘第 (\d) 枚/);
   if(crystal&&b.phase==='cool'){
    const i=Number(crystal[1])-1;
    b.crystals=b.crystals.map((v,j)=>Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)<=1?1-v:v);b.turns++;
    if(b.crystals.every(v=>!v)){b.step=3;b.phase='pipe'}
   }
   if(text==='将药液送入成品瓶。')b.phase='output';
  }
  return b;
 }
 function legacy(rows,index,secondSave){
  let stage='intro',step=null,line=0,order=[2,0,3,1],lit=false,seenDark=false,lastLine=null;
  const flags={introComplete:true};
  for(const row of rows.slice(0,index+1)){
   const {id,text}=row;
   if(row.at){stage=row.at.stage;Object.assign(flags,row.at.flags);step=row.at.two?.step||null;continue}
   const ch2=/^ch2-([a-zA-Z]+)-(\d+)$/.exec(id);
   if(ch2){step=ch2[1];line=Number(ch2[2])}
   if(step){
    if(/观察到机器振动/.test(text))step='medical';
    if(id==='dose-second')step='treated';
    if(/交换了第/.test(text)){const m=text.match(/第\s*(\d).*第\s*(\d)/);if(m){const a=Number(m[1])-1,b=Number(m[2])-1;[order[a],order[b]]=[order[b],order[a]]}step='frames'}
    if(/打开了研究室的台灯/.test(text)){lit=true;step=step==='lamp'||step==='darkness'?'papers':step}
    if(/关闭了研究室的台灯/.test(text)){lit=false;seenDark=true;step='record'}
    if(/开始整理|核对了实验/.test(text))step='answers';
    if(id==='ch2-zero')step='solved';
    if(/查看了旧药方/.test(text))step='formula';
    if(id==='ch2-formula')step='learned';
    if(/查看了下一位患者/.test(text))step='notice';
    if(/确认了 Vitra 的复诊/.test(text))step='done';
    if(!ch2&&/配药柜|试管|管道|加热器|冷却盘|取量/.test(text)&&secondStages.indexOf(step)<6)step='brew';
    if(!ch2&&/走进了隐藏研究室/.test(text))step='darkness';
    if(!ch2&&/查看了桌上的实验记录/.test(text))step='record';
    if(!ch2&&/前往隔壁房间/.test(text))step='galleryArrival';
    if(!ch2&&row.kind==='action'&&afterLine[step]){step=afterLine[step];line=0}
    continue;
   }
   if(id.startsWith('opening-'))lastLine=id;
   if(id==='named'||id==='clinic-arrival'||id==='obtained-badge'){lastLine=id;stage='intro'}
   if(/收到一封新邮件|医疗管理部门|工作说明/.test(text)&&stage==='intro')stage='email';
   if(id==='obtained-current_guide'){flags.workGuideRead=flags.guideCollected=true;stage='register'}
   if(id==='obtained-medicine_register'){flags.registerRead=flags.registerCollected=true;stage='prepare'}
   if(id==='obtained-manual')flags.basicRead=true;
   if(EncounterScript.some(e=>e.id===id)){stage='vitra';lastLine=id}
   if(/观察 Vitra 的反应|记录了 Vitra 的症状/.test(text)){stage='diagnosis';flags.vitraInterviewComplete=true}
   if(id==='diagnosis-thought'){stage='brew';flags.symptomsRead=true}
   if(id==='dose-first'||id.startsWith('treatment-'))stage='treatment';
   if(/病历报告已生成|查看了 Vitra 的治疗报告/.test(text)){stage='report';flags.reportAvailable=flags.treatmentComplete=true}
   if(/打印机即可|打印了 Vitra/.test(text)){stage='print';flags.reportReviewed=true}
   if(id==='obtained-vitra_report'||/请点击档案柜/.test(text)){stage='archive';flags.reportPrinted=flags.reportCollected=true}
   if(id==='cabinet-locked')flags.cabinetSeen=true;
   if(id==='unlocked-cabinet')flags.cabinetUnlocked=true;
   if(id==='filed-vitra'||id==='old-guide-discovery'){flags.cabinetUnlocked=flags.reportFiled=true;stage='old_guide'}
   if(id==='obtained-old_guide')flags.oldGuideCollected=true;
  }
  if(!step)return {stage,flags,line:['intro','vitra'].includes(stage)?lastLine:null};
  const i=secondStages.indexOf(step==='labArrival'?'lamp':step==='missing'?'treated':step);
  return {stage:'chapter2',flags,two:{step,line,order,lit,seenLit:i>=16,seenIntro:i>=16,seenDark:seenDark||i>=19,recorded:i>=3,recordDone:i>=20,recipes:i>=23,dose:i>=6?secondSave?.dose:null}};
 }
 const afterLine={arrival:'observe',diagnosis:'brew',treated:'missing',missing:'crossing',crossing:'nextRoom',galleryArrival:'frames',secret:'entrance',labArrival:'lamp',darkness:'lamp',ink:'record',discovery:'record',solved:'research',learned:'appointment'};
 let player,frame,payload,pausedHere=false,focusBefore=null;
 function send(win,data){win.postMessage(data,location.protocol==='file:'?'*':location.origin)}
 function open(rows,index,name,source){
  if(inHistoryReplay){exit();return}
  const row=rows[index],origin=Chapter1.saved(),second=Chapter2.saved();
  const at=row.at||legacy(rows,index,second);
  if(!row.at&&['brew','dose'].includes(at.two?.step||at.stage))at.bench=legacyBench(rows,index);
  const sample=source?.endingReplay?source.sample:GameState.stage==='intro'?(origin?.sample||source?.sample):GameState.sample;
  const prior=rows.slice(0,index).map(({id,speaker,kind,text})=>({id,speaker,kind,text}));
  payload={at,row:{id:row.id,text:row.text,kind:row.kind},name,sample,journal:prior};
  if(!player){
   player=document.createElement('dialog');player.id='history-player';player.setAttribute('aria-label','情节试玩');
   player.innerHTML='<header><span></span><button type="button">返回历史回顾</button></header>';document.body.append(player);
   player.querySelector('button').onclick=close;
   player.addEventListener('cancel',e=>{e.preventDefault();close()});
  }
  focusBefore=document.activeElement;pausedHere=!GameClock.paused;if(pausedHere)GameClock.pause();
  player.querySelector('span').textContent='情节试玩　·　'+row.text;
  frame=document.createElement('iframe');frame.title='可操作的游戏情节';frame.allow='autoplay';
  const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.set('sceneReplay','1');url.hash='';
  frame.src=url.href;player.append(frame);player.showModal();player.querySelector('button').focus();
 }
 function close(){
  if(!player?.open)return;
  frame.remove();frame=null;payload=null;player.close();
  if(pausedHere){pausedHere=false;GameClock.resume()}
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 function exit(){send(parent,{clinicReplay:'back'})}
 function listen(){send(parent,{clinicReplay:'ready'})}
 window.addEventListener('message',e=>{
  const sameOrigin=e.origin===location.origin||(location.protocol==='file:'&&['null','file://'].includes(e.origin));
  if(!sameOrigin||!e.data?.clinicReplay)return;
  if(frame&&e.source===frame.contentWindow){
   if(e.data.clinicReplay==='ready')send(e.source,{clinicReplay:'start',payload});
   else if(e.data.clinicReplay==='back')close();
  }else if(inHistoryReplay&&e.source===parent&&e.data.clinicReplay==='start'){
   enter(e.data.payload).catch(()=>{const p=document.createElement('p');p.className='replay-error';p.textContent='这一情节暂时无法载入，请返回历史回顾后重新选择。';document.body.append(p)});
  }
 });
 function documentView(text){
  if(/工作说明|附件《现行调适指南》/.test(text))return 'guide';
  if(/治疗报告|记录了 (?:Nox|Vitra) 的症状/.test(text))return 'report';
  if(/医疗管理部门的邮件/.test(text))return 'mail';
  if(/打开了电脑桌面/.test(text))return 'home';
 }
 async function toolsAt(at,row){
  const text=row.text;
  if(at.bench)Dispensary.revisit(at.bench);
  else if(/打开了配药柜/.test(text)||(/试管|滴入|取量|接通了|转动第|制备药剂|加热器|冷却盘/.test(text)&&['brew','prepare'].includes(at.two?.step||at.stage)))Dispensary.open();
  const view=documentView(text)||at.computer;
  if(view==='letter'||at.three?.step==='mail'&&['home','third-mail'].includes(view))VisitAppointment.open();
  else if(view)ComputerScene.open(view);
  if(at.register||text==='查看了药剂登记表。')RegisterScene.open();
  if(at.film>=0){Chapter1.replay(at.film);return}
  const title=text.match(/^(?:查看|收起)了「(.+?)」。/)?.[1]||at.reader;
  if(at.two?.step==='frames'&&title?.startsWith('画框 · '))Chapter2.reopenPainting(title.slice(5));
  else if(title==='留样')AnalyzerScene.open(true);
  else if(title==='留样检测')AnalyzerScene.open();
  else if(title==='旧指南'){await OldGuide.open(!GameState.flags.oldGuideCollected);if(at.guidePage===1)document.querySelector('.archive-book [data-turn="1"]')?.click()}
  else if(['药方','药剂手册','旧药方','治愈与冷却配方'].includes(title)||(title==='辅助原料配方'&&at.three?.extended))Dispensary.recipe();
  else if(title==='零号历史留样')InventoryUI.read(title,Chapter4.sampleCard(),{type:'zero-sample'});
  else if(title){
   const oldPage={'Patient #000':'zero-zero','Patient #000 · 早期病历':'zero-zero','Patient #000 · 后续病历':'zero-later','历史留样 · 新药剂分析仪':'zero-modern','历史留样 · 旧药剂分析仪':'zero-old'}[title];
   const item=GameState.inventory.find(x=>x.name===title||x.id===oldPage||(x.id==='badge'&&['药剂师','药剂师工作证','工作证'].includes(title)));
   if(item)InventoryUI.inspect(item);
  }else if(at.bag||text==='打开了背包。')InventoryUI.open();
 }
 async function enter({at,row,name,sample,journal}){
  document.querySelector('#title-screen').hidden=true;
  const data={name,flags:{...at.flags},sample:null,journal,historyVersion:2};
  const id=row.id.split('~')[0],text=row.text,stage=at.stage;
  if(stage==='filing'||id==='filed-vitra'||id==='old-guide-discovery'){
   data.flags.reportFiled=true;data.flags.cabinetUnlocked=true;
  }
  NarrativeDialogue.resumeAt((!row.kind||row.kind==='line')?row.id:at.line);
  if(at.three){
   data.sample=sample;await Chapter1.restore({...data,stage:'review'},{handoff:true});await Chapter3.start({checkpoint:{...at.three,name:name||at.three.name,draft:at.bench?.pending?{phase:'taken',pending:at.bench.pending}:null}});if(!NarrativeDialogue.active){await toolsAt({...at,bench:at.bench?.phase==='taken'?null:at.bench},row);if(at.reader==='两份调适指南')Chapter3.compareGuides();}return;
  }
  if(at.two){
   const checkpoint={...at.two};
   if(id==='dose-second'&&checkpoint.dose){checkpoint.step='treated';checkpoint.line=0}
   if(checkpoint.step==='dose'&&!checkpoint.dose&&!at.bench?.pending)checkpoint.step='brew';
   data.sample=sample;
   // Independent chapter-two previews have the same five starting recipes as the normal hand-off.
   Object.assign(data.flags,{introComplete:true,basicRead:true,guideCollected:true,registerCollected:true,oldGuideCollected:true});
   await Chapter2.start({checkpoint,origin:data,quietEntry:row.kind!=='notice'});
   if(id.startsWith('ch2-hint-'))Chapter2.revisitThought(row);
   else if(!Object.hasOwn(afterLine,checkpoint.step))await toolsAt(at,row);
   return;
  }
  const line=id.startsWith('opening-')||EncounterScript.some(e=>e.id===id)||['clinic-arrival','cabinet-locked','lock-symbols','old-guide-discovery','recipe-note','diagnosis-thought'].includes(id)||id.startsWith('treatment-')?id:at.line?.split('~')[0];
  const film=ClinicHistory.captions.findIndex(c=>c.id===line);
  if(film>=0||stage==='intro'&&at.film>=0){
   DialogueJournal.restore(data);GameState.pharmacistName=name;TitleScreen.playOpening(film>=0?film:at.film);return;
  }
  if(stage==='intro'){
   DialogueJournal.restore(data);GameState.pharmacistName=name;Object.assign(GameState.flags,at.flags);
   const from=at.chapterOpening===1?'intro':line==='clinic-arrival'?'arrival':id==='named'?'name':/工作证/.test(text)||['药剂师','工作证'].includes(at.reader)||line==='obtained-badge'?'badge':/历史记录已收录/.test(text)?'intro':'name';
   Chapter1.newGame(from);return;
  }
  const treated=['dose','treatment','report','print','printing','collect_report','report_notice','archive','puzzle1','filing','old_guide','scene8_complete','review'].includes(stage);
  if((treated&&stage!=='dose')||id==='dose-first')data.sample=sample;
  await Chapter1.restore(data,{handoff:true});document.querySelector('main').inert=false;
  GameState.setStage(stage);
  if(stage==='ready'||stage==='vitra'){
   await Encounter.start(EncounterScript.some(e=>e.id===line)?line:/破损的护目镜/.test(text)?'goggles':null);return;
  }
  if(stage==='treatment'||id==='dose-first'){
   FollowupChapter.start(Number((line||id).match(/treatment-\w+-(\d+)/)?.[1]||0));return;
  }
  if(stage==='scene8_complete'){TitleScreen.completed();if(at.reader||text.startsWith('查看了「'))toolsAt(at,row);return}
  if(['diagnosis','brew','dose'].includes(stage)){
   await Encounter.pose(at.flags?.vitraMood||GameState.flags.vitraMood||'neutral');
   if(line==='diagnosis-thought'){GameState.setStage('diagnosis');GameState.flags.symptomsRead=true;Chapter1.diagnosed();return}
   if(stage==='dose'&&!at.bench)GameState.setStage('brew');
  }
  if(stage==='report'&&GameState.flags.reportReviewed)GameState.setStage('print');
  if(['print','printing','collect_report','report_notice'].includes(stage)){
   GameState.flags.reportReviewed=true;
   if(stage!=='print'||/打印了 Vitra/.test(text)){GameState.flags.reportPrinted=false;GameState.setStage('print');await FollowupChapter.print();
    if(stage==='report_notice')FollowupChapter.collect();return}
  }
  if(['puzzle1','filing','old_guide'].includes(stage)||at.cabinet||/打开了档案柜/.test(text)){
   if(line==='cabinet-locked')GameState.flags.cabinetSeen=false;
   if(line==='old-guide-discovery'||stage==='filing'){GameState.flags.reportFiled=true;GameState.flags.cabinetUnlocked=true}
   CabinetScene.open();
   if(line==='cabinet-locked')return;
   if(at.cabinet==='lock'||/密码锁|开锁/.test(text)){
    // 旧版已拨好的数字必须能直接恢复，避免新增的独白拦住滚轮输入。
    if(at.digits?.some(Boolean)&&line!=='lock-symbols')GameState.flags.lockThought=true;
    CabinetScene.near();(at.digits||text.match(/\d{3}/)?.[0].split('').map(Number)||[]).forEach((n,i)=>CabinetScene.setDigit(i,n));
   }else if(at.cabinet==='left'||at.cabinet==='right')CabinetScene.move(at.cabinet==='left'?-1:1);
   if(line==='old-guide-discovery'){await CabinetPuzzle.discoverGuide();return}
   if(line==='recipe-note'||/配方附页/.test(text)){await OldGuide.open(true);document.querySelector('.archive-book [data-turn="1"]')?.click();return}
  }
  await toolsAt(at,row);
  if((at.prompt||row.kind==='notice')&&!StoryPrompt.active&&!NarrativeDialogue.active&&!InventoryUI.readerActive){
   StoryPrompt.show([HintText.savedPrompt(at.prompt||text)]);
  }
 }
 return {capture,restore:enter,open,close,listen,exit,get active(){return !!player?.open}};
})();
