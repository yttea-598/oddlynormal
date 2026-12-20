// node tools/check-register.cjs http://127.0.0.1:4173/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=new URL(process.argv[2]);

async function check(page,lang){
 const baseline=new Map();
 for(const [demo,button,back] of [
  ['room','.hit[data-id=medicine_register]','#register-back'],
  ['brew&round=5','#dispensary [data-act=register]','.item-reader-close'],
  ['testOld','#inventory button[data-item-id=medicine_register]','.item-reader-close']
 ]){
  await page.goto(new URL('?mode=explore&lang='+lang+'&demo='+demo,base).href);
  if(demo==='testOld'){
   await page.waitForFunction(()=>window.GameState?.inventory.some(i=>i.id==='medicine_register'));
   await page.locator('#inventory-bag').click();
  }
  await page.locator(button).click();
  const art=page.locator('.register-backdrop:visible');
  await art.evaluate(img=>img.decode());
  await page.evaluate(()=>document.fonts.ready);
  // 保持登记表打开，模拟从普通窗口进入全屏，随后改变宽高比再返回。
  for(const [width,height] of [[1470,832],[1470,920],[1280,800],[1024,768],[844,390],[390,844],[1470,832]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   const key=width+'x'+height,label=[lang,demo,key].join(' ');
   const bounds=await art.evaluate(img=>{
    const sheet=img.parentElement.querySelector('.register-paper');
    const rect=node=>{const {left,top,right,bottom}=node.getBoundingClientRect();return [left,top,right,bottom].map(Math.round)};
    const layer=img.closest('#register-scene,#inventory-reader');
    const edge=getComputedStyle(layer,'::before');
    return {art:rect(img),paper:rect(sheet),table:rect(sheet.querySelector('table')),
     rows:sheet.querySelectorAll('tbody tr').length,extended:edge.content!=='none'&&edge.borderImageSource!=='none'};
   });
   const [left,top,right,bottom]=bounds.art;
   assert.ok(left<=0&&right>=width,label);
   if(width>=height*1.1)assert.ok(top<=0&&bottom>=height,label);
   else if(top>0)assert.ok(bounds.extended,label);
   const [x,y,end,last]=bounds.table;
   assert.equal(bounds.rows,9,label);
   assert.ok(x>=0&&end<=width&&y>=0&&last<=Math.min(height,bounds.paper[3])+1,label);
   if(baseline.has(key))assert.deepEqual(bounds,baseline.get(key),label);
   else baseline.set(key,bounds);
  }
  await page.locator(back+':visible').click();
  await art.waitFor({state:'hidden'});
  console.log(lang,demo,'register OK');
 }
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const lang of ['zh','en']){
   const page=await browser.newPage({viewport:{width:1470,height:832},reducedMotion:'reduce'});
   await check(page,lang);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
