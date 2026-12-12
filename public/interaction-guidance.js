// 首次物品栏提示与箭头同时显示、一起结束；每轮游戏只引导一次。
window.InventoryGuidance=(()=>{
 const arrow=document.createElement('div');arrow.id='inventory-guide-arrow';arrow.hidden=true;arrow.setAttribute('role','status');arrow.setAttribute('aria-label','打开背包查看已获得的资料');
 arrow.innerHTML='<svg viewBox="0 0 58 58" aria-hidden="true"><path class="arrow-shadow" d="M50 7C29 7 14 19 12 45M4 34L12 45L25 37"/><path d="M50 7C29 7 14 19 12 45M4 34L12 45L25 37"/></svg>';
 document.body.append(arrow);let shown=false;
 function sync(){const parent=document.querySelector('#story-prompt[open]')||document.body;if(arrow.parentElement!==parent)parent.append(arrow)}
 function hide(){arrow.hidden=true;document.body.append(arrow)}
 function show(){if(shown)return;shown=true;sync();arrow.hidden=false}
 document.querySelector('#inventory-bag').addEventListener('click',hide);
 window.addEventListener('statechange',()=>{if(['vitra','analyze','choice_complete'].includes(GameState.stage))hide()});
 return {show,hide,sync,get active(){return !arrow.hidden}};
})();
