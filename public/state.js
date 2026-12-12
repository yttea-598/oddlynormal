// 正式流程默认开启；?mode=explore 保留自由探索，刷新正式页从 Chapter 1 开始。
window.inHistoryReplay = window.parent!==window && new URLSearchParams(location.search).has('sceneReplay');
// A replay uses its own chapter saves, even if it reaches the next chapter or restarts.
window.StoryStorage=(()=>{
 const temporary=new Map();
 return {getItem:k=>inHistoryReplay?(temporary.get(k)??null):localStorage.getItem(k),
  setItem:(k,v)=>inHistoryReplay?temporary.set(k,v):localStorage.setItem(k,v),
  removeItem:k=>inHistoryReplay?temporary.delete(k):localStorage.removeItem(k)};
})();
window.GameState = {
 mode: new URLSearchParams(location.search).get('mode') === 'explore' ? 'explore' : 'story',
 sample:null, treatmentRecords:{Vitra:[]}, stage: 'intro', flags: {}, inventory: [], pharmacistName:'', selectedMedicine:null,
 stages:['chapter3','chapter2','review','intro','email','guide','register','prepare','ready','vitra','diagnosis','brew','dose','treatment','report','print','printing','collect_report','report_notice','archive','puzzle1','filing','old_guide','scene8_complete'],
 allowed:{review:['dispensary','computer','medicine_register'],email:['computer'],guide:['computer'],register:['computer','medicine_register'],prepare:['dispensary','medicine_register','computer'],diagnosis:['computer','medicine_register'],brew:['dispensary','computer','medicine_register'],report:['computer'],print:['computer','printer'],archive:['filing_cabinet','computer'],old_guide:['filing_cabinet'],puzzle1:['filing_cabinet','computer'],old_guide:['filing_cabinet','computer']},
 recordFirstDose(dose){
  if(this.sample)return false;
  const medicine=MedicineChoices.find(item=>item.id===dose.medicine);
  if(!medicine)return false;
  const formula=Object.freeze(dose.formula.map(tube=>Object.freeze({...tube})));
  this.sample=Object.freeze({...dose,formula});
  this.selectedMedicine=medicine;
  this.treatmentRecords.Vitra=[Object.freeze({round:1,medicine:medicine.id,harmony:medicine.harmony})];
  return true;
 },
 canInteract(id){return !window.GameClock?.paused && !window.NameEntry?.active && !window.NarrativeDialogue?.active && !window.Encounter?.active && !window.StoryPrompt?.active && (this.mode==='explore'||((this.allowed[this.stage]||[]).includes(id)||(id==='medicine_analyzer'&&this.allowed[this.stage])))},
 setStage(stage){if(!this.stages.includes(stage))throw Error('未知剧情阶段');this.stage=stage;window.dispatchEvent(new CustomEvent('chapter:stage',{detail:stage}));window.dispatchEvent(new Event('statechange'))},
 addItem(item){if(!this.inventory.some(x=>x.id===item.id)){this.inventory.push(item);UI.renderInventory();window.dispatchEvent(new Event('statechange'));window.dispatchEvent(new CustomEvent('inventory:added',{detail:item}))}},
 removeItem(id){this.inventory=this.inventory.filter(x=>x.id!==id);UI.renderInventory();window.dispatchEvent(new Event('statechange'))}
};
