// Run against the built web copy in a temporary browser profile.
// node tools/check-startup.cjs http://127.0.0.1:4173/
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const url=new URL(process.argv[2])
async function test(browser){
 const page=await browser.newPage({viewport:{width:1470,height:832}})
 page.setDefaultTimeout(9000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 const click=name=>page.getByRole('button',{name,exact:true}).first().click()
 const visible=selector=>page.locator(selector).first().waitFor({state:'visible'})
 const menu=async (resume=false,history=false)=>{
  await page.goto(url.href)
  if(await page.locator('#language-picker[open]').count())await page.locator('[data-lang="zh"]').click()
  await visible('#book-start .art-ready .journal-item')
  const items=page.locator('#book-start .journal-item')
  const labels=['开始游戏','继续游戏','读取存档','结局回顾','设置']
  if(history)labels.push('历史回顾')
  assert.deepEqual(await items.evaluateAll(a=>a.map(b=>b.getAttribute('aria-label'))),labels)
  assert.equal(await items.nth(1).isEnabled(),resume)
 }
 await menu()
 await page.waitForTimeout(2100)
 const resources=await page.evaluate(()=>[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].map(e=>[e.name,e.encodedBodySize]))
 assert.ok(resources.every(([name])=>!/(game\.bin|oddly-start|\.woff2|\/h1\.)/.test(name)),JSON.stringify(resources))
 const bytes=resources.reduce((n,[,size])=>n+size,0)
 assert.ok(bytes>0&&bytes<=181048,bytes+' bytes')
 console.log('Cold menu:',bytes,'bytes')
 await page.keyboard.press('End')
 await page.keyboard.press('Enter')
 await visible('#pixel-settings[open]')
 await page.evaluate(()=>ChapterAudio.set('music',0.4))
 await menu()
 await click('结局回顾')
 await visible('.c4-ending-book')
 assert.equal(await page.evaluate(()=>ChapterAudio.level('music')),0.4)
 await menu()
 await click('开始游戏')
 await visible('.history-stage[data-line="1"]')
 await page.waitForFunction(()=>!!GameSaves.latest())
 await page.locator('#menu-toggle').click()
 const home=page.locator('#menu-actions #menu-restart')
 await visible('#menu-restart + #menu-saves')
 assert.equal(await home.innerText(),'返回主菜单')
 assert(await home.evaluate(button=>{
  const a=button.getBoundingClientRect(),b=button.nextElementSibling.getBoundingClientRect()
  return !button.hasAttribute('popover')&&a.right<=b.left&&Math.abs(a.top-b.top)<1
 }),'Main Menu must sit immediately to the left of Save / Load')
 await Promise.all([page.waitForNavigation(),home.click()])
 await visible('#book-start .art-ready .journal-item')
 await menu(true)
 await click('继续游戏')
 await visible('.history-stage[data-line="1"]')
 console.log('Settings, endings, start and continue passed')
 for(const chapter of [1,2,3,4]){
  await page.goto(url.href)
  if(await page.locator('#language-picker[open]').count())await page.locator('[data-lang="zh"]').click()
  await click('读取存档')
  await visible('#save-dialog[open]')
  await Promise.all([page.waitForNavigation(),page.locator('[data-chapter-start="'+chapter+'"]').click()])
  await page.waitForFunction(n=>!!window.GameSaves&&GameSaves.latest()?.chapter===n,chapter)
  assert.equal(await page.locator('#book-start').count(),0)
  await page.waitForFunction(n=>[
   GameState.stage==='intro',Chapter2.step==='title',Chapter3.step==='title',Chapter3.step==='c4-title'
  ][n-1],chapter)
  console.log('Chapter',chapter,'loaded')
 }
 // A pre-unified chapter-one checkpoint includes the extra history entry.
 await page.evaluate(()=>{
  localStorage.removeItem(clinicStoragePrefix+'crock.saves.v1.current')
  StoryStorage.setItem('crock.chapter1.final.v1',JSON.stringify({version:1,historyVersion:2,name:'小秋',flags:{introComplete:true},stage:'email',journal:[{id:'system',kind:'notice',speaker:'系统提示',text:'已收录'}]}))
 })
 await menu(true,true)
 await click('历史回顾')
 await visible('#dialogue-journal[open]')
 assert.match(await page.locator('#dialogue-journal').innerText(),/已收录/)
 await menu(true,true)
 await click('开始游戏')
 await visible('.title-confirm-copy')
 await click('返回')
 await visible('.art-ready .journal-menu')
 assert.deepEqual(errors,[])
 console.log('Legacy history and new journey confirmation passed')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{await test(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
