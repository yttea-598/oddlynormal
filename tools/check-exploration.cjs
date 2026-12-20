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

 await page.evaluate(()=>{for(const key of ['help','skip'])StoryStorage.setItem('controlIntro.story.'+key,'1')});
 const brewFlags={guideCollected:true,registerCollected:true,basicRead:true,vitraInterviewComplete:true};
 await firstChapter('brew',brewFlags);
 await click('.hit[data-id=dispensary]');
 const tip=page.locator('[data-intro=help]');
 await tip.waitFor();
 assert.match(await tip.innerText(),/配方答案.*教程[\s\S]*跳过小游戏/);
 await click('#brewing-help');
 await page.locator('#craft-tutorial[open] .ingredient-guide').first().waitFor();
 await click('[data-guide-close]');
 await firstChapter('brew',brewFlags);
 await click('.hit[data-id=dispensary]');
 await page.locator('#dispensary.bench-opaque:visible').waitFor();
 await page.locator('#brewing-help:visible').waitFor();
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 assert.equal(await tip.count(),0);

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
  await back();
  await back();
  await back();
  await page.locator('#cabinet-scene[hidden]').waitFor({state:'attached'});
  await hit('computer');
  await click('#desktop-records');
  await page.locator('#computer-report .visit-note').waitFor();
  assert.equal(await page.evaluate(()=>JournalReplay.capture().computer),undefined);
  await back();
  await page.locator('#computer-home:visible').waitFor();
  await back();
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
 await revisit('.map-clinic');
 await click('.map-room-visit [data-return]');
 await page.waitForFunction(()=>!ClinicMap.visiting&&!ClinicMap.travelling);
 assert.equal(await page.evaluate(()=>Chapter3.step),'c4-case');
 await start('medical',3);
 await click('#chapter-three [data-trace=computer]');
 await click('#desktop-records');
 await back();
 await page.locator('#computer-home:visible').waitFor();
 assert.equal(await page.evaluate(()=>Chapter3.step),'medical');
 await back();
 await page.waitForFunction(()=>Chapter3.step==='brew');
 assert.deepEqual(errors,[]);
 console.log('通过：五处立绘、开场邮箱、配药柜首次指引、问诊、解锁门槛、回访及任务推进');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await check(await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
