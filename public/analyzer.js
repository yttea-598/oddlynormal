window.AnalyzerScene = {
 open(){
  const paper=document.createElement('article');paper.className='item-paper assay';
  const title=document.createElement('h1');title.textContent='药剂分析仪';paper.append(title);
  const samples=window.Chapter3?.active?Chapter3.allSamples():[GameState.sample,Chapter2.dose].filter(Boolean);
  const note=document.createElement('p'),result=document.createElement('p');
  result.setAttribute('aria-live','polite');paper.append(note);
  note.textContent=samples.length?'选择已留存的治疗样本。':'暂无可检测样本';
  const choices=document.createElement('div');choices.className='assay-samples';paper.append(choices);
  for(const sample of samples){
   const label=VisitRecords.sampleLabel(sample.round,sample.patient);
   const test=document.createElement('button');test.type='button';test.textContent=label;
   test.onclick=()=>{
    const med=MedicineChoices.find(x=>x.id===sample.medicine);
    DialogueJournal.action('检测了 '+sample.patient+' 的留样，和谐指数为 '+sample.harmony+' / 100。');
    note.textContent=label+' · 检测结果';
    result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')+'　｜　和谐指数 '+sample.harmony+' / 100。'+(sample.round>=7?FinalTreatment.evaluation(sample):med.effect);
   };choices.append(test);
  }
  paper.append(result);InventoryUI.read('留样检测',paper);
 },close(){}
};
