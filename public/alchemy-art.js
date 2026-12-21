// The glass and its ferrules keep a circular cross-section on any rectangular workbench.
// Extra tube length is clipped by the cell. Align each fitting to the edge it joins.
window.AlchemyArt=(()=>{
 const vectors={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
 const align={N:'xMidYMin',E:'xMaxYMid',S:'xMidYMax',W:'xMinYMid'};
 function pipe(ports,fluid){
  const point=(port,r)=>vectors[port].map(v=>32+r*v).join(' ');
  const [a,b]=ports,elbow=ports.length===2&&vectors[a][0]!==-vectors[b][0];
  const path=elbow?'M'+point(a,220)+'L'+point(a,17)+'Q32 32 '+point(b,17)+'L'+point(b,220)
    :[...ports].map(dir=>'M32 32L'+point(dir,220)).join('');
  const tube=(n,c)=>'<path d="'+path+'" stroke="'+c+'" stroke-width="'+n+'"/>';
  const glass=tube(22,'#533528')+tube(20,'#cd9862')+tube(16,'#edd0a8')+tube(13,'#785341')+tube(10,fluid);
  // 裁掉未接管的边，避免缩放或旋转后滤镜在格子边缘留下细线。
  const trim=[...'NESW'].map(p=>ports.includes(p)?'0':'15%').join(' ');
  const fittings=[...ports].map(p=>'<svg viewBox="0 0 64 64" preserveAspectRatio="'+align[p]+' meet">'+
    '<g transform="rotate('+'NESW'.indexOf(p)*90+' 32 32)">'+
    '<path fill="#613d2d" d="M19 6Q18 2 22 2H42Q46 2 45 6L44 10H20Z"/>'+
    '<rect x="19.5" y="2.6" width="25" height="5.6" rx="1.8" fill="#c38d5a"/>'+
    '<path d="M22 4H41" stroke="#eac490" stroke-width="1.5"/>'+
    '<path d="M27 2H37V10H27Z" fill="'+fluid+'"/></g></svg>').join('');
  return '<svg class="pipe-art" style="clip-path:inset('+trim+')" fill="none" aria-hidden="true" overflow="hidden"><svg viewBox="0 0 64 64">'+glass+'</svg>'+fittings+'</svg>'
 }
 const devices={M:'seaside/oat-pipe-mixer.svg',F:'seaside/oat-filter.svg',H:'seaside/oat-heater.svg',C:'seaside/device-cool.png',P:'seaside/compound.png'};
 function device(kind){return '<img src="'+devices[kind]+'" alt="">'}
 return {pipe,device}
})();
