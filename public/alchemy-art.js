// Integer-grid sprites share the clinic's brass, plum and cream palette.
window.AlchemyArt=(()=>{
 const svg=(body,box='0 0 64 64',cls='')=>`<svg class="${cls}" viewBox="${box}" aria-hidden="true" shape-rendering="crispEdges">${body}</svg>`;
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
 const symbols={
  square:'M22 22H42V42H22Z M27 27V37H37V27Z',
  moon:'M37 17H26V21H21V26H18V38H22V43H28V46H39V42H30V38H26V26H30V21H37Z',
  circle:'M27 19H37V22H42V27H45V37H42V42H37V45H27V42H22V37H19V27H22V22H27Z M28 25H25V28H24V36H27V39H36V37H39V28H36V25Z',
  sun:'M29 14H35V21H29Z M29 43H35V50H29Z M14 29H21V35H14Z M43 29H50V35H43Z M19 19H24V24H19Z M40 19H45V24H40Z M19 40H24V45H19Z M40 40H45V45H40Z M27 24H37V27H40V37H37V40H27V37H24V27H27Z'
 };
 function reagent(icon,color){return svg(path('M20 8H44V15H41V21H45V25H49V51H45V56H19V51H15V25H19V21H23V15H20Z','#261d31')+rect(23,9,18,7,'#aa704b')+rect(25,10,13,3,'#f0c584')+path('M24 18H40V24H44V29H46V49H42V52H22V49H18V29H21V24H24Z','#79647d')+path('M21 28H43V48H40V50H24V48H21Z',color)+rect(23,20,3,8,'#f8dfbc')+rect(20,29,3,13,'#f8dfbc')+rect(40,32,3,12,'#fff1d0')+path(symbols[icon]||symbols.square,'#302439'))}
 function pipe(ports,fluid){
  const ends={N:'32 0',E:'64 32',S:'32 64',W:'0 32'};
  const d=[...ports].map(p=>'M32 32L'+ends[p]).join(' ');
  let art='';
  for(const [w,c] of [[24,'#231b2c'],[20,'#8a5145'],[16,'#c28a5b'],[10,'#f0ca8c'],[6,fluid||'#756077']])art+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter"/>`;
  for(const p of ports){const vertical=p==='N'||p==='S',a=p==='N'?3:p==='S'?55:22,b=p==='W'?3:p==='E'?55:22;art+=vertical?rect(20,a,24,6,'#6a4545')+rect(22,a,20,2,'#e6b779'):rect(b,20,6,24,'#6a4545')+rect(b,22,2,20,'#e6b779')}
  return svg(art,'0 0 64 64','pipe-art');
 }
 function device(kind){
  if(['M','H','C'].includes(kind))return '<img src="assets/ui-refinement/device-'+({M:'mix',H:'heat',C:'cool'}[kind])+'.png" alt="">';
  if(kind==='P')return reagent('square','#f0b66c');
  if(kind==='C')return svg(path('M29 7H35V25L47 13L51 17L39 29H57V35H39L51 47L47 51L35 39V57H29V39L17 51L13 47L25 35H7V29H25L13 17L17 13L29 25Z','#9cdde2')+path('M26 25H38V39H26Z','#e6f6df')+rect(29,29,6,6,'#638dbd'));
  if(kind==='F')return svg(path('M10 15H54V23L37 40V53H27V40L10 23Z','#f0c58c')+path('M16 21H48L34 35V47H30V35Z','#8d729f'));
  return svg(path('M16 8H25V14H22V22H27V28H37V22H42V14H39V8H48V14H46V25L41 31V46H37V53H27V46H23V31L18 25V14H16Z','#2b2235')+path('M18 10H23V14H20V23L25 29H39L44 23V14H41V10H46V14H45V24L40 30V45H36V50H28V45H24V30L19 24V14H18Z','#d6b178')+path('M27 33H37V44H34V47H30V44H27Z','#b497d1')+rect(28,33,3,8,'#f5d8e9'));
 }
 return {reagent,pipe,device};
})();
