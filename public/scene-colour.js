// The clinic's original warm-colour mask remains separate from the four
// chapters' shared rendering pass. ?art=original bypasses only the latter.
(()=>{
 const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
 defs.setAttribute('aria-hidden','true');defs.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
 defs.innerHTML=`<defs><filter id="restrained-warm-colours" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feColorMatrix in="SourceGraphic" type="saturate" values="0.82" result="balanced"/>
  <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4 -6.8 0 0 -0.15" result="excessWarmth"/>
  <feComposite in="balanced" in2="excessWarmth" operator="in" result="correction"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="correction"/></feMerge>
 </filter></defs>`;
 // Work in the displayed pixel grid. A zero-sum four-neighbour correction
 // reinforces existing outlines without resizing artwork or moving its anchors.
 // A partial snap rather than hard posterisation keeps small changes in faces
 // and lettering. Apply the same curve to luminance only, never to RGB ramps.
 const contour=.12, levels=36, snap=.68;
 const side=-contour/4;
 const curve=Array.from({length:256},(_,i)=>{
  const y=i/255;
  return (y+snap*(Math.round(y*levels)/levels-y)).toFixed(5);
 }).join(' ');
 const luma='.30 .59 .11 0 0';
 const ramp=['R','G','B'].map(c=>`<feFunc${c} type="table" tableValues="${curve}"/>`).join('');
 // Keep the source alpha exactly once, including translucent cutout edges.
 defs.querySelector('defs').insertAdjacentHTML('beforeend',`
  <filter id="pixel-finish" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
   <feComponentTransfer in="SourceGraphic" result="paint">
    <feFuncA type="linear" slope="0" intercept="1"/>
   </feComponentTransfer>
   <feColorMatrix in="paint" type="matrix" values="${luma} ${luma} ${luma} 0 0 0 0 1"/>
   <feConvolveMatrix order="3" edgeMode="duplicate" divisor="1" preserveAlpha="true"
    kernelMatrix="0 ${side} 0  ${side} ${1+contour} ${side}  0 ${side} 0"/>
   <feComponentTransfer result="tones">${ramp}</feComponentTransfer>
   <feBlend mode="luminosity" in="tones" in2="paint"/>
   <feComposite in2="SourceGraphic" operator="in"/>
  </filter>`);
 document.body.append(defs);
 if(new URLSearchParams(location.search).get('art')!=='original'){
  document.documentElement.dataset.art='pixel';
 }
})();
