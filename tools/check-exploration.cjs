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
 console.log('通过：五处立绘、问诊、解锁门槛、回访及任务推进');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await check(await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
