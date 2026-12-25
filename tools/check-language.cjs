// Run against a local build with a clean Playwright profile.
// node tools/check-language.cjs http://127.0.0.1:4420/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]);
const check=async page=>{
 page.setDefaultTimeout(7500);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 const click=label=>page.getByRole('button',{name:label,exact:true}).first().click();
 const wait=selector=>page.locator(selector).first().waitFor({state:'visible'});
 const menu=async()=>{await page.goto(root.href);await wait('#book-start .art-ready .journal-item')};
 const checkType=async(selector,count)=>{
  await page.evaluate(()=>document.fonts.ready);
  const families=await page.locator(selector).evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).fontFamily));
  assert.equal(families.length,count,selector);
  for(const family of families)assert.match(family,/^OddlyType\b/,selector);
  assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='OddlyType'&&f.status==='loaded')));
 };
 const checkCover=async rootSelector=>{
  await wait(rootSelector+' .art-ready .journal-item');
  await checkType(rootSelector+' .journal-en .journal-item :is(span,em)',10);
  const mark=page.locator(rootSelector+' .journal-en h1[aria-label="Oddly Normal"] img');
  await mark.evaluate(img=>img.decode());
  assert((await mark.boundingBox()).height>0);
  assert.equal(await page.locator('#language-toggle').count(),0);
 };
 const english=async label=>{
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  const text=await page.locator('body').innerText();
  assert.doesNotMatch(text.replaceAll('小秋',''),/\p{Script=Han}/u,label+': '+text.slice(-360));
 };
 await menu();
 await wait('#language-picker[open]');
 await checkType('#language-picker :is(header,[lang=en])',3);
 await page.keyboard.press('Escape');
 await wait('#language-picker[open]');
 await click('English');
 await wait('html[lang=en] #book-start .art-ready');
 await checkCover('#book-start');
 const newTab=await page.context().newPage();
 try{
  await newTab.goto(root.href);
  await newTab.locator('#language-picker[open]').waitFor();
  assert.equal(await newTab.locator('html').getAttribute('lang'),'en');
 }finally{await newTab.close()}
 assert.deepEqual(await page.locator('#book-start .journal-item').evaluateAll(a=>a.map(b=>b.getAttribute('aria-label'))),
  ['New Game','Continue','Load Game','Endings','Settings']);
 await click('Settings');
 await wait('#pixel-settings[open]');
 await page.locator('#settings-language').click();
 await wait('#language-picker[open]');
 await page.keyboard.press('Escape');
 await wait('#pixel-settings[open]');
 assert.equal(await page.locator('#language-picker[open]').count(),0);
 await page.keyboard.press('Escape');
 await checkCover('html[data-running] #title-screen');
 console.log('English picker, instant and restored cover fonts OK');
 await click('New Game');
 await wait('.history-stage[data-line="1"]');
 await english('opening');
 await page.waitForFunction(()=>!!GameSaves.latest());
 await menu();
 assert.equal(await page.locator('#language-picker[open]').count(),0);
 await click('Continue');
 await wait('.history-stage[data-line="1"]');
 await english('resume');
 for(const [choice,lang] of [['中文','zh-CN'],['English','en']]){
  await page.locator('#menu-toggle').click();
  await page.locator('#menu-settings').click();
  await page.locator('#settings-language').click();
  await Promise.all([page.waitForNavigation(),click(choice)]);
  await wait('html[lang="'+lang+'"] .history-stage[data-line="1"]');
  assert.equal(await page.locator('#language-picker[open],#pixel-settings[open],#language-toggle').count(),0);
 }
 await english('restored after switching languages in play');
 console.log('In-game settings and bilingual resume OK');
 for(const chapter of [1,2,3,4]){
  await menu();
  await click('Load Game');
  await wait('#save-dialog[open]');
  await english('load game');
  await Promise.all([page.waitForNavigation(),page.locator('[data-chapter-start="'+chapter+'"]').click()]);
  await page.waitForFunction(n=>window.GameSaves?.latest()?.chapter===n,chapter);
  await english('chapter '+chapter);
  console.log('English chapter',chapter,'OK');
 }
 await page.evaluate(()=>{
  localStorage.removeItem(clinicStoragePrefix+'crock.saves.v1.current');
  StoryStorage.setItem('crock.chapter1.final.v1',JSON.stringify({version:1,historyVersion:2,name:'小秋',flags:{introComplete:true},stage:'email',journal:[{id:'system',kind:'notice',speaker:'系统提示',text:'已收录'}]}));
 });
 await menu();await click('History');await wait('#dialogue-journal[open]');
 assert.match(await page.locator('#dialogue-journal').innerText(),/Added/);
 await menu();await click('Settings');await page.locator('#settings-language').click();await click('中文');
 await wait('html[lang=zh-CN] #book-start .art-ready');
 await click('历史回顾');await wait('#dialogue-journal[open]');
 assert.match(await page.locator('#dialogue-journal').innerText(),/已收录/);
 console.log('Legacy journal and language switch OK');
 const demo=async name=>{
  await page.goto(new URL('?lang=en&mode=explore&demo='+name,root).href);
  await page.waitForFunction(()=>!!window.Chapter2);
 };
 // Read the newly built controls before the game's own MutationObserver
 // can run. Looking only at visible innerText after two frames missed this.
 await page.addInitScript(()=>{
  if(new URLSearchParams(location.search).get('demo')!=='room')return;
  const probe=new MutationObserver(()=>{
   if(!document.querySelector('#register-scene'))return;
   probe.disconnect();
   window.initialLabels=['#computer-document h1','#work-guide h2','#computer-home h1',
    '#desktop-mail','.register-paper h1','#story-prompt small'].map(s=>document.querySelector(s).textContent.trim());
  });
  probe.observe(document,{subtree:true,childList:true});
 });
 await demo('room');
 assert.deepEqual(await page.evaluate(()=>window.initialLabels),[
  'Staff Instructions','Before treatment','Ability Adjustment Clinic','Mail',
  'Ingredient Register','Click anywhere to continue ▸'
 ]);
 await page.locator('.hit[data-id=computer]').click();
 await wait('#mail-attachment');
 assert.equal(await page.locator('#mail-attachment').getAttribute('aria-label'),'Open attachment: Staff Instructions');
 await page.locator('#mail-attachment').click();
 await wait('#work-guide');
 await english('staff instructions opened from mail');
 await page.locator('#work-guide').evaluate(el=>el.scrollTop=el.scrollHeight);
 await wait('#reading-hint:not([hidden])');
 assert.match(await page.locator('#reading-hint').innerText(),/click outside the computer/);
 for(let i=0;i<3;i++)await page.locator('#computer-back').click();
 await wait('#desktop-mail');
 await english('computer desktop');
 await page.locator('#computer-back').click();
 await page.locator('.hit[data-id=medicine_register]').click();
 await wait('.register-paper');
 assert.equal(await page.locator('.register-paper tbody tr').count(),9);
 await english('all nine ingredients');
 await page.locator('#register-back').click();
 await page.locator('#register-scene').waitFor({state:'hidden'});
 await page.evaluate(()=>{StoryPrompt.show(['病历已保存至物品栏'])});
 await wait('#story-prompt[open]');
 assert.match(await page.locator('#story-prompt').innerText(),/Record added to bag\s+Click anywhere to continue/);
 await english('record notice and its continue hint');
 console.log('Initial templates, mail attachment, idle hint, desktop, register and reward OK');
 for(const lang of ['zh','en']){
  await page.goto(new URL('?mode=explore&demo=vitra&lang='+lang,root).href);
  await wait('#conversation-line');
  const type=await page.evaluate(async()=>{
   if(NarrativeDialogue.typing)NarrativeDialogue.next();
   await document.fonts.ready;
   const line=document.querySelector('#conversation-line');
   const metrics=el=>{
    const s=getComputedStyle(el);
    return [s.fontFamily,s.fontSize,s.letterSpacing,s.lineHeight];
   };
   return {line:metrics(line),measure:metrics(document.querySelector('#conversation-measure')),
    loaded:[...document.fonts].some(f=>f.family==='OddlyType'&&f.status==='loaded'),
    clipped:line.scrollWidth>line.clientWidth+1};
  });
  assert.deepEqual(type.line,type.measure);
  assert.equal(type.line[0].startsWith('OddlyType'),lang==='en');
  assert.equal(type.loaded,lang==='en');
  assert.equal(type.clipped,false);
 }
 console.log('Dialogue font, measurement and language isolation OK');
 await demo('labnote');await wait('.ink-glyphs');
 const answer=await page.locator('.ink-glyphs').first().textContent();
 assert.equal(answer,'New goal: eliminate monster powers');
 await demo('ink-off');await wait('.ink-glyphs');
 assert.equal(await page.locator('.ink-glyphs').first().textContent(),answer);
 await demo('answers');await wait('input[name=project]');
 await page.locator('input[name=project]').fill('PROJECT zero');
 await page.locator('input[name=goal]').fill('incorrect');
 await click('Reconstruct');await wait('.answer-feedback:not(:empty)');
 await english('wrong answer');
 await page.locator('input[name=goal]').fill(answer.toUpperCase()+'!');
 await click('Reconstruct');
 await page.waitForFunction(()=>Chapter2.step==='solved');
 await english('puzzle solved');
 console.log('Light and dark clue, rejection and English solution OK');
 await demo('measure&round=1');
 await wait('.drawer-label strong');
 await page.evaluate(()=>document.fonts.ready);
 await english('measuring a dose');
 assert.match(await page.locator('.bench-status').innerText(),/Use 1 base \+ 1 additive\./);
 assert.deepEqual(await page.locator('.drawer-label,.dose-controls button').evaluateAll(labels=>
  labels.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent)),[]);
 if(await page.locator('.tutorial-paper [data-demo=measure]').isVisible())await page.keyboard.press('Escape');
 await page.locator('#brewing-help').click();
 assert.deepEqual(await page.locator('.ingredient-guide li b').evaluateAll(labels=>
  labels.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.textContent)),[]);
 await wait('.measure-guide [data-demo=measure]');
 await english('dropper instructions');
 assert.match(await page.locator('.measure-guide').innerText(),/1 mL at a time/);
 assert.equal(await page.locator('.measure-guide h2').innerText(),'Using the dropper');
 assert.equal(await page.locator('.mixing-help [data-guide-page]').count(),0);
 await click('Back to mixing');
 for(const name of ['mail','guide','manual','report','brew&round=8','heat','labels&round=8','memory','staffPuzzle','experimentFile','endings']){
  await demo(name);await page.waitForTimeout(550);
  await english(name);
 }
 // The old manual is a blank background by itself. Test the actual flashback
 // with both sheets, then the following two analyzer reports in each locale.
 for(const lang of ['zh','en']){
  const assessment=lang==='zh'?'能力强度进一步降低，控制效果良好，社会适应性显著提升。':'Power levels have decreased further. Control is effective, and social adjustment has improved significantly.';
  // The clinic analyzer uses the base ingredient, including for permanent treatments.
  await page.goto(new URL('?mode=explore&demo=room&lang='+lang,root).href);
  await page.waitForFunction(()=>!!window.Chapter3);
  await page.evaluate(async()=>{
   const records=Array.from({length:8},(_,i)=>{
    const round=i+1,ids=round>=7?FinalTreatment.sets[round][round===7?1:2]:[2,...(round>2?ThirdChapterConfig[round].aux:[round===1?3:8])];
    const formula=ids.map(id=>({id,ml:MedicineRegisterData.doses[id]}));
    const harmony=round>=7?FinalTreatment.score(round,FinalTreatment.classify(round,formula)):round>=3?ThirdChapterConfig[round].harmony[1]:round===1?92:94;
    return {round,medicine:'suppressant',patient:round%2?'Vitra':'Nox',formula,harmony};
   });
   await Chapter3.start({checkpoint:{step:'medical',round:8,first:records[0],records:records.slice(1)}});
  });
  await page.locator('#chapter-three [data-trace=medicine_analyzer]').click();
  const samples=page.locator('.clinic-analyzer .sample-list button');
  assert.equal(await samples.count(),8);
  for(let i=0;i<8;i++){
   await samples.nth(i).click();
   assert.equal(await page.locator('.clinic-analyzer .sample-data p').first().innerText(),assessment,lang+' sample '+(i+1));
   await page.locator('.clinic-analyzer .sample-reading button').click();
  }
  await page.goto(new URL('?mode=explore&demo=evidenceFlash&lang='+lang,root).href);
  await wait('.c4-flash-guide');
  const pages=await page.locator('.c4-flash-guide article').allInnerTexts();
  assert.equal(pages.length,2);
  assert.match(pages[0],lang==='zh'?/帮助患者安全控制能力/:/control their powers safely/i);
  assert.match(pages[1],lang==='zh'?/适应/:/Adapt/);
  assert.match(pages[1],/2 mL/);
  await wait('.c4-flashback .c4-comparison');
  const reports=await page.locator('.c4-flashback .c4-score strong').allInnerTexts();
  assert.deepEqual(reports.map(parseFloat),[100,55]);
  assert.equal(await page.locator('.c4-flashback [data-file=modern] tr:last-child td').textContent(),assessment);
  assert.notEqual(await page.locator('.c4-flashback [data-file=old] tr:last-child td').textContent(),assessment);
  await wait('.c4-flashback [data-file=zero]');
  assert.ok(await page.locator('.c4-flashback').evaluate(x=>x.scrollHeight<=x.clientHeight+2));
  await wait('.c4-flash-present');
  console.log(lang,'flashback: guide, recipe, both reports, chart and portraits OK');
 }
 const audio=await page.evaluate(()=>Promise.all(['closer','recognize','home-000'].map(async k=>{
  const src=TerminalVoice.file(k),response=await fetch(src);
  return src.endsWith('-en.wav')&&response.ok&&(await response.arrayBuffer()).byteLength>20000;
 })));
 assert.ok(audio.every(Boolean));
 assert.deepEqual(errors,[]);
 console.log('Clinic, brewing, memories, files, endings and voice assets OK');
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const context=await browser.newContext({viewport:{width:1470,height:832},reducedMotion:'reduce'});
  await check(await context.newPage());
 }
 finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
