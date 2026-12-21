// 在独立的 Chrome 临时会话中检查回放、任务门槛和跨房间回访。
// 安装 Playwright 后可运行 node tools/check-exploration.cjs http://127.0.0.1:4409/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=new URL(process.argv[2]);

async function check(page){
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
 await page.goto(url.href);
 await page.evaluate(()=>window.startClinic?.());
 await page.waitForFunction(()=>!!window.JournalReplay);
 const frame=page;
 for(const id of ['safe','introduce','medicine-question','cost','assessment']){
  await Promise.all([page.waitForNavigation(),page.evaluate(id=>JournalReplay.open([{
   ...EncounterScript.find(e=>e.id===id),kind:'line',at:{stage:'vitra',line:id,flags:{introComplete:true}}
  }],0,'小秋'),id)]);
  await frame.locator('#dialogue:not([hidden])').waitFor();
  const size=await frame.locator('#vitra-seated:visible').evaluate(el=>{
   const a=el.getBoundingClientRect(),r=el.parentNode.getBoundingClientRect();
   return [a.width/r.width,a.height/r.height,(a.y-r.y)/r.height].map(x=>Math.round(x*1000)/10);
  });
  assert.deepEqual(size,[27.4,58.1,22.4],id);
  assert.equal(await page.locator('#history-player,iframe').count(),0);
 }
 const click=selector=>page.locator(selector).click();
 const back=()=>click('.corner-back:popover-open');
 // 旧存档可能已经见过别处的问号。开场邮箱和配药柜都要按实际剧情解锁。
 async function firstChapter(stage,flags={}){
  await Promise.all([page.waitForNavigation(),page.evaluate(([stage,flags])=>{
   JournalReplay.open([{id:'',kind:'checkpoint',text:'',at:{stage,flags:{introComplete:true,...flags}}}],0,'小秋');
  },[stage,flags])]);
  await page.waitForFunction(s=>window.GameState?.stage===s,stage);
 }
 await firstChapter('email');
 await click('#clinic-mail');
 await page.locator('.mail-index:visible').waitFor();
 assert.equal(await page.locator('.mail-index .mail-heading small').innerText(),'共 0 封');
 assert.equal(await page.locator('.inbox-rows button,#mail-attachment:visible,#clinic-mail.unread').count(),0);
 await click('#mail-close');
 await page.waitForFunction(()=>!ComputerScene.active);
 assert.deepEqual(await page.evaluate(()=>[GameState.stage,!!GameState.flags.emailOpened]),['email',false]);
 await click('.hit[data-id=computer]');
 await page.locator('#mail-attachment:visible').waitFor();
 await click('#mail-close');
 assert.match(await page.locator('.inbox-rows button').innerText(),/工作流程/);
 await firstChapter('email',{emailOpened:true});
 await click('#clinic-mail');
 await page.locator('#mail-attachment:visible').waitFor();

 await page.evaluate(()=>{for(const key of ['help','skip','cabinetHelp'])StoryStorage.setItem('controlIntro.story.'+key,'1')});
 const brewFlags={guideCollected:true,registerCollected:true,basicRead:true,vitraInterviewComplete:true};
 await firstChapter('brew',brewFlags);
 await click('.hit[data-id=dispensary]');
 const tip=page.locator('[data-intro=help]');
 await tip.waitFor();
 assert.equal(await tip.locator('strong').count(),0);
 assert.doesNotMatch(await tip.innerText(),/查看攻略/);
 assert.match(await tip.locator('span').innerText(),/查看制药攻略和操作教程.*选择跳过/);
 await click('#brewing-help');
 await page.locator('#craft-tutorial[open] .ingredient-guide').first().waitFor();
 assert.deepEqual(await page.locator('.ingredient-guide [data-guide-recipe]').allTextContents(),['稳定治疗','抑制治疗']);
 await page.locator('.measure-guide [data-demo=measure]').waitFor();
 assert.equal(await page.locator('.mixing-help [data-guide-page]').count(),0);
 await click('[data-guide-close]');
 await click('[data-act=pick][data-id="1"]');
 await page.locator('.tutorial-paper [data-demo=measure]').waitFor();
 await page.keyboard.press('Escape');
 await click('.dose-apparatus');
 const dose=page.locator('.dose-reading');
 assert.match(await dose.innerText(),/1 mL/);
 await click('#brewing-help');
 assert.match(await page.locator('.measure-guide').innerText(),/每次加入 1 mL.*确认取量/);
 assert.ok(await page.locator('.ingredient-guide li').first().isVisible());
 await click('[data-guide-close]');
 assert.match(await dose.innerText(),/1 mL/);
 await firstChapter('brew',brewFlags);
 await click('.hit[data-id=dispensary]');
 await page.locator('#dispensary.bench-opaque:visible').waitFor();
 await page.locator('#brewing-help:visible').waitFor();
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 assert.equal(await tip.count(),0);

 // Real clicks halfway between the visible screen and either edge. The background art
 // can extend well past the window, so percentages of the art aren't usable hit tests.
 async function beside(side,expected){
  const screen=await page.locator('#computer-scene :is(#computer-home,#computer-mail-text,#computer-report):visible').boundingBox();
  const x=side==='left'?screen.x/2:(screen.x+screen.width+page.viewportSize().width)/2;
  await page.mouse.click(x,screen.y+screen.height/2);
  if(expected==='closed')await page.waitForFunction(()=>!ComputerScene.active);
  else assert.equal(await page.evaluate(()=>ComputerScene.view),expected,'点击电脑'+side+'空白处');
 }
 async function start(step,round){
  await page.goto(new URL('?mode=explore&demo=room',url).href);
  await page.waitForFunction(()=>!!window.Chapter3);
  await page.evaluate(async ([step,round])=>{
   GameState.mode='story';
   const first={round:1,patient:'Vitra',medicine:'stabilizer',formula:[{id:1,ml:3},{id:3,ml:2}],harmony:57};
   await Chapter3.start({checkpoint:{first,name:'小秋',step,round,chapter4:step.startsWith('c4-')}});
  },[step,round]);
 }
 async function revisit(root){
  const hit=id=>click(root+' [data-trace="'+id+'"]');
  await hit('medicine_register');
  await page.locator('#register-scene:visible').waitFor();
  await back();
  await page.locator('#register-scene[hidden]').waitFor({state:'attached'});
  await hit('filing_cabinet');
  await click('#cabinet-filed-report');
  await page.locator('#inventory-reader[open] .visit-note').waitFor();
  await back();
  await click('#cabinet-old-guide');
  await page.locator('#inventory-reader[open] .archive-book').waitFor();
  const checkCentered=async()=>assert(await page.locator('#inventory-reader[open] .folio-stack').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return Math.abs(r.left+r.width/2-innerWidth/2)<1&&Math.abs(r.top+r.height/2-innerHeight/2)<1;
  }),'The guide and recipe should stay centered');
  await checkCentered();
  await click('#inventory-reader [data-turn="1"]');
  await page.locator('#inventory-reader [data-turn="0"]:visible').waitFor();
  await checkCentered();
  await back();
  await back();
  await back();
  await page.locator('#cabinet-scene[hidden]').waitFor({state:'attached'});
  await hit('computer');
  await click('#desktop-records');
  await page.locator('#computer-report .visit-note').waitFor();
  assert.equal(await page.evaluate(()=>JournalReplay.capture().computer),undefined);
  await beside('right','home');
  await page.locator('#computer-home:visible').waitFor();
  await beside('left','closed');
  await page.waitForFunction(()=>!ComputerScene.active&&!RoomExplore.reviewing);
  assert.deepEqual(await page.evaluate(()=>Chapter3.bookmark().intakes),[]);
 }
 await start('observe',4);
 await revisit('#chapter-three');
 assert.equal(await page.evaluate(()=>Chapter3.step),'observe');
 await click('#clinic-map-button');
 assert.equal(await page.locator('#clinic-map [data-room=basement]').count(),0);
 await start('c4-case',6);
 assert.equal(await page.locator('#chapter-three [data-trace=sample]').count(),0);
 await click('#clinic-map-button');
 await click('#clinic-map [data-room=clinic]');
 await page.waitForFunction(()=>ClinicMap.visiting==='clinic'&&!ClinicMap.travelling);
 assert.equal(await page.locator('.map-room-visit nav>span').count(),0);
 await revisit('.map-clinic');
 await click('.map-room-visit [data-return]');
 await page.waitForFunction(()=>!ClinicMap.visiting&&!ClinicMap.travelling);
 assert.equal(await page.evaluate(()=>Chapter3.step),'c4-case');
 await start('medical',3);
 await click('#chapter-three [data-trace=computer]');
 await page.locator('#desktop-records small:visible').waitFor();
 assert.equal(await page.locator('#desktop-records small').innerText(),'新病历');
 await click('#desktop-records');
 await page.locator('.record-nav:visible').waitFor();
 assert.doesNotMatch(await page.locator('.computer-report-content').innerText(),/第[一二三四]次(就诊|复诊|诊断)/);
 await back();
 await page.locator('#computer-home:visible').waitFor();
 assert.equal(await page.locator('#desktop-records small:visible,#desktop-records.unread-report').count(),0);
 assert.equal(await page.evaluate(()=>Chapter3.step),'medical');
 await back();
 await page.waitForFunction(()=>Chapter3.step==='brew');
 // A new department notice also has a "continue" shortcut. Clicking outside
 // must return to the inbox without accepting the notice or moving the plot.
 await start('mail',6);
 await click('#clinic-mail');
 await page.locator('.mail-accept.primary').waitFor();
 await beside('left','inbox');
 assert.equal(await page.evaluate(()=>Chapter3.step),'mail');
 await beside('right','home');
 assert.equal(await page.locator('#desktop-mail.unread-mail').count(),0);
 await beside('left','closed');
 // 首次进入研究室时第一下直接拖书，无须点击心声或等它打完。
 const viewport=page.viewportSize();
 await page.setViewportSize({width:844,height:390});
 await start('floor',6);
 assert.equal(await page.evaluate(()=>NarrativeDialogue.held&&!NarrativeDialogue.active),true);
 const book=await page.locator('[data-clutter=book]').boundingBox();
 await page.mouse.move(book.x+book.width/2,book.y+book.height/2);
 await page.mouse.down();
 await page.mouse.move(page.viewportSize().width-4,book.y,{steps:4});
 await page.mouse.up();
 assert.deepEqual(await page.evaluate(()=>Chapter3.bookmark().removed),['book']);
 assert.equal(await page.locator('.floor-clutter:visible').count(),5);
 assert.equal(await page.evaluate(()=>DialogueJournal.has('ch3-floor-note-0')),true);
 await Promise.all([page.waitForNavigation(),page.evaluate(()=>{
  const rows=DialogueJournal.entries;
  JournalReplay.open(rows,rows.findIndex(row=>row.id==='ch3-floor-note-0'),'小秋');
 })]);
 await page.locator('#dialogue[data-floor-puzzle]').waitFor();
 assert.equal(await page.locator('.floor-clutter:visible').count(),6);
 assert.equal(await page.evaluate(()=>DialogueJournal.entries.filter(row=>row.id==='ch3-floor-note-0').length),1);
 await page.setViewportSize(viewport);
 for(const side of ['left','right']){
  await page.goto(new URL('?mode=explore&demo=inbox',url).href);
  await click('.inbox-rows .pending');
  await click('.appointment-body .visit-patient');
  assert.equal(await page.evaluate(()=>ComputerScene.view),'letter');
  await beside(side,'inbox');
  assert.equal(await page.locator('.inbox-rows .pending small').innerText(),'待接诊');
  await page.locator('.inbox-rows button').last().click();
  await click('#mail-attachment');
  const middle=page.viewportSize().height/2;
  await page.mouse.move(135,middle);
  await page.mouse.down();
  await page.mouse.move(205,middle);
  await page.mouse.move(135,middle);
  await page.mouse.up();
  assert.equal(await page.evaluate(()=>ComputerScene.view),'guide');
  await beside(side,'mail');
  await beside(side,'inbox');
  await beside(side,'home');
  await beside(side,'closed');
  assert.equal(await page.evaluate(()=>VisitAppointment.awaitingVisit),true);
 }
 // 两位患者选定方案后，配药问号只展示当前路线。
 for(const round of [7,8])for(const plan of ['permanent','stabilizer']){
  await page.goto(new URL('?mode=explore&demo=brew&round='+round,url).href);
  const warning=page.locator('#dispensary .bench-status');
  const choiceText='永久调适可能永久改变患者的特殊能力。对症治疗可选稳定或抑制药底。\n本次选择将影响游戏结局，请谨慎选择。';
  assert.equal(await warning.textContent(),choiceText);
  await click('.treatment-sheet label:has(input[value="'+plan+'"])');
  assert.equal(await warning.textContent(),choiceText);
  assert.equal(await page.locator('.treatment-actions').innerText(),'开始配药');
  await click('[data-act=start-treatment]');
  await click('#brewing-help');
  const guide=page.locator('.ingredient-guide:visible');
  const copy=await guide.innerText();
  assert.doesNotMatch(copy,/第[一二三四]次(就诊|复诊|诊断)/);
  if(plan==='permanent'){
   assert.match(copy,/永久调适/);
   assert.doesNotMatch(copy,/稳定治疗|抑制剂?治疗/);
   assert.equal(await guide.locator('[data-guide-recipe]').count(),0);
  }else{
   assert.doesNotMatch(copy,/永久调适会消除|永久调适的固定组合/);
   assert.deepEqual(await guide.locator('[data-guide-recipe]').allTextContents(),['稳定治疗','抑制剂治疗']);
   await click('[data-guide-recipe="1"]');
   assert.doesNotMatch(await guide.innerText(),/永久调适/);
  }
  await page.locator('.measure-guide [data-demo=measure]').waitFor();
  assert.equal(await page.locator('.mixing-help :is([data-skip-craft],[data-guide-page])').count(),0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#craft-tutorial[open]').count(),0);
 }
 await page.goto(new URL('?mode=explore&demo=filter&round=5',url).href);
 await page.locator('#craft-tutorial[open]').waitFor();
 assert.equal(await page.locator('[data-act=skip],[data-skip-craft]').count(),0);
 await page.keyboard.press('Escape');
 await click('#brewing-help');
 await page.locator('[data-skip-craft]:visible').waitFor();
 assert.equal(await page.locator('[data-intro=skip]').count(),0);
 await click('[data-skip-craft]');
 assert.equal(await page.locator('[data-skip-craft]').innerText(),'确认跳过？');
 assert.equal(await page.evaluate(()=>Dispensary.phase),'filter');
 await click('[data-skip-craft]');
 await page.waitForFunction(()=>Dispensary.phase!=='filter');
 assert.deepEqual(errors,[]);
 console.log('通过：立绘、邮箱、配药柜首次指引、问诊、回访、任务推进、电脑逐级返回、病历已读、分方案攻略及跳过确认');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await check(await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
