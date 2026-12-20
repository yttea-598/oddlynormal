// Each outline is traced in the coordinate system of the painting. The SVG
// hotspots, later chapters' button clips and visible halo use the same curve.
window.SceneTrace=(()=>{
 const ns='http://www.w3.org/2000/svg',width=1672,height=941;
 function el(tag,attrs){
  const node=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  return node;
 }
 function region(rect,path,hit=path){return {rect,path,hit}}
 // The analysis instrument ends at the base of its glass chamber. The adjacent
 // rack is separate glassware; neither it nor the counter is part of the hit.
 // Only the two cabinet faces are tilted. The top mouldings rise
 // slightly at the outer edge, while the lamp, cabinet feet and handles stay put.
 const angle=document.documentElement.dataset.framing!=='original';
 const clinic={
  dispensary:region(angle?[0,53,335,463]:[0,58,335,458],
   (angle?'M0 60 L30 53':'M0 65 L36 58')+' L317 115 Q322 116 322 122 L321 145 L313 148 L312 450 L333 451 L335 468 L154 504 C143 477 94 471 50 513 L0 513 Z'),
  computer:region([221,542,425,360],
   'M242 565 Q242 548 259 548 H545 Q563 548 563 566 V765 Q563 781 547 781 H462 V795 Q488 794 490 814 L534 814 Q542 814 544 823 L552 887 Q552 901 544 902 L229 901 Q218 900 223 882 L250 820 Q252 814 265 814 L318 814 Q318 795 345 795 V781 H258 Q242 781 242 765 Z '+
   'M516 781 C527 818 576 787 594 831 L600 830 C581 785 533 810 522 781 Z '+
   'M575 842 C575 831 602 827 618 828 Q629 829 635 845 Q648 865 644 877 Q638 890 605 886 C588 885 569 857 575 842 Z'),
  printer:region([1106,692,304,181],
   'M1106 716 Q1106 711 1114 699 Q1117 692 1128 692 L1350 692 Q1362 692 1368 699 L1406 748 Q1410 752 1410 760 L1409 848 Q1409 860 1400 860 L1400 868 Q1400 873 1396 873 L1374 873 Q1370 873 1370 868 L1370 861 L1170 861 L1170 869 Q1170 873 1165 873 L1144 873 Q1139 873 1139 868 L1139 858 Q1136 857 1133 852 L1109 820 Q1106 816 1106 809 Z'),
  medicine_analyzer:region([324,266,224,165],
   'M325 422 L325 331 C325 290 353 266 396 266 C427 266 447 281 456 300 C466 278 529 273 542 307 Q544 313 538 315 L538 403 L542 405 L542 414 L548 416 L548 427 Q511 435 456 428 Q451 431 421 430 L349 430 Q325 430 325 422 Z'),
  medicine_register:region([719,727,293,185],
   'M720 899 L768 761 Q770 755 778 755 L818 755 L820 749 Q823 746 831 746 L851 746 C855 720 883 720 886 746 L908 746 Q917 746 918 755 L953 755 Q963 755 965 766 L1011 899 Q1015 912 1000 912 L730 912 Q717 912 720 899 Z'),
  filing_cabinet:region(angle?[1331,56,341,681]:[1331,61,341,676],
   (angle?'M1331 122 L1478 93 L1646 56 L1672 63':'M1331 122 L1644 61 L1672 69')+' L1672 720 L1646 728 L1639 728 L1638 737 L1619 734 L1615 722 L1509 697 L1513 683 Q1501 677 1497 686 L1495 694 L1455 685 L1449 674 Q1443 668 1439 676 L1438 682 L1359 664 L1357 672 L1344 669 L1342 662 Q1336 659 1336 647 L1337 144 L1331 143 Z')
 };
 const extras={
  lab:region([938,296,252,223],
   'M938 471 L943 468 L943 382 C943 317 1017 292 1057 340 L1057 332 C1069 286 1168 283 1181 333 L1181 340 L1177 341 L1178 458 L1181 460 L1181 467 L1190 473 L1190 506 Q1188 515 1160 518 L966 518 Q938 516 938 497 Z'),
  lamp:region([463,307,185,201],
   'M548 331 C544 310 563 302 575 311 Q585 311 594 333 Q629 333 646 369 C652 382 558 420 552 408 Q544 379 560 347 L551 341 C493 361 474 410 506 466 L515 467 L517 473 C567 469 572 508 522 506 Q467 508 463 495 L463 485 Q465 474 488 472 L493 466 C457 398 485 351 548 331 Z'),
  papers:region([631,475,298,59],
   'M631 531 L663 476 L777 476 L771 533 Z M789 534 L785 477 L898 475 L929 531 Z',
   'M631 531 L663 476 L898 475 L929 531 L789 534 Z'),
  overheadLamp:region([14,12,371,381],
   'M66 212 C46 108 115 4 214 38 C267 -13 383 12 384 110 C386 238 187 253 184 118 Q183 86 199 59 C130 39 72 121 90 207 Q190 202 199 302 C201 422 14 424 14 302 Q14 241 66 212 Z',
   'M66 212 C46 108 115 4 214 38 C267 -13 383 12 384 110 C385 189 310 214 221 215 L182 265 Q247 406 100 395 C0 397 -21 257 66 212 Z'),
  overheadAnalyzer:region([1332,0,340,260],
   'M1381 0 H1672 V210 L1646 237 Q1642 242 1614 239 L1607 255 Q1606 260 1601 259 L1571 253 Q1566 252 1567 247 L1568 232 L1447 210 L1441 225 Q1440 229 1435 228 L1403 222 Q1398 221 1399 215 L1400 201 L1371 195 Q1323 185 1336 120 Q1347 63 1381 0 Z'),
  door:region([654,128,368,749],
   'M697 160 L1008 131 L1016 133 V196 H1021 V249 H1016 V725 H1021 V780 H1016 V874 L1008 876 L697 844 Z',
   'M654 128 H1022 V877 H654 Z'),
  entrance:region([658,143,356,655],
   'M658 143 H1014 V798 H658 Z'),
  wound:region([881,484,85,65],
   'M936 528 L930 522 L933 519 L929 515 L926 517 L925 515 L927 512 L924 509 L920 511 L912 503 L909 506 L916 514 L913 518 L916 521 L921 520 L920 524 L923 527 L926 525 L933 531 Z',
   'M881 484 H966 V549 H881 Z'),
  record:region([945,412,263,151],
   'M945 513 L969 504 L955 483 Q957 478 978 476 L969 467 L977 463 L969 454 L990 448 L983 442 L1004 440 L999 433 L1005 430 L1004 424 L1034 423 L1034 418 L1082 412 L1086 417 L1093 417 L1094 414 L1120 413 L1124 420 L1130 420 L1134 427 L1147 426 L1155 447 L1176 449 L1174 475 L1207 505 L1197 511 L1207 525 L1195 527 L1201 542 L1183 543 L1191 551 L1171 551 L1165 562 L1110 558 L1020 563 L1010 553 L992 553 L982 529 Z'),
  sample:region([1209,510,101,49],
   'M1210 536 Q1209 528 1218 527 L1230 524 Q1231 519 1237 517 L1293 510 Q1307 509 1309 533 Q1309 544 1302 548 L1248 558 Q1237 560 1232 552 L1218 554 Q1210 552 1210 536 Z')
 };
 function register(defs,id,shape){
  const [x,y,w,h]=shape.rect;
  const clip=el('clipPath',{id:'trace-'+id,clipPathUnits:'objectBoundingBox'});
  // #hotspots itself is hidden after chapter one. Its referenced clips must
  // stay visible, otherwise Chrome silently empties the later hit targets.
  clip.append(el('path',{visibility:'visible',d:shape.hit,transform:'scale('+(1/w)+' '+(1/h)+') translate('+(-x)+' '+(-y)+')'}));
  defs.append(clip);
 }
 function build(defs){
  // Blur the silhouette outwards, subtract the entire original object and
  // then soften the rim. The interior never washes out, even on small props.
  // Large objects such as the filing cabinet need only a narrow margin
  // around their contour. Reserve a wider filter region for tiny marks.
  const effects=
   '<feGaussianBlur in="SourceAlpha" stdDeviation="7" result="outside"/>'+
   '<feComposite in="outside" in2="SourceAlpha" operator="out"/>'+
   '<feComponentTransfer result="halo"><feFuncA type="linear" slope="1.95"/></feComponentTransfer>'+
   '<feFlood flood-color="#fffdf8"/><feComposite in2="halo" operator="in"/>'+
   '<feGaussianBlur stdDeviation="1.6"/>';
  for(const [id,gutter] of [['pixel-aura',16],['detail-aura',82]]){
   const start=-gutter+'%',size=(100+gutter*2)+'%';
   const filter=el('filter',{id,x:start,y:start,width:size,height:size,'color-interpolation-filters':'sRGB'});
   filter.innerHTML=effects;defs.append(filter);
  }
  for(const [id,shape] of Object.entries({...clinic,...extras}))register(defs,id,shape);
 }
 function bind(button,id){
  const data=clinic[id]||extras[id];if(!data)return;
  const [x,y,w,h]=data.rect;
  Object.assign(button.style,{left:x/width*100+'%',top:y/height*100+'%',width:w/width*100+'%',height:h/height*100+'%',clipPath:'url(#trace-'+id+')'});
  button.dataset.trace=id;
 }
 function light(root,button,id,glow,extraClass=''){
  const data=clinic[id]||extras[id];if(!data)return;
  bind(button,id);
  if(id==='medicine_analyzer')AnalyzerScene.preloadOnIntent(button);
  if(id==='entrance')return; // The open passage behind the paintings stays black.
  const svg=el('svg',{class:'ch2-aura '+extraClass,'data-contour':id,viewBox:'0 0 1672 941',preserveAspectRatio:'none','aria-hidden':'true'});
  const group=el('g',{class:'object-aura next-object'});
  const halo=Math.min(data.rect[2],data.rect[3])<150?'detail-aura':'pixel-aura';
  group.append(el('path',{d:data.path,fill:'white',filter:'url(#'+halo+')'}));
  svg.append(group);root.append(svg);
  if(id==='wound')PatientEmotion.bindWound(root.querySelector('.nox-wound-pose'),button,svg);
  if(!glow){
   svg.setAttribute('hidden','');
   button.onpointerenter=button.onfocus=()=>svg.removeAttribute('hidden');
   button.onpointerleave=button.onblur=()=>svg.setAttribute('hidden','');
  }
  return svg;
 }
 return {clinic,extras,build,light};
})();
window.SCENE_DEFAULTS = {
 version:1,background:'assets/clinic-glass-cabinet.png',width:1672,height:941,
 objects:[
  ['dispensary','配药柜'],
  ['computer','电脑','assets/01_电脑.png'],
  ['printer','打印机','assets/03_打印机.png'],
  ['medicine_analyzer','药剂分析仪','assets/02_药剂分析仪.png'],
  ['medicine_register','药剂登记表','assets/04_药剂登记表.png'],
  ['filing_cabinet','病历柜','assets/05_档案柜.png']
 ].map(([id,name,asset])=>{
  const {rect,path}=SceneTrace.clinic[id];
  // Keep vertex data available to the original position editor and its JSON files.
  const polygon=path.split('Z')[0].trim().split(/(?=[MLCQ])/).map(cmd=>{
   const pair=cmd.slice(1).trim().split(/ +/).slice(-2).map(Number);
   return [pair[0]-rect[0],pair[1]-rect[1]];
  });
  return {id,name,...(asset?{asset}:{}),rect,polygon,path};
 })
};
