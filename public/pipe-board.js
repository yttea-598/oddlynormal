// 行列与固定端口采用最终确认版附录四的第一轮配置。
function makePipeBoard(layout,devices){
 const size=Math.sqrt(layout.length);
 const sources=Object.keys(devices).filter(k=>k.startsWith('R'));
 const routes=devices.F?[[sources,'M'],[['M'],'F'],[['F'],'H'],[['H'],'P']]:[[sources,'M'],[['M'],'H'],[['H'],'P']];
 const compass='NESW';
 function rotate(ports){return Array.from(ports,p=>compass[(compass.indexOf(p)+1)%4]).join('')}
 function inspect(cells,stage){
  const [sources,target]=routes[stage];
  function ports(i){const k=layout[i];if(!devices[k])return cells[i]==='-'?'':cells[i];
   return sources.includes(k)?devices[k].out:k===target?devices[k].in:''}
  function connected(source){
   const queue=[layout.indexOf(source)],seen=new Set(queue);
   for(const i of queue){for(const dir of ports(i)){
    const d=compass.indexOf(dir),r=Math.floor(i/size)+[-1,0,1,0][d],c=i%size+[0,1,0,-1][d],j=r*size+c;
    if(r<0||r>=size||c<0||c>=size||seen.has(j)||!ports(j).includes(compass[(d+2)%4]))continue;
    seen.add(j);queue.push(j);
   }}return seen;
  }
  const networks=sources.map(connected);
  return {networks,success:networks.every(net=>net.has(layout.indexOf(target))),target,sources};
 }
 return {layout,devices,rotate,inspect,size,routes};
}
// Full initial layouts and stage-specific ports from the December 12 script, appendix IV.
window.BrewBoards=[null,
 makePipeBoard([
  'R1 NSW ESW NSW NE R2',
  'ES NS NS NS NSW NE',
  'NW NEW NEW NES SW M',
  'ES NSW H NS NS SW',
  'NE NSW EW P NS NW',
  'ESW EW SW EW EW ES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"M":{"in":"W","out":"S"},"H":{"in":"E","out":"S"},"P":{"in":"E","out":""}}),
 makePipeBoard([
  'R1 SW EW SW NW R2',
  'SW NE EW NS SW NES',
  'NES NW NS SW NES M',
  'SW NS NS H NW EW',
  'NS NES P NE SW ES',
  'NW NS NS SW NSW ESW'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"H":{"in":"E","out":"W"},"P":{"in":"E","out":""}}),
 makePipeBoard([
  'R1 ESW R2 NW NE R3',
  'EW NSW NEW SW NW ESW',
  'ES NS NE NES EW M',
  'P NW NW EW EW ES',
  'NW ES H NS NS ES',
  'NS ES NS NS NS NE'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"H":{"in":"N","out":"E"},"P":{"in":"S","out":""}}),
 makePipeBoard([
  'R1 NSW R2 NE ES R3',
  'ES NW ES NE EW EW',
  'EW SW EW EW ESW M',
  'NE NS NS ES NE SW',
  'EW SW NW P ES NW',
  'SW ES SW EW H ES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"M":{"in":"NW","out":"S"},"H":{"in":"E","out":"W"},"P":{"in":"N","out":""}}),
 makePipeBoard([
  'R1 NS R2 NSW R3 NE R4',
  'NS ES SW NE SW NE NS',
  'NW NS NS NSW NS NSW M',
  'SW NS NS NW P NW EW',
  'SW EW H SW EW ES NS',
  'ESW NSW EW ESW F NS SW',
  'NE NW ES NS NE NE NES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"M":{"in":"NW","out":"S"},"F":{"in":"E","out":"S"},"H":{"in":"S","out":"W"},"P":{"in":"E","out":""}}),
 makePipeBoard([
  'R1 NSW R2 NE R3 EW R4',
  'EW NSW NW NS NSW ES EW',
  'ES NS NS NS NS NES M',
  'NW NE NS NW EW EW ES',
  'EW EW NW NW F NE ES',
  'EW ES NS NW ES NE EW',
  'SW P EW SW EW EW H'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"M":{"in":"NW","out":"S"},"F":{"in":"W","out":"S"},"H":{"in":"N","out":"W"},"P":{"in":"W","out":""}}),
 makePipeBoard([
  'R1 NSW R2 NES R3 R4 ES R5',
  'EW NW ES NW ES NES NW EW',
  'NS NSW NW NES NW EW ESW NES',
  'NW NS SW NW SW EW ES M',
  'H NS NW SW NS NS NW EW',
  'SW NE SW ES NEW NW ES NS',
  'NS NW ES P NS SW NE SW',
  'NEW ES ES NS F NS NE NS'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"R5":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"F":{"in":"E","out":"W"},"H":{"in":"S","out":"E"},"P":{"in":"E","out":""}}),
 makePipeBoard([
  'R1 SW R2 SW R3 R4 EW R5',
  'NS SW NS ES SW ESW NE NS',
  'EW SW NW NS NS NS ESW EW',
  'ES NS NS NS NS NS NES M',
  'NW EW F EW EW NE NW ES',
  'NW NS ES NE ES NW SW P',
  'H NS NE EW EW SW NW EW',
  'SW EW EW ES SW ES SW ES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"R5":{"in":"","out":"S"},"M":{"in":"NW","out":"S"},"F":{"in":"E","out":"W"},"H":{"in":"E","out":"S"},"P":{"in":"S","out":""}})
];
window.FirstPipeBoard=BrewBoards[1];
window.SecondPipeBoard=BrewBoards[2];
