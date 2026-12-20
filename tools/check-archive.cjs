// Exercise a cold chapter restore, page turns and bag inspection against a delayed paper.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]);

async function check(browser,lang){
 const page=await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'});
 page.setDefaultTimeout(8500);
 const errors=[],paper=[];
 page.on('pageerror',err=>errors.push(err.message));
 let release;
 const gate=new Promise(resolve=>{release=resolve});
 await page.route(/\/(?:archive-binder|identity-paper|folio)\.png(?:\.webp)?(?:\?.*)?$/,async route=>{
  paper.push(route.request().url());
  if(paper.length===1)await gate;
  await route.continue();
 });
 await page.goto(new URL('?mode=explore&demo=experimentFile&lang='+lang,root).href,{waitUntil:'domcontentloaded'});
 const pending=page.locator('.archive-sheet[data-pending]');
 await pending.waitFor({state:'attached'});
 await page.waitForTimeout(450);
 assert.equal(await pending.locator('table').isVisible(),false);
 assert.equal(await page.locator('.paper-turn').isVisible(),false);
 assert.equal(paper.length,1);assert.match(paper[0],/archive-binder/);
 release();
 async function checkStock(sheet){
  const stock=sheet.locator('.archive-stock');
  assert.equal(await stock.evaluate(img=>img.currentSrc),paper[0]);
  assert(await stock.evaluate(img=>{
   const a=img.getBoundingClientRect(),b=img.closest('.archive-sheet').getBoundingClientRect();
   return img.complete&&img.naturalWidth>0&&['top','bottom','left','right'].every(side=>Math.abs(a[side]-b[side])<=1);
  }),'The paper must cover the full archive page');
 }
 async function visible(key){
  const sheet=page.locator('.c4-reading .archive-sheet[data-file='+key+']');
  await sheet.waitFor();
  await checkStock(sheet);
  assert(await sheet.locator('.archive-ink').evaluate(ink=>ink.scrollHeight<=ink.clientHeight+1&&ink.scrollWidth<=ink.clientWidth+1));
  if(lang==='en')assert.doesNotMatch(await sheet.innerText(),/\p{Script=Han}/u);
  return sheet;
 }
 await visible('experiment');
 await page.locator('.paper-turn').click();
 const form=await visible('form');
 assert.equal(await form.locator('.c4-redacted').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(57, 46, 43)');
 await page.locator('.paper-turn').click();
 const identity=await visible('identity');
 assert.equal(await identity.locator('.zero-number').textContent(),'STIN20213303');
 assert.equal(new Set(paper).size,1);
 await page.goto(new URL('?mode=explore&demo=earlyPage&lang='+lang,root).href);
 await visible('zero');
 await page.locator('.paper-turn').click();
 await visible('later');
 await page.locator('.paper-turn').click();
 await visible('zero');
 await page.evaluate(()=>GameState.inventory.find(item=>item.id==='zero-zero').inspect());
 const bag=page.locator('#inventory-reader[open] .archive-sheet');
 const ink=bag.locator('.archive-ink');
 await ink.waitFor();
 await checkStock(bag);
 assert.equal(await ink.locator('table').count(),2);
 await ink.evaluate(el=>el.scrollTop=el.scrollHeight);
 assert(await ink.evaluate(el=>el.scrollTop>0&&el.querySelectorAll('table')[1].getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom+1));
 await checkStock(bag);
 // Restoring the evidence must expose the same stock on all eight records.
 const keys=['zero','later','modern','old','experiment','form','identity','staff'];
 await page.locator('#inventory-reader .item-reader-close').click();
 await page.evaluate(evidence=>Chapter4.restoreItems({evidence}),keys);
 const notices=await page.evaluate(()=>DialogueJournal.entries.filter(r=>r.kind==='notice').map(r=>r.text));
 assert.ok(notices.includes('身份转换记录已放入背包'));
 assert.ok(!notices.includes('工作人员档案已放入背包'));
 assert.doesNotMatch(await page.locator('#item-notice').textContent(),/工作人员档案|Staff Record/i);
 for(const key of keys.slice(2)){
  await page.evaluate(id=>GameState.inventory.find(item=>item.id==='zero-'+id).inspect(),key);
  await bag.waitFor();
  assert.equal(await bag.getAttribute('data-file'),key);
  await checkStock(bag);
  await page.locator('#inventory-reader .item-reader-close').click();
 }
 // An old receipt stays out of the journal without hiding the adjacent pickup.
 await page.evaluate(()=>DialogueJournal.open({historyVersion:2,journal:['工作人员档案','工作证'].map((name,i)=>({
  id:'event-'+i,kind:'notice',speaker:'系统提示',text:name+'已放入背包'
 }))}));
 const receipts=page.locator('#dialogue-journal[open] li[data-kind=notice]');
 assert.equal(await receipts.count(),1);
 assert.match(await receipts.innerText(),/工作证|Staff ID/i);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(lang,'archive cold load, record turns and inventory OK');
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}
 finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
