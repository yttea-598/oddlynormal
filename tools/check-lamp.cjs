// Run against a local web build, e.g. node tools/check-lamp.cjs http://127.0.0.1:4420/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]);

async function check(browser,lang){
 const en=lang==='en';
 const page=await browser.newPage({viewport:{width:1470,height:832}});
 page.setDefaultTimeout(7000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 // Start the clock when the scene appears, before the guide is opened and closed.
 await page.addInitScript(()=>{
  window.stepStart={};
  new MutationObserver(()=>{
   const step=document.querySelector('#chapter-two')?.dataset.step;
   if(step)window.stepStart[step]??=performance.now();
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-step']});
 });
 const open=async demo=>page.goto(new URL('?mode=explore&lang='+lang+'&demo='+demo,base).href);
 const button=(zh,english)=>page.getByRole('button',{name:en?english:zh,exact:true});
 const next=async id=>{
  await page.waitForFunction(id=>document.querySelector('#dialogue').dataset.entry===id&&NarrativeDialogue.active&&!NarrativeDialogue.busy,id);
  await page.evaluate(()=>{if(NarrativeDialogue.typing)NarrativeDialogue.next();NarrativeDialogue.next()});
 };
 const help=page.locator('#puzzle-help'),guide=page.locator('#craft-tutorial[open] .puzzle-sheet');
 async function blank(){
  await help.click();
  await guide.waitFor();
  assert.equal(await guide.innerText(),'');
  assert.equal(await guide.locator('button,img,.guide-ink,.guide-record').count(),0);
  await page.keyboard.press('Escape');
 }
 await open('lamp');
 await blank();
 const reminder=page.locator('#dialogue[data-entry="ch2-labArrival-1"][data-passive]');
 const journalSize=()=>page.evaluate(()=>DialogueJournal.entries.length);
 const before=await journalSize(),start=await page.evaluate(()=>stepStart.lamp);
 for(let cycle=1;cycle<=2;cycle++){
  await reminder.waitFor({timeout:11000});
  const t=await page.evaluate(()=>performance.now())-start;
  assert.ok(t>=cycle*7800&&t<=cycle*9000,'Lamp reminder appeared at '+t+'ms');
  assert.match(await reminder.locator('#conversation-measure').textContent(),en?/desk lamp/:/那里有个台灯/);
  assert.equal(await journalSize(),before);
  if(cycle===1)await reminder.waitFor({state:'hidden'});
 }
 // The passive thought must let the very first click operate the switch.
 await button('台灯','Desk Lamp').click();
 await next('ch2-paperDiscovery-0');
 await blank();
 await page.waitForTimeout(8300);
 assert.equal(await reminder.count(),0);
 const toggle=button('开关台灯','Toggle lamp');
 const bulb=page.locator('.ch2-scenery[data-room=lab]');
 await page.setViewportSize({width:1470,height:920});
 await toggle.click();
 await page.waitForFunction(()=>{
  const value=Number(getComputedStyle(document.querySelector('.ch2-scenery[data-room=lab]'),'::after').opacity);
  return value>0&&value<1;
 });
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ch2-scenery[data-room=lab]'),'::after').opacity==='0');
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ch2-scenery .still-props'),'::after').opacity==='0.6');
 assert.ok(await bulb.evaluate(el=>{
  const props=el.querySelector('.still-props'),shade=getComputedStyle(props,'::after');
  const top=props.getBoundingClientRect().top+parseFloat(shade.top);
  return top<=.5&&top+parseFloat(shade.height)>=innerHeight-.5&&getComputedStyle(el).boxShadow==='none';
 }),'Darkness should cover the entire extended floor without a second shadow');
 await toggle.click();
 await bulb.evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
 await button('查看桌上的两张纸','Read the two sheets on the desk').click();
 await page.locator('#chapter-two[data-step=ink] .ink-lit').waitFor();
 assert.ok(await page.locator('#chapter-two .ch2-scenery[data-room=desk]').evaluate(art=>{
  const rect=art.getBoundingClientRect();
  return rect.top>0&&rect.top<=parseFloat(getComputedStyle(art,'::before').height)&&
   rect.bottom+parseFloat(getComputedStyle(art,'::after').height)>=innerHeight;
 }),'Desk grain should reach both edges without stretching the documents');
 await page.evaluate(()=>{
  const desk=document.querySelector('#chapter-two');
  const pulse=window.pulse={samples:[],overlap:false};
  function frame(t){
   if(desk.classList.contains('ink-peek')){
    pulse.start??=t;
    const glow=+getComputedStyle(desk.querySelector('.ink-overlay')).opacity;
    if(glow>0&&+getComputedStyle(desk.querySelector('.ink-lit header')).opacity>0)pulse.overlap=true;
    pulse.samples.push(glow);
   }else if(pulse.start){pulse.duration=t-pulse.start;return}
   requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 });
 await next('ch2-ink-0');
 await page.waitForFunction(()=>window.pulse.duration>0);
 const {duration,samples,overlap}=await page.evaluate(()=>pulse);
 assert.ok(duration>=160&&duration<310,'Pulse took '+duration+'ms');
 assert.equal(overlap,false,'Both halves of the answer appeared together');
 assert.ok(Math.max(...samples)>.9&&samples.some(x=>x>0&&x<1));
 await next('ch2-ink-1');
 await page.locator('.desk-lamp').waitFor();
 assert.equal(await page.locator('#chapter-two .ch2-point:not(.desk-lamp)').count(),0,'Only the lamp should be a hotspot on the close-up');
 assert.equal(await page.evaluate(()=>Chapter2.bookmark().seenDark),false);
 assert.equal(await button('整理记录','Reconstruct').count(),0);
 await help.click();
 await guide.locator('.guide-ink').waitFor();
 assert.equal(await guide.locator('.guide-record,[data-guide-page]').count(),0);
 await guide.locator('[data-guide-close]').click();
 const inkReminder=page.locator('#dialogue[data-entry="ch2-ink-1"][data-passive]');
 const inkBefore=await journalSize(),inkStart=await page.evaluate(()=>stepStart.record);
 for(let cycle=1;cycle<=2;cycle++){
  await inkReminder.waitFor({timeout:11000});
  const elapsed=await page.evaluate(()=>performance.now())-inkStart;
  assert.ok(elapsed>=cycle*7800&&elapsed<=cycle*9000,'Ink reminder appeared at '+elapsed+'ms');
  assert.match(await inkReminder.locator('#conversation-measure').textContent(),en?/that page just glow/:/刚才纸上是不是有什么东西亮了一下/);
  assert.equal(await journalSize(),inkBefore);
  assert.equal(await page.evaluate(()=>Chapter2.bookmark().seenDark),false);
  if(cycle===1)await inkReminder.waitFor({state:'hidden'});
 }
 await button('关闭台灯','Switch off').click();
 await page.waitForFunction(()=>{
  const desk=document.querySelector('#chapter-two');
  const dim=+getComputedStyle(desk,'::before').opacity;
  const lit=+getComputedStyle(desk.querySelector('.ink-lit header')).opacity;
  const glow=+getComputedStyle(desk.querySelector('.ink-overlay')).opacity;
  return dim>.01&&dim<.29&&lit>0&&lit<1&&glow===0;
 });
 await next('ch2-discovery-0');
 await button('整理记录','Reconstruct').waitFor();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ink-overlay')).opacity==='1');
 await button('打开台灯','Switch on').click();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ink-overlay')).opacity==='0');
 assert.equal(await page.evaluate(()=>Chapter2.bookmark().seenDark),true);
 await page.waitForTimeout(8300);
 assert.equal(await inkReminder.count(),0);
 const paper=await page.locator('.desk-document.ink-lit').elementHandle();
 await button('整理记录','Reconstruct').click();
 assert.ok(await paper.evaluate(el=>el.isConnected&&el.textContent.length>0),'The desk record must stay behind the form');
 await help.click();
 await guide.locator('[data-guide-page="1"]').click();
 assert.deepEqual(await guide.locator('dd').allTextContents(),await page.evaluate(()=>Chapter2.recordAnswers));
 await guide.locator('[data-guide-close]').click();
 assert.deepEqual(await page.locator('.answer-sheet input').evaluateAll(fields=>fields.map(f=>f.value)),['','']);
 const answers=await page.evaluate(()=>Chapter2.recordAnswers);
 for(const [i,value] of answers.entries())await page.locator('.answer-sheet input').nth(i).fill(value);
 await button('整理记录','Reconstruct').click();
 for(const suffix of ['','~2','~3'])await next('ch2-solved-0'+suffix);
 const view=button('查看辅助原料配方','View additive recipes');
 await view.waitFor();
 const thought=page.locator('#dialogue[data-entry="ch2-hint-research-2"]');
 await thought.waitFor();
 assert.ok(await view.isHidden(),'The reminder should not cover a visible recipe button');
 await next('ch2-hint-research-2');
 await thought.waitFor({state:'hidden'});
 async function positions(control){
  const boxes=[];
  for(const [width,height] of [[1470,832],[844,390],[568,320],[390,844]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const box=await control.boundingBox();
   assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height);
   assert.ok(await control.evaluate(b=>{
    const r=b.getBoundingClientRect();
    return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }),'Recipe control blocked at '+width+'x'+height);
   boxes.push(box);
  }
  return boxes;
 }
 const viewPositions=await positions(view);
 await view.click();
 await page.locator('#chapter-two[data-step=formula]').waitFor();
 assert.equal(await view.count(),0);
 assert.deepEqual(await positions(button('收录药方','Save recipes')),viewPositions);
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await open('ink-off');
 await button('打开台灯','Switch on').waitFor();
 assert.equal(await page.locator('.ink-overlay').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
 await button('打开台灯','Switch on').click();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ink-lit header')).opacity==='1');
 assert.deepEqual(errors,[]);
 console.log(lang,Math.round(duration)+' ms, both lamp reminders, gated guide, desk fades, discovery and narrow restore OK');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
