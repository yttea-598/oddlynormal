// Replay suggested clicks from the stock board and from partially turned layouts.
const assert=require('node:assert/strict');
global.window=global;
require('../public/pipe-board.js');
let seed=314159, trials=0;
function turns(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return seed>>>30;
}
for(const board of BrewBoards.slice(1)){
 const spin=(piece,n)=>{
  while(n-->0)piece=board.rotate(piece);
  return piece;
 };
 for(const stage of board.routes.keys()){
  for(let i=0;i<=40;i++){
   const cells=board.layout.map(v=>!i||board.devices[v]||v==='-'?v:spin(v,turns()));
   const original=cells.slice();
   const plan=board.solve(cells,stage);
   assert(plan);
   assert.deepEqual(cells,original);
   const result=plan.turns.map((n,j)=>{
    assert(Number.isInteger(n)&&n>=0&&n<=3);
    if(board.devices[cells[j]]||cells[j]==='-')assert.equal(n,0);
    return spin(cells[j],n);
   });
   assert.deepEqual(result,plan.solved);
   assert(board.inspect(result,stage).success);
   assert(board.solve(result,stage).turns.every(n=>n===0));
   trials++;
  }
 }
}
console.log('Verified '+trials+' pipe solutions');
