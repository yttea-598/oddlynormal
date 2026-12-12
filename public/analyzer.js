window.AnalyzerScene = {
 open(){
  const paper=document.createElement('article');paper.className='item-paper assay';
  const title=document.createElement('h1');title.textContent='药剂分析仪';paper.append(title);
  const samples=window.Chapter3?.active?Chapter3.allSamples():[GameState.sample,Chapter2.dose].filter(Boolean);
  const note=document.createElement('p'),result=document.createElement('p');
  result.setAttribute('aria-live','polite');paper.append(note);
  note.textContent=samples.length?'选择已留存的治疗样本。':'暂无可检测样本';
  for(const sample of samples){
   const test=document.createElement('button');test.textContent='第 '+sample.round+' 轮 · '+sample.patient+' 留样';
   test.onclick=()=>{
    const med=MedicineChoices.find(x=>x.id===sample.medicine);
    DialogueJournal.action('检测了 '+sample.patient+' 的留样，和谐指数为 '+sample.harmony+' / 100。');
    note.textContent='官方和谐指数';
    result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')+'　｜　和谐指数 '+sample.harmony+' / 100。'+(sample.round>=7?FinalTreatment.evaluation(sample):med.effect);
   };paper.append(test);
  }
  paper.append(result);InventoryUI.read('留样检测',paper);
 },close(){}
};
