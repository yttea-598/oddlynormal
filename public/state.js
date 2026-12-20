// 正式流程默认开启；?mode=explore 保留自由探索，刷新正式页从 Chapter 1 开始。
window.inHistoryReplay = window.parent!==window && new URLSearchParams(location.search).has('sceneReplay');
// A replay uses its own chapter saves, even if it reaches the next chapter or restarts.
window.StoryStorage=(()=>{
 const temporary=new Map(),isolated=inHistoryReplay||new URLSearchParams(location.search).has('demo');
 // Journal entries capture the same flags, patient records and pipe layout many
 // times. Store identical JSON subtrees once across a whole bank of slots.
 const prefix='ODDLY/1\n';
 function encoder(){
  const pool=[],indices=new Map();
  function intern(value){
   if(!value||typeof value!=='object')return value;
   const key=JSON.stringify(value);
   let index=indices.get(key);
   if(index===undefined){index=pool.length;pool.push(key);indices.set(key,index)}
   return [index];
  }
  const encode=raw=>JSON.parse(raw,(_,value)=>intern(value));
  const finish=root=>prefix+'['+JSON.stringify(root)+',['+pool.join(',')+']]';
  return {encode,intern,finish,pool,indices};
 }
 function pack(raw){
  if(typeof raw!=='string'||raw.length<65536)return raw;
  const enc=encoder(),packed=enc.finish(enc.encode(raw));
  return packed.length<raw.length?packed:raw;
 }
 // Completed journal rows are immutable. Keep their pool indices between
 // checkpoints, but never reuse the live bench, flags or dialogue position.
 let history=null;
 function packCurrent(record){
  const rows=record.payload.journal;
  if(!history||history.rows.length>rows.length||history.rows.some((row,i)=>row!==rows[i])){
   history={rows:[],refs:[],enc:encoder()};
  }
  const {enc,refs}=history;
  for(let i=refs.length;i<rows.length;i++){
   refs.push(enc.encode(JSON.stringify(rows[i])));
   history.rows.push(rows[i]);
  }
  const size=enc.pool.length;
  try{
   const fields=obj=>Object.fromEntries(Object.entries(obj).filter(([,v])=>v!==undefined)
    .map(([k,v])=>[k,enc.encode(JSON.stringify(v))]));
   const {payload,...header}=record,{journal,...live}=payload;
   const current=enc.intern({...fields(live),journal:enc.intern(refs)});
   return enc.finish(enc.intern({...fields(header),payload:current}));
  }finally{
   // Only the append-only journal survives. Transient entries must not grow the pool.
   while(enc.pool.length>size)enc.indices.delete(enc.pool.pop());
  }
 }
 function unpack(raw){
  if(!raw?.startsWith(prefix))return raw;
  const [root,pool]=JSON.parse(raw.slice(prefix.length));
  const resolve=value=>Array.isArray(value)?pool[value[0]]:value;
  for(const node of pool)for(const key of Object.keys(node))node[key]=resolve(node[key]);
  return JSON.stringify(resolve(root));
 }
 return {pack,unpack,getItem:k=>isolated?(temporary.get(k)??null):unpack(localStorage.getItem(clinicStoragePrefix+k)),
  setCurrent:(key,r)=>isolated?temporary.set(key,JSON.stringify(r)):localStorage.setItem(clinicStoragePrefix+key,packCurrent(r)),
  setItem:(k,v)=>isolated?temporary.set(k,v):localStorage.setItem(clinicStoragePrefix+k,pack(v)),
  removeItem:k=>isolated?temporary.delete(k):localStorage.removeItem(clinicStoragePrefix+k)};
})();
window.GameState = {
 mode: new URLSearchParams(location.search).get('mode') === 'explore' ? 'explore' : 'story',
 sample:null, treatmentRecords:{Vitra:[]}, stage: 'intro', flags: {}, inventory: [], pharmacistName:'', selectedMedicine:null,
 stages:['chapter3','chapter2','review','intro','email','guide','register','prepare','ready','vitra','diagnosis','brew','dose','treatment','report','print','printing','collect_report','report_notice','archive','puzzle1','filing','old_guide','scene8_complete'],
 allowed:{review:['dispensary','computer','medicine_register'],email:['computer'],guide:['computer'],register:['computer','medicine_register'],prepare:['dispensary','medicine_register','computer'],diagnosis:['computer','medicine_register'],brew:['dispensary','computer','medicine_register'],report:['computer'],print:['computer','printer'],archive:['filing_cabinet','computer'],puzzle1:['filing_cabinet','computer'],old_guide:['filing_cabinet','computer']},
 recordFirstDose(dose){
  if(this.sample)return false;
  const medicine=MedicineChoices.find(item=>item.id===dose.medicine);
  if(!medicine)return false;
  const formula=Object.freeze(dose.formula.map(tube=>Object.freeze({...tube})));
  this.sample=Object.freeze({...TreatmentRatings.restore(dose),formula});
  this.selectedMedicine=medicine;
  this.treatmentRecords.Vitra=[Object.freeze({round:1,medicine:medicine.id,harmony:medicine.harmony})];
  return true;
 },
 canInteract(id){return !window.GameClock?.paused && !window.NameEntry?.active && !window.NarrativeDialogue?.active && !window.Encounter?.active && !window.StoryPrompt?.active && (this.mode==='explore'||((this.allowed[this.stage]||[]).includes(id)||(this.allowed[this.stage]&&(id==='medicine_analyzer'||window.RoomExplore?.known(id)))))},
 setStage(stage){if(!this.stages.includes(stage))throw Error('未知剧情阶段');this.stage=stage;window.dispatchEvent(new CustomEvent('chapter:stage',{detail:stage}));window.dispatchEvent(new Event('statechange'))},
 addItem(item){if(!this.inventory.some(x=>x.id===item.id)){this.inventory.push(item);UI.renderInventory();window.dispatchEvent(new Event('statechange'));window.dispatchEvent(new CustomEvent('inventory:added',{detail:item}))}},
 removeItem(id){this.inventory=this.inventory.filter(x=>x.id!==id);UI.renderInventory();window.dispatchEvent(new Event('statechange'))}
};
