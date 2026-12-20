// 短音效按 50ms 内的有效响度统一校准，避免只比较整段含静音的平均值。
window.ClinicSoundDesign=(()=>{
 const durations={drop:.18,mail:.36,knock:.24,doorOpen:.78,doorClose:.52,wheel:.19,printer:1.45,analyzer:1.22,unlock:.31};
 function create(context,kind){
  const rate=context.sampleRate,duration=durations[kind],buffer=context.createBuffer(1,Math.ceil(rate*duration),rate),out=buffer.getChannelData(0);
  let seed=419,noise=0,x1=0,x2=0,y1=0,y2=0;
  const w=2*Math.PI*700/rate,alpha=Math.sin(w)/(2*.7),a0=1+alpha,b0=alpha/a0,b2=-alpha/a0,a1=-2*Math.cos(w)/a0,a2=(1-alpha)/a0;
  for(let i=0;i<out.length;i++){
   const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const random=seed/4294967296*2-1;
   if(kind==='drop'){
    const phase=2*Math.PI*(390*t+4400*t*t);
    out[i]=Math.min(1,t/.005)*Math.exp(-t*32)*(Math.sin(phase)+.16*Math.sin(phase*2.03)+.12*random*Math.exp(-t*130));
   }else if(kind==='mail'){
    for(const [start,hz] of [[0,660],[.12,880]]){const d=t-start;if(d>=0&&d<.2){const envelope=d<.012?d/.012:Math.exp(-Math.log(55)*(d-.012)/.178)*Math.min(1,(.2-d)/.01);out[i]+=Math.sin(2*Math.PI*hz*d)*envelope}}
   }else if(kind==='knock'){
    noise=noise*.32+random*.68;
    const body=.56*Math.sin(2*Math.PI*174*t)*Math.exp(-t*32)+.24*Math.sin(2*Math.PI*391*t)*Math.exp(-t*48)+.1*Math.sin(2*Math.PI*687*t)*Math.exp(-t*65);
    out[i]=(body+noise*.65*Math.exp(-t*170))*Math.min(1,t/.0025);
   }else if(kind==='doorOpen'){
    // Latch, then the quiet upward pitch of a wooden hinge.
    noise=noise*.78+random*.22;
    const swing=Math.max(0,(t-.1)/.68),phase=2*Math.PI*(227*t+47*t*t)+.65*Math.sin(t*38);
    out[i]=(.7*random+.4*Math.sin(t*3870))*Math.exp(-80*Math.abs(t-.048))
     +Math.sin(Math.PI*swing)**2*(.15*Math.sin(phase)+.06*Math.sin(phase*2)+.28*noise);
   }else if(kind==='doorClose'){
    noise=noise*.81+random*.19;
    const d=t-.115,latch=t-.174;
    if(d>=0)out[i]=(.55*Math.sin(2*Math.PI*116*d)+.2*Math.sin(2*Math.PI*204*d)+noise)*Math.exp(-d*19);
    if(latch>=0)out[i]+=(.46*random+.26*Math.sin(4850*latch))*Math.exp(-latch*88);
   }else if(kind==='wheel'){
    noise=noise*.2+random*.8;const d=t-.105;
    const slide=noise*.1*Math.sin(Math.PI*Math.min(1,t/.13))**2;
    const click=d<0?0:(.5*Math.sin(2*Math.PI*1370*d)+.22*Math.sin(2*Math.PI*2793*d)+noise*.75)*Math.exp(-d*125);
    out[i]=(slide+click)*.5;
   }else if(kind==='analyzer'){
    // A rotor accelerating under a short, higher scan tone.
    const phase=2*Math.PI*(92*t+55*t*t),spin=Math.max(0,Math.min(1,t/.12,(1.1-t)/.28));
    noise=noise*.86+random*.14;
    out[i]=spin*(.38*Math.sin(phase)+.18*Math.sin(2*phase)+.14*noise)*(.8+.2*Math.sin(42*t));
    const d=t-.89;
    if(d>0)out[i]+=.36*Math.sin(2*Math.PI*928*d)*Math.min(1,d/.01)*Math.exp(-14*d);
   }else if(kind==='printer'){
    const input=random*(.35+.65*Math.sin(t*18)**2),filtered=b0*input+b2*x2-a1*y1-a2*y2;
    x2=x1;x1=input;y2=y1;y1=filtered;
    const motor=.28*Math.sin(2*Math.PI*115*t)+.16*Math.sin(2*Math.PI*230*t)+.07*Math.sin(2*Math.PI*460*t);
    const feed=.6+.4*Math.sin(t*15)**2;
    out[i]=(motor*feed+filtered*.4)*Math.max(0,Math.min(1,t/.06,(duration-t)/.18));
   }else if(kind==='unlock'){
    noise=noise*.18+random*.82;
    for(const hit of [{at:0,amp:.48},{at:.052,amp:1}]){const d=t-hit.at;if(d>=0)out[i]+=hit.amp*(noise*.6*Math.exp(-d*125)+.28*Math.sin(2*Math.PI*960*d)*Math.exp(-d*48)+.16*Math.sin(2*Math.PI*2377*d)*Math.exp(-d*65)+.2*Math.sin(2*Math.PI*185*d)*Math.exp(-d*70))}
   }
  }
  function measure(){const span=Math.ceil(rate*.05);let energy=0,max=0,peak=0;for(let i=0;i<out.length;i++){energy+=out[i]**2;if(i>=span)energy-=out[i-span]**2;max=Math.max(max,energy/span);peak=Math.max(peak,Math.abs(out[i]))}return {peak,rms50:Math.sqrt(max)}}
  const before=measure(),gain=.055/Math.max(.0001,before.rms50);
  for(let i=0;i<out.length;i++){
   let sample=out[i]*gain;
   // 只柔化最尖锐的撞击瞬态，保留木门、棘爪和金属锁舌的材质。
   if(Math.abs(sample)>.13)sample=Math.sign(sample)*(.13+.05*Math.tanh((Math.abs(sample)-.13)/.05));
   out[i]=sample*Math.min(1,i/(rate*.001),(out.length-1-i)/(rate*.004));
  }
  return {buffer,kind,duration,...measure()};
 }
 return {create,kinds:Object.keys(durations)};
})();
