// node tools/check-puzzle-help.cjs http://127.0.0.1:4420/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]);
async function check(browser,lang){
 const page=await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'});
 page.setDefaultTimeout(root.protocol==='https:'?18000:6000);
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 const demo=async name=>page.goto(new URL('?mode=explore&lang='+lang+'&demo='+name,root).href);
 const help=page.locator('#puzzle-help'),sheet=page.locator('#craft-tutorial[open] .puzzle-sheet');
 const click=selector=>page.locator(selector).click();
 const hidden=async()=>{
  await help.waitFor({state:'hidden'});
  await help.evaluate(el=>el.click());
  assert.equal(await sheet.count(),0);
 };
 const read=async selector=>{
  await help.click();
  await sheet.locator(selector).first().waitFor();
  const copy=await sheet.innerText();
  if(lang==='en')assert.doesNotMatch(copy,/\p{Script=Han}/u);
  await sheet.locator('[data-guide-close]').click();
  return copy;
 };
 await demo('cabinet');
 await page.locator('#cabinet-lock-hotspot').waitFor();
 await hidden();
 await click('#cabinet-lock-hotspot');
 await read('.pixel-lock');
 await page.keyboard.press('Escape');
 await page.locator('#cabinet-scene[data-view=front]').waitFor();
 await hidden();
 await demo('frames');
 await read('.guide-frames');
 await demo('entrance');
 await page.locator('#chapter-two[data-step=entrance]').waitFor();
 await hidden();
 await demo('formula');
 await page.locator('#chapter-two[data-step=formula]').waitFor();
 await hidden();
 console.log(lang,'lock and painting guides only while solving');
 await demo('floor');
 const before=await read('.guide-floor');
 assert.doesNotMatch(before,/对话框|dialogue box/i);
 // Use the same keyboard activation as a player moving each item.
 for(const item of await page.locator('.floor-clutter').all())await item.press('Enter');
 await page.locator('.floor-hatch:not([inert])').waitFor();
 const after=await read('.guide-floor');
 assert.match(after,/对话框|dialogue box/i);
 await demo('experimentFile');
 await page.locator('#chapter-three[data-step^=c4-]').waitFor();
 await hidden();
 await demo('staffPuzzle');
 await read('.guide-badge');
 console.log(lang,'clutter, hatch and badge gated');
 for(const round of [2,7,8]){
  await demo('brew&round='+round);
  await page.locator('#dispensary[data-phase=stock]').waitFor();
  if(round>=7){
   assert.equal(await page.locator('#brewing-help').isVisible(),false);
   await page.locator('#brewing-help').evaluate(el=>el.click());
   assert.equal(await sheet.count(),0);
   await click('.treatment-sheet label:has(input[value="stabilizer"])');
   await click('[data-act=start-treatment]');
  }
  const patient=page.locator('#dispensary .patient-order-note');
  assert.equal(await patient.locator('h2:first-child').innerText(),round===7?'Vitra':'Nox');
  assert.ok(await patient.locator('li').count()>0);
  const expected=lang==='zh'?(round>=7?'抑制剂治疗':'抑制治疗'):(round>=7?'Suppressant Therapy':'Suppression');
  await click('#brewing-help');
  assert.equal(await sheet.locator('[data-guide-recipe="1"]').innerText(),expected);
  const left=await page.locator('.measure-guide').boundingBox(),right=await page.locator('.ingredient-guide').boundingBox();
  assert.ok(left.x+left.width<right.x&&left.y===right.y);
  assert.ok(Math.abs(left.width-right.width)<1&&left.height===right.height);
  assert.equal(await sheet.locator('[data-guide-page]').count(),0);
  await click('[data-guide-recipe="1"]');
  assert.ok(await page.locator('.measure-guide [data-demo=measure]').isVisible());
  assert.equal(await sheet.locator('[data-guide-recipe="1"]').getAttribute('aria-pressed'),'true');
  await click('[data-guide-close]');
  await click('[data-act=pick][data-id="2"]');
  if(await page.locator('.tutorial-paper [data-demo=measure]').isVisible())await page.keyboard.press('Escape');
  await click('.dose-apparatus');
  await click('#brewing-help');
  assert.ok((await page.locator('.ingredient-guide h2').innerText()).startsWith(expected));
  assert.equal(await sheet.locator('[data-guide-recipe]').count(),0);
  await click('[data-guide-close]');
 }
 await demo('pipe&round=3');
 await page.locator('.pipe-grid[data-step="0"]').waitFor();
 assert.equal(await page.locator('#dispensary .patient-order-note h2:first-child').innerText(),'Vitra');
 if(await page.locator('#craft-tutorial[open]').count())await page.keyboard.press('Escape');
 await click('#brewing-help');
 const resetLabel=lang==='zh'?'重置本段管道':'Reset pipes';
 assert.equal(await page.locator('[data-act=reset-board]').textContent(),resetLabel);
 assert.ok((await page.locator('#craft-tutorial[open] .tutorial-copy').innerText()).includes(resetLabel));
 await click('[data-pipe-guide]');
 await page.locator('.route-board').waitFor();
 await page.keyboard.press('Escape');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#craft-tutorial[open]').count(),0);
 console.log(lang,'treatment selection, recipe titles and pipe solution OK');
 assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
