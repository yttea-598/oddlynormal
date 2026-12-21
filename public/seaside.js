// 本地美术快速试玩。未指定 demo 时保留完整游戏流程。
(() => {
 const demo = new URLSearchParams(location.search).get('demo');
 if (!demo || window.self !== window.top || GameState.mode !== 'explore') return;
 const showDemo=async()=>{
  PixelArt.holdEntry();
  const visit=(step,round=3)=>Chapter3.start({checkpoint:{step,round,chapter4:step.startsWith('c4-'),dialogueMoved:step.startsWith('c4-')}});
  if(demo==='experimentFile'||demo==='staffPuzzle'){
   GameState.addItem({id:'badge',name:'工作证',icon:'art-revision/staff-credential.png',inspect:Chapter1.badge});
   if(demo==='staffPuzzle')return visit('c4-badge',6);
  }
  if(demo==='personnel')return Chapter4Endings.preview();
  if(['memory','evidenceFlash','recognition','tests','returnAppointment','earlyPage','experimentFile','testOld'].includes(demo))return visit('c4-'+demo,6);
  if(demo==='old-guide'){await visit('medical',4);return OldGuide.open(false)}
  if(['galleryArrival','ink','secret'].includes(demo))return Chapter2.start({checkpoint:{step:demo,lit:demo==='ink',seenLit:demo==='ink',line:0}});
  if(demo==='answers')return Chapter2.start({checkpoint:{step:'answers',lit:false,seenLit:true,seenDark:true}});
  if(demo==='vitra') return visit('arrival');
  if(demo==='profile'){await Chapter2.start({checkpoint:{step:'arrival',line:0}});document.querySelector('#chapter-two .ch2-ghost').src='seaside/nox-side.png';return;}
  if(demo==='wound') return visit('arrival',4);
  if(demo==='nox') return Chapter2.start({checkpoint:{step:'arrival',line:1}});
  if(demo==='side') return Chapter2.start({checkpoint:{step:'arrival',line:0}});
  if(demo==='cross') return Chapter2.start({checkpoint:{step:'crossing',line:0}});
  if(['frames','entrance','lamp','papers'].includes(demo)) return Chapter2.start({checkpoint:{step:demo,lit:demo==='papers',solved:demo==='entrance'}});
  if(demo==='floor') return Chapter3.start({checkpoint:{step:'floor',round:6,permission:true,extended:true}});
  if(demo==='endings')return Chapter4Endings.preview();
  if(demo==='trial')return Chapter3.start({checkpoint:{step:'c4-newClinic',round:8,chapter4:true,dialogueMoved:true,extended:true,endings:{career:'new',vitra:'suppressed',nox:'suppressed',permanentRounds:[]}}});
  if(demo==='identity')return visit('c4-permission',6);
  if(demo==='archive') return visit('c4-case',6);
  if(demo==='mail') return ComputerScene.open('mail');
  if(demo==='guide') return ComputerScene.open('guide');
  if(demo==='cabinet'||demo==='lock'||demo==='open'){
   await Chapter1.restore({name:'药剂师',stage:'archive',flags:{reportCollected:true,basicRead:true,registerCollected:true,guideCollected:true,lockThought:true,cabinetSeen:true,cabinetUnlocked:demo==='open'},journal:[],historyVersion:2});
   CabinetScene.open();
   if(demo==='lock') CabinetScene.near();
   if(demo==='open'){SceneTask.hide();await PixelArt.prepare('seaside/cabinet-open.png')}
   return;
  }
  if(demo==='prepare'){GameState.setStage('prepare');return Dispensary.open()}
  if(['brew','measure','pipe','filter','heat','cork','labels'].includes(demo)){
   const requested=Number(new URLSearchParams(location.search).get('round'));
   const round=Number.isInteger(requested)&&BrewBoards[requested]?requested:6;
   if(round===1)GameState.setStage('brew');
   else if(round===2)await Chapter2.start({checkpoint:{step:'brew',name:'药剂师'}});
   else await Chapter3.start({checkpoint:{step:'brew',round,chapter4:round>=7,extended:round>=4,dialogueMoved:round>=7}});
   if(demo==='brew')return Dispensary.open();
   const board=BrewBoards[round],step=({filter:1,heat:2,cork:3,labels:3})[demo]||0;
   const ml=MedicineRegisterData.doses;
   const aux=round>=3?ThirdChapterConfig[round].aux:[round===2?8:3];
   const tubes=Object.fromEntries([1,...aux].map(id=>[id,{ml:ml[id],ok:true}]));
   Dispensary.revisit({brewingVersion:2,initialDirection:round>=7?'stabilizer':null,phase:demo==='measure'?'stock':demo,activeId:demo==='measure'?1:null,tubes:demo==='measure'?{}:tubes,cells:board.layout.slice(),step:Math.min(step,board.routes.length-1),heatResult:['cork','labels'].includes(demo)?'完成':'',pending:null});
   return;
  }
  if(demo==='intro'){const film=ClinicHistory.create(()=>location.href='index.html',{replay:true,log:false});const screen=document.getElementById('title-screen');screen.className='film-screen';screen.hidden=false;screen.replaceChildren(film.element);return}
  if(demo==='woundview')return WoundView.open(()=>{});
  if(demo==='knock'){
   await StoryPrompt.show(['美杜莎初诊 · 敲门']);
   return Encounter.start();
  }
  if(demo==='doorstep')return Encounter.start('surprise');
  if(demo==='entry'){
   await NameEntry.open();return Chapter1.badge(()=>{});
  }
  if(demo==='badge')return Chapter1.badge(()=>{});
  if(demo==='home')return ComputerScene.open('home');
  if(demo==='story')return Chapter1.newGame('arrival');
  if(demo==='appointment'||demo==='inbox'){
   const n=Number(new URLSearchParams(location.search).get('round'))||(demo==='inbox'?8:6);
   const [step,round]=({4:['returnClinic',3],5:['vitraAppointment',4],7:['c4-returnAppointment',6],8:['c4-lastAppointment',7]})[n]||['appointment',5];
   if(n===3)await Chapter2.start({checkpoint:{step:'appointment'}});
   else await Chapter3.start({checkpoint:{step,round,extended:true,chapter4:n>=7,dialogueMoved:n>=7,arrivalThoughtSeen:true}});
   if(demo==='inbox'){
    ItemNotice.dismissMail();
    ComputerScene.open('inbox');
   }
   return;
  }
  if(demo==='vitraReport'){GameState.flags.vitraInterviewComplete=true;return ComputerScene.open('report')}
  if(demo==='report'){await visit('medical',4);return ComputerScene.open('report')}
  if(demo==='manual')return RegisterScene.open();
  if(['labnote','ink-off','formula'].includes(demo)){
   const recipe=demo==='formula',lit=demo!=='ink-off';
   return Chapter2.start({checkpoint:{step:recipe?'formula':'record',lit,seenIntro:true,seenLit:true,seenDark:!lit||recipe,recordDone:recipe}});
  }
  if(demo==='task')return SceneTask.show('点击桌上的纸张，看看上面写了什么。',['纸张']);
  if(demo==='prompt')return StoryPrompt.show(['点击桌上的纸张，看看上面写了什么。']);
  if(demo==='notice') {GameState.setStage('email');ItemNotice.showMail('收到一封新邮件。')}
 };
 // Run after Chapter1.start in the same bundle, before the clinic can paint on its own.
 queueMicrotask(showDemo);
})();
