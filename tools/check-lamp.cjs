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
 const before=await journalSize(),start=await page.evaluate(()=>performance.now());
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
 await toggle.click();
 await page.waitForFunction(()=>{
  const value=Number(getComputedStyle(document.querySelector('.ch2-scenery[data-room=lab]'),'::after').opacity);
  return value>0&&value<1;
 });
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ch2-scenery[data-room=lab]'),'::after').opacity==='0');
 await toggle.click();
 await bulb.evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
 await button('查看桌上的两张纸','Read the two sheets on the desk').click();
 await page.locator('#chapter-two[data-step=ink] .ink-lit').waitFor();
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
 assert.ok(duration>=400&&duration<700,'Pulse took '+duration+'ms');
 assert.equal(overlap,false,'Both halves of the answer appeared together');
 assert.ok(Math.max(...samples)>.9&&samples.some(x=>x>0&&x<1));
 await next('ch2-ink-1');
 await page.locator('.desk-lamp').waitFor();
 assert.equal(await page.evaluate(()=>Chapter2.bookmark().seenDark),false);
 assert.equal(await button('整理记录','Reconstruct').count(),0);
 await help.click();
 await guide.locator('.guide-ink').waitFor();
 assert.equal(await guide.locator('.guide-record,[data-guide-page]').count(),0);
 await guide.locator('[data-guide-close]').click();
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
 await button('整理记录','Reconstruct').click();
 await help.click();
 await guide.locator('[data-guide-page="1"]').click();
 assert.deepEqual(await guide.locator('dd').allTextContents(),await page.evaluate(()=>Chapter2.recordAnswers));
 await guide.locator('[data-guide-close]').click();
 assert.deepEqual(await page.locator('.answer-sheet input').evaluateAll(fields=>fields.map(f=>f.value)),['','']);
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'});
 await open('ink-off');
 await button('打开台灯','Switch on').waitFor();
 assert.equal(await page.locator('.ink-overlay').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
 await button('打开台灯','Switch on').click();
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ink-lit header')).opacity==='1');
 assert.deepEqual(errors,[]);
 console.log(lang,Math.round(duration)+' ms, repeated reminders, gated guide, desk fades, discovery and narrow restore OK');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
