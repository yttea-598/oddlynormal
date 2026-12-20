// One row per spoken line. Restoring on a pharmacist reply must also restore
// the patient's pose, including the moment Nox is on the other side of the wall.
window.PatientReturns=(()=>{
 const vitraArrival=[
   ['Vitra','请问，里面有人吗？','door','knock'],
   ['Vitra','您能先别看我的眼睛吗？','door'],
   ['player','当然。','door'],
 ];
 const vitraThanks=[
   ['Vitra','哎呀！不要乱动！','pointing','snakes'],
   ['Vitra','你们的眼镜很贵的！','pointing'],
   ['Vitra','虽然还是挺麻烦的，不过……','happy'],
   ['Vitra','这样才像我嘛。','happy'],
   ['Vitra','谢谢您，药剂师。','happy'],
 ];
 const noxPrinter=[
   ['Nox','哇！','worried','printer'],
   ['Nox','诶？还在地板上！','happy','lookDown'],
 ];
 const noxThanks=[
   ['Nox','医生，您看！','happy'],
   ['player','Nox？','away','cross'],
   ['Nox','哈哈！这次是我自己决定的！','happy','return'],
   ['Nox','对了，您之前被我发现的那个旧房间，现在应该已经打扫干净了吧？','neutral'],
   ['player','……嗯。已经整理过了。','neutral','pause'],
   ['Nox','那就好！谢谢您！','happy'],
   ['Nox','下次再见啦！','happy'],
 ];
 const scripts={
  V1:[...vitraArrival,
   ['Vitra','您看！她们最近又开始动了。','happy','enter'],
   ['Vitra','虽然有几条还是没有以前那么活泼，我也还不能完全控制石化，但是已经可以继续参加公司的项目了。','neutral'],
   ['Vitra','公司让我先从一些风险比较小的工作开始做。我觉得这样挺好的。','happy'],
   ...vitraThanks],
  V2:[...vitraArrival,
   ['Vitra','上周我又参加了一次产品展示会！','happy','enter'],
   ['Vitra','这次投影灯打开的时候，我的眼睛也没有以前那么难受了。','neutral'],
   ['Vitra','最重要的是，我已经可以在紧张的时候主动控制石化了！','happy'],
   ...vitraThanks],
  V3:[
   ['Vitra','我永久通过了公司的安全评估。','neutral'],
   ['Vitra','这次他们没有要求我额外提交什么证明。','neutral'],
   ['Vitra','我终于可以正常工作了！','happy'],
   ['Vitra','不过，她们最近很少醒过来。','worried'],
   ['Vitra','偶尔还会动一下，可是比以前安静了好多。','sad'],
   ['Vitra','医生，如果我不再继续使用抑制能力的药，她们还会恢复吗？','worried'],
   ['player','我不能保证，但我们还可以观察和尝试其他治疗方法。','worried'],
   ['Vitra','好……那下次再来找您吧。','sad'],
  ],
  V4:[
   ['Vitra','医生，您不用避开我的眼睛了。','bare'],
   ['Vitra','我已经不会石化任何人了。','bare'],
   ['Vitra','公司说，我现在是整个部门最安全的员工。','bare'],
   ['Vitra','我本来还打算月底发工资之后，给她们换几副新的。','holding'],
   ['Vitra','现在看来好像不用了。','holding'],
   ['Vitra','我最近还是会在早上起来的时候，下意识地帮她们找眼镜。','holding'],
   ['Vitra','医生，我真的不能再让她们醒过来了吗？','holding'],
   ['player','……','holding','pause'],
   ['Vitra','没关系。','bare'],
   ['Vitra','至少我明天可以正常上班了。','bare'],
  ],
  N1:[...noxPrinter,
   ['Nox','虽然现在有时候还是穿不过去，但是我已经能感觉到自己的身体什么时候会发生变化了。','neutral'],
   ['Nox','至少不用每次都毫无准备地撞进墙里。','happy'],
   ...noxThanks],
  N2:[...noxPrinter,
   ['Nox','最近办公室的机器再怎么响，我都不会突然穿到隔壁去了！','happy'],
   ['Nox','昨天我还特意站在墙边练习了好久。','happy'],
   ...noxThanks],
  N3:[
   ['Nox','我最近总是忘记带钥匙。','neutral','knockIn'],
   ['Nox','以前回家的时候，只要直接穿过去就可以了。','neutral'],
   ['Nox','现在必须要走正门了。','worried'],
   ['Nox','昨天我又试了一次，还是穿不过去。','sad'],
   ['player','之后还有可能通过调整治疗方案改善，但目前不能确定恢复程度。','worried'],
   ['Nox','那我还会来复诊的。','neutral'],
   ['Nox','在那之前，看来只能先养成带钥匙的习惯了。','neutral'],
  ],
  N4:[
   ['player','请进。','door','knock'],
   ['Nox','医生，我昨天回家之后，又试了一次穿墙。','neutral','enter'],
   ['Nox','我还是没有穿过去。','worried'],
   ['Nox','一开始我还以为是药效还没过。','neutral'],
   ['Nox','但现在看好像不是这样。','worried'],
   ['Nox','我小时候第一次学会穿墙的时候，妈妈可高兴了，给我买了爱吃的乐之郎果冻！','neutral','wall'],
   ['Nox','她还说，每只幽灵都应该学会怎么在墙里面找到方向。','neutral'],
   ['Nox','我以前一直觉得，这种事情和漂浮一样简单。','worried'],
   ['Nox','医生，我以后算是一只幽灵吗？','sad','pause'],
   ['player','Nox……','sad'],
   ['Nox','没关系啦。','neutral'],
   ['Nox','我现在也不会突然掉进地板了。','neutral'],
   ['Nox','啊，忘记了。','worried','stop'],
  ]
 };
 // Keep the treatment rules shared with saved endings and replays.
 function route(who,end,records){
  const outcome=end[who],vitra=who==='vitra';
  const n=outcome==='permanent'?4:outcome!=='recovered'?3:
   FinalTreatment.stableCount(records,vitra?7:8)>=3?2:1;
  return (vitra?'V':'N')+n;
 }
 const door='assets/scene345/door-closed.png';
 const right='seaside/nox-right.png',left='seaside/nox-left.png';
 const back='seaside/nox-back.png',side='seaside/nox-side.png';
 async function move(el,frames,duration,easing='ease-in-out'){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const motion=GameClock.animate(el,frames,{duration,easing});
  try{await motion.finished}catch{}finally{motion.cancel()}
 }
 // Recede through the lower pane, then descend out of sight behind its sill.
 async function leaveThroughWindow(ghost){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  await Promise.all([PixelArt.prepare(back),PixelArt.prepare(side)]);
  if(!reduced){
   ghost.src=side;
   await GameClock.wait(160);
  }
  ghost.src=back;ghost.alt='Nox 背对着你穿过窗户，向楼下飘去';
  const opening=document.createElement('div');
  opening.className='nox-window-rail';
  ghost.before(opening);
  opening.append(ghost);
  try{
   await GameClock.wait(reduced?650:400);
   if(reduced)return;
   // Keep his head near the horizon as the distance increases. With a
   // 28%-tall sprite this puts the tail just above the sill at 40.8%.
   const at=(offset,x,y,size)=>({offset,transform:'translate('+x+'%,'+y+'%) scale('+size+')'});
   const pane=at(1,6,-50,.25);
   await move(ghost,[
    at(0,0,0,1),at(.18,1,-8,.88),at(.42,3,-26,.61),
    at(.68,5,-42,.37),at(.88,5.9,-49,.27),pane
   ],1650,'linear');
   opening.classList.add('outside');
   await move(ghost,[
    {...pane,offset:0},at(.28,6,-47,.23),at(.63,6,-37,.20),at(1,6,-24,.17)
   ],920,'linear');
  }finally{opening.remove()}
  await GameClock.wait(330);
 }
 function play(who,end,{root,lines,bg}){
  const id=route(who,end,Chapter3.allSamples()),vitra=who==='vitra';
  const ghost=vitra?null:new Image();
  if(ghost){
   ghost.className='ch3-nox';ghost.alt='Nox';ghost.hidden=true;root.append(ghost);
   PixelArt.warm(right,left);
   if(end.nox==='recovered')PixelArt.warm(side,back);
  }else if(id==='V4')Encounter.warmPose('holding');
  const wall=()=>Math.round(root.clientWidth*.265);
  const place=(x,opacity=1)=>({transform:'translateX('+x+'px)',opacity});
  async function glide(src,start,finish,ms){
   await PixelArt.prepare(src);
   ghost.src=src;ghost.hidden=false;
   await move(ghost,[start,finish],ms);
   ghost.hidden=finish.opacity===0;
   ghost.style.transform=finish.transform;
  }
  async function before([speaker,text,face,action]){
   if(face==='door'||action==='knockIn'){
    bg(door);
    if(action){
     await SceneCurtain.whenVisible();
     ClinicAudio.knock();
     await GameClock.wait(1040);
    }
    if(face==='door')return;
   }
   if(action==='pause')await GameClock.wait(560);
   if(vitra){
    if(action==='enter'){
     await NarrativeDialogue.hide();
     await SceneCurtain.transition(()=>{bg(null);return Encounter.pose(face)});
    }else await Encounter.pose(face);
    if(action==='snakes')await move(document.querySelector('#vitra-seated'),
     [{rotate:'0deg'},{rotate:'-1.5deg'},{rotate:'1deg'},{rotate:'0deg'}],460);
    return;
   }
   if(action==='enter'||action==='knockIn'){
    await NarrativeDialogue.hide();
    await SceneCurtain.transition(()=>bg(null));
   }
   const x=wall();
   if(action==='cross'||action==='return'){
    await NarrativeDialogue.hide();
    if(action==='cross'){
     await glide(right,place(0),place(x,0),820);
     return;
    }
    await glide(right,place(-x,0),place(0),770);
   }
   if(action==='enter'||action==='knockIn'){
    await glide(right,place(-x,0),place(0),1050);
   }
   if(action==='wall'||action==='stop'){
    await NarrativeDialogue.hide();
    await glide(right,place(0),place(x),820);
    if(action==='stop'){await GameClock.wait(400);return}
    await GameClock.wait(320);
    await glide(left,place(x),place(0),700);
   }
   await PatientEmotion.nox(ghost,text,face);ghost.hidden=false;
   if(action==='printer'){await SceneCurtain.whenVisible();MachineActivity.react(ghost,'printer')}
   if(action==='lookDown')await move(ghost,[{rotate:'0deg'},{rotate:'8deg'},{rotate:'0deg'}],420);
  }
  async function finish(){
   if(vitra){
    if(end.vitra==='recovered')await GameClock.wait(520);
    else await Encounter.leave();
   }else if(end.nox==='recovered'){
    await leaveThroughWindow(ghost);
   }else if(id==='N4'){
    // He stops at the wall and crosses the room to the door. Leave the latch audible.
    await glide(left,place(wall()),place(-wall(),0),1480);
    await SceneCurtain.transition(()=>bg(door));ClinicAudio.door(true);await GameClock.wait(980);
    ClinicAudio.door(false);await GameClock.wait(710);
   }else await SceneMotion.exit(ghost,()=>ghost.remove());
  }
  return lines(scripts[id],'c4-'+who+'Card',{before,finish});
 }
 return {play,route,farewellLine:scripts.N2.length-1};
})();
