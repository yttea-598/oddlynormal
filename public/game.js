(()=>{
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',KEY='waiwai.gouache.scene.contours.v2';
let config=structuredClone(SCENE_DEFAULTS),debug=false,selected=config.objects[0].id,drag=null;
function validate(c){if(c.version!==1||c.width!==1672||c.height!==941||![5,6].includes(c.objects?.length))throw Error('配置版本或尺寸不匹配');const ids=new Set();for(const o of c.objects){if(!SCENE_DEFAULTS.objects.some(d=>d.id===o.id)||ids.has(o.id)||!Array.isArray(o.rect)||o.rect.length!==4||!o.rect.every(Number.isFinite))throw Error('物品配置无效');ids.add(o.id);const [x,y,w,h]=o.rect;if(x<0||y<0||w<10||h<10||x+w>1672||y+h>941)throw Error('区域超出画面');if(!Array.isArray(o.polygon)||o.polygon.length<3||!o.polygon.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))throw Error('轮廓无效')}return c}
// 导入只接受位置与轮廓；素材和文字仍以项目文件为准。
function load(c){validate(c);config=structuredClone(SCENE_DEFAULTS);for(const o of config.objects){const saved=c.objects.find(x=>x.id===o.id);if(saved){o.rect=saved.rect;if(JSON.stringify(o.polygon)!==JSON.stringify(saved.polygon)){o.polygon=saved.polygon;delete o.path}}}}
try{const s=localStorage.getItem(KEY);if(s)load(JSON.parse(s))}catch(e){console.warn('忽略无法读取的本机配置',e)}
// Backdrops, inventory and hotspot masks are unnecessary while the menu is open.
let clinicReady=false;
function entryArt(){
 return [config.background,...Array.from(document.querySelectorAll('img[data-clinic]'))
  .filter(img=>!img.closest('#cabinet-scene,#inventory-bag')).map(img=>img.dataset.clinic)];
}
// Shared clinic transitions, including direct saves at the same step.
const computerArt=['assets/computer-lock-000.png','assets/computer-wallpaper.png'];
const workbench='art-revision/workbench.png',shelves='seaside/shelves.png';
function warmFor(step){
 switch(step){
  case 'intro':PixelArt.warm('art-revision/staff-credential.png',...computerArt);break;
  case 'email':PixelArt.warm(...computerArt,'assets/computer-guide.png');break;
  case 'register':PixelArt.warm('assets/register-closeup.png',shelves,workbench);break;
  case 'observe':case 'arrival':case 'leave':case 'reviewNew':case 'mail':case 'report':
   PixelArt.warm(...computerArt);break;
  case 'diagnosis':case 'medical':PixelArt.warm(...computerArt,shelves,workbench);break;
  case 'brew':PixelArt.warm(shelves,workbench,'art-revision/pipette.png');break;
  case 'print':case 'archive':PixelArt.warm('assets/cabinet-glass-front.png','art-revision/cabinet-open.png');break;
  case 'filing':case 'old_guide':PixelArt.warm('art-revision/guide-page.png','assets/chapter2/nox.png');break;
  case 'scene8_complete':PixelArt.warm('assets/chapter2/nox.png','assets/scene345/door-closed.png');break;
 }
}
window.addEventListener('chapter:stage',e=>warmFor(e.detail));
function prepareClinic(){
 if(clinicReady)return;
 clinicReady=true;
 $('#background').src=config.background;
 PixelArt.watchScene($('#background'),$('#stage'));
 for(const img of document.querySelectorAll('img[data-clinic]')){
  // The active HUD draws its own SVG. Don't fetch the hidden legacy bag.
  if(img.closest('#inventory-bag')&&document.documentElement.dataset.art==='gouache')continue;
  if(img.closest('#cabinet-scene'))img.loading='lazy';
  img.src=img.dataset.clinic;delete img.dataset.clinic;
 }
 render();syncInteraction();
}
function svg(tag,attrs){const el=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))el.setAttribute(k,v);return el}
function current(){return config.objects.find(o=>o.id===selected)}
function fields(){const el=$('#fields');el.replaceChildren();['x','y','宽度','高度'].forEach((label,i)=>{const l=document.createElement('label');l.textContent=label;const n=document.createElement('input');n.type='number';n.step=1;n.value=Math.round(current().rect[i]);n.onchange=()=>{const r=[...current().rect];r[i]=Number(n.value);if(r.every(Number.isFinite)){r[2]=Math.max(10,Math.min(r[2],1672));r[3]=Math.max(10,Math.min(r[3],941));r[0]=Math.max(0,Math.min(r[0],1672-r[2]));r[1]=Math.max(0,Math.min(r[1],941-r[3]));current().rect=r;render()}else fields()};l.append(n);el.append(l)})}
function outline(points){
 const trim=9;const segments=points.map((b,i)=>{const a=points[(i+points.length-1)%points.length],c=points[(i+1)%points.length];const toward=(p)=>{const length=Math.hypot(p[0]-b[0],p[1]-b[1]);const t=Math.min(trim/length,.24);return [b[0]+(p[0]-b[0])*t,b[1]+(p[1]-b[1])*t]};return {b,in:toward(a),out:toward(c)}});
 return 'M'+segments[0].in.join(',')+segments.map((s,i)=>(i?' L'+s.in.join(','):'')+' Q'+s.b.join(',')+' '+s.out.join(',')).join('')+' Z';
}
function render(){const root=$('#hotspots');root.replaceChildren();const defs=svg('defs',{});SceneTrace.build(defs);root.append(defs);
 for(const o of config.objects){
 const [x,y,w,h]=o.rect,base=SCENE_DEFAULTS.objects.find(d=>d.id===o.id).rect;
 const geometry=o.path?{d:o.path,transform:'translate('+x+' '+y+') scale('+(w/base[2])+' '+(h/base[3])+') translate('+(-base[0])+' '+(-base[1])+')'}
  :{d:outline(o.polygon.map(([px,py])=>[x+px*w/base[2],y+py*h/base[3]]))};
 const hit=svg('path',{...geometry,class:'hit',tabindex:debug||!GameState.canInteract(o.id)?-1:0,'aria-disabled':String(!GameState.canInteract(o.id)),role:'button','aria-label':o.name,'data-id':o.id});hit.addEventListener('click',()=>{if(debug)return;if(!GameState.canInteract(o.id))return;Chapter1.interact(o)});hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit.dispatchEvent(new MouseEvent('click'))}});const aura=svg('g',{class:'object-aura','aria-hidden':'true'});
