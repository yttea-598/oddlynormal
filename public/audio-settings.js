window.ChapterAudio=(()=>{
 const values={music:1,sfx:1};for(const key of Object.keys(values)){try{const raw=localStorage.getItem('crock.volume.'+key);if(raw!==null&&Number.isFinite(Number(raw)))values[key]=Math.max(0,Math.min(1,Number(raw)))}catch{}}
 function set(key,value){values[key]=value;try{localStorage.setItem('crock.volume.'+key,value)}catch{}window.dispatchEvent(new Event('volume:'+key));if(key==='music'&&window.ChapterMusic)ChapterMusic.setMuted(value===0)}
 return {set,level:key=>values[key]};
})();
