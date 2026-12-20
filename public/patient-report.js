// 屏幕、纸质报告和背包共用一个数据来源，治疗方案只读取实际选择。
window.PatientReport=(()=>{
 const id='vitra_report';
 // 两名患者的症状录入共用同一段键击节奏。
 function typeSymptoms(line){
  const text=ClinicText(line.textContent);
  const duration=18*62; // Nox 的 19 次键击，首末键之间的时长。
  const strokes=Array.from(text);
  const interval=duration/Math.max(1,strokes.length-1);
  let beat=0;
  line.textContent='';
  function tick(){
   if(!line.isConnected||line.closest('[hidden]')){line.textContent=text;return}
   beat++;
   line.textContent=strokes.slice(0,beat).join('');
   ClinicFoley.play('key',.43);
   if(beat<strokes.length)GameClock.setTimeout(tick,interval);
  }
  GameClock.setTimeout(tick,60);
 }
 function patientFigure(name,species,portrait){
  const figure=document.createElement('figure');figure.className='visit-patient';
  figure.innerHTML='<div><img></div><figcaption><strong></strong><span></span></figcaption>';
  const img=figure.querySelector('img');img.src=portrait;img.alt=name;
  figure.querySelector('strong').textContent=name;
  figure.querySelector('span').textContent=species;
  return figure;
 }
 function visit({name,species,portrait,time=VisitRecords.dates[1],timeLabel='日期',symptoms,sections=[]}){
  const page=document.createElement('article');page.className='visit-note';
  page.innerHTML='<header class="visit-heading"><h1>病历</h1><div><span></span><time></time></div></header><div class="visit-body"><div class="visit-details"></div></div><footer class="visit-sign"><span>记录药剂师</span><b></b></footer>';
  page.querySelector('.visit-heading span').textContent=timeLabel;
  page.querySelector('time').textContent=time;
  page.querySelector('.visit-body').prepend(patientFigure(name,species,portrait));
  page.querySelector('.visit-sign b').textContent=GameState.pharmacistName||'药剂师';
  for(const row of [{title:'症状记录',text:symptoms,cls:'symptoms-line'},...sections]){
   const section=document.createElement('section'),h=document.createElement('h2'),body=document.createElement(row.quote?'blockquote':'p');
   h.textContent=row.title;body.textContent=row.text;body.className=row.cls||'';section.append(h);
   if(/既往.*记录/.test(row.title)){section.classList.add('visit-history');for(const text of (Array.isArray(row.text)?row.text:String(row.text).split(/\n|；/))){const entry=document.createElement('p');entry.textContent=text;section.append(entry)}}else section.append(body);
   page.querySelector('.visit-details').append(section);
  }
  return page;
 }
 function intake(){return visit({name:'Vitra',species:'美杜莎',portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:'非自主石化；事故后精神紧张。',sections:[
  {title:'发作经过',text:'上周产品展示时护目镜开裂，与同事对视后使对方石化。同事现已恢复。'},
  {title:'患者自述',text:'“我一想到会石化别人就好紧张”',quote:true}
 ]})}
 function create(){
  const medicine=GameState.selectedMedicine;
  if(!medicine||!FollowupScript.plans[medicine.id])throw Error('病历需要本次接诊的药剂选择');
  const review=window.Chapter3?.step==='reviewNew';
  const complaint={title:'主诉',text:'工作中难以控制石化能力，曾意外石化同事。'};
  const formula={title:'处方',text:GameState.sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')};
  const plan={title:'治疗方案',text:FollowupScript.plans[medicine.id]};
  const rating={title:'官方和谐指数',text:GameState.sample.harmony+' / 100'+(review?'。'+AnalyzerScene.evaluation(GameState.sample):'')};
  const page=visit({name:'Vitra',species:'美杜莎',portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:'非自主石化；事故后精神紧张。',
   sections:review?[formula,rating,complaint,plan]:[complaint,formula,plan,rating]});
  page.classList.add('treatment-note');
  if(review)page.classList.add('first-assay-review');
  return page;
 }
 function item(){return {id,name:'Vitra 的诊疗记录',icon:'assets/report-icon.svg',inspect:()=>InventoryUI.readReport()}}
 return {id,visit,intake,create,item,typeSymptoms,patientFigure};
})();
