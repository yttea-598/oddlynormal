// 行列与固定端口采用最终确认版附录四的第一轮配置。
function makePipeBoard(layout,devices){
 const size=Math.sqrt(layout.length);
 const sources=Object.keys(devices).filter(k=>k.startsWith('R'));
 const routes=devices.F?[[sources,'M'],[['M'],'F'],[['F'],'H'],[['H'],'P']]:[[sources,'M'],[['M'],'H'],[['H'],'P']];
 const compass='NESW';
 function rotate(ports){return Array.from(ports,p=>compass[(compass.indexOf(p)+1)%4]).join('')}
 const dr=[-1,0,1,0],dc=[0,1,0,-1];
 function neighbor(i,d){
  const r=Math.floor(i/size)+dr[d],c=i%size+dc[d];
  return r<0||r>=size||c<0||c>=size?-1:r*size+c;
 }
 function inspect(cells,stage){
  const [sources,target]=routes[stage];
  function ports(i){const k=layout[i];if(!devices[k])return cells[i]==='-'?'':cells[i];
   return sources.includes(k)?devices[k].out:k===target?devices[k].in:''}
  function connected(source){
   const queue=[layout.indexOf(source)],seen=new Set(queue);
   for(const i of queue){for(const dir of ports(i)){
    const d=compass.indexOf(dir),j=neighbor(i,d);
    if(j<0||seen.has(j)||!ports(j).includes(compass[(d+2)%4]))continue;
    seen.add(j);queue.push(j);
   }}return seen;
  }
  const networks=sources.map(connected);
  return {networks,success:networks.every(net=>net.has(layout.indexOf(target))),target,sources};
 }
 // 只用实际旋转能得到的朝向。直管只需 0 或 1 次，弯管和三通最多 3 次。
 // 一条路径对每格提出进、出两个端口要求。多瓶合流时取可行朝向的交集，
 // 不能把同一个三通按不同的朝向分别接通后就判为成功。
 function solve(cells,stage){
  const [starts,goal]=routes[stage],end=layout.indexOf(goal);
  const rotations=cells.map((piece,i)=>{
   if(devices[layout[i]]||piece==='-')return [];
   const list=[piece];
   while(list.length<4)list.push(rotate(list[list.length-1]));
   return list;
  });
  const entries=rotations.map(list=>compass.split('').map((a,j)=>
   compass.split('').map((b,k)=>j===k?0:list.reduce((mask,ports,t)=>
    ports.includes(a)&&ports.includes(b)?mask|(1<<t):mask,0))));
  function paths(key){
   const path=[],found=[],visited=new Set();
   function follow(i,d){
    const j=neighbor(i,d),back=(d+2)%4;
    if(j<0||visited.has(j))return;
    if(j===end){
     if(devices[goal].in===compass[back])found.push(path.slice());
     return;
    }
    if(!rotations[j].length)return;
    visited.add(j);
    entries[j][back].forEach((allowed,out)=>{
     if(!allowed)return;
     path.push([j,allowed]);follow(j,out);path.pop();
    });
    visited.delete(j);
   }
   follow(layout.indexOf(key),compass.indexOf(devices[key].out));
   return found;
  }
  const options=starts.map(paths).sort((a,b)=>a.length-b.length);
  const firstTurn=mask=>31-Math.clz32(mask&-mask);
  let best=null,limit=Infinity;
  function combine(k,choices,cost){
   if(k===options.length){
    best=choices;limit=cost;return;
   }
   for(const path of options[k]){
    const next=new Map(choices);
    let total=cost;
    for(const [i,mask] of path){
     const old=next.get(i)??15,allowed=old&mask;
     if(!allowed){total=Infinity;break}
     total+=firstTurn(allowed)-firstTurn(old);
     next.set(i,allowed);
    }
    if(total<limit)combine(k+1,next,total);
   }
  }
  combine(0,new Map(),0);
  if(!best)return null;
  const turns=cells.map((_,i)=>best.has(i)?firstTurn(best.get(i)):0);
  const solved=cells.map((piece,i)=>turns[i]?rotations[i][turns[i]]:piece);
  // 和实玩共用最终判定，校验失败时不展示错误答案。
  if(!inspect(solved,stage).success)return null;
  return {solved,turns,route:new Set(best.keys())};
 }
 return {layout,devices,rotate,inspect,solve,size,routes};
}
// 烧杯仅有一个入口。第 4、5、6、8 轮补上合流所需的三通。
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
  'ES NW ES NE ESW ESW',
  'EW SW EW EW ESW M',
  'NE NS NS ES NE SW',
  'EW SW NW P ES NW',
  'SW ES SW EW H ES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"H":{"in":"E","out":"W"},"P":{"in":"N","out":""}}),
 makePipeBoard([
  'R1 NS R2 NSW R3 NE R4',
  'NS ES SW ESW SW NE ESW',
  'NW NS NS NSW NS NSW M',
  'SW NS NS NW P NW EW',
  'SW EW H SW EW ES NS',
  'ESW NSW EW ESW F NS SW',
  'NE NW ES NS NE NE NES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"F":{"in":"E","out":"S"},"H":{"in":"S","out":"W"},"P":{"in":"E","out":""}}),
 makePipeBoard([
  'R1 NSW R2 NE R3 EW R4',
  'EW NSW NW NS NSW ESW ESW',
  'ES NS NS NS NS NES M',
  'NW NE NS NW EW EW ES',
  'EW EW NW NW F NE ES',
  'EW ES NS NW ES NE EW',
  'SW P EW SW EW EW H'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"F":{"in":"W","out":"S"},"H":{"in":"N","out":"W"},"P":{"in":"W","out":""}}),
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
  'NS SW ESW ES SW ESW NE ESW',
  'EW SW NW NS NS ESW ESW EW',
  'ES NS NS NS NS NS NES M',
  'NW EW F EW EW NE NW ES',
  'NW NS ES NE ES NW SW P',
  'H NS NE EW EW SW NW EW',
  'SW EW EW ES SW ES SW ES'
 ].join(' ').split(' '),{"R1":{"in":"","out":"S"},"R2":{"in":"","out":"S"},"R3":{"in":"","out":"S"},"R4":{"in":"","out":"S"},"R5":{"in":"","out":"S"},"M":{"in":"N","out":"S"},"F":{"in":"E","out":"W"},"H":{"in":"E","out":"S"},"P":{"in":"S","out":""}})
];
window.FirstPipeBoard=BrewBoards[1];
window.SecondPipeBoard=BrewBoards[2];
