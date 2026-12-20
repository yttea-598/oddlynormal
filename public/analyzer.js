window.AnalyzerScene = (()=>{
 const housing='seaside/analyzer-clinic.png';
 const formula=sample=>sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ');
 const patient=sample=>sample.patient||(sample.round%2?'Vitra':'Nox');
 const stamp=sample=>patient(sample)==='Nox'?'seaside/stampN.svg':'seaside/stampV.svg';
 function preloadOnIntent(button){
  PixelArt.onIntent(button,()=>[housing]);
 }
 // 背包保留原来的配方查询和 000 号留样。检测仪只显示本次进度已取得的治疗留样。
 function collection(samples){
  const paper=document.createElement('article');paper.className='item-paper assay';
  paper.innerHTML='<h1>留样</h1><p>选择留样查看配方。</p><div class="assay-samples"></div><p aria-live="polite"></p>';
  const choices=paper.querySelector('.assay-samples');
  for(const sample of samples){
   const label=VisitRecords.sampleLabel(sample.round,sample.patient);
   const test=document.createElement('button');test.type='button';test.textContent=label;
   test.onclick=()=>{
    paper.querySelector('p').textContent=label;
    paper.lastElementChild.textContent=formula(sample);
   };
   choices.append(test);
  }
  if(Chapter3.hasZeroSample){
   const zero=document.createElement('button');zero.type='button';zero.textContent=VisitRecords.sampleLabel(null,'000号');
   zero.onclick=()=>InventoryUI.read('零号历史留样',Chapter4.sampleCard(),{type:'zero-sample'});
   choices.append(zero);
  }
  InventoryUI.read('留样',paper);
 }
 function evaluation(sample){
  // 现行分析只给出官方评价，旧仪器的身体反应数据仍由剧情解锁。
  if(sample.round>=7)return FinalTreatment.evaluation(sample);
  return sample.medicine==='stabilizer'?'仍检出能力反应，未达到统一调适标准。':'能力反应降低，持续抑制可能削弱原有能力。';
 }
 function instrument(samples){
  const panel=document.createElement('article');
  panel.className='clinic-analyzer';
  panel.innerHTML=`<img class="instrument-face" src="${housing}" alt="" fetchpriority="high">
   <h1>药剂分析仪</h1>
   <div class="analyzer-screen">
    <div class="sample-index">
     <p>${samples.length?'选择已留存的治疗样本。':'暂无可检测样本'}</p>
     <div class="sample-list"></div>
    </div>
    <section class="sample-reading" hidden>
     <div class="sample-data" aria-live="polite" tabindex="0">
      <h2></h2>
      <div class="sample-score"><span>和谐指数</span><strong></strong></div>
      <p></p><h3>配方成分</h3><p></p>
     </div>
     <button type="button">返回留样列表</button>
    </section>
   </div>`;
  const index=panel.querySelector('.sample-index'),list=index.querySelector('.sample-list');
  const detail=panel.querySelector('.sample-reading'),data=detail.querySelector('.sample-data');
  const [comment,ingredients]=data.querySelectorAll('p');
  let selected=null,scroll=0;
  panel.backToList=()=>{
   if(!selected)return false;
   detail.hidden=true;index.hidden=false;list.scrollTop=scroll;
   selected.focus({preventScroll:true});selected=null;return true;
  };
  detail.querySelector('button').onclick=panel.backToList;
  for(const sample of samples){
   const name=patient(sample),button=document.createElement('button');
   button.type='button';
   button.innerHTML=`<span class="sample-vial" aria-hidden="true">
     <img alt="" src="${BrewFinish.compoundBottle(sample.round)}"><img alt="" src="${stamp(sample)}">
    </span><strong></strong><small></small>
    <svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M11 5h5v4h4v4h4v6h-4v4h-4v4h-5v-5h4v-4h4v-4h-4v-4h-4Z"/></svg>`;
   button.querySelector('strong').textContent=name+' 留样';
   button.querySelector('small').textContent=VisitRecords.dates[sample.round]?.split(' ')[0]||'日期不详';
   button.onclick=()=>{
    if(GameClock.paused)return;
    selected=button;scroll=list.scrollTop;
    DialogueJournal.action('检测了 '+name+' 的留样，和谐指数为 '+sample.harmony+' / 100。');
    data.querySelector('h2').textContent=VisitRecords.sampleLabel(sample.round,name)+' · 检测结果';
    data.querySelector('strong').textContent=sample.harmony+' / 100';
    comment.textContent=evaluation(sample);ingredients.textContent=formula(sample);
    index.hidden=true;detail.hidden=false;data.scrollTop=0;data.focus({preventScroll:true});
   };
   list.append(button);
  }
  InventoryUI.read('留样检测',panel,{type:'clinic-analyzer'});
 }
 return {
  hasSamples(){return !!window.VisitRecords?.samples().length||!!window.Chapter3?.hasZeroSample},
  open(fromBag=false){return (fromBag?collection:instrument)(VisitRecords.samples())},
  preloadOnIntent,close(){}
 };
})();
