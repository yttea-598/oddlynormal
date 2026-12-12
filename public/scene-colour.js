// Colour correction is restricted to excessively red/orange pixels. Neutral
// paper, the violet lenses and ordinary skin tones stay outside this mask.
// The original bitmap, pixel grid and luminance are retained. No global tint.
(()=>{
 const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
 defs.setAttribute('aria-hidden','true');defs.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
 defs.innerHTML=`<defs><filter id="restrained-warm-colours" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feColorMatrix in="SourceGraphic" type="saturate" values="0.82" result="balanced"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 -6.8 0 0 -0.15" result="excessWarmth"/>
  <feComposite in="balanced" in2="excessWarmth" operator="in" result="correction"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="correction"/></feMerge>
 </filter></defs>`;
 document.body.append(defs);
})();
