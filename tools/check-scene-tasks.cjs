// 在构建后用独立 Chrome 会话检查跨场景提示、误触和回看。
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]);
async function check(page){
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6500);
 const el=s=>page.locator(s).first(),click=s=>el(s).click();
 const task=el('#scene-task');
 const open=async(demo='frames',lang='zh')=>{
  await page.goto(new URL('?mode=explore&lang='+lang+'&demo='+demo,base).href);
  // Navigation can finish before the async game archives have been unpacked.
  await page.waitForFunction(()=>!!window.Chapter1);
  if(demo==='frames')await el('#chapter-two[data-step=frames]').waitFor();
 };
 const start=async(step,round,lang='zh')=>{
  await open('frames',lang);
  await page.evaluate(([step,round])=>{
   if(round===2){Chapter2.stop();return Chapter2.start({checkpoint:{step,solved:step==='entrance'}})}
   const first={round:1,patient:'Vitra',medicine:'stabilizer',formula:[{id:1,ml:3},{id:3,ml:2}],harmony:57};
   return Chapter3.start({checkpoint:{first,step,round,permission:step==='permission',extended:round>=6,chapter4:step.startsWith('c4-'),dialogueMoved:step.startsWith('c4-')}});
  },[step,round]);
 };
 async function pending(match,wait=3200){
  await task.waitFor({timeout:14000});
  const text=await task.innerText();
  if(match)assert.match(text,match);
  await page.waitForTimeout(wait);
  assert.equal(await task.isVisible(),true,text);
  assert.equal(await task.innerText(),text);
  return text;
 }
 async function completed(){
  await page.waitForFunction(()=>document.querySelector('#scene-task').hidden);
 }
 async function menu(){
  const copy=await task.innerText();
  await click('#menu-toggle');await click('#menu-toggle');
  await task.waitFor();assert.equal(await task.innerText(),copy);
 }
 await open('room');await page.waitForFunction(()=>!!window.RegisterScene);
 await page.evaluate(()=>RegisterScene.open());await el('#reading-hint').waitFor({timeout:9000});
 await page.mouse.move(400,430);await page.mouse.wheel(0,50);await page.waitForTimeout(1000);
 assert.ok(await el('#reading-hint').isVisible());
 await page.evaluate(()=>RegisterScene.close());await el('#reading-hint').waitFor({state:'hidden'});
 console.log('register prompt OK');
 await open('room');await page.evaluate(()=>{GameState.flags.reportReviewed=true;GameState.setStage('print');return FollowupChapter.print()});
 await pending(/打印/);await menu();await click('#printed-report');await completed();console.log('printed report OK');
 await open('cabinet');await pending(/开锁/);await menu();await click('#cabinet-lock-hotspot');await completed();console.log('lock OK');
 await open('room');await page.evaluate(async()=>{await Chapter1.restore({name:'药剂师',stage:'archive',flags:{reportCollected:true,basicRead:true,registerCollected:true,guideCollected:true,lockThought:true,cabinetSeen:true,cabinetUnlocked:true},journal:[],historyVersion:2});CabinetScene.open()});
 await pending(/归档/);await click('#inventory-bag');await pending(/归档/,500);
 await page.evaluate(()=>{CabinetPuzzle.archive(PatientReport.id,{x:170,y:620})});
 await completed();
 const next=async()=>{await page.waitForFunction(()=>NarrativeDialogue.active&&!NarrativeDialogue.busy);await page.evaluate(()=>{if(NarrativeDialogue.typing)NarrativeDialogue.next();NarrativeDialogue.next()})};
 await next();await pending(/指南/);await click('#cabinet-old-guide');await el('#inventory-reader[open] .archive-book').waitFor();
 await click('[data-turn="1"]');
 for(let i=0;i<6&&await el('[data-transcribe]').isHidden();i++){
  await page.waitForTimeout(340);
  if(await page.evaluate(()=>NarrativeDialogue.active))await next();
 }
 await click('[data-transcribe]:visible');
 await page.waitForFunction(()=>StoryPrompt.active&&!StoryPrompt.busy);
 await page.evaluate(()=>StoryPrompt.next());
 await pending(/关好柜门/);await click('.cabinet-door-hit');await pending(/返回诊室/);await page.evaluate(()=>CabinetScene.close());await completed();
 console.log('file, guide, close and return OK');
 for(const lang of ['zh','en']){
  await start('toLab',3,lang);
  const text=await pending(lang==='zh'?/地图/:/map/);
  await menu();
  const count=await page.evaluate(()=>DialogueJournal.entries.length);
  await click('#clinic-map-button');await click('#clinic-map .map-close');
  await task.waitFor();
  assert.equal(await page.evaluate(()=>DialogueJournal.entries.length),count);
  await click('#clinic-map-button');await click('#clinic-map [data-room=gallery]');
  await page.waitForFunction(()=>ClinicMap.visiting==='gallery'&&!ClinicMap.travelling);
  assert.equal(await page.locator('.map-room-visit nav>span').count(),0);
  await click('.map-room-visit [data-return]');
  await page.waitForFunction(()=>!ClinicMap.visiting&&!ClinicMap.travelling);
  await task.waitFor();assert.equal(await task.innerText(),text);
  await click('#clinic-map-button');await click('#clinic-map [data-room=lab]');
  await page.waitForFunction(()=>Chapter3.step==='oldLab'&&!ClinicMap.travelling);
  await pending(/Vitra/);
  await click('#chapter-three [data-trace=papers]');
  await el('.review-desk .formula-sheet').waitFor();
  await page.keyboard.press('Escape');await task.waitFor();
  await click('#chapter-three [data-trace=lab]');await completed();
  console.log(lang,'map, unrelated visits and old analyzer OK');
  const recipes='#chapter-three[data-step=oldHome] [data-module=recipes]';
  await el(recipes).waitFor();assert.ok(await el(recipes).isDisabled());
  // 已收录的旧存档仍可从旧目录进入配方，返回和再次进入都只需一次点击。
  await open('frames',lang);
  await page.evaluate(()=>Chapter3.start({checkpoint:{round:6,step:'document',comparison:true,extended:true}}));
  const rows=page.locator('#chapter-three[data-step=recipes] .new-recipe');
  await rows.first().waitFor();assert.equal(await rows.count(),2);
  await click('#chapter-three [data-scene-back]');await click(recipes);
  await rows.first().waitFor();await click('.c4-page-actions button');await el(recipes).waitFor();
  console.log(lang,'recipe navigation and old saves OK');
 }
 for(const lang of ['zh','en']){
  await open('frames',lang);
  await page.evaluate(()=>Chapter3.start({checkpoint:{step:'recipes',round:3,oldRead:true,newRead:true,comparison:true}}));
  await click('#chapter-three .c4-page-actions button');
  const bag=el('#item-notice'),mail=el('#mail-notice');
  await mail.waitFor();await bag.waitFor();
  assert.equal(await mail.innerText(),lang==='zh'?'收到一封新邮件：复诊预约。':'New mail received: Follow-up appointment.');
  assert.equal(await bag.innerText(),lang==='zh'?'治愈与冷却已收录至药方。':'Heal and Cool recipes saved.');
  const [top,bottom]=await Promise.all([mail.boundingBox(),bag.boundingBox()]);
  assert.ok(top.y+top.height<bottom.y&&Math.abs(top.x-bottom.x)<1);
  await mail.click();await mail.waitFor({state:'hidden'});
  assert.ok(await bag.isVisible());
  assert.ok(await page.evaluate(()=>ComputerScene.active));
  console.log(lang,'separate mail and recipe notices OK');
 }
 await start('reviewNew',3);
 await pending(/14/);
 await click('#chapter-three [data-trace=computer]');await click('#desktop-records');
 await click('.record-nav button[aria-current=true]');
 assert.ok(await task.isVisible());
 await click('.record-nav button[aria-current=false]');await completed();
 console.log('Matching date OK');
 await start('compare',3);
 await pending(/两份/);
 await click('#inventory-bag');await click('#inventory [data-item-id=old_guide]');
 await el('#inventory-reader[open] .guide-comparison').waitFor();
 await page.keyboard.press('Escape');await completed();
 console.log('Guide comparison OK');
 for(const [step,round,target] of [
  ['nextRoom',2,'door'],['entrance',2,'entrance'],['brew',2,'dispensary'],
  ['observe',4,'wound'],['brew',5,'dispensary'],
  ['c4-case',6,'record'],['c4-samplePickup',6,'sample'],['c4-experiment',6,'record'],
  ['c4-identityForm',6,'.paper-turn'],['archiveMap',6,'#clinic-map-button'],['permission',6,'.old-analyzer button']
 ]){
  await start(step,round);
  if(step==='permission'){
   await page.waitForFunction(()=>NarrativeDialogue.active&&!NarrativeDialogue.busy&&!NarrativeDialogue.typing);
   await page.evaluate(()=>NarrativeDialogue.next());
  }
  const copy=await pending();
  await menu();
  if(step==='permission')await page.locator('.old-analyzer button').filter({hasText:'关闭设备'}).click();
  else await click(/^[.#]/.test(target)?target:'[data-trace="'+target+'"]');
  if(step==='archiveMap')await click('#clinic-map [data-room=lab]');
  await completed();
  console.log(round,step,copy);
 }
 assert.deepEqual(errors,[]);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await check(await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
