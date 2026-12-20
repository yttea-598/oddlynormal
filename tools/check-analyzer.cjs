// node tools/check-analyzer.cjs http://127.0.0.1:49021/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]);
async function check(browser,lang){
 const page=await browser.newPage({viewport:{width:1412,height:746},reducedMotion:'reduce'});
 const errors=[];
 page.setDefaultTimeout(9000);
 page.on('pageerror',e=>errors.push(e.message));
 const click=s=>page.locator(s).click(),wait=s=>page.locator(s).waitFor();
 const lab='#chapter-three [data-trace=lab]',panel='.analyzer-home:not(.preparing)';
 const home=()=>wait(panel),sample=panel+' [data-module=sample]',recipes=panel+' [data-module=recipes]';
 const off=panel+' .instrument-off',back='.corner-back:popover-open',reader='#inventory-reader[open]';
 const records=[2,3].map(round=>({round,patient:round===2?'Nox':'Vitra',medicine:'stabilizer',formula:[{id:1,ml:3},{id:3,ml:2}],harmony:57}));
 const start=async(step,flags={})=>{
  await page.goto(new URL('?mode=explore&demo=frames&lang='+lang,base).href);
  await wait('#chapter-two[data-step=frames]');
  await page.evaluate(checkpoint=>Chapter3.start({checkpoint}),{round:3,records,step,newRead:true,...flags});
 };
 const aligned=async()=>{
  await home();
  const face=await page.locator(panel+' .instrument-face').boundingBox();
  assert.deepEqual(face,await page.locator(panel).boundingBox());
  assert.equal(await page.locator(panel+' img').evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>0)),true);
  assert.ok(await page.isDisabled(panel+' [data-module=archives]'));
  return face;
 };
 await start('oldLab');await click(lab);
 const initial=await aligned();
 assert.ok(await page.isDisabled(recipes));
 await click(sample);await click('#chapter-three[data-step=oldSelect] .terminal-body button');
 await wait('.c4-analysis');
 const result='#chapter-three[data-step=oldResult] .c4-document';
 await wait(result);assert.match(await page.innerText(result),/88/);
 await click('#chapter-three [data-scene-back]');await click(sample);
 await wait(result);await click('.c4-page-actions button:first-child');
 await wait('#chapter-three[data-step=difference]');
 // 旧存档再次选择已保存的报告，不能出现重新检测、重新保存的动作。
 await start('oldTesting',{oldRead:true,comparison:true});
 await wait(result);
 assert.equal(await page.locator('.c4-page-actions button').count(),2);
 await click('.c4-page-actions button:first-child');await click(recipes);
 await click('.c4-page-actions button:first-child');
 await wait('#mail-notice:not([hidden])');await wait('#item-notice:not([hidden])');
 await click(lab);assert.deepEqual(await aligned(),initial);
 const pending=()=>page.evaluate(()=>[Chapter3.step,VisitAppointment.awaitingVisit,VisitAppointment.unreadVisit,
   GameState.inventory.filter(item=>item.id==='third-old-report').length]);
 for(const unread of [true,false]){
  await click(sample);await wait(reader+' .assay-result');
  assert.match(await page.innerText(reader+' .assay-result'),/88/);
  await click(back);await home();await click(recipes);await wait(reader+' .assay-result');
  assert.equal(await page.locator(reader+' .new-recipe').count(),2);
  await page.keyboard.press('Escape');await home();
  await click(off);
  assert.deepEqual(await pending(),['returnClinic',true,unread,1]);
  await click('#clinic-mail');await wait('.appointment-body');
  if(unread){
   // 读了信但没选择接诊。离开电脑再点分析仪。
   for(const next of ['inbox','home','closed']){
    await click(back);
    await page.waitForFunction(v=>v==='closed'?!ComputerScene.active:ComputerScene.view===v,next);
   }
   await click(lab);await aligned();
  }
 }
 await click('.mail-accept.primary');await page.waitForFunction(()=>Chapter3.round===4);
 await start('returnClinic',{comparison:true,oldRead:true,extended:true});
 await Promise.all([page.waitForNavigation(),page.evaluate(()=>{
  const at=JournalReplay.capture();
  JournalReplay.open([{id:'',kind:'action',text:'查看了「旧药剂分析仪」。',at}],0,'小秋');
 })]);
 await home();await click(sample);await wait(reader+' .assay-result');await click(back);await click(off);
 assert.deepEqual(await pending(),['returnClinic',true,true,1]);
 await start('appointment',{round:5,comparison:true,oldRead:true,extended:true});
 await click('#clinic-map-button');await click('#clinic-map [data-room=lab]');
 await page.waitForFunction(()=>ClinicMap.visiting&&!ClinicMap.travelling);
 await click('.map-room-visit [data-trace=lab]');await aligned();
 await click(recipes);await wait(reader+' .assay-result');await click(back);await click(off);
 await click('.map-room-visit [data-return]');await page.waitForFunction(()=>!ClinicMap.visiting&&!ClinicMap.travelling);
 assert.deepEqual(await pending(),['appointment',true,true,1]);
 assert.deepEqual(errors,[]);
 await page.close();console.log(lang,'old analyzer, first scan, report, recipe, Nox appointment, save, journal and map OK');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
