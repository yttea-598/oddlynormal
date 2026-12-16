// 本地美术快速试玩。未指定 demo 时保留完整游戏流程。
(() => {
 const demo = new URLSearchParams(location.search).get('demo');
 if (!demo || window.self !== window.top || GameState.mode !== 'explore') return;
 const showDemo=async()=>{
  const visit=(step,round=3)=>Chapter3.start({checkpoint:{step,round,chapter4:step.startsWith('c4-'),dialogueMoved:step.startsWith('c4-')}});
  if(demo==='vitra') return visit('arrival');
  if(demo==='profile'){await Chapter2.start({checkpoint:{step:'arrival',line:0}});document.querySelector('#chapter-two .ch2-ghost').src='seaside/nox-side.png';return;}
  if(demo==='wound') return visit('arrival',4);
  if(demo==='nox') return Chapter2.start({checkpoint:{step:'arrival',line:1}});
  if(demo==='side') return Chapter2.start({checkpoint:{step:'arrival',line:0}});
  if(demo==='cross') return Chapter2.start({checkpoint:{step:'crossing',line:0}});
  if(['frames','entrance','lamp','papers'].includes(demo)) return Chapter2.start({checkpoint:{step:demo,lit:demo==='papers',solved:demo==='entrance'}});
  if(demo==='floor') return Chapter3.start({checkpoint:{step:'floor',round:6,clutterVersion:6,floorIntroduced:true}});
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
   await visit('brew',6);
   if(demo==='brew')return Dispensary.open();
   const board=BrewBoards[6],step=({filter:1,heat:2,cork:3,labels:3})[demo]||0;
   Dispensary.revisit({brewingVersion:2,phase:demo==='measure'?'stock':demo,activeId:demo==='measure'?1:null,tubes:demo==='measure'?{}:{1:{ml:3,ok:true},4:{ml:1,ok:true},5:{ml:3,ok:true},8:{ml:2,ok:true}},cells:board.layout.slice(),step:Math.min(step,board.routes.length-1),heatResult:['cork','labels'].includes(demo)?'完成':'',pending:null});
   return;
  }
  if(demo==='intro'){const film=ClinicHistory.create(()=>location.href='index.html',{replay:true,log:false});const screen=document.getElementById('title-screen');screen.className='film-screen';screen.hidden=false;screen.replaceChildren(film.element);return}
  if(demo==='woundview')return WoundView.open(()=>{});
  if(demo==='entry'){
   await NameEntry.open();return Chapter1.badge(()=>{});
  }
  if(demo==='badge')return Chapter1.badge(()=>{});
  if(demo==='home')return ComputerScene.open('home');
  if(demo==='story')return Chapter1.newGame('arrival');
  if(demo==='appointment')return visit('appointment',6);
  if(demo==='report'){await visit('medical',4);return ComputerScene.open('report')}
  if(demo==='manual')return RegisterScene.open();
  if(['labnote','ink-off','formula'].includes(demo)){
   const recipe=demo==='formula',lit=demo!=='ink-off';
   return Chapter2.start({checkpoint:{step:recipe?'formula':'record',lit,seenIntro:true,seenLit:true,seenDark:!lit||recipe,recordDone:recipe}});
  }
  if(demo==='task')return SceneTask.show('点击桌上的纸张，看看上面写了什么。',['纸张']);
  if(demo==='prompt')return StoryPrompt.show(['点击桌上的纸张，看看上面写了什么。']);
  if(demo==='notice') {GameState.setStage('email');ItemNotice.show('收到一封新邮件。')}
 };
 if(document.readyState==='complete')setTimeout(showDemo,0);else window.addEventListener('load',showDemo,{once:true});
})();
