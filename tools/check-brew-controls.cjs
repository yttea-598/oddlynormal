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
  const active=phase==='measure'?'stock':phase;
  await page.locator('#dispensary[data-phase='+active+']').waitFor();
  assert.equal(await page.locator('[data-act=skip],[data-skip-craft]').count(),0,'No skip buttons outside explicit help');
  assert.deepEqual(await page.locator('#dispensary [data-act^="reset-"]').evaluateAll(list=>list.map(b=>b.dataset.act)),phase==='pipe'?['reset-board']:[]);
  if(phase!=='pipe')assert.doesNotMatch(await page.locator('#craft-tutorial').textContent(),/重置|reset/i);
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
 async function filter(round){
  await go('filter',round);
  const levels=()=>page.evaluate(()=>{
   const rotation=cls=>document.querySelector(cls).transform.baseVal.getItem(1).angle;
   return {angle:rotation('.drain-tilt'),surface:rotation('.drain-source'),
    depth:Number(document.querySelector('.drain-pool').getAttribute('height'))};
  });
  const full=await levels();
  assert.equal(full.depth,0);
  // Start from the spout without moving. A missed pass must return to its starting levels.
  if(round===5){
   const target=await page.locator('.drain-target').boundingBox();
   await page.mouse.move(target.x+target.width/2,target.y+target.height/2);
   await page.mouse.down();
   await page.waitForFunction(()=>Dispensary.bookmark().station.s>12);
   await page.mouse.up();
   const pouring=await levels();
   assert(pouring.angle>full.angle&&pouring.depth>0);
   await page.waitForFunction(()=>Dispensary.bookmark().station.s===0);
   assert.deepEqual(await levels(),full);
  }
  // Restore one completed pass, then a snapshot halfway through the next.
  const resume=s=>page.evaluate(s=>{
   const saved=Dispensary.bookmark();
   Object.assign(saved.station,{successes:1,s,good:s});
   Dispensary.revisit(saved);
  },s);
  await resume(0);
  const first=await levels();
  await resume(Math.hypot(174,97)/2);
  const half=await levels();
  assert(full.angle<first.angle&&first.angle<half.angle);
  assert(first.depth>0&&half.depth>first.depth);
  assert.equal(half.angle,-half.surface,'The liquid surface must stay horizontal');
  await page.click('[data-act=retry-flow]');
  assert.deepEqual(await levels(),first);
  assert.equal(await page.evaluate(()=>Dispensary.bookmark().station.successes),1);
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
 for(const [phase,round] of [['heat',1],['filter',5],['cork',1],['cork',3],['cork',5],['cork',7],['labels',1]]){
  await go(phase,round);
  await page.click('#brewing-help');
  assert.doesNotMatch(await page.locator('#craft-tutorial[open]').innerText(),/重置|reset/i);
  const skip=page.locator('#craft-tutorial[open] [data-skip-craft]');
  await skip.click();
  assert.equal(await skip.getAttribute('data-confirm-skip'),'');
  assert.equal(await page.evaluate(()=>Dispensary.phase),phase);
  await skip.click();
  if(phase==='labels')await page.locator('[data-act=take]').waitFor();
  else await page.waitForFunction(p=>Dispensary.phase!==p,phase);
 }
 console.log('Only explicit help offers skip, with confirmation');
 const desktop=page.viewportSize();
 for(let round=1;round<=8;round++){
  await go('measure',round);
  const actions=page.locator('.dose-controls>div button');
  await actions.last().waitFor();
  for(const [width,height] of [[1001,660],[844,390],[390,844],[desktop.width,desktop.height]]){
   await page.setViewportSize({width,height});
   const fits=await actions.evaluateAll(buttons=>{
    const first=buttons[0].getBoundingClientRect();
    return buttons.length===3&&buttons.every((button,i)=>{
     const r=button.getBoundingClientRect();
     return Math.abs(r.y-first.y)<1&&Math.abs(r.width-first.width)<1&&Math.abs(r.height-first.height)<1&&
      r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&
      (!i||buttons[i-1].getBoundingClientRect().right<r.left)&&button.scrollWidth<=button.clientWidth+1&&
      button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
   });
   assert(fits,'Dose buttons must fit one row in round '+round+' at '+width+'×'+height);
  }
  await go('pipe',round);
  const pipes=()=>page.evaluate(()=>Dispensary.bookmark().cells);
  const initial=await pipes();
  await page.locator('[data-act=rotate]').first().click();
  assert.notDeepEqual(await pipes(),initial);
  await page.click('[data-act=reset-board]');
  assert.deepEqual(await pipes(),initial);
  const devices=await page.locator('.pipe-grid .device-icon:is([data-kind=M],[data-kind=H],[data-kind=F]) img').evaluateAll(async icons=>{
   await Promise.all(icons.map(img=>img.decode()));
   return icons.map(img=>[img.parentNode.dataset.kind,img.src.startsWith('data:image/svg+xml,')&&img.naturalWidth>0]);
  });
  for(const kind of ['M','H'])assert(devices.some(([k])=>k===kind),'Missing '+kind+' in round '+round);
  assert(devices.every(([,ready])=>ready),'The board must not wait for separate device requests');
  if(round>=5)await filter(round);
  await go('heat',round);
  await heat();
  await page.click('#brewing-help');
  await page.keyboard.press('Space');
  await heat();
  await go('labels',round);
  const initialTray=await tray(round);
  const columns=await page.locator('.label-station').evaluate(s=>{
   const perRow=new Map();
   for(const tag of s.querySelectorAll('.label-tray button')){
    perRow.set(tag.offsetTop,(perRow.get(tag.offsetTop)||0)+1);
   }
   return Math.max(...perRow.values())/2;
  });
  assert.equal(columns,[1,2,2,2,3,3,3,3][round-1]);
  const order=await page.evaluate(()=>Dispensary.bookmark().station.order);
  for(const [width,height] of [[390,844],[844,390],[1470,832]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
   assert.deepEqual(await tray(round),initialTray);
   assert.deepEqual(await page.evaluate(()=>Dispensary.bookmark().station.order),order);
  }
  // Replay a legacy shuffle with the match in the first slot beside the reference.
  await page.evaluate(()=>{
   const saved=Dispensary.bookmark(),order=saved.station.order;
   const near=Number(document.querySelector('.label-station').style.getPropertyValue('--side-cols'))-1;
   const answer=order.indexOf(0);
   [order[answer],order[near]]=[order[near],order[answer]];
   Dispensary.revisit(saved);
  });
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
