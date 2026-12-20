// node tools/check-brew-controls.cjs http://127.0.0.1:4420/
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=new URL(process.argv[2]);

async function check(page){
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(6500);
 const go=async(phase,round)=>{
  await page.goto(new URL('?mode=explore&demo='+phase+'&round='+round,root).href);
  await page.locator('#dispensary[data-phase='+phase+']').waitFor();
  if(await page.locator('#craft-tutorial[open]').count())await page.keyboard.press('Escape');
  await page.evaluate(()=>document.fonts.ready);
 };
 const thermometer=page.locator('.thermometer');
 async function heat(){
  assert(!await thermometer.evaluate(x=>x===document.activeElement));
  const pointer=()=>page.evaluate(()=>Dispensary.bookmark().thermal.pointer);
  const start=await pointer();
  await page.keyboard.down('Space');
  await page.waitForFunction(x=>Dispensary.bookmark().thermal.pointer>x+3,start);
  assert.equal(await thermometer.getAttribute('aria-pressed'),'true');
  await page.keyboard.up('Space');
  const top=await pointer();
  await page.waitForFunction(x=>Dispensary.bookmark().thermal.pointer<x-2,top);
  assert.equal(await thermometer.getAttribute('aria-pressed'),'false');
 }
 async function tray(round){
  const info=await page.locator('.label-station').evaluate(station=>{
   const ref=station.querySelector('.label-reference .specimen-tag');
   const tags=Array.from(station.querySelectorAll('.label-tray button'));
   const value=tag=>[tag.textContent,getComputedStyle(tag).borderColor,getComputedStyle(tag).borderStyle].join('|');
   const target=value(ref),values=tags.map(value),size=ref.getBoundingClientRect();
   const match=tags[values.indexOf(target)].getBoundingClientRect();
   const gap=Math.hypot(Math.max(0,match.left-size.right,size.left-match.right),
    Math.max(0,match.top-size.bottom,size.top-match.bottom));
   if(gap<size.height/2)throw Error('The correct ticket is too close to the reference');
   const fits=tags.every(tag=>{
    const r=tag.getBoundingClientRect();
    return r.width>0&&r.height>0&&Math.abs(r.width-size.width)<.1&&Math.abs(r.height-size.height)<.1&&
     tag.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   });
   return {total:tags.length,unique:new Set(values).size,answers:values.filter(v=>v===target).length,
    index:values.indexOf(target),fits,label:ref.getAttribute('aria-label')};
  });
  assert.equal(info.total,round*8);
  assert.equal(info.unique,info.total);
  assert.equal(info.answers,1);
  assert(info.fits,'Each label should be the same size as the reference and clickable');
  return info;
 }
 for(let round=1;round<=8;round++){
  await go('heat',round);
  await heat();
  await page.click('[data-act=reset-heat]');
  await page.click('#brewing-help');
  await page.keyboard.press('Space');
  await heat();
  await go('labels',round);
  await tray(round);
  // Replay a legacy shuffle with the match in the first slot beside the reference.
  await page.evaluate(()=>{
   const saved=Dispensary.bookmark(),order=saved.station.order;
   const near=Number(document.querySelector('.label-station').style.getPropertyValue('--side-cols'))-1;
   const answer=order.indexOf(0);
   [order[answer],order[near]]=[order[near],order[answer]];
   Dispensary.revisit(saved);
  });
  await tray(round);
  await page.click('[data-act=reset-station]');
  const expected=await tray(round);
  // Older saves also recorded the first label on the current page.
  await page.evaluate(()=>{
   const saved=Dispensary.bookmark();
   saved.station.first=32;
   Dispensary.revisit(saved);
  });
  const current=await tray(round);
  assert.deepEqual(current,expected);
  const candidates=page.locator('.label-tray button');
  await candidates.nth((current.index+1)%current.total).click();
  assert.equal(await page.evaluate(()=>Dispensary.phase),'labels');
  await candidates.nth(current.index).click();
  await page.locator('[data-act=take]').waitFor();
  assert.equal(await page.locator('.label-packed .specimen-tag').getAttribute('aria-label'),expected.label);
  console.log('Round',round,'heat and',current.total,'unique labels passed');
 }
 assert.deepEqual(errors,[]);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{await check(await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
