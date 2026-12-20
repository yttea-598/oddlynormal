// 电脑场景只切换屏幕内容；外部房间与显示器始终使用同一张邮件底图。
window.ComputerScene=(()=>{
 let visitedReport=false,active=false,closing=false,view='mail',previousFocus=null,scrollPosition=0;
 const layer=document.createElement('section');layer.id='computer-scene';layer.hidden=true;layer.setAttribute('aria-label','诊所电脑');
 layer.innerHTML=`<div class="computer-frame"><img loading="lazy" class="computer-base" src="assets/computer-lock-000.png" alt="诊所电脑邮件界面" draggable="false">
 <div id="computer-mail-text">
 <div class="mail-copy"><header class="mail-heading"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 2h28v20H2zM2 3l14 11L30 3M2 22l9-9m19 9-9-9"/></svg><h2>工作流程与现行调适标准的通知</h2></header><div class="mail-meta"><div><span>发件人：</span>医疗管理部门</div><div><span>主题：</span>关于工作流程与现行调适标准</div></div><div class="mail-letter"><p>欢迎加入能力调适诊所。</p><p>${ClinicLanguage.en?'Please read the attached instructions <strong class="hint-emphasis">before your first consultation</strong>.':'请在<strong class="hint-emphasis">首次接诊前</strong>阅读随信附上的工作说明。'}</p><p>${ClinicLanguage.en?'A sample of each potion is <strong>saved automatically</strong> in the <strong>Analyzer</strong>.':'每次配药都会<strong>自动留样</strong>，留样储存在<strong>药剂分析仪</strong>中。'}</p></div><button id="mail-attachment" class="computer-hotspot" aria-label="阅读附件：工作说明" aria-describedby="attachment-hint"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M4 1h10l6 6v20H4zM14 1v7h6M8 13h8M8 18h8M8 22h5"/></svg><span class="attachment-label">现行调适指南.pdf（3.2 MB）</span><span class="attachment-open" aria-hidden="true">↗</span></button><span id="attachment-hint"><strong class="hint-emphasis">点击附件</strong>，阅读工作说明</span></div>
 <div id="computer-document" hidden><header class="document-bar"><img loading="lazy" src="assets/guide-icon.svg" alt=""><h1>工作说明</h1></header><article class="guide-copy" id="work-guide" tabindex="0" aria-label="工作说明，可上下滚动阅读">
${WorkGuide.html}</article></div>
 <button id="mail-close" class="computer-hotspot" aria-label="关闭邮件，返回电脑主页"></button>
 </div><div id="computer-home" hidden><h1>能力调适诊所</h1><div class="desktop-apps"><button id="desktop-mail"><img loading="lazy" class="desktop-folder-icon" src="assets/mail-folder.svg" alt="">邮件</button></div></div>
 <button id="computer-back" data-scene-back aria-label="离开电脑，返回诊疗室">‹ 返回</button>
 </div></section>`;
 document.body.append(layer);
 const $=s=>layer.querySelector(s),guide=$('#work-guide');
 let currentLetter=null,readingArchive=false;
 const controls=document.createElement('div');controls.className='mail-controls';controls.hidden=true;$('.mail-copy').append(controls);
 const firstMail={title:$('.mail-heading h2').textContent,meta:$('.mail-meta').innerHTML,html:$('.mail-letter').innerHTML};
 function renderMail(letter,copy=$('.mail-copy')){
  copy.querySelector('.mail-heading h2').textContent=letter?.title||firstMail.title;
  const meta=copy.querySelector('.mail-meta');meta.replaceChildren();
  if(letter){for(const [label,value] of [['发件人：',letter.sender],['主题：',letter.subject]]){const row=document.createElement('div'),caption=document.createElement('span');caption.textContent=label;row.append(caption,document.createTextNode(value));meta.append(row)}}
  else meta.innerHTML=firstMail.meta;
  const body=copy.querySelector('.mail-letter');body.classList.toggle('department-letter',letter?.sender==='医疗管理部门');body.innerHTML=letter?.html||firstMail.html;body.scrollTop=0;
 }

 // Story files use the same monitor, without opening a second interactive desktop.
 function personnelFile(content,action){
  const frame=document.createElement('div'),screen=document.createElement('section');
  frame.className='computer-frame personnel-monitor';screen.className='personnel-screen';
  const base=$('.computer-base').cloneNode(false);base.alt='';base.loading='eager';
  content.tabIndex=0;screen.append(content,action);frame.append(base,screen);
  return frame;
 }
 function mailMemory(letter){
  const memory=document.createElement('section');memory.className='c4-mail-memory';
  memory.setAttribute('aria-label','回忆中的诊所邮箱');
  const frame=document.createElement('div');frame.className='computer-frame';
  const copy=$('.mail-copy').cloneNode(true);
  copy.querySelector('.mail-controls').remove();copy.hidden=false;copy.querySelector('#mail-attachment').remove();copy.querySelector('#attachment-hint').remove();
  renderMail(letter,copy);
  copy.querySelector('.mail-letter').tabIndex=0;
  const screen=document.createElement('div');screen.className='memory-mail';screen.append(copy);
  frame.append($('.computer-base').cloneNode(false),screen);memory.append(frame);
  return memory;
 }
 const report=document.createElement('section');report.id='computer-report';report.hidden=true;report.innerHTML='<div class="computer-report-content"></div>';layer.querySelector('.computer-frame').append(report);
 const records=document.createElement('button');records.id='desktop-records';records.hidden=true;records.innerHTML='<img loading="lazy" class="desktop-folder-icon" src="assets/records-folder.svg" alt=""><span>病历</span><small hidden></small>';$('#computer-home .desktop-apps').append(records);records.onclick=()=>setView('report');
 const inbox=document.createElement('section');inbox.className='mail-copy mail-index';inbox.hidden=true;
 $('#mail-close').before(inbox);
 function showInbox(){
  if(!active||closing||StoryPrompt.active||GameClock.paused)return;
  currentLetter=null;$('.mail-letter').removeAttribute('tabindex');setView('inbox');
 }
 function listMessages(){
  const messages=VisitAppointment.inbox();
  if(!VisitAppointment.waitingForDesk)messages.push({title:firstMail.title,sender:'医疗管理部门'});
  inbox.innerHTML='<header class="mail-heading"><h2>收件箱</h2><small>共 '+messages.length+' 封</small></header><div class="inbox-rows"></div>';
  const list=inbox.querySelector('.inbox-rows');
  inbox.classList.toggle('few-letters',messages.length<=4);
  for(const msg of messages){
   const row=document.createElement('button');row.type='button';
   const round=msg.id?.startsWith('visit-')?Number(msg.id.slice(6)):null;
   const visit=ThirdChapterVisits[round];
   const unread=msg.pending&&msg.id!==GameState.flags.lastReadLetter;
   row.innerHTML='<span class="postmark" aria-hidden="true"></span><span class="mail-from"></span><span class="mail-subject"></span><small></small>';
   const tag=row.querySelector('small');
   row.querySelector('.mail-from').textContent=visit?.name||msg.sender;
   row.querySelector('.mail-subject').textContent=msg.title;
   if(visit){
    row.dataset.patient=visit.name;
    tag.textContent=VisitRecords.dates[round].split(' ')[0].split('年')[1];
    row.title=msg.sender+' · '+msg.subject+' · '+VisitRecords.dates[round];
   }else{
    row.classList.add('notice');
    tag.textContent=msg.id?'通知':'附件';
   }
   if(msg.pending){
    row.classList.add('pending');
    row.classList.toggle('unread',unread);
    tag.textContent=unread?'未读':visit?'待接诊':'待处理';
   }
   list.append(row);
   row.onclick=()=>{
    if(view!=='inbox'||GameClock.paused||StoryPrompt.active||closing)return;
    if(!msg.id){setView('mail');return}
    currentLetter=VisitAppointment.readMessage(msg);
    setView('letter');
   };
  }
  (list.firstElementChild||$('#mail-close')).focus({preventScroll:true});
 }
 function updateMailGuidance(){const needed=view==='mail'&&!GameState.flags.workGuideRead;$('#mail-attachment').classList.toggle('needs-reading',needed);$('#attachment-hint').hidden=!needed}
 function setView(next){if(!active||closing||StoryPrompt.active||GameClock.paused)return;applyView(next)}
 function back(){
  if(!active||closing||GameClock.paused||StoryPrompt.active)return;
  if(view==='report'&&report.querySelector('.computer-report-content').backToList?.())return;
  if(view==='guide')return setView('mail');
  if(['mail','third-mail','letter'].includes(view))return showInbox();
  if(view==='inbox'&&VisitAppointment.waitingForDesk)return close();
  if(['inbox','report'].includes(view))return setView('home');
  close();
 }
 // 症状记录和给药报告分别沿用自己的已读状态。查看旧档不会改变当前接诊进度。
 function recordNotice(){
  if(readingArchive||visitedReport)return '';
  if(window.Chapter3?.active){
   return ['observe','medical'].includes(Chapter3.step)&&!Chapter3.intakeRead?'新病历':'';
  }
  if(window.Chapter2?.active)return Chapter2.step==='medical'&&!Chapter2.intakeRead?'记录症状':'';
  const flags=GameState.flags;
  if(GameState.sample)return flags.reportOpened||flags.reportReviewed?'':'新病历';
  return flags.vitraInterviewComplete&&!flags.symptomsRead?'记录症状':'';
 }
 function applyView(next){
  if(next==='report')visitedReport=true;
  $('#computer-back').setAttribute('aria-label',next==='home'?'离开电脑，返回诊疗室':'返回上一级');
  if(view==='guide'&&next!=='guide')leaveGuide();
  if(next!==view&&['mail','guide'].includes(view))ReadingHint.stop('computer');
  view=next;
  inbox.hidden=view!=='inbox';
  if(view!=='letter'&&!readingArchive)DialogueJournal.action({inbox:'查看了收件箱。',home:'打开了电脑桌面。',mail:'查看了医疗管理部门的邮件。',guide:'打开了附件《现行调适指南》。','third-mail':'查看了永久调适方案通知。',report:window.Chapter3?.active?('查阅了 '+ThirdChapterVisits[Chapter3.round].name+' 的复诊病历。'):window.Chapter2?.active?(Chapter2.dose?'查阅了 Nox 的治疗报告。':'查看并记录了 Nox 的症状。'):GameState.sample?'查看了 Vitra 的治疗报告。':'查看并记录了 Vitra 的症状。'}[view]);
  layer.dataset.view=view;
  updateMailGuidance();
  $('#computer-home').hidden=view!=='home';
  $('#computer-mail-text').hidden=['home','report'].includes(view);
  $('.mail-copy').hidden=!['mail','third-mail','letter'].includes(view);
  controls.hidden=view!=='letter';controls.replaceChildren();
  $('#computer-document').hidden=view!=='guide';
  $('#mail-attachment').hidden=view!=='mail';
  $('#mail-close').hidden=['home','report'].includes(view);
  report.hidden=view!=='report';
  const tag=records.querySelector('small'),notice=recordNotice();
  tag.textContent=notice;tag.hidden=!notice;
  records.classList.toggle('unread-report',!!notice);
  records.hidden=!window.Chapter3?.active&&!window.Chapter2?.active&&!GameState.flags.reportAvailable&&!GameState.flags.vitraInterviewComplete;
  const visitingNow=readingArchive&&(
   window.Chapter3?.active&&['arrival','observe','medical','brew','dose','treated','question'].includes(Chapter3.step)||
   window.Chapter2?.active&&['arrival','medical','brew','dose','treated'].includes(Chapter2.step));
  if(readingArchive)records.hidden=!visitingNow&&!VisitRecords.samples().length;
  $('#mail-close').setAttribute('aria-label',view==='guide'?'关闭附件，返回邮件':view==='inbox'?(VisitAppointment.waitingForDesk?'关闭收件箱':'返回电脑主页'):'返回收件箱');
  const newNotice=window.Chapter3?.active&&Chapter3.step==='mail'&&view!=='third-mail'&&GameState.flags.lastReadLetter!=='permanent';
  $('#desktop-mail').classList.toggle('unread-mail',VisitAppointment.unreadVisit||newNotice);
  $('#desktop-mail').setAttribute('aria-label',VisitAppointment.unreadVisit?'邮件：新的复诊预约':newNotice?'邮件：新的永久调适通知':'邮件');
  if(view==='letter'){
   renderMail(currentLetter);
   const next=document.createElement('button');next.type='button';next.className='mail-accept';
   next.classList.toggle('primary',!!currentLetter.accept);
   next.textContent=currentLetter.action;
   next.onclick=()=>{if(!active||closing||view!=='letter'||GameClock.paused||StoryPrompt.active)return;
    if(!currentLetter.accept)return showInbox();
    if(ClinicMap.visiting)ClinicMap.hide();
    close(currentLetter.accept)};
   controls.append(next);
   $('.mail-letter').tabIndex=0;$('.mail-letter').focus({preventScroll:true});
  }else if(view==='third-mail'){renderMail(readingArchive?Chapter3.permanentMail():Chapter3.mail());$('#mail-close').focus({preventScroll:true})}else if(view==='report'){
   const content=report.querySelector('.computer-report-content');
   const last=readingArchive&&(visitingNow?{round:Chapter3.active?Chapter3.round:2}:VisitRecords.samples().at(-1));
   if(readingArchive){
    if(!last)return applyView('home');
    content.replaceChildren(VisitRecords.historical(last.round));
   }else if(window.Chapter3?.active){content.replaceChildren(Chapter3.report())}
   else if(window.Chapter2?.active){content.replaceChildren(Chapter2.report())}
   else if(GameState.sample){
    content.replaceChildren(PatientReport.create());GameState.flags.reportOpened=true;
    if(!GameState.flags.reportPrinted&&['report','print'].includes(GameState.stage)){
     const actions=document.createElement('div');actions.className='report-print-actions';
     const print=document.createElement('button');print.type='button';print.id='report-print';print.textContent='打印病历';
     print.onclick=()=>{if(print.disabled||GameClock.paused||StoryPrompt.active)return;print.disabled=true;FollowupChapter.requestPrint();close()};
     actions.append(print);content.querySelector('.visit-sign').append(actions);
    }
   }
   else{content.replaceChildren(PatientReport.intake());if(!GameState.flags.symptomsRead)PatientReport.typeSymptoms(content.querySelector('.symptoms-line'));GameState.flags.symptomsRead=true}
   VisitRecords.attach(content,readingArchive?last.round:window.Chapter3?.active?Chapter3.round:window.Chapter2?.active?2:1);
   $('#computer-back').focus({preventScroll:true});
  }else if(view==='guide'){
   ReadingHint.stop('computer');
   guide.focus({preventScroll:true});
   guide.scrollTop=scrollPosition;
   if(!readingArchive)GameState.flags.workGuideOpened=true;
   requestAnimationFrame(checkRead);
  }else if(view==='inbox')listMessages();
  else if(view==='home')$('#desktop-mail').focus({preventScroll:true});
  else if(view==='mail'){renderMail();$('#mail-attachment').focus({preventScroll:true})}
 }
 function openLetter(letter){
  if(active||GameClock.paused)return;
  currentLetter=letter;open('letter');
 }
 function open(initialView,archive=false){if(active||GameClock.paused)return;readingArchive=archive;
  if(GameState.stage==='email')PixelArt.warm('assets/register-closeup.png');previousFocus=document.activeElement;active=true;document.querySelector('main').inert=true;layer.hidden=false;const next=window.Chapter3?.active||window.Chapter2?.active||GameState.flags.reportAvailable||GameState.flags.vitraInterviewComplete?'home':'mail';applyView(typeof initialView==='string'?initialView:next);SceneMotion.reveal(layer,$('.computer-base'),...layer.querySelectorAll('#computer-home:not([hidden]) button:not([hidden]) img,#computer-document:not([hidden]) img'));if(!readingArchive&&(initialView||next)==='mail'){GameState.flags.emailOpened=true;window.dispatchEvent(new Event('computer-mail-opened'));if(GameState.flags.workGuideRead)ReadingHint.arm('computer',layer)}}
 function close(after){
  if(!active||closing||StoryPrompt.active||GameClock.paused)return;
  closing=true;layer.inert=true;
  if(view==='guide')leaveGuide();
  const wasLetter=view==='letter',wasReport=visitedReport;visitedReport=false;
  if(!wasLetter&&!readingArchive)DialogueJournal.action('离开了诊所电脑。');
  ReadingHint.stop('computer');
  const leave=()=>{
   active=false;closing=false;layer.hidden=true;layer.inert=false;
   document.querySelector('main').inert=false;previousFocus?.focus({preventScroll:true});
   if(wasLetter){currentLetter=null;$('.mail-letter').removeAttribute('tabindex')}
   if(readingArchive){readingArchive=false;return}
   if(wasLetter)return;
   window.dispatchEvent(new Event('computer-closed'));
   if(wasReport)window.dispatchEvent(new Event('patient-report-closed'));
  };
  if(wasLetter&&typeof after==='function'){
   // 预约确认后让黑幕直接盖住邮件，避免先露出上一间房。
   after();
   const curtain=document.querySelector('#scene-curtain:not([hidden]),.story-transition');
   const fade=curtain?.getAnimations().find(a=>a.playState==='running');
   if(fade){fade.finished.then(leave,leave);return}
  }
  SceneMotion.exit(layer,leave);
 }
 $('#mail-attachment').onclick=()=>setView('guide');$('#mail-close').onclick=back;$('#desktop-mail').onclick=showInbox;$('#computer-back').onclick=back;
 function checkRead(){if(readingArchive)return;
  if(!active||view!=='guide'||GameClock.paused||!guide.clientHeight)return;
  const atEnd=guide.scrollHeight-guide.scrollTop-guide.clientHeight<=2;
  if(atEnd)WorkGuide.collect();
 }
 function leaveGuide(){
  checkRead();
  scrollPosition=GameState.flags.workGuideRead?0:guide.scrollTop;
 }
 window.addEventListener('work-guide-read',()=>{updateMailGuidance();if(active)ReadingHint.arm('computer',layer)});
 window.addEventListener('game:pause',checkRead);guide.addEventListener('scroll',checkRead,{passive:true});new ResizeObserver(checkRead).observe(guide);
 document.addEventListener('keydown',e=>{if(!active||StoryPrompt.active||GameClock.paused)return;if(e.key==='Escape'){e.preventDefault();back()}});
 return {open,browse:(view='home')=>open(view,true),get readingArchive(){return readingArchive},openLetter,close,setView,mailMemory,personnelFile,get active(){return active},get view(){return view}};
})();
