// Inspect every painted prefix, including short captions that finish between Playwright polls.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]);
async function check(browser,lang){
 const en=lang==='en',errors=[];
 const page=await browser.newPage({viewport:en?{width:844,height:390}:{width:1440,height:810},reducedMotion:'no-preference'});
 page.setDefaultTimeout(18000);
 page.on('pageerror',err=>errors.push(err.message));
 await page.addInitScript(()=>{
  window.captions=[];
  new MutationObserver(records=>{
   if(!records.some(r=>r.target.parentElement?.closest('.story-transition')))return;
   // Observe after the English localization pass, before the next paint.
   queueMicrotask(()=>{
    const h=document.querySelector('.story-transition h1');
    if(!h?.textContent||h.textContent===captions.at(-1)?.text)return;
    const {left,right}=h.getBoundingClientRect();
    captions.push({text:h.textContent,left,right,opacity:getComputedStyle(h).opacity,fade:h.getAnimations().length>0});
   });
  }).observe(document,{subtree:true,childList:true,characterData:true});
 });
 const visit=query=>page.goto(new URL('?lang='+lang+query,root).href);
 const demo=async query=>{
  await visit('&mode=explore&demo='+query);
  await page.waitForFunction(()=>!!window.Chapter4);
 };
 const typed=async phrase=>{
  await page.waitForFunction(s=>window.captions.at(-1)?.text===s,phrase);
  const ticks=await page.evaluate(()=>window.captions);
  assert.deepEqual(ticks.map(t=>t.text),Array.from(phrase,(_,i)=>phrase.slice(0,i+1)));
  assert(ticks.every(t=>!t.fade&&t.opacity==='1'&&t.left>=0&&t.right<=page.viewportSize().width&&Math.abs(t.left-ticks[0].left)<1),JSON.stringify(ticks));
  await page.locator('.story-transition').waitFor({state:'detached'});
  console.log(lang,'typed',phrase);
 };
 const faded=async labels=>{
  await page.waitForFunction(n=>window.captions.length>=n,labels.length);
  const rows=await page.evaluate(()=>window.captions);
  assert.deepEqual(rows.map(t=>t.text),await page.evaluate(a=>a.map(ClinicText),labels));
  assert(rows.every(t=>t.fade),JSON.stringify(rows));
  console.log(lang,'faded',labels.join(' / '));
 };
 for(const n of [1,2,3,4]){
  await visit('');
  await page.getByRole('button',{name:en?'Load Game':'读取存档',exact:true}).first().click();
  await Promise.all([page.waitForNavigation(),page.locator('[data-chapter-start="'+n+'"]').click()]);
  if(n===4){
   await page.locator('#pharmacist-name').fill('Lin');
   await page.locator('#name-form button[type=submit]').click();
  }
  await typed(en?'Chapter '+n:'第'+'一二三四'[n-1]+'章');
 }
 for(const [step,round,zh,english] of [['days',4,'几天后','A Few Days Later'],['days',6,'几天后','A Few Days Later'],['c4-tomorrow',6,'第二天','The Next Day']]){
  await demo('room');
  await page.evaluate(({step,round})=>Chapter3.start({checkpoint:{step,round,chapter4:step.startsWith('c4-'),extended:true}}),{step,round});
  await typed(en?english:zh);
 }
 await demo('endings&pair=11');
 await typed(en?'Two weeks later':'两周后');
 await demo('personnel');
 await page.locator('.personnel-screen > button').click();
 await faded(['半年后']);
 await page.locator('.clinic-plaque').waitFor();
 await demo('endings&ending=career-bad');
 await faded(['几周后']);
 for(const who of ['vitra','nox']){
  await demo('room');
  const title=await page.evaluate(who=>{
   const endings={career:'revoked',vitra:'recovered',nox:'recovered'};
   Chapter4.interlude({step:'c4-'+who+'Card',endings},()=>{},()=>{});
   return Chapter4Endings.caption(who,endings);
  },who);
  await faded(who==='nox'?[title,'几周后']:[title]);
 }
 assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await Promise.all(['zh','en'].map(lang=>check(browser,lang)))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
