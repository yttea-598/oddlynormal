// Run against a local build. All saves live in a disposable Chrome context.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const root=new URL(process.argv[2]);
const stable=[50,55,46,58,60,62,54,56],ordinary=[92,94,96,96,97,98,98,99];
async function check(browser,lang){
 const page=await browser.newPage({viewport:{width:1440,height:815},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(9500);
 const open=async()=>{
  await page.goto(new URL('?mode=explore&demo=room&lang='+lang,root).href);
  await page.waitForFunction(()=>!!window.Chapter3);
 };
 for(let option=0;option<5;option++){
  await open();
  const data=await page.evaluate(async option=>{
   const records=Array.from({length:8},(_,index)=>{
    const round=index+1;
    const ids=round>=7?FinalTreatment.sets[round][option]:[option?2:1,...(round===1?[3]:round===2?[8]:ThirdChapterConfig[round].aux)];
    const formula=ids.map(id=>({id,ml:MedicineRegisterData.doses[id]}));
    const medicine=option?'suppressant':'stabilizer';
    const harmony=round>=7?FinalTreatment.score(round,FinalTreatment.classify(round,formula)):round>=3?ThirdChapterConfig[round].harmony[option?1:0]:round===1?MedicineChoices[option?1:0].harmony:TreatmentRatings.score(2,medicine);
    return {round,patient:round%2?'Vitra':'Nox',medicine,harmony,formula,heat:'完成',sealed:true,filtered:true};
   });
   // Reopen legacy records, including a chapter-one save that used to require 57.
   const legacy=records.map((r,i)=>option?r:{...r,harmony:[57,64,66,68,70,72,74,76][i]});
   StoryStorage.setItem('crock.chapter1.final.v1',JSON.stringify({version:1,stage:'report',flags:{},sample:legacy[0]}));
   const first=Chapter1.saved().sample;
   await Chapter3.start({checkpoint:{step:'medical',round:8,first,records:legacy.slice(1),intakes:[8]}});
   return {scores:records.map(r=>r.harmony),loaded:VisitRecords.samples().map(r=>r.harmony),
    history:records.map(r=>VisitRecords.historical(r.round).textContent),
    plans:records.map(r=>[TreatmentRatings.chart(r),TreatmentRatings.chart(r,true)].map(s=>ClinicText(s))),
    current:Chapter3.report().textContent,translated:records.map(r=>ClinicText(TreatmentRatings.analysis(r))),
    endings:FinalTreatment.endings(VisitRecords.samples())};
  },option);
  const scores=option>=2?[...ordinary.slice(0,6),100,100]:option?ordinary:stable;
  assert.deepEqual(data.scores,scores);
  assert.deepEqual(data.loaded,scores);
  assert.equal(data.endings.career,option>=2?'revoked':'new');
  assert.equal(data.endings.vitra,option>=2?'permanent':option?'decline':'recovered');
  for(const i of [1,3,5,7])assert.ok(data.current.includes(String(scores[i])),data.current);
  await page.locator('#chapter-three [data-trace=medicine_analyzer]').click();
  const choices=page.locator('.clinic-analyzer .sample-list button');
  assert.equal(await choices.count(),8);
  for(let i=option>1?6:0;i<8;i++){
   await choices.nth(i).click();
   const reading=page.locator('.clinic-analyzer .sample-data');
   const text=await reading.locator('p').first().innerText();
   assert.equal(await reading.locator('.sample-score strong').innerText(),scores[i]+' / 100');
   assert.equal(text,data.translated[i]);
   assert.ok(data.history[i].includes(scores[i]+' / 100'),data.history[i]);
   if(lang==='en')assert.doesNotMatch(text,/\p{Script=Han}/u);
   else if(option)assert.match(text,/能力强度进一步降低，控制效果良好，社会适应性显著提升。$/);
   else assert.match(text,/未达到统一调适标准。$/);
   if(!option){
    if(lang==='en')assert.match(text,/Uniform standard not met\.$/);
    for(const plan of data.plans[i]){
     if(lang==='en'){
      assert.doesNotMatch(plan,/\p{Script=Han}|improv|relief|may ease|fewer/iu);
      assert.match(plan,/not met|poor|unlikely|unstable|short of expectations|limited response/i);
     }else{
      assert.doesNotMatch(plan,/改善|缓解|减少|好转|良好|提升/);
      assert.match(plan,/未达|难以达到|不佳|低于预期|效果有限/);
     }
    }
    if(lang==='zh')assert.ok(data.history[i].includes(data.plans[i][1]),data.history[i]);
   }
   if(option>1)assert.match(data.history[i],/永久调适完成|Permanent/i);
   else assert.doesNotMatch(data.history[i],/永久调适完成|Permanent/i);
   await page.locator('.clinic-analyzer .sample-reading button').click();
   assert.ok(await choices.nth(i).evaluate(el=>el===document.activeElement));
  }
 }
 // Deliberately change the medicine at the return visit. Reload the old analyzer
 // from a journal checkpoint and make sure its saved report still uses October 14.
 for(const base of [1,2]){
  await open();
  await Promise.all([page.waitForNavigation(),page.evaluate(async base=>{
   const dose=(round,id,harmony,aux)=>({round,patient:'Vitra',medicine:id===1?'stabilizer':'suppressant',harmony,formula:[id,...aux].map(id=>({id,ml:MedicineRegisterData.doses[id]})),heat:'完成',sealed:true});
   const first=dose(1,base,base===1?57:92,[3]);
   const follow=dose(3,3-base,base===1?96:66,[4,6]);
   await Chapter3.start({checkpoint:{step:'oldResult',round:3,first,records:[follow],newRead:true}});
   const at=JournalReplay.capture();
   at.three.first.harmony=first.harmony;
   JournalReplay.open([{id:'',speaker:'player',text:'',kind:'checkpoint',at}],0,'小秋');
  },base)]);
  const result=await page.locator('.assay-result').first().innerText();
  assert.match(result,/10月14日|Oct 14/);assert.match(result,/舒缓|Calm/);
  assert.match(result,base===1?/88/:/48/);assert.doesNotMatch(result,/感官增强|10月18日|Oct 18|Sensory/);
  assert.deepEqual(await page.evaluate(()=>VisitRecords.samples().map(r=>r.harmony)),base===1?[50,96]:[92,46]);
 }
 assert.deepEqual(errors,[]);
 console.log(lang,'22 formulas, history, legacy scores, replay, first-visit retests and endings passed');
 await page.close();
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{for(const lang of ['zh','en'])await check(browser,lang)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
