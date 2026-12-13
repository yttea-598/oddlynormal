// Optical projector and key Foley share the effects bus, independent of the score.
window.ClinicFoley=(()=>{
 const buffers=new Map();
 function samples(ctx,kind){
  if(buffers.has(kind))return buffers.get(kind);
  const seconds={hiss:.8,key:.039,returnKey:.045,reel:1,splice:.23,sneeze:.55,switch:.08,'wood-door':2.75,'ink-static':.24},n=ctx.sampleRate;
  const buf=ctx.createBuffer(1,Math.round(seconds[kind]*n),n),data=buf.getChannelData(0);
  let seed=113,air=0,prev=0;
  for(let i=0;i<data.length;i++){
   const t=i/n;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;air+=.12*(noise-air);
   const jet=noise-prev;prev=noise;
   if(kind==='reel'){
    const phase=t*18%1;
    data[i]=.029*Math.sin(2*Math.PI*54*t)+.12*Math.exp(-phase*16)*Math.sin(phase*18)+.07*air;
   }else if(kind==='splice'){
    data[i]=(.30*air+.16*Math.sin(2*Math.PI*(100-150*t)*t))*Math.exp(-t*14)+.15*jet*Math.exp(-Math.abs(t-.11)*95);
   }else if(kind==='wood-door'){
    const travel=Math.sin(Math.PI*t/2.75)**1.45;
    const grain=Math.max(0,Math.sin(t*24+1.7*Math.sin(t*4)))**3;
    const scrape=.23*air+.13*Math.sin(t*455+19*Math.sin(t*9))*(.3+grain);
    const click=.33*air*Math.exp(-Math.abs(t-.18)*26);
    const settle=(.45*air+.15*Math.sin(330*t))*Math.exp(-Math.abs(t-2.59)*19);
    data[i]=travel*scrape+click+settle;
   }else if(kind==='ink-static'){
    const spark=Math.exp(-Math.abs(t-.045)*61)+.45*Math.exp(-Math.abs(t-.117)*95);
    data[i]=(.20*jet+.14*Math.sin(t*3100))*spark;
   }else if(kind==='hiss'){
    data[i]=jet*.16*(Math.exp(-((t-.2)**2)/.012)+.7*Math.exp(-((t-.57)**2)/.01));
   }else if(kind==='sneeze'){
    data[i]=(.72*air+.09*jet)*Math.exp(-((t-.27)**2)/.014)+.1*air*Math.exp(-((t-.07)**2)/.001);
   }else{
    const hz=kind==='returnKey'?570:kind==='switch'?250:820;
    data[i]=(.35*jet+.33*Math.sin(2*Math.PI*hz*t))*Math.exp(-t*170)+.16*air*Math.exp(-Math.abs(t-.017)*210);
   }
  }
  buffers.set(kind,buf);return buf;
 }
 function play(kind,level=1,repeat=false){
  if(window.Chapter3?.inFourthChapter&&kind!=='key')return;
  ClinicAudio.start();const ctx=ClinicAudio.context;if(!ctx)return;
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=samples(ctx,kind);source.loop=repeat;source.connect(gain);gain.connect(ctx.destination);
  function volume(){gain.gain.value=level*ChapterAudio.level('sfx')}
  volume();window.addEventListener('volume:sfx',volume);
  source.onended=()=>{window.removeEventListener('volume:sfx',volume);source.disconnect();gain.disconnect()};
  source.start();return ()=>source.stop();
 }
 return {play};
})();