aura.append(svg('path',{...geometry,fill:'white',filter:'url(#pixel-aura)'}));
const activate=()=>{if(!debug&&GameState.canInteract(o.id))aura.classList.add('is-active')};
const deactivate=()=>aura.classList.remove('is-active');
hit.addEventListener('pointerenter',activate);hit.addEventListener('pointerleave',deactivate);hit.addEventListener('focus',activate);hit.addEventListener('blur',deactivate);hit.addEventListener('click',deactivate);
aura.setAttribute('data-aura-for',o.id);
hit.addEventListener('click',()=>{if(GameState.canInteract(o.id))aura.classList.remove('next-object')});
if(o.id==='medicine_analyzer')AnalyzerScene.preloadOnIntent(hit);
root.append(aura,hit);
if(debug){const rect=svg('rect',{x,y,width:w,height:h,class:'debug-rect','data-id':o.id});const label=svg('text',{x:x+4,y:y+24,class:'debug-label'});label.textContent=o.name;const handle=svg('rect',{x:x+w-16,y:y+h-16,width:16,height:16,class:'handle','data-id':o.id});rect.onpointerdown=e=>start(e,o,false);handle.onpointerdown=e=>start(e,o,true);root.append(rect,label,handle)}}if(debug)fields();syncInteraction()}
// 剧情只更新可点击状态；几何与柔光节点仅在调试调整位置时重建。
function guidedTarget(){
 const targets={email:'computer',guide:'computer',prepare:'dispensary',diagnosis:'computer',brew:'dispensary',register:!GameState.flags.registerOpened?'medicine_register':null,analyze:!GameState.flags.analyzerOpened?'medicine_analyzer':null,report:'computer',print:'printer',collect_report:'printer',archive:'filing_cabinet',old_guide:'filing_cabinet',puzzle1:'filing_cabinet'};return GameState.mode==='story'?targets[GameState.stage]:null;
}
function syncInteraction(){
 const target=guidedTarget();
 for(const hit of $('#hotspots').querySelectorAll('.hit')){
  const enabled=GameState.canInteract(hit.dataset.id);
  hit.setAttribute('aria-disabled',String(!enabled));hit.setAttribute('tabindex',debug||!enabled?'-1':'0');
  const aura=hit.previousElementSibling;
  aura.classList.toggle('next-object',!debug&&(enabled||StoryPrompt.active||GameState.stage==='collect_report')&&target===hit.dataset.id);
  if(!enabled)aura.classList.remove('is-active');
 }
 const bag=$('#inventory-bag');bag.disabled=GameClock.paused;
}
function point(e){const r=$('#hotspots').getBoundingClientRect();return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height]}
function start(e,o,resize){e.preventDefault();selected=o.id;$('#object-select').value=selected;drag={start:point(e),rect:[...o.rect],resize};$('#hotspots').setPointerCapture(e.pointerId);fields()}
$('#hotspots').onpointermove=e=>{if(!drag)return;const p=point(e),[x,y,w,h]=drag.rect,dx=p[0]-drag.start[0],dy=p[1]-drag.start[1];current().rect=drag.resize?[x,y,Math.max(10,Math.min(w+dx,1672-x)),Math.max(10,Math.min(h+dy,941-y))]:[Math.max(0,Math.min(x+dx,1672-w)),Math.max(0,Math.min(y+dy,941-h)),w,h];render()};
$('#hotspots').onpointerup=$('#hotspots').onpointercancel=()=>drag=null;
for(const o of config.objects){const opt=document.createElement('option');opt.value=o.id;opt.textContent=o.name;$('#object-select').append(opt)}$('#object-select').onchange=e=>{selected=e.target.value;fields()};
function toggle(){debug=!debug;$('#debug').hidden=!debug;$('#tooltip').hidden=true;render()}
document.addEventListener('keydown',e=>{if(debug&&e.key==='Escape'){toggle();return}if(GameState.mode==='explore'&&new URLSearchParams(location.search).get('debug')==='1'&&e.key.toLowerCase()==='d'&&!GameClock.paused&&!window.NameEntry?.active&&!window.Encounter?.active&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!UI.modal.open&&!StoryPrompt.active&&GameState.stage!=='intro')toggle()});
function status(s){$('#save-status').textContent=s}
$('#save').onclick=()=>{try{localStorage.setItem(KEY,JSON.stringify(config));status('已保存在当前浏览器；重新打开同一地址仍有效。建议同时导出 JSON 备份。')}catch(e){status('浏览器存储不可用，请导出 JSON 保存。')}};
$('#export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='scene-config.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(config,null,2));status('配置已复制')}catch(e){status('剪贴板不可用，请使用导出 JSON。')}};
$('#import').onchange=async e=>{try{const f=e.target.files[0];if(f){load(JSON.parse(await f.text()));render();status('已导入，点击保存配置可保留到下次启动。')}}catch(err){status('导入失败：'+err.message)}finally{e.target.value=''}};
$('#reset').onclick=()=>{load(structuredClone(SCENE_DEFAULTS));render();status('已恢复默认，点击保存配置使其持久生效。')};
$('#story-test').onclick=()=>{const url=new URL(location.href);url.searchParams.set('mode',GameState.mode==='explore'?'story':'explore');location.href=url};
UI.renderInventory();window.Clinic={prepare:prepareClinic,entryArt,warmFor,getConfig:()=>structuredClone(config),toggleDebug:toggle};
window.addEventListener('statechange',syncInteraction);
window.dispatchEvent(new Event('statechange'));
function $$(s){return [...document.querySelectorAll(s)]}
})();

// The cover plane is centered by CSS, including after viewport changes.
// 物品栏入口固定在可见窗口左下角，避免宽高比裁切后无法触及。
document.querySelector('#stage').append(document.querySelector('#inventory-bag'));
