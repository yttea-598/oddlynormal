window.AnalyzerScene = {
 hasSamples(){return !!window.VisitRecords?.samples().length||!!window.Chapter3?.hasZeroSample},
 open(collection=false){
  const paper=document.createElement('article');paper.className='item-paper assay';
  const title=document.createElement('h1');title.textContent=collection?'留样':'药剂分析仪';paper.append(title);
  const samples=VisitRecords.samples();
  const note=document.createElement('p'),result=document.createElement('p');
  result.setAttribute('aria-live','polite');paper.append(note);
  note.textContent=collection?'选择留样查看配方。':samples.length?'选择已留存的治疗样本。':'暂无可检测样本';
  const choices=document.createElement('div');choices.className='assay-samples';paper.append(choices);
  for(const sample of samples){
   const label=VisitRecords.sampleLabel(sample.round,sample.patient);
   const test=document.createElement('button');test.type='button';test.textContent=label;
   test.onclick=()=>{
    if(collection){
     note.textContent=label;
     result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ');
     return;
    }
    // The current machine reports compliance only. Do not reveal the old device's findings.
    const evaluation=sample.medicine==='stabilizer'
     ?'仍检出能力反应，未达到统一调适标准。'
     :'能力反应降低，持续抑制可能削弱原有能力。';
    DialogueJournal.action('检测了 '+sample.patient+' 的留样，和谐指数为 '+sample.harmony+' / 100。');
    note.textContent=label+' · 检测结果';
    result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')+'　｜　和谐指数 '+sample.harmony+' / 100。'+(sample.round>=7?FinalTreatment.evaluation(sample):evaluation);
   };choices.append(test);
  }
  if(collection&&Chapter3.hasZeroSample){
   const zero=document.createElement('button');zero.type='button';zero.textContent=VisitRecords.sampleLabel(null,'000号');
   zero.onclick=()=>InventoryUI.read('零号历史留样',Chapter4.sampleCard(),{type:'zero-sample'});
   choices.append(zero);
  }
  paper.append(result);InventoryUI.read(collection?'留样':'留样检测',paper);
 },close(){}
};
