// Exercise the same six-second opening shot, closing credits and reward in both languages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const base=new URL(process.argv[2]);

async function check(browser,lang){
 const page=await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'});
 page.setDefaultTimeout(15000);
 const errors=[],pictures=new Set();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{
  if(r.status()>=400)errors.push(r.url());
  if(r.url().includes('/clinic-bay'))pictures.add(r.url());
 });
 const capture=async name=>{
  if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],lang+'-'+name+'.png')});
 };
 const picture=lang==='zh'?'clinic-bay.png':'clinic-bay-en.png';
 await page.goto(new URL('?mode=explore&demo=endings&scene=trialSign&lang='+lang,base).href,{waitUntil:'domcontentloaded'});
 const intro=page.locator('#chapter-three[data-step=c4-trialSign]');
 await intro.waitFor();
 const src=await intro.evaluate(async el=>{
  const url=el.style.getPropertyValue('--third-art').match(/url\("([^"]+)"\)/)[1];
  const img=new Image();img.src=url;await img.decode();
  return img.src;
 });
 assert(src.includes('/'+picture),src);
 await page.waitForTimeout(300);
 await capture('clinic');
 const card=page.locator('#chapter-three[data-step=c4-final] .c4-credits');
 const notice=card.locator('.ending-outcomes + .c4-reward');
 await notice.waitFor();
 await page.locator('.ending-curtain').waitFor({state:'detached'});
 const finalSrc=await page.locator('.ending-scene').evaluate(async el=>{await el.decode();return el.src});
 assert.equal(finalSrc,src);
 assert.deepEqual([...pictures],[src]);
 const results=card.locator('.ending-outcomes span');
 assert.equal(await results.count(),2);
 assert.match(await results.first().innerText(),/Vitra/);
 assert.match(await results.last().innerText(),/Nox/);
 assert.match(await notice.innerText(),lang==='zh'?/医者自医/:/Heal Thyself/);
 const [outcome,reward]=await Promise.all([card.locator('.ending-outcomes').boundingBox(),notice.boundingBox()]);
 assert(reward.y>outcome.y+outcome.height&&reward.y+reward.height<=832);
 assert.equal(await page.locator('#chapter-three>.c4-reward').count(),0);
 await capture('end');
 assert.deepEqual(errors,[]);
 console.log(lang,'clinic and trial credits match, inline achievement OK',src);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await Promise.all(['zh','en'].map(lang=>check(browser,lang)))}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
