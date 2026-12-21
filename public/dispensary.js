window.Dispensary = (() => {
 let board=FirstPipeBoard,round=1;
 const stock=MedicineRegisterData.rows, doses=MedicineRegisterData.doses;
 const colors=['#a1d07a','#87bff4','#c595da','#dfb1dc','#f1bb70','#e9aaae','#dd8a9d','#e6c967','#8ad6db'];
 const bottles=['assets/cabinet-bottles/green.png', 'assets/cabinet-bottles/blue.png', 'assets/cabinet-bottles/ease.png', 'assets/cabinet-bottles/senses.png', 'assets/cabinet-bottles/vitality.png', 'assets/cabinet-bottles/restore.png', 'assets/cabinet-bottles/heal.png', 'assets/cabinet-bottles/adapt.png', 'assets/cabinet-bottles/cool.png'];
 const shelf=document.createElement('section');shelf.id='dispensary';shelf.hidden=true;
 shelf.innerHTML='<div class="bench-layout"><div class="bench-art"></div><article class="bench-panel"><header><div><small>能力调适诊所</small><h1></h1></div><button data-act="close" aria-label="关闭配药柜">返回诊疗室</button></header><div class="bench-body"></div><p class="bench-status" role="status"></p></article></div>';
 const caseNote=document.createElement("aside");caseNote.className="patient-order-note";caseNote.hidden=true;caseNote.setAttribute("aria-label","本次患者症状");shelf.querySelector(".bench-layout").append(caseNote);
 const tabletopDropper=document.createElement('button');
 tabletopDropper.type='button';tabletopDropper.className='tabletop-dropper';tabletopDropper.hidden=true;
 tabletopDropper.setAttribute('aria-label','按压工作台上的滴管');
 tabletopDropper.onclick=()=>{if(!GameClock.paused&&activeId&&phase==='stock')measure('drop')};
 shelf.querySelector('.bench-art').append(tabletopDropper);
 const bubbles=document.createElement('div');bubbles.className='bench-bubbles';bubbles.setAttribute('aria-hidden','true');for(let i=0;i<6;i++){const b=document.createElement('i');b.style.setProperty('--i',i);bubbles.append(b)}shelf.querySelector('.bench-art').append(bubbles);
 document.body.append(shelf);
 const body=shelf.querySelector('.bench-body'),status=shelf.querySelector('.bench-status'),back=shelf.querySelector('[data-act=close]');
 const help=button('brewing-help','？','craft-help');
 help.id='brewing-help';help.hidden=true;help.setAttribute('aria-haspopup','dialog');
 help.onclick=()=>showBrewingHelp();
 document.querySelector('#game-menu .menu-heading').prepend(help);
 const room=document.createElement('section');room.id='dose-decision';room.hidden=true;
 room.innerHTML='<strong>药剂已取出</strong><p>Vitra 正等着你的决定。</p><button data-dose>确认给药</button> <button data-remix>重新配药</button>';document.body.append(room);
 let station=null,initialDirection=null,browsing=false,previousPhase;
 function browse(){
  if(!shelf.hidden||GameClock.paused)return;
  previousPhase=phase;phase='stock';browsing=true;open();
 }
 let stageStart=[];
 let phase='stock',activeId=null,tubes={},cells=[],step=0,pending=null,timer=null,locked=false;
 let heat=null,animation=0,held=false,fire=null,heatResult='';

 function brewing(){if(browsing)return false;return round>=3?Chapter3.step==='brew':round===2?Chapter2.step==='brew':GameState.stage==='brew'}
 function alreadyGiven(){return round>=3?!!Chapter3.record(round):round===2?!!Chapter2.dose:!!GameState.sample}
 function preparing(){return !browsing&&round===1&&GameState.stage==='prepare'}
 function preparationReady(){return GameState.flags.basicRead&&(GameState.flags.registerRead||GameState.flags.registerCollected)}
 function preparationMessage(){
  if(preparationReady())return '准备完成。可以继续查看药瓶，或点击“开始接诊”。';
  return !GameState.flags.basicRead?'请先点击“药方”，了解用量与制作顺序。':'请查看“药剂登记表”，了解各原料的作用。';
 }
 function announcePreparation(){
  if(!preparing()||shelf.hidden||GameState.mode!=='story'||inHistoryReplay||StoryPrompt.active||InventoryUI.readerActive)return;
  const ready=preparationReady(),flag=ready?'preparationReadyNotified':'preparationIntroShown';
  if(GameState.flags[flag])return;
  GameState.flags[flag]=true;Chapter1.save();
  StoryPrompt.show([ready?'点击“开始接诊”，返回诊疗室迎接第一位病人。':'开工前，请查看药方，了解用量与制作顺序。点击药瓶可以了解各原料的作用。']);
 }
 function refreshPreparation(){
  if(!preparing())return;
  Chapter1.save();
  if(!shelf.hidden&&phase==='stock'){stockView();queueMicrotask(announcePreparation)}
 }
 function unlocked(id){return (GameState.flags.extendedRecipes&&[7,9].includes(id))|| (GameState.flags.labRecipes&&[4,5].includes(id))|| [1,2,3,6].includes(id)||(id===8&&GameState.flags.oldGuideCollected)}
 function say(message){if(status.textContent!==message)status.textContent=message}
 function button(act,text,cls=''){const b=document.createElement('button');b.type='button';b.dataset.act=act;b.className=cls;b.textContent=text;return b}
 function title(text){shelf.querySelector('h1').textContent=text}
 // Every preparation phase shares the same patient note; later visits can supply their own case.
 const cases={1:{name:'Vitra',kind:'美杜莎',symptoms:['非自主石化','事故后精神紧张'],},2:{name:'Nox',kind:'幽灵',symptoms:['非自主穿墙','机器振动时身体不稳'],}};
 let caseOverride=null,caseNoteKey;
 function setPatientCase(value){caseOverride=value;renderCaseNote()}
 function renderCaseNote(){
  const info=caseOverride||cases[round];caseNote.hidden=!brewing()||!info;
  shelf.classList.toggle('has-patient-note',!caseNote.hidden);
  if(caseNote.hidden)return;
  const key=JSON.stringify([info.name,info.kind,info.symptoms]);
  if(caseNoteKey===key&&caseNote.childElementCount)return;
  caseNoteKey=key;caseNote.replaceChildren();
  const name=document.createElement('h2');name.textContent=info.name;
  const kind=document.createElement('p');kind.className='patient-order-kind';kind.textContent=info.kind;
  const heading=document.createElement('h3');heading.textContent='症状记录';
  const list=document.createElement('ul');for(const text of info.symptoms){const li=document.createElement('li');li.textContent=text;list.append(li)}
  const footer=document.createElement('p');footer.className='patient-order-reminder';footer.textContent='按症状选药，剂量请查药方。';
  caseNote.append(name,kind,heading,list,footer);
 }
 function stopStation(){station?.stop();station=null}
 function clearBody(text){
  stopStation();shelf.dataset.phase=phase;
  const process=['pipe','filter','heat','cork','labels'].includes(phase);
  help.hidden=!process;
  help.setAttribute('aria-label',process?'重看当前操作说明':'查看本轮配药攻略');
  back.hidden=process||phase==='output';tabletopDropper.hidden=true;title(text);
  body.classList.remove('stock-body','measuring','preparing');body.classList.toggle('process-body',process);
  body.replaceChildren();say('');
  window.dispatchEvent(new Event('brew:stage'));
 }
 let opening=0;
 function open(savedHeat,savedStation){
  if(GameClock.paused||!shelf.hidden)return;
  if(brewing())SceneTask.hide();
  // Prepare audio before the first timed input, including direct game previews.
  if(!browsing&&!preparing()&&!ClinicAudio.context)ClinicAudio.start();
  if(!browsing&&!preparing()){
   if(phase==='stock')PixelArt.warm('seaside/oat-dose.svg','seaside/oat-pipette.svg','seaside/A.png');
   if(phase==='heat'||phase==='cork')PixelArt.warm(compoundBottle());
  }
  // Pin the chart before revealing the cabinet. Rotating pipes and changing tools never reattach it.
  renderCaseNote();DialogueJournal.action('打开了配药柜。');shelf.hidden=false;document.querySelector('main').inert=true;back.hidden=false;
  if(phase==='stock')stockView();
  else if(phase==='output')output();
  else if(['cork','labels','filter'].includes(phase))workstation(phase,savedStation);
  else if(phase==='heat')heatView(savedHeat);
  else pipeView();
  // Stop painting the room only after the full-screen cabinet has faded in.
  shelf.classList.remove('bench-opaque');
  const ticket=++opening;
  const stockEntry=phase==='stock';
  shelf.toggleAttribute('data-stock-loading',stockEntry);
  const layers=['seaside/shelves.png','seaside/A.png'];
  // The last two visits show a treatment choice before the same rack.
  if(stockEntry&&body.querySelector('.treatment-sheet'))layers.push(...bottles);
  const ready=stockEntry?PixelArt.ready(shelf.querySelectorAll('.stock-bottle'),layers):Promise.resolve();
  ready.then(async()=>{
   if(ticket!==opening)return;
   shelf.removeAttribute('data-stock-loading');
   if(shelf.hidden)return;
   const fade=SceneMotion.enter(shelf);
   announcePreparation();
   await fade;
   if(ticket===opening&&!shelf.hidden){
    shelf.classList.add('bench-opaque');
    if(stockEntry&&phase==='stock')window.dispatchEvent(new Event('brew:stock-ready'));
   }
  });
 }
 function close(afterTake=false){
  if(shelf.hidden||GameClock.paused||(back.hidden&&!afterTake)||StoryPrompt.active||InventoryUI.readerActive)return;
  DialogueJournal.action('关闭了配药柜。');shelf.hidden=true;document.querySelector('main').inert=false;
  if(browsing){browsing=false;phase=previousPhase;return}
  if(preparing()&&preparationReady()){GameState.setStage('ready');Encounter.start()}
  else if(preparing()&&GameState.mode==='story'&&!inHistoryReplay){StoryPrompt.show(['工作准备还未完成。请打开配药柜，'+(!GameState.flags.basicRead?'查看药方。':'查看药剂登记表。')])}
  else if(phase==='taken'){if(round>=3)Chapter3.awaitDose();else if(round===2)Chapter2.awaitDose();else GameState.setStage('dose');room.hidden=false}
 }
 function recipe(){
  shelf.dataset.recipeCue='false';
  const page=document.createElement('article');page.className='item-paper recipe-book';
  const supplement=GameState.flags.oldGuideCollected;
  const baseOption=(id,image,effect)=>`<div class="recipe-base">
   <img src="${image}" alt=""><div><strong>${stock[id-1].name}</strong><small>${effect}</small></div><b>${doses[id]} mL</b></div>`;
  const sources={8:'第一章·档案柜旧指南附页',4:'第二章·研究室桌上药方',5:'第二章·研究室桌上药方',7:'第三章·旧分析仪配方资料',9:'第三章·旧分析仪配方资料'};
  const auxRow=(id,use)=>`<li><img class="recipe-aux-bottle" src="${bottles[id-1]}" alt=""><strong>${stock[id-1].name} ${doses[id]} mL</strong><span>${use}${sources[id]?`<small class="recipe-origin">（${sources[id]}）</small>`:''}</span></li>`;
  page.innerHTML=`<header class="recipe-heading"><h1>药方</h1></header>
   <section class="recipe-rule"><span aria-hidden="true">★</span><div><h2>每份药剂只能选一种药底</h2><p>稳定与抑制作用相冲，两者必选其一。</p></div></section>
   <div class="recipe-bases">${baseOption(1,bottles[0],'稳定魔力波动')}${baseOption(2,bottles[1],'降低能力强度')}</div>
   <section class="recipe-aux"><h2>辅助原料 <small>按本轮症状选择</small></h2>
    <ul>${auxRow(3,'缓解焦虑与不适')}${auxRow(6,'恢复受损机能')}${supplement?auxRow(8,'提高环境耐受'):''}${GameState.flags.labRecipes?auxRow(5,'改善疲劳')+auxRow(4,'加强感官辨识'):''}${GameState.flags.extendedRecipes?auxRow(7,'促进局部损伤恢复')+auxRow(9,'降低异常体温，缓解魔力过热'):''}</ul></section>
   <section class="recipe-method"><h2>配制方法</h2><p>本轮需 ${auxiliary().length+1} 种不同原料：1 种药底 ＋ ${auxiliary().length} 种辅助原料。</p><p>选用三种及以下原料时：混合 → 加热 → 装瓶 → 封装。</p>${GameState.flags.extendedRecipes?'<p>四种及以上原料时：混合 → 过滤 → 加热 → 装瓶 → 封装。</p>':''}</section><div class="recipe-steps"><b>本轮顺序</b><ol><li>混合</li>${round>=5?'<li>过滤</li>':''}<li>加热</li><li>装瓶</li><li>塞瓶塞</li><li>贴标签</li></ol></div>`;
  InventoryUI.read('药方',page,{type:'recipe',afterClose:()=>{
   if(preparing()){GameState.flags.basicRead=true;Chapter1.collectManual();refreshPreparation()}
  }});
 }
 // Selection is UI state. Only liquid remaining in a cup belongs to the recipe.
 function filledTubes(draft){
  return Object.fromEntries(Object.entries(draft||{}).filter(([,t])=>t.ml>0));
 }
 function finalDirection(){return FinalTreatment.direction(Object.keys(tubes).map(Number))}
 // 单独取了抑制药底时，仍可能配成永久调适。提示与攻略遵循同一选择。
 function displayedDirection(){
  return initialDirection==='permanent'&&!tubes[1]&&Object.keys(tubes).length<5?'permanent':finalDirection();
 }
 function ingredientHint(){
  if(round>=7&&displayedDirection()==='permanent')return '抑制、舒缓、冷却 ＋ 2 种对症辅料。';
  return '本轮需 1 种药底 ＋ '+auxiliary().length+' 种辅助原料。';
 }
 function finalFormula(){return Object.entries(tubes).map(([id,t])=>({id:+id,ml:t.ml}))}
 function directionChange(before){
  if(round<7)return;
  const now=finalDirection();
  if(now===before)return;
  let notice='';
  if(now==='permanent'&&initialDirection!=='permanent')notice='当前治疗方向已更改为永久调适方案。';
  if(before==='permanent'&&now==='suppressant'&&displayedDirection()!=='permanent')notice='当前治疗方向已更改为普通抑制治疗。';
  if(now==='stabilizer'&&initialDirection==='permanent')notice='治疗方向已更改为对症治疗。';
  if(notice)StoryPrompt.show([notice]);
 }
 function finalDoseText(dose){
  const scheme=FinalTreatment.classify(dose.round,dose.formula);
  return FinalTreatment.names[scheme]+'药剂已制作完成。'+(scheme==='permanent'?'永久调适可能永久改变患者的特殊能力。':'');
 }
 function treatmentSheet(){
  phase='stock';clearBody('治疗方案单');
  const {name}=caseOverride||ThirdChapterVisits[round];
  const kind=name==='Vitra'?'美杜莎':'幽灵',power=name==='Vitra'?'石化':'穿墙';
  const bottleGroup=(...ids)=>'<span class="treatment-bottles" aria-hidden="true">'+
   ids.map(id=>`<img src="${bottleSource(id)}" alt="" draggable="false">`).join('')+'</span>';
  const sheet=document.createElement('section');
  sheet.className='treatment-sheet';
  sheet.innerHTML=`
   <h2 id="treatment-title">请选择治疗方案</h2>
   <div role="radiogroup" aria-labelledby="treatment-title">
    <label>
     <input type="radio" name="treatment" value="stabilizer">
     ${bottleGroup(1,2)}
     <strong>对症治疗</strong>
     <span class="treatment-count">1 种药底 ＋ 4 种辅料</span>
     <span>药底选「稳定」或「抑制」，<br>按${kind}的症状配齐 5 种原料。</span>
     <em>帮助控制或减弱${power}能力。</em>
    </label>
    <label>
     <input type="radio" name="treatment" value="permanent">
     ${bottleGroup(3,2,9)}
     <strong>永久调适</strong>
     <span class="treatment-count">3 种固定原料 ＋ 2 种辅料</span>
     <span>先选抑制、舒缓、冷却，<br>再按${kind}的症状选 2 种辅料。</span>
     <em>可能永久消除${power}能力。</em>
    </label>
   </div>
   <div class="treatment-actions"><span>请先勾选一项方案。</span></div>`;
  const actions=sheet.querySelector('.treatment-actions');
  const start=button('start-treatment','开始配药','accent');
  start.disabled=true;actions.append(start);
  sheet.onchange=()=>{
   const choice=sheet.querySelector('input:checked');
   if(!choice)return;
   start.disabled=false;
   actions.firstElementChild.hidden=true;
  };
  body.append(sheet);
  say('永久调适可能永久改变患者的特殊能力。对症治疗可选稳定或抑制药底。\n本次选择将影响游戏结局，请谨慎选择。');
 }
 function stockView(){
  if(!browsing&&round>=7&&!initialDirection){treatmentSheet();return}
  phase='stock';clearBody('配药柜'); const canMeasure=brewing();
  shelf.dataset.recipeCue=String(preparing()&&!GameState.flags.basicRead);
  body.classList.add('stock-body');body.classList.toggle('measuring',canMeasure);
  const toolbar=document.createElement('nav');
  toolbar.append(button('recipe','药方'),button('register','药剂登记表'));body.append(toolbar);if(!browsing&&round>=7){const note=document.createElement('p');note.className='final-direction';body.append(note);updateDirection()}
  if(preparing()){
   body.classList.add('preparing');
   toolbar.querySelector('[data-act="recipe"]').classList.toggle('preparation-next',!GameState.flags.basicRead);
   toolbar.querySelector('[data-act="register"]').classList.toggle('preparation-next',!!GameState.flags.basicRead&&!GameState.flags.registerRead);
  }
  const rack=document.createElement('div');rack.className='reagent-rack';
  for(const item of stock){const b=button('pick','');b.dataset.id=item.number;b.style.setProperty('--ink',colors[item.number-1]);
   b.classList.toggle('unknown',!unlocked(item.number));b.classList.toggle('chosen',!browsing&&activeId===item.number);
   const tube=!browsing&&tubes[item.number];
   const state=!unlocked(item.number)?'锁定':tube?tube.ml+' mL'+(tube.ok?' ✓':''):'已掌握';
   b.innerHTML=`<img class="stock-bottle" src="${bottles[item.number-1]}" alt=""><span class="drawer-label"><strong>${item.name}</strong></span>
    <span class="drawer-meta"><small>№ ${String(item.number).padStart(2,'0')}</small><span>${state}</span></span>`;
   b.setAttribute('aria-label',item.number+'号 '+item.symbol+' '+item.name+'，'+state);
   rack.append(b)}
  body.append(rack);
  if(!canMeasure){
   if(preparing()){
    const start=button('start-work','开始接诊','accent start-work');
    start.disabled=!preparationReady();body.append(start);
   }
   say(preparing()?preparationMessage():'可查阅库存及当前已掌握的配方。');return
  }
  help.hidden=false;
  renderMeasuringTools();
 }
 function updateDirection(){
  const note=body.querySelector('.final-direction');
  if(note)note.textContent=({stabilizer:'对症治疗（稳定）',suppressant:'对症治疗（普通抑制）',permanent:'永久调适方案'})[displayedDirection()]||(initialDirection?'对症治疗方案':'治疗方向未确定');
 }
 function renderMeasuringTools(){
  const current=body.querySelector('.mixing');
  if(activeId&&current?.classList.contains('has-apparatus')){
   const tool=current.querySelector('.dose-apparatus');
   tool.classList.remove('dispensing');
   current.style.setProperty('--ink',colors[activeId-1]);
   tool.setAttribute('aria-label','按压垂直滴管，向量杯滴入 1 mL '+stock[activeId-1].name+'原料');
   updateDose();queueBrewingHelp();
   say(ingredientHint());return;
  }
  current?.remove();
  const mixing=document.createElement('div');mixing.className='mixing';
  if(!activeId){
   const hint=document.createElement('p');hint.textContent='选择原料后，按压滴管取量。';
   mixing.append(hint,button('mix','开始制备','accent'));
  }else{
   mixing.classList.add('has-apparatus');
   const item=stock[activeId-1],tool=button('drop','','dose-apparatus');
   mixing.style.setProperty('--ink',colors[activeId-1]);
   tool.setAttribute('aria-label','按压垂直滴管，向量杯滴入 1 mL '+item.name+'原料');
   tool.innerHTML='<span class="dose-art" aria-hidden="true"><i class="pipette-art"></i><i class="falling-drop"></i><span class="dose-vial"><i class="vial-liquid"></i><i class="vial-ticks"></i></span><small class="vial-max">5 mL</small></span>';
   const panel=document.createElement('div');panel.className='dose-controls';
   const info=document.createElement('p');info.className='dose-reading';info.setAttribute('aria-live','polite');
   const usage=document.createElement('small');usage.textContent='按压滴管，每滴 1 mL';
   const actions=document.createElement('div');actions.append(button('measure','确认取量'),button('empty','清空量杯'),button('mix','开始制备','accent'));
   panel.append(info,usage,actions);mixing.append(tool,panel);
  }
  body.append(mixing);
  if(activeId){updateDose();queueBrewingHelp()}
  say(ingredientHint());
 }
 function updateDose(){
  const tube=tubes[activeId]||{ml:0},item=stock[activeId-1],mixing=body.querySelector('.mixing');
  mixing.querySelector('.dose-reading').textContent=item.name+'　'+tube.ml+' mL';
  mixing.style.setProperty('--level',tube.ml/5*100+'%');
  const drawer=body.querySelector('[data-act="pick"][data-id="'+activeId+'"]');
  const quantity=tube.ml+' mL'+(tube.ok?' ✓':'');
  drawer.querySelector('.drawer-meta>span').textContent=quantity;
  drawer.setAttribute('aria-label',item.number+'号 '+item.name+'，'+quantity);
 }
 function pick(id){
  if(preparing()){
   const item=stock[id-1];DialogueJournal.action('查阅了「'+item.name+'」的作用。');
   say(item.name+'：'+item.effect+(!unlocked(id)?' 尚未掌握配方，暂不能用于配药。':''));return;
  }
  if(!unlocked(id)){DialogueJournal.action('查看了锁定的「'+stock[id-1].name+'」原料。');say('目前尚未掌握这种原料的配制方法，暂时无法使用。请先获取对应配方。');return}
  if(!brewing()){DialogueJournal.action('查阅了「'+stock[id-1].name+'」的作用。');say(stock[id-1].name+'　'+stock[id-1].effect);return}
  DialogueJournal.action('选取了'+stock[id-1].name+'原料。');const previous=body.querySelector('.reagent-rack .chosen');
  if(previous){
   previous.classList.remove('chosen');
   if(!tubes[activeId]){
    previous.querySelector('.drawer-meta>span').textContent='已掌握';
    previous.setAttribute('aria-label',activeId+'号 '+stock[activeId-1].name+'，已掌握');
   }
  }
  activeId=id;
  body.querySelector('[data-act="pick"][data-id="'+id+'"]').classList.add('chosen');
  renderMeasuringTools();
 }
 function measure(action){
  if(!activeId||phase!=='stock')return;
  const before=finalDirection(),t=tubes[activeId]||{ml:0,ok:false},name=stock[activeId-1].name;
  let message='';
  if(action==='drop'){
   if(!t.ml&&activeId<=2&&tubes[3-activeId]){say('稳定与抑制不能混用，请先移除原药底。');return}
   if(!t.ml&&Object.keys(tubes).length>=auxiliary().length+1){say('已达到本轮原料种数，请先清空一个量杯。');return}
   if(t.ml>=5){say('量杯已满（5 mL）。可确认取量或清空量杯。');return}
   t.ml++;t.ok=false;ClinicAudio.drop();tubes[activeId]=t;
   const tool=body.querySelector('.dose-apparatus');
   tool.classList.remove('dispensing');void tool.offsetWidth;tool.classList.add('dispensing');
   DialogueJournal.action('向'+name+'量杯滴入 1 mL。当前 '+t.ml+' mL。');
  }else if(action==='empty'){
   body.querySelector('.dose-apparatus').classList.remove('dispensing');
   delete tubes[activeId];message='当前量杯已清空。';DialogueJournal.action('清空了'+name+'量杯。');
  }else{
   if(!t.ml){say('量杯为空，不计入配方。');return}
   t.ok=t.ml===doses[activeId];
   message=t.ok?'当前原料取量已确认。':name+(t.ml<doses[activeId]?'取量不足，可继续滴加。':'取量过多，请清空后重取。');
   DialogueJournal.action('核对'+name+'取量 '+t.ml+' mL。'+message);
  }
  if(round>=7){updateDirection();directionChange(before)}
  updateDose();say(message||ingredientHint());
 }
 function auxiliary(){return round>=3?ThirdChapterConfig[round].aux:[round===2?8:3]}
 async function mix(){
  tubes=filledTubes(tubes);
  if(Object.values(tubes).some(t=>!t.ok)){say('还有原料未确认，请逐一核对并确认取量。');return}
  const base=tubes[1]?1:tubes[2]?2:0;
  if(!base){DialogueJournal.action('尝试制备药剂，尚未选择药底。');say('必须实际取量稳定或抑制中的一种作为药底。');return}
  const aux=auxiliary();
  if(round>=7?!FinalTreatment.classify(round,finalFormula()):(Object.keys(tubes).length!==aux.length+1||![base,...aux].every(i=>tubes[i]?.ml===doses[i]))){
   DialogueJournal.action('尝试制备药剂，原料或剂量与配方不符。');say('当前配方不符合治疗要求，请重新检查原料及剂量。');return
  }
  if(round>=7&&initialDirection==='permanent'&&finalDirection()==='suppressant')await StoryPrompt.show(['当前配方不属于永久调适方案，治疗方向已更改为普通抑制治疗。']);
  DialogueJournal.action('开始制备：'+Object.keys(tubes).map(Number).map(id=>stock[id-1].name+' '+doses[id]+' mL').join(' ＋ ')+'。');startBoard();
 }
 function stopHeat(){
  heat?.controller.abort();cancelAnimationFrame(animation);release();heat=null;
 }
 function startBoard(){
  GameClock.clearTimeout(timer);stopHeat();cells=board.layout.slice();stageStart=cells.slice();step=0;heatResult='';locked=false;pending=null;phase='pipe';back.hidden=true;pipeView();
 }
 const devices={M:'烧杯',F:'过滤',H:'加热',P:'成品瓶'};
 function guideKey(){
  if(phase==='cork')return round>=7?'corkCombo':round>=5?'corkPair':round>=3?'corkHold':'cork';
  return phase==='stock'?(activeId?'measure':'stock'):phase==='filter'?'filterFlow':phase;
 }
 function ingredientGuide(){
  const patient=caseOverride||cases[round],power=patient.name==='Vitra'?'石化':'穿墙';
  const reasons={
   1:'稳定魔力波动，保留'+power+'能力，减少失控。',
   2:'降低'+power+'能力的强度，减少非自主发动。',
   3:round===1?'缓解事故后的紧张情绪。':'缓解紧张情绪。',
   4:round===3?'帮助辨认移动中的目标。':'增强对身体边界的感知。',
   5:'缓解持续疲劳，补充体力。',
   6:round===3||round===5?'帮助恢复持续衰退的视力。':'帮助恢复衰退的身体机能。',
   7:round===4?'帮助迟迟未愈的伤口愈合。':'修复局部擦伤。',
   8:patient.name==='Vitra'?'帮助眼睛适应强光刺激。':'帮助身体在机器振动时保持稳定。',
   9:'散去积聚的魔力热量。'
  };
  // Read the playable combinations without changing the player's treatment or cups.
  const options=round>=7?FinalTreatment.sets[round]:[1,2].map(id=>[id,...auxiliary()]);
  // 以方案单确认的路线为准，取错一瓶或恢复半成品时也不串到另一份攻略。
  const route=round>=7?initialDirection:null;
  const base=tubes[1]?.ml?'stabilizer':tubes[2]?.ml?'suppressant':null;
  const schemes=[...new Set(options.map(ids=>FinalTreatment.direction(ids)))].filter(scheme=>{
   if(route==='permanent')return scheme==='permanent';
   if(route&&scheme==='permanent')return false;
   return !base||scheme===base;
  });
  const overlap=ids=>ids.filter(id=>tubes[id]?.ml).length;
  // Guide labels only. Keep the selected route, ingredients and ending classification separate.
  const guideName=scheme=>scheme==='suppressant'?(round>=7?'抑制剂治疗':'抑制治疗'):FinalTreatment.names[scheme];
  const recipes=schemes.map(scheme=>{
   const ids=options.filter(set=>FinalTreatment.direction(set)===scheme).sort((a,b)=>overlap(b)-overlap(a))[0];
   const permanent=scheme==='permanent',sheet=document.createElement('article');
   sheet.className='puzzle-sheet ingredient-guide';
   const tabs=schemes.length===1?'':schemes.map((s,i)=>'<button type="button" data-guide-recipe="'+i+'" aria-pressed="'+(s===scheme)+'">'+guideName(s)+'</button>').join('');
   const rows=ids.map(id=>{
    const why=permanent&&id===3?'与抑制、冷却配合，构成永久调适的固定组合。':reasons[id];
    return '<li><img src="'+bottles[id-1]+'" alt=""><b>'+stock[id-1].name+'</b><strong>'+doses[id]+' mL</strong><span>'+why+'</span></li>';
   }).join('');
   const title=tabs?'配药攻略':guideName(scheme)+' · 配药攻略';
   sheet.innerHTML='<small>'+patient.name+' · '+patient.kind+'</small><h2 id="craft-tutorial-title">'+title+'</h2>'+
    (tabs?'<nav aria-label="查看不同配方">'+tabs+'</nav>':'')+'<ul>'+rows+'</ul>'+
    '<p>'+(permanent?'永久调适会消除特殊能力，影响结局。':'稳定和抑制只能选一种药底。')+'</p>';
   return sheet;
  });
  CraftTutorial.showIngredientGuide(recipes);
 }
 function showBrewingHelp(automatic=false){
  if(shelf.hidden||help.hidden||phase!==shelf.dataset.phase||StoryPrompt.active||InventoryUI.readerActive)return;
  if(phase==='stock'&&(!brewing()||(!activeId&&automatic)))return;
  if(!automatic&&phase==='stock')return ingredientGuide();
  if(automatic&&phase==='pipe'&&step!==0)return;
  const grid=phase==='pipe'&&body.querySelector('.pipe-grid');
  if(phase==='pipe'&&(locked||grid?.dataset.step!==String(step)))return;
  const pipe=grid?{board,step,cells:cells.slice(),grid,names:devices,side}:null;
  const canSkip=['filter','heat','cork','labels'].includes(phase)&&!locked;
  release();CraftTutorial.show(guideKey(),{automatic,round,pipe,onSkip:canSkip?skipCurrentGame:null});
 }
 // Choosing and measuring ingredients always remains the player's decision.
 function skipCurrentGame(){
  if(phase==='heat'){completeHeat(true);return}
  station?.skip();
 }
 function finishPipe(target){
  locked=false;
  if(target==='M')enterPipeStage(step+1);
  else if(target==='F')workstation('filter');
  else if(target==='H')heatView();
  else workstation('cork');
 }
 function queueBrewingHelp(){queueMicrotask(()=>showBrewingHelp(true))}

 function enterPipeStage(next){
  step=next;stageStart=cells.slice();
  // The mixer advances on this same board. Keep all devices mounted.
  pipeView(phase==='pipe',false);
 }
 function resetPipeStage(){
  GameClock.clearTimeout(timer);locked=false;
  cells=stageStart.slice();pipeView(true,true);
 }
 const side={N:'上',E:'右',S:'下',W:'左'};
 function pipeView(refresh=false,reset=false){
  phase='pipe';help.hidden=false;
  if(!refresh){clearBody('管道制药台');back.hidden=true}
  const net=board.inspect(cells,step),ingredients=Object.keys(tubes).map(Number).sort((a,b)=>a-b);
  const grid=refresh?body.querySelector('.pipe-grid'):document.createElement('div');
  const stageChanged=grid.dataset.step!==String(step);
  grid.dataset.step=step;
  if(!refresh){grid.className='pipe-grid';grid.setAttribute('aria-label',board.size+'行'+board.size+'列管道盘面');grid.style.gridTemplateColumns='repeat('+board.size+',minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+board.size+',minmax(0,1fr))'}
  cells.forEach((v,i)=>{
   const src=board.layout[i],fixed=board.devices[src],cell=refresh?grid.children[i]:fixed||v==='-'?document.createElement('div'):button('rotate','');
   if(!refresh){cell.className='pipe-cell';cell.dataset.cell=i;grid.append(cell)}
   if(v==='-'){cell.classList.add('void');return}
   const n=net.networks.findIndex(s=>s.has(i));
   const fluid=n<0?'':step===0?colors[ingredients[n]-1]:({F:'#c89cda',H:round>=5?'#b1dca0':'#c89cda',P:'#ffad63'})[net.target];
   const dirs=fixed?(net.sources.includes(src)?fixed.out:net.target===src?fixed.in:''):v;
   if(!fixed){
    // Only redraw the turned tile. Changing flow colors never replaces SVG nodes.
    if(cell.dataset.ports!==v){
     cell.innerHTML=AlchemyArt.pipe(v,'var(--fluid)');
     cell.dataset.ports=v;
    }
    if(cell.dataset.liquid!==fluid){
     cell.style.setProperty('--fluid',fluid||'#574945');cell.dataset.liquid=fluid;
     cell.classList.toggle('flowing',n>=0);
    }
   }
   if(fixed){
    if(!stageChanged)return;
    const id=src.startsWith('R')?ingredients[Number(src.slice(1))-1]:null;
    if(!refresh){
     cell.classList.add('device');cell.classList.toggle('tip-right',i%board.size>=Math.floor(board.size/2));
     const tag=document.createElement('span');tag.className='device-icon';tag.dataset.kind=id?'reagent':src;
     if(src==='P'||id){
      const bottle=new Image();bottle.alt='';
      if(id)bottle.className='source-bottle';
      bottle.src=id?bottles[id-1]:compoundBottle();tag.append(bottle);
     }else tag.innerHTML=AlchemyArt.device(src);
     cell.append(tag);
     const tip=document.createElement('span');tip.className='device-tip';tip.setAttribute('role','tooltip');cell.append(tip);
     cell.tabIndex=0;cell.setAttribute('role','img');
    }
    cell.querySelector('.port-arrow')?.remove();
    cell.classList.remove('inlet','outlet','goal');
    if(dirs){
     const port=document.createElement('i');port.className='port-arrow port-'+dirs;
     port.setAttribute('aria-hidden','true');cell.append(port);
     cell.classList.add(src===net.target?'inlet':'outlet');
    }
    cell.classList.toggle('goal',src===net.target);
    const name=(id?stock[id-1].name+'药剂 · '+tubes[id].ml+' mL':devices[src])+(dirs?' · '+side[dirs]+'方'+(src===net.target?'入口':'出口'):'');
    cell.setAttribute('aria-label',name);cell.querySelector('.device-tip').textContent=name;
   }else{const label='第'+(Math.floor(i/board.size)+1)+'行第'+(i%board.size+1)+'列管道，端口 '+v;if(cell.getAttribute('aria-label')!==label)cell.setAttribute('aria-label',label);if(cell.disabled!==locked)cell.disabled=locked}
  });
  if(!refresh){const actions=document.createElement('div');actions.className='process-actions';actions.append(button('reset-board','重置本段管道'));body.append(grid,actions);queueBrewingHelp()}
  if(stageChanged){
   if(net.target==='H')PixelArt.warm('display-art/heater-16bit.png','seaside/oat-flame.svg');
   if(net.target==='P')PixelArt.warm('seaside/oat-cork-press.svg','seaside/oat-cork-glass.svg','seaside/oat-cork-ram.svg',compoundBottle());
  }
  const inlet=side[board.devices[net.target].in];
  if(stageChanged||reset)say(step===0?'原料向下流出。用三通合成一路，从'+inlet+'方接入烧杯。':devices[net.sources[0]]+'从'+side[board.devices[net.sources[0]].out]+'方流出，接入'+devices[net.target]+'的'+inlet+'方入口。');
  if(net.success&&!locked){
   DialogueJournal.action('接通了'+devices[net.target]+'。');locked=true;help.hidden=true;say('管道连通，正在输送药液……');ClinicAudio.flow();
   timer=GameClock.setTimeout(()=>finishPipe(net.target),550);
  }
 }
 function heatView(savedHeat){
  const second=round===2,config=round>=3?ThirdChapterConfig[round].heat:{need:second?8:7.2,width:second?20:22,speed:second?.78:.72,amp:second?16:14,skew:second?-.14:.10}, {need,width}=config;
  stopHeat();phase='heat';clearBody(round>=3?({3:'加热 · 中幅往返',4:'加热 · 缓升快降',5:'加热 · 连续变向',6:'加热 · 大幅快降',7:'加热 · 双向追踪',8:'加热 · 最终调配'})[round]:second?'加热 · 反向节奏':'加热 · 基础跟随');back.hidden=true;
  heat={pointer:32,center:50,progress:0,time:0,started:false,last:0,inside:false,...savedHeat,controller:new AbortController(),inputs:new Set()};
  body.innerHTML='<div class="heat-zone"><div class="heat-apparatus"><div class="heater-illustration"><img src="display-art/heater-16bit.png" alt="玻璃药瓶与黄铜酒精灯"><span class="burner-flame" aria-hidden="true"></span></div></div><div class="heat-controls"><div class="thermometer" tabindex="0" role="button" aria-label="按住空格或温度计升温，松开回落"><span class="heat-slide"><i class="safe-band"></i></span><span class="heat-slide"><b class="heat-needle"></b></span><span class="thermo-rail" aria-hidden="true"></span></div><small>按住空格升温 · 松开回落</small></div></div><div class="heat-meter" role="progressbar" aria-label="加热进度" aria-valuemin="0" aria-valuemax="100"><i></i></div>';
  queueBrewingHelp();
  const area=body.querySelector('.heat-zone'),control=area.querySelector('.thermometer'),band=area.querySelector('.safe-band'),needle=area.querySelector('.heat-needle'),gauge=body.querySelector('.heat-meter'),fill=gauge.firstElementChild,heater=area.querySelector('.heater-illustration');
  control.setAttribute('aria-keyshortcuts','Space Enter');
  band.style.height=width+'%';
  // The two slides match the thermometer height even after resizing.
  let lastHeld,lastSafe,lastProgress=-1,lastCue=-Infinity;
  function paint(){
   band.parentElement.style.transform='translate3d(0,'+(width/2-heat.center)+'%,0)';
   needle.parentElement.style.transform='translate3d(0,'+(-heat.pointer)+'%,0)';
   const progress=Math.floor(heat.progress/need*100);
   fill.style.transform='scaleX('+heat.progress/need+')';
   if(progress!==lastProgress){lastProgress=progress;gauge.setAttribute('aria-valuenow',progress)}
   if(lastHeld!==held){lastHeld=held;area.classList.toggle('burning',held);control.setAttribute('aria-pressed',String(held))}
   if(lastSafe!==heat.inside){lastSafe=heat.inside;area.classList.toggle('temperature-safe',heat.inside)}
  }
  paint();say('按住空格或加热区升温，松开回落。在绿色区域累计 '+need.toFixed(1)+' 秒。');
  function frame(now){
   if(phase!=='heat')return;
   const dt=GameClock.paused||document.hidden||StoryPrompt.active?0:Math.max(0,Math.min(.08,(now-heat.last)/1000));heat.last=now;
   if(!dt){animation=requestAnimationFrame(frame);return}
   heat.time+=dt;const {skew,speed,amp}=config,angle=heat.time*speed,target=Math.max(20,Math.min(80,50+amp*(Math.sin(angle)+skew*Math.sin(2*angle))/(1+Math.abs(skew))));
   heat.center=Math.max(target,heat.center-26*dt);heat.pointer=Math.min(100,Math.max(0,heat.pointer+(held?30:-34)*dt));
   const inside=Math.abs(heat.pointer-heat.center)<=width/2;if(inside&&!heat.inside&&now-lastCue>420){
    lastCue=now;BrewFinish.confirmStrike(band,heater,0);
   }
   heat.inside=inside;
   heat.progress=Math.max(0,Math.min(need,heat.progress+(inside?1:-.60)*dt));paint();
   say(inside?'温度适宜 · 加热进度增加':'偏离绿色区域 · 加热进度下降');
   if(heat.progress>=need){completeHeat();return}animation=requestAnimationFrame(frame);
  }
  const {inputs,controller}=heat,listener={signal:controller.signal};
  function press(source){
   if(GameClock.paused||StoryPrompt.active||controller.signal.aborted)return;
   inputs.add(source);
   if(held)return;
   DialogueJournal.action('按住加热器升温。');held=true;paint();fire=ClinicAudio.burn();
   if(!heat.started){heat.started=true;heat.last=performance.now();animation=requestAnimationFrame(frame)}
  }
  function lift(source){
   if(inputs.delete(source)&&!inputs.size){release();paint()}
  }
  area.onpointerdown=e=>{if(e.button!==0)return;area.setPointerCapture(e.pointerId);press(e.pointerId)};
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=e=>lift(e.pointerId);
  // Space belongs to the active heating step, including after help returns focus to the question mark.
  window.addEventListener('keydown',e=>{
   if(e.code!=='Space'&&!(e.code==='Enter'&&e.target===control))return;
   if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||document.hidden||
      shelf.hidden||phase!=='heat'||GameClock.paused||StoryPrompt.active||InventoryUI.readerActive||
      document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
   e.preventDefault();
   if(!e.repeat)press(e.code);
  },listener);
  window.addEventListener('keyup',e=>{
   if(inputs.has(e.code)){e.preventDefault();lift(e.code)}
  },listener);
  const cancel=()=>{release();paint()};
  window.addEventListener('blur',cancel,listener);
  window.addEventListener('game:pause',cancel,listener);
  document.addEventListener('visibilitychange',cancel,listener);
 }
 function release(){heat?.inputs.clear();if(held)DialogueJournal.action('松开了加热器。');held=false;if(fire){fire.stop();fire=null}}
 function completeHeat(skipped=false){
  if(phase!=='heat')return;DialogueJournal.action(skipped?'跳过了本轮加热。':'完成了加热。');stopHeat();if(!skipped)HorrorScore.cue('clue');heatResult=skipped?'跳':'完成';say(skipped?'本轮加热已跳过。':'加热完成。');transport(step+1);
 }
 function transport(next){stopStation();phase='transport';help.hidden=true;body.querySelectorAll('button').forEach(b=>b.disabled=true);ClinicAudio.flow();
  timer=GameClock.setTimeout(()=>enterPipeStage(next),550)}
 function packaging(){
  return {round,patient:(caseOverride||cases[round]).name,formula:finalFormula(),scheme:finalDirection(),bottle:compoundBottle()};
 }
 function workstation(kind,saved){
  phase=kind;clearBody({filter:'过滤 · 连续引流',cork:'封装 · 塞瓶塞',labels:'封装 · 贴标签'}[kind]);
  if(kind==='filter'){
   const actions=document.createElement('div');actions.className='process-actions';
   actions.append(button('retry-flow','重试本次'));body.append(actions);
  }
  station=BrewFinish[kind]({body,saved,...packaging(),say,done(){
   if(phase!==kind)return;
   if(kind==='filter'){DialogueJournal.action('完成了连续引流过滤。');transport(step+1)}
   else if(kind==='cork'){DialogueJournal.action('完成了瓶塞封装。');workstation('labels')}
   else{
    DialogueJournal.action('贴上了匹配的药剂标签。');help.hidden=true;
    say('标签已贴好，封装完成。');timer=GameClock.setTimeout(output,420);
   }
  }});
  queueBrewingHelp();
 }
 function compoundBottle(){return caseOverride?.bottle||BrewFinish.compoundBottle(pending?.round||round)}
 function compoundName(){return (pending?.patient||(round%2===0?'Nox':'Vitra'))+' · '+stock[(pending?.medicine==='stabilizer'||(!pending&&tubes[1]))?0:1].name+'复方药剂'}
 function packDose(){
  const dose=pending,bottle=compoundBottle();
  // Save points after collection may have no measuring tubes. Rebuild the same label from the sealed dose.
  const renderIcon=()=>BrewFinish.doseIcon(dose,'',bottle);
  const heading=room.querySelector('strong');
  heading.querySelector('.label-packed')?.remove();heading.prepend(renderIcon());
  GameState.addItem({id:'pending_dose',name:compoundName(),icon:bottle,renderIcon,inspect:()=>SceneTask.show('返回诊疗室确认给药，或重新配药。')});
 }
 function output(){
  const placed=phase==='labels'&&body.querySelector('.label-station:has(.label-packed)');
  phase='output';help.hidden=true;
  if(placed){
   stopStation();shelf.dataset.phase=phase;title('制药完成');window.dispatchEvent(new Event('brew:stage'));
  }else{
   clearBody('制药完成');body.classList.add('process-body');
   const pack=document.createElement('section');pack.className='label-station';pack.append(BrewFinish.packaged(packaging()));body.append(pack);
  }
  back.hidden=true;body.querySelector('.dose-bottle').alt=compoundName();
  const label=document.createElement('p');label.className='compound-label';label.textContent=compoundName();
  const actions=document.createElement('div');actions.className='process-actions';actions.append(button('take','取出药剂','accent'));
  body.append(label,actions);say(round>=7?finalDoseText({round,formula:finalFormula()}):'制药完成！点击取出药剂。');
 }
 function take(){
  if(phase!=='output'||alreadyGiven())return;
  const med=MedicineChoices[tubes[1]?0:1];
  pending={round,patient:round%2===0?'Nox':'Vitra',medicine:med.id,harmony:TreatmentRatings.score(round,med.id),formula:Object.entries(tubes).map(([id,t])=>({id:Number(id),ml:t.ml})),heat:heatResult,sealed:true,filtered:round>=5};
  if(round>=7){pending.scheme=FinalTreatment.classify(round,pending.formula);pending.harmony=FinalTreatment.score(round,pending.scheme);room.querySelector('p').textContent=pending.patient+' · '+finalDoseText(pending)}
  DialogueJournal.action('取出了调配好的成品。');packDose();
  phase='taken';back.hidden=true;body.querySelector('[data-act=take]').disabled=true;close(true);
 }
 function clearDraft(){stopStation();initialDirection=null;activeId=null;tubes={};step=0;cells=[];stageStart=[];heatResult='';pending=null;phase='stock';stopHeat();GameClock.clearTimeout(timer);locked=false}
 room.querySelector('[data-remix]').onclick=()=>{if(GameClock.paused||!pending||alreadyGiven())return;DialogueJournal.action('决定重新配药。');SceneTask.hide();room.hidden=true;GameState.removeItem('pending_dose');clearDraft();if(round>=3)Chapter3.remix();else if(round===2)Chapter2.remix();else GameState.setStage('brew');open()};
 room.querySelector('[data-dose]').onclick=()=>{
  if(GameClock.paused||!pending||alreadyGiven())return;SceneTask.hide();room.hidden=true;
  if(round>=3){const dose=pending;if(!Chapter3.give(dose)){room.hidden=false;SceneTask.show('药剂尚未完成本轮所需工艺，请重新配药。');return;}pending=null;GameState.removeItem('pending_dose');clearDraft();return}
  if(round===2){const dose=pending;pending=null;GameState.removeItem('pending_dose');clearDraft();Chapter2.give(dose);return}
  if(!GameState.recordFirstDose(pending))return;DialogueJournal.action('将调配好的药剂交给了 Vitra。','dose-first');pending=null;
  GameState.flags.reportAvailable=true;GameState.removeItem('pending_dose');GameState.setStage('treatment');
  FollowupChapter.start();
 };
 shelf.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||GameClock.paused)return;
  switch(b.dataset.act){
   case 'start-treatment':{
    const choice=body.querySelector('.treatment-sheet input:checked');
    if(!choice)return;
    initialDirection=choice.value;stockView();break;
   }
   case 'close':close();break;case 'recipe':recipe();break;
   case 'start-work':if(preparing()&&preparationReady())close();break;
   case 'register':{const v=RegisterScene.createReadView();InventoryUI.read('药剂登记表',v.element,{type:'register',cleanup:v.dispose,afterClose:()=>{
    if(preparing()){GameState.flags.registerRead=true;if(!GameState.flags.registerCollected)Chapter1.collectRegister();refreshPreparation()}
   }});v.align();break}
   case 'pick':pick(Number(b.dataset.id));break;case 'empty-tube':measure('empty');break;case 'drop':case 'measure':case 'empty':measure(b.dataset.act);break;case 'mix':mix();break;
   case 'rotate':if(!locked&&phase==='pipe'){const i=Number(b.dataset.cell);cells[i]=board.rotate(cells[i]);DialogueJournal.action('转动第 '+(Math.floor(i/board.size)+1)+' 行第 '+(i%board.size+1)+' 列的管道，端口为 '+cells[i]+'。');ClinicAudio.wheel();pipeView(true)}break;
   case 'reset-board':DialogueJournal.action('重置了本段管道。');resetPipeStage();break;
   case 'retry-flow':station?.retry?.();break;
   case 'take':take();break;
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shelf.hidden&&!InventoryUI.readerActive&&!GameClock.paused)close()});
 function configureRound(number,patient,draft){
  clearDraft();room.hidden=true;shelf.hidden=true;round=number;caseOverride=patient;board=BrewBoards[round];
  room.querySelector('p').textContent=patient.name+' 正等着你的决定。';
  if(draft?.phase==='taken'&&draft.pending&&!alreadyGiven()){pending=TreatmentRatings.restore(draft.pending);if(round>=7)room.querySelector('p').textContent=pending.patient+' · '+finalDoseText(pending);phase='taken';packDose();room.hidden=false;Chapter3.awaitDose()}
 }
 function secondRound(draft){
  clearDraft();caseOverride=null;round=2;board=SecondPipeBoard;room.querySelector('p').textContent='Nox 正等着你的决定。';
  if(draft?.phase==='stock'){open();return}
  if(draft?.phase!=='taken'||!draft.pending)return;
  phase='taken';pending=TreatmentRatings.restore(draft.pending);
  packDose();
  Chapter2.awaitDose();room.hidden=false;
 }
 // Unfinished manufacturing resumes at ingredient selection. A collected dose survives until confirmed.
 function checkpoint(){if(round>=7&&alreadyGiven())return null;if(phase==='taken'&&pending)return {phase,pending};return shelf.hidden?null:{phase:'stock'}}
 window.addEventListener('pagehide',()=>{if(round===2)window.Chapter2?.save()});
 function bookmark(){
  if(browsing)return null;
  if((shelf.hidden&&room.hidden)||(round>=7&&alreadyGiven()))return null;
  const thermal=phase==='heat'&&heat?{pointer:heat.pointer,center:heat.center,progress:heat.progress,time:heat.time}:null;
  // A save during the short affix animation already owns the completed label.
  const savedPhase=phase==='labels'&&body.querySelector('.label-packed')?'output':phase;
  return structuredClone({brewingVersion:2,phase:savedPhase,activeId,tubes,cells,stageStart,step,heatResult,pending,thermal,station:station?.snapshot?.(),initialDirection});
 }
 function revisit(b){
  if(round>=7&&alreadyGiven())return;
  clearDraft();shelf.hidden=true;room.hidden=true;
  ({phase,activeId,tubes,cells,step,heatResult,pending,initialDirection}=structuredClone(b));
  tubes=filledTubes(tubes);
  if(b.brewingVersion!==2){
   if(phase==='choose-base')phase='stock';
   if(phase==='cool'){phase='pipe';step=board.routes.length-1}
   if(phase==='output')phase='cork';
   cells=board.layout.map((v,i)=>board.devices[v]||!cells?.[i]||!/^[NESW]+$/.test(cells[i])?v:cells[i]);
   step=Math.min(step||0,board.routes.length-1);
  }
  stageStart=b.stageStart?.length===board.layout.length?b.stageStart.slice():(step&&cells?.length?cells:board.layout).slice();
  // 旧存档仍保留每根未换型管件的朝向和当前工序。
  for(const layout of [cells,stageStart]){
   if(layout?.length===board.layout.length)board.layout.forEach((piece,i)=>{
    if(board.devices[piece]){layout[i]=piece;return}
    let ports=piece;
    for(let turns=0;turns<4;turns++,ports=board.rotate(ports)){
     if(ports.split('').sort().join('')===String(layout[i]).split('').sort().join('')){layout[i]=ports;return}
    }
    layout[i]=piece;
   });
  }
  if(phase==='taken'&&pending){
   shelf.hidden=true;document.querySelector('main').inert=false;room.hidden=false;
   packDose();
   if(round>=3)Chapter3.awaitDose();else if(round===2)Chapter2.awaitDose();else GameState.setStage('dose');return;
  }
  if(phase==='transport'){step=Math.min(step+1,board.routes.length-1);stageStart=cells.slice();phase='pipe'}
  open(b.thermal,b.station);
 }
 // Use the same versioned bottle URLs in the cabinet, research notes and mail.
 function bottleSource(id){return bottles[id-1]}
 function prepareBottles(...ids){for(const id of ids)PixelArt.prepare(bottleSource(id),'high')}
 return {bottleSource,prepareBottles,bookmark,browse,revisit,secondRound,configureRound,checkpoint,open,recipe,setPatientCase,get phase(){return phase},get firstBrew(){return round===1&&brewing()},get active(){return !shelf.hidden},clearDraft};
})();
