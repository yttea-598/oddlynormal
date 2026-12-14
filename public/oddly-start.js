/* scene-colour.js */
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
;
/* scene-config.js */
window.SCENE_DEFAULTS = {
  "version": 1,
  "background": "assets/clinic-glass-cabinet.png",
  "width": 1672,
  "height": 941,
  "objects": [
    {"id":"dispensary","name":"配药柜","rect":[82,111,248,380],"polygon":[[0,0],[248,32],[248,334],[0,380]]},
    {
      "id": "computer",
      "name": "电脑",
      "rect": [
        222,
        539,
        432,
        357
      ],
      "polygon": [
        [
          25,
          22
        ],
        [
          355,
          0
        ],
        [
          374,
          226
        ],
        [
          334,
          244
        ],
        [
          336,
          274
        ],
        [
          383,
          279
        ],
        [
          410,
          301
        ],
        [
          432,
          330
        ],
        [
          387,
          337
        ],
        [
          342,
          320
        ],
        [
          334,
          357
        ],
        [
          0,
          357
        ],
        [
          2,
          325
        ],
        [
          34,
          277
        ]
      ],
      "asset": "assets/01_电脑.png"
    },
    {
      "id": "printer",
      "name": "打印机",
      "rect": [
        1134,
        667,
        297,
        230
      ],
      "polygon": [
        [
          61,
          0
        ],
        [
          211,
          0
        ],
        [
          225,
          37
        ],
        [
          274,
          38
        ],
        [
          297,
          87
        ],
        [
          297,
          198
        ],
        [
          247,
          208
        ],
        [
          245,
          230
        ],
        [
          88,
          230
        ],
        [
          75,
          198
        ],
        [
          8,
          188
        ],
        [
          0,
          47
        ],
        [
          43,
          37
        ]
      ],
      "asset": "assets/03_打印机.png"
    },
    {
      "id": "medicine_analyzer",
      "name": "药剂分析仪",
      "rect": [
        338,
        298,
        337,
        133
      ],
      "polygon": [
        [
          17,
          8
        ],
        [
          168,
          8
        ],
        [
          179,
          29
        ],
        [
          181,
          20
        ],
        [
          204,
          0
        ],
        [
          225,
          0
        ],
        [
          253,
          16
        ],
        [
          251,
          67
        ],
        [
          328,
          58
        ],
        [
          337,
          128
        ],
        [
          0,
          133
        ],
        [
          0,
          79
        ]
      ],
      "asset": "assets/02_药剂分析仪.png"
    },
    {
      "id": "medicine_register",
      "name": "药剂登记表",
      "rect": [
        761,
        719,
        253,
        188
      ],
      "polygon": [
        [
          79,
          27
        ],
        [
          79,
          10
        ],
        [
          120,
          0
        ],
        [
          136,
          28
        ],
        [
          209,
          31
        ],
        [
          253,
          181
        ],
        [
          244,
          188
        ],
        [
          0,
          188
        ],
        [
          20,
          32
        ]
      ],
      "asset": "assets/04_药剂登记表.png"
    },
    {
      "id": "filing_cabinet",
      "name": "病历柜",
      "rect": [
        1382,
        137,
        239,
        542
      ],
      "polygon": [
        [
          0,
          38
        ],
        [
          221,
          0
        ],
        [
          239,
          524
        ],
        [
          213,
          542
        ],
        [
          9,
          470
        ]
      ],
      "asset": "assets/05_档案柜.png"
    }
  ]
};
;
/* game-clock.js */
// 剧情时间统一管理：暂停保留剩余时间，不跳过阅读、提示、开场或淡化动画。
window.GameClock = (() => {
 const timers=new Map(),animations=new Set();let paused=false,musicPaused=false,nextId=1;
 function schedule(timer){timer.started=performance.now();timer.handle=setTimeout(()=>{timers.delete(timer.id);timer.callback()},timer.remaining)}
 function later(callback,ms){const timer={id:nextId++,callback,remaining:Math.max(0,ms),started:0,handle:null};timers.set(timer.id,timer);if(!paused)schedule(timer);return timer.id}
 function cancel(id){const timer=timers.get(id);if(timer){clearTimeout(timer.handle);timers.delete(id)}}
 function freeze(animation){const time=animation.currentTime;animation.pause();if(time!==null)animation.currentTime=time;animations.add(animation)}
 function animate(element,frames,options){const animation=element.animate(frames,options);if(paused)freeze(animation);return animation}
 function pause({keepMusic=false}={}){
  if(paused)return;paused=true;musicPaused=!keepMusic;
  for(const timer of timers.values()){clearTimeout(timer.handle);timer.remaining=Math.max(0,timer.remaining-(performance.now()-timer.started))}
  for(const animation of document.getAnimations()){
   const end=animation.effect.getComputedTiming().endTime;
   if((animation.playState==='running'||animation.pending)&&!(Number.isFinite(end)&&animation.currentTime>=end))freeze(animation);
  }
  window.dispatchEvent(new CustomEvent('game:pause',{detail:{paused:true}}));
 }
 function resume(){
  if(!paused)return;paused=false;musicPaused=false;
  for(const animation of animations){if(animation.playState==='paused'){
   const end=animation.effect.getComputedTiming().endTime;
   // 位于最后一帧的动画不能再次 play，否则浏览器会自动从头播放。
   if(Number.isFinite(end)&&animation.currentTime>=end)animation.finish();else animation.play();
  }}animations.clear();
  for(const timer of timers.values())schedule(timer);
  window.dispatchEvent(new CustomEvent('game:pause',{detail:{paused:false}}));
 }
 return {setTimeout:later,clearTimeout:cancel,wait:ms=>new Promise(resolve=>later(resolve,ms)),animate,pause,resume,get paused(){return paused},get musicPaused(){return musicPaused}};
})();
;
/* pixel-art.js */
// 保留原尺寸解码缓存。全章像素轮廓由独立的场景绘制层处理。
window.PixelArt=(()=>{
 const sceneWidth=1672,cache=new Map();
 const selector='#background,#room-antique-cabinet,#mug-handle-fix,#clinic-foreground img,#register-clip-foreground,.encounter-background,.computer-base,.computer-lock-fix,#computer-document>img,.register-backdrop,#cabinet-view,#inventory-bag img,.bottle-wrap img,.lock-art';
 const source=img=>img.dataset.artSource||img.getAttribute('src');
 // 小镇和诊室是首屏大图。慢连接保留菜单，失败时仅重试该图，不刷新存档。
 function watchScene(image,host,onReady=()=>{},fallback){
  const notice=document.createElement('button');
  notice.type='button';notice.className='scene-load-status';notice.hidden=true;host.append(notice);
  let timer,retries=0;
  const status=text=>{notice.textContent=text;notice.hidden=false};
  function waiting(){
   clearTimeout(timer);notice.hidden=true;notice.disabled=true;
   timer=setTimeout(()=>status('场景加载中…'),1800);
  }
  function loaded(){clearTimeout(timer);notice.hidden=true;onReady()}
  function retry(){
   const url=new URL(image.src,location.href);url.searchParams.set('retry',String(++retries));
   waiting();image.src=url.href;
  }
  function failed(){
   clearTimeout(timer);
   if(fallback){const src=fallback;fallback=null;waiting();image.src=src;return}
   if(!retries){timer=setTimeout(retry,650);return}
   onReady();notice.disabled=false;status('场景未载入 · 点击重试');
  }
  notice.onclick=retry;
  image.addEventListener('load',loaded);image.addEventListener('error',failed);
  if(image.complete)image.naturalWidth?loaded():failed();else waiting();
 }
 // Bound our references to decoded images. Visible DOM images keep their own references.
 const budget=(navigator.deviceMemory<=4?32:64)*1024*1024;
 let bytes=0;
 function touch(src,entry){cache.delete(src);cache.set(src,entry)}
 function prepare(src,priority='auto'){
  const hit=cache.get(src);
  if(hit){
   touch(src,hit);
   if(!hit.bytes&&priority!=='low')hit.image.fetchPriority='high';
   return hit.promise;
  }
  const image=new Image(),entry={image,bytes:0};
  image.fetchPriority=priority;image.decoding='async';image.src=src;
  entry.promise=image.decode().then(()=>{
   entry.bytes=image.naturalWidth*image.naturalHeight*4;
   bytes+=entry.bytes;
   for(const [key,old] of cache){
    if(bytes<=budget)break;
    if(old.bytes){cache.delete(key);bytes-=old.bytes}
   }
   return src;
  }).catch(()=>{
   // A speculative miss must never poison the normal on-demand path.
   cache.delete(src);return src;
  });
  cache.set(src,entry);
  return entry.promise;
 }
 function assign(img,src){
  img.dataset.artSource=src;img.style.imageRendering='pixelated';
  return prepare(src).then(url=>{
   // 快速连续切换时只提交最新请求，旧画面保留至新图解码完成。
   if(img.dataset.artSource===src)img.src=url;
   return url;
  });
 }
 function scan(root){
  if(root.nodeType!==1)return;
  const mark=img=>{img.style.imageRendering='pixelated'};
  if(root.matches(selector))mark(root);
  root.querySelectorAll(selector).forEach(mark);
 }
 new MutationObserver(changes=>{
  for(const change of changes)change.addedNodes.forEach(scan);
 }).observe(document.body,{subtree:true,childList:true});
 scan(document.body);
 // One background download at a time. A new story beat supersedes queued work
 // without aborting any image that might already be on screen.
 let queue=[],intent=[],scheduled=false,working=false;
 const connection=navigator.connection;
 function available(){
  return !document.hidden&&navigator.onLine!==false&&!connection?.saveData&&
   !['slow-2g','2g'].includes(connection?.effectiveType);
 }
 function schedule(){
  if(scheduled||working||!(intent.length||queue.length)||!available())return;
  scheduled=true;
  if(window.requestIdleCallback)window.requestIdleCallback(pump,{timeout:450});
  else setTimeout(pump,60);
 }
 async function pump(){
  scheduled=false;
  if(!(intent.length||queue.length)||!available())return;
  working=true;
  try{await prepare(intent.shift()||queue.shift(),'low')}finally{working=false;schedule()}
 }
 function warm(...assets){
  intent=[];
  queue=[...new Set(assets.filter(Boolean))];
  schedule();
 }
 // Optional destinations only get a head start on a deliberate hover or focus.
 function onIntent(node,assets){
  let timer,plan;
  const cancel=()=>{
   clearTimeout(timer);timer=null;
   if(intent===plan)intent=[];
  };
  const start=()=>{
   if(!node.isConnected||!node.getClientRects().length||!available())return;
   plan=assets().filter(Boolean);
   intent=plan;
   schedule();
  };
  // A stationary cursor under a newly rendered title must not trigger requests.
  node.addEventListener('pointermove',()=>{if(!timer)timer=setTimeout(start,140)});
  node.addEventListener('pointerleave',cancel);
  node.addEventListener('focus',start);
  node.addEventListener('blur',cancel);
 }
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('online',schedule);
 connection?.addEventListener?.('change',schedule);
 return {watchScene,prepare,warm,onIntent,assign,source,sceneWidth,portraitWidth:Math.round(sceneWidth*.235)};
})();
;
/* state.js */
// 正式流程默认开启；?mode=explore 保留自由探索，刷新正式页从 Chapter 1 开始。
window.inHistoryReplay = window.parent!==window && new URLSearchParams(location.search).has('sceneReplay');
// A replay uses its own chapter saves, even if it reaches the next chapter or restarts.
window.StoryStorage=(()=>{
 const temporary=new Map();
 // Journal entries capture the same flags, patient records and pipe layout many
 // times. Store identical JSON subtrees once across a whole bank of slots.
 const prefix='ODDLY/1\n';
 function pack(raw){
  if(typeof raw!=='string'||raw.length<65536)return raw;
  const pool=[],indices=new Map();
  const root=JSON.parse(raw,(_key,value)=>{
   if(!value||typeof value!=='object')return value;
   const key=JSON.stringify(value);
   let index=indices.get(key);
   if(index===undefined){index=pool.length;pool.push(value);indices.set(key,index)}
   return [index];
  });
  const packed=prefix+JSON.stringify([root,pool]);
  return packed.length<raw.length?packed:raw;
 }
 function unpack(raw){
  if(!raw?.startsWith(prefix))return raw;
  const [root,pool]=JSON.parse(raw.slice(prefix.length));
  const resolve=value=>Array.isArray(value)?pool[value[0]]:value;
  for(const node of pool)for(const key of Object.keys(node))node[key]=resolve(node[key]);
  return JSON.stringify(resolve(root));
 }
 return {pack,unpack,getItem:k=>inHistoryReplay?(temporary.get(k)??null):unpack(localStorage.getItem(k)),
  setItem:(k,v)=>inHistoryReplay?temporary.set(k,v):localStorage.setItem(k,pack(v)),
  removeItem:k=>inHistoryReplay?temporary.delete(k):localStorage.removeItem(k)};
})();
window.GameState = {
 mode: new URLSearchParams(location.search).get('mode') === 'explore' ? 'explore' : 'story',
 sample:null, treatmentRecords:{Vitra:[]}, stage: 'intro', flags: {}, inventory: [], pharmacistName:'', selectedMedicine:null,
 stages:['chapter3','chapter2','review','intro','email','guide','register','prepare','ready','vitra','diagnosis','brew','dose','treatment','report','print','printing','collect_report','report_notice','archive','puzzle1','filing','old_guide','scene8_complete'],
 allowed:{review:['dispensary','computer','medicine_register'],email:['computer'],guide:['computer'],register:['computer','medicine_register'],prepare:['dispensary','medicine_register','computer'],diagnosis:['computer','medicine_register'],brew:['dispensary','computer','medicine_register'],report:['computer'],print:['computer','printer'],archive:['filing_cabinet','computer'],old_guide:['filing_cabinet'],puzzle1:['filing_cabinet','computer'],old_guide:['filing_cabinet','computer']},
 recordFirstDose(dose){
  if(this.sample)return false;
  const medicine=MedicineChoices.find(item=>item.id===dose.medicine);
  if(!medicine)return false;
  const formula=Object.freeze(dose.formula.map(tube=>Object.freeze({...tube})));
  this.sample=Object.freeze({...dose,formula});
  this.selectedMedicine=medicine;
  this.treatmentRecords.Vitra=[Object.freeze({round:1,medicine:medicine.id,harmony:medicine.harmony})];
  return true;
 },
 canInteract(id){return !window.GameClock?.paused && !window.NameEntry?.active && !window.NarrativeDialogue?.active && !window.Encounter?.active && !window.StoryPrompt?.active && (this.mode==='explore'||((this.allowed[this.stage]||[]).includes(id)||(id==='medicine_analyzer'&&this.allowed[this.stage])))},
 setStage(stage){if(!this.stages.includes(stage))throw Error('未知剧情阶段');this.stage=stage;window.dispatchEvent(new CustomEvent('chapter:stage',{detail:stage}));window.dispatchEvent(new Event('statechange'))},
 addItem(item){if(!this.inventory.some(x=>x.id===item.id)){this.inventory.push(item);UI.renderInventory();window.dispatchEvent(new Event('statechange'));window.dispatchEvent(new CustomEvent('inventory:added',{detail:item}))}},
 removeItem(id){this.inventory=this.inventory.filter(x=>x.id!==id);UI.renderInventory();window.dispatchEvent(new Event('statechange'))}
};
;
/* followup-data.js */
window.FollowupScript = {
 treatment:{
  stabilizer:[
   {speaker:'player',text:'这瓶药会帮助你稳定魔力，减少石化意外触发，也会缓解紧张。'},
   {speaker:'Vitra',mood:'worried',text:'所以它不能压制我的石化能力？'},
   {speaker:'player',text:'不能。但它会让你的能力变得更好控制。不过你仍然需要佩戴护目镜，不能完全排除意外风险。'},
   {speaker:'Vitra',mood:'neutral',text:'我还是能使用自己的能力，对吗？'},
   {speaker:'Vitra',mood:'happy',text:'那我愿意试试。我努力一下吧！'},
   {speaker:'player',text:'不要忘记下次的复诊时间。'}
  ],
  suppressant:[
   {speaker:'player',text:'这瓶药会降低石化能力，从根源上减少石化发生的可能性，同时缓解紧张。'},
   {speaker:'Vitra',mood:'worried',text:'希望这次能通过公司的评估。'},
   {speaker:'Vitra',mood:'neutral',text:'听起来不错。'},
   {speaker:'Vitra',mood:'happy',text:'希望它能有用……'},
   {speaker:'player',text:'不要忘记下次的复诊时间。'}
  ]
 },
 plans:{stabilizer:'预计改善能力控制，保留能力。',suppressant:'预计降低能力强度。'}
};
;
/* patient-report.js */
// 屏幕、纸质报告和背包共用一个数据来源，治疗方案只读取实际选择。
window.PatientReport=(()=>{
 const id='vitra_report';
 // 两名患者的症状录入共用同一段键击节奏。
 function typeSymptoms(line){
  const text=line.textContent;
  const duration=18*62; // Nox 的 19 次键击，首末键之间的时长。
  const strokes=Array.from(text);
  const interval=duration/Math.max(1,strokes.length-1);
  let beat=0;
  line.textContent='';
  function tick(){
   if(!line.isConnected||line.closest('[hidden]')){line.textContent=text;return}
   beat++;
   line.textContent=strokes.slice(0,beat).join('');
   ClinicFoley.play('key',.43);
   if(beat<strokes.length)GameClock.setTimeout(tick,interval);
  }
  GameClock.setTimeout(tick,60);
 }
 function visit({name,species,portrait,time=VisitRecords.dates[1],timeLabel='日期',symptoms,sections=[]}){
  const page=document.createElement('article');page.className='visit-note';
  page.innerHTML='<header class="visit-heading"><h1>病历</h1><div><span></span><time></time></div></header><div class="visit-body"><figure class="visit-patient"><div><img></div><figcaption><strong></strong><span></span></figcaption></figure><div class="visit-details"></div></div><footer class="visit-sign"><span>记录药剂师</span><b></b></footer>';
  page.querySelector('.visit-heading span').textContent=timeLabel;
  page.querySelector('time').textContent=time;
  const img=page.querySelector('.visit-patient img');img.src=portrait;img.alt=name;
  page.querySelector('figcaption strong').textContent=name;
  page.querySelector('figcaption span').textContent=species;
  page.querySelector('.visit-sign b').textContent=GameState.pharmacistName||'药剂师';
  for(const row of [{title:'症状记录',text:symptoms,cls:'symptoms-line'},...sections]){
   const section=document.createElement('section'),h=document.createElement('h2'),body=document.createElement(row.quote?'blockquote':'p');
   h.textContent=row.title;body.textContent=row.text;body.className=row.cls||'';section.append(h);
   if(/既往.*记录/.test(row.title)){section.classList.add('visit-history');for(const text of (Array.isArray(row.text)?row.text:String(row.text).split(/\n|；/))){const entry=document.createElement('p');entry.textContent=text;section.append(entry)}}else section.append(body);
   page.querySelector('.visit-details').append(section);
  }
  return page;
 }
 function intake(){return visit({name:'Vitra',species:'美杜莎',portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:'非自主石化；事故后精神紧张。',sections:[
  {title:'发作经过',text:'上周产品展示时护目镜开裂，与同事对视后使对方石化。同事现已恢复。'},
  {title:'患者自述',text:'“我一想到会石化别人就好紧张”',quote:true}
 ]})}
 function create(){
  const medicine=GameState.selectedMedicine;
  if(!medicine||!FollowupScript.plans[medicine.id])throw Error('病历需要本次接诊的药剂选择');
  const page=visit({name:'Vitra',species:'美杜莎',portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:'非自主石化；事故后精神紧张。',sections:[
   {title:'主诉',text:'工作中难以控制石化能力，曾意外石化同事。'},
   {title:'处方',text:GameState.sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')},
   {title:'治疗方案',text:FollowupScript.plans[medicine.id]},
   {title:'官方和谐指数',text:String(GameState.sample.harmony)+' / 100'}
  ]});page.classList.add('treatment-note');return page;
 }
 function item(){return {id,name:'Vitra 的诊疗记录',icon:'assets/report-icon.svg',inspect:()=>InventoryUI.readReport()}}
 return {id,visit,intake,create,item,typeSymptoms};
})();
;
/* ui.js */
window.UI={
 modal:document.querySelector('#modal'),queue:[],returnFocus:null,
 open(title,content){this.returnFocus=document.activeElement;document.querySelector('#modal-title').textContent=title;const body=document.querySelector('#modal-body');body.replaceChildren();if(typeof content==='string')body.textContent=content;else body.append(content);if(!this.modal.open)this.modal.showModal();window.SceneMotion?.enter(this.modal)},
 close(){if(!this.modal.open)return;if(window.SceneMotion)SceneMotion.change(this.modal,()=>this.modal.close());else this.modal.close()},
 system(text){if(!StoryPrompt.active)return StoryPrompt.show([text])},
 dialogue(lines){this.queue=[...lines];this.next()},
 next(){const row=this.queue.shift();document.querySelector('#dialogue').hidden=!row;if(row){document.querySelector('#speaker').textContent=row.speaker||'内心';document.querySelector('#line').textContent=row.text}},
 openInventory(){const box=document.createElement('div');box.id='inventory';this.open('帆布包 · 随身物品',box);this.renderInventory()},
 renderInventory(){const el=document.querySelector('#inventory');if(!el)return;el.replaceChildren();if(!GameState.inventory.length){const s=document.createElement('span');s.className='muted';s.textContent='物品栏为空';el.append(s)}for(const item of GameState.inventory){const b=document.createElement('button');b.className='inventory-item';const icon=document.createElement('img');icon.src=item.icon||'assets/guide-icon.svg';icon.alt='';const label=document.createElement('span');label.textContent=item.name;b.append(icon,label);b.onclick=()=>{if(item.inspect){item.inspect();return}const box=document.createElement('div');const p=document.createElement('p');p.textContent=item.description||'暂无说明';box.append(p);if(item.image){const img=new Image();img.src=item.image;img.alt=item.name;box.append(img)}if(item.use){const use=document.createElement('button');use.textContent='使用';use.onclick=()=>item.use(GameState,UI);box.append(use)}this.open(item.name,box)};el.append(b)}}
};
document.querySelector('#close-modal').onclick=()=>UI.close();UI.modal.addEventListener('close',()=>!document.querySelector('main').inert&&UI.returnFocus?.focus());document.querySelector('#dialogue-next').onclick=()=>UI.next();

document.querySelector('#inventory-bag').onclick=()=>{if(!StoryPrompt.active&&!window.NameEntry?.active&&!window.Encounter?.active&&(GameState.mode==='explore'||GameState.inventory.length))UI.openInventory()};
;
/* motion.js */
// 快照共享一次解析的样式，在 Shadow DOM 内保留选择器及阅读位置。
// 无须逐元素复制数百个 computedStyle，也不会产生重复 ID 或参与交互。
window.SceneMotion=(()=>{
 const duration=600,snapshots=new WeakMap(),entrances=new WeakMap(),exits=new WeakMap();let styles=null;
 const uiDuration=element=>element.matches('#modal,#inventory-reader,#inventory-panel,#scene-task,#item-notice,.bench-body')?170:duration;
 function snapshotStyles(){
  if(styles)return styles;
  styles=new CSSStyleSheet();
  const rules=[...document.styleSheets].flatMap(sheet=>{try{return [...sheet.cssRules].map(rule=>rule.cssText)}catch{return []}});
  styles.replaceSync(rules.join('\n')+'\n*{animation:none!important;transition:none!important;caret-color:transparent!important}');
  return styles;
 }
 function change(element,update,{zIndex=60}={}){
  snapshots.get(element)?.remove();
  if(element.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches){update();return}
  const rect=element.getBoundingClientRect(),copy=element.cloneNode(true);
  let opacity=1;
  // 特写尚在进入时点击附件，也按当前可见程度保留旧画面，不能突然亮到 100%。
  for(let node=element;node&&node!==document.documentElement;node=node.parentElement)opacity*=Number(getComputedStyle(node).opacity);
  const sources=[element,...element.querySelectorAll('*')],targets=[copy,...copy.querySelectorAll('*')];
  // cloneNode 不复制 canvas 像素，必须在快照入场前同步绘制已完成的人物帧。
  sources.forEach((node,i)=>{if(node instanceof HTMLCanvasElement)targets[i].getContext('2d').drawImage(node,0,0)});
  const scrolls=sources.map((node,i)=>({node:targets[i],top:node.scrollTop,left:node.scrollLeft})).filter(s=>s.top||s.left);
  copy.querySelectorAll('[data-no-snapshot]').forEach(node=>node.remove());
  const host=document.createElement('div');host.className='scene-snapshot';host.inert=true;host.setAttribute('aria-hidden','true');
  Object.assign(host.style,{position:'fixed',inset:'0',zIndex:String(zIndex),pointerEvents:'none',contain:'layout style paint',willChange:'opacity'});
  const shadow=host.attachShadow({mode:'open'});shadow.adoptedStyleSheets=[snapshotStyles()];
  // 父层空壳只保留 data-view、容器选择器与继承字体，不改变布局。
  let branch=copy;
  for(let parent=element.parentElement;parent&&parent!==document.documentElement;parent=parent.parentElement){
   const shell=parent.cloneNode(false);shell.removeAttribute('hidden');shell.style.display='contents';shell.append(branch);branch=shell;
  }
  Object.assign(copy.style,{position:'fixed',left:rect.left+'px',top:rect.top+'px',right:'auto',bottom:'auto',width:rect.width+'px',height:rect.height+'px',maxWidth:'none',maxHeight:'none',transform:'none',translate:'none',scale:'none',margin:'0',opacity,pointerEvents:'none'});
  shadow.append(branch);document.body.append(host);scrolls.forEach(s=>{s.node.scrollTop=s.top;s.node.scrollLeft=s.left});
  snapshots.set(element,host);update();
  GameClock.animate(host,[{opacity:1},{opacity:0}],{duration:uiDuration(element),easing:'ease-in-out'}).finished.then(()=>host.remove(),()=>host.remove());
 }
 function enter(element){
  exits.get(element)?.cancel();exits.delete(element);
  entrances.get(element)?.cancel();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const previous=element.style.willChange;element.style.willChange='opacity';
   const animation=GameClock.animate(element,[{opacity:0},{opacity:1}],{duration:uiDuration(element),easing:'ease-in-out'});entrances.set(element,animation);
   const release=()=>{if(entrances.get(element)===animation)element.style.willChange=previous};animation.finished.then(release,release);
  }
 }
 async function exit(element,hide){
  const opacity=Number(getComputedStyle(element).opacity);
  entrances.get(element)?.cancel();exits.get(element)?.cancel();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){hide();return}
  const animation=GameClock.animate(element,[{opacity},{opacity:0}],{duration:uiDuration(element),easing:'ease-in-out',fill:'forwards'});
  exits.set(element,animation);
  try{await animation.finished;if(exits.get(element)===animation){hide();exits.delete(element);animation.cancel()}}catch{}
 }

 // Tutorials pause simulation only after their underlying scene is fully visible.
 function finishEnter(element){const animation=entrances.get(element);if(animation&&animation.playState!=='finished'&&animation.playState!=='idle')animation.finish()}
 return {duration,change,enter,exit,finishEnter};
})();
;
/* audio-settings.js */
window.ChapterAudio=(()=>{
 const values={music:1,sfx:1};for(const key of Object.keys(values)){try{const raw=localStorage.getItem('crock.volume.'+key);if(raw!==null&&Number.isFinite(Number(raw)))values[key]=Math.max(0,Math.min(1,Number(raw)))}catch{}}
 function set(key,value){values[key]=value;try{localStorage.setItem('crock.volume.'+key,value)}catch{}window.dispatchEvent(new Event('volume:'+key));if(key==='music'&&window.ChapterMusic)ChapterMusic.setMuted(value===0)}
 return {set,level:key=>values[key]};
})();
;
/* hint-text.js */
// 只标记操作关键词，保留原文及阅读顺序；不将文案作为 HTML 执行。
window.HintText = (() => {
 const actions=['药剂分析仪','直接点击药剂','电脑','配药柜','打印机','档案柜','台灯','查看邮件','新邮件','现行调适指南','药剂登记表','药方','物品栏','接诊病人','阅读附件','点击附件','空白处','返回门诊'];
 function render(element,text,terms=actions){
  const words=[...new Set(terms)].filter(Boolean).sort((a,b)=>b.length-a.length);
  const fragment=document.createDocumentFragment();let cursor=0;
  while(cursor<text.length){
   let start=text.length,word='';
   for(const term of words){const found=text.indexOf(term,cursor);if(found>=0&&found<start){start=found;word=term}}
   fragment.append(document.createTextNode(text.slice(cursor,start)));
   if(!word)break;
   const mark=document.createElement('strong');mark.className='hint-emphasis';mark.textContent=word;fragment.append(mark);cursor=start+word.length;
  }
  element.replaceChildren(fragment);
 }
 function savedPrompt(text){return text.replace(/点击(?:左侧|右侧)(?:的)?配药柜/g,'点击配药柜').replace('查看台灯旁的实验记录','查看实验记录').replace('查看档案柜中的实验报告。','翻开桌上的「000」病历本，查看实验报告。')}
 return {render,savedPrompt};
})();
;
/* sound-design.js */
// 短音效按 50ms 内的有效响度统一校准，避免只比较整段含静音的平均值。
window.ClinicSoundDesign=(()=>{
 const durations={drop:.18,mail:.36,knock:.24,wheel:.19,printer:1.45,analyzer:1.22,unlock:.31};
 function create(context,kind){
  const rate=context.sampleRate,duration=durations[kind],buffer=context.createBuffer(1,Math.ceil(rate*duration),rate),out=buffer.getChannelData(0);
  let seed=419,noise=0,x1=0,x2=0,y1=0,y2=0;
  const w=2*Math.PI*700/rate,alpha=Math.sin(w)/(2*.7),a0=1+alpha,b0=alpha/a0,b2=-alpha/a0,a1=-2*Math.cos(w)/a0,a2=(1-alpha)/a0;
  for(let i=0;i<out.length;i++){
   const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const random=seed/4294967296*2-1;
   if(kind==='drop'){
    const phase=2*Math.PI*(390*t+4400*t*t);
    out[i]=Math.min(1,t/.005)*Math.exp(-t*32)*(Math.sin(phase)+.16*Math.sin(phase*2.03)+.12*random*Math.exp(-t*130));
   }else if(kind==='mail'){
    for(const [start,hz] of [[0,660],[.12,880]]){const d=t-start;if(d>=0&&d<.2){const envelope=d<.012?d/.012:Math.exp(-Math.log(55)*(d-.012)/.178)*Math.min(1,(.2-d)/.01);out[i]+=Math.sin(2*Math.PI*hz*d)*envelope}}
   }else if(kind==='knock'){
    noise=noise*.32+random*.68;
    const body=.56*Math.sin(2*Math.PI*174*t)*Math.exp(-t*32)+.24*Math.sin(2*Math.PI*391*t)*Math.exp(-t*48)+.1*Math.sin(2*Math.PI*687*t)*Math.exp(-t*65);
    out[i]=(body+noise*.65*Math.exp(-t*170))*Math.min(1,t/.0025);
   }else if(kind==='wheel'){
    noise=noise*.2+random*.8;const d=t-.105;
    const slide=noise*.1*Math.sin(Math.PI*Math.min(1,t/.13))**2;
    const click=d<0?0:(.5*Math.sin(2*Math.PI*1370*d)+.22*Math.sin(2*Math.PI*2793*d)+noise*.75)*Math.exp(-d*125);
    out[i]=(slide+click)*.5;
   }else if(kind==='analyzer'){
    // A rotor accelerating under a short, higher scan tone.
    const phase=2*Math.PI*(92*t+55*t*t),spin=Math.max(0,Math.min(1,t/.12,(1.1-t)/.28));
    noise=noise*.86+random*.14;
    out[i]=spin*(.38*Math.sin(phase)+.18*Math.sin(2*phase)+.14*noise)*(.8+.2*Math.sin(42*t));
    const d=t-.89;
    if(d>0)out[i]+=.36*Math.sin(2*Math.PI*928*d)*Math.min(1,d/.01)*Math.exp(-14*d);
   }else if(kind==='printer'){
    const input=random*(.35+.65*Math.sin(t*18)**2),filtered=b0*input+b2*x2-a1*y1-a2*y2;
    x2=x1;x1=input;y2=y1;y1=filtered;
    const motor=.28*Math.sin(2*Math.PI*115*t)+.16*Math.sin(2*Math.PI*230*t)+.07*Math.sin(2*Math.PI*460*t);
    const feed=.6+.4*Math.sin(t*15)**2;
    out[i]=(motor*feed+filtered*.4)*Math.max(0,Math.min(1,t/.06,(duration-t)/.18));
   }else if(kind==='unlock'){
    noise=noise*.18+random*.82;
    for(const hit of [{at:0,amp:.48},{at:.052,amp:1}]){const d=t-hit.at;if(d>=0)out[i]+=hit.amp*(noise*.6*Math.exp(-d*125)+.28*Math.sin(2*Math.PI*960*d)*Math.exp(-d*48)+.16*Math.sin(2*Math.PI*2377*d)*Math.exp(-d*65)+.2*Math.sin(2*Math.PI*185*d)*Math.exp(-d*70))}
   }
  }
  function measure(){const span=Math.ceil(rate*.05);let energy=0,max=0,peak=0;for(let i=0;i<out.length;i++){energy+=out[i]**2;if(i>=span)energy-=out[i-span]**2;max=Math.max(max,energy/span);peak=Math.max(peak,Math.abs(out[i]))}return {peak,rms50:Math.sqrt(max)}}
  const before=measure(),gain=.055/Math.max(.0001,before.rms50);
  for(let i=0;i<out.length;i++){
   let sample=out[i]*gain;
   // 只柔化最尖锐的撞击瞬态，保留木门、棘爪和金属锁舌的材质。
   if(Math.abs(sample)>.13)sample=Math.sign(sample)*(.13+.05*Math.tanh((Math.abs(sample)-.13)/.05));
   out[i]=sample*Math.min(1,i/(rate*.001),(out.length-1-i)/(rate*.004));
  }
  return {buffer,kind,duration,...measure()};
 }
 return {create,kinds:Object.keys(durations)};
})();
;
/* story-ui.js */
// 连续提示使用原烟雾轮廓，只切换正文；常驻 HUD 独立于提示定位。
window.StoryPrompt = (() => {
 const dialog=document.createElement('dialog');dialog.id='story-prompt';
 dialog.innerHTML='<button class="smoke-card" type="button" aria-label="继续"><span class="smoke-copy" aria-live="polite"></span><small>点击继续 ▸</small></button>';
 document.body.append(dialog);
 const card=dialog.querySelector('button'),copy=dialog.querySelector('.smoke-copy');
 let pages=[],index=0,busy=false,done=null,previousFocus=null,anchor=null;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function size(){
  const css=getComputedStyle(card),small=card.querySelector('small');
  const contentHeight=copy.scrollHeight+small.offsetHeight+parseFloat(css.rowGap);
  const byPatient=dialog.dataset.placement==='patient';
  const padding=innerHeight<600?28:38;
  card.style.paddingBlock=padding+'px';
  card.style.height=Math.ceil(contentHeight+padding*2+parseFloat(css.borderTopWidth)+parseFloat(css.borderBottomWidth))+'px';
  if(anchor){const target=document.querySelector(anchor);if(target){const r=target.getBoundingClientRect();dialog.style.top=Math.max(4,r.top-card.offsetHeight-(byPatient?5:18))+'px'}}
 }
 async function display(first=false){
  busy=true;card.disabled=true;const page=pages[index];HintText.render(copy,page.text,page.emphasis);dialog.dataset.page=String(index);dialog.dataset.kind=/已解锁|已收入|已放入|获得|已收好/.test(page.text)?'reward':/失败|错误|不符|不能/.test(page.text)?'error':'instruction';size();
  window.dispatchEvent(new CustomEvent('story:prompt',{detail:{text:page.text,index}}));page.onEnter?.();
  if(first&&!reduced())await GameClock.animate(card,[{opacity:0},{opacity:1}],{duration:140,easing:'ease-in-out'}).finished;
  // 连续正文切换不动画，但仍确保获得提示已绘制后再发放物品。
  await GameClock.wait(first?10:80);page.onShown?.();busy=false;card.disabled=false;
  if(!GameClock.paused)card.focus({preventScroll:true});
 }
 function show(entries,options={}){
  if(dialog.open)throw Error('系统提示不可重叠');
  pages=entries.map(p=>typeof p==='string'?{text:p}:p);index=0;previousFocus=document.activeElement;
  const patient=document.querySelector('#vitra-seated');
  anchor=null;
  const visiblePatient=[patient,document.querySelector('.ch2-ghost')].some(el=>el&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  dialog.dataset.placement=options.placement==='top'?'top':visiblePatient&&!options.center?'patient':'center';dialog.style.removeProperty('top');
  dialog.showModal();window.GameMenu?.sync();window.dispatchEvent(new Event('statechange'));display(true);
  return new Promise(resolve=>{done=resolve});
 }
 async function next(){
  if(busy||!dialog.open||GameClock.paused)return;
  pages[index].onLeave?.();
  if(index+1<pages.length){index++;display(false);return}
  busy=true;card.disabled=true;
  if(!reduced()){await GameClock.animate(card,[{opacity:1},{opacity:0}],{duration:120,easing:'ease-in-out',fill:'forwards'}).finished;await GameClock.wait(10)}
  dialog.close();
  card.getAnimations().forEach(animation=>animation.cancel());window.GameMenu?.sync();window.InventoryGuidance?.sync();busy=false;const resolve=done;done=null;
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});window.dispatchEvent(new Event('statechange'));resolve?.();
 }
 card.onclick=next;dialog.addEventListener('cancel',e=>e.preventDefault());
 new ResizeObserver(size).observe(copy);window.addEventListener('resize',size);
 return {show,next,get active(){return dialog.open},get busy(){return busy},get text(){return copy.textContent}};
})();

// 音乐与音效共用音频时钟；第二章教程只暂停操作，保留配乐时钟。
window.ClinicAudio=(()=>{
 let context=null;
 function syncContext(){if(!context)return;if(GameClock.musicPaused||document.hidden){if(context.state==='running')context.suspend().catch(()=>{})}else if(context.state==='suspended')context.resume().catch(()=>{})}
 function unlock(){try{if(!context){context=new (window.AudioContext||window.webkitAudioContext)();window.dispatchEvent(new CustomEvent('clinic:audio-ready',{detail:{context}}))}syncContext()}catch{}}
 function effect(duration,delay=0){window.dispatchEvent(new CustomEvent('clinic:sfx',{detail:{duration,delay}}))}
 document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});
 window.addEventListener('game:pause',syncContext);document.addEventListener('visibilitychange',syncContext);
 // 每种声音只合成一次，使用同一响度标准，音效出现时让配乐轻轻让位。
 const soundBuffers=new Map();
 async function play(kind,volume=1,delay=0){
  if(window.Chapter3?.inFourthChapter&&!['drop','mail','printer','analyzer'].includes(kind))return;unlock();if(!context||GameClock.paused||document.hidden)return;
  if(context.state==='suspended'){try{await context.resume()}catch{return}}
  if(context.state!=='running')return;
  let sound=soundBuffers.get(kind);if(!sound){sound=ClinicSoundDesign.create(context,kind);soundBuffers.set(kind,sound)}
  effect(sound.duration,delay);
  const source=context.createBufferSource(),gain=context.createGain();source.buffer=sound.buffer;gain.gain.value=volume*ChapterAudio.level('sfx');
  source.connect(gain);gain.connect(context.destination);source.onended=()=>{source.disconnect();gain.disconnect()};source.start(context.currentTime+delay);
 }
 function mail(){play('mail')}
 function knock(){[0,.38,.79].forEach((delay,index)=>play('knock',index===1?.85:.9,delay))}
 function wheel(){play('wheel',.9)}
 function printer(){return play('printer',1.1)}
 function unlockChime(){play('unlock',.95)}

 function tone(frequency,end,seconds,kind='sine'){
  if(window.Chapter3?.inFourthChapter)return;unlock();if(!context)return;const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime;
  osc.type=kind;osc.frequency.setValueAtTime(frequency,t);osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
  gain.gain.setValueAtTime(.05*ChapterAudio.level('sfx'),t);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  osc.connect(gain);gain.connect(context.destination);osc.onended=()=>{osc.disconnect();gain.disconnect()};osc.start();osc.stop(t+seconds);
 }
 function burn(){if(window.Chapter3?.inFourthChapter)return null;unlock();if(!context)return null;const osc=context.createOscillator(),gain=context.createGain();osc.type='triangle';osc.frequency.value=72;gain.gain.value=.025*ChapterAudio.level('sfx');osc.connect(gain);gain.connect(context.destination);osc.start();return {stop(){osc.stop();osc.disconnect();gain.disconnect()}}}
 return {burn,drop:()=>play('drop',.76),crystal:()=>tone(780,1120,.13),flow:()=>tone(270,580,.32,'triangle'),mail,knock,wheel,printer,analyzer:()=>play('analyzer'),unlock:unlockChime,start:unlock,get context(){return context}};
})();
;
/* chapter-music.js */
// 原创第一章配乐《小镇诊所的一天》。同一拍速、同一调性家族，按小节换编配。
// 乐谱与音色也供离线试听使用；不依赖下载、压缩音频解码或外部音乐服务。
window.CrockScore = (() => {
 const tempo=96, beat=60/tempo, barSeconds=beat*4, level=1.12;
 const harmony=[
  [38,50,57,61,66], [35,47,54,57,62], [31,50,55,59,66], [33,49,55,57,64],
  [38,50,57,61,66], [30,49,54,57,64], [31,50,55,59,62], [33,49,55,57,64],
  [35,47,54,57,62], [30,49,54,57,64], [31,50,55,59,66], [28,50,55,59,64],
  [31,50,55,59,62], [33,50,55,57,64], [33,49,55,57,64], [38,50,57,61,66]
 ];
 // [拍位, MIDI 音高, 时值]；留出呼吸，避免持续高频叮响。
 const melody=[
  [[0,74,.7],[1,78,.45],[1.5,81,.8],[3,78,.6]],
  [[.5,78,.45],[1,76,.5],[2,74,1.25]],
  [[0,74,.7],[1,71,.45],[1.5,74,.65],[2.5,78,.9]],
  [[0,76,.7],[1.5,73,.5],[2.5,69,.9]],
  [[0,74,.45],[.5,78,.5],[1.5,81,.9],[3,83,.5]],
  [[0,81,.85],[1.5,78,.55],[2.5,76,.9]],
  [[0,74,.7],[1,71,.45],[2,74,.5],[3,78,.45]],
  [[0,76,1.1],[2,73,.5],[3,69,.45]],
  [[.5,78,.5],[1.5,81,.75],[3,78,.5]],
  [[0,76,.7],[1.5,73,.55],[2.5,69,.9]],
  [[0,71,.5],[.5,74,.7],[2,78,1.15]],
  [[0,76,.7],[1,74,.45],[2,71,1.3]],
  [[0,74,.5],[1,78,.7],[2.5,79,.7]],
  [[0,78,.6],[1,76,.5],[2,74,1.05]],
  [[0,73,.7],[1.5,71,.45],[2.5,73,.7]],
  [[0,74,2.1]]
 ];
 const mystery=[
  [[.5,71,.5],[1.5,74,.45],[3,78,.5]], [[0,74,.5],[1,71,.5],[2.5,69,.8]],
  [[0,71,.4],[1.5,74,.4],[2.5,78,.7]], [[.5,76,.55],[2,73,.6]],
  [[0,74,.5],[1.5,78,.45],[3,81,.55]], [[.5,78,.6],[2,73,.65]],
  [[.5,74,.5],[1.5,71,.4],[3,67,.6]], [[0,69,.5],[1.5,73,.5],[3,76,.45]],
  [[0,78,.4],[1.5,74,.55],[3,71,.5]], [[.5,73,.45],[2,76,.7]],
  [[0,71,.5],[1.5,74,.5],[3,78,.4]], [[.5,76,.5],[2,71,.85]],
  [[0,74,.45],[1.5,71,.6]], [[.5,74,.5],[2,76,.65]],
  [[0,73,.55],[1.5,76,.55],[3,73,.45]], [[0,74,1.7]]
 ];
 const moods=['clinic','consultation','puzzle','discovery','exploration','basement','terminal','memory'];
 function events(mood,bar){
  const i=((bar%16)+16)%16, cycle=Math.floor(bar/16), chord=[...harmony[i]], out=[];
  const puzzle=mood==='puzzle', quiet=mood==='consultation', discovery=mood==='discovery';
  // 解谜使用相对小调色彩，结尾仍回到温暖的大调，不加入惊吓音效。
  if(puzzle&&[0,4,15].includes(i))chord.splice(0,5,35,47,54,57,62);
  const note=(at,pitch,length,instrument,volume,pan=0)=>out.push({at:at*beat,pitch,length:length*beat,instrument,volume,pan});
  // 地下病历室《墙后的回声》。两遍共 80 秒，持续低音下藏着下行的半音和远近两次敲击。
  if(mood==='basement'){
   const answer=cycle%2, root=[33,33,32,33,33,29,32,33][Math.floor(i/2)];
   note(0,root,4.6,'bow',.073,-.09);
   note(.12,root+12,4.1,'bow',.031,.15);
   if(i%4!==3)note(.58,[52,51,46,52][Math.floor(i/4)],4.4,'swell',.023,i%2?.38:-.32);
   const pulse=[.26,1.35,.04,2.5,.78,.16,1.88,.35][i%8];
   if(![3,7,12,15].includes(i)){
    note(pulse,39,.72,'knock',.092,-.08);
    note(pulse+.43,36,.63,'knock',.051,.1);
   }
   const echo={0:69,2:68,5:63,6:62,9:57,11:58,14:56}[i];
   if(echo){
    const at=i%2?.45:1.6,pitch=echo-(answer?12:0);
    note(at,pitch,3.4,'rail',.04,-.34);
    note(at+.71,pitch-.18,2.9,'rail',.014,.49);
   }
   if([3,10,15].includes(i))note(.05,answer?57:58,4.8,'swell',.029,.33);
   return out;
  }
  if(['terminal','memory'].includes(mood)){
   const low=mood==='terminal'?31:[35,31,38,33][Math.floor(i/4)];
   note(0,low,4,'pad',mood==='terminal'?.037:.057,-.2);
   note(0,low+12,3.85,'pad',.022,.2);
   // 给小音箱保留中音区旋律，终端对白时让出人声空间。
   if(mood==='terminal')note(.65,[62,59,57,54][i%4],1.85,'felt',.059,.08);
   if(mood==='memory'&&i%2===0)note(.25,[71,69,66,64][i/2%4],2.3,'felt',.082,-.08);
   if(i%4===0)note(2,[71,66,69,62][Math.floor(i/4)],2.1,'bell',mood==='terminal'?.035:.02,.2);
   if(mood==='terminal'&&i%2===0)note(1,low+1,.4,'bass',.06,-.1);
   if(mood==='memory'&&i%2===1)note(1.5,[66,62,59,61][Math.floor(i/2)%4],1.3,'felt',.074,0);
   return out;
  }
  if(mood==='exploration'){
   const roots=[35,35,31,33],low=roots[Math.floor(i/4)];
   note(0,low,4,'pad',.055,-.2);note(0,low+7,3.8,'pad',.025,.25);
   if(i%2===0)note(1.5,[71,69,66,73][i/2%4],2.2,'bell',.045,.35);
   if(i%4===3)note(2,low+12,1.7,'flute',.045,-.3);
   return out;
  }
  const swing=at=>at%1===.5?at+.055:at;
  note(0,chord[0],1.5,'bass',quiet?.14:.18,-.1);
  if(!discovery)note(2,chord[0]+(puzzle?12:7),1.2,'bass',quiet?.10:.13,.05);
  chord.slice(1).forEach((p,n)=>note(0,p,3.5,'pad',puzzle?.013:quiet?.023:.019,(n-1.5)*.18));
  const pattern=puzzle?[0,2,1,3,1,2]:[0,2,1,3];
  const positions=puzzle?[.5,1,1.5,2.5,3,3.5]:[.5,1.5,2.5,3.5];
  positions.forEach((at,n)=>note(swing(at),chord[1+pattern[n]]+(puzzle?12:0),.55,'pluck',puzzle?.082:quiet?.044:.065,n%2?.28:-.28));
  const line=puzzle?mystery[i]:melody[i];
  line.forEach(([at,p,length],n)=>{
   // 每两遍换一个温柔的回应声部；旋律保留，减少长时间聆听的机械感。
   const instrument=quiet?'flute':discovery?'bell':cycle%2?'felt':'mallet';
   const volume=quiet?.075:discovery?.078:puzzle?.105:.115;
   note(swing(at),quiet?p-12:p,length,instrument,volume,-.12);
   if(!quiet&&!puzzle&&!discovery&&cycle%2&&n===0&&i%4===2)note(at+.5,p-12,.7,'flute',.035,.3);
  });
  if(!quiet&&!puzzle&&i%4===0)note(3.5,chord[4]+12,1.1,'bell',discovery?.045:.027,.35);
  if(!discovery&&!quiet){
   [0,2].forEach(at=>note(at,0,.18,'tap',puzzle?.025:.042));
   if(!puzzle)[.5,1.5,2.5,3.5].forEach(at=>note(swing(at),0,.16,'brush',.025,.25));
  }
  return out;
 }
 function createRack(context,destination){
  let active=0;
  const noise=context.createBuffer(1,Math.ceil(context.sampleRate*.2),context.sampleRate), samples=noise.getChannelData(0);
  let seed=1173,soft=0;for(let i=0;i<samples.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;soft=soft*.45+(seed/4294967296*2-1)*.55;samples[i]=soft}
  function play(event,start){
   const {instrument,pitch,length,volume,pan}=event, frequency=440*2**((pitch-69)/12);
   const voices=[],nodes=[],output=context.createGain();output.gain.value=volume;nodes.push(output);
   const panner=context.createStereoPanner();panner.pan.value=pan;output.connect(panner);panner.connect(destination);nodes.push(panner);active++;
   let end=start;
   function partial(mult,amp,duration,attack=.006,type='sine',sustain=false){
    const oscillator=context.createOscillator(),env=context.createGain();oscillator.type=type;oscillator.frequency.value=frequency*mult;
    const stop=start+duration;env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(amp,start+attack);
    if(sustain){env.gain.setValueAtTime(amp*.7,Math.max(start+attack,stop-.24));env.gain.linearRampToValueAtTime(0,stop)}
    else {env.gain.exponentialRampToValueAtTime(.0001,stop-.015);env.gain.linearRampToValueAtTime(0,stop)}
    oscillator.connect(env);env.connect(output);oscillator.start(start);oscillator.stop(stop);voices.push(oscillator);nodes.push(env);end=Math.max(end,stop);
   }
   if(instrument==='bow'||instrument==='swell'){
    const swell=instrument==='swell',attack=swell?length*.65:.46;
    // Long overlapping tails and slow detuning keep the room alive between knocks.
    partial(1,.62,length,attack,'triangle',true);
    partial(1.008,.38,length,attack,'sine',true);
    partial(2.003,.21,length,attack,'sine',true);
    if(swell)voices.forEach((voice,i)=>{
     voice.frequency.setValueAtTime(voice.frequency.value,start);
     voice.frequency.exponentialRampToValueAtTime(frequency*[.949,1.015,1.92][i],start+length);
    });
   }else if(instrument==='knock'){
    partial(1,.75,length,.012);partial(2.04,.34,length*.86,.009);
    for(const v of voices){
     const f=v.frequency.value;v.frequency.setValueAtTime(f*1.52,start);
     v.frequency.exponentialRampToValueAtTime(f,start+.126);
    }
   }else if(instrument==='rail'){
    partial(1,.72,length,.015);partial(1.013,.31,length*.84,.02);
    partial(2.67,.18,length*.47,.009);partial(4.23,.06,.29,.005);
   }else if(instrument==='brush'){
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),env=context.createGain();source.buffer=noise;filter.type='bandpass';filter.frequency.value=1850;filter.Q.value=.6;
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(.6,start+.008);env.gain.exponentialRampToValueAtTime(.0001,start+.11);source.connect(filter);filter.connect(env);env.connect(output);source.start(start);source.stop(start+.12);voices.push(source);nodes.push(filter,env);end=start+.12;
   }else if(instrument==='tap'){
    partial(1,.65,.13,.003);voices[0].frequency.setValueAtTime(145,start);voices[0].frequency.exponentialRampToValueAtTime(65,start+.09);
   }else if(instrument==='bass'){
    partial(1,.75,length+.12,.012);partial(2,.12,length*.7,.009);
   }else if(instrument==='pad'){
    partial(1,.85,length+.42,.24,'sine',true);partial(2,.15,length+.42,.27,'sine',true);
   }else if(instrument==='flute'){
    partial(1,.8,length+.2,.04,'sine',true);partial(2,.07,length+.15,.045,'sine',true);
   }else if(instrument==='bell'){
    partial(1,.7,length+1.2,.009);partial(2,.17,.7,.008);partial(3,.035,.32,.006);
   }else if(instrument==='pluck'){
    partial(1,.72,length+.16,.008);partial(2,.13,.2,.006);partial(3,.04,.12,.005);
   }else{
    partial(1,.8,length+.42,.008);partial(2,instrument==='felt'?.14:.24,.26,.006);partial(4,.035,.13,.005);
   }
   let remaining=voices.length;for(const source of voices)source.onended=()=>{source.disconnect();if(--remaining===0){nodes.forEach(node=>node.disconnect());active--}};
   return end;
  }
  return {play,get active(){return active}};
 }
 return {tempo,beat,barSeconds,level,moods,events,createRack};
})();

window.ChapterMusic = (() => {
 let context,mix,duckGain,volumeGain,timer,started=false,ended=false,muted=false;
 let nextBar=0,nextTime=0,current='clinic',wanted='clinic',duckUntil=0,scheduled=0;
 const history=[],tracks=new Map(),crossfadeSeconds=.65;
 let transition=null;
 try{muted=localStorage.getItem('crock.music.muted')==='true'}catch{}
 function musicLevel(){return muted||document.body.classList.contains('history-showing')?0:CrockScore.level*ChapterAudio.level('music')}
 function syncVolume(){if(volumeGain&&!ended){const now=context.currentTime;volumeGain.gain.cancelScheduledValues(now);volumeGain.gain.setTargetAtTime(musicLevel(),now,.035)}}
 window.addEventListener('history:sound',syncVolume);window.addEventListener('chapter:audio-mode',syncVolume);
 function hold(param,time){if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(time);else{const value=param.value;param.cancelScheduledValues(time);param.setValueAtTime(value,time)}}
 function chooseMood(){
  const state=window.GameState,stage=state?.stage;
  // A map visit keeps the story checkpoint unchanged. Score the room on screen.
  const visit=window.ClinicMap?.visiting;
  if(visit){wanted=visit==='basement'?'basement':visit==='clinic'?'consultation':'exploration';return}
  if(window.Chapter3?.active){
   const step=Chapter3.step;
   if(step.startsWith('c4-')){
    const part=step.slice(3);
    if(['recognition','permission','scan','welcome','desktop','faces','inherit','investigation','revoked'].includes(part))wanted='terminal';
    else if(['memory','mailRecall','evidenceFlash','realization','careerMail','resign'].includes(part))wanted='memory';
    else if(part==='newClinic'||part==='final'&&Chapter4.results()?.career==='new')wanted='discovery';
    else if(part==='final')wanted='memory';
    else if(['arrivalThought','personnel','returnAppointment','doseReport','visitsComplete','tomorrow','lastAppointment','endVitra','vitraCard','endNox','noxCard','career'].includes(part))wanted='consultation';
    else wanted='basement';
   }else wanted=['title','arrival','observe','medical','brew','dose','treated','question','leave','reviewNew','missingBody','toLab','appointment','vitraAppointment','days','mail','mailThought','archiveMap'].includes(step)?'consultation':'exploration';
   return;
  }
  if(window.Chapter2?.active){wanted=['labArrival','darkness','lamp','paperDiscovery','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice','done'].includes(Chapter2.step)?'exploration':'consultation';return}
  if(state?.flags.reportFiled||stage==='old_guide')wanted='discovery';
  else if(window.CabinetScene?.active&&!state?.flags.cabinetUnlocked&&CabinetScene.view==='lock')wanted='puzzle';
  else if(['brew','dose'].includes(stage))wanted='puzzle';
  else if(['vitra','treatment'].includes(stage))wanted='consultation';
  else wanted='clinic';
 }
 function track(mood){
  if(!tracks.has(mood)){const gain=context.createGain();gain.gain.value=0;gain.connect(mix);tracks.set(mood,{gain,rack:CrockScore.createRack(context,gain)})}
  return tracks.get(mood);
 }
 function playBar(mood,bar,time){
  for(const event of CrockScore.events(mood,bar)){track(mood).rack.play(event,time+event.at);scheduled++}
 }
 function schedule(){
  if(!started||ended||context.state!=='running')return;
  const now=context.currentTime;
  // 若设备繁忙超过预排窗口，只跳过已经错过的小节，不挤在一起补播音符。
  if(nextTime<now-.08){const missed=Math.ceil((now-nextTime)/CrockScore.barSeconds);nextBar+=missed;nextTime+=missed*CrockScore.barSeconds}
  while(nextTime<now+.3){
   chooseMood();if(ended)return;
   if(!history.length)track(wanted).gain.gain.setValueAtTime(1,nextTime);
   else if(current!==wanted){
    // 两段编曲沿用同一拍点与和声，在小节交界短暂交叠，避免切换时断音。
    const outgoing=track(current).gain.gain,incoming=track(wanted).gain.gain;
    outgoing.setValueAtTime(1,nextTime);outgoing.linearRampToValueAtTime(0,nextTime+crossfadeSeconds);
    incoming.setValueAtTime(0,nextTime);incoming.linearRampToValueAtTime(1,nextTime+crossfadeSeconds);
    playBar(current,nextBar,nextTime);
    transition={from:current,to:wanted,time:nextTime,duration:crossfadeSeconds};
   }
   current=wanted;history.push({bar:nextBar,mood:current,time:nextTime});if(history.length>64)history.shift();
   playBar(current,nextBar,nextTime);
   nextBar++;nextTime+=CrockScore.barSeconds;
  }
 }
 function attach(audioContext){
  if(context||ended)return;context=audioContext;
  mix=context.createBiquadFilter();mix.type='lowpass';mix.frequency.value=6200;mix.Q.value=.45;
  duckGain=context.createGain();volumeGain=context.createGain();duckGain.gain.value=1;volumeGain.gain.value=0;
  mix.connect(duckGain);duckGain.connect(volumeGain);volumeGain.connect(context.destination);
  context.addEventListener('statechange',begin);begin();
 }
 function begin(){
  if(!context||context.state!=='running'||GameClock.musicPaused||document.hidden||ended)return;
  if(!started){
   started=true;chooseMood();if(ended)return;nextTime=context.currentTime+.09;
   volumeGain.gain.setValueAtTime(0,context.currentTime);volumeGain.gain.linearRampToValueAtTime(musicLevel(),context.currentTime+1.5);
   timer=setInterval(schedule,100);schedule();
  }else schedule();
 }
 function duck(seconds,delay=0){
  if(!started||ended)return;const now=context.currentTime;
  duckUntil=Math.max(duckUntil,now+delay+seconds+.08);hold(duckGain.gain,now);
  duckGain.gain.linearRampToValueAtTime(.18,now+.018);duckGain.gain.setValueAtTime(.18,duckUntil);duckGain.gain.linearRampToValueAtTime(1,duckUntil+.65);
 }
 function finish(){
  if(ended)return;ended=true;clearInterval(timer);
  if(volumeGain){const now=context.currentTime;hold(volumeGain.gain,now);volumeGain.gain.linearRampToValueAtTime(0,now+1.9)}
 }
 function setMuted(value){
  muted=!!value;try{localStorage.setItem('crock.music.muted',String(muted))}catch{}
  if(volumeGain&&!ended){const now=context.currentTime;hold(volumeGain.gain,now);volumeGain.gain.linearRampToValueAtTime(musicLevel(),now+.25)}
  window.dispatchEvent(new CustomEvent('music:change',{detail:{muted}}));return muted;
 }
 window.addEventListener('clinic:audio-ready',event=>attach(event.detail.context));
 window.addEventListener('clinic:sfx',event=>duck(event.detail.duration,event.detail.delay));
 for(const event of ['statechange','cabinet-opened','cabinet:viewchange','cabinet-closed'])window.addEventListener(event,chooseMood);
 window.addEventListener('pagehide',()=>{clearInterval(timer);if(context)context.suspend().catch(()=>{})});
 window.addEventListener('pageshow',event=>{if(event.persisted&&!ended){if(started)timer=setInterval(schedule,100);window.ClinicAudio?.start()}});
 if(window.ClinicAudio?.context)attach(ClinicAudio.context);
 return {setMuted,get muted(){return muted},get status(){return {started,ended,muted,current,wanted,bar:nextBar,time:context?.currentTime||0,audioState:context?.state||'locked',level:CrockScore.level,volume:volumeGain?.gain.value||0,duck:duckGain?.gain.value??1,activeVoices:[...tracks.values()].reduce((sum,t)=>sum+t.rack.active,0),scheduled,history:[...history],transition:transition&&{...transition},gains:Object.fromEntries([...tracks].map(([mood,t])=>[mood,t.gain.gain.value]))}}};
})();
;
/* pixel-ui.js */
/* Shared, code-drawn UI primitives. Art, scene coordinates and story state stay independent. */
window.PixelUI = (() => {
 const shapes = {
  menu:'M3 4h18v3H3zM3 11h18v3H3zM3 18h18v3H3z',
  pause:'M5 3h5v18H5zM14 3h5v18h-5z',
  play:'M6 3h3v3h4v3h4v3h3v3h-3v3h-4v3H6z',
  door:'M5 2h13v20h-4V5H8v17H3v-3h2zM10 12h2v3h-2z',
  book:'M3 3h8v2h2V3h8v18h-8v1h-2v-1H3zM5 5v14h5V6H5zM14 6v13h5V5h-5z',
  settings:'M9 2h6v3h3v3h3v8h-3v3h-3v3H9v-3H6v-3H3V8h3V5h3zM9 9v6h6V9z',
  music:'M9 4h12v13h-3v3h-5v-6h5V8h-6v11H9v3H4v-6h5z',
  muted:'M9 4h12v7h-3V8h-6v11H9v3H4v-6h5zM15 13h3v3h3v3h-3v3h-3v-3h-3v-3h3z',
  bottle:'M8 2h8v3h-1v4h3v3h2v9H4v-9h2V9h3V5H8zM8 12v6h8v-6z',
  arrow:'M8 3h3v3h3v3h3v6h-3v3h-3v3H8v-6h3V9H8z',
  close:'M4 3h3v3h3v3h4V6h3V3h3v4h-3v3h-3v4h3v3h3v4h-3v-3h-3v-3h-4v3H7v3H4v-4h3v-3h3v-4H7V7H4z'
 };
 function icon(name){return `<svg class="pixel-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="${shapes[name]||shapes.book}"/></svg>`}
 function button(label,handler,{symbol,secondary=false,disabled=false}={}){
  const b=document.createElement('button');b.type='button';b.className='pixel-button'+(secondary?' secondary':'');b.disabled=disabled;
  if(symbol)b.innerHTML=icon(symbol);const text=document.createElement('span');text.textContent=label;b.append(text);b.onclick=handler;return b;
 }
 const settings=document.createElement('dialog');settings.id='pixel-settings';settings.setAttribute('aria-labelledby','pixel-settings-title');
 settings.innerHTML='<form method="dialog" class="pixel-settings-paper"><header><p>见怪不怪</p><h1 id="pixel-settings-title">设置</h1><button class="pixel-close" aria-label="关闭设置" value="close">×</button></header><div class="pixel-audio-options"></div><footer></footer></form>';
 let lastFocus=null,resumeAfter=false;
 function closeSettings(){if(settings.open)settings.close()}
 for(const [key,label] of [['music','背景音乐'],['sfx','游戏音效']]){
  const row=document.createElement('label');row.className='pixel-audio-row';
  row.innerHTML=`<span>${label}</span><output for="volume-${key}"></output><input id="volume-${key}" type="range" min="0" max="100" step="1" aria-label="${label}">`;
  const input=row.querySelector('input'),output=row.querySelector('output');
  input.oninput=()=>{ChapterAudio.set(key,Number(input.value)/100);output.value=input.value+'%'};
  settings.querySelector('.pixel-audio-options').append(row);
 }
 const fullscreen=button('进入全屏',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fullscreen.textContent='此窗口不支持全屏'}},{secondary:true});
 const syncFull=()=>{fullscreen.querySelector('span')?.replaceChildren(document.createTextNode(document.fullscreenElement?'退出全屏':'进入全屏'))};
 settings.querySelector('footer').append(fullscreen,button('完成',closeSettings));
 document.addEventListener('fullscreenchange',syncFull);
 document.addEventListener('keydown',e=>{if(settings.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeSettings()}},true);
 settings.addEventListener('cancel',e=>{e.preventDefault();closeSettings()});
 settings.addEventListener('close',()=>{if(resumeAfter)window.GameMenu?.resume();resumeAfter=false;if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true})});
 document.body.append(settings);
 function openSettings(){
  if(settings.open)return;lastFocus=document.activeElement;
  const titleOpen=document.querySelector('#title-screen:not([hidden]):not(.film-screen)');
  resumeAfter=!titleOpen&&!GameClock.paused;if(resumeAfter)window.GameMenu?.pause({keepMusic:true});
  for(const key of ['music','sfx']){const input=settings.querySelector('#volume-'+key);input.value=Math.round(ChapterAudio.level(key)*100);input.previousElementSibling.value=input.value+'%'}
  syncFull();settings.showModal();settings.querySelector('input').focus({preventScroll:true});
 }
 return {icon,button,openSettings};
})();
;
/* craft-tutorial.js */
// Teaching is a paused, read-only layer. Demonstrations never touch a live board.
window.CraftTutorial = (() => {
 const lessons={
  stock:{title:'选择原料',demo:'stock',targets:['.reagent-rack'],text:['根据症状选择药底和辅助原料。点选药瓶后，可以按压滴管，也可以在问号里跳过当前原料的取量。','跳过选药会按你的治疗方向配齐本轮所需原料。稳定或抑制仍由你决定。']},
  measure:{title:'原料取量',demo:'measure',targets:['.dose-apparatus','.vial-ticks','.dose-reading'],text:['点击胶头滴管，每次加入 1 mL 原料。根据配方手册取得规定剂量，再确认当前原料。取量过多时，需要重新取量。']},
  pipe:{title:'管道连接',demo:'pipe',targets:['.pipe-cell.device.goal','.pipe-cell.device:has(.source-bottle)'],text:['点击管道，使其顺时针旋转 90°。药瓶下方的小箭头是出口。用三通把所有原料汇成一条管道，再从金色箭头指示的唯一入口接入融合瓶。','金框标出本段目标，箭头表示流向。每完成一段，按新箭头连接下一台设备。']},
  heat:{title:'药液加热',demo:'heat',targets:['.safe-band','.heat-needle','#dispensary progress'],text:['长按鼠标左键升温，松开左键自然降温。通过反复长按和松开，让白色指针尽量保持在移动的绿色区域内。','指针位于绿色区域内时，加热进度增加；偏离区域时，进度下降。进度条填满即可完成加热。'],note:'在加热区内按住左键。你可以随时点击“重置本关”重新尝试。'},
  filterFlow:{round:5,title:'连续引流',demo:'drain',text:['按住杯嘴旁的绿色圆圈，随它沿玻璃棒向下移动。偏离或松手时，圆圈会继续前进。','到达滤纸时按整条路径计算准确率。未达标可重试本次引流，已收集的药液会保留。']},
  cork:{title:'塞瓶塞',demo:'keys',text:['按键会从右侧移入绿色判定区。对准刻线时按对应的键，也可以点击屏幕按键。完成整串指令即可压紧瓶塞。']},
  corkHold:{round:3,title:'塞瓶塞 · 长按',demo:'keys',text:['遇到有拖尾的指令，在刻线处按下并保持到拖尾结束。提前松开需重新塞瓶塞。']},
  corkPair:{round:5,title:'塞瓶塞 · 双键',demo:'keys',text:['两个键以加号相连时，在绿色区域内同时按下这两个键。先按的键保持到第二键按下。']},
  corkCombo:{round:7,title:'塞瓶塞 · 组合',demo:'keys',text:['遇到箭头时，在第一键到线时按住它。等箭头末端的第二键到线，再按第二键。']},
  labels:{title:'贴标签',demo:'tags',text:['对照一直显示的目标标签，核对颜色、中心符号、边框、方向和编号。点击完全相同的一张贴到药瓶上。'] }
 };
 const dialog=document.createElement('dialog');dialog.id='craft-tutorial';dialog.setAttribute('aria-labelledby','craft-tutorial-title');dialog.tabIndex=-1;document.body.append(dialog);
 let active=null,ownedPause=false,focusBefore=null,armed=false,closedAt=0;
 function svg(content){return '<svg viewBox="0 0 240 112" aria-hidden="true" shape-rendering="crispEdges">'+content+'</svg>'}
 const mouse='<g class="demo-mouse"><path d="M0 0v20h4v-8h8z" fill="#faf0d4" stroke="#332b35" stroke-width="2"/></g>';
 function demonstration(kind){
  if(kind==='stock')return svg(['green','blue','ease'].map((name,i)=>'<image href="assets/cabinet-bottles/'+name+'.png" x="'+(23+68*i)+'" y="12" width="58" height="82"/>').join('')+'<path d="M12 96h216v5H12z" fill="#9f7156"/>');
  if(kind==='measure')return svg('<path d="M60 16h24v14H60z" fill="#754c54"/><path d="M68 30h8v31h-8z" fill="#c8d7cb"/><rect class="demo-drop" x="69" y="60" width="6" height="7" fill="#75a090"/><path d="M54 70v32h38V70" fill="none" stroke="#55756b" stroke-width="3"/><path class="demo-dose" d="M57 94h32v6H57z" fill="#75a090"/><g stroke="#74624f" stroke-width="2"><path d="M87 78h8m-8 10h8m-8 10h8"/></g><text x="122" y="65">+ 1 mL</text>'+mouse);
  if(kind==='pipe'){
   const path='M36 30V76H187M108 30V76';
   const tube=(color,width)=>'<path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'" fill="none"/>';
   return svg('<image href="assets/cabinet-bottles/green.png" x="15" width="42" height="36"/><image href="assets/cabinet-bottles/ease.png" x="87" width="42" height="36"/>'+
    tube('#583f3f',16)+tube('#bd885e',12)+tube('#efd3a2',8)+
    '<path class="demo-flow" d="'+path+'" fill="none" stroke="#769784" stroke-width="5"/>'+
    '<path d="M30 41h12l-6 9zM102 41h12l-6 9zM150 70v12l9-6z" fill="#523a37"/>'+
    '<rect x="188" y="53" width="46" height="46" fill="#5d4244" stroke="#d6a25e" stroke-width="3"/>'+
    '<image href="assets/ui-refinement/device-mix.png" x="190" y="55" width="42" height="42"/>');
  }
  if(kind==='heat')return svg('<defs><linearGradient id="demo-temperature" x2="0" y2="1"><stop stop-color="#b37d65"/><stop offset="1" stop-color="#739b9e"/></linearGradient></defs><rect x="76" y="8" width="42" height="96" fill="url(#demo-temperature)"/><rect class="demo-band" x="70" y="36" width="54" height="28" fill="#87b88d"/><rect class="demo-needle" x="65" y="77" width="64" height="4" fill="#fff5d9"/><text class="demo-hold" x="145" y="45">按住 ↑</text><text class="demo-release" x="145" y="80">松开 ↓</text>'+mouse);
  if(kind==='drain')return svg('<g transform="translate(58 -6) scale(.23)"><image href="filter-apparatus.png" width="533" height="640"/><circle class="demo-drain" cx="219" cy="180" r="23" stroke="#bbecae" stroke-width="8" fill="#a8d6a72e"/></g>');
  if(kind==='keys')return svg('<path d="M10 49h220" stroke="#9d8062" stroke-width="12"/><path d="M62 25h37v49H62z" fill="#83a282"/><text x="72" y="56">F</text><text x="147" y="56">J</text>');
  if(kind==='tags')return svg('<g fill="#dfbe89" stroke="#9b7653" stroke-width="3"><rect x="25" y="30" width="76" height="50"/><rect x="139" y="30" width="76" height="50"/></g><text x="47" y="62">◇ ↑</text><text x="159" y="62">◇ ↓</text>');
  return '';
 }
 function outline(){
  dialog.querySelectorAll('.tutorial-target').forEach(e=>e.remove());
  for(const selector of active?.targets||[]){for(const node of document.querySelectorAll('#dispensary '+selector.replace(/^#dispensary /,''))){
   const r=node.getBoundingClientRect();if(!r.width||!r.height)continue;
   const mark=document.createElement('i');mark.className='tutorial-target';mark.style.cssText=`left:${r.left-4}px;top:${r.top-4}px;width:${r.width+8}px;height:${r.height+8}px`;dialog.append(mark);
  }}
 }
 function show(key,{automatic=false,round=1,targets,onSkip}={}){
  const lesson=lessons[key];if(!lesson||active||GameClock.paused)return false;
  const seen=GameState.flags.craftTutorialSeen||{};
  if(automatic&&(inHistoryReplay||seen[key]||round!==(lesson.round||1)))return false;
  focusBefore=document.activeElement;active={...lesson,key,onSkip,targets:targets||lesson.targets,keepMusic:true};armed=false;
  SceneMotion.finishEnter(document.querySelector('#dispensary'));
  ownedPause=!GameClock.paused;GameClock.pause({keepMusic:active.keepMusic});
  dialog.innerHTML='<article class="tutorial-paper"><small>操作说明</small><h2 id="craft-tutorial-title"></h2><div class="tutorial-demo" data-demo="'+(lesson.demo||'none')+'">'+demonstration(lesson.demo)+'</div><div class="tutorial-copy"></div><footer>点击任意位置继续 <span aria-hidden="true">▸</span></footer></article>';
  dialog.querySelector('h2').textContent=lesson.title;
  const copy=dialog.querySelector('.tutorial-copy');for(const line of lesson.text){const p=document.createElement('p');p.textContent=line;copy.append(p)}
  if(lesson.note){const p=document.createElement('p');p.className='tutorial-note';p.textContent=lesson.note;copy.append(p)}
  if(onSkip){
   const skip=PixelUI.button('跳过小游戏',()=>{});skip.dataset.skipCraft='';
   dialog.querySelector('footer').append(skip);
  }
  dialog.showModal();outline();dialog.focus({preventScroll:true});return true;
 }
 function finish(skip){
  const advance=skip&&active?.onSkip;
  dismiss();if(advance)advance();
 }
 function dismiss(){
  if(!active)return;
  if(!inHistoryReplay){GameState.flags.craftTutorialSeen||={};GameState.flags.craftTutorialSeen[active.key]=true;Chapter1.save();if(window.Chapter2?.active)Chapter2.save()}
  active=null;armed=false;closedAt=performance.now();dialog.close();dialog.replaceChildren();
  if(ownedPause)GameClock.resume();ownedPause=false;if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 // Capture on window, before every game handler. The whole closing gesture is eaten;
 // only a subsequent, independent gesture can operate the live game.
 for(const type of ['pointerdown','pointerup','pointermove','pointercancel','mousedown','mouseup','click','dblclick','contextmenu','touchstart','touchend','wheel']){
  window.addEventListener(type,e=>{
   if(!active){if((type==='click'||type==='dblclick')&&e.detail>1&&performance.now()-closedAt<500){e.preventDefault();e.stopImmediatePropagation()}return}
   e.stopImmediatePropagation();
   if(type==='wheel'&&e.target.closest('.tutorial-paper'))return;
   if(type==='touchstart'||type==='touchend')return;
   e.preventDefault();
   if(type==='pointerdown'&&e.button===0)armed=true;
   if(type==='pointercancel')armed=false;
   if(type==='click'&&e.button===0&&(armed||e.detail===0))finish(!!e.target.closest('[data-skip-craft]'));
  },{capture:true,passive:false});
 }
 window.addEventListener('keydown',e=>{
  if(!active)return;e.stopImmediatePropagation();
  if(e.key==='Tab')return;
  e.preventDefault();
  if(!e.repeat&&['Enter',' ','Escape'].includes(e.key))finish(e.key!=='Escape'&&!!e.target.closest('[data-skip-craft]'));
 },true);
 window.addEventListener('keyup',e=>{if(active){e.preventDefault();e.stopImmediatePropagation()}},true);
 dialog.addEventListener('cancel',e=>e.preventDefault());window.addEventListener('resize',()=>{if(active)outline()});
 return {show,get active(){return !!active},get lesson(){return active?.key||null},get keepMusic(){return !!active?.keepMusic}};
})();
;
/* game-menu.js */
// 菜单挂在当前顶层对话框内，开场、烟雾、背包与特写中均可访问。
window.GameMenu = (() => {
 const svg=name=>PixelUI.icon(name==='restart'?'door':name);
 const toolbar=document.createElement('div');toolbar.id='game-menu';toolbar.popover='manual';toolbar.dataset.noSnapshot='';
 toolbar.innerHTML=`<div class="menu-heading"><button id="journal-open" type="button" aria-haspopup="dialog">历史回顾</button><button id="menu-toggle" aria-label="菜单" aria-expanded="false" aria-controls="menu-actions">${svg('menu')}</button></div><div id="menu-actions" hidden><button id="menu-saves" type="button" aria-haspopup="dialog">存档 / 读档</button><button id="menu-pause" aria-label="暂停" title="暂停">${svg('pause')}</button><button id="menu-music" aria-label="背景音乐" aria-pressed="true" title="关闭背景音乐">${svg('music')}</button><button id="menu-settings" aria-label="设置" title="设置">${svg('settings')}</button><button id="menu-restart" aria-label="返回主菜单" title="返回主菜单">${svg('restart')}</button></div>`;
 const overlay=document.createElement('dialog');overlay.id='pause-screen';overlay.innerHTML=`<div class="pause-message"><small>见怪不怪</small><p>歇一会儿</p><button id="resume-game" aria-label="继续游戏" title="继续游戏">${svg('play')}<span>继续游戏</span></button></div>`;
 document.body.append(toolbar,overlay);
 const toggle=toolbar.querySelector('#menu-toggle'),actions=toolbar.querySelector('#menu-actions'),pauseButton=toolbar.querySelector('#menu-pause');let previousFocus=null,focusBeforeMenu=null;
 const musicButton=toolbar.querySelector('#menu-music');
 function syncMusic(){const muted=window.ChapterMusic?.muted;musicButton.innerHTML=svg(muted?'muted':'music');musicButton.setAttribute('aria-pressed',String(!muted));musicButton.title=muted?'开启背景音乐':'关闭背景音乐'}
 musicButton.onclick=()=>{ClinicAudio.start();ChapterMusic.setMuted(!ChapterMusic.muted);DialogueJournal.action(ChapterMusic.muted?'关闭了背景音乐。':'开启了背景音乐。')};window.addEventListener('music:change',syncMusic);syncMusic();
 function panel(open){if(open&&!toolbar.contains(document.activeElement))focusBeforeMenu=document.activeElement;actions.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 function sync(){
  if(document.querySelector('#save-dialog[open]')){if(toolbar.matches(':popover-open'))toolbar.hidePopover();return}
  const parent=overlay.open?overlay:document.querySelector('#inventory-reader[open]')||document.querySelector('#modal[open]')||document.querySelector('#name-dialog[open]')||document.querySelector('#story-prompt[open]')||document.body;
  if(toolbar.parentElement!==parent){if(toolbar.matches(':popover-open'))toolbar.hidePopover();parent.append(toolbar)}
  if(!toolbar.matches(':popover-open'))toolbar.showPopover();
 }
 function pause({keepMusic=false}={}){
  if(GameClock.paused)return;DialogueJournal.action('暂停了游戏。');previousFocus=toolbar.contains(document.activeElement)?focusBeforeMenu:document.activeElement;GameClock.pause({keepMusic});overlay.showModal();pauseButton.innerHTML=svg('play');pauseButton.setAttribute('aria-label','继续');pauseButton.title='继续';panel(false);sync();overlay.querySelector('#resume-game').focus();
 }
 function resume(){
  if(!GameClock.paused)return;DialogueJournal.action('继续了游戏。');overlay.close();pauseButton.innerHTML=svg('pause');pauseButton.setAttribute('aria-label','暂停');pauseButton.title='暂停';panel(false);sync();GameClock.resume();if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
 function restart(){if(inHistoryReplay){JournalReplay.exit();return}DialogueJournal.action('返回了主菜单。');const url=new URL(location.href);url.search='';url.hash='';location.assign(url.href)}
 toolbar.addEventListener('focusin',e=>{if(e.relatedTarget&&!toolbar.contains(e.relatedTarget))focusBeforeMenu=e.relatedTarget});
 toolbar.querySelector('#menu-saves').onclick=()=>{panel(false);window.GameSaves?.open()};
 toolbar.querySelector('#journal-open').onclick=()=>{panel(false);DialogueJournal.open()};
 toggle.onclick=()=>{DialogueJournal.action(actions.hidden?'打开了游戏菜单。':'收起了游戏菜单。');panel(actions.hidden)};pauseButton.onclick=()=>GameClock.paused?resume():pause();toolbar.querySelector('#menu-restart').onclick=restart;toolbar.querySelector('#menu-settings').onclick=()=>{panel(false);PixelUI.openSettings()};overlay.querySelector('#resume-game').onclick=resume;
 overlay.addEventListener('cancel',e=>{e.preventDefault();resume()});
 document.addEventListener('pointerdown',e=>{if(!toolbar.contains(e.target))panel(false)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!window.GameSaves?.active&&(!actions.hidden||GameClock.paused)){e.preventDefault();e.stopImmediatePropagation();if(GameClock.paused)resume();else panel(false)}},true);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 sync();
 return {pause,resume,restart,sync,get paused(){return GameClock.paused}};
})();
;
/* reading-hint.js */
// 读完后的空闲提醒：非模态，不抢焦点、不拦截背景点击。
window.ReadingHint = (() => {
 const box=document.createElement('aside');box.id='reading-hint';box.className='smoke-card';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');box.innerHTML='<span class="smoke-copy"></span>';document.body.append(box);
 let owner=null,timer=null,generation=0,detach=null,fading=false;
 const words={computer:'阅读完毕后，点击左上角返回，或点击电脑旁的空白处。',register:'阅读完毕后，点击左上角返回，或点击纸张旁的空白处。'};
 function place(){
  if(!owner)return;
  box.dataset.scene=owner;box.dataset.placement='center';box.style.cssText='';
 }
 function fadeOut(){
  if(box.hidden||fading)return;
  fading=true;const opacity=getComputedStyle(box).opacity,token=++generation;
  box.getAnimations().forEach(animation=>animation.cancel());
  const animation=GameClock.animate(box,[{opacity},{opacity:0}],{duration:400,easing:'ease-in-out',fill:'forwards'});
  animation.finished.then(()=>{if(token===generation){box.hidden=true;fading=false;animation.cancel()}},()=>{});
 }
 function arm(scene,layer){
  stop();generation++;box.getAnimations().forEach(animation=>animation.cancel());box.hidden=true;fading=false;
  owner=scene;HintText.render(box.querySelector('span'),words[scene]);place();
  function activity(){if(GameClock.paused)return;fadeOut();GameClock.clearTimeout(timer);timer=GameClock.setTimeout(show,5000)}
  function show(){if(!owner||GameClock.paused)return;generation++;fading=false;box.getAnimations().forEach(animation=>animation.cancel());box.hidden=false;place();SceneMotion.enter(box)}
  const events=['pointerdown','pointermove','keydown','wheel','scroll'];events.forEach(name=>document.addEventListener(name,activity,{passive:true,capture:true}));
  detach=()=>events.forEach(name=>document.removeEventListener(name,activity,true));activity();
 }
 function stop(scene){if(scene&&owner!==scene)return;GameClock.clearTimeout(timer);timer=null;detach?.();detach=null;owner=null;if(!box.hidden)fadeOut();else generation++}
 window.addEventListener('resize',place);
 return {arm,stop,get active(){return !box.hidden},get scene(){return owner}};
})();
;
/* cabinet.js */
// 统一锁组件：所有镜头共用同一 PNG、符号、数字状态。
window.CabinetScene=(()=>{
 const digits=[0,0,0],widgets=[],busy=[false,false,false];let active=false,closeup=false,interior=false,closingDoors=false,awaitingReturn=false,angle=0,previousFocus=null;
 const asset='assets/lock-pixel-unified.png',front='assets/cabinet-glass-front.png',openedArt='art-revision/cabinet-open.png';
 // 连续手势按距离逐格拨动；只缓存下一格，停手后不会积压很多步。
 const wheelGesture={lastEvent:-Infinity,travel:0,roller:-1},pending=[0,0,0];
 function clearWheel(){pending.fill(0);wheelGesture.travel=0;wheelGesture.roller=-1;wheelGesture.lastEvent=-Infinity}
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const symbolPaths=["<path d=\"M12 1H8v2H5v3H3v8h2v3h3v2h6v-2h-4v-2H8v-3H7V7h1V4h2V2h2z\"/>", "<path d=\"M6 2h8v2h2v2h2v8h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"/>", "<path d=\"M10 1v18M2 5l16 10M2 15L18 5M6 2l4 3 4-3M6 18l4-3 4 3M2 9l4-2V3M18 11l-4 2v4M2 11l4 2v4M18 9l-4-2V3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>"];
 function makeLock(interactive=false){const el=document.createElement('div');el.className='pixel-lock';el.innerHTML='<img class="lock-art" data-clinic="'+asset+'" alt="三位黄铜滚轮锁"><div class="lock-symbols" aria-label="从左到右：月牙、圆圈、雪花">'+symbolPaths.map(p=>'<svg viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges">'+p+'</svg>').join('')+'</div><div class="unified-wheels"></div>';const strips=[];
 for(let i=0;i<3;i++){const roller=document.createElement('div');roller.className='unified-roller';const strip=document.createElement('div');strip.className='number-strip';roller.append(strip);strips.push(strip);if(interactive){attachWheel(roller,i);for(let row=0;row<3;row++){const b=document.createElement('button');b.className='wheel-hit row-'+row;b.setAttribute('aria-label','第'+(i+1)+'位'+(row===0?'减一':'加一'));b.onclick=()=>step(i,row===0?-1:1);b.onkeydown=e=>{if(/^\d$/.test(e.key)){e.preventDefault();e.stopPropagation();setDigit(i,Number(e.key));return}if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();step(i,e.key==='ArrowUp'?-1:1)}};roller.append(b)}}el.querySelector('.unified-wheels').append(roller)}widgets.push({el,strips});return el}
 function refresh(only){for(const w of widgets)w.strips.forEach((strip,i)=>{if(only!==undefined&&only!==i)return;strip.replaceChildren();for(let j=-2;j<=2;j++){const n=document.createElement('span');n.textContent=(digits[i]+j+10)%10;strip.append(n)}strip.style.transform='translateY(-20%)';w.el.dataset.code=digits.join('')})}
 function canTurn(){return active&&closeup&&!GameClock.paused&&!StoryPrompt.active&&!NarrativeDialogue.active&&!UI.modal.open&&!window.InventoryUI?.readerActive&&!window.CabinetPuzzle?.busy}
 function attachWheel(roller,i){
  roller.addEventListener('wheel',event=>{
   if(event.ctrlKey||!canTurn())return;
   event.preventDefault();event.stopPropagation();
   const now=event.timeStamp,delta=event.deltaY*(event.deltaMode===1?18:event.deltaMode===2?160:1);
   if(!delta)return;
   if(now-wheelGesture.lastEvent>220||wheelGesture.roller!==i||Math.sign(delta)!==Math.sign(wheelGesture.travel))wheelGesture.travel=0;
   wheelGesture.lastEvent=now;wheelGesture.roller=i;
   if(pending[i]&&Math.sign(delta)!==pending[i])pending[i]=0;
   wheelGesture.travel+=Math.sign(delta)*Math.min(Math.abs(delta),60);
   if(Math.abs(wheelGesture.travel)<40)return;
   const direction=Math.sign(wheelGesture.travel);wheelGesture.travel-=direction*40;
   wheelGesture.travel=direction*Math.min(Math.abs(wheelGesture.travel),39);
   if(busy[i])pending[i]=direction;else step(i,direction);
  },{passive:false});
 }
 async function step(i,d){
  if(!canTurn()||busy[i]||!Number.isInteger(i)||i<0||i>2)return;
  d=Math.sign(d);if(!d)return;
  busy[i]=true;ClinicAudio.wheel();
  const strip=detailLock.querySelectorAll('.number-strip')[i];
  try{
   if(!reduced())await GameClock.animate(strip,[{transform:'translateY(-20%)'},{transform:'translateY('+(-20-d*20)+'%)'}],{duration:130,easing:'cubic-bezier(.2,.65,.3,1)',fill:'forwards'}).finished;
   digits[i]=(digits[i]+d+10)%10;strip.getAnimations().forEach(a=>a.cancel());refresh(i);
   window.dispatchEvent(new CustomEvent('cabinet:codechange',{detail:{digits:[...digits]}}));
  }finally{
   busy[i]=false;const next=pending[i];pending[i]=0;if(next&&canTurn())step(i,next);
   window.dispatchEvent(new Event('cabinet:ready'));
  }
 }
 // 仅显示生成图中的柜体区域，原门诊其余像素继续使用原背景。
 const roomCabinet=document.createElement('img');roomCabinet.id='room-antique-cabinet';roomCabinet.dataset.clinic='assets/clinic-glass-cabinet.png';roomCabinet.alt='';roomCabinet.setAttribute('aria-hidden','true');roomCabinet.draggable=false;document.querySelector('#background').after(roomCabinet);
 const roomLock=makeLock();roomLock.id='room-unified-lock';roomLock.setAttribute('aria-hidden','true');document.querySelector('#scene').append(roomLock);
 // 主场景柜门右侧更接近镜头；锁和数字整体投影，景深随场景尺寸等比变化。
 new ResizeObserver(()=>roomLock.style.setProperty('--lock-depth',roomLock.offsetWidth*3+'px')).observe(roomLock);
 const layer=document.createElement('section');layer.id='cabinet-scene';layer.hidden=true;layer.setAttribute('aria-label','玻璃病历柜');layer.innerHTML='<div class="cabinet-frame"><div class="cabinet-plane"><img id="cabinet-view" loading="lazy" src="'+front+'" alt="玻璃病历柜正面" draggable="false"></div></div><button class="scene-back" aria-label="返回门诊">↩</button>';
 document.body.append(layer);const frame=layer.querySelector('.cabinet-frame'),plane=layer.querySelector('.cabinet-plane'),back=layer.querySelector('.scene-back');
 const cabinetLock=makeLock();cabinetLock.classList.add('cabinet-mounted-lock');plane.append(cabinetLock);
 const hotspot=document.createElement('button');hotspot.id='cabinet-lock-hotspot';hotspot.className='cabinet-mounted-lock';hotspot.setAttribute('aria-label','查看密码锁');hotspot.onclick=near;plane.append(hotspot);
 const detailLock=makeLock(true);detailLock.id='lock-wheels';detailLock.hidden=true;plane.append(detailLock); // 特写沿用柜门坐标与镜头，不再把锁单独放大覆盖。
 hotspot.onpointerenter=()=>cabinetLock.classList.add('glowing');hotspot.onpointerleave=()=>cabinetLock.classList.remove('glowing');hotspot.onfocus=()=>cabinetLock.classList.add('glowing');hotspot.onblur=()=>cabinetLock.classList.remove('glowing');
 const doorHits=['left','right'].map(side=>{const b=document.createElement('button');b.type='button';b.className='cabinet-door-hit';b.dataset.side=side;b.hidden=true;b.setAttribute('aria-label','点击'+(side==='left'?'左':'右')+'柜门，合上档案柜');b.onclick=closeDoors;plane.append(b);return b});
 async function closeDoors(){
  if(!active||!interior||closingDoors||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||InventoryUI.readerActive||window.CabinetPuzzle?.busy)return;
  closingDoors=true;back.disabled=true;doorHits.forEach(b=>b.disabled=true);SceneTask.hide();
  DialogueJournal.action('点击柜门，合上了档案柜。');ClinicAudio.wheel();
  // Both pictures share one camera and decoded dimensions while the doors close.
  interior=false;closeup=false;angle=0;
  layer.classList.add('doors-closing');render();
  if(!reduced())await GameClock.wait(420);
  closingDoors=false;awaitingReturn=true;layer.classList.remove('doors-closing');apply();SceneTask.show('柜门已经关好，可以点击左上角返回诊室。');
 }

 function apply(){layer.dataset.view=interior?'interior':closeup?'lock':angle<0?'left':angle>0?'right':'front';plane.classList.toggle('closeup',closeup&&!interior);plane.classList.toggle('interior',interior);plane.style.setProperty('--camera-x',angle*2+'%');const src=interior?openedArt:front;if(PixelArt.source(layer.querySelector('#cabinet-view'))!==src)PixelArt.assign(layer.querySelector('#cabinet-view'),src);cabinetLock.hidden=closeup||interior||GameState.flags.cabinetUnlocked;hotspot.hidden=closeup||interior||awaitingReturn;hotspot.disabled=closingDoors||awaitingReturn;if(awaitingReturn)cabinetLock.classList.remove('glowing');hotspot.setAttribute('aria-label',GameState.flags.cabinetUnlocked?'打开档案柜':'查看密码锁');doorHits.forEach(b=>{b.hidden=!interior;b.disabled=closingDoors});back.disabled=closingDoors||!!window.CabinetPuzzle?.busy;detailLock.hidden=!closeup||interior;back.setAttribute('aria-label',interior?'先关好柜门':'返回诊疗室');back.textContent=interior?'关好柜门':'返回诊疗室';window.dispatchEvent(new Event('cabinet:viewchange'))}
 function render(){
  clearWheel();const view=layer.querySelector('#cabinet-view');
  const next=interior?openedArt:front;
  if(PixelArt.source(view)!==next){
   const old=view.cloneNode();old.removeAttribute('id');old.className='cabinet-image-fade';old.setAttribute('aria-hidden','true');old.style.pointerEvents='none';
   // 合门时让已归档的病历和开门画面一起淡出，避免书脊先消失。
   const previous=document.createElement('div');previous.className='cabinet-previous';
   previous.setAttribute('aria-hidden','true');previous.append(old);
   const report=plane.querySelector('#cabinet-filed-report:not([hidden])');
   if(report){const copy=report.cloneNode(true);copy.removeAttribute('id');copy.className='filed-copy';previous.append(copy)}
   plane.insertBefore(previous,view.nextSibling);apply();
   PixelArt.assign(view,next).then(()=>SceneMotion.exit(previous,()=>previous.remove()));
  }else apply();
 }

 function open(){if(active||GameClock.paused)return;PixelArt.warm(openedArt,'assets/polish16/aged-paper.png');DialogueJournal.action('打开了档案柜视图。');previousFocus=document.activeElement;active=true;awaitingReturn=false;closeup=false;interior=!!GameState.flags.cabinetUnlocked;angle=0;document.querySelector('main').inert=true;layer.hidden=false;apply();SceneMotion.enter(layer);back.focus({preventScroll:true});window.dispatchEvent(new Event('cabinet-opened'))}
 async function close(){if(!active||interior||closingDoors||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||InventoryUI.readerActive||window.CabinetPuzzle?.busy)return;clearWheel();await SceneMotion.exit(layer,()=>{active=false;layer.hidden=true;document.querySelector('main').inert=false;previousFocus?.focus({preventScroll:true});DialogueJournal.action('关闭了档案柜，返回诊疗室。');window.dispatchEvent(new Event('cabinet-closed'))})}

 function near(){if(!active||closeup||interior||closingDoors||awaitingReturn||GameClock.paused||StoryPrompt.active)return;if(GameState.flags.cabinetUnlocked){showInterior();return}DialogueJournal.action('查看了柜门上的密码锁。');closeup=true;cabinetLock.classList.remove('glowing');render();detailLock.querySelector('button').focus()}
 function move(){ /* Cabinet angles are intentionally fixed to the usable front view. */ }
 back.onclick=()=>{if(StoryPrompt.active||NarrativeDialogue.active||window.CabinetPuzzle?.busy)return;if(interior)closeDoors();else close()};
 document.addEventListener('keydown',e=>{if(!active||UI.modal.open||window.InventoryUI?.readerActive||StoryPrompt.active||NarrativeDialogue.active||GameClock.paused)return;if(e.key==='Escape'){e.preventDefault();back.click()}});
 window.addEventListener('game:pause',event=>{if(event.detail.paused)clearWheel()});
 refresh();
 function setDigit(i,value){if(!canTurn()||busy.some(Boolean)||!Number.isInteger(i)||i<0||i>2||!Number.isInteger(value)||value<0||value>9)return;if(digits[i]===value)return;ClinicAudio.wheel();digits[i]=value;refresh(i);window.dispatchEvent(new CustomEvent('cabinet:codechange',{detail:{digits:[...digits]}}))}
 async function showInterior(){if(!active||closingDoors||awaitingReturn)return;await PixelArt.prepare(openedArt);if(!active||closingDoors||awaitingReturn)return;interior=true;closeup=false;angle=0;render()}
 return {open,close,closeDoors,near,move,step,setDigit,showInterior,get closing(){return closingDoors},get spinning(){return busy.some(Boolean)},get active(){return active},get view(){return layer.dataset.view},get digits(){return [...digits]}};
})();
;
/* guide.js */
window.WorkGuide = {
 html:`<div class="work-instructions">
  <p class="guide-intro">诊所负责帮助怪物<strong>适应现代社会</strong>，减少特殊能力对社会环境的影响。</p>
  <section><h2>接诊准备</h2>
   <p>先观察患者，再查阅<strong>药剂登记表</strong>和<strong>药方</strong>，核对症状、原料作用与剂量。</p></section>
  <section><h2>配药原则</h2>
   <p class="guide-keypoint"><span class="guide-star" aria-hidden="true">★</span><strong>每份药剂只能选一种药底。</strong><br>稳定或抑制，两者必选其一。</p>
   <p>按症状选择已掌握的辅助原料，在配药柜中按规定剂量制备。</p></section>
  <section><h2>自动留样</h2><p>每次配药都会自动留样，留样储存在<strong>药剂分析仪</strong>中，便于检查配方及治疗记录。</p></section>
  <section><h2>给药</h2>
   <p>取出药剂后返回诊疗室。核对无误，选择<strong>确认给药</strong>。需要调整配方时，选择<strong>重新配药</strong>。</p></section>
  <section><h2>评估标准</h2>
   <p><strong>和谐指数</strong>越高，表示患者越符合现行社会适应标准。</p></section>
 </div>`,
 collect(){
  if(GameState.flags.workGuideRead)return;
  DialogueJournal.action('读完了入职工作说明。','read-work-guide');GameState.flags.workGuideRead=true;
  Chapter1.collectGuide();
  window.dispatchEvent(new Event('work-guide-read'));
 }
};
;
/* computer.js */
// 电脑场景只切换屏幕内容；外部房间与显示器始终使用同一张邮件底图。
window.ComputerScene=(()=>{
 let active=false,view='mail',previousFocus=null,scrollPosition=0;
 const layer=document.createElement('section');layer.id='computer-scene';layer.hidden=true;layer.setAttribute('aria-label','诊所电脑');
 layer.innerHTML=`<div class="computer-frame"><img loading="lazy" class="computer-base" src="assets/computer-lock-000.png" alt="诊所电脑邮件界面" draggable="false"><img loading="lazy" class="computer-lock-fix" src="assets/computer-lock-000.png" alt="" aria-hidden="true" draggable="false">
 <div id="computer-mail-text">
 <div class="mail-sidebar"><h2>能力调适诊所</h2><span class="side-inbox">收件箱（1）</span><span class="side-important">重要</span><span class="side-sent">已发送</span><span class="side-draft">草稿</span><span class="side-trash">回收站</span></div>
 <div class="mail-copy"><header class="mail-heading"><svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2 2h28v20H2zM2 3l14 11L30 3M2 22l9-9m19 9-9-9"/></svg><h2>工作流程与现行调适标准的通知</h2></header><div class="mail-meta"><div><span>发件人：</span>医疗管理部门</div><div><span>主题：</span>关于工作流程与现行调适标准</div></div><div class="mail-letter"><p>欢迎加入能力调适诊所。</p><p>请在<strong class="hint-emphasis">首次接诊前</strong>阅读随信附上的工作说明。</p><p>每次配药都会<strong>自动留样</strong>，留样储存在<strong>药剂分析仪</strong>中。</p></div><button id="mail-attachment" class="computer-hotspot" aria-label="阅读附件：工作说明" aria-describedby="attachment-hint"><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M4 1h10l6 6v20H4zM14 1v7h6M8 13h8M8 18h8M8 22h5"/></svg><span class="attachment-label">现行调适指南.pdf（3.2 MB）</span><span class="attachment-open" aria-hidden="true">↗</span></button><span id="attachment-hint"><strong class="hint-emphasis">点击附件</strong>，阅读工作说明</span></div>
 </div><div id="computer-home" hidden><h1>能力调适诊所</h1><div class="desktop-apps"><button id="desktop-mail"><img loading="lazy" class="desktop-folder-icon" src="assets/mail-folder.svg" alt="">邮件</button></div></div>
 <div id="computer-document" hidden><img loading="lazy" src="assets/computer-guide.png" alt="" draggable="false"><header class="document-bar"><img loading="lazy" src="assets/guide-icon.svg" alt=""><h1>工作说明</h1></header><article class="guide-copy" id="work-guide" tabindex="0" aria-label="工作说明，可上下滚动阅读">
${WorkGuide.html}</article></div>
 <button id="mail-close" class="computer-hotspot" aria-label="关闭邮件，返回电脑主页"></button>
 <button id="computer-back" data-scene-back aria-label="离开电脑，返回诊疗室">‹ 返回</button>
 </div></section>`;
 document.body.append(layer);
 const $=s=>layer.querySelector(s),guide=$('#work-guide');
 let currentLetter=null;
 const controls=document.createElement('div');controls.className='mail-controls';controls.hidden=true;$('.mail-copy').append(controls);
 const firstMail={title:$('.mail-heading h2').textContent,meta:$('.mail-meta').innerHTML,html:$('.mail-letter').innerHTML};
 function renderMail(letter,copy=$('.mail-copy')){
  copy.querySelector('.mail-heading h2').textContent=letter?.title||firstMail.title;
  const meta=copy.querySelector('.mail-meta');meta.replaceChildren();
  if(letter){for(const [label,value] of [['发件人：',letter.sender],['主题：',letter.subject]]){const row=document.createElement('div'),caption=document.createElement('span');caption.textContent=label;row.append(caption,document.createTextNode(value));meta.append(row)}}
  else meta.innerHTML=firstMail.meta;
  const body=copy.querySelector('.mail-letter');body.classList.toggle('department-letter',letter?.sender==='医疗管理部门');body.innerHTML=letter?.html||firstMail.html;body.scrollTop=0;
 }

 function mailMemory(letter){
  const memory=document.createElement('section');memory.className='c4-mail-memory';
  memory.setAttribute('aria-label','回忆中的诊所邮箱');
  const frame=document.createElement('div');frame.className='computer-frame';
  const sidebar=$('.mail-sidebar').cloneNode(true),copy=$('.mail-copy').cloneNode(true);
  copy.querySelector('.mail-controls').remove();copy.hidden=false;copy.querySelector('#mail-attachment').remove();copy.querySelector('#attachment-hint').remove();
  renderMail(letter,copy);
  copy.querySelector('.mail-letter').tabIndex=0;
  frame.append($('.computer-base').cloneNode(false),sidebar,copy);memory.append(frame);
  return memory;
 }
 const report=document.createElement('section');report.id='computer-report';report.hidden=true;report.innerHTML='<div class="computer-report-content"></div>';layer.querySelector('.computer-frame').append(report);
 const records=document.createElement('button');records.id='desktop-records';records.hidden=true;records.innerHTML='<img loading="lazy" class="desktop-folder-icon" src="assets/records-folder.svg" alt=""><span>病历</span><small>新病历</small>';$('#computer-home .desktop-apps').append(records);records.onclick=()=>setView('report');
 function updateMailGuidance(){const needed=view==='mail'&&!GameState.flags.workGuideRead;$('#mail-attachment').classList.toggle('needs-reading',needed);$('#attachment-hint').hidden=!needed}
 function setView(next){if(StoryPrompt.active||GameClock.paused)return;SceneMotion.change(layer.querySelector('.computer-frame'),()=>applyView(next))}
 function applyView(next){
  if(view==='guide'&&next!=='guide')leaveGuide();
  view=next==='mail'&&window.Chapter3?.active&&Chapter3.round===6&&['mail','mailThought','archiveMap','archiveLab','archives','transferred','transferRecord','permission','floor','passageStatus','complete'].includes(Chapter3.step)?'third-mail':next;
  if(view!=='letter')DialogueJournal.action({home:'打开了电脑桌面。',mail:'查看了医疗管理部门的邮件。',guide:'打开了附件《现行调适指南》。','third-mail':'查看了永久调适方案通知。',report:window.Chapter3?.active?('查阅了 '+ThirdChapterVisits[Chapter3.round].name+' 的复诊病历。'):window.Chapter2?.active?(Chapter2.dose?'查阅了 Nox 的治疗报告。':'查看并记录了 Nox 的症状。'):GameState.sample?'查看了 Vitra 的治疗报告。':'查看并记录了 Vitra 的症状。'}[view]);
  layer.dataset.view=view;
  updateMailGuidance();
  $('#computer-home').hidden=view!=='home';
  $('#computer-mail-text').hidden=['home','report'].includes(view);
  $('.mail-copy').hidden=!['mail','third-mail','letter'].includes(view);
  controls.hidden=view!=='letter';controls.replaceChildren();
  $('#computer-document').hidden=view!=='guide';
  $('#mail-attachment').hidden=view!=='mail';
  $('#mail-close').hidden=['home','report'].includes(view);
  report.hidden=view!=='report';
  records.querySelector('small').textContent=(window.Chapter2?.active?Chapter2.dose:GameState.sample)?'新病历':'记录症状';
  records.hidden=!window.Chapter3?.active&&!window.Chapter2?.active&&!GameState.flags.reportAvailable&&!GameState.flags.vitraInterviewComplete;
  $('#mail-close').setAttribute('aria-label',view==='guide'?'关闭附件，返回邮件':view==='letter'?'关闭邮件，返回房间':'关闭邮件，返回电脑主页');
  const pendingMail=window.Chapter3?.active&&Chapter3.step==='mail'&&view!=='third-mail';$('#desktop-mail').classList.toggle('unread-mail',pendingMail);$('#desktop-mail').setAttribute('aria-label',pendingMail?'邮件：新的永久调适通知':'邮件');
  if(view==='letter'){
   renderMail(currentLetter);
   const next=document.createElement('button');next.type='button';next.className='mail-accept';
   next.textContent=currentLetter.action;
   next.onclick=()=>{if(active&&view==='letter'&&!GameClock.paused)close(currentLetter.accept)};
   controls.append(next);
   $('.mail-letter').tabIndex=0;$('.mail-letter').focus({preventScroll:true});
  }else if(view==='third-mail'){renderMail(Chapter3.mail());$('#mail-close').focus({preventScroll:true})}else if(view==='report'){
   const content=report.querySelector('.computer-report-content');
   if(window.Chapter3?.active){content.replaceChildren(Chapter3.report())}
   else if(window.Chapter2?.active){content.replaceChildren(Chapter2.report())}
   else if(GameState.sample){
    content.replaceChildren(PatientReport.create());GameState.flags.reportOpened=true;
    if(!GameState.flags.reportPrinted&&['report','print'].includes(GameState.stage)){
     const actions=document.createElement('div');actions.className='report-print-actions';
     const print=document.createElement('button');print.type='button';print.id='report-print';print.textContent='打印病历';
     print.onclick=()=>{if(print.disabled||GameClock.paused||StoryPrompt.active)return;print.disabled=true;FollowupChapter.requestPrint();close()};
     actions.append(print);content.querySelector('.visit-sign').append(actions);
    }
   }
   else{content.replaceChildren(PatientReport.intake());if(!GameState.flags.symptomsRead)PatientReport.typeSymptoms(content.querySelector('.symptoms-line'));GameState.flags.symptomsRead=true}
   VisitRecords.attach(content,window.Chapter3?.active?Chapter3.round:window.Chapter2?.active?2:1);
   $('#computer-back').focus({preventScroll:true});
  }else if(view==='guide'){
   ReadingHint.stop('computer');
   guide.focus({preventScroll:true});
   guide.scrollTop=scrollPosition;
   GameState.flags.workGuideOpened=true;
   requestAnimationFrame(checkRead);
  }else if(view==='home')$('#desktop-mail').focus();
  else if(view==='mail'){renderMail();$('#mail-attachment').focus()}
 }
 function openLetter(letter){
  if(active||GameClock.paused)return;
  currentLetter=letter;open('letter');
 }
 function open(initialView){window.SceneTask?.hide();if(active||GameClock.paused)return;
  if(GameState.stage==='email')PixelArt.warm('assets/computer-guide.png','assets/register-closeup.png');previousFocus=document.activeElement;active=true;document.querySelector('main').inert=true;layer.hidden=false;const next=window.Chapter3?.active||window.Chapter2?.active||GameState.flags.reportAvailable||GameState.flags.vitraInterviewComplete?'home':'mail';const needsRecord=window.Chapter3?.active?['observe','medical','reviewNew'].includes(Chapter3.step):window.Chapter2?.active?Chapter2.step==='medical':!GameState.flags.reportReviewed;records.classList.toggle('unread-report',needsRecord);records.querySelector('small').hidden=!needsRecord;applyView(typeof initialView==='string'?initialView:next);SceneMotion.enter(layer);if((initialView||next)==='mail'){GameState.flags.emailOpened=true;window.dispatchEvent(new Event('computer-mail-opened'));if(GameState.flags.workGuideRead)ReadingHint.arm('computer',layer)}if(matchMedia('(max-width:800px)').matches)requestAnimationFrame(()=>layer.scrollLeft=(layer.scrollWidth-layer.clientWidth)/2)}
 function close(after){if(!active||StoryPrompt.active||GameClock.paused)return;if(view==='guide')leaveGuide();const wasLetter=view==='letter';if(!wasLetter)DialogueJournal.action('离开了诊所电脑。');const wasReport=view==='report';ReadingHint.stop('computer');SceneMotion.change(layer,()=>{active=false;layer.hidden=true;document.querySelector('main').inert=false;previousFocus?.focus({preventScroll:true});if(wasLetter){currentLetter=null;$('.mail-letter').removeAttribute('tabindex');if(typeof after==='function')after();return}window.dispatchEvent(new Event('computer-closed'));if(wasReport)window.dispatchEvent(new Event('patient-report-closed'))})}
 $('#mail-attachment').onclick=()=>setView('guide');$('#mail-close').onclick=()=>view==='letter'?close():setView(view==='guide'?'mail':'home');$('#desktop-mail').onclick=()=>setView('mail');$('#computer-back').onclick=close;
 // 仅电脑外部房间背景退出；屏幕、显示器边框及底座不会误触返回。
 const frame=layer.querySelector('.computer-frame');let press=null;
 frame.addEventListener('pointerdown',e=>press=[e.clientX,e.clientY]);
 frame.addEventListener('click',e=>{if(e.target.closest('button,article,#computer-home'))return;if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])>8)return;const r=frame.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(x<.16||x>.845||y<.125||y>.94||(y>.865&&(x<.34||x>.66)))close()});
 function checkRead(){
  if(!active||view!=='guide'||GameClock.paused||!guide.clientHeight)return;
  const atEnd=guide.scrollHeight-guide.scrollTop-guide.clientHeight<=2;
  if(atEnd)WorkGuide.collect();
 }
 function leaveGuide(){
  checkRead();
  scrollPosition=GameState.flags.workGuideRead?0:guide.scrollTop;
 }
 window.addEventListener('work-guide-read',()=>{updateMailGuidance();if(active)ReadingHint.arm('computer',layer)});
 window.addEventListener('game:pause',checkRead);guide.addEventListener('scroll',checkRead,{passive:true});new ResizeObserver(checkRead).observe(guide);
 document.addEventListener('keydown',e=>{if(!active||StoryPrompt.active||GameClock.paused)return;if(e.key==='Escape'){e.preventDefault();if(view==='guide')setView('mail');else if(['mail','third-mail'].includes(view))setView('home');else close()}});
 return {open,openLetter,close,setView,mailMemory,get active(){return active},get view(){return view}};
})();
;
/* register-data.js */
window.MedicineRegisterData = {
 title:'药剂登记表', introduction:'编号与符号对应柜内原料。按病症查阅作用。', doseNote:'剂量见药方。',
 rows:[
  [1,'□','square','稳定','稳定魔力波动，控制非自主释放，保留能力。'],
  [2,'☾','moon','抑制','降低能力强度与释放频率，减少对外界的影响。'],
  [3,'○','circle','舒缓','缓解焦虑、精神压力及不适。'],
  [4,'◇','diamond','感官增强','增强动态目标与空间边界的辨识能力。'],
  [5,'△','triangle','活力','恢复体力与精神，缓解持续疲劳。'],
  [6,'✦','star','恢复','恢复受损或衰退的机能，如持续视力下降。'],
  [7,'♡','heart','治愈','促进局部裂纹、擦伤与创口恢复。'],
  [8,'☀','sun','适应','提高对光照、噪声及振动等环境刺激的耐受。'],
  [9,'❄','snow','冷却','降低异常体温，缓解魔力积热。']
 ].map(([number,symbol,icon,name,effect])=>({number,symbol,icon,name,effect}))
};
;
/* register.js */
// 登记表特写：保留夹板外观，正文与美术独立，方便后续维护内容。
window.RegisterScene = (() => {
  const data = MedicineRegisterData;
  const main = document.querySelector('main');
  let active = false, previousFocus = null;
  // 使用像素图形避免字体缺字；圆、四角星、太阳与滚轮锁共用形状。
  const icons = {
    triangle: '<path d="M10 2h2v4h2v4h2v4h2v4H2v-4h2v-4h2V6h2V2h2" fill="none" stroke="currentColor" stroke-width="2"/>',
    square: '<path d="M3 3h14v14H3z" fill="none" stroke="currentColor" stroke-width="2"/>',
    circle: '<path d="M6 2h8v2h2v2h2v8h-2v2h-2v2H6v-2H4v-2H2V6h2V4h2z" fill="none" stroke="currentColor" stroke-width="2"/>',
    diamond: '<path d="M10 2l8 8-8 8-8-8z" fill="none" stroke="currentColor" stroke-width="2"/>',
    moon: '<path d="M12 1H8v2H5v3H3v8h2v3h3v2h6v-2h-4v-2H8v-3H7V7h1V4h2V2h2z"/>',
    star: '<path d="M9 1h2v4h2v2h2v2h4v2h-4v2h-2v2h-2v4H9v-4H7v-2H5v-2H1V9h4V7h2V5h2z"/>',
    heart: '<path d="M10 5L7 2H4L2 4v5l8 9 8-9V4l-2-2h-3z" fill="none" stroke="currentColor" stroke-width="2"/>',
    sun: '<path d="M8 6h4v2h2v4h-2v2H8v-2H6V8h2zM9 0h2v4H9zM9 16h2v4H9zM0 9h4v2H0zM16 9h4v2h-4zM2 2h3v3H2zM15 2h3v3h-3zM2 15h3v3H2zM15 15h3v3h-3z"/>',
    snow: '<path d="M10 1v18M2 5l16 10M2 15L18 5M6 2l4 3 4-3M6 18l4-3 4 3M2 9l4-2V3M18 11l-4 2v4M2 11l4 2v4M18 9l-4-2V3" fill="none" stroke="currentColor" stroke-width="1.5"/>'
  };
  function symbolMarkup(row) {
    return `<svg class="medicine-symbol" role="img" aria-label="${row.symbol}" viewBox="0 0 20 20" shape-rendering="crispEdges">${icons[row.icon]}</svg>`;
  }
  const layer = document.createElement('section');
  layer.id = 'register-scene';
  layer.hidden = true;
  layer.setAttribute('aria-label', '药剂登记表特写');
  layer.innerHTML = `<div class="register-frame">
    <img class="register-backdrop" loading="lazy" src="assets/register-closeup.png" alt="桌上的原式黄铜夹板与药剂登记表" draggable="false">
    <article class="register-paper" tabindex="0" aria-label="药剂登记表，完整一页">
      <h1>${data.title}</h1><p class="register-note">${data.introduction}<strong>${data.doseNote}</strong></p>
      <table aria-label="九种药剂的序号、符号、类型与功能">
        <colgroup><col class="register-number"><col class="register-symbol"><col class="register-name"><col class="register-effect"></colgroup>
        <thead><tr><th scope="col">序号</th><th scope="col">符号</th><th scope="col">药剂类型</th><th scope="col">功能</th></tr></thead>
        <tbody>${data.rows.map(row => `<tr><td>${row.number}</td><td>${symbolMarkup(row)}</td><th scope="row">${row.name}</th><td>${row.effect}</td></tr>`).join('')}</tbody>
      </table>
    </article>
  </div><button id="register-back" aria-label="关闭登记表，返回门诊">×</button>`;
  document.body.append(layer);
  const frame = layer.querySelector('.register-frame');
  const paper = layer.querySelector('.register-paper');
  const back = layer.querySelector('#register-back');

  // 将整张文字矩形映射到纸面的四角：上窄下宽，文字/表格/符号一起变化。
  function alignPaper(frameNode=frame,paperNode=paper) {
    const frame=frameNode,paper=paperNode;
    const fw=frame.clientWidth,fh=frame.clientHeight;
    if(!fw||!fh)return;
    const topWidth=Math.min(fw*.365,innerWidth*.84),bottomWidth=Math.min(fw*.435,innerWidth*.94);
    const center=fw/2,y0=fh*.24,y1=fh*.79,W=topWidth,H=y1-y0;
    const points=[[center-topWidth/2,y0],[center+topWidth/2,y0],[center+bottomWidth/2,y1],[center-bottomWidth/2,y1]];
    const [[x0,t0],[x1,t1],[x2,t2],[x3,t3]]=points;
    const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=t1-t2,dy2=t3-t2,dy3=t0-t1+t2-t3;
    const den=dx1*dy2-dx2*dy1,g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den;
    const a=x1-x0+g*x1,b=x3-x0+h*x3,d=t1-t0+g*t1,e=t3-t0+h*t3;
    paper.style.width=W+'px';paper.style.height=H+'px';
    paper.style.transform=`matrix3d(${[a/W,d/W,0,g/W,b/H,e/H,0,h/H,0,0,1,0,x0,t0,0,1].join(',')})`;
    // 纸面透视保持不变，把标题、说明和九行内容一起排进一页。
    let size=Math.min(32,W*.038,H*.04);paper.style.fontSize=size+'px';
    while((paper.scrollHeight>paper.clientHeight+1||paper.scrollWidth>paper.clientWidth+1)&&size>8){size-=.25;paper.style.fontSize=size+'px'}
    paper.scrollTop=0;
  }
  new ResizeObserver(()=>alignPaper()).observe(frame);
  window.addEventListener('resize',()=>alignPaper());
  document.fonts.ready.then(()=>{if(active)alignPaper()});

  function open() {
    if (active || StoryPrompt.active || GameClock.paused) return;
    previousFocus = document.activeElement;
    DialogueJournal.action('查看了药剂登记表。');active = true;
    main.inert = true;
    layer.hidden = false;
    alignPaper();
    GameState.flags.registerOpened = true;
    GameState.flags.registerRead = true;
    SceneMotion.enter(layer);
    paper.focus({ preventScroll: true });ReadingHint.arm('register',layer);
  }
  function close() {
    if (!active || StoryPrompt.active || GameClock.paused) return;ReadingHint.stop('register');DialogueJournal.action('收起了药剂登记表。');
    SceneMotion.change(layer, () => {
      active = false;
      layer.hidden = true;
      main.inert = false;
      previousFocus?.focus({ preventScroll: true });window.dispatchEvent(new Event('register-closed'));
    });
  }
  back.onclick = close;
  // 点击夹板之外的桌面返回；拖动阅读时不误触返回。
  let press = null;
  frame.addEventListener('pointerdown', e => { press = [e.clientX, e.clientY]; });
  frame.addEventListener('click', e => {
    if (e.target.closest('article')) return;
    if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 8) return;
    const rect = frame.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
    if (x < .18 || x > .82 || y > .97) close();
  });
  document.addEventListener('keydown', e => {
    if (active && !StoryPrompt.active && !GameClock.paused && e.key === 'Escape' && !UI.modal.open) { e.preventDefault(); close(); }
  });
  function createReadView(){
    const copy=frame.cloneNode(true),page=copy.querySelector('.register-paper');
    const align=()=>alignPaper(copy,page);const observer=new ResizeObserver(align);observer.observe(copy);
    return {element:copy,align,dispose:()=>observer.disconnect()};
  }
  return { open, close, createReadView, symbolMarkup, get active() { return active; } };
})();
;
/* encounter-data.js */
// Restored dialogue beats from the 2026-12-02 delivery, retaining current symptom facts and IDs.
window.EncounterScript = [
 {id:'door-question',shot:'door',speaker:'？？？',text:'请问，里面有人吗？'},
 {id:'door-eyes',speaker:'？？？',text:'您能先别看我的眼睛吗？'},
 {id:'invite',speaker:'player',text:'有的，请进。'},
 {id:'surprise',shot:'look-down',speaker:'player',text:'……什么？'},
 {id:'snake-glasses',speaker:'？？？',text:'一会就好！我要给我的头发戴个眼镜。'},
 {id:'introduce',shot:'worried',speaker:'Vitra',text:'您好！我是 Vitra，一只美杜莎。'},
 {id:'greeting',speaker:'player',text:'您好……'},
 {id:'safe',shot:'neutral',speaker:'Vitra',text:'别担心，只要我戴着眼镜，您暂时还是安全的。'},
 {id:'sit',speaker:'player',text:'好的，Vitra，请坐。有什么我可以帮您的吗？'},
 {id:'goggles',insert:'goggles'},
 {id:'medicine-question',shot:'worried',speaker:'Vitra',text:'有什么药可以不再让我把别人变成石头吗？'},
 {id:'accident',speaker:'Vitra',text:'上周产品展示会上，我头发的防护眼镜突然裂了。我的同事过来帮忙，刚好和它对上了眼……'},
 {id:'petrified',speaker:'player',text:'他被石化了？'},
 {id:'recovered',shot:'happy',speaker:'Vitra',text:'是的，不过他已经恢复了！'},
 {id:'assessment',shot:'sad',speaker:'Vitra',text:'公司要求我重新接受能力安全评估，在拿到新的证明之前，我不能继续负责现场项目。'},
 {id:'anxiety',speaker:'Vitra',text:'我一想到会石化别人就好紧张'},
 {id:'control',speaker:'player',text:'所以您希望用药物控制能力？'},
 {id:'cost',shot:'pointing',speaker:'Vitra',text:'我不想再伤害别人，而且我没那么多钱去买那么多副眼镜！我头上的每一条蛇都需要佩戴眼镜！'},
 {id:'treatment',shot:'neutral',speaker:'player',text:'我明白了。我们看看有哪些治疗方案。'},
 {id:'confirm-symptoms',speaker:'player',text:'我先确认一下你的情况。'}
];
window.MedicineChoices = [
 {id:'stabilizer',name:'稳定药',image:'assets/scene345/potion-green.png',effect:'预计改善能力控制，保留能力。',harmony:57},
 {id:'suppressant',name:'抑制药',image:'assets/scene345/potion-blue.png',effect:'预计降低能力强度。',harmony:92}
];
;
/* name-entry.js */
// 名字只保存在本轮游戏中。重玩从命名重新开始，不写入浏览器持久存储。
window.NameEntry=(()=>{
 const dialog=document.createElement('dialog');dialog.id='name-dialog';dialog.setAttribute('aria-labelledby','name-title');
 dialog.innerHTML='<form id="name-form" class="name-card"><h2 id="name-title">药剂师</h2><fieldset class="pharmacist-choice"><legend>选择性别</legend><label><input type="radio" name="appearance" value="male" checked><span>男</span></label><label><input type="radio" name="appearance" value="female"><span>女</span></label></fieldset><div class="name-fields"><input id="pharmacist-name" name="pharmacist" aria-label="药剂师姓名" autocomplete="off" maxlength="48" required aria-describedby="name-help" placeholder="输入你的名字"><button type="submit">领取工作证</button></div><p id="name-help" role="status">1—12 个字，后续对话会使用这个名字。</p></form>';
 document.body.append(dialog);const form=dialog.querySelector('form'),input=dialog.querySelector('#pharmacist-name'),help=dialog.querySelector('#name-help');let done=null,submitting=false;
 function open(){if(dialog.open)return;submitting=false;input.value='';help.textContent='1—12 个字，后续对话会使用这个名字。';dialog.showModal();GameMenu.sync();SceneMotion.enter(dialog);input.focus({preventScroll:true});return new Promise(resolve=>done=resolve)}
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(GameClock.paused||submitting)return;
  const name=input.value.trim().replace(/[\u0000-\u001f\u007f]/g,'');
  if(!name||Array.from(name).length>12){help.textContent='请输入 1—12 个字的名字。';input.setAttribute('aria-invalid','true');input.focus();return}
  submitting=true;GameState.pharmacistName=name;GameState.flags.registeredName=name;GameState.flags.pharmacistGender=form.elements.appearance.value;input.removeAttribute('aria-invalid');
  let exit;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){exit=GameClock.animate(dialog,[{opacity:1},{opacity:0}],{duration:450,easing:'ease-in-out',fill:'forwards'});await exit.finished}
  dialog.close();exit?.cancel();GameMenu.sync();done?.(name);done=null;
 });
 dialog.addEventListener('cancel',e=>e.preventDefault());
 return {open,get active(){return dialog.open}};
})();
;
/* narrative-dialogue.js */
// 玩家点击可先展开整句，再次点击继续。连续台词不反复淡入/淡出框体。
window.NarrativeDialogue=(()=>{
 const box=document.querySelector('#dialogue');document.body.append(box);box.innerHTML='<button id="conversation-next" type="button"><span id="conversation-speaker"></span><span class="conversation-text"><span id="conversation-measure" aria-hidden="true"></span><span id="conversation-line" aria-hidden="true"></span></span><small id="conversation-continue">点击继续 ▸</small></button>';
 const button=box.querySelector('button'),speaker=box.querySelector('#conversation-speaker'),line=box.querySelector('#conversation-line'),more=box.querySelector('small');
 let text='',characters=[],cursor=0,timer=null,resolveLine=null,opening=false,typing=false,visibilityAnimation=null,visibilityVersion=0;
 let endOnReveal=false;
 function speakerName(entry,playerName=GameState.pharmacistName){
  if(entry.speaker==='player')return playerName;
  if(entry.speaker==='终端'&&entry.id?.includes('-c4-recognition-'))return '？？？';
  return entry.speaker;
 }
 function finishPage(){const finish=resolveLine;resolveLine=null;finish?.()}
 function reveal(){
  GameClock.clearTimeout(timer);timer=null;cursor=characters.length;line.textContent=text;typing=false;
  if(endOnReveal){more.hidden=true;finishPage();return}
  more.textContent='点击继续 ▸';more.hidden=false;
 }
 function tick(){if(cursor>=characters.length){reveal();return}line.textContent+=characters[cursor++];if(endOnReveal&&cursor===characters.length){reveal();return}timer=GameClock.setTimeout(tick,26)}
 async function showPage(entry,{host=document.body,advanceOnReveal=false}={}){
  if(!entry?.text?.trim())return;
  if(resolveLine)throw Error('上一句对话尚未完成');
  const version=++visibilityVersion;
  visibilityAnimation?.cancel();visibilityAnimation=null;
  GameClock.clearTimeout(timer);
  delete box.dataset.passive;
  if(box.parentNode!==host)host.append(box);
  box.dataset.entry=entry.id||'';
  box.dataset.kind=entry.speaker==='player'&&entry.text.startsWith('（')?'thought':'speech';
  endOnReveal=advanceOnReveal;
  const wasHidden=box.hidden;opening=wasHidden;button.disabled=false;text=entry.text;characters=Array.from(text);cursor=1;typing=true;line.textContent=characters[0];box.querySelector('#conversation-measure').textContent=text;
  speaker.textContent=speakerName(entry);
  speaker.style.fontSize=Array.from(speaker.textContent).length>8?'clamp(17px,1.7vw,23px)':'';
  button.setAttribute('aria-label',speaker.textContent+'：'+text+(endOnReveal?'':'。点击继续'));more.textContent='';more.hidden=true;
  const completed=new Promise(resolve=>resolveLine=resolve);
  // 首个字与框体同时出现，打字与入场并行；连续台词不留下空白帧。
  box.hidden=false;timer=GameClock.setTimeout(tick,26);
  window.dispatchEvent(new CustomEvent('narrative:line',{detail:{...entry,role:entry.speaker,speaker:speaker.textContent}}));window.dispatchEvent(new Event('statechange'));
  if(wasHidden&&!matchMedia('(prefers-reduced-motion: reduce)').matches){visibilityAnimation=GameClock.animate(box,[{opacity:0},{opacity:1}],{duration:200,easing:'ease-in-out'});try{await visibilityAnimation.finished}catch{}}
  if(version!==visibilityVersion)return completed;
  opening=false;if(!GameClock.paused)button.focus({preventScroll:true});
  return completed;
 }
 // Dialogue IDs remain stable so old journals still reach the same scene.
 const thoughts=new Set(['clinic-arrival','diagnosis-thought','cabinet-locked','old-guide-discovery','recipe-note','ch2-crossing-3']);
 const breaks={
  accident:['他已经恢复了','我一想到会石化别人'],
  'diagnosis-thought':['我得把两个问题'],
  'recipe-note':['登记表早就'],
  'ch2-arrival-1':['有时明明'],
  'ch2-diagnosis-0':['这和 Vitra'],
  'ch2-galleryArrival-0':['奇怪'],
  'ch2-solved-0':['可是旧版','这里到底']
 };
 let resumePage=null;
 function format(entry){
  const id=(entry.id||'').split('~')[0];
  const thought=entry.speaker==='player'&&(/^ch3-\d+-(leave|missingBody|difference|comparisonThought|recipeThought|mailThought)-|^ch3-(transferred|transferRecord|permission|passageStatus)-note-/.test(id)||thoughts.has(id)||/^ch2-(hint|missing|diagnosis|galleryArrival|secret|labArrival|darkness|ink|discovery|solved|learned)-/.test(id));
  return thought&&!entry.text.startsWith('（')?'（'+entry.text+'）':entry.text;
 }
 async function say(entry,options){
  if(!entry?.text)return;
  let tail=entry.text.replace(/(?<!\.)\.\.\.(?!\.)/g,'……').replace(/(?<!…)…(?!…)/g,'……');
  const pages=[];
  for(const marker of breaks[entry.id]||[]){
   const split=tail.indexOf(marker);
   if(split>0){pages.push(tail.slice(0,split));tail=tail.slice(split)}
  }
  pages.push(tail);
  const target=resumePage?.split('~');
  const first=target?.[0]===entry.id?Math.min(pages.length-1,Math.max(0,Number(target[1]||1)-1)):0;
  if(target?.[0]===entry.id)resumePage=null;
  for(let i=first;i<pages.length;i++){
   const part={...entry,id:i?entry.id+'~'+(i+1):entry.id,text:pages[i]};
   await showPage({...part,text:format(part)},options);
  }
 }
 function next(){if(GameClock.paused||opening||box.hidden||!resolveLine)return;if(typing){reveal();return}finishPage()}
 // Keep a completed thought in the same dialogue frame without capturing puzzle input.
 function hold(entry,{repeat=false}={}){
  if(resolveLine||!entry?.text)return;
  ++visibilityVersion;visibilityAnimation?.cancel();visibilityAnimation=null;
  GameClock.clearTimeout(timer);timer=null;opening=false;typing=false;
  text=format(entry);characters=Array.from(text);cursor=characters.length;
  box.dataset.entry=entry.id||'';box.dataset.kind='thought';box.dataset.passive='true';
  speaker.textContent=speakerName(entry);
  line.textContent=text;box.querySelector('#conversation-measure').textContent=text;
  more.hidden=true;button.disabled=true;button.setAttribute('aria-label',speaker.textContent+'：'+text);
  if(box.parentNode!==document.body)document.body.append(box);box.hidden=false;
  if(repeat){
   // Reuse the passive frame so the bag remains operable while the thought repeats.
   function typeThought(){
    if(!box.dataset.passive||box.dataset.entry!==entry.id)return;
    cursor++;
    line.textContent=characters.slice(0,cursor).join('');
    if(cursor===characters.length){
     cursor=0;timer=GameClock.setTimeout(typeThought,6000);
    }else timer=GameClock.setTimeout(typeThought,32);
   }
   cursor=0;typeThought();
  }
  window.dispatchEvent(new Event('statechange'));
 }
 async function hide(){
  window.NarrativeDialogue?.puzzleCleanup?.();if(window.NarrativeDialogue)NarrativeDialogue.puzzleCleanup=null;
  if(box.hidden)return;const version=++visibilityVersion;GameClock.clearTimeout(timer);typing=false;opening=true;
  const opacity=Number(getComputedStyle(box).opacity);visibilityAnimation?.cancel();
  let exit;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){exit=GameClock.animate(box,[{opacity},{opacity:0}],{duration:160,easing:'ease-in-out',fill:'forwards'});visibilityAnimation=exit;try{await exit.finished}catch{}}
  if(version!==visibilityVersion)return;
  // 隐藏后才解除末帧，避免淡出完成又亮回一帧。
  box.hidden=true;delete box.dataset.passive;if(box.parentNode!==document.body)document.body.append(box);exit?.cancel();visibilityAnimation=null;opening=false;window.dispatchEvent(new Event('statechange'));
 }
 button.onclick=next;
 UI.dialogue=async rows=>{for(const row of rows)await say(row);await hide()};UI.next=next;
 return {say,next,hide,hold,format,speakerName,resuming:id=>resumePage?.split('~')[0]===id,resumeAt:id=>{resumePage=id},get active(){return !box.hidden&&!box.dataset.passive},get held(){return !box.hidden&&!!box.dataset.passive},get typing(){return typing},get busy(){return opening},get text(){return text},get speaker(){return speaker.textContent}};
})();
;
/* encounter.js */
// 场景3：独立镜头、情绪立绘与原门诊共存。所有等待和动作都服从 GameClock。
window.Encounter=(()=>{
 const root='assets/scene345/';
 const portraits={neutral:'assets/pixel-unified-v1/vitra-neutral.png',happy:'assets/pixel-unified-v1/vitra-happy.png',worried:'assets/pixel-unified-v1/vitra-worried.png',sad:'assets/pixel-unified-v1/vitra-sad.png',pointing:'assets/pixel-unified-v1/vitra-pointing.png'};
 const images={door:'assets/scene345/door-closed.png','look-down':'assets/polish17/door-look-down.png',goggles:'assets/pixel-unified-v1/broken-goggles.png'};
 const layer=document.createElement('section');layer.id='encounter-scene';layer.hidden=true;layer.setAttribute('aria-label','首次接诊');
 layer.innerHTML='<div class="encounter-visual"><img class="encounter-background" alt=""></div><button id="inspect-goggles" hidden aria-label="查看破损护目镜，点击继续"><span>点击继续 ▸</span></button>';
 document.body.append(layer);
 const visual=layer.querySelector('.encounter-visual'),backdrop=layer.querySelector('.encounter-background'),inspect=layer.querySelector('#inspect-goggles');
 const scene=document.querySelector('#scene'),hotspots=document.querySelector('#hotspots');
 // 接诊时用固定的同一款椅子覆盖原空椅；离开时恢复原背景。
 // 椅子与人物合成到同一个离屏帧，桌沿和完整黄铜夹子在最前。
 const portrait=document.createElement('div');portrait.id='vitra-seated';portrait.className='encounter-portrait';portrait.hidden=true;portrait.setAttribute('aria-label','Vitra 坐在病人椅上');hotspots.before(portrait);
 const foreground=document.createElement('div');foreground.id='clinic-foreground';foreground.innerHTML='<img class="desk-foreground" alt=""><img class="foreground-mug-copy" data-clinic="assets/clinic-single-handle-source.png" alt="">';foreground.querySelector('.desk-foreground').dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(foreground);
 // 黄铜夹子高出桌沿，独立前景必须包含它的完整轮廓，不能按水平桌沿截断。
 const registerClip=document.createElement('img');registerClip.id='register-clip-foreground';registerClip.alt='';registerClip.dataset.clinic=SCENE_DEFAULTS.background;hotspots.before(registerClip);
 const seated=portrait;
 let active=false,started=false,current='',inspectResolve=null,inspectReady=false;
 // Native-size, integer-positioned art: no per-expression stretching or recolouring.
 // Anchors align the bridge of the goggles despite the slightly different source crops.
 const anchors={neutral:[548,608],sad:[548,608],happy:[548,608],worried:[548,608],pointing:[548,608]};
 // Decode only the required expression and the shared chair. Cache the final frames,
 // not five more decoded full-size copies of their inputs.
 const frames=new Map(),pendingFrames=new Map();
 let chair;
 async function decode(src){
  const img=new Image();img.src=src;
  try{await img.decode()}catch{await GameClock.wait(120);await img.decode()}
  return img;
 }
 function warmPose(mood){
  if(!frames.has(mood)&&!pendingFrames.has(mood)&&portraits[mood])
   PixelArt.warm(!chair&&root+'v9/chair-fill.png',portraits[mood]);
 }
 function prepareFrame(mood){
  if(frames.has(mood))return Promise.resolve();
  if(pendingFrames.has(mood))return pendingFrames.get(mood);
  chair??=decode(root+'v9/chair-fill.png').catch(()=>{chair=null;return null});
  const task=Promise.all([chair,decode(portraits[mood])]).then(([chairFill,img])=>{
   const cached=canvas(),ctx=cached.getContext('2d');ctx.imageSmoothingEnabled=false;
   if(chairFill)ctx.drawImage(chairFill,45,426);
   const [x,y]=anchors[mood];ctx.drawImage(img,694-x,620-y);
   frames.set(mood,cached);
  }).catch(e=>console.warn('Portrait unavailable',mood,e)).finally(()=>pendingFrames.delete(mood));
  pendingFrames.set(mood,task);return task;
 }
 function canvas(){const c=document.createElement('canvas');c.width=1344;c.height=1470;c.className='vitra-body';return c}
 const surface=canvas(),previous=canvas();surface.setAttribute('role','img');previous.setAttribute('aria-hidden','true');previous.hidden=true;portrait.append(surface,previous);
 const ink=surface.getContext('2d'),oldInk=previous.getContext('2d');ink.imageSmoothingEnabled=oldInk.imageSmoothingEnabled=false;
 let poseRequest=0,poseAnimation=null,lastMood='neutral',departure=null;
 function makePortrait(target,mood){
  const ready=frames.get(mood);if(!ready)return false;
  ink.globalCompositeOperation='copy';ink.drawImage(ready,0,0);
  target.dataset.mood=mood;surface.dataset.artSource=portraits[mood];surface.dataset.ready='true';
  surface.setAttribute('aria-label','Vitra：'+({neutral:'平静',happy:'和小蛇一起开心地微笑',worried:'担忧',sad:'低落',pointing:'指着头发上的小蛇'}[mood])+'，所有小蛇佩戴双镜片护目镜');
  lastMood=mood;GameState.flags.vitraMood=mood;
  window.dispatchEvent(new CustomEvent('encounter:pose',{detail:{mood}}));
  return true;
 }
 function cancelPose(){poseAnimation?.cancel();poseAnimation=null;previous.hidden=true}
 async function changePose(next){
  if(portrait.dataset.mood===next&&surface.dataset.ready)return;
  if(!frames.has(next))return; // A failed optional image must never erase the visible frame.
  cancelPose();
  const blend=!portrait.hidden&&surface.dataset.ready&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(blend){oldInk.globalCompositeOperation='copy';oldInk.drawImage(surface,0,0);previous.hidden=false}
  makePortrait(portrait,next);
  if(blend){
   const animation=GameClock.animate(previous,[{opacity:1},{opacity:0}],{duration:140,easing:'ease-out',fill:'forwards'});poseAnimation=animation;
   try{await animation.finished}catch{} // Superseded requests and leaving cancel safely.
   if(poseAnimation===animation){previous.hidden=true;animation.cancel();poseAnimation=null}
  }
 }
 async function shot(next){
  if(current===next)return;
  if(portraits[next])await prepareFrame(next);
  else if(images[next])await PixelArt.prepare(images[next]);
  const initial=layer.hidden,wasPortrait=!!portraits[current],isPortrait=!!portraits[next];
  const changeBackdrop=()=>{backdrop.hidden=false;PixelArt.assign(backdrop,images[next]);backdrop.alt=next==='goggles'?'桌面上的破损护目镜':next==='look-down'?'向下看门槛与迈入的双脚，没有镜子':'诊所门口'};
  layer.hidden=false;
  if(wasPortrait&&isPortrait)await changePose(next);
  else if(isPortrait){
   // 人物已在门诊中就位，仅把上一个特写镜头移走。
   makePortrait(portrait,next);portrait.hidden=false;
   await SceneMotion.exit(visual,()=>{backdrop.hidden=true});
  }else if(wasPortrait){
   changeBackdrop();SceneMotion.enter(visual);await GameClock.wait(SceneMotion.duration);
   portrait.hidden=true;
  }else{
   if(initial){changeBackdrop();SceneMotion.enter(layer)}else SceneMotion.change(visual,changeBackdrop,{zIndex:26});
   await GameClock.wait(SceneMotion.duration);
  }
  current=next;layer.dataset.shot=next;
  window.dispatchEvent(new CustomEvent('encounter:shot',{detail:{shot:next}}));
 }
 async function showInsert(){
  await NarrativeDialogue.hide();await shot('goggles');inspect.hidden=false;inspectReady=false;inspect.focus();
  const next=new Promise(resolve=>inspectResolve=resolve);await GameClock.wait(650);inspectReady=true;await next;inspect.hidden=true;
 }
 inspect.onclick=()=>{if(!inspectReady||GameClock.paused)return;inspectReady=false;DialogueJournal.action('查看了破损的护目镜。');inspectResolve?.();inspectResolve=null};
 async function start(fromId=null){
  if(started||active)return;started=true;active=true;GameState.setStage('vitra');document.querySelector('main').inert=true;
  const first=Math.max(0,EncounterScript.findIndex(e=>e.id===fromId));
  if(!first){await shot('door');ClinicAudio.knock();
  // 三下敲门与音效同节奏；仅门口镜头轻震，台词与 UI 保持稳定。
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const taps=[0,380,790];
   for(const delay of taps)GameClock.setTimeout(()=>{
    if(current!=='door')return;
    GameClock.animate(visual,[{transform:'translateX(0)'},{transform:'translateX(-3px)',offset:.16},{transform:'translateX(2px)',offset:.38},{transform:'translateX(-1px)',offset:.65},{transform:'translateX(0)'}],{duration:210,easing:'ease-out'});
   },delay);
  }
  await GameClock.wait(1300);
  }else if(!EncounterScript[first].shot&&!EncounterScript[first].insert){
   const prior=EncounterScript.slice(0,first).reverse().find(e=>e.shot);
   await shot(prior?.shot||'door');
  }
  for(let i=first;i<EncounterScript.length;i++){
   const entry=EncounterScript[i];
   const future=EncounterScript.slice(i+1).find(row=>row.insert||row.shot);
   if(future?.insert)PixelArt.warm(images.goggles);
   else if(portraits[future?.shot])warmPose(future.shot);
   else if(images[future?.shot])PixelArt.warm(images[future.shot]);
   if(entry.insert){await showInsert();continue}if(entry.shot){if(entry.shot==='look-down'||(!portraits[current]&&portraits[entry.shot]))await NarrativeDialogue.hide();await shot(entry.shot)}await NarrativeDialogue.say(entry)}
  await NarrativeDialogue.hide();seated.hidden=false;
  layer.hidden=true;active=false;
  GameState.flags.vitraInterviewComplete=true;document.querySelector('main').inert=false;GameState.setStage('diagnosis');
  await StoryPrompt.show(['观察 Vitra 的反应后，点击电脑打开病历，记录本次症状。']);
  document.querySelector('[data-id="computer"]')?.focus({preventScroll:true});
 }
 async function pose(mood=lastMood){
  if(!portraits[mood])return;
  departure?.cancel();departure=null;portrait.style.removeProperty('opacity');const request=++poseRequest;await prepareFrame(mood);if(request!==poseRequest)return;
  await changePose(mood);if(request!==poseRequest)return;
  if(surface.dataset.ready){portrait.hidden=false;current=portrait.dataset.mood}
 }
 async function leave(){
  ++poseRequest;cancelPose();layer.hidden=true;active=false;current='';
  if(portrait.hidden)return;
  if(departure){try{await departure.finished}catch{}return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){portrait.hidden=true;return}
  const fade=GameClock.animate(portrait,[{opacity:Number(getComputedStyle(portrait).opacity)},{opacity:0}],{duration:550,easing:'ease-in-out',fill:'forwards'});departure=fade;
  try{await fade.finished;if(departure===fade){portrait.hidden=true;fade.cancel();departure=null}}catch{}
 }
 window.addEventListener('chapter:stage',({detail})=>{
  if(detail==='prepare')PixelArt.warm('art-revision/workbench.png',images.door,images['look-down']);
 });
 const previewMood=new URLSearchParams(location.search).get('portrait');if(GameState.mode==='explore'&&portraits[previewMood])pose(previewMood);
 return {start,pose,warmPose,leave,get ready(){return prepareFrame(lastMood)},get mood(){return lastMood},get active(){return active},get shot(){return current},get inspecting(){return !inspect.hidden},get inspectReady(){return inspectReady}};
})();
;
/* analyzer.js */
window.AnalyzerScene = {
 hasSamples(){return !!window.VisitRecords?.samples().length||!!window.Chapter3?.hasZeroSample},
 open(collection=false){
  const paper=document.createElement('article');paper.className='item-paper assay';
  const title=document.createElement('h1');title.textContent=collection?'留样':'药剂分析仪';paper.append(title);
  const samples=VisitRecords.samples();
  const note=document.createElement('p'),result=document.createElement('p');
  result.setAttribute('aria-live','polite');paper.append(note);
  note.textContent=collection?'选择留样查看配方。':samples.length?'选择已留存的治疗样本。':'暂无可检测样本';
  const choices=document.createElement('div');choices.className='assay-samples';paper.append(choices);
  for(const sample of samples){
   const label=VisitRecords.sampleLabel(sample.round,sample.patient);
   const test=document.createElement('button');test.type='button';test.textContent=label;
   test.onclick=()=>{
    if(collection){
     note.textContent=label;
     result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ');
     return;
    }
    const med=MedicineChoices.find(x=>x.id===sample.medicine);
    DialogueJournal.action('检测了 '+sample.patient+' 的留样，和谐指数为 '+sample.harmony+' / 100。');
    note.textContent=label+' · 检测结果';
    result.textContent=sample.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')+'　｜　和谐指数 '+sample.harmony+' / 100。'+(sample.round>=7?FinalTreatment.evaluation(sample):med.effect);
   };choices.append(test);
  }
  if(collection&&Chapter3.hasZeroSample){
   const zero=document.createElement('button');zero.type='button';zero.textContent=VisitRecords.sampleLabel(null,'000号');
   zero.onclick=()=>InventoryUI.read('零号历史留样',Chapter4.sampleCard(),{type:'zero-sample'});
   choices.append(zero);
  }
  paper.append(result);InventoryUI.read(collection?'留样':'留样检测',paper);
 },close(){}
};
;
/* interaction-guidance.js */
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
;
/* chapter1.js */
window.Chapter1 = (() => {
 const flags=GameState.flags;
 const saveKey='crock.chapter1.final.v1';
 const safeStages=['email','register','prepare','ready','diagnosis','brew','treatment','report','print','archive','old_guide','scene8_complete'];
 function save(stage=GameState.stage){
  if(GameState.restoring||window.Chapter2?.active||GameState.mode!=='story'||!safeStages.includes(stage))return;
  try{StoryStorage.setItem(saveKey,JSON.stringify({version:1,historyVersion:2,stage,flags:{...flags},name:GameState.pharmacistName,sample:GameState.sample||null,treatmentRecords:GameState.treatmentRecords,journal:DialogueJournal.entries}))}
  catch{ItemNotice.show('本机存档写入失败，请保持此页面打开。')}
 }
 function saved(){
  try{const s=JSON.parse(StoryStorage.getItem(saveKey));if(s?.version!==1||!safeStages.includes(s.stage)||!s.flags)return null;
   const treated=['treatment','report','print','archive','old_guide','scene8_complete'].includes(s.stage);
   if(treated){const v=s.sample,base=v?.medicine==='stabilizer'?1:v?.medicine==='suppressant'?2:0;
    if(!base||v.round!==1||v.patient!=='Vitra'||v.harmony!==(base===1?57:92)||!(v.sealed??v.cooled)||!['完成','跳'].includes(v.heat)||v.formula?.length!==2||!v.formula.some(t=>t.id===base&&t.ml===3)||!v.formula.some(t=>t.id===3&&t.ml===2))return null;
   }else if(s.sample)return null;
   return s}catch{}return null;
 }
 function badge(afterClose=null){
  const page=document.createElement('article');page.className='staff-badge';
  page.innerHTML=`<div class="credential-face"><span class="badge-clinic">能力调适诊所</span>
   <img class="badge-photo" alt="药剂师半身证件照" src="ui-assets/pharmacist-${GameState.flags.pharmacistGender==='female'?'female':'male'}.png">
   <div class="credential-fields"><h1>药剂师</h1><dl>
    <div><dt>姓名</dt><dd class="badge-name"></dd></div>
    <div><dt>工作编号</dt><dd class="badge-number">STIN20213303</dd></div>
   </dl></div></div>`;
  page.querySelector('.badge-name').textContent=GameState.pharmacistName;
  page.classList.toggle('long-name',Array.from(GameState.pharmacistName).length>8);
  InventoryUI.read('药剂师',page,{type:'staff-badge',afterClose});
 }
 function replay(startIndex=0){
  const history=ClinicHistory.create(()=>InventoryUI.closeReader(),{replay:true,startIndex});
  InventoryUI.read(ClinicHistory.title,history.element,{cleanup:history.cleanup,type:'history'});history.focus();
 }
 function collectHistory(){
  GameState.addItem({id:'opening',name:ClinicHistory.title,icon:'assets/history/01_两个世界.png',inspect:replay});
 }
 function collectBadge(){
  if(!GameState.pharmacistName)return;
  GameState.addItem({id:'badge',name:'工作证',icon:'art-revision/staff-credential.png',inspect:badge});
 }
 function collectGuide(){flags.guideCollected=true;GameState.addItem({id:'current_guide',name:'现行调适指南',icon:'assets/guide-icon.svg'});if(GameState.stage==='email')save('register')}
 function collectRegister(){flags.registerCollected=true;GameState.addItem({id:'medicine_register',name:'药剂登记表',icon:'assets/register-icon.svg'})}
 function collectManual(){GameState.addItem({id:'manual',name:'药方',icon:'assets/guide-icon.svg',inspect:Dispensary.recipe});save()}
 function collectOld(){
  collectManual();
  GameState.addItem({id:'old_guide',name:'旧指南',icon:'assets/guide-icon.svg'});
 }
 async function guideClosed(){
  if(!flags.guideCollected||!['email','guide'].includes(GameState.stage))return;
  GameState.setStage('register');await StoryPrompt.show(['点击药剂登记表，了解全部九种原料的名称、符号、编号及功能。'])
 }
 async function registerClosed(){
  if(GameState.stage!=='register'||!flags.registerRead)return;
  collectRegister();GameState.setStage('prepare');await StoryPrompt.show(['点击配药柜，查看储备原料及当前已掌握的配方。']);
 }
 async function diagnosed(){
  if(GameState.stage!=='diagnosis'||!flags.symptomsRead)return;
  GameState.setStage('brew');await NarrativeDialogue.say({id:'diagnosis-thought',speaker:'player',text:'她的石化能力还不稳定，而且这次事故让她很紧张。我得把两个问题都考虑进去。'});await NarrativeDialogue.hide();
  await StoryPrompt.show(['点击配药柜，根据本次症状和药方完成配药。']);
 }
 function interact(object){
  if(!GameState.canInteract(object.id))return;
  switch(object.id){
   case 'computer':ComputerScene.open();break;
   case 'medicine_register':RegisterScene.open();break;
   case 'medicine_analyzer':AnalyzerScene.open();break;
   case 'dispensary':Dispensary.open();break;
   case 'printer':if(GameState.stage==='print')FollowupChapter.print();break;
   case 'filing_cabinet':CabinetScene.open();break;
  }
 }
 async function newGame(from='intro'){
  Clinic.prepare();
  Clinic.warmFor('intro');
  flags.introComplete=true;collectHistory();
  if(from==='intro'){
  await SceneCurtain.title('第一章');
  await StoryPrompt.show([ClinicHistory.title+'已收录至背包，可随时查看。']);
  }
  if(['intro','name'].includes(from)){await NameEntry.open();
  DialogueJournal.action('登记了药剂师姓名。','named');}
  collectBadge();
  if(['intro','name'].includes(from))window.GameSaves?.chapterEntry(1);
  if(from!=='arrival')await new Promise(resolve=>badge(resolve));
  await NarrativeDialogue.say({id:'clinic-arrival',speaker:'player',text:'这就是我要负责的诊所？看起来已经很久没有人来过了。'});await NarrativeDialogue.hide();
  ClinicAudio.mail();GameState.setStage('email');await StoryPrompt.show(['你收到一封新邮件。点击背包上方的信封查看。']);document.querySelector('main').inert=false;
 }
 async function restore(s,{handoff=false}={}){
  Clinic.prepare();
  DialogueJournal.restore(s);
  GameState.restoring=true;
  try{
   Object.assign(flags,s.flags);flags.introComplete=true;GameState.pharmacistName=s.name||'药剂师';if(s.sample)GameState.recordFirstDose(s.sample);
   collectHistory();collectBadge();if(flags.guideCollected)collectGuide();if(flags.registerCollected)collectRegister();if(flags.basicRead)collectManual();if(flags.oldGuideCollected)collectOld();
   if(flags.reportCollected&&!flags.reportFiled)GameState.addItem(PatientReport.item());
  }finally{GameState.restoring=false}
  if(handoff)return;
  GameState.setStage(s.stage);DialogueJournal.action('从存档继续游戏。');document.querySelector('main').inert=false;
  // These checkpoints follow the interview. Old saves may still carry the complaint gesture.
  if(['diagnosis','brew'].includes(s.stage))await Encounter.pose(s.flags.vitraMood==='pointing'?'neutral':s.flags.vitraMood||'neutral');
  if(s.stage==='ready')await Encounter.start();
  if(s.stage==='treatment')await FollowupChapter.start();
  if(s.stage==='old_guide')CabinetScene.open();
  if(s.stage==='scene8_complete')TitleScreen.completed();
 }
 function start(){if(GameState.mode==='explore')Clinic.prepare();document.documentElement.classList.remove('story-loading');if(inHistoryReplay)JournalReplay.listen();else if(!window.GameSaves?.resumePending()&&GameState.mode!=='explore')TitleScreen.open()}
 window.addEventListener('computer-closed',()=>{guideClosed();diagnosed()});window.addEventListener('register-closed',registerClosed);
 // Keep the journal when a cutscene is replayed from its preceding safe checkpoint.
 window.addEventListener('journal:record',()=>{
  if(window.Chapter2?.active||window.Chapter3?.active||window.Chapter2?.preview||GameState.restoring||GameState.stage==='intro')return;
  const checkpoint=saved();if(!checkpoint)return;
  checkpoint.journal=DialogueJournal.entries;checkpoint.historyVersion=2;
  try{StoryStorage.setItem(saveKey,JSON.stringify(checkpoint))}
  catch{ItemNotice.show('历史回顾暂时只保存在本页。')}
 });
 window.addEventListener('chapter:stage',e=>save(e.detail));
 window.addEventListener('scenes678-complete',()=>TitleScreen.completed());
 return {start,interact,badge,collectGuide,collectRegister,collectManual,collectOld,save,saved,newGame,restore,diagnosed,replay};
})();
;
/* game.js */
(()=>{
const $=s=>document.querySelector(s),NS='http://www.w3.org/2000/svg',KEY='waiwai.scene.v1';
let config=structuredClone(SCENE_DEFAULTS),debug=false,selected=config.objects[0].id,drag=null;
function validate(c){if(c.version!==1||c.width!==1672||c.height!==941||![5,6].includes(c.objects?.length))throw Error('配置版本或尺寸不匹配');const ids=new Set();for(const o of c.objects){if(!SCENE_DEFAULTS.objects.some(d=>d.id===o.id)||ids.has(o.id)||!Array.isArray(o.rect)||o.rect.length!==4||!o.rect.every(Number.isFinite))throw Error('物品配置无效');ids.add(o.id);const [x,y,w,h]=o.rect;if(x<0||y<0||w<10||h<10||x+w>1672||y+h>941)throw Error('区域超出画面');if(!Array.isArray(o.polygon)||o.polygon.length<3||!o.polygon.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))throw Error('轮廓无效')}return c}
// 导入只接受位置与轮廓；素材和文字仍以项目文件为准。
function load(c){validate(c);config=structuredClone(SCENE_DEFAULTS);for(const o of config.objects){const saved=c.objects.find(x=>x.id===o.id);if(saved){o.rect=saved.rect;o.polygon=saved.polygon}}}
try{const s=localStorage.getItem(KEY);if(s)load(JSON.parse(s))}catch(e){console.warn('忽略无法读取的本机配置',e)}
// Backdrops, inventory and hotspot masks are unnecessary while the menu is open.
let clinicReady=false;
function entryArt(){
 return [config.background,...Array.from(document.querySelectorAll('img[data-clinic]'))
  .filter(img=>!img.closest('#cabinet-scene')).map(img=>img.dataset.clinic)];
}
// Shared clinic transitions, including direct saves at the same step.
const computerArt=['assets/computer-lock-000.png','assets/computer-wallpaper.png'];
const workbench='art-revision/workbench.png';
function warmFor(step){
 switch(step){
  case 'intro':PixelArt.warm('art-revision/staff-credential.png',...computerArt);break;
  case 'email':PixelArt.warm(...computerArt,'assets/computer-guide.png');break;
  case 'register':PixelArt.warm('assets/register-closeup.png',workbench);break;
  case 'observe':case 'arrival':case 'leave':case 'reviewNew':case 'mail':case 'report':
   PixelArt.warm(...computerArt);break;
  case 'diagnosis':case 'medical':PixelArt.warm(...computerArt,workbench);break;
  case 'brew':PixelArt.warm(workbench,'art-revision/pipette.png');break;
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
const computerParts=[[[27,23],[353,0],[372,225],[245,245],[251,259],[304,261],[302,278],[93,280],[89,264],[142,260],[143,250],[41,253]],[[37,280],[340,280],[333,356],[0,356]],[[380,276],[398,277],[414,286],[429,306],[427,328],[407,333],[382,331],[365,317],[363,298],[369,284]]];
// 裁切素材在 1672×941 原背景中的位置；点击范围和发光素材分别配置。
const spritePlacement={computer:[217,533,441,371],printer:[1130,665,304,229],medicine_analyzer:[336,291,341,145],medicine_register:[759,718,257,188],filing_cabinet:[1338,0,334,722]};
function render(){const root=$('#hotspots');root.replaceChildren();const defs=svg('defs',{});defs.innerHTML='<filter id="pixel-aura" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="13" result="outer"/><feGaussianBlur in="SourceAlpha" stdDeviation="5" result="inner"/><feComposite in="outer" in2="inner" operator="out" result="softEdge"/><feGaussianBlur in="softEdge" stdDeviation="3" result="softHalo"/><feComponentTransfer in="softHalo" result="brightHalo"><feFuncA type="linear" slope="2.2"/></feComponentTransfer><feFlood flood-color="#fffaf0"/><feComposite in2="brightHalo" operator="in"/></filter>';root.append(defs);for(const o of config.objects){const [x,y,w,h]=o.rect,base=SCENE_DEFAULTS.objects.find(d=>d.id===o.id).rect;const points=o.polygon.map(([px,py])=>`${x+px*w/base[2]},${y+py*h/base[3]}`).join(' ');const hit=svg('path',{d:(o.id==='computer'?computerParts: [o.polygon]).map(part=>outline(part.map(([px,py])=>[x+px*w/base[2],y+py*h/base[3]]))).join(' '),class:'hit',tabindex:debug||!GameState.canInteract(o.id)?-1:0,'aria-disabled':String(!GameState.canInteract(o.id)),role:'button','aria-label':o.name,'data-id':o.id});hit.addEventListener('click',()=>{if(debug)return;if(!GameState.canInteract(o.id))return;Chapter1.interact(o)});hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hit.dispatchEvent(new MouseEvent('click'))}});const aura=svg('g',{class:'object-aura','aria-hidden':'true'});
// 使用用户原图的真实透明像素轮廓，过滤掉原图颜色，只显示向外扩散的柔光。
const sprite=spritePlacement[o.id];
if(o.id==='dispensary'){aura.append(svg('path',{d:hit.getAttribute('d'),fill:'white',filter:'url(#pixel-aura)'}))}else if(o.id==='filing_cabinet'){
// 新背景的玻璃柜外形已改变，不沿用旧木柜透明素材的形状。
const shape=[[1337,164],[1605,116],[1637,693],[1607,718],[1337,647]];
aura.append(svg('path',{d:outline(shape),fill:'white',stroke:'none',filter:'url(#pixel-aura)'}));
}else aura.append(svg('image',{href:o.asset,x:x+(sprite[0]-base[0])*w/base[2],y:y+(sprite[1]-base[1])*h/base[3],width:sprite[2]*w/base[2],height:sprite[3]*h/base[3],filter:'url(#pixel-aura)',preserveAspectRatio:'none'}));
const activate=()=>{if(!debug&&GameState.canInteract(o.id)&&(GameState.mode==='explore'||guidedTarget()===o.id))aura.classList.add('is-active')};
const deactivate=()=>aura.classList.remove('is-active');
hit.addEventListener('pointerenter',activate);hit.addEventListener('pointerleave',deactivate);hit.addEventListener('focus',activate);hit.addEventListener('blur',deactivate);hit.addEventListener('click',deactivate);
aura.setAttribute('data-aura-for',o.id);
hit.addEventListener('click',()=>{if(GameState.canInteract(o.id))aura.classList.remove('next-object')});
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
  if(!enabled||(GameState.mode==='story'&&target!==hit.dataset.id))aura.classList.remove('is-active');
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
;
/* inventory.js */
// 全场景常驻的背包入口。阅读是独立覆盖层，关闭后保留原场景及密码。
window.InventoryUI=(()=>{
 const bag=document.querySelector('#inventory-bag'),hud=document.createElement('div');hud.id='inventory-hud';hud.popover='manual';hud.dataset.noSnapshot='';hud.append(bag);document.body.append(hud);
 const panel=document.createElement('div');panel.id='inventory-panel';panel.setAttribute('popover','manual');panel.innerHTML='<header><h2>随身物品</h2><button class="inventory-close" aria-label="收起">×</button></header><div id="inventory"></div>';document.body.append(panel);
 const reader=document.createElement('dialog');reader.id='inventory-reader';reader.innerHTML='<div class="item-reader-content"></div><button class="item-reader-close" aria-label="关闭资料，返回原场景">×</button>';document.body.append(reader);
 const content=reader.querySelector('.item-reader-content');let opened=false,dispose=null,onReadClose=null,returnToBag=false,previousFocus=null,dragged=null;
 function parent(){return document.querySelector('#pause-screen[open]')||reader.open&&reader||document.querySelector('#modal[open]')||document.querySelector('#name-dialog[open]')||document.querySelector('#story-prompt[open]')||document.body}
 function available(){return !document.querySelector('#save-dialog[open]')&&!reader.querySelector('#dialogue:not([hidden])')&&(GameState.mode!=='story'||!!GameState.flags.introComplete)}
 function sync(){const host=parent();hud.hidden=!available();if(hud.hidden&&opened)close();if(hud.parentElement!==host){if(hud.matches(':popover-open'))hud.hidePopover();host.append(hud)}if(hud.hidden){if(hud.matches(':popover-open'))hud.hidePopover()}else if(!hud.matches(':popover-open'))hud.showPopover();if(panel.parentElement!==host){if(panel.matches(':popover-open'))panel.hidePopover();host.append(panel);if(opened&&!GameClock.paused)panel.showPopover()}bag.disabled=GameClock.paused;bag.setAttribute('aria-expanded',String(opened))}
 function open(){if(GameClock.paused||!available())return;opened=true;sync();render();if(!panel.matches(':popover-open'))panel.showPopover();bag.setAttribute('aria-expanded','true')}
 function close(){opened=false;if(panel.matches(':popover-open'))panel.hidePopover();bag.setAttribute('aria-expanded','false');window.CabinetPuzzle?.selectReport(false)}
 function toggle(){if(GameClock.paused||!available())return;DialogueJournal.action(opened?'收起了背包。':'打开了背包。');if(opened)close();else open()}
 async function fade(opacity,duration=650){
  const from=Number(getComputedStyle(hud).opacity);let animation;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){animation=GameClock.animate(hud,[{opacity:from},{opacity}],{duration,easing:'ease-in-out',fill:'forwards'});await animation.finished}
  hud.style.opacity=String(opacity);animation?.cancel();
 }
 function render(){
  const list=panel.querySelector('#inventory');list.replaceChildren();
  const items=GameState.inventory.slice();
  if(AnalyzerScene.hasSamples())items.push({id:'sample-collection',name:'留样',icon:'assets/chapter2/compound-bottle.png'});
  if(!items.length){const empty=document.createElement('p');empty.className='muted';empty.textContent='物品栏为空';list.append(empty)}
  for(const item of items){
   const card=document.createElement('div');card.className='inventory-card';card.dataset.itemId=item.id;
   const b=document.createElement('button');b.className='inventory-item';b.dataset.itemId=item.id;const img=new Image();img.loading='lazy';img.src=item.icon||'assets/guide-icon.svg';img.alt='';img.draggable=false;const label=document.createElement('span');label.textContent=item.name;b.append(img,label);b.onclick=()=>inspect(item);card.append(b);
   if(item.id==='vitra_report'){
    card.draggable=true;card.addEventListener('dragstart',e=>{if(GameClock.paused){e.preventDefault();return}dragged=item.id;e.dataTransfer.setData('application/x-clinic-item',item.id);e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setDragImage(img,img.width/2,img.height/2);card.classList.add('dragging');window.CabinetPuzzle?.selectReport(true)});
    card.addEventListener('dragend',()=>{dragged=null;card.classList.remove('dragging');window.CabinetPuzzle?.selectReport(false)});
   }
   list.append(card);
  }
 }
 function dismissReader(){
  // A popover can otherwise stay below this same dialog when a folio opens
  // the recipe book immediately. Reopen its return button in the new layer.
  reader.querySelector('.item-reader-close:popover-open')?.hidePopover();
  const closeButton=reader.querySelector('.item-reader-close');if(closeButton.parentElement!==reader)reader.append(closeButton);
  reader.close();
 }
 function read(title,node,{type='paper',afterClose=null,cleanup=null}={}){
  if(GameClock.paused)return;const priorClose=onReadClose;onReadClose=null;if(reader.open){dismissReader();priorClose?.()}previousFocus=document.activeElement;returnToBag=opened;close();dispose?.();dispose=cleanup;onReadClose=afterClose;reader.dataset.type=type;reader.setAttribute('aria-label',title);DialogueJournal.action('查看了「'+(type==='staff-badge'?'药剂师工作证':title)+'」。');content.replaceChildren(node);if(type==='recipe')node.append(reader.querySelector('.item-reader-close'));reader.showModal();window.dispatchEvent(new CustomEvent('inventory:read',{detail:{title,type}}));sync();GameMenu.sync();SceneMotion.enter(reader);reader.querySelector('.item-reader-close').focus({preventScroll:true});
 }
 function closeReader(){if(!reader.open||GameClock.paused||reader.querySelector('#dialogue:not([hidden])'))return;DialogueJournal.action('收起了「'+(reader.dataset.type==='staff-badge'?'药剂师工作证':reader.getAttribute('aria-label'))+'」。');const callback=onReadClose;onReadClose=null;dismissReader();dispose?.();dispose=null;content.replaceChildren();sync();GameMenu.sync();callback?.();if(returnToBag)open();else if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})}
 function readReport(){read('Vitra 的诊疗记录',PatientReport.create())}
 function inspect(item){
  if(GameClock.paused)return;
  if(window.Chapter3?.active&&Chapter3.step==='compare'&&['current_guide','old_guide'].includes(item.id)){Chapter3.compareGuides();return}
  if(item.id==='sample-collection'){AnalyzerScene.open(true);return}
  if(item.id==='medicine_register'){const view=RegisterScene.createReadView();read(item.name,view.element,{type:'register',cleanup:view.dispose});view.align();return}
  if(item.id==='current_guide'){
   const paper=document.createElement('article');
   paper.className='item-paper work-guide-paper';
   paper.innerHTML='<h1>现行调适指南</h1><div class="guide-scroll" tabindex="0" role="region" aria-label="工作说明">'+WorkGuide.html+'</div>';
   read(item.name,paper);
   paper.querySelector('.guide-scroll').focus({preventScroll:true});
   return;
  }
  if(item.id==='vitra_report'){if(CabinetPuzzle.canFile){SceneTask.show('将背包中的 Vitra 病历拖入柜内归档。',[],{placement:'top'});return}readReport();return}
  if(item.id==='old_guide'){OldGuide.open(false);return}
  close();item.inspect?.();
 }
 bag.onclick=toggle;panel.querySelector('.inventory-close').onclick=toggle;reader.querySelector('.item-reader-close').onclick=closeReader;
 reader.addEventListener('cancel',e=>{e.preventDefault();closeReader()});reader.addEventListener('keydown',e=>e.stopPropagation());
 document.addEventListener('keydown',e=>{if(reader.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeReader()}else if(opened&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
 new MutationObserver(sync).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});window.addEventListener('game:pause',sync);window.addEventListener('statechange',()=>{sync();if(opened)render()});
 UI.openInventory=open;UI.renderInventory=render;sync();render();
 return {open,close,toggle,read,inspect,readReport,closeReader,render,sync,fade,get active(){return opened},get readerActive(){return reader.open},get dragged(){return dragged}};
})();
;
/* followup.js */
// Scene 6—7 接续控制：一次选药、单一分支、提示后收取、再开放柜子。
window.SceneCurtain=(()=>{
 const veil=document.createElement('div');veil.id='scene-curtain';veil.hidden=true;veil.setAttribute('aria-hidden','true');document.body.append(veil);
 async function fade(from,to,duration){
  const bag=InventoryUI.fade(1-to,duration);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)await GameClock.animate(veil,[{opacity:from},{opacity:to}],{duration,fill:'forwards',easing:'ease-in-out'}).finished;
  veil.style.opacity=String(to);veil.getAnimations().forEach(a=>a.cancel());await bag;
 }
 async function cover(change){InventoryUI.close();veil.hidden=false;veil.style.opacity='0';await fade(0,1,650);await change();await fade(1,0,750);veil.hidden=true}
 async function dim(){InventoryUI.close();veil.hidden=false;veil.style.opacity='0';await fade(0,.78,1600)}
 async function title(text,change=()=>{},{delayBefore=0,reveal='type'}={}){
  SceneTask.hide();InventoryUI.close();const card=document.createElement('div');card.className='story-transition';card.style.opacity='0';card.setAttribute('role','status');const heading=document.createElement('h1');card.append(heading);document.body.append(card);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function opacity(element,from,to,duration){
   if(!reduced){const animation=GameClock.animate(element,[{opacity:from},{opacity:to}],{duration,fill:'forwards',easing:'ease-in-out'});await animation.finished;element.style.opacity=String(to);animation.cancel()}else element.style.opacity=String(to);
  }
  try{
   if(delayBefore)await GameClock.wait(delayBefore);
   await opacity(card,0,1,650);
   if(reveal==='fade'){heading.style.opacity='0';heading.textContent=text;await opacity(heading,0,1,650)}
   else{for(const char of Array.from(text)){heading.textContent+=char;ClinicFoley.play('key',.55);await GameClock.wait(reduced?35:150)}ClinicFoley.play('returnKey',.45)}
   await GameClock.wait(800);
   if(reveal==='fade')await opacity(heading,1,0,450);
   await change();await opacity(card,1,0,750);
  }finally{card.remove()}
 }
 return {cover,dim,title};
})();
window.SceneTask=(()=>{
 const el=document.createElement('div');el.id='scene-task';el.className='smoke-card';el.hidden=true;el.setAttribute('role','status');document.body.append(el);
 const copy=document.createElement('span');copy.className='smoke-copy';el.append(copy);
 let expiry=null;
 function show(text,emphasis=[],{placement='center'}={}){if(window.ComputerScene?.active||window.Dispensary?.active||window.InventoryUI?.readerActive||window.NarrativeDialogue?.active)return;GameClock.clearTimeout(expiry);expiry=GameClock.setTimeout(hide,2800);el.dataset.placement=placement;if(el.hidden||el.textContent!==text)DialogueJournal.notice(text);HintText.render(copy,text,emphasis);el.hidden=false;SceneMotion.enter(el)}
 function hide(){GameClock.clearTimeout(expiry);el.getAnimations().forEach(a=>a.cancel());el.hidden=true}
 document.addEventListener('pointerdown',e=>{if(e.target.closest('button,[role=button],.hotspot'))hide()},true);
 window.addEventListener('narrative:line',hide);
 return {show,hide};
})();
window.ItemNotice=(()=>{
 const el=document.createElement('div');el.id='item-notice';el.hidden=true;el.setAttribute('role','status');document.querySelector('#inventory-hud').append(el);let timer;
 function show(text){GameClock.clearTimeout(timer);el.textContent=text;el.hidden=false;SceneMotion.enter(el);timer=GameClock.setTimeout(()=>SceneMotion.change(el,()=>el.hidden=true),3300)}
 window.addEventListener('inventory:added',({detail:item})=>{
  if(GameState.restoring)return;
  const label={badge:'工作证',vitra_report:'病历',old_guide:'旧指南'}[item.id]||item.name;
  show(item.id==='pending_dose'?'成品已放入背包':label+'已放入背包');
 });
 function dismissMail(){if(el.textContent.endsWith('收到一封新邮件。')){GameClock.clearTimeout(timer);el.hidden=true}}
 return {show,dismissMail};
})();
window.FollowupChapter=(()=>{
 let started=false,printing=false,collecting=false,printRequested=false;
 const scene=document.querySelector('#scene');
 const output=document.createElement('div');output.id='printer-output';scene.append(output);
 const paper=document.createElement('button');paper.id='printed-report';paper.hidden=true;paper.disabled=true;paper.setAttribute('aria-label','收取打印机出纸口的 Vitra 纸质病历');paper.innerHTML='<span class="printed-sheet"><b>病历 · Vitra</b><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></span>';output.append(paper);
 const working=document.createElement('div');working.id='printer-working';working.hidden=true;working.setAttribute('role','status');working.textContent='正在打印……';scene.append(working);
 async function start(first=0){
  const medicine=GameState.selectedMedicine;if(started||!medicine||!FollowupScript.treatment[medicine.id])return;
  started=true;GameState.setStage('treatment');AnalyzerScene.close();InventoryUI.close();document.querySelector('main').inert=true;await GameClock.wait(SceneMotion.duration);
  // Resume at the last explicit emotion, never insert a neutral frame before the branch.
  first=Number.isInteger(first)?Math.max(0,Math.min(first,FollowupScript.treatment[medicine.id].length-1)):0;
  const preceding=FollowupScript.treatment[medicine.id].slice(0,first).reverse().find(line=>line.mood);
  await Encounter.pose(FollowupScript.treatment[medicine.id][first]?.mood||preceding?.mood||GameState.flags.vitraMood||Encounter.mood);
  for(const [i,line] of FollowupScript.treatment[medicine.id].entries()){if(i<first)continue;if(line.mood)await Encounter.pose(line.mood);await NarrativeDialogue.say({...line,id:'treatment-'+medicine.id+'-'+i})}
  await NarrativeDialogue.hide();await Encounter.leave();document.querySelector('main').inert=false;GameState.flags.treatmentComplete=true;GameState.flags.reportAvailable=true;GameState.setStage('report');ClinicAudio.mail();
  await StoryPrompt.show(['Vitra 的病历报告已生成，请点击电脑查看。']);
 }
 function requestPrint(){if(!printing&&!GameState.flags.reportPrinted&&GameState.flags.reportOpened&&['report','print'].includes(GameState.stage))printRequested=true}
 async function reportClosed(){
  if(printRequested){
   printRequested=false;GameState.flags.reportReviewed=true;GameState.setStage('print');
   await GameClock.wait(SceneMotion.duration+50);await print();return;
  }
  if(GameState.stage!=='report'||!GameState.flags.reportOpened||GameState.flags.reportReviewed)return;
  GameState.flags.reportReviewed=true;await GameClock.wait(SceneMotion.duration+50);
  GameState.setStage('print');await StoryPrompt.show(['可在病历签名旁点击“打印病历”，也可以点击诊疗室的打印机。']);
 }
 async function print(){
  if(printing||GameState.stage!=='print'||!GameState.flags.reportReviewed||GameState.flags.reportPrinted||GameClock.paused)return;
  DialogueJournal.action('打印了 Vitra 的病历。');printing=true;SceneTask.hide();GameState.setStage('printing');paper.hidden=false;paper.disabled=true;working.hidden=false;ClinicAudio.printer();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){await GameClock.animate(paper,[{transform:'translateY(-96%)'},{transform:'translateY(-60%)',offset:.32},{transform:'translateY(-34%)',offset:.6},{transform:'translateY(0)'}],{duration:1450,fill:'forwards',easing:'linear'}).finished}else await GameClock.wait(550);
  paper.style.transform='translateY(0)';paper.getAnimations().forEach(a=>a.cancel());working.hidden=true;printing=false;paper.disabled=false;GameState.flags.reportPrinted=true;GameState.setStage('collect_report');SceneTask.show('打印完成，点击打印机出纸口的病历。',['出纸口','病历']);
 }
 async function collect(){
  if(GameClock.paused||GameState.stage!=='collect_report'||!GameState.flags.reportPrinted||collecting)return;
  DialogueJournal.action('从出纸口取下了病历。');collecting=true;paper.hidden=true;SceneTask.hide();GameState.setStage('report_notice');
  await StoryPrompt.show([{text:'病历已保存至物品栏',onShown:()=>{GameState.flags.reportCollected=true;GameState.addItem(PatientReport.item())}},{text:'点击档案柜，将纸质病历归档。',onEnter:()=>GameState.setStage('archive')}]);
 }
 paper.onclick=collect;
 window.addEventListener('medicine-selected',start);window.addEventListener('patient-report-closed',reportClosed);
 return {start,print,collect,requestPrint,get printing(){return printing}};
})();
window.OldGuide={
 get paperReady(){return PixelArt.prepare('art-revision/guide-page.png')},
 async open(collect=true){
  await OldGuide.paperReady;
  const book=document.createElement('div');book.className='archive-book';
  book.classList.add('single-sheets');
  book.innerHTML=`<div class="folio-stack">
   <section class="folio-spread" data-spread="0" aria-label="治疗指南第一页">
    <article class="archive-leaf"><header><span>能力调适诊所</span><span>Ⅰ</span></header><h1>治疗指南</h1><h2>治疗目的</h2><blockquote>帮助患者安全控制能力。</blockquote><p>改善身体状况，减少能力失控。</p><button type="button" class="folio-turn forward" data-turn="1" aria-label="翻到第二页，查看配方">下一页 ▶</button></article>
   </section>
   <section class="folio-spread" data-spread="1" aria-label="治疗指南第二页：适应配方" hidden>
    <article class="archive-leaf"><header><span>配方附页</span><span>Ⅱ</span></header><h1><img class="folio-reagent" src="assets/cabinet-bottles/adapt.png" alt="适应药剂图标">适应</h1><dl><div><dt>原料</dt><dd>8 号 · 辅助原料</dd></div><div><dt>规定剂量</dt><dd><strong>2 mL</strong></dd></div><div><dt>配制方法</dt><dd>加热 → 装瓶 → 封装</dd></div></dl><button type="button" class="folio-turn backward" data-turn="0" aria-label="翻回第一页，查看治疗目的">◀ 上一页</button></article>
   </section>
  </div><div class="folio-action"><button type="button" data-transcribe hidden>收录至药方</button></div>`;
  const spreads=[...book.querySelectorAll('[data-spread]')],turns=[...book.querySelectorAll('[data-turn]')],add=book.querySelector('[data-transcribe]'),stack=book.querySelector('.folio-stack');
  let page=0,thinking=false,turning=false,disposed=false;
  function paint(){
   spreads.forEach((spread,i)=>spread.hidden=i!==page);
   turns.forEach(turn=>turn.disabled=thinking||turning);
   add.hidden=page!==1||thinking||turning||!collect||!!GameState.flags.oldGuideCollected;
   book.dataset.page=String(page);
  }
  async function turn(index){
   if(page===index||thinking||turning||GameClock.paused)return;
   turning=true;paint();
   DialogueJournal.action(index?'翻到了旧指南的配方附页。':'翻回了治疗指南。');
   // Turn the leaf inside a fixed-size booklet; the outer paper never moves.
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    await GameClock.animate(spreads[page],[{opacity:1},{opacity:0}],{duration:160,easing:'ease-out'}).finished;
   }
   if(disposed)return;
   page=index;turning=false;
   thinking=index===1&&collect&&!GameState.flags.oldGuideCollected&&(!DialogueJournal.has('recipe-note')||NarrativeDialogue.resuming('recipe-note'));
   paint();
   if(thinking){
    await NarrativeDialogue.say({id:'recipe-note',speaker:'player',text:'原来柜里那瓶适应原料该用 2 mL。登记表早就写了它的作用，却一直没有给我配制方法。'},{host:book.closest('dialog')});
    await NarrativeDialogue.hide();if(disposed)return;thinking=false;paint();add.focus({preventScroll:true});
   }else book.querySelector('[data-spread="'+page+'"] [data-turn]').focus({preventScroll:true});
  }
  turns.forEach(button=>button.onclick=()=>turn(Number(button.dataset.turn)));
  function arrows(e){
   if(GameClock.paused||thinking||!book.closest('dialog')?.open)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowRight'?1:0)}
  }
  add.onclick=async()=>{
   if(GameClock.paused||thinking||turning||page!==1||!collect||GameState.flags.oldGuideCollected)return;
   add.disabled=true;GameState.flags.oldGuideCollected=true;
   DialogueJournal.action('将「适应」收进了背包中的药方。','unlock-adaptation');
   Chapter1.collectOld();InventoryUI.closeReader();
   window.dispatchEvent(new Event('statechange'));
   await StoryPrompt.show(['适应已收录至药方。']);
   SceneTask.show('请先关好柜门，再返回诊疗室。',['档案柜']);
  };
  paint();InventoryUI.read('旧指南',book,{type:'old-guide',cleanup:()=>{disposed=true;document.removeEventListener('keydown',arrows,true)}});
  document.addEventListener('keydown',arrows,true);turns[0].focus({preventScroll:true});
 }
};
;
/* cabinet-puzzle.js */
// 场景8：只校验玩家提交的滚轮值；查资料不会修改数字。
window.CabinetPuzzle=(()=>{
 const layer=document.querySelector('#cabinet-scene'),plane=layer.querySelector('.cabinet-plane');let busy=false,selected=false,hintPending=false,hintTimer=null;
 const submit=document.createElement('button');submit.id='cabinet-unlock';submit.textContent='开锁';submit.hidden=true;layer.append(submit);
 const skip=document.createElement('button');skip.type='button';skip.className='game-skip';skip.id='skip-cabinet';skip.textContent='跳过小游戏';skip.hidden=true;layer.append(skip);
 const finish=document.createElement('button');finish.id='cabinet-finish-day';finish.textContent='';finish.hidden=true;finish.onclick=()=>CabinetScene.closeDoors();layer.append(finish);
 const folder='<span class="archive-folder-art" aria-hidden="true"></span><span class="archive-folder-label">病历</span>';
 const target=document.createElement('div');target.id='cabinet-file-target';target.hidden=true;target.setAttribute('role','img');target.setAttribute('aria-label','病历归档位置');target.innerHTML=folder;plane.append(target);
 const dropzone=document.createElement('div');dropzone.id='cabinet-file-dropzone';dropzone.hidden=true;dropzone.setAttribute('aria-hidden','true');plane.append(dropzone);
 const filed=document.createElement('div');filed.id='cabinet-filed-report';filed.hidden=true;filed.setAttribute('aria-label','已归档的 Vitra 病历');filed.innerHTML=folder;plane.append(filed);
 const guide=document.createElement('button');guide.id='cabinet-old-guide';guide.hidden=true;guide.setAttribute('aria-label','查看治疗指南');plane.append(guide);
 function canFile(){return CabinetScene.active&&CabinetScene.view==='interior'&&GameState.flags.cabinetUnlocked&&!GameState.flags.reportFiled&&GameState.inventory.some(i=>i.id===PatientReport.id)&&!busy}
 function sync(){
  const inside=CabinetScene.active&&CabinetScene.view==='interior';submit.hidden=!(CabinetScene.active&&CabinetScene.view==='lock'&&GameState.flags.reportCollected&&!GameState.flags.cabinetUnlocked);submit.disabled=busy||CabinetScene.spinning||GameClock.paused;
  skip.hidden=submit.hidden;skip.disabled=submit.disabled;
  finish.hidden=true;finish.disabled=busy||CabinetScene.closing;
  const filing=GameState.stage==='filing';
  target.hidden=!inside||filing||!!GameState.flags.reportFiled;target.classList.toggle('receiving',selected&&canFile());filed.hidden=!inside||(!filing&&!GameState.flags.reportFiled);guide.hidden=!inside||!GameState.flags.reportFiled||GameState.flags.oldGuideCollected;guide.disabled=busy;
  dropzone.hidden=!canFile();dropzone.classList.toggle('dragging',selected&&canFile());
  layer.querySelector('.scene-back').disabled=busy||CabinetScene.closing;
 }
 function selectReport(value){selected=!!value;sync();if(selected&&canFile())archiveHint()}
 async function enter(){
  if(!GameState.flags.reportCollected)return;
  SceneTask.hide();sync();
  if(GameState.flags.reportFiled){GameState.setStage('old_guide');if(GameState.flags.oldGuideCollected)SceneTask.show('请先关好柜门，再返回诊疗室。',['档案柜']);return}
  if(GameState.flags.cabinetUnlocked){GameState.setStage('archive');archiveHint();return}
  GameState.setStage('puzzle1');if(!GameState.flags.cabinetSeen){GameState.flags.cabinetSeen=true;await NarrativeDialogue.say({id:'cabinet-locked',speaker:'player',text:'柜子怎么还锁着？'});await NarrativeDialogue.hide()}
  lockHint();
 }
 async function discoverGuide(){await NarrativeDialogue.say({id:'old-guide-discovery',speaker:'player',text:'咦？这里还有一本指南？'});await NarrativeDialogue.hide();}
 function archiveHint(){SceneTask.show('将背包中的 Vitra 病历拖入柜内归档。',['归档'],{placement:'top'})}
 function cancelHint(){GameClock.clearTimeout(hintTimer);hintTimer=null;hintPending=false}
 async function lockHint(){
  cancelHint();SceneTask.hide();sync();if(!CabinetScene.active||!GameState.flags.reportCollected||GameState.flags.cabinetUnlocked)return;
  if(['front','left','right'].includes(CabinetScene.view)){
   let elapsed=0;
   const check=()=>{
    if(!CabinetScene.active||GameState.flags.cabinetUnlocked)return;
    if(!document.hidden&&!InventoryUI.active&&!InventoryUI.readerActive&&!DialogueJournal.active&&!NarrativeDialogue.active&&!StoryPrompt.active)elapsed+=250;
    if(elapsed>=6000){SceneTask.show('请开锁。');return}
    hintTimer=GameClock.setTimeout(check,250);
   };
   check();return;
  }
  if(CabinetScene.view!=='lock')return;
  if((!GameState.flags.lockThought&&!GameState.restoring||NarrativeDialogue.resuming('lock-symbols'))&&!NarrativeDialogue.active){
   GameState.flags.lockThought=true;
   await NarrativeDialogue.say({speaker:'player',id:'lock-symbols',text:'（这几个符号……我好像在哪里见过。）'});
   await NarrativeDialogue.hide();
   if(!CabinetScene.active||CabinetScene.view!=='lock'||GameState.flags.cabinetUnlocked)return;
  }
  function schedule(level){hintTimer=GameClock.setTimeout(()=>{
   if(!CabinetScene.active||CabinetScene.view!=='lock'||GameState.flags.cabinetUnlocked)return;
   if(InventoryUI.readerActive||InventoryUI.active||StoryPrompt.active||NarrativeDialogue.active){schedule(level);return}
   SceneTask.show(level===1?'锁上这三个符号，似乎在之前看过的资料里出现过。':'可以在背包里重新查看药剂登记表。');if(level===1)schedule(2);
  },10000)}SceneTask.hide();schedule(1)
 }
 async function unlock(skipped=false){
  if(busy||GameClock.paused||StoryPrompt.active||InventoryUI.readerActive||CabinetScene.spinning||CabinetScene.view!=='lock'||!GameState.flags.reportCollected||GameState.flags.cabinetUnlocked)return;
  busy=true;sync();
  const expected=['☾','○','❄'].map(symbol=>MedicineRegisterData.rows.find(row=>row.symbol===symbol).number);
  if(!skipped&&CabinetScene.digits.some((digit,i)=>digit!==expected[i])){DialogueJournal.action('尝试以 '+CabinetScene.digits.join('')+' 开锁，密码不符。');await StoryPrompt.show(['密码错误，请重新核对线索'],{above:'#lock-wheels'});busy=false;sync();return}
  if(skipped)DialogueJournal.action('跳过了档案柜密码小游戏。');
  DialogueJournal.action('打开了档案柜的密码锁。','unlocked-cabinet');cancelHint();SceneTask.hide();GameState.flags.cabinetUnlocked=true;Chapter1.save('archive');ClinicAudio.unlock();await StoryPrompt.show(['档案柜已解锁。'],{above:'#lock-wheels'});await CabinetScene.showInterior();await GameClock.wait(SceneMotion.duration);GameState.setStage('archive');await StoryPrompt.show(['将背包中的 Vitra 病历拖入柜内归档。'],{placement:'top'});busy=false;sync();archiveHint();
 }
 async function archive(id,from){
  if(!from||id!==PatientReport.id||!canFile()||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active)return false;
  const source=document.querySelector('#inventory [data-item-id="vitra_report"] img')?.getBoundingClientRect();
  from||=source?{x:source.left+source.width/2,y:source.top+source.height/2}:null;
  busy=true;selected=false;SceneTask.hide();InventoryUI.close();GameState.setStage('filing');sync();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   filed.style.opacity='.48';
   if(from){
    const dest=filed.getBoundingClientRect(),paper=new Image();paper.src='assets/report-icon.svg';paper.className='archive-transfer';paper.alt='';paper.setAttribute('aria-hidden','true');paper.style.left=from.x+'px';paper.style.top=from.y+'px';document.body.append(paper);
    const dx=dest.left+dest.width/2-from.x,dy=dest.top+dest.height*.4-from.y;
    try{await GameClock.animate(paper,[{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.65)`,opacity:.15}],{duration:320,easing:'cubic-bezier(.2,.75,.2,1)',fill:'forwards'}).finished}finally{paper.remove()}
   }
   await GameClock.animate(filed,[{transform:'translateX(8px)',opacity:.48},{transform:'translateX(0)',opacity:1}],{duration:180,easing:'ease-out'}).finished;filed.style.removeProperty('opacity');
  }
  GameState.flags.reportFiled=true;GameState.removeItem(PatientReport.id);DialogueJournal.action('归档了 Vitra 的纸质病历。','filed-vitra');sync();
  await GameClock.wait(3000);
  await discoverGuide();
  busy=false;GameState.setStage('old_guide');sync();SceneTask.show('点击柜内的指南。',['指南']);return true;
 }
 const allowedDrag=e=>canFile()&&(InventoryUI.dragged===PatientReport.id||[...(e.dataTransfer?.types||[])].includes('application/x-clinic-item'));
 function overShelves(e){const r=dropzone.getBoundingClientRect();return target.contains(e.target)||dropzone.contains(e.target)||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)}
 function acceptDrag(e){if(!allowedDrag(e)||GameClock.paused||!overShelves(e))return;e.preventDefault();e.dataTransfer.dropEffect='move';selected=true;sync()}
 plane.addEventListener('dragenter',acceptDrag);plane.addEventListener('dragover',acceptDrag);
 plane.addEventListener('dragleave',e=>{if(!plane.contains(e.relatedTarget)){selected=false;sync()}});
 plane.addEventListener('drop',e=>{if(!allowedDrag(e)||!overShelves(e))return;e.preventDefault();e.stopPropagation();const id=e.dataTransfer.getData('application/x-clinic-item')||e.dataTransfer.getData('text/plain');archive(id,e.clientX||e.clientY?{x:e.clientX,y:e.clientY}:null)});
 guide.onclick=()=>{if(busy||GameClock.paused||StoryPrompt.active||NarrativeDialogue.active||!GameState.flags.reportFiled)return;SceneTask.hide();OldGuide.open(true)};
 submit.onclick=()=>unlock();skip.onclick=()=>unlock(true);
 window.addEventListener('cabinet-opened',enter);window.addEventListener('cabinet:viewchange',lockHint);window.addEventListener('cabinet:codechange',lockHint);window.addEventListener('cabinet:ready',sync);window.addEventListener('statechange',sync);
 window.addEventListener('cabinet-closed',async()=>{cancelHint();SceneTask.hide();sync();if(GameState.flags.oldGuideCollected&&GameState.flags.reportFiled&&!window.Chapter2?.active&&!window.Chapter3?.active){GameState.flags.scenes678Complete=true;GameState.setStage('scene8_complete');window.dispatchEvent(new Event('scenes678-complete'))}});
 return {unlock,archive,discoverGuide,selectReport,get canFile(){return canFile()},get busy(){return busy}};
})();
;
/* ambient.js */
// 原有灯光与药剂仪器的轻微动态，CSS 动画自动服从 GameClock 的暂停。
(()=>{
 const layer=document.createElement('div');layer.className='clinic-ambience';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<i class="ambient-lantern"></i><i class="ambient-lamp"></i><i class="analyzer-scan"></i><i class="analyzer-bubble"></i><i class="analyzer-bubble second"></i>';
 document.querySelector('#hotspots').before(layer);
})();
;
/* pipe-board.js */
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
// 融合瓶仅有一个入口。第 4、5、6、8 轮补上合流所需的三通。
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
;
/* alchemy-art.js */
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
;
/* chapter3-config.js */
window.ThirdChapterConfig={
 "5": {
  "aux": [
   3,
   6,
   8
  ],
  "harmony": [
   70,
   97
  ],
  "heat": {
   "width": 14,
   "need": 10.4,
   "speed": 0.96,
   "amp": 22,
   "skew": 0.26
  }
 },
 "6": {
  "aux": [
   4,
   5,
   8
  ],
  "harmony": [
   72,
   98
  ],
  "heat": {
   "width": 12,
   "need": 11.2,
   "speed": 1.02,
   "amp": 24,
   "skew": -0.3
  }
 },
 "3": {
  "aux": [
   4,
   6
  ],
  "harmony": [
   66,
   96
  ],
  "heat": {
   "width": 18,
   "need": 8.8,
   "speed": 0.84,
   "amp": 18,
   "skew": 0.18
  }
 },
 "4": {
  "aux": [
   5,
   7
  ],
  "harmony": [
   68,
   96
  ],
  "heat": {
   "width": 16,
   "need": 9.6,
   "speed": 0.9,
   "amp": 20,
   "skew": -0.22
  }
 }
};
;
/* brew-finish.js */
// The three cabinet workstations share the clinic clock and dispose their input on a scene change.
window.BrewFinish=(()=>{
 function runClock(update,interrupt){
  const events=new AbortController(),listener={signal:events.signal};
  let last=performance.now(),focused=document.hasFocus(),id,stopped=false;
  const resetTime=()=>{last=performance.now();interrupt()};
  window.addEventListener('blur',()=>{focused=false;resetTime()},listener);
  window.addEventListener('focus',()=>{focused=true;last=performance.now()},listener);
  window.addEventListener('game:pause',resetTime,listener);
  document.addEventListener('visibilitychange',resetTime,listener);
  function tick(now){
   const dt=Math.max(0,Math.min(.08,(now-last)/1000));last=now;
   if(focused&&!document.hidden&&!GameClock.paused)update(dt);
   if(!stopped)id=requestAnimationFrame(tick);
  }
  id=requestAnimationFrame(tick);
  return {listener,stop(){stopped=true;cancelAnimationFrame(id);events.abort()}};
 }
 function filter({body,round,say,done,saved}){
  const [needed,threshold,radius,base,variation,rest]=[
   [2,.80,24,68,0,0],[3,.85,20,83,.38,0],[3,.90,17,92,.45,.20],[4,.95,15,105,.52,.28]
  ][round-5];
  const length=Math.hypot(174,97);
  let successes=saved?.successes||0,s=0,good=0,t=0,restLeft=0,nextRest=.7,tracking=false,pointer=null,x=0,y=0,r=radius,complete=false;
  const board=document.createElement('section');board.className='drain-station';
  board.innerHTML='<div class="drain-readout"><span>引流 <b></b></span><span>整体准确率 <output></output></span></div>'+
  '<svg class="drain-glass" viewBox="0 0 533 640" aria-label="从杯嘴沿玻璃棒跟随绿色圆圈至漏斗内" role="img">'+
  '<image href="filter-apparatus.png" width="533" height="640"/>'+
  '<defs><clipPath id="flask-interior"><path d="M210 541L214 526L253 427H305L346 525L350 541L338 550H222Z"/></clipPath></defs>'+
  '<g clip-path="url(#flask-interior)"><rect class="drain-pool" x="205" width="150" fill="#b35d03" opacity=".85"/></g>'+
  '<path class="filter-drop" d="M281 426l-3 6v3h6v-3z"/>'+
  '<path class="drain-stream" d="M219 180L254 274" fill="none" stroke="#c89855" stroke-width="3"/>'+
  '<path class="drain-splash" d="M254 274l-8-6m12 7 8-3m-10 6 3 5" fill="none" stroke="#e6b38a" stroke-width="2"/>'+
  '<g class="drain-target"><circle fill="#a8d6a72e" stroke="#bbecae" stroke-width="4"/><circle r="2.5" fill="#edf6dd"/></g></svg>';
  body.prepend(board);
  const svg=board.querySelector('svg'),target=board.querySelector('.drain-target'),ring=target.firstElementChild,score=board.querySelector('output'),meter=board.querySelector('b');
  // Keep the original timing units for saved runs. Draw and hit-test on the same rod.
  const rodX=()=>219+35*s/length,rodY=()=>180+94*s/length;
  function circle(){target.setAttribute('transform','translate('+rodX()+' '+rodY()+')');ring.setAttribute('r',r)}
  function collected(){
   meter.textContent=successes+' / '+needed;
   const depth=25+55*successes/needed,pool=board.querySelector('.drain-pool');
   pool.setAttribute('y',550-depth);pool.setAttribute('height',depth);
  }
  function ready(){s=good=t=restLeft=0;nextRest=.7;r=radius;tracking=false;pointer=null;board.removeAttribute('data-flow');circle()}
  function accuracy(){return (100*good/length).toFixed(1)+'%'}
  function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());x=p.x;y=p.y}
  function onTarget(){return Math.hypot(x-rodX(),y-rodY())<=r}
  function tick(dt){
   if(!tracking||complete)return;
   t+=dt;
   if(rest&&t>=nextRest){restLeft=rest;nextRest=t+.75+Math.random()*.45}
   const hold=Math.min(restLeft,dt);restLeft-=hold;
   const ds=Math.min(length-s,base*(1+variation*Math.sin(5.4*t))*(dt-hold));s+=ds;
   r=round===8?radius*(1+.26*Math.sin(4.7*t)):radius;
   const hit=pointer!==null&&onTarget();if(hit)good+=ds;
   circle();board.dataset.flow=hit?'good':'warn';score.textContent=s?(100*good/s).toFixed(1)+'%':'—';
   if(s<length)return;
   const passed=good/length>=threshold;
   if(passed){successes++;collected();ClinicAudio.crystal()}
   say('本次 '+accuracy()+' · 标准 '+threshold*100+'% · '+(passed?'引流成功':'未达标，请重试'));
   if(successes===needed){complete=true;done();return}
   ready();
  }
  svg.onpointerdown=e=>{
   if(complete||pointer!==null||e.button!==0||GameClock.paused)return;
   point(e);if(!tracking&&!onTarget())return;
   tracking=true;pointer=e.pointerId;svg.setPointerCapture(pointer);e.preventDefault();
  };
  svg.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
  svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null};
  function reset(){if(complete)return;successes=0;ready();collected();score.textContent='—';say('按住绿色圆圈，沿玻璃棒跟随。整次达到 '+threshold*100+'% 即可。')}
  const clock=runClock(tick,()=>{pointer=null});ready();
  if(saved?.tracking){({s,good,t,restLeft,nextRest,r,tracking}=saved);circle()}
  collected();score.textContent=s?(100*good/s).toFixed(1)+'%':'—';say('按住绿色圆圈，沿玻璃棒跟随。整次达到 '+threshold*100+'% 即可。');
  return {stop:clock.stop,reset,skip(){if(!complete){complete=true;done()}},retry(){
   if(complete)return;ready();score.textContent='—';say('本次引流已复位。按住杯嘴旁的绿色圆圈重新开始。');
  },snapshot:()=>({successes,s,good,t,restLeft,nextRest,r,tracking})};
 }
 const keys=['KeyD','KeyF','KeyJ','KeyK','Space'];
 const keyName=code=>code==='Space'?'空格':code.slice(3);
 const corkRounds=[
  ['sss',1.28,.35],['ssss',1.12,.33],['shss',1.05,.31],['shssh',.98,.29],
  ['shdssh',.92,.27],['shdssd',.86,.25],['shdscd',.82,.23],['shdsscd',.78,.21]
 ];
 function cork({body,round,say,done,saved}){
  const [types,interval,tolerance]=corkRounds[round-1],held=new Set(),poolPick=a=>a[Math.floor(Math.random()*a.length)];
  let previous='',time=0,index=0,pressedAt=null,finished=false;
  let holdRemaining=2;
  const notes=Array.from(types,(type,index)=>{
   let pair;
   if(type==='d'||type==='c'){pair=[poolPick(keys.slice(0,2)),poolPick(keys.slice(2,4))];if(Math.random()<.5)pair.reverse()}
   else pair=[poolPick(keys.filter(k=>k!==previous))];
   const stored=saved?.pairs?.[index];
   if(Array.isArray(stored)&&stored.length===pair.length&&stored.every(k=>keys.includes(k)))pair=stored;
   previous=pair.length===1?pair[0]:'';return {type,pair};
  });
  let at=2.05;
  for(const note of notes){note.at=at;at+=interval+(note.type==='h'?.65:note.type==='c'?.72:0)}
  const station=document.createElement('section');station.className='cork-station';
  station.innerHTML='<div class="seal-bench"><div class="seal-bottle"><i class="seal-stopper"></i><i class="seal-neck"></i><i class="seal-glass"></i></div><output></output></div><div class="seal-track"><i class="seal-zone"></i></div><div class="seal-keys"></div>';
  body.prepend(station);const track=station.querySelector('.seal-track'),zone=station.querySelector('.seal-zone'),keyRow=station.querySelector('.seal-keys');
  zone.style.width=(tolerance*70)+'%';
  for(const note of notes){
   const mark=document.createElement('b');mark.className='seal-note';mark.dataset.type=note.type;
   mark.textContent=note.type==='d'?note.pair.map(keyName).join(' + '):keyName(note.pair[0]);
   if(note.type==='h'||note.type==='c'){
    const tail=document.createElement('i');tail.className='seal-sustain';tail.style.width=(35*(note.type==='h'?.65:.72))+'%';track.append(tail);note.tail=tail;
    if(note.type==='c'){const second=document.createElement('b');second.className='seal-note';second.textContent='→ '+keyName(note.pair[1]);note.second=second;track.append(second)}
   }
   track.append(mark);note.mark=mark;
  }
  function paint(){
   station.querySelector('output').textContent=finished?'封装成功':'瓶塞 '+index+' / '+notes.length;
   station.style.setProperty('--pressed',(index/notes.length)*18+'px');
   notes.forEach((note,i)=>{
    const x=24+(note.at-time)*35;
    note.mark.hidden=i<index;note.mark.style.left=x+'%';
    if(note.tail){note.tail.hidden=i<index;note.tail.style.left=x+'%'}
    if(note.second){note.second.hidden=i<index;note.second.style.left=(x+.72*35)+'%'}
   });
   for(const el of keyRow.children)el.setAttribute('aria-pressed',String(held.has(el.dataset.key)));
  }
  function reset(message='跟随指令，在绿色区域内按下对应键。'){
   if(finished)return;index=0;time=0;pressedAt=null;held.clear();say(message);paint()
  }
  function fail(){reset('瓶塞滑开了。跟随新一遍指令，再试一次。')}
  function seatCork(){
   finished=true;index=notes.length;held.clear();paint();
   say('瓶塞已压紧。');
  }
  function hit(){
   ClinicAudio.wheel();index++;pressedAt=null;
   if(index===notes.length)seatCork();
   else {paint();say('瓶塞压入了一点。')}
  }
  function tick(dt){
   if(finished){
    holdRemaining-=dt;
    if(holdRemaining<=0){clock.stop();done()}
    return;
   }
   time+=dt;const n=notes[index];
   if(n.type==='h'&&pressedAt!==null&&time-pressedAt>=.65){hit();return}
   let deadline=n.at+tolerance;
   if(pressedAt!==null){
    if(n.type==='h')deadline=pressedAt+.65;
    if(n.type==='c')deadline+=.72;
    if(n.type==='d')deadline=Math.min(deadline,pressedAt+.18);
   }
   if(time>deadline){fail();return}paint();
  }
  function down(key){
   if(GameClock.paused||finished||held.has(key))return;
   held.add(key);const n=notes[index],delta=time-n.at;
   if(n.type==='c'&&pressedAt!==null){
    if(key===n.pair[1]&&held.has(n.pair[0])&&Math.abs(delta-.72)<=tolerance)hit();else fail();return;
   }
   if(Math.abs(delta)>tolerance||!n.pair.includes(key)){fail();return}
   if(n.type==='s'){hit();return}
   if(n.type==='h'&&pressedAt===null)pressedAt=time;
   else if(n.type==='d'){if(pressedAt===null)pressedAt=time;else if(time-pressedAt<=.18&&n.pair.every(k=>held.has(k)))hit();else fail()}
   else if(n.type==='c'&&key===n.pair[0]&&pressedAt===null)pressedAt=time;
   else {fail();return}
   paint();
  }
  function up(key){
   if(finished||!held.delete(key))return;
   if(pressedAt!==null&&notes[index].pair.includes(key)){
    if(notes[index].type==='h'&&time-pressedAt>=.65)hit();else fail();
   }
   paint();
  }
  const clock=runClock(tick,()=>{if(held.size)reset('按键已释放，重新对准判定区。')});
  for(const code of keys){
   const b=document.createElement('button');b.type='button';b.textContent=keyName(code);b.dataset.key=code;
   b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);down(code)};
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>up(code);keyRow.append(b);
  }
  window.addEventListener('keydown',e=>{if(!keys.includes(e.code)||GameClock.paused)return;e.preventDefault();if(!e.repeat)down(e.code)},clock.listener);
  window.addEventListener('keyup',e=>{if(!keys.includes(e.code))return;if(!GameClock.paused)e.preventDefault();up(e.code)},clock.listener);
  if(saved?.holdRemaining>0){
   holdRemaining=Math.min(2,saved.holdRemaining);seatCork();
  }else{
   reset();
   if(Number.isInteger(saved?.index)&&saved.index>=0&&saved.index<notes.length&&Number.isFinite(saved.time)){
    index=saved.index;time=Math.max(0,Math.min(saved.time,notes[index].at-.7));paint();
   }
  }
  return {stop:clock.stop,reset,skip(){if(!finished)seatCork()},
   snapshot:()=>finished?{holdRemaining}:{pairs:notes.map(n=>n.pair),index,time}};
 }
 const fields=[['赭红','苔绿','灰蓝','藤紫','琥珀'],['☾','◇','○','✦','❄','△'],['solid','double','dashed'],['↑','↓','←','→'],['01','02','03','04','05','06','07','08']];
 const inks=['#9d5746','#637448','#486c82','#7d5a78','#90652e'];
 function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
 function labels({body,round,patient,formula,scheme,say,done,bottle}){
  const seed=formula.reduce((acc,t)=>acc*3+t.id*5+t.ml,round)+(scheme==='permanent'?31:scheme==='suppressant'?17:0);
  const target=fields.map((f,i)=>i===4?round-1:Math.floor(seed/(i+1))%f.length);
  const station=document.createElement('section');station.className='label-station';station.innerHTML='<div class="label-reference"><small>目标标签</small></div><div class="label-tray"></div>';body.prepend(station);
  function ticket(v,tag){
   const el=document.createElement(tag);if(tag==='button')el.type='button';el.className='specimen-tag';el.style.setProperty('--tint',inks[v[0]]);el.style.setProperty('--border',fields[2][v[2]]);
   el.setAttribute('aria-label',[patient,fields[0][v[0]],fields[1][v[1]],['单线','双线','虚线'][v[2]],fields[3][v[3]],fields[4][v[4]]].join(' '));
   el.innerHTML='<strong>'+fields[1][v[1]]+'</strong><span>'+patient+'<small>№ '+fields[4][v[4]]+'</small></span><b>'+fields[3][v[3]]+'</b>';return el;
  }
  const ref=ticket(target,'div');station.firstChild.append(ref);
  let finished=false;
  function affix(){
   if(finished)return;
   finished=true;ref.classList.add('affixed');
   const packed=document.createElement('div');packed.className='label-packed';
   const img=new Image();img.src=bottle;img.alt='已封装的药剂';packed.append(img,ref.cloneNode(true));
   station.replaceChildren(packed);ClinicAudio.crystal();done();
  }
  function reset(){
   if(finished)return;
   const options=[target];
   // 每张干扰项至少有一个不同的符号、方向或编号，辨认不依赖色差和细边框。
   const count=2+2*Math.ceil(round/2);
   for(let i=0;i<count-1;i++){
    const v=[...target],k=[1,3,4][i%3],offset=1+Math.floor(i/3);
    v[k]=(v[k]+offset)%fields[k].length;
    if(i%2===0)v[0]=(v[0]+offset)%inks.length;
    if(i%3===1)v[2]=(v[2]+1)%fields[2].length;
    options.push(v);
   }
   const tray=station.lastChild;tray.replaceChildren();tray.style.setProperty('--columns',count/2);
   for(const v of shuffle(options)){
    const el=ticket(v,'button');tray.append(el);el.onclick=()=>{
     if(GameClock.paused||finished)return;
     if(v!==target){say('标签不匹配。再核对颜色、符号、边框、方向和编号。');return}
     affix();
    };
   }
   say('从候选标签中选出与目标完全相同的一张。');
  }
  reset();return {stop(){finished=true},reset,skip:affix};
 }
 return {filter,cork,labels};
})();
;
/* dispensary.js */
window.Dispensary = (() => {
 let board=FirstPipeBoard,round=1;
 const stock=MedicineRegisterData.rows, doses={1:3,2:3,3:2,4:1,5:3,6:4,7:2,8:2,9:1};
 const colors=['#a1d07a','#87bff4','#c595da','#dfb1dc','#f1bb70','#e9aaae','#dd8a9d','#e6c967','#8ad6db'];
 const bottles=['assets/cabinet-bottles/green.png', 'assets/cabinet-bottles/blue.png', 'assets/cabinet-bottles/ease.png', 'assets/cabinet-bottles/senses.png', 'assets/cabinet-bottles/vitality.png', 'assets/cabinet-bottles/restore.png', 'assets/cabinet-bottles/heal.png', 'assets/cabinet-bottles/adapt.png', 'assets/cabinet-bottles/cool.png'];
 const shelf=document.createElement('section');shelf.id='dispensary';shelf.hidden=true;
 shelf.innerHTML='<div class="bench-layout"><div class="bench-art"></div><article class="bench-panel"><header><div><small>能力调适诊所</small><h1></h1></div><button data-act="close" aria-label="关闭配药柜">返回诊疗室</button></header><div class="bench-body"></div><p class="bench-status" role="status"></p></article></div>';
 const caseNote=document.createElement("aside");caseNote.className="patient-order-note";caseNote.setAttribute("aria-label","本次患者症状");shelf.querySelector(".bench-layout").append(caseNote);
 const tabletopDropper=document.createElement('button');
 tabletopDropper.type='button';tabletopDropper.className='tabletop-dropper';tabletopDropper.hidden=true;
 tabletopDropper.setAttribute('aria-label','按压工作台上的滴管');
 tabletopDropper.onclick=()=>{if(!GameClock.paused&&activeId&&phase==='stock')measure('drop')};
 shelf.querySelector('.bench-art').append(tabletopDropper);
 const bubbles=document.createElement('div');bubbles.className='bench-bubbles';bubbles.setAttribute('aria-hidden','true');for(let i=0;i<6;i++){const b=document.createElement('i');b.style.setProperty('--i',i);bubbles.append(b)}shelf.querySelector('.bench-art').append(bubbles);
 document.body.append(shelf);
 const body=shelf.querySelector('.bench-body'),status=shelf.querySelector('.bench-status'),back=shelf.querySelector('[data-act=close]');
 const room=document.createElement('section');room.id='dose-decision';room.hidden=true;
 room.innerHTML='<strong>药剂已取出</strong><p>Vitra 正等着你的决定。</p><button data-dose>确认给药</button> <button data-remix>重新配药</button>';document.body.append(room);
 let station=null,initialDirection=null;
 let stageStart=[];
 let phase='stock',activeId=null,tubes={},cells=[],step=0,pending=null,timer=null,locked=false;
 let heat=null,animation=0,held=false,fire=null,heatResult='';

 function brewing(){return round>=3?Chapter3.step==='brew':round===2?Chapter2.step==='brew':GameState.stage==='brew'}
 function alreadyGiven(){return round>=3?!!Chapter3.record(round):round===2?!!Chapter2.dose:!!GameState.sample}
 function preparing(){return round===1&&GameState.stage==='prepare'}
 function preparationReady(){return GameState.flags.basicRead&&(GameState.flags.registerRead||GameState.flags.registerCollected)}
 function preparationMessage(){
  if(preparationReady())return '准备完成。可以继续查看药瓶，或点击“开始接诊”。';
  return !GameState.flags.basicRead?'请先点击“药方”，了解用量与制作顺序。':'请查看“药剂登记表”，了解各原料的作用。';
 }
 function announcePreparation(){
  if(!preparing()||shelf.hidden||GameState.mode!=='story'||inHistoryReplay||StoryPrompt.active||InventoryUI.readerActive)return;
  const ready=preparationReady(),flag=ready?'preparationReadyNotified':'preparationIntroShown';
  if(GameState.flags[flag])return;
  GameState.flags[flag]=true;Chapter1.save();
  StoryPrompt.show([ready?'点击“开始接诊”，返回诊疗室迎接第一位病人。':'开工前，请查看药方，了解用量与制作顺序。点击药瓶可以了解各原料的作用。']);
 }
 function refreshPreparation(){
  if(!preparing())return;
  Chapter1.save();
  if(!shelf.hidden&&phase==='stock'){stockView();queueMicrotask(announcePreparation)}
 }
 function unlocked(id){return (GameState.flags.extendedRecipes&&[7,9].includes(id))|| (GameState.flags.labRecipes&&[4,5].includes(id))|| [1,2,3,6].includes(id)||(id===8&&GameState.flags.oldGuideCollected)}
 function say(message){status.textContent=message}
 function button(act,text,cls=''){const b=document.createElement('button');b.type='button';b.dataset.act=act;b.className=cls;b.textContent=text;return b}
 function title(text){shelf.querySelector('h1').textContent=text}
 // Every preparation phase shares the same patient note; later visits can supply their own case.
 const cases={1:{name:'Vitra',kind:'美杜莎 · 初诊',symptoms:['非自主石化','事故后精神紧张'],},2:{name:'Nox',kind:'幽灵 · 初诊',symptoms:['非自主穿墙','机器振动时身体不稳'],}};
 let caseOverride=null;
 function setPatientCase(value){caseOverride=value;renderCaseNote()}
 function renderCaseNote(){
  const info=caseOverride||cases[round];caseNote.hidden=preparing()||!info;
  shelf.classList.toggle('has-patient-note',!caseNote.hidden);
  if(caseNote.hidden)return;
  caseNote.replaceChildren();
  const label=document.createElement('small');label.textContent='本次接诊';
  const name=document.createElement('h2');name.textContent=info.name;
  const kind=document.createElement('p');kind.className='patient-order-kind';kind.textContent=info.kind;
  const heading=document.createElement('h3');heading.textContent='症状记录';
  const list=document.createElement('ul');for(const text of info.symptoms){const li=document.createElement('li');li.textContent=text;list.append(li)}
  const footer=document.createElement('p');footer.className='patient-order-reminder';footer.textContent='按症状选药，剂量请查药方。';
  caseNote.append(label,name,kind,heading,list,footer);
 }
 function stopStation(){station?.stop();station=null}
 function clearBody(text){
  stopStation();renderCaseNote();shelf.dataset.phase=phase;
  const process=['pipe','filter','heat','cork','labels'].includes(phase);
  back.hidden=process||phase==='output';tabletopDropper.hidden=true;title(text);
  body.classList.remove('stock-body','measuring','preparing');body.classList.toggle('process-body',process);
  body.replaceChildren();say('');
  window.dispatchEvent(new Event('brew:stage'));
 }
 function open(savedHeat,savedStation){
  if(GameClock.paused||!shelf.hidden)return;
  if(!preparing())PixelArt.warm(compoundBottle(),'art-revision/pipette.png','display-art/heater-16bit.png',round>=5&&'filter-apparatus.png');
  DialogueJournal.action('打开了配药柜。');shelf.hidden=false;document.querySelector('main').inert=true;back.hidden=false;
  if(phase==='stock')stockView();
  else if(phase==='output')output();
  else if(['cork','labels','filter'].includes(phase))workstation(phase,savedStation);
  else if(phase==='heat')heatView(savedHeat);
  else pipeView();
  SceneMotion.enter(shelf);announcePreparation();
 }
 function close(afterTake=false){
  if(shelf.hidden||GameClock.paused||(back.hidden&&!afterTake)||StoryPrompt.active||InventoryUI.readerActive)return;
  DialogueJournal.action('关闭了配药柜。');shelf.hidden=true;document.querySelector('main').inert=false;
  if(preparing()&&preparationReady()){GameState.setStage('ready');Encounter.start()}
  else if(preparing()&&GameState.mode==='story'&&!inHistoryReplay){StoryPrompt.show(['工作准备还未完成。请打开配药柜，'+(!GameState.flags.basicRead?'查看药方。':'查看药剂登记表。')])}
  else if(phase==='taken'){if(round>=3)Chapter3.awaitDose();else if(round===2)Chapter2.awaitDose();else GameState.setStage('dose');room.hidden=false}
 }
 function recipe(){
  shelf.dataset.recipeCue='false';
  const page=document.createElement('article');page.className='item-paper recipe-book';
  const supplement=GameState.flags.oldGuideCollected;
  const baseOption=(id,image,effect)=>`<div class="recipe-base">
   <img src="${image}" alt=""><div><strong>${stock[id-1].name}</strong><small>${effect}</small></div><b>${doses[id]} mL</b></div>`;
  const sources={8:'第一章·档案柜旧指南附页',4:'第二章·研究室桌上药方',5:'第二章·研究室桌上药方',7:'第三章·旧分析仪配方资料',9:'第三章·旧分析仪配方资料'};
  const auxRow=(id,use)=>`<li><img class="recipe-aux-bottle" src="${bottles[id-1]}" alt=""><strong>${stock[id-1].name} ${doses[id]} mL</strong><span>${use}${sources[id]?`<small class="recipe-origin">（${sources[id]}）</small>`:''}</span></li>`;
  page.innerHTML=`<header class="recipe-heading"><h1>药方</h1></header>
   <section class="recipe-rule"><span aria-hidden="true">★</span><div><h2>每份药剂只能选一种药底</h2><p>稳定与抑制作用相冲，两者必选其一。</p></div></section>
   <div class="recipe-bases">${baseOption(1,bottles[0],'稳定魔力波动')}${baseOption(2,bottles[1],'降低能力强度')}</div>
   <section class="recipe-aux"><h2>辅助原料 <small>按本轮症状选择</small></h2>
    <ul>${auxRow(3,'缓解焦虑与不适')}${auxRow(6,'恢复受损机能')}${supplement?auxRow(8,'提高环境耐受'):''}${GameState.flags.labRecipes?auxRow(5,'改善疲劳')+auxRow(4,'加强感官辨识'):''}${GameState.flags.extendedRecipes?auxRow(7,'促进局部损伤恢复')+auxRow(9,'降低异常体温，缓解魔力过热'):''}</ul></section>
   <section class="recipe-method"><h2>配制方法</h2><p>本轮需 ${auxiliary().length+1} 种不同原料：1 种药底 ＋ ${auxiliary().length} 种辅助原料。</p><p>选用三种及以下原料时：融合 → 加热 → 装瓶 → 封装。</p>${GameState.flags.extendedRecipes?'<p>四种及以上原料时：融合 → 过滤 → 加热 → 装瓶 → 封装。</p>':''}</section><div class="recipe-steps"><b>本轮顺序</b><ol><li>融合</li>${round>=5?'<li>过滤</li>':''}<li>加热</li><li>装瓶</li><li>塞瓶塞</li><li>贴标签</li></ol></div>`;
  InventoryUI.read('药方',page,{type:'recipe',afterClose:()=>{
   if(preparing()){GameState.flags.basicRead=true;Chapter1.collectManual();refreshPreparation()}
  }});
 }
 function finalDirection(){return FinalTreatment.direction(Object.keys(tubes).map(Number))}
 function finalFormula(){return Object.entries(tubes).map(([id,t])=>({id:+id,ml:t.ml}))}
 function directionChange(before){
  if(round<7)return;
  const now=finalDirection();
  if(now===before)return;
  let notice='';
  if(now==='permanent'&&initialDirection!=='permanent')notice='选择了第二种、第三种和第九种原料，即为更改你的治疗方向为永久调适方案。';
  if(before==='permanent'&&now==='suppressant')notice='当前治疗方向已更改为普通抑制治疗。';
  if(now==='stabilizer'&&initialDirection==='permanent')notice='治疗方向已更改为对症治疗。';
  if(notice)StoryPrompt.show([notice]);
 }
 function finalDoseText(dose){
  const scheme=FinalTreatment.classify(dose.round,dose.formula);
  return FinalTreatment.names[scheme]+'药剂已制作完成。'+(scheme==='permanent'?'永久调适可能永久改变患者的特殊能力，本次选择将影响最终游戏结局。':'');
 }
 function stockView(){
  if(round>=7&&!initialDirection){phase='stock';clearBody('治疗方向');body.append(button('direction-stable','对症治疗方案'),button('direction-permanent','永久调适方案'));say('永久调适使用 2、3、9 号核心原料。对症治疗可选稳定或抑制药底。请谨慎选择。');return}
  phase='stock';clearBody('配药柜'); const canMeasure=brewing();
  shelf.dataset.recipeCue=String(preparing()&&!GameState.flags.basicRead);
  body.classList.add('stock-body');body.classList.toggle('measuring',canMeasure);
  const toolbar=document.createElement('nav');
  const count=document.createElement('span');count.className='stock-count';
  count.textContent='已掌握 '+stock.filter(item=>unlocked(item.number)).length+' / '+stock.length;
  toolbar.append(count,button('recipe','药方'),button('register','药剂登记表'));body.append(toolbar);if(round>=7){const note=document.createElement('p');note.className='final-direction';body.append(note);updateDirection()}
  if(preparing()){
   body.classList.add('preparing');
   toolbar.querySelector('[data-act="recipe"]').classList.toggle('preparation-next',!GameState.flags.basicRead);
   toolbar.querySelector('[data-act="register"]').classList.toggle('preparation-next',!!GameState.flags.basicRead&&!GameState.flags.registerRead);
  }
  const rack=document.createElement('div');rack.className='reagent-rack';
  for(const item of stock){const b=button('pick','');b.dataset.id=item.number;b.style.setProperty('--ink',colors[item.number-1]);
   b.classList.toggle('unknown',!unlocked(item.number));b.classList.toggle('chosen',activeId===item.number);
   const tube=tubes[item.number];
   const state=!unlocked(item.number)?'锁定':tube?tube.ml+' mL'+(tube.ok?' ✓':''):'已掌握';
   b.innerHTML=`<img class="stock-bottle" src="${bottles[item.number-1]}" alt=""><span class="drawer-label"><strong>${item.name}</strong></span>
    <span class="drawer-meta"><small>№ ${String(item.number).padStart(2,'0')}</small><span>${state}</span></span>`;
   b.setAttribute('aria-label',item.number+'号 '+item.symbol+' '+item.name+'，'+state);
   rack.append(b)}
  body.append(rack);
  if(!canMeasure){
   if(preparing()){
    const start=button('start-work','开始接诊','accent start-work');
    start.disabled=!preparationReady();body.append(start);
   }
   say(preparing()?preparationMessage():'可查阅库存及当前已掌握的配方。');return
  }
  body.append(helpButton());
  renderMeasuringTools();
 }
 function updateDirection(){
  const note=body.querySelector('.final-direction');
  if(note)note.textContent=({stabilizer:'对症治疗（稳定）',suppressant:'对症治疗（普通抑制）',permanent:'永久调适（239）'})[finalDirection()]||'治疗方向未确定';
 }
 function renderMeasuringTools(){
  body.querySelector('.mixing')?.remove();
  const help=body.querySelector('.craft-help');
  const mixing=document.createElement('div');mixing.className='mixing';
  if(!activeId){
   const hint=document.createElement('p');hint.textContent='选择原料后，按压滴管取量。';
   mixing.append(hint,button('mix','开始制备','accent'));
  }else{
   mixing.classList.add('has-apparatus');
   const item=stock[activeId-1],tool=button('drop','','dose-apparatus');
   mixing.style.setProperty('--ink',colors[activeId-1]);
   tool.setAttribute('aria-label','按压垂直滴管，向量杯滴入 1 mL '+item.name+'原料');
   tool.innerHTML='<span class="dose-art" aria-hidden="true"><i class="pipette-art"></i><i class="falling-drop"></i><span class="dose-vial"><i class="vial-liquid"></i><i class="vial-ticks"></i></span><small class="vial-max">5 mL</small></span>';
   const panel=document.createElement('div');panel.className='dose-controls';
   const info=document.createElement('p');info.className='dose-reading';info.setAttribute('aria-live','polite');
   const usage=document.createElement('small');usage.textContent='按压滴管，每滴 1 mL';
   const actions=document.createElement('div');actions.append(button('measure','确认取量'),button('empty','清空量杯'),button('mix','开始制备','accent'));
   panel.append(info,usage,actions);mixing.append(tool,panel);
  }
  help.before(mixing);
  if(activeId){updateDose();queueBrewingHelp()}
  say('本轮需 1 种药底 ＋ '+auxiliary().length+' 种辅助原料。');
 }
 function updateDose(){
  const tube=tubes[activeId]||{ml:0},item=stock[activeId-1],mixing=body.querySelector('.mixing');
  mixing.querySelector('.dose-reading').textContent=item.name+'　'+tube.ml+' mL';
  mixing.style.setProperty('--level',tube.ml/5*100+'%');
  const drawer=body.querySelector('[data-act="pick"][data-id="'+activeId+'"]');
  const quantity=tube.ml+' mL'+(tube.ok?' ✓':'');
  drawer.querySelector('.drawer-meta>span').textContent=quantity;
  drawer.setAttribute('aria-label',item.number+'号 '+item.name+'，'+quantity);
 }
 function pick(id){
  if(preparing()){
   const item=stock[id-1];DialogueJournal.action('查阅了「'+item.name+'」的作用。');
   say(item.name+'：'+item.effect+(!unlocked(id)?' 尚未掌握配方，暂不能用于配药。':''));return;
  }
  if(!unlocked(id)){DialogueJournal.action('查看了锁定的「'+stock[id-1].name+'」原料。');say('目前尚未掌握这种原料的配制方法，暂时无法使用。请先获取对应配方。');return}
  if(!brewing()){DialogueJournal.action('查阅了「'+stock[id-1].name+'」的作用。');say(stock[id-1].name+'　'+stock[id-1].effect);return}
  DialogueJournal.action('选取了'+stock[id-1].name+'原料。');const previous=body.querySelector('.reagent-rack .chosen');
  if(previous){
   previous.classList.remove('chosen');
   if(!tubes[activeId]){
    previous.querySelector('.drawer-meta>span').textContent='已掌握';
    previous.setAttribute('aria-label',activeId+'号 '+stock[activeId-1].name+'，已掌握');
   }
  }
  activeId=id;
  body.querySelector('[data-act="pick"][data-id="'+id+'"]').classList.add('chosen');
  renderMeasuringTools();
 }
 function measure(action){
  if(!activeId||phase!=='stock')return;
  const before=finalDirection(),t=tubes[activeId]||{ml:0,ok:false},name=stock[activeId-1].name;
  let message='';
  if(action==='drop'){
   if(!t.ml&&activeId<=2&&tubes[3-activeId]){say('稳定与抑制不能混用，请先移除原药底。');return}
   if(!t.ml&&Object.keys(tubes).length>=auxiliary().length+1){say('已达到本轮原料种数，请先清空一个量杯。');return}
   t.ml++;t.ok=false;ClinicAudio.drop();
   if(t.ml>doses[activeId]){delete tubes[activeId];t.ml=0;message='超过规定剂量，当前量杯已清空。'}
   else tubes[activeId]=t;
   const tool=body.querySelector('.dose-apparatus');
   tool.classList.remove('dispensing');void tool.offsetWidth;tool.classList.add('dispensing');
   DialogueJournal.action('向'+name+'量杯滴入 1 mL。'+(message||'当前 '+t.ml+' mL。'));
  }else if(action==='empty'){
   delete tubes[activeId];message='当前量杯已清空。';DialogueJournal.action('清空了'+name+'量杯。');
  }else{
   t.ok=t.ml===doses[activeId];message=t.ok?'当前原料取量已确认。':'剂量不符，请核对药方。';
   DialogueJournal.action('核对'+name+'取量 '+t.ml+' mL。'+message);
  }
  if(round>=7&&before!==finalDirection()){updateDirection();directionChange(before)}
  updateDose();say(message||'本轮需 1 种药底 ＋ '+auxiliary().length+' 种辅助原料。');
 }
 function auxiliary(){return round>=3?ThirdChapterConfig[round].aux:[round===2?8:3]}
 async function mix(){
  const base=tubes[1]?1:tubes[2]?2:0;
  if(!base){DialogueJournal.action('尝试制备药剂，尚未选择药底。');say('必须实际取量稳定或抑制中的一种作为药底。');return}
  const aux=auxiliary();
  if(round>=7?!FinalTreatment.classify(round,finalFormula()):(Object.keys(tubes).length!==aux.length+1||![base,...aux].every(i=>tubes[i]?.ml===doses[i]))){
   DialogueJournal.action('尝试制备药剂，原料或剂量与配方不符。');say('当前配方不符合治疗要求，请重新检查原料及剂量。');return
  }
  if(round>=7&&initialDirection==='permanent'&&finalDirection()==='suppressant')await StoryPrompt.show(['当前配方不属于永久调适方案，治疗方向已更改为普通抑制治疗。']);
  DialogueJournal.action('开始制备：'+Object.keys(tubes).map(Number).map(id=>stock[id-1].name+' '+doses[id]+' mL').join(' ＋ ')+'。');startBoard();
 }
 function stopHeat(){held=false;cancelAnimationFrame(animation);if(fire){fire.stop();fire=null}}
 function startBoard(){
  GameClock.clearTimeout(timer);stopHeat();cells=board.layout.slice();stageStart=cells.slice();step=0;heatResult='';locked=false;pending=null;phase='pipe';back.hidden=true;pipeView();
 }
 const devices={M:'融合',F:'过滤',H:'加热',P:'成品瓶'};
 function guideKey(){
  if(phase==='cork')return round>=7?'corkCombo':round>=5?'corkPair':round>=3?'corkHold':'cork';
  return phase==='stock'?(activeId?'measure':'stock'):phase==='filter'?'filterFlow':phase;
 }
 function showBrewingHelp(automatic=false){
  if(shelf.hidden||StoryPrompt.active||InventoryUI.readerActive)return;
  if(phase==='stock'&&(!brewing()||(!activeId&&automatic)))return;
  if(automatic&&phase==='pipe'&&step!==0)return;
  const canSkip=['stock','pipe','filter','heat','cork','labels'].includes(phase)&&!locked;
  release();CraftTutorial.show(guideKey(),{automatic,round,onSkip:canSkip?skipCurrentGame:null});
 }
 // Skipping the mechanics cannot make the treatment decision for the player.
 function autoFill(scheme){
  if(phase!=='stock'||!brewing()||alreadyGiven())return;
  const ids=round<7?[scheme==='stabilizer'?1:2,...auxiliary()]:
   FinalTreatment.sets[round].find(set=>FinalTreatment.direction(set)===scheme);
  if(!ids||!ids.every(unlocked)){say('请先获得本轮需要的药方。');return}
  tubes=Object.fromEntries(ids.map(id=>[id,{ml:doses[id],ok:true}]));
  activeId=null;
  DialogueJournal.action('跳过选药和取量，按'+FinalTreatment.names[scheme]+'方案配齐本轮原料。');
  mix();
 }
 function skipStock(){
  if(!activeId){
   if(tubes[1]){autoFill('stabilizer');return}
   if(initialDirection==='permanent'||(round>=7&&finalDirection()==='permanent')){autoFill('permanent');return}
   if(tubes[2]){autoFill('suppressant');return}
   const panel=body.querySelector('.mixing');
   panel.replaceChildren(button('auto-stable','稳定药底'),button('auto-suppress','抑制药底'));
   say('请选择治疗药底，其他原料与剂量将自动配齐。');return;
  }
  const id=activeId;
  if(id<=2&&tubes[3-id]){say('稳定与抑制不能混用，请先移除原药底。');return}
  if(!tubes[id]&&Object.keys(tubes).length>=auxiliary().length+1){say('请先清空一个量杯。');return}
  const before=finalDirection();
  tubes[id]={ml:doses[id],ok:true};
  if(round>=7&&before!==finalDirection()){updateDirection();directionChange(before)}
  updateDose();
  body.querySelector('.reagent-rack .chosen')?.classList.remove('chosen');
  activeId=null;renderMeasuringTools();
  const text=stock[id-1].name+'已取量 '+doses[id]+' mL。';
  DialogueJournal.action('跳过滴管，'+text);say(text);
 }
 function skipCurrentGame(){
  if(phase==='stock'){skipStock();return}
  if(phase==='pipe'){
   if(locked)return;
   const target=board.routes[step][1];
   DialogueJournal.action('跳过了通往'+devices[target]+'的管道连接。');
   finishPipe(target);return;
  }
  if(phase==='heat'){completeHeat(true);return}
  station?.skip();
 }
 function finishPipe(target){
  locked=false;
  if(target==='M')enterPipeStage(step+1);
  else if(target==='F')workstation('filter');
  else if(target==='H')heatView();
  else workstation('cork');
 }
 function helpButton(){const b=button('brewing-help','？','craft-help');b.setAttribute('aria-label','重看当前操作说明');return b}
 function queueBrewingHelp(){queueMicrotask(()=>showBrewingHelp(true))}

 function enterPipeStage(next){
  step=next;stageStart=cells.slice();pipeView();
 }
 function resetPipeStage(){
  GameClock.clearTimeout(timer);locked=false;
  cells=stageStart.slice();pipeView(true,true);
 }
 const side={N:'上',E:'右',S:'下',W:'左'};
 function pipeView(refresh=false,reset=false){
  phase='pipe';
  if(!refresh){clearBody('管道制药台');back.hidden=true}
  const net=board.inspect(cells,step),ingredients=Object.keys(tubes).map(Number).sort((a,b)=>a-b);
  const grid=refresh?body.querySelector('.pipe-grid'):document.createElement('div');
  if(!refresh){grid.className='pipe-grid';grid.setAttribute('aria-label',board.size+'行'+board.size+'列管道盘面');grid.style.gridTemplateColumns='repeat('+board.size+',minmax(0,1fr))';grid.style.gridTemplateRows='repeat('+board.size+',minmax(0,1fr))'}
  cells.forEach((v,i)=>{
   const src=board.layout[i],fixed=board.devices[src],cell=refresh?grid.children[i]:fixed||v==='-'?document.createElement('div'):button('rotate','');
   if(!refresh){cell.className='pipe-cell';cell.dataset.cell=i;grid.append(cell)}
   if(v==='-'){cell.classList.add('void');return}
   const n=net.networks.findIndex(s=>s.has(i));
   const fluid=n<0?'':step===0?colors[ingredients[n]-1]:({F:'#c89cda',H:round>=5?'#b1dca0':'#c89cda',P:'#ffad63'})[net.target];
   const dirs=fixed?(net.sources.includes(src)?fixed.out:net.target===src?fixed.in:''):v;
   if(!fixed){
    // 保留 SVG 节点，旋转或重新着色时不替换整张棋盘里的任何图标。
    if(!refresh)cell.insertAdjacentHTML('afterbegin',AlchemyArt.pipe(src,'var(--fluid)'));
    if(cell.dataset.ports!==v){
     let turns=0,ports=src;
     while(ports!==v&&turns<4){ports=board.rotate(ports);turns++}
     cell.querySelector('.pipe-art').style.transform='rotate('+turns*90+'deg)';
     cell.dataset.ports=v;
    }
    if(cell.dataset.liquid!==fluid){
     cell.style.setProperty('--fluid',fluid||'#756077');cell.dataset.liquid=fluid;
     cell.classList.toggle('flowing',n>=0);
    }
   }
   if(fixed){if(refresh)return;cell.classList.add('device');const tag=document.createElement('span');const id=src.startsWith('R')?ingredients[Number(src.slice(1))-1]:null;
    tag.className='device-icon';
    if(src==='P'){const bottle=new Image();bottle.src=compoundBottle();bottle.alt='';tag.append(bottle)}
    else if(id){const bottle=new Image();bottle.className='source-bottle';bottle.src=bottles[id-1];bottle.alt='';tag.append(bottle)}
    else tag.innerHTML=AlchemyArt.device(src);
    cell.append(tag);
    if(dirs){
     const port=document.createElement('i');port.className='port-arrow port-'+dirs;
     port.setAttribute('aria-hidden','true');cell.append(port);
     cell.classList.add(src===net.target?'inlet':'outlet');
    }
    if(src===net.target)cell.classList.add('goal');cell.setAttribute('role','img');cell.setAttribute('aria-label',id?stock[id-1].symbol+' '+stock[id-1].name:devices[src]);
    const name=(id?stock[id-1].name+'药剂 · '+tubes[id].ml+' mL':devices[src])+(dirs?' · '+side[dirs]+'方'+(src===net.target?'入口':'出口'):'');
    cell.tabIndex=0;cell.setAttribute('aria-label',name);const tip=document.createElement('span');tip.className='device-tip';tip.setAttribute('role','tooltip');tip.textContent=name;cell.append(tip);
   }else{cell.setAttribute('aria-label','第'+(Math.floor(i/board.size)+1)+'行第'+(i%board.size+1)+'列管道，端口 '+v);cell.disabled=locked}
  });
  if(!refresh){const actions=document.createElement('div');actions.className='process-actions';actions.append(button('reset-board','重置本段管道'),helpButton());body.append(grid,actions);queueBrewingHelp()}
  const inlet=side[board.devices[net.target].in];
  if(!refresh||reset)say(step===0?'原料向下流出。用三通合成一路，从'+inlet+'方接入融合瓶。':devices[net.sources[0]]+'从'+side[board.devices[net.sources[0]].out]+'方流出，接入'+devices[net.target]+'的'+inlet+'方入口。');
  if(net.success&&!locked){
   DialogueJournal.action('接通了'+devices[net.target]+'。');locked=true;say('管道连通，正在输送药液……');ClinicAudio.flow();
   timer=GameClock.setTimeout(()=>finishPipe(net.target),550);
  }
 }
 function heatView(savedHeat){
  const second=round===2,config=round>=3?ThirdChapterConfig[round].heat:{need:second?8:7.2,width:second?20:22,speed:second?.78:.72,amp:second?16:14,skew:second?-.14:.10}, {need,width}=config;
  stopHeat();phase='heat';clearBody(round>=3?({3:'加热 · 中幅往返',4:'加热 · 缓升快降',5:'加热 · 连续变向',6:'加热 · 大幅快降',7:'加热 · 双向追踪',8:'加热 · 最终调配'})[round]:second?'加热 · 反向节奏':'加热 · 基础跟随');back.hidden=true;
  heat={pointer:32,center:50,progress:0,time:0,started:false,last:0,inside:false,...savedHeat};
  body.innerHTML='<div class="heat-zone"><div class="heat-apparatus"><div class="heater-illustration"><img src="display-art/heater-16bit.png" alt="玻璃药瓶与黄铜酒精灯"><span class="burner-flame" aria-hidden="true"></span></div></div><div class="heat-controls"><div class="thermometer" tabindex="0" role="button" aria-label="长按温度计升温，松开回落"><i class="safe-band"></i><b class="heat-needle"></b><span class="thermo-rail" aria-hidden="true"></span></div><small>按住升温 · 松开回落</small></div></div><progress max="7.2" value="0" aria-label="加热进度"></progress><div class="process-actions"></div>';
  body.querySelector('.process-actions').append(button('reset-heat','重置本关'),button('skip','跳过本轮'),helpButton());queueBrewingHelp();
  const area=body.querySelector('.heat-zone'),control=area.querySelector('.thermometer'),band=area.querySelector('.safe-band'),needle=area.querySelector('.heat-needle'),gauge=body.querySelector('progress');
  gauge.max=need;band.style.height=width+'%';
  function paint(){area.style.setProperty('--heat',heat.pointer/100);band.style.bottom=(heat.center-width/2)+'%';needle.style.bottom=heat.pointer+'%';gauge.value=heat.progress;area.classList.toggle('burning',held);area.classList.toggle('temperature-safe',heat.inside);control.setAttribute('aria-pressed',String(held))}
  paint();say('按住加热区升温，松开回落；也可用空格键。在绿色区域累计 '+need.toFixed(1)+' 秒。');
  function frame(now){
   if(phase!=='heat')return;
   const dt=GameClock.paused||document.hidden||StoryPrompt.active?0:Math.min(.08,(now-heat.last)/1000);heat.last=now;
   heat.time+=dt;const {skew,speed,amp}=config,angle=heat.time*speed,target=Math.max(20,Math.min(80,50+amp*(Math.sin(angle)+skew*Math.sin(2*angle))/(1+Math.abs(skew))));
   heat.center=Math.max(target,heat.center-26*dt);heat.pointer=Math.min(100,Math.max(0,heat.pointer+(held?30:-34)*dt));
   const inside=Math.abs(heat.pointer-heat.center)<=width/2;if(inside&&!heat.inside)ClinicAudio.crystal();heat.inside=inside;
   heat.progress=Math.max(0,Math.min(need,heat.progress+(inside?1:-.60)*dt));paint();
   say(inside?'温度适宜 · 加热进度增加':'偏离绿色区域 · 加热进度下降');
   if(heat.progress>=need){completeHeat();return}animation=requestAnimationFrame(frame);
  }
  function press(){if(GameClock.paused||StoryPrompt.active||held)return;DialogueJournal.action('按住加热器升温。');held=true;paint();fire=ClinicAudio.burn();if(!heat.started){heat.started=true;heat.last=performance.now();animation=requestAnimationFrame(frame)}}
  area.onpointerdown=e=>{if(e.button!==0)return;area.setPointerCapture(e.pointerId);press()};
  area.onpointerup=area.onpointercancel=area.onlostpointercapture=()=>{release();paint()};
  control.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();press()}};control.onkeyup=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release();paint()}};
 }
 function release(){if(held)DialogueJournal.action('松开了加热器。');held=false;if(fire){fire.stop();fire=null}}
 window.addEventListener('blur',release);window.addEventListener('game:pause',release);document.addEventListener('visibilitychange',release);
 function completeHeat(skipped=false){
  if(phase!=='heat')return;DialogueJournal.action(skipped?'跳过了本轮加热。':'完成了加热。');stopHeat();heatResult=skipped?'跳':'完成';say(skipped?'本轮加热已跳过。':'加热完成。');transport(step+1);
 }
 function transport(next){stopStation();phase='transport';body.querySelectorAll('button').forEach(b=>b.disabled=true);ClinicAudio.flow();
  timer=GameClock.setTimeout(()=>enterPipeStage(next),550)}
 function workstation(kind,saved){
  phase=kind;clearBody({filter:'过滤 · 连续引流',cork:'封装 · 塞瓶塞',labels:'封装 · 贴标签'}[kind]);
  const actions=document.createElement('div');actions.className='process-actions';
  if(kind==='filter')actions.append(button('retry-flow','重试本次'));
  actions.append(button('reset-station','重置本关'),helpButton());body.append(actions);
  station=BrewFinish[kind]({body,round,saved,patient:(caseOverride||cases[round]).name,formula:finalFormula(),scheme:finalDirection(),bottle:compoundBottle(),say,done(){
   if(phase!==kind)return;
   if(kind==='filter'){DialogueJournal.action('完成了连续引流过滤。');transport(step+1)}
   else if(kind==='cork'){DialogueJournal.action('完成了瓶塞封装。');workstation('labels')}
   else{
    DialogueJournal.action('贴上了匹配的药剂标签。');actions.inert=true;
    say('标签已贴好，封装完成。');timer=GameClock.setTimeout(output,420);
   }
  }});
  queueBrewingHelp();
 }
 const compoundBottles={1:'assets/chapter2/compound-bottle.png',2:'assets/chapter2-refined/compound-teal.png'};
 function compoundBottle(){return caseOverride?.bottle||compoundBottles[(pending?.round||round)%2?1:2]}
 function compoundName(){return (pending?.patient||(round%2===0?'Nox':'Vitra'))+' · '+stock[(pending?.medicine==='stabilizer'||(!pending&&tubes[1]))?0:1].name+'复方药剂'}
 function packDose(){
  GameState.addItem({id:'pending_dose',name:compoundName(),icon:compoundBottle(),inspect:()=>ItemNotice.show('返回诊疗室确认给药，或重新配药。')});
 }
 function output(){
  phase='output';clearBody('制药完成');back.hidden=true;
  const img=new Image();img.className='dose-bottle';img.src=compoundBottle();img.alt=compoundName();const label=document.createElement('p');label.className='compound-label';label.textContent=compoundName();body.append(img,label,button('take','取出药剂','accent'));say(round>=7?finalDoseText({round,formula:finalFormula()}):'制药完成！点击取出药剂。');
 }
 function take(){
  if(phase!=='output'||alreadyGiven())return;
  const med=MedicineChoices[tubes[1]?0:1];
  pending={round,patient:round%2===0?'Nox':'Vitra',medicine:med.id,harmony:round>=3?ThirdChapterConfig[round].harmony[tubes[1]?0:1]:round===2?(tubes[1]?64:94):med.harmony,formula:Object.entries(tubes).map(([id,t])=>({id:Number(id),ml:t.ml})),heat:heatResult,sealed:true,filtered:round>=5};
  if(round>=7){pending.scheme=FinalTreatment.classify(round,pending.formula);pending.harmony=FinalTreatment.score(round,pending.scheme);room.querySelector('p').textContent=pending.patient+' · '+finalDoseText(pending)}
  DialogueJournal.action('取出了调配好的成品。');packDose();
  phase='taken';back.hidden=true;body.querySelector('[data-act=take]').disabled=true;close(true);
 }
 function clearDraft(){stopStation();initialDirection=null;activeId=null;tubes={};step=0;cells=[];stageStart=[];heatResult='';pending=null;phase='stock';stopHeat();GameClock.clearTimeout(timer);locked=false}
 room.querySelector('[data-remix]').onclick=()=>{if(GameClock.paused||!pending||alreadyGiven())return;DialogueJournal.action('决定重新配药。');room.hidden=true;GameState.removeItem('pending_dose');clearDraft();if(round>=3)Chapter3.remix();else if(round===2)Chapter2.remix();else GameState.setStage('brew');open()};
 room.querySelector('[data-dose]').onclick=()=>{
  if(GameClock.paused||!pending||alreadyGiven())return;room.hidden=true;
  if(round>=3){const dose=pending;if(!Chapter3.give(dose)){room.hidden=false;ItemNotice.show('药剂尚未完成本轮所需工艺，请重新配药。');return;}pending=null;GameState.removeItem('pending_dose');clearDraft();return}
  if(round===2){const dose=pending;pending=null;GameState.removeItem('pending_dose');clearDraft();Chapter2.give(dose);return}
  if(!GameState.recordFirstDose(pending))return;DialogueJournal.action('将调配好的药剂交给了 Vitra。','dose-first');pending=null;
  GameState.flags.reportAvailable=true;GameState.removeItem('pending_dose');GameState.setStage('treatment');
  FollowupChapter.start();
 };
 shelf.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled||GameClock.paused)return;
  switch(b.dataset.act){
   case 'auto-stable':autoFill('stabilizer');break;
   case 'auto-suppress':autoFill('suppressant');break;
   case 'direction-stable':case 'direction-permanent':initialDirection=b.dataset.act==='direction-stable'?'stabilizer':'permanent';stockView();break;
   case 'brewing-help':release();showBrewingHelp();break;
   case 'close':close();break;case 'recipe':recipe();break;
   case 'start-work':if(preparing()&&preparationReady())close();break;
   case 'register':{const v=RegisterScene.createReadView();InventoryUI.read('药剂登记表',v.element,{type:'register',cleanup:v.dispose,afterClose:()=>{
    if(preparing()){GameState.flags.registerRead=true;if(!GameState.flags.registerCollected)Chapter1.collectRegister();refreshPreparation()}
   }});v.align();break}
   case 'pick':pick(Number(b.dataset.id));break;case 'empty-tube':measure('empty');break;case 'drop':case 'measure':case 'empty':measure(b.dataset.act);break;case 'mix':mix();break;
   case 'rotate':if(!locked&&phase==='pipe'){const i=Number(b.dataset.cell);cells[i]=board.rotate(cells[i]);DialogueJournal.action('转动第 '+(Math.floor(i/board.size)+1)+' 行第 '+(i%board.size+1)+' 列的管道，端口为 '+cells[i]+'。');ClinicAudio.wheel();pipeView(true)}break;
   case 'reset-board':DialogueJournal.action('重置了本段管道。');resetPipeStage();break;case 'skip':completeHeat(true);break;case 'reset-heat':DialogueJournal.action('重置了加热器。');heatView();break;
   case 'retry-flow':station?.retry?.();break;
   case 'reset-station':station?.reset();break;case 'take':take();break;
  }
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shelf.hidden&&!InventoryUI.readerActive&&!GameClock.paused)close()});
 function configureRound(number,patient,draft){
  clearDraft();room.hidden=true;shelf.hidden=true;round=number;caseOverride=patient;board=BrewBoards[round];
  room.querySelector('p').textContent=patient.name+' 正等着你的决定。';
  if(draft?.phase==='taken'&&draft.pending&&!alreadyGiven()){pending=draft.pending;if(round>=7)room.querySelector('p').textContent=pending.patient+' · '+finalDoseText(pending);phase='taken';packDose();room.hidden=false;Chapter3.awaitDose()}
 }
 function secondRound(draft){
  clearDraft();caseOverride=null;round=2;board=SecondPipeBoard;room.querySelector('p').textContent='Nox 正等着你的决定。';
  if(draft?.phase==='stock'){open();return}
  if(draft?.phase!=='taken'||!draft.pending)return;
  phase='taken';pending=draft.pending;
  packDose();
  Chapter2.awaitDose();room.hidden=false;
 }
 // Unfinished manufacturing resumes at ingredient selection. A collected dose survives until confirmed.
 function checkpoint(){if(round>=7&&alreadyGiven())return null;if(phase==='taken'&&pending)return {phase,pending};return shelf.hidden?null:{phase:'stock'}}
 window.addEventListener('pagehide',()=>{if(round===2)window.Chapter2?.save()});
 function bookmark(){
  if((shelf.hidden&&room.hidden)||(round>=7&&alreadyGiven()))return null;
  const thermal=phase==='heat'&&heat?{pointer:heat.pointer,center:heat.center,progress:heat.progress,time:heat.time}:null;
  return structuredClone({brewingVersion:2,phase,activeId,tubes,cells,stageStart,step,heatResult,pending,thermal,station:station?.snapshot?.(),initialDirection});
 }
 function revisit(b){
  if(round>=7&&alreadyGiven())return;
  clearDraft();shelf.hidden=true;room.hidden=true;
  ({phase,activeId,tubes,cells,step,heatResult,pending,initialDirection}=structuredClone(b));
  tubes=Object.fromEntries(Object.entries(tubes||{}).filter(([,t])=>t.ml>0));
  if(b.brewingVersion!==2){
   if(phase==='choose-base')phase='stock';
   if(phase==='cool'){phase='pipe';step=board.routes.length-1}
   if(phase==='output')phase='cork';
   cells=board.layout.map((v,i)=>board.devices[v]||!cells?.[i]||!/^[NESW]+$/.test(cells[i])?v:cells[i]);
   step=Math.min(step||0,board.routes.length-1);
  }
  stageStart=b.stageStart?.length===board.layout.length?b.stageStart.slice():(step&&cells?.length?cells:board.layout).slice();
  // 旧存档仍保留每根未换型管件的朝向和当前工序。
  for(const layout of [cells,stageStart]){
   if(layout?.length===board.layout.length)board.layout.forEach((piece,i)=>{
    if(board.devices[piece]){layout[i]=piece;return}
    let ports=piece;
    for(let turns=0;turns<4;turns++,ports=board.rotate(ports)){
     if(ports.split('').sort().join('')===String(layout[i]).split('').sort().join('')){layout[i]=ports;return}
    }
    layout[i]=piece;
   });
  }
  if(phase==='taken'&&pending){
   shelf.hidden=true;document.querySelector('main').inert=false;room.hidden=false;
   packDose();
   if(round>=3)Chapter3.awaitDose();else if(round===2)Chapter2.awaitDose();else GameState.setStage('dose');return;
  }
  if(phase==='transport'){step=Math.min(step+1,board.routes.length-1);stageStart=cells.slice();phase='pipe'}
  open(b.thermal,b.station);
 }
 return {bookmark,revisit,secondRound,configureRound,checkpoint,open,recipe,setPatientCase,get phase(){return phase},get active(){return !shelf.hidden},clearDraft};
})();
;
/* film-sound.js */
// Optical projector and key Foley share the effects bus, independent of the score.
window.ClinicFoley=(()=>{
 const buffers=new Map();
 function samples(ctx,kind){
  if(buffers.has(kind))return buffers.get(kind);
  const seconds={hiss:.8,key:.039,returnKey:.045,reel:1,splice:.23,sneeze:.55,switch:.08,'wood-door':2.75,'ink-static':.24},n=ctx.sampleRate;
  const buf=ctx.createBuffer(1,Math.round(seconds[kind]*n),n),data=buf.getChannelData(0);
  let seed=113,air=0,prev=0;
  for(let i=0;i<data.length;i++){
   const t=i/n;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;air+=.12*(noise-air);
   const jet=noise-prev;prev=noise;
   if(kind==='reel'){
    const phase=t*18%1;
    data[i]=.029*Math.sin(2*Math.PI*54*t)+.12*Math.exp(-phase*16)*Math.sin(phase*18)+.07*air;
   }else if(kind==='splice'){
    data[i]=(.30*air+.16*Math.sin(2*Math.PI*(100-150*t)*t))*Math.exp(-t*14)+.15*jet*Math.exp(-Math.abs(t-.11)*95);
   }else if(kind==='wood-door'){
    const travel=Math.sin(Math.PI*t/2.75)**1.45;
    const grain=Math.max(0,Math.sin(t*24+1.7*Math.sin(t*4)))**3;
    const scrape=.23*air+.13*Math.sin(t*455+19*Math.sin(t*9))*(.3+grain);
    const click=.33*air*Math.exp(-Math.abs(t-.18)*26);
    const settle=(.45*air+.15*Math.sin(330*t))*Math.exp(-Math.abs(t-2.59)*19);
    data[i]=travel*scrape+click+settle;
   }else if(kind==='ink-static'){
    const spark=Math.exp(-Math.abs(t-.045)*61)+.45*Math.exp(-Math.abs(t-.117)*95);
    data[i]=(.20*jet+.14*Math.sin(t*3100))*spark;
   }else if(kind==='hiss'){
    data[i]=jet*.16*(Math.exp(-((t-.2)**2)/.012)+.7*Math.exp(-((t-.57)**2)/.01));
   }else if(kind==='sneeze'){
    data[i]=(.72*air+.09*jet)*Math.exp(-((t-.27)**2)/.014)+.1*air*Math.exp(-((t-.07)**2)/.001);
   }else{
    const hz=kind==='returnKey'?570:kind==='switch'?250:820;
    data[i]=(.35*jet+.33*Math.sin(2*Math.PI*hz*t))*Math.exp(-t*170)+.16*air*Math.exp(-Math.abs(t-.017)*210);
   }
  }
  buffers.set(kind,buf);return buf;
 }
 function play(kind,level=1,repeat=false){
  if(window.Chapter3?.inFourthChapter&&kind!=='key')return;
  ClinicAudio.start();const ctx=ClinicAudio.context;if(!ctx)return;
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=samples(ctx,kind);source.loop=repeat;source.connect(gain);gain.connect(ctx.destination);
  function volume(){gain.gain.value=level*ChapterAudio.level('sfx')}
  volume();window.addEventListener('volume:sfx',volume);
  source.onended=()=>{window.removeEventListener('volume:sfx',volume);source.disconnect();gain.disconnect()};
  source.start();return ()=>source.stop();
 }
 return {play};
})();
;
/* history.js */
// The original captions are player-paced. The soundtrack has its own clock.
window.ClinicHistory = (() => {
 const title='诊所历史记录';
 const scenes = [
  {name:'两个世界', art:'assets/history/history-01.png', lines:[
   '在这片大陆上生活着两个族群——人类和怪物。',
   '人类拥有先进科技，却缺乏自然资源。',
   '怪物世界则有着丰富的资源。']},
  {name:'战争', art:'assets/history/history-02.png', lines:[
   '多年前，为夺取资源，人类向怪物世界发动侵略。',
   '长期的战争，让双方损失惨重。']},
  {name:'共存协定', art:'assets/history/history-03.png', lines:[
   '最终，双方签订《共存协定》。',
   '怪物得以进入人类城市、使用先进科技；',
   '人类则通过合作开发，获取自然资源。']},
  {name:'歪歪镇', art:'assets/history/history-04.png', lines:[
   '随着交流深入，人类科技逐渐传入怪物世界。',
   '歪歪镇，也在现代化的浪潮中发展起来。']},
  {name:'现代生活的难题', art:'assets/history/history-05.png', lines:[
   '然而，新的生活也带来了困扰。',
   '例如，狼人因变身打乱工作，',
   '吸血鬼则难以适应城市的日间作息。']},
  {name:'诊所开业', art:'assets/history/history-06.png', lines:[
   '于是，人类政府成立了能力调适诊所，',
   '以药剂帮助怪物调适自身能力，',
   '适应现代城市生活。']},
  {name:'诊所关闭', art:'assets/history/history-07.png', lines:[
   '然而，在几年前，诊所突然关闭。',
   '原因无从得知，这里也逐渐被遗忘。']},
  {name:'政府派遣', art:'assets/history/history-08.png', lines:[
   '如今，人类政府决定重启诊所。',
   '而你，作为政府派遣的药剂师，',
   '将接手这里的工作。']}
 ];
 const captions=scenes.flatMap((scene,sceneIndex)=>scene.lines.map((text,lineIndex)=>({
  id:'opening-'+(sceneIndex+1)+'-'+(lineIndex+1),sceneIndex,speaker:title,text
 })));

 function create(done,{replay=false,log=true,startIndex=0}={}){
  const stage=document.createElement('section');
  stage.className='history-stage';
  stage.setAttribute('aria-label',title);
  stage.innerHTML='<div class="history-frame"><img class="history-art" alt=""><i class="film-grain" aria-hidden="true"></i><i class="film-scratch" aria-hidden="true"></i><p class="history-caption" aria-hidden="true"></p><span class="film-transcript" aria-live="polite"></span></div><button class="history-advance"><span></span></button>';
  const art=stage.querySelector('img');
  const caption=stage.querySelector('.history-caption');
  const advance=stage.querySelector('button');
  const hint=advance.querySelector('span');
  const music=new Audio('assets/chapter2/history-score.m4a');
  music.loop=true;
  music.preload='auto';
  stage.append(music);
  let index=startIndex,disposed=false,cursor=0,timer=null,letters=[];
  const stopReel=ClinicFoley.play('reel',.26,true),frame=stage.querySelector('.history-frame');
  function tick(){
   if(disposed)return;
   if(!document.hidden&&!DialogueJournal.active){
    const glyph=letters[cursor++];caption.textContent+=glyph;
    if(!/[\s，。；、——《》]/u.test(glyph))ClinicFoley.play(cursor%3?'key':'returnKey',.31);
   }
   if(cursor<letters.length)timer=GameClock.setTimeout(tick,65);
  }
  function finishLine(){GameClock.clearTimeout(timer);cursor=letters.length;caption.textContent=letters.join('')}

  function volume(){music.volume=ChapterAudio.level('music');music.muted=ChapterMusic.muted}
  function syncPlayback(){
   if(disposed||document.hidden||GameClock.paused){music.pause();return}
   if(music.paused)music.play().catch(()=>{});
  }
  function show(){
   const current=captions[index],scene=scenes[current.sceneIndex];frame.style.setProperty('--film-art','url("'+scene.art+'")');
   if(stage.dataset.scene!==String(current.sceneIndex+1)){
    frame.classList.remove('film-splice');void frame.offsetWidth;frame.classList.add('film-splice');
    ClinicFoley.play('splice',.70);art.src=scene.art;art.alt=scene.name;stage.dataset.scene=String(current.sceneIndex+1);
    // Give the large clinic layers several lines of lead time, behind the next slide.
    const remaining=scenes.length-1-current.sceneIndex;
    if(!replay&&!remaining){
     Clinic.prepare();
     PixelArt.warm('art-revision/staff-credential.png');
    }else{
     const clinicSoon=!replay&&remaining<=3;
     PixelArt.warm(scenes[current.sceneIndex+1]?.art,...(clinicSoon?Clinic.entryArt():[]));
    }
   }
   GameClock.clearTimeout(timer);cursor=0;letters=Array.from(current.text);caption.textContent='';
   stage.querySelector('.film-transcript').textContent=current.text;tick();stage.dataset.line=String(index+1);
   hint.textContent='点击继续　▸';
   advance.setAttribute('aria-label',hint.textContent.trim());
   if(!log)return;
   if(!replay)DialogueJournal.record(current);
   else if(index>0)DialogueJournal.action('重温'+title+' · '+scene.name+'：'+current.text);
  }
  function cleanup(){
   if(disposed)return;disposed=true;GameClock.clearTimeout(timer);stopReel?.();
   music.pause();music.removeAttribute('src');music.load();
   document.removeEventListener('visibilitychange',syncPlayback);
   window.removeEventListener('game:pause',syncPlayback);
   window.removeEventListener('music:change',volume);window.removeEventListener('volume:music',volume);
   document.body.classList.remove('history-showing');
   window.dispatchEvent(new Event('history:sound'));
  }
  advance.onclick=()=>{
   if(disposed||GameClock.paused||DialogueJournal.active)return;
   if(cursor<letters.length){finishLine();return}
   if(index===captions.length-1){cleanup();done();return}
   index++;show();
   if(music.paused)syncPlayback(); // A new gesture can unlock audio on stricter browsers.
  };
  advance.onkeydown=e=>{if(e.repeat)e.preventDefault()};
  document.body.classList.add('history-showing');
  window.dispatchEvent(new Event('history:sound'));
  document.addEventListener('visibilitychange',syncPlayback);
  window.addEventListener('game:pause',syncPlayback);
  window.addEventListener('music:change',volume);window.addEventListener('volume:music',volume);
  volume();show();syncPlayback();
  return {element:stage,cleanup,focus:()=>advance.focus({preventScroll:true})};
 }
 return {create,captions,title,firstArt:scenes[0].art};
})();
;
/* journal-replay.js */
// Bookmarks describe a live game entry point. The original page stays paused under the rehearsal.
window.JournalReplay=(()=>{
 const labelForReader=()=>document.querySelector('#inventory-reader[open]')?.getAttribute('aria-label');
 function capture(){
  if(inHistoryReplay)return;
  const at={stage:GameState.stage,flags:{...GameState.flags}};
  if(Chapter2.active)at.two=Chapter2.bookmark();
  if(window.Chapter3?.active)at.three=Chapter3.bookmark();
  if(ComputerScene.active)at.computer=ComputerScene.view;
  if(RegisterScene.active)at.register=true;
  if(CabinetScene.active){at.cabinet=CabinetScene.view;at.digits=CabinetScene.digits}
  const bench=Dispensary.bookmark();if(bench)at.bench=bench;
  const reader=labelForReader();if(reader)at.reader=reader;
  if(InventoryUI.active)at.bag=true;
  if(StoryPrompt.active)at.prompt=StoryPrompt.text;
  if(NarrativeDialogue.active)at.line=document.querySelector('#dialogue').dataset.entry;
  else if(Encounter.inspecting)at.line='goggles';
  const guide=document.querySelector('#inventory-reader[open] .archive-book');if(guide)at.guidePage=Number(guide.dataset.page);
  const film=document.querySelector('.history-stage');
  if(film)at.film=Number(film.dataset.line)-1;
  return at;
 }

 // Earlier saves contain dialogue IDs and a chronological action log, but no per-click puzzle state.
 const secondStages=['arrival','observe','medical','diagnosis','brew','dose','treated','crossing','nextRoom','galleryArrival','frames','secret','entrance','darkness','lamp','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice','done'];
 function legacyBench(rows,index){
  // Actions in old logs include every port rotation and crystal index.
  let b=null;
  for(let k=0;k<=index;k++){
   const {text}=rows[k];
   const mix=text.match(/^开始制备：(稳定|抑制) 3 mL ＋ (舒缓|适应) 2 mL/);
   if(mix){
    const aux=mix[2]==='适应'?8:3,base=mix[1]==='稳定'?1:2;
    b={phase:'pipe',step:0,activeId:aux,tubes:{[base]:{ml:3,ok:true},[aux]:{ml:2,ok:true}},cells:[],crystals:[],turns:0,pending:null,heatResult:''};
    b.cells=(aux===8?SecondPipeBoard:FirstPipeBoard).layout.slice();continue;
   }
   if(!b)continue;
   if(k===index&&/跳过了本轮加热|完成了加热|翻转了冷却盘/.test(text))break;
   if(/关闭了配药柜|决定重新配药|从成品瓶取出|给 (Nox|Vitra) 使用/.test(text)){b=null;continue}
   const second=!!b.tubes[8],board=second?SecondPipeBoard:FirstPipeBoard;
   const rotate=text.match(/^转动第 (\d) 行第 (\d) 列的管道/);
   if(rotate){const i=(Number(rotate[1])-1)*6+Number(rotate[2])-1;b.cells[i]=board.rotate(b.cells[i])}
   if(text==='重置了管道。'){b.step=0;b.phase='pipe';b.cells=board.layout.slice();b.heatResult=''}
   if(text==='接通了融合容器。')b.step=1;
   if(text==='接通了加热器。')b.phase='heat';
   if(text==='跳过了本轮加热。'||text==='完成了加热。'){b.heatResult=text.startsWith('跳')?'跳':'完成';b.step=2;b.phase='pipe'}
   if(text==='接通了冷却器。'||text==='重置了冷却盘。'){b.phase='cool';b.crystals=second?[1,0,0,0,1,0,0,0,1]:[1,0,1,1,0,1,0,1,0];b.turns=0}
   const crystal=text.match(/^翻转了冷却盘第 (\d) 枚/);
   if(crystal&&b.phase==='cool'){
    const i=Number(crystal[1])-1;
    b.crystals=b.crystals.map((v,j)=>Math.abs(Math.floor(i/3)-Math.floor(j/3))+Math.abs(i%3-j%3)<=1?1-v:v);b.turns++;
    if(b.crystals.every(v=>!v)){b.step=3;b.phase='pipe'}
   }
   if(text==='将药液送入成品瓶。')b.phase='output';
  }
  return b;
 }
 function legacy(rows,index,secondSave){
  let stage='intro',step=null,line=0,order=[2,0,3,1],lit=false,seenDark=false,lastLine=null;
  const flags={introComplete:true};
  for(const row of rows.slice(0,index+1)){
   const {id,text}=row;
   if(row.at){stage=row.at.stage;Object.assign(flags,row.at.flags);step=row.at.two?.step||null;continue}
   const ch2=/^ch2-([a-zA-Z]+)-(\d+)$/.exec(id);
   if(ch2){step=ch2[1];line=Number(ch2[2])}
   if(step){
    if(/观察到机器振动/.test(text))step='medical';
    if(id==='dose-second')step='treated';
    if(/交换了第/.test(text)){const m=text.match(/第\s*(\d).*第\s*(\d)/);if(m){const a=Number(m[1])-1,b=Number(m[2])-1;[order[a],order[b]]=[order[b],order[a]]}step='frames'}
    if(/打开了研究室的台灯/.test(text)){lit=true;step=step==='lamp'||step==='darkness'?'papers':step}
    if(/关闭了研究室的台灯/.test(text)){lit=false;seenDark=true;step='record'}
    if(/开始整理|核对了实验/.test(text))step='answers';
    if(id==='ch2-zero')step='solved';
    if(/查看了旧药方/.test(text))step='formula';
    if(id==='ch2-formula')step='learned';
    if(/查看了下一位患者/.test(text))step='notice';
    if(/确认了 Vitra 的复诊/.test(text))step='done';
    if(!ch2&&/配药柜|试管|管道|加热器|冷却盘|取量/.test(text)&&secondStages.indexOf(step)<6)step='brew';
    if(!ch2&&/走进了隐藏研究室/.test(text))step='darkness';
    if(!ch2&&/查看了桌上的实验记录/.test(text))step='record';
    if(!ch2&&/前往隔壁房间/.test(text))step='galleryArrival';
    if(!ch2&&row.kind==='action'&&afterLine[step]){step=afterLine[step];line=0}
    continue;
   }
   if(id.startsWith('opening-'))lastLine=id;
   if(id==='named'||id==='clinic-arrival'||id==='obtained-badge'){lastLine=id;stage='intro'}
   if(/收到一封新邮件|医疗管理部门|工作说明/.test(text)&&stage==='intro')stage='email';
   if(id==='obtained-current_guide'){flags.workGuideRead=flags.guideCollected=true;stage='register'}
   if(id==='obtained-medicine_register'){flags.registerRead=flags.registerCollected=true;stage='prepare'}
   if(id==='obtained-manual')flags.basicRead=true;
   if(EncounterScript.some(e=>e.id===id)){stage='vitra';lastLine=id}
   if(/观察 Vitra 的反应|记录了 Vitra 的症状/.test(text)){stage='diagnosis';flags.vitraInterviewComplete=true}
   if(id==='diagnosis-thought'){stage='brew';flags.symptomsRead=true}
   if(id==='dose-first'||id.startsWith('treatment-'))stage='treatment';
   if(/病历报告已生成|查看了 Vitra 的治疗报告/.test(text)){stage='report';flags.reportAvailable=flags.treatmentComplete=true}
   if(/打印机即可|打印了 Vitra/.test(text)){stage='print';flags.reportReviewed=true}
   if(id==='obtained-vitra_report'||/请点击档案柜/.test(text)){stage='archive';flags.reportPrinted=flags.reportCollected=true}
   if(id==='cabinet-locked')flags.cabinetSeen=true;
   if(id==='unlocked-cabinet')flags.cabinetUnlocked=true;
   if(id==='filed-vitra'||id==='old-guide-discovery'){flags.cabinetUnlocked=flags.reportFiled=true;stage='old_guide'}
   if(id==='obtained-old_guide')flags.oldGuideCollected=true;
  }
  if(!step)return {stage,flags,line:['intro','vitra'].includes(stage)?lastLine:null};
  const i=secondStages.indexOf(step==='labArrival'?'lamp':step==='missing'?'treated':step);
  return {stage:'chapter2',flags,two:{step,line,order,lit,seenLit:i>=16,seenIntro:i>=16,seenDark:seenDark||i>=19,recorded:i>=3,recordDone:i>=20,recipes:i>=23,dose:i>=6?secondSave?.dose:null}};
 }
 const afterLine={arrival:'observe',diagnosis:'brew',treated:'missing',missing:'crossing',crossing:'nextRoom',galleryArrival:'frames',secret:'entrance',labArrival:'lamp',darkness:'lamp',ink:'record',discovery:'record',solved:'research',learned:'appointment'};
 let player,frame,payload,pausedHere=false,focusBefore=null;
 function send(win,data){win.postMessage(data,location.protocol==='file:'?'*':location.origin)}
 function open(rows,index,name,source){
  if(inHistoryReplay){exit();return}
  const row=rows[index],origin=Chapter1.saved(),second=Chapter2.saved();
  const at=row.at||legacy(rows,index,second);
  if(!row.at&&['brew','dose'].includes(at.two?.step||at.stage))at.bench=legacyBench(rows,index);
  const sample=source?.endingReplay?source.sample:GameState.stage==='intro'?(origin?.sample||source?.sample):GameState.sample;
  const prior=rows.slice(0,index).map(({id,speaker,kind,text})=>({id,speaker,kind,text}));
  payload={at,row:{id:row.id,text:row.text,kind:row.kind},name,sample,journal:prior};
  if(!player){
   player=document.createElement('dialog');player.id='history-player';player.setAttribute('aria-label','情节试玩');
   player.innerHTML='<header><span></span><button type="button">返回历史回顾</button></header>';document.body.append(player);
   player.querySelector('button').onclick=close;
   player.addEventListener('cancel',e=>{e.preventDefault();close()});
  }
  focusBefore=document.activeElement;pausedHere=!GameClock.paused;if(pausedHere)GameClock.pause();
  player.querySelector('span').textContent='情节试玩　·　'+row.text;
  frame=document.createElement('iframe');frame.title='可操作的游戏情节';frame.allow='autoplay';
  const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.set('sceneReplay','1');url.hash='';
  frame.src=url.href;player.append(frame);player.showModal();player.querySelector('button').focus();
 }
 function close(){
  if(!player?.open)return;
  frame.remove();frame=null;payload=null;player.close();
  if(pausedHere){pausedHere=false;GameClock.resume()}
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 function exit(){send(parent,{clinicReplay:'back'})}
 function listen(){send(parent,{clinicReplay:'ready'})}
 window.addEventListener('message',e=>{
  const sameOrigin=e.origin===location.origin||(location.protocol==='file:'&&['null','file://'].includes(e.origin));
  if(!sameOrigin||!e.data?.clinicReplay)return;
  if(frame&&e.source===frame.contentWindow){
   if(e.data.clinicReplay==='ready')send(e.source,{clinicReplay:'start',payload});
   else if(e.data.clinicReplay==='back')close();
  }else if(inHistoryReplay&&e.source===parent&&e.data.clinicReplay==='start'){
   enter(e.data.payload).catch(()=>{const p=document.createElement('p');p.className='replay-error';p.textContent='这一情节暂时无法载入，请返回历史回顾后重新选择。';document.body.append(p)});
  }
 });
 function documentView(text){
  if(/工作说明|附件《现行调适指南》/.test(text))return 'guide';
  if(/治疗报告|记录了 (?:Nox|Vitra) 的症状/.test(text))return 'report';
  if(/医疗管理部门的邮件/.test(text))return 'mail';
  if(/打开了电脑桌面/.test(text))return 'home';
 }
 async function toolsAt(at,row){
  const text=row.text;
  if(at.bench)Dispensary.revisit(at.bench);
  else if(/打开了配药柜/.test(text)||(/试管|滴入|取量|接通了|转动第|制备药剂|加热器|冷却盘/.test(text)&&['brew','prepare'].includes(at.two?.step||at.stage)))Dispensary.open();
  const view=documentView(text)||at.computer;
  if(view==='letter'||at.three?.step==='mail'&&['home','third-mail'].includes(view))VisitAppointment.open();
  else if(view)ComputerScene.open(view);
  if(at.register||text==='查看了药剂登记表。')RegisterScene.open();
  if(at.film>=0){Chapter1.replay(at.film);return}
  const title=text.match(/^(?:查看|收起)了「(.+?)」。/)?.[1]||at.reader;
  if(at.two?.step==='frames'&&title?.startsWith('画框 · '))Chapter2.reopenPainting(title.slice(5));
  else if(title==='留样')AnalyzerScene.open(true);
  else if(title==='留样检测')AnalyzerScene.open();
  else if(title==='旧指南'){await OldGuide.open(!GameState.flags.oldGuideCollected);if(at.guidePage===1)document.querySelector('.archive-book [data-turn="1"]')?.click()}
  else if(['药方','药剂手册','旧药方','治愈与冷却配方'].includes(title)||(title==='辅助原料配方'&&at.three?.extended))Dispensary.recipe();
  else if(title==='零号历史留样')InventoryUI.read(title,Chapter4.sampleCard(),{type:'zero-sample'});
  else if(title){
   const oldPage={'Patient #000':'zero-zero','Patient #000 · 早期病历':'zero-zero','Patient #000 · 后续病历':'zero-later','历史留样 · 新药剂分析仪':'zero-modern','历史留样 · 旧药剂分析仪':'zero-old'}[title];
   const item=GameState.inventory.find(x=>x.name===title||x.id===oldPage||(x.id==='badge'&&['药剂师','药剂师工作证','工作证'].includes(title)));
   if(item)InventoryUI.inspect(item);
  }else if(at.bag||text==='打开了背包。')InventoryUI.open();
 }
 async function enter({at,row,name,sample,journal}){
  document.querySelector('#title-screen').hidden=true;
  const data={name,flags:{...at.flags},sample:null,journal,historyVersion:2};
  const id=row.id.split('~')[0],text=row.text,stage=at.stage;
  if(stage==='filing'||id==='filed-vitra'||id==='old-guide-discovery'){
   data.flags.reportFiled=true;data.flags.cabinetUnlocked=true;
  }
  NarrativeDialogue.resumeAt((!row.kind||row.kind==='line')?row.id:at.line);
  if(at.three){
   data.sample=sample;await Chapter1.restore({...data,stage:'review'},{handoff:true});await Chapter3.start({checkpoint:{...at.three,name:name||at.three.name,draft:at.bench?.pending?{phase:'taken',pending:at.bench.pending}:null}});if(!NarrativeDialogue.active){await toolsAt({...at,bench:at.bench?.phase==='taken'?null:at.bench},row);if(at.reader==='两份调适指南')Chapter3.compareGuides();}return;
  }
  if(at.two){
   const checkpoint={...at.two};
   if(id==='dose-second'&&checkpoint.dose){checkpoint.step='treated';checkpoint.line=0}
   if(checkpoint.step==='dose'&&!checkpoint.dose&&!at.bench?.pending)checkpoint.step='brew';
   data.sample=sample;
   // Independent chapter-two previews have the same five starting recipes as the normal hand-off.
   Object.assign(data.flags,{introComplete:true,basicRead:true,guideCollected:true,registerCollected:true,oldGuideCollected:true});
   await Chapter2.start({checkpoint,origin:data,quietEntry:row.kind!=='notice'});
   if(id.startsWith('ch2-hint-'))Chapter2.revisitThought(row);
   else if(!Object.hasOwn(afterLine,checkpoint.step))await toolsAt(at,row);
   return;
  }
  const line=id.startsWith('opening-')||EncounterScript.some(e=>e.id===id)||['clinic-arrival','cabinet-locked','lock-symbols','old-guide-discovery','recipe-note','diagnosis-thought'].includes(id)||id.startsWith('treatment-')?id:at.line?.split('~')[0];
  const film=ClinicHistory.captions.findIndex(c=>c.id===line);
  if(film>=0||stage==='intro'&&at.film>=0){
   DialogueJournal.restore(data);GameState.pharmacistName=name;TitleScreen.playOpening(film>=0?film:at.film);return;
  }
  if(stage==='intro'){
   DialogueJournal.restore(data);GameState.pharmacistName=name;Object.assign(GameState.flags,at.flags);
   const from=at.chapterOpening===1?'intro':line==='clinic-arrival'?'arrival':id==='named'?'name':/工作证/.test(text)||['药剂师','工作证'].includes(at.reader)||line==='obtained-badge'?'badge':/历史记录已收录/.test(text)?'intro':'name';
   Chapter1.newGame(from);return;
  }
  const treated=['dose','treatment','report','print','printing','collect_report','report_notice','archive','puzzle1','filing','old_guide','scene8_complete','review'].includes(stage);
  if((treated&&stage!=='dose')||id==='dose-first')data.sample=sample;
  await Chapter1.restore(data,{handoff:true});document.querySelector('main').inert=false;
  GameState.setStage(stage);
  if(stage==='ready'||stage==='vitra'){
   await Encounter.start(EncounterScript.some(e=>e.id===line)?line:/破损的护目镜/.test(text)?'goggles':null);return;
  }
  if(stage==='treatment'||id==='dose-first'){
   FollowupChapter.start(Number((line||id).match(/treatment-\w+-(\d+)/)?.[1]||0));return;
  }
  if(stage==='scene8_complete'){TitleScreen.completed();if(at.reader||text.startsWith('查看了「'))toolsAt(at,row);return}
  if(['diagnosis','brew','dose'].includes(stage)){
   await Encounter.pose(at.flags?.vitraMood||GameState.flags.vitraMood||'neutral');
   if(line==='diagnosis-thought'){GameState.setStage('diagnosis');GameState.flags.symptomsRead=true;Chapter1.diagnosed();return}
   if(stage==='dose'&&!at.bench)GameState.setStage('brew');
  }
  if(stage==='report'&&GameState.flags.reportReviewed)GameState.setStage('print');
  if(['print','printing','collect_report','report_notice'].includes(stage)){
   GameState.flags.reportReviewed=true;
   if(stage!=='print'||/打印了 Vitra/.test(text)){GameState.flags.reportPrinted=false;GameState.setStage('print');await FollowupChapter.print();
    if(stage==='report_notice')FollowupChapter.collect();return}
  }
  if(['puzzle1','filing','old_guide'].includes(stage)||at.cabinet||/打开了档案柜/.test(text)){
   if(line==='cabinet-locked')GameState.flags.cabinetSeen=false;
   if(line==='old-guide-discovery'||stage==='filing'){GameState.flags.reportFiled=true;GameState.flags.cabinetUnlocked=true}
   CabinetScene.open();
   if(line==='cabinet-locked')return;
   if(at.cabinet==='lock'||/密码锁|开锁/.test(text)){
    // 旧版已拨好的数字必须能直接恢复，避免新增的独白拦住滚轮输入。
    if(at.digits?.some(Boolean)&&line!=='lock-symbols')GameState.flags.lockThought=true;
    CabinetScene.near();(at.digits||text.match(/\d{3}/)?.[0].split('').map(Number)||[]).forEach((n,i)=>CabinetScene.setDigit(i,n));
   }else if(at.cabinet==='left'||at.cabinet==='right')CabinetScene.move(at.cabinet==='left'?-1:1);
   if(line==='old-guide-discovery'){await CabinetPuzzle.discoverGuide();return}
   if(line==='recipe-note'||/配方附页/.test(text)){await OldGuide.open(true);document.querySelector('.archive-book [data-turn="1"]')?.click();return}
  }
  await toolsAt(at,row);
  if((at.prompt||row.kind==='notice')&&!StoryPrompt.active&&!NarrativeDialogue.active&&!InventoryUI.readerActive){
   StoryPrompt.show([HintText.savedPrompt(at.prompt||text)]);
  }
 }
 return {capture,restore:enter,open,close,listen,exit,get active(){return !!player?.open}};
})();
;
/* dialogue-journal.js */
window.DialogueJournal = (() => {
 let entries=[],seen=new Set(),ownsPause=false,previousFocus=null;
 const dialog=document.createElement('dialog');
 dialog.id='dialogue-journal';
 dialog.setAttribute('aria-labelledby','journal-title');
 dialog.innerHTML='<div class="journal-paper"><header><h1 id="journal-title">历史回顾</h1><button type="button" aria-label="关闭历史回顾">关闭 ×</button></header><div class="journal-scroll" tabindex="0"><ol></ol></div></div>';
 document.body.append(dialog);
 const list=dialog.querySelector('ol'),scroll=dialog.querySelector('.journal-scroll');

 let serial=0;
 function record({id,speaker,text,kind='line'}){
  if(!text||!speaker||GameState.restoring)return;
  const key=id||speaker+'|'+text;
  if(seen.has(key))return;
  // UI operations still trigger autosave, without storing a replay snapshot for each click.
  // The name marker is used by the save picker to distinguish a chosen name from the default.
  if(kind==='line'||id==='named'){
   seen.add(key);entries.push({id:key,speaker,text,kind,at:JournalReplay.capture()});
  }
  window.dispatchEvent(new Event('journal:record'));
 }
 function eventId(){return 'event-'+(++serial)}
 function action(text,id){record({id:id||eventId(),speaker:'player',text,kind:'action'})}
 function notice(text){record({id:eventId(),speaker:'诊所提示',text,kind:'notice'})}
 const itemLabels={opening:ClinicHistory.title,badge:'药剂师工作证',current_guide:'现行调适指南',medicine_register:'药剂登记表',manual:'药方',vitra_report:'Vitra 的纸质病历',old_guide:'旧指南'};
 function acquisition(item){return {id:item.id==='pending_dose'?eventId():'obtained-'+item.id,speaker:'player',kind:'action',text:'获得了「'+(itemLabels[item.id]||item.name)+'」。'}}
 // Old checkpoints contain progress flags. Only reconstruct lines known to have played.
 function legacy(save){
  const rows=ClinicHistory.captions.map(({id,speaker,text})=>({id,speaker,text}));
  const player=(id,text)=>rows.push({id,speaker:'player',text});
  player('clinic-arrival','这就是我要负责的诊所？看起来已经很久没有人来过了。');
  if(save.flags.vitraInterviewComplete){
   for(const {id,speaker,text} of EncounterScript)if(text)rows.push({id,speaker,text});
  }
  if(save.flags.symptomsRead&&save.stage!=='diagnosis')
   player('diagnosis-thought','她的石化能力还不稳定，而且这次事故让她很紧张。我得把两个问题都考虑进去。');
  if(save.flags.treatmentComplete&&save.sample){
   const medicine=save.sample.medicine;
   for(const [index,line] of FollowupScript.treatment[medicine].entries())
    rows.push({id:'treatment-'+medicine+'-'+index,speaker:line.speaker,text:line.text});
  }
  if(save.flags.cabinetSeen)player('cabinet-locked','柜子怎么还锁着？');
  if(save.flags.reportFiled)player('old-guide-discovery','咦？这里还有一本指南？');
  if(save.flags.oldGuideCollected)player('recipe-note','原来柜里那瓶适应原料该用 2 mL。登记表早就写了它的作用，却一直没有给我配制方法。');
  return rows;
 }
 function fromSave(save){
  const initial=Array.isArray(save.journal)?save.journal:legacy(save);
  const rows=initial.filter(r=>r&&typeof r.id==='string'&&typeof r.speaker==='string'&&typeof r.text==='string')
   .flatMap(row=>{
    if(row.id==='door-question'){
     const line={...row,speaker:EncounterScript[0].speaker,text:EncounterScript[0].text};
     return row.text.includes(EncounterScript[1].text)?[line,{id:'door-eyes',speaker:EncounterScript[1].speaker,text:EncounterScript[1].text}]:[line];
    }
    if(row.id.startsWith('opening-'))return [{...row,speaker:ClinicHistory.title}];
    if(row.kind==='action'||row.kind==='notice')
     return [{...row,text:(row.kind==='notice'?HintText.savedPrompt(row.text):row.text).replace(/诊所历史(?=」| · |已收录至背包)/,ClinicHistory.title)}];
    return [row];
   });
  if(save.historyVersion===2)return rows;
  // Only add milestones attested by the old checkpoint. Its individual inputs were never stored.
  function insert(entry,before){
   if(rows.some(row=>row.id===entry.id))return;
   const index=before?rows.findIndex(row=>row.id===before):-1;
   rows.splice(index<0?rows.length:index,0,entry);
  }
  const f=save.flags||{};
  if(f.introComplete)insert(acquisition({id:'opening'}),'clinic-arrival');
  if(save.name)insert(acquisition({id:'badge'}),'clinic-arrival');
  for(const [flag,id] of [['guideCollected','current_guide'],['registerCollected','medicine_register'],['basicRead','manual']])
   if(f[flag])insert(acquisition({id}),'door-question');
  if(save.sample)insert({id:'dose-first',kind:'action',speaker:'player',text:'给 Vitra 使用了'+(save.sample.medicine==='stabilizer'?'稳定药':'抑制药')+'。'},'treatment-'+save.sample.medicine+'-0');
  if(f.reportCollected)insert(acquisition({id:'vitra_report'}),'cabinet-locked');
  if(f.reportFiled)insert({id:'filed-vitra',kind:'action',speaker:'player',text:'归档了 Vitra 的纸质病历。'},'old-guide-discovery');
  if(f.oldGuideCollected){
   insert({id:'unlock-adaptation',kind:'action',speaker:'player',text:'将「适应」收进了背包中的药方。'});
   insert(acquisition({id:'old_guide'}));
  }
  return rows;
 }
 function restore(save){
  entries=fromSave(save);seen=new Set(entries.map(r=>r.id));serial=0;
  for(const row of entries)if(/^event-\d+$/.test(row.id))serial=Math.max(serial,Number(row.id.slice(6)));
 }
 function reset(){entries=[];seen.clear();serial=0}
 function open(save=null){
  if(inHistoryReplay){JournalReplay.exit();return}
  if(dialog.open)return;
  const rows=save?fromSave(save):entries,name=save?.name||GameState.pharmacistName||'药剂师';
  previousFocus=document.activeElement;
  ownsPause=!GameClock.paused&&!document.body.classList.contains('history-showing');
  if(ownsPause)GameClock.pause();
  list.replaceChildren();
  // Keep original row indices for restoring earlier saves and inferring replay checkpoints.
  const shown=new Set();
  for(const [index,row] of rows.entries()){
   if((row.kind&&row.kind!=='line')||/^(?:ch2-hint-|event-\d+$|obtained-)/.test(row.id)||row.speaker==='诊所提示')continue;
   const key=row.speaker+'|'+row.text.replace(/\s+/g,'');
   if(shown.has(key))continue;
   shown.add(key);
   const li=document.createElement('li'),label=document.createElement('b'),message=document.createElement('span');
   li.dataset.kind=row.kind||'line';
   label.textContent=row.speaker==='Vitra'?'Vitra（美杜莎）':NarrativeDialogue.speakerName(row,name);
   message.textContent=NarrativeDialogue.format(row);
   const jump=document.createElement('button');jump.type='button';jump.className='journal-jump';
   const arrow=document.createElement('small');arrow.textContent='跳转 ▸';arrow.setAttribute('aria-hidden','true');
   const words=document.createElement('span');words.append(label,document.createTextNode('：'),message);
   jump.append(words,arrow);jump.title='从这条记录对应的情节开始试玩';
   jump.onclick=()=>JournalReplay.open(rows,index,name,save);
   li.append(jump);list.append(li);
  }
  if(!shown.size){const li=document.createElement('li');li.textContent='还没有剧情记录。';list.append(li)}
  dialog.showModal();dialog.querySelector('button').focus({preventScroll:true});
  scroll.scrollTop=scroll.scrollHeight;
 }
 function close(){
  if(!dialog.open)return;
  dialog.close();
  if(ownsPause){ownsPause=false;GameClock.resume()}
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
 dialog.querySelector('button').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
 window.addEventListener('keydown',event=>{
  if(dialog.open&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();if(JournalReplay.active)JournalReplay.close();else close()}
 },true);
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 window.addEventListener('narrative:line',({detail})=>record({id:detail.id,speaker:detail.role,text:detail.text}));
 window.addEventListener('inventory:added',({detail})=>record(acquisition(detail)));
 window.addEventListener('story:prompt',({detail})=>notice(detail.text));
 window.addEventListener('cabinet:codechange',({detail})=>action('把密码锁拨至 '+detail.digits.join('')+'。'));
 return {record,action,notice,has:id=>seen.has(id),restore,reset,open,get active(){return dialog.open},get entries(){return entries.slice()}};
})();
;
/* chapter2.js */
window.Chapter2=(()=>{
 const preview=new URLSearchParams(location.search).get('chapter')==='2';
 const key=preview?'crock.chapter2.preview.v1':'crock.chapter2.story.v1';
 const nox='assets/chapter2/nox.png',litRoom='chapter2-art/lab-clutter-v6.png',darkRoom='chapter2-art/lab-dark-smallbulb.png';
 const overhead='chapter2-art/desk-two-sheets-matte.png',sideDoor='chapter2-art/side-door-clinic.png';
 const galleryRoom='chapter2-art/storeroom.png',passage='chapter2-art/passage.png';
 const art=['assets/chapter2-refined/painting-1.png','assets/chapter2-refined/painting-2.png','assets/chapter2-refined/painting-3.png','assets/chapter2-refined/painting-4.png'];
 const paintingNames=['两界','烽火','盟约','开业'];
 const fullGoal='研究目标变更为消除怪物能力';
 const symptoms='非自主穿墙；外部机械振动引起身体不稳。';
 const root=document.createElement('section');root.id='chapter-two';root.hidden=true;
 document.querySelector('#scene').append(root);
 root.addEventListener('click',e=>{if(GameClock.paused||NarrativeDialogue.active){e.preventDefault();e.stopImmediatePropagation()}},true);
 const sequences={
  arrival:[['Nox','不好意思……我想我可能需要一点帮助。','door'],['Nox','我其实不害怕机器运作的声音，我只是总会莫名其妙穿到隔壁的办公室或者穿过桌子。','sit'],['player','平时想穿墙时，也控制不了吗？'],['Nox','对呀！我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。']],
  diagnosis:[['player','机器在运转时身体就会不稳定，可 Nox 并不害怕。这和 Vitra 的情况不太一样。']],
  missing:[['player','……Nox 去哪里了？','vanish']],
  crossing:[['Nox','抱歉，我又没控制好自己，我又不小心穿墙了……','return'],['Nox','题外话，你们里边那个房间多久没打扫了？全是灰，还有台特别旧的机器。'],['player','啊？我昨天才打扫了啊！'],['Nox','那里特别窄，而且好黑呀！'],['player','现在不是白天吗？怎么会黑，先去隔壁看看吧。']],
  galleryArrival:[['player','这不是很亮吗？'],['player','难不成是传说中的密室。'],['player','奇怪……这几幅画好像在哪里见过。']],
  labArrival:[['player','这里落了好多灰……桌上放着文件，旁边那台旧机器，好像是药剂分析仪。'],['player','那里有个台灯，说不定还能用。']],
  paperDiscovery:[['player','这两张纸上好像写着些什么东西。']],
  secret:[['player','原来这里真的还有一个房间。']],
  ink:[['player','奇怪……为什么这些字只写了一半？'],['player','刚才纸上是不是有什么东西亮了一下？','flicker']],
  discovery:[['player','这些字迹……好像刚好对应之前缺失的部分。']],
  solved:[['player','消除怪物能力？可是旧版指南里明明说，诊所的目的是帮助怪物控制自己的能力……这里到底发生过什么？']],
  learned:[['player','现在了解更多药的用法了，以后就能处理更复杂的病情了。']]
 };
 const after={arrival:'medical',diagnosis:'brew',treated:'missing',missing:'crossing',crossing:'nextRoom',galleryArrival:'frames',secret:'entrance',labArrival:'lamp',paperDiscovery:'papers',darkness:'lamp',ink:'record',discovery:'record',solved:'research',learned:'appointment'};
 let suppressCue=false;
 let state=null,active=false,booting=false,selected=null,hintTimer=null,dragFrom=null,suppressClick=false;
 const initial=()=>({version:1,step:'title',line:0,dose:null,recorded:false,order:[2,0,3,1],lit:false,seenLit:false,seenDark:false,recordDone:false,recipes:false,draftAnswers:['',''],journal:[]});
 function saved(){try{const data=JSON.parse(StoryStorage.getItem(key));return data?.version===1&&Array.isArray(data.order)&&typeof data.step==='string'?data:null}catch{return null}}
 function sealDose(dose){
  const formula=Object.freeze(dose.formula.map(t=>Object.freeze({...t})));
  return Object.freeze({...dose,formula});
 }
 function save(){
  if(!active||booting||GameState.restoring)return;
  try{StoryStorage.setItem(key,JSON.stringify({...state,name:GameState.pharmacistName,journal:DialogueJournal.entries,
   brew:['brew','dose'].includes(state.step)?Dispensary.checkpoint():null}))}
  catch{ItemNotice.show('第二章暂时只保存在本页。')}
 }
 function action(text,id){DialogueJournal.action(text,id)}
 async function roomTravel(step){if(root.dataset.travelling)return;root.dataset.travelling='true';await SceneCurtain.cover(()=>{state.step=step;state.line=0;state.pageId=null;save();render(null,{deferDialogue:true})});delete root.dataset.travelling;if(active&&state.step===step)playLines(step,sequences[step]);}
 function transition(step){state.step=step;state.line=0;state.pageId=null;save();render()}
 const btn=(text,cls,click)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;if(['放回桌上','再看字迹','回到诊疗室','返回主菜单'].includes(text)){b.dataset.sceneBack='';b.dataset.sceneBackLabel=text}b.onclick=click;return b};
 function tool(text,click){return btn(text,'ch2-button',click)}
 function item(id,name,inspect){GameState.addItem({id,name,icon:'assets/report-icon.svg',inspect})}
 function readCompleteRecord(){InventoryUI.read('完整实验记录',recordPaper('full'),{type:'lab-archive'})}
 function recordItem(){item('zero_record','完整实验记录',readCompleteRecord)}
 function recipeItem(){Chapter1.collectManual()}
 function point(name,x,y,w,h,click,glow=true,outline=null){
  const b=btn('','ch2-point'+(glow?' marked':''),()=>{if(!GameClock.paused)click()});
  if(glow)b.aura=markTarget(name,x,y,w,h,outline);
  else if(name==='查看电脑病历'||name==='检测治疗留样'){
   const aura=markTarget(name,x,y,w,h,outline);aura.setAttribute('visibility','hidden');
   const show=()=>aura.setAttribute('visibility','visible'),hide=()=>aura.setAttribute('visibility','hidden');
   b.onpointerenter=b.onfocus=show;b.onpointerleave=b.onblur=hide;
  }
  b.setAttribute('aria-label',name);Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});root.append(b);return b;
 }
 function markTarget(name,x,y,w,h,outline){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');svg.classList.add('ch2-aura');
  svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  const id={'打开电脑':'computer','查看电脑病历':'computer','检测治疗留样':'medicine_analyzer','打开配药柜':'dispensary'}[name];
  const original=id&&document.querySelector('[data-aura-for="'+id+'"]');
  const g=original?original.cloneNode(true):document.createElementNS(ns,'g');
  g.removeAttribute('data-aura-for');g.setAttribute('class','object-aura next-object');
  if(!original){
   const shape=document.createElementNS(ns,outline?.paths?'path':'polygon');
   if(outline?.paths)shape.setAttribute('d',outline.paths);
   else {
    const corners=outline||[[5,5],[95,5],[95,95],[5,95]];
    shape.setAttribute('points',corners.map(([u,v])=>[(x+w*u/100)*16.72,(y+h*v/100)*9.41].join(',')).join(' '));
   }
   shape.setAttribute('fill','white');shape.setAttribute('filter','url(#pixel-aura)');g.append(shape);
  }
  svg.append(g);root.append(svg);return svg;
 }
 function cue(text){
  if(suppressCue||Dispensary.active||StoryPrompt.active)return;
  const step=state.step;
  queueMicrotask(()=>{
   if(step!==state.step||StoryPrompt.active||InventoryUI.readerActive||Dispensary.active)return;
   SceneTask.show(text);
  });
 }
 function backdrop(image){
  root.style.backgroundImage='none';
  let scenery=root.querySelector('.ch2-scenery');
  if(!image){scenery?.remove();return}
  if(!scenery){scenery=document.createElement('div');scenery.className='ch2-scenery';scenery.setAttribute('aria-hidden','true');root.prepend(scenery)}
  scenery.style.setProperty('--scene-art','url("'+image+'")');scenery.classList.toggle('clutter-dark-room',image===darkRoom&&!state.lit);
 }
 function ghost(pose='seated'){
  let img=root.querySelector('.ch2-ghost');
  if(!img){img=new Image();img.src=nox;img.alt='Nox，戴着星纹兜帽的幽灵';root.append(img)}
  img.style.removeProperty('opacity');img.className='ch2-ghost '+pose;return img;
 }
 async function drift(frames,duration){
  const img=root.querySelector('.ch2-ghost');if(!img)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){img.style.opacity=frames.at(-1).opacity;return}
  const flight=GameClock.animate(img,frames,{duration,easing:'ease-in-out',fill:'forwards'});
  await flight.finished;img.style.opacity=frames.at(-1).opacity;flight.cancel();
 }
 // Keep the whole sprite above the dialogue even on short landscape screens.
 function fitGhost(){
  const img=root.querySelector('.ch2-ghost'),dialogue=document.querySelector('#dialogue');
  if(!img||dialogue.hidden)return;
  const bounds=root.getBoundingClientRect(),top=dialogue.getBoundingClientRect().top;
  const reserve=Math.max(0,bounds.bottom-top+8);
  img.style.setProperty('--dialogue-clearance',reserve+'px');
 }
 const ghostLayout=new ResizeObserver(fitGhost);
 ghostLayout.observe(root);ghostLayout.observe(document.querySelector('#dialogue'));
 window.addEventListener('narrative:line',fitGhost);
 function pictureWall(){
  backdrop(galleryRoom);const rail=document.createElement('div');rail.className='painting-rail';
  state.order.forEach((picture,i)=>{
   const b=btn('','gallery-frame',()=>{if(suppressClick||state.step!=='frames')return;examine(i)});
   b.draggable=state.step==='frames';b.setAttribute('aria-label','查看画框「'+paintingNames[picture]+'」');b.dataset.slot=i;
   const img=new Image();img.src=art[picture];img.alt=paintingNames[picture];img.draggable=false;b.append(img);
   b.ondragstart=e=>{dragFrom=i;e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';b.classList.add('moving')};
   b.ondragover=e=>{if(dragFrom!==null)e.preventDefault()};
   b.ondrop=e=>{e.preventDefault();const from=dragFrom;dragFrom=null;if(from!==null)swap(from,i)};
   b.ondragend=()=>{dragFrom=null;b.classList.remove('moving')};
   // Touchscreens can select a frame from its close-up, then choose a destination.
   if(selected!==null){b.classList.toggle('picked',selected===i);b.onclick=()=>swap(selected,i)}
   rail.append(b);
  });root.append(rail);
  if(['secret','entrance'].includes(state.step)){
   const recess=document.createElement('div');recess.className='secret-recess';
   const frames=[...rail.children];
   for(const column of [0,1]){
    const panel=document.createElement('div');
    panel.className='secret-panel '+(column===0?'hinge-left':'hinge-right');
    for(const index of [column*2,column*2+1]){
     const spacer=document.createElement('i');spacer.className='frame-spacer';
     frames[index].replaceWith(spacer);panel.append(frames[index]);frames[index].disabled=true;
    }
    recess.append(panel);
   }
   rail.before(recess);if(state.step==='entrance')recess.classList.add('opened');
  }
 }
 function swap(from,to){
  if(state.step!=='frames'||GameClock.paused||NarrativeDialogue.active)return;selected=null;if(from===to){render();return}
  [state.order[from],state.order[to]]=[state.order[to],state.order[from]];
  suppressClick=true;setTimeout(()=>suppressClick=false,300);
  action('交换了第 '+(from+1)+' 幅与第 '+(to+1)+' 幅画。');save();
  if(state.order.every((v,i)=>v===i))openPassage();
  else render('没有反应。')
 }
 function openPassage(){selected=dragFrom=null;ClinicAudio.unlock();transition('secret')}
 function skipPuzzle(){
  if(GameClock.paused||StoryPrompt.active||NarrativeDialogue.active)return;
  if(state.step==='frames'){
   action('跳过了画框排序小游戏。');state.order=[0,1,2,3];openPassage();
  }else if(['lamp','papers','record','answers'].includes(state.step)&&!state.recordDone){
   action('跳过了实验记录辨读小游戏。');
   state.seenIntro=state.seenLit=state.seenDark=true;state.lit=false;finishRecord();
  }
 }
 function finishRecord(){
  state.recordDone=true;state.draftAnswers=['Project Zero',fullGoal];
  ClinicAudio.unlock();action('还原了实验记录。','ch2-zero');recordItem();transition('solved');
 }
 function examine(slot){
  const id=state.order[slot],page=document.createElement('article');page.className='painting-detail';const img=new Image();img.src=art[id];img.alt=paintingNames[id];page.append(img);
  page.append(tool('移动这幅画',()=>{InventoryUI.closeReader();selected=slot;render()}));
  InventoryUI.read('画框 · '+paintingNames[id],page);
 }
 // Count quiet time in the scene itself. Reading a document or opening the
 // journal suspends hints, and a new interaction starts the idle interval over.
 let activity=0,renderVersion=0;
 const touched=()=>activity++;
 document.addEventListener('pointerdown',touched,true);
 document.addEventListener('keydown',touched,true);
 document.addEventListener('visibilitychange',touched);
 window.addEventListener('game:pause',touched);
 function available(){
  return !document.hidden&&!GameClock.paused&&!InventoryUI.active&&!InventoryUI.readerActive&&!DialogueJournal.active&&!StoryPrompt.active&&!NarrativeDialogue.active&&!Dispensary.active&&!ComputerScene.active;
 }
 function idle(ms,callback,resetOnActivity=true){
  const version=renderVersion;let quiet=0,lastActivity=activity;
  const check=()=>{
   if(version!==renderVersion)return;
   if(resetOnActivity&&lastActivity!==activity){lastActivity=activity;quiet=0}
   if(available())quiet+=250;
   if(quiet>=ms){callback();return}
   hintTimer=GameClock.setTimeout(check,250);
  };
  hintTimer=GameClock.setTimeout(check,250);
 }
 async function thought(id,text){
  await NarrativeDialogue.say({id:'ch2-hint-'+id,speaker:'player',text});
  await NarrativeDialogue.hide();
 }
 function startHints(entries){
  const version=renderVersion;
  function arm(i){
   const [time,text,mental]=entries[i],previous=i?entries[i-1][0]:0;
   idle((time-previous)*1000,async()=>{
    if(mental)await thought(state.step+'-'+time,text);else cue(text);
    if(version===renderVersion&&i+1<entries.length)arm(i+1);
   });
  }
  arm(0);
 }
 function darkReminder(){idle(5000,()=>cue('请尝试打开台灯。'))}
 async function flickerInk(){
  const ink=root.querySelector('.ink-glyphs');if(!ink)return;
  ClinicFoley.play('ink-static',.4);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const desk=root.querySelector('.ch2-scenery');
   if(desk){
    const base=getComputedStyle(desk).filter;
    const dim=(base==='none'?'':base+' ')+'brightness(.46)';
    GameClock.animate(desk,[{filter:base},{filter:dim,offset:.25},{filter:base,offset:.45},{filter:dim,offset:.65},{filter:base}],{duration:440});
   }
  }
  await GameClock.animate(ink,[{textShadow:'none'},{textShadow:'0 0 .08em #d4d693',color:'#9b9359',offset:.25},{textShadow:'none',offset:.45},{textShadow:'0 0 .06em #c9c289',offset:.65},{textShadow:'none'}],{duration:440}).finished;
 }
 function repeatInk(){
  const version=renderVersion;if(state.seenDark||!state.lit)return;
  idle(10000,async()=>{if(version!==renderVersion)return;await flickerInk();await thought('ink-repeat','刚才纸上是不是有什么东西亮了一下？');if(version===renderVersion)repeatInk()},false);
 }
 function recordPaper(mode){
  const paper=document.createElement('article');paper.className='lab-paper ink-'+mode;
  paper.innerHTML='<header><h1>能力调试记录</h1></header><section><h2>研究项目</h2><p class="project-id"><span>Project</span> <span>Zero</span></p></section><section><h2>研究目标变更记录</h2><p class="ink-glyphs"></p></section><div class="lab-notes"><div class="former-goal"><h2>原研究目标</h2><p>能力控制</p></div><div><h2>变更说明</h2><p>经医疗管理部门批准，本项目将调整原有研究方向。后续实验不再以帮助患者控制特殊能力为主要目标。</p></div><div><h2>检测要求</h2><p>抑制作用可能掩盖患者的真实身体反应。除特殊能力外，分析仪还应检测患者的身体机能，并记录相关变化。</p></div></div><footer><b>研究室留存</b></footer>';
  const strips=['left','upper','upper','left','upper','left','upper','left','narrow','narrow','left','wide','upper'];
  Array.from(fullGoal).forEach((ch,i)=>{const g=document.createElement('span');g.textContent=ch;g.className='glyph '+strips[i];paper.querySelector('.ink-glyphs').append(g)});
  const project=paper.querySelector('.project-id');project.textContent='';for(const ch of 'Project Zero'){const g=document.createElement('span');g.className='project-fragment';g.textContent=ch===' '?'\u00a0':ch;project.append(g)}
  return paper;
 }
 function formulary(){
  const paper=document.createElement('article');paper.className='lab-paper formula-sheet';
  paper.innerHTML='<header><h1>辅助原料配方</h1></header><dl><div><dt><img src="assets/cabinet-bottles/vitality.png" alt="活力药瓶"><span>活力<small>原料 05</small></span></dt><dd>3 mL</dd></div><div><dt><img src="assets/cabinet-bottles/senses.png" alt="感官增强药瓶"><span>感官增强<small>原料 04</small></span></dt><dd>1 mL</dd></div></dl><footer>★ 配制方法　 加热 → 装瓶 → 封装</footer>';return paper;
 }
 function overlay(paper){
  const wrap=document.createElement('div');wrap.className='lab-inspector';const controls=document.createElement('nav');controls.className='lab-actions';wrap.append(paper,controls);root.append(wrap);return controls;
 }
 function light(){
  state.lit=!state.lit;ClinicFoley.play('switch',.75);
  action(state.lit?'打开了研究室的台灯。':'关闭了研究室的台灯。');save();
 }
 function observeInk(){
  if(state.lit)state.seenLit=true;else state.seenDark=true;save();
 }
 function lampInPaper(){
  light();const firstDark=!state.lit&&!state.seenDark;observeInk();
  transition(firstDark?'discovery':'record');
 }
 function inspectOldAnalyzer(){
  if(NarrativeDialogue.active)return;
  thought('old-analyzer','这台旧药剂分析仪积了好多灰……现在还不知道该怎么用。');
 }
 function addDust(){
  const dust=document.createElement('div');dust.className='research-dust';dust.setAttribute('aria-hidden','true');
  for(let i=0;i<24;i++){const mote=document.createElement('i');mote.style.cssText='left:'+((i*37+13)%100)+'%;top:'+((i*23+7)%100)+'%;animation-delay:-'+(i*.77)+'s;';dust.append(mote)}root.append(dust);
 }
 function deskView(){
  root.classList.add('research-desk');
  const formula=['formula','learned'].includes(state.step);
  const paper=recordPaper(state.recordDone?'full':state.lit?'lit':'dark');
  paper.classList.add('desk-document');root.append(paper);
  const recipe=formulary();recipe.classList.add('desk-document');recipe.classList.toggle('unread-formula',!formula);root.append(recipe);
  const interactive=['papers','record','research','formula'].includes(state.step);
  if(!interactive)return;
  if(!state.recordDone)observeInk();
  const lamp=point(state.lit?'关闭台灯':'打开台灯',4,2,22,38,()=>{
   if(state.recordDone){light();render();return}
   lampInPaper();
  },false);lamp.classList.add('desk-lamp');lamp.title=state.lit?'关闭台灯':'打开台灯';
  point('旧药剂分析仪',73,1,25,37,inspectOldAnalyzer,false);
  const nav=document.createElement('nav');nav.className='desk-actions';root.append(nav);
  if(!state.recordDone&&state.seenLit&&state.seenDark)nav.append(tool('整理记录',()=>{action('开始整理实验记录。');transition('answers')}));
  if(state.recordDone&&!formula)nav.append(tool('查看辅助原料配方',()=>{if(!state.lit)light();action('翻看了桌上的辅助原料药方。');transition('formula')}));
  if(formula)nav.append(tool('收录药方',()=>{
   if(!state.recordDone||!state.lit)return;
   GameState.flags.labRecipes=state.recipes=true;recipeItem();action('获得了「活力」和「感官增强」药方。','ch2-formula');
   ItemNotice.show('活力与感官增强已收录至药方');ClinicAudio.unlock();transition('learned');
  }));
 }
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'').replace(/[標變為]/gu,c=>({標:'标',變:'变',為:'为'})[c]);
 function answers(){
  const form=document.createElement('form');form.className='lab-paper answer-sheet';
  form.innerHTML='<header><span>旧研究室　／　抄录</span><h1>整理实验记录</h1></header><label>研究项目名称<input name="project" autocomplete="off" required maxlength="80"></label><label>研究目标变更记录<input name="goal" autocomplete="off" required maxlength="100"></label><p class="answer-feedback" role="status"></p>';
  const fields=[...form.querySelectorAll('input')];fields.forEach((f,i)=>{f.value=state.draftAnswers[i];f.oninput=()=>{state.draftAnswers[i]=f.value;save()}});
  const nav=overlay(form);const submit=tool('整理记录',()=>form.requestSubmit());nav.append(tool('再看字迹',()=>transition('record')),submit);
  form.onsubmit=e=>{e.preventDefault();if(normalize(fields[0].value)!=='projectzero'||normalize(fields[1].value)!==fullGoal){
   form.querySelector('.answer-feedback').textContent='记录内容有误，请重新核对实验记录。';action('核对了实验记录，字迹尚未还原。');return}
   finishRecord();
  };fields[0].focus({preventScroll:true});
 }
 function clinicNode(stage){
  if(stage==='nextRoom'){backdrop(sideDoor);return}
  if(stage==='arrival'&&!state.line){backdrop('assets/scene345/door-closed.png');ghost('at-door')}
  else if(stage==='crossing'){const n=ghost('through-wall');if(!state.line)n.style.opacity='0'}
  else if(!['title','nextRoom','done'].includes(stage))ghost();
  if(['observe','medical','brew','dose','treated','crossing','nextRoom'].includes(stage)&&state.recorded&&stage!=='medical'&&stage!=='crossing'&&stage!=='treated')
   point('查看电脑病历',13,55,23,29,()=>ComputerScene.open(),false);
 }
 function treatmentLines(){
  return state.dose.medicine==='stabilizer'?[['player','我会帮助你学会控制穿墙，减少环境对你的影响。'],['Nox','好像感觉又拥有对我身体的控制能力了……'],['Nox','太好了，这样我就能慢慢学会控制它了。']]:
   [['player','这瓶药会降低你穿墙的能力，减少意外。'],['Nox','身体没有刚才那么飘了，不过想穿过去的感觉也变弱了。'],['Nox','希望至少能让我安心工作吧。']];
 }
 async function machineReaction(){
  const img=root.querySelector('.ch2-ghost');if(!img)return;
  img.classList.add('reacting');ClinicAudio.printer();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frames=reduced?[{opacity:1},{opacity:.55},{opacity:1}]:Array.from({length:9},(_,i)=>({opacity:i%2?.12:1,transform:i%2?'translateY(-6px)':'translateY(0)',offset:i/8}));
  await GameClock.animate(img,frames,{duration:reduced?500:1600,easing:'linear'}).finished;
  img.classList.remove('reacting');img.style.opacity='1';
 }
 async function playLines(stage,lines){
  if(stage==='secret'){
   const door=root.querySelector('.secret-recess');
   const duration=2750;
   ClinicFoley.play('wood-door',.82);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const panels=[...door.children];
    await Promise.all(panels.map((panel,i)=>GameClock.animate(panel,[
     {transform:'rotateY(0deg)'},{transform:'rotateY('+(i?-3:3)+'deg)',offset:.13},
     {transform:'rotateY('+(i?-78:78)+'deg)'}
    ],{duration,easing:'cubic-bezier(.32,.05,.26,1)',fill:'forwards'}).finished));
   }else await GameClock.wait(duration);
   door.classList.add('opened');
   await GameClock.wait(850);
  }
  if(['ink','discovery','solved','galleryArrival','learned'].includes(stage))await GameClock.wait(1850);
  for(;state.line<lines.length;state.line++){
   const [speaker,text,effect]=lines[state.line];save();if(stage==='galleryArrival'&&state.line===1){await NarrativeDialogue.hide();await GameClock.wait(3000)}if(speaker==='Nox')window.PatientEmotion?.nox(root.querySelector('.ch2-ghost'),text);
   if(effect==='sit'){
    if(root.querySelector('.ch2-ghost.at-door'))await drift([{opacity:1},{opacity:0,transform:'translate(-8%,2%)'}],360);
    backdrop(null);ghost();await drift([{opacity:0,transform:'translate(5%,1%)'},{opacity:1,transform:'none'}],480);
   }
   if(effect==='vanish'){
    await NarrativeDialogue.hide();ghost();await machineReaction();
    const distance=root.clientWidth*.25;
    await drift([{opacity:1},{opacity:.7,transform:'translate('+distance*.65+'px,-4%)',offset:.7},{opacity:0,transform:'translate('+distance+'px,-4%)'}],1100);
    await GameClock.wait(1000);
   }
   if(effect==='return'){
    await NarrativeDialogue.hide();await GameClock.wait(650);
    ghost('through-wall');
    await drift([{opacity:0,transform:'translate(8%,-2%)'},{opacity:1,transform:'none'}],700);
    ClinicFoley.play('sneeze');
   }

   if(effect==='flicker'){await NarrativeDialogue.hide();await GameClock.wait(1200);await flickerInk();await GameClock.wait(650)}
   await NarrativeDialogue.say({id:'ch2-'+stage+'-'+state.line,speaker,text});
  }
  if(stage==='crossing')await drift([{opacity:1},{opacity:0,transform:'translate(14%,-5%)'}],650);
  await NarrativeDialogue.hide();if(stage==='arrival')await machineReaction();
  if(stage==='treated')action('已保存 Nox 的病历和官方和谐指数。','ch2-nox-filed');
  if(stage==='treated')await GameClock.wait(700);
  if(stage==='solved'&&!state.lit)light();
  transition(after[stage]);
 }
 function report(){
  const sections=[{title:'患者自述',text:'我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。',quote:true}];
  if(state.dose)sections.push({title:'给药记录 · 和谐指数 '+state.dose.harmony,text:state.dose.medicine==='stabilizer'?'稳定 3 mL ＋ 适应 2 mL。能力波动预计减少，能力强度保留。':'抑制 3 mL ＋ 适应 2 mL。穿墙能力强度预计降低。'});
  const page=PatientReport.visit({name:'Nox',species:'幽灵',portrait:nox,time:VisitRecords.dates[2],symptoms,sections});
  if(!state.recorded){state.recorded=true;save();PatientReport.typeSymptoms(page.querySelector('.symptoms-line'))}
  return page;
 }
 function warmNext(step){
  switch(step){
   case 'title':PixelArt.warm('assets/scene345/door-closed.png',nox);break;
   // The paintings total about 15 MB. Start during Nox's dialogue, door first.
   case 'treated':case 'missing':case 'crossing':PixelArt.warm(sideDoor,galleryRoom,...art);break;
   case 'nextRoom':PixelArt.warm(galleryRoom,...art);break;
   case 'galleryArrival':case 'frames':PixelArt.warm(passage,darkRoom);break;
   case 'secret':case 'entrance':PixelArt.warm(darkRoom);break;
   case 'labArrival':case 'lamp':PixelArt.warm(litRoom);break;
   case 'paperDiscovery':case 'papers':PixelArt.warm(overhead,'assets/polish16/aged-paper.png');break;
   case 'learned':case 'appointment':case 'notice':Chapter3.warmVisit(3);break;
   default:Clinic.warmFor(step);
  }
 }
 function render(message,{deferDialogue=false}={}){
  VisitAppointment.clear();renderVersion++;GameClock.clearTimeout(hintTimer);SceneTask.hide();root.replaceChildren();root.className='';root.hidden=false;
  if(state.step==='darkness')state.step='lamp';
  const documentView=false;
  const host=documentView?document.body:document.querySelector('#scene');
  if(root.parentNode!==host)host.append(root);
  root.classList.toggle('document-view',documentView);
  const s=state.step;root.dataset.step=s;backdrop(null);
  warmNext(s);
  const gallery=['galleryArrival','frames','secret','entrance'].includes(s);
  const lab=['labArrival','darkness','lamp','paperDiscovery','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice'].includes(s);
  state.mapSeen={clinic:true,...state.mapSeen};
  if(gallery||lab||s==='done')state.mapSeen.gallery=true;
  if(lab||s==='done')state.mapSeen.lab=true;
  if(!['observe','medical','brew','nextRoom','entrance','lamp','papers','appointment'].includes(s))window.ClinicMap?.hide();
  else window.ClinicMap?.show({current:gallery?'gallery':lab?'lab':'clinic',discovered:state.mapSeen});
  if(gallery)pictureWall();
  else if(['research','ink','discovery','record','answers','solved','formula','learned'].includes(s)){
   backdrop(overhead);root.classList.toggle('unlit-desk',!state.lit);
  }else if(lab)backdrop(state.lit?litRoom:darkRoom);else clinicNode(s);
  if(['ink','record','discovery','solved','research','formula','learned'].includes(s))deskView();
  if(lab)addDust();
  if(s==='frames'||(!state.recordDone&&['lamp','papers','record','answers'].includes(s))){
   const skip=tool('跳过小游戏',skipPuzzle);skip.classList.add('game-skip','chapter-puzzle-skip');root.append(skip);
  }
  if(['labArrival','lamp','appointment'].includes(s))point('旧药剂分析仪',54,32,15,23,inspectOldAnalyzer,false);
  if(['observe','medical','brew'].includes(s))point('检测治疗留样',20,32,20,13,()=>AnalyzerScene.open(),false);
  if(sequences[s]||s==='treated'){if(!deferDialogue)playLines(s,sequences[s]||treatmentLines());return}
  switch(s){
   case 'title':SceneCurtain.title('第二章',()=>{},{delayBefore:2400,reveal:'fade'}).then(()=>transition('arrival'));break;
   case 'observe':transition('medical');break;
   case 'medical':
    idle(2000,()=>cue('点击电脑打开病历，记录本次症状。'));point('打开电脑',13,55,23,29,()=>ComputerScene.open());break;
   case 'brew':
    idle(2000,()=>cue('根据本次症状，在配药柜中配制药剂。'));point('打开配药柜',4,11,15,40,()=>Dispensary.open());break;
   case 'dose':break;
   case 'nextRoom':
    point('前往隔壁房间',35,4,30,87,()=>{action('前往隔壁房间。');roomTravel('galleryArrival')},false);
    idle(8000,()=>cue('前往隔壁房间。'));break;
   case 'frames':
    if(message)ItemNotice.show(message);
    if(selected!==null)idle(6000,()=>cue('选择想与它交换位置的画作。'));
    else startHints([[8,'这些画的顺序……好像和诊所历史记录里不太一样。',true],[19,'拖动两幅画可以交换位置。']]);break;
   case 'entrance':
    point('进入隐藏研究室',31,18,38,70,()=>{action('穿过画后的暗道，走进了隐藏研究室。');roomTravel('labArrival')},false);
    idle(9000,()=>cue('画后露出了一条通道。'));break;
   case 'lamp':
    point('台灯',31,32,11,22,()=>{if(!state.lit)light();transition('paperDiscovery')},false);
    darkReminder();break;
   case 'papers':
    point('查看桌上的两张纸',36,50,17,7,()=>{state.seenIntro=true;observeInk();action('查看了桌上的实验记录。');transition('ink')},true,{paths:'M 633 506 L 672 479 L 762 483 L 725 512 Z M 759 507 L 793 481 L 881 484 L 853 515 Z'});idle(5000,()=>cue('点击桌上的纸张，看看上面写了什么。'));break;
   case 'research':
    idle(2000,()=>thought('research-2','记录旁边还压着一份辅助原料配方。'));
    break;
   case 'record':
    if(state.lit&&!state.seenDark)repeatInk();
    if(state.seenDark&&state.seenLit)startHints([[10,'把明暗两种光线下看到的字迹拼起来，或许就能读懂了。',true]]);
    break;
   case 'answers':answers();break;
   case 'formula':break;
   case 'appointment':case 'notice':
    VisitAppointment.deliver(3,()=>transition('done'));
    if(s==='notice'){state.step='appointment';root.dataset.step=state.step;VisitAppointment.open()} // Older saves had already opened the appointment.
    break;
   case 'done':{if(window.Chapter3){active=false;root.hidden=true;document.body.classList.remove('in-chapter-two');Chapter3.start({origin:bookmark()})}break}
  }
 }
 async function start({resume=false,origin=null,checkpoint=null,quietEntry=false,entryTitleShown=false}={}){
  if(active)return;
  active=true;booting=true;
  Clinic.prepare();
  state=checkpoint?{...initial(),...checkpoint}:(resume&&saved())||initial();if(entryTitleShown&&state.step==='title')state.step='arrival';document.body.classList.add('in-chapter-two');
  document.querySelector('#title-screen').hidden=true;document.querySelector('#scene-curtain').hidden=true;
  InventoryUI.fade(1,0);
  if(origin)await Chapter1.restore(origin,{handoff:true});
  else if(preview){
   const flags={introComplete:true,guideCollected:true,registerCollected:true,basicRead:true,oldGuideCollected:true};
   await Chapter1.restore({name:state.name||'药剂师',flags,historyVersion:2,journal:[],stage:'scene8_complete'},{handoff:true});
   if(!state.name)await NameEntry.open();
  }
  if(resume&&state.pageId)NarrativeDialogue.resumeAt(state.pageId);
  if(resume)DialogueJournal.restore({...state,flags:GameState.flags,historyVersion:2});
  GameState.setStage('chapter2');GameState.flags.labRecipes=state.recipes;
  if(state.dose){state.dose=sealDose(state.dose);GameState.treatmentRecords.Nox=[state.dose]}
  GameState.restoring=true;
  try{if(state.recordDone)recordItem();if(state.recipes)recipeItem()}finally{GameState.restoring=false}
  document.querySelector('main').inert=false;booting=false;
  Dispensary.secondRound(state.brew);save();
  if(!resume&&!checkpoint)window.GameSaves?.chapterEntry(2);
  suppressCue=quietEntry;render();suppressCue=false;
 }
 function give(dose){
  const base=dose.medicine==='stabilizer'?1:dose.medicine==='suppressant'?2:0;
  if(state.dose||state.step!=='dose'||dose.round!==2||dose.patient!=='Nox'||!base||dose.harmony!==(base===1?64:94)||!(dose.sealed??dose.cooled)||
     !['完成','跳'].includes(dose.heat)||dose.formula.length!==2||!dose.formula.some(t=>t.id===base&&t.ml===3)||!dose.formula.some(t=>t.id===8&&t.ml===2))return;
  state.dose=sealDose(dose);GameState.treatmentRecords.Nox=[state.dose];
  action('将调配好的药剂交给了 Nox。','dose-second');transition('treated');
 }
 window.addEventListener('narrative:line',({detail})=>{
  if(active&&detail.id?.startsWith('ch2-')){state.pageId=detail.id;save()}
 });
 window.addEventListener('journal:record',save);window.addEventListener('pagehide',save);
 window.addEventListener('computer-closed',()=>{if(active&&state.step==='medical'&&state.recorded)transition('diagnosis')});
 function bookmark(){
  const {step,line,order,lit,seenIntro,seenLit,seenDark,recorded,recordDone,recipes,draftAnswers,dose}=state;
  return {step,line,order:[...order],lit,seenIntro,seenLit,seenDark,recorded,recordDone,recipes,draftAnswers:[...draftAnswers],dose,mapSeen:{...state.mapSeen}};
 }
 async function revisitThought(row){
  if(NarrativeDialogue.active)return;
  renderVersion++;GameClock.clearTimeout(hintTimer);
  await NarrativeDialogue.say({id:row.id,speaker:'player',text:row.text});
  await NarrativeDialogue.hide();
  if(state.step==='research'){
   root.querySelector('.ch2-aura')?.setAttribute('visibility','visible');
   idle(10000,()=>cue('也许该翻看另一张纸了。'));
  }else if(state.step==='lamp')darkReminder();
  else if(state.step==='record')render();
 }
 function reopenPainting(name){
  const slot=state.order.indexOf(paintingNames.indexOf(name));if(slot>=0)examine(slot);
 }
 return {bookmark,reopenPainting,revisitThought,preview,saved,start,save,report,give,awaitDose:()=>transition('dose'),remix:()=>transition('brew'),
  get galleryArt(){return [galleryRoom,...art]},
  clear:()=>{try{StoryStorage.removeItem(key)}catch{}},stop:()=>{active=false;renderVersion++;GameClock.clearTimeout(hintTimer);root.hidden=true;document.body.classList.remove('in-chapter-two')},get active(){return active},get dose(){return state?.dose},get step(){return state?.step}};
})();
;
/* chapter3-data.js */
// Dialogue follows 完整脚本.docx, Chapter 3. Names use the established Latin spelling.
window.ThirdChapterVisits={
3:{name:'Vitra',portrait:'assets/pixel-unified-v1/vitra-neutral.png',kind:'美杜莎 · 第一次复诊',previous:1,symptoms:['非自主石化','持续视力衰退','动态目标辨识困难'],intro:[
 ['我可以一定程度上控制自己的能力了，但我还没有通过公司的评估……','我通过评估了，但感觉我的小蛇们最近精神不佳，而且我的眼睛也越来越差……'],
 ['Vitra','现在连电脑上的字都看不清，有时候移动的画面也跟不上。'],['player','休息之后呢？'],['Vitra','还是会模糊。而且有些时候我以为自己已经可以控制我的能力了，我还是会不小心石化别人。'],['player','那我根据你的情况重新配药吧。']],
 stable:[['player','这次会帮助你重新控制石化能力，也会缓解视力和感知的状况。'],['Vitra','只要能正常看清东西，我愿意再试试看。']],
 suppress:[['player','这次会进一步降低石化能力，同时改善你目前的身体不适。'],['Vitra','希望这次之后，我的工作和生活都能恢复正常吧。']]},
4:{name:'Nox',portrait:'assets/chapter2/nox.png',kind:'幽灵 · 第一次复诊',previous:2,symptoms:['能力控制异常','持续疲劳','伤口无法愈合'],intro:[
 ['我感觉比之前好多了，偶尔还可以主动穿墙。不过工作时还是要一直集中精神确保自己不会意外穿墙，特别累……','我已经很少意外穿墙了，但有时候连自己想穿也穿不过去，工作一天下来特别累……'],['Nox','还有，你看这里。我被机器划到后一直没有愈合。']],
 stable:[['player','这个药会继续帮助你控制能力，同时也会减缓疲劳和帮助伤口愈合。'],['Nox','好。等身体舒服一点儿，我再练习怎么控制它。']],
 suppress:[['player','这次会降低穿墙能力，也会处理你的疲劳和伤口。'],['Nox','希望我以后不会在睡觉的时候掉到地板下面去……虽然我还是很想保留我穿墙的能力。']]},
5:{name:'Vitra',portrait:'assets/pixel-unified-v1/vitra-neutral.png',kind:'美杜莎 · 第二次复诊',previous:3,symptoms:['石化能力控制异常','持续视力问题','强光刺激','紧张情绪'],intro:[
 ['现在石化比以前好控制了，视力也好了一些，但还没有完全恢复。','这次公司给我的评估分数更高了，可我的蛇不怎么动了，眼睛还是经常模糊。'],['Vitra','最近公司让我重新负责展示工作。会议室的投影灯一开，眼睛就很不舒服。我还是会因为担心再次伤到别人而紧张。']],
 stable:[['player','这次会针对你的视力、光线刺激和紧张分别处理，继续让你掌握自己的能力。'],['Vitra','好的，嘶嘶。']],
 suppress:[['player','这次会降低石化强度，同时处理你的其他症状。'],['Vitra','好的，嘶嘶。']]},
6:{name:'Nox',portrait:'assets/chapter2/nox.png',kind:'幽灵 · 第二次复诊',previous:4,symptoms:['穿墙能力控制异常','外部机械振动引起身体不稳','持续性疲劳','身体边界感知迟钝'],intro:[
 ['我的伤口痊愈了！现在比之前更能控制身体了。但是工作环境一复杂，还是会有问题。','我的伤口痊愈了！可是我最近想穿墙的时候总是做不到，经常得像人类一样找门，好不方便吧……'],['Nox','机器运转的时候还是会影响我，工作一会儿就很累。'],['Nox','而且我分不清什么时候可以穿过桌子或者墙，有时候都撞上去了，好痛吧……']],
 stable:[['player','我会继续改善你对身体的控制，同时让你更容易感知周围环境。'],['Nox','太好啦。']],
 suppress:[['player','这个药会进一步降低你的穿墙反应，同时改善疲劳和感知困难。'],['Nox','我明白了……那我到时候是不是没有穿墙能力了……']]}
};
;
/* clinic-map-art.js */
// Hand-drawn SVG furniture keeps the map sharp at every display size.
window.ClinicMapArt=(()=>{
 const use=(id,x,y,s=1)=>`<use href="#cm-${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 const defs=`<defs>
 <pattern id="cm-tiles" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#e9dfcc"/><path d="M36 0H0V36" fill="none" stroke="#d5c8b5" stroke-width=".7"/></pattern>
 <g id="cm-chair" stroke="#71616a" stroke-width="2.4" stroke-linejoin="round"><path d="M10 10V5L15 0H43L48 5V10" fill="#a69987"/><path d="M8 12L13 7H45L50 12V48L45 55H13L8 48Z" fill="#c8bca6"/><path d="M14 17H44V43H14Z" fill="#d5cab5"/><path d="M8 24H2V43H9M50 24H56V43H49M15 55V60H43V55" fill="#ab9c87"/></g>
 <g id="cm-cabinet" stroke="#74646a" stroke-width="2.5"><path d="M0 0H58V108H0Z" fill="#ad9d87"/><path d="M4 6H54V17H4Z" fill="#c5b79d"/><path d="M6 21H52V93H6Z" fill="#776e65"/><path d="M8 54H50M8 83H50" stroke="#c0af8f" stroke-width="5"/><g fill="#d3c6a5"><path d="M14 28H21V34L24 37V49H11V37L14 34Z"/><path d="M34 28H41V34L44 37V49H31V37L34 34Z"/><path d="M16 63H23V69L26 72V79H13V72L16 69Z"/><path d="M35 62H42V67L45 70V79H32V70L35 67Z"/></g><path d="M6 98H52" stroke="#d4c5ab"/></g>
 <g id="cm-drawers" stroke="#78666a" stroke-width="2.4"><rect width="56" height="133" fill="#a79783"/><path d="M4 5H52V38H4ZM4 45H52V79H4ZM4 86H52V125H4Z" fill="#c4b39a"/><path d="M22 17H35V23H22ZM22 58H35V64H22ZM22 100H35V106H22Z" fill="#e5d8bd"/><path d="M7 10H49M7 50H49M7 91H49" stroke="#d7c7ac"/></g>
 <g id="cm-monitor" stroke="#71636a" stroke-width="2.2"><path d="M0 0H56L60 4V37H0Z" fill="#b3a893"/><path d="M6 6H53V28H6Z" fill="#858b8b"/><path d="M9 9H49M8 24H52" stroke="#a7aca4" stroke-width="1.2"/><path d="M23 37V43H40V37M17 44H46V48H17Z" fill="#92877a"/></g>
 <g id="cm-desk" stroke="#76646a" stroke-width="2.6"><path d="M3 18H137V103H3Z" fill="#ac987b"/><path d="M0 4L5 0H135L140 4V85L135 91H5L0 85Z" fill="#c8b69b"/><path d="M6 7H134V80H6Z" fill="#d4c5aa"/><path d="M11 86V99M129 86V99M43 94H99" stroke="#796963"/><path d="M11 75H130M114 13H128" stroke="#b6a285" stroke-width="1.3"/><rect x="10" y="-4" width="33" height="53" fill="#eee7d3"/><path d="M15 6H37M15 13H37M15 20H37M15 27H34M15 34H37" stroke="#b4a58b" stroke-width="1.2"/>${use('monitor',64,19,.85)}</g>
 <g id="cm-book" stroke="#8b796c" stroke-width="1.5"><path d="M0 2Q14-3 28 4Q42-3 56 2V37Q42 32 28 39Q14 32 0 37Z" fill="#f1e7ce"/><path d="M28 5V35"/><path d="M5 8L23 10M5 14L23 16M5 20L23 22M5 26L23 28M33 10L51 8M33 16L51 14M33 22L51 20M33 28L51 26" stroke="#bbac92" stroke-width="1"/></g>
 <g id="cm-reading-table" stroke="#76656a" stroke-width="2.5"><path d="M0 8H141V88H0Z" fill="#a8947d"/><path d="M-6 2L0-4H141L147 2V75L141 81H0L-6 75Z" fill="#c5b397"/><path d="M1 3H140V73H1Z" fill="#d4c4a8"/>${use('book',43,18)}<path d="M6 82V93M135 82V93"/></g>
 <g id="cm-analyzer" stroke="#75676d" stroke-width="2.3"><path d="M0 0H65V85L60 94H5L0 85Z" fill="#b3a68f"/><path d="M6 7H59V55H6Z" fill="#777c78"/><path d="M11 34H19L23 22L28 44L34 29L39 35H53" fill="none" stroke="#c9c7a4" stroke-width="2"/><path d="M8 62H27V78H8Z" fill="#e1d2b2"/><circle cx="42" cy="66" r="4" fill="#a8ad8d"/><circle cx="54" cy="66" r="4" fill="#c9b58e"/><path d="M36 78H59M8 87H56" stroke-width="2"/></g>
 <g id="cm-old-analyzer" stroke="#74666c" stroke-width="2.5"><path d="M0 0H111V70H0Z" fill="#b3a48e"/><path d="M6 7H47V35H6Z" fill="#8b9183"/><path d="M12 25H19L25 16L31 29L39 20" fill="none" stroke="#c7c8aa"/><path d="M57 8H104V35H57Z" fill="#a49483"/><path d="M65 11V30M77 11V30M90 11V30M100 11V30" stroke="#c6b9a1" stroke-width="5"/><path d="M6 42H38V49H6Z" fill="#d1b98f"/><circle cx="16" cy="59" r="5" fill="#ad9285"/><circle cx="35" cy="59" r="5" fill="#a3a48c"/><circle cx="61" cy="53" r="9" fill="#cfbfa4"/><circle cx="92" cy="53" r="9" fill="#cfbfa4"/><path d="M61 46V53M92 46V53"/></g>
 <g id="cm-lamp" stroke="#71636c" stroke-width="2.5" stroke-linejoin="round"><path d="M8 70H52L57 75H3Z" fill="#b8a58c"/><path d="M27 69L17 38L40 11" fill="none" stroke-width="5"/><circle cx="17" cy="38" r="4" fill="#d7c4a2"/><path d="M38 6L48 8L63 27L40 41L31 18Z" fill="#c4b193"/><path d="M43 39L63 29L80 72L45 72Z" fill="#e0c789" opacity=".6" stroke="none"/><path d="M34 16L48 10" stroke="#e1d2b3"/></g>
 <g id="cm-painting" stroke="#786971" stroke-width="2.3"><rect width="42" height="44" fill="#b4a287"/><rect x="5" y="5" width="32" height="34" fill="#ece1c7"/><path d="M11 31L20 18L27 27L31 20L34 34H10Z" fill="#a1a18b" stroke="none"/><circle cx="14" cy="14" r="4" fill="#cfb989" stroke="none"/></g>
 <g id="cm-bookcase" stroke="#77666b" stroke-width="2.4"><rect width="58" height="164" fill="#a5957f"/><path d="M5 7H53V156H5Z" fill="#766b61"/><path d="M6 48H52M6 98H52M6 148H52" stroke="#c1ad8e" stroke-width="4"/><g stroke-width="1.7" fill="#c6b79c"><path d="M11 14H18V44H11ZM21 14H28V44H21ZM31 18H39V44H31ZM40 12H47V44H40ZM11 59H18V94H11ZM20 63H27V94H20ZM30 56H37V94H30ZM40 59H47V94H40ZM11 109H18V144H11ZM21 108H28V144H21ZM31 115H39V144H31ZM40 106H47V144H40Z"/></g></g>
 <g id="cm-plant" stroke="#777264" stroke-width="2"><path d="M13 34L16 59H38L42 34Z" fill="#baa790"/><path d="M11 34H43V40H11Z" fill="#d0bda0"/><path d="M27 36V8" fill="none"/><path d="M26 30C2 33 0 14 9 14C21 15 26 30 26 30ZM29 24C49 23 54 6 44 9C35 10 29 24 29 24ZM27 21C8 15 13-2 21 1C27 7 27 21 27 21ZM27 15C26-5 40-3 38 7Z" fill="#9a9e7c"/></g>
 <g id="cm-crates" stroke="#79696b" stroke-width="2"><path d="M0 23H44V61H0ZM48 23H92V61H48ZM23-17H69V21H23Z" fill="#b6a388"/><path d="M3 25H41V34H3ZM51 25H89V34H51ZM26-14H66V-5H26Z" fill="#c9b89a"/><path d="M16 40H29V47H16ZM64 40H77V47H64ZM39 1H52V8H39Z" fill="#e3d5b6"/></g>
 </defs>`;
 function plaque(x,y,w,label){return `<g class="map-plaque"><path d="M${x-w/2+9} ${y-23}H${x+w/2-9}L${x+w/2} ${y-14}V${y+14}L${x+w/2-9} ${y+23}H${x-w/2+9}L${x-w/2} ${y+14}V${y-14}Z" fill="#66545c" stroke="#b8a58e" stroke-width="2"/><text x="${x}" y="${y+8}" text-anchor="middle">${label}</text></g>`}
 function shell(x,y,w,h){return `<rect class="map-room-floor" x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#cm-tiles)"/><rect class="room-outline" x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#5e4d58" stroke-width="17"/><path d="M${x+12} ${y+h-13}H${x+w-12}" stroke="#cfc0aa" stroke-width="3"/>`}
 const rooms={
 clinic:shell(70,65,315,440)+use('cabinet',96,122,.86)+use('analyzer',96,290,.83)+use('chair',215,111,.8)+use('desk',170,168)+use('chair',211,299)+use('drawers',312,258,.91)+plaque(228,437,156,'诊疗室'),
 gallery:shell(575,65,355,440)+[620,674,728,782].map(x=>use('painting',x,107,.93)).join('')+use('bookcase',846,176)+use('chair',713,222,.8)+use('reading-table',671,282)+use('chair',710,376,.8)+use('chair',633,306,.67)+use('chair',823,306,.67)+use('plant',853,417,.82)+plaque(751,452,171,'隔壁房间'),
 lab:shell(385,65,190,440)+use('lamp',438,122)+use('old-analyzer',423,206)+plaque(480,327,155,'隐藏房间1'),
 basement:shell(350,640,580,166)+use('drawers',372,660,.87)+use('drawers',427,660,.87)+use('desk',607,720,.69)+use('crates',813,733,.93)+plaque(655,675,183,'隐藏房间2')
 };
 function stairs(){return `<g class="map-stairs" aria-label="已发现楼梯"><path d="M437 388H523V478H437Z" fill="#6d6367" stroke="#b3a38c" stroke-width="3"/><path d="M443 393H476V406H443ZM443 409H476V422H443ZM443 425H476V438H443ZM443 441H476V454H443ZM443 457H476V472H443Z" fill="#c9bba0" stroke="#8c7c72" stroke-width="1.5"/><path d="M496 407V443M485 434L496 445L507 434" stroke="#eee1c0" stroke-width="6" fill="none"/></g>`}
 function door(x){return `<path d="M${x-26} 498H${x+26}V516H${x-26}Z" fill="#e6dac5"/><path d="M${x-29} 493V516M${x+29} 493V516" stroke="#5e4d58" stroke-width="6"/>`}
 function corridor(seen){return seen.gallery?`<path d="M222 504V556H751V504" fill="none" stroke="#5e4d58" stroke-width="62"/><path d="M222 504V556H751V504" fill="none" stroke="#e2d5bf" stroke-width="43"/>`:''}
 function connection(){return `<path d="M480 480V599H654V628" stroke="#eee4ce" stroke-width="12" fill="none"/><path d="M480 480V599H654V628" stroke="#826d64" stroke-width="4" stroke-dasharray="9 6" fill="none"/><path d="M643 619L654 634L665 619" fill="none" stroke="#826d64" stroke-width="4"/>`}
 function marker(room){const [x,y]={clinic:[222,524],gallery:[751,524],lab:[480,521],basement:[330,724]}[room]||[222,524];return `<g class="map-position" transform="translate(${x} ${y})" aria-label="当前位置"><path d="M0-16L18 15L0 9L-18 15Z" fill="#e9c77f" stroke="#fbf2da" stroke-width="9" stroke-linejoin="round"/><path d="M0-16L18 15L0 9L-18 15Z" fill="#e9c77f" stroke="#725a50" stroke-width="3" stroke-linejoin="round"/></g>`}
 return {defs,rooms,stairs,door,corridor,connection,marker};
})();
;
/* clinic-map.js */
// Map contents come from the active checkpoint, never from a later save or global unlock.
window.ClinicMap=(()=>{
 const names={clinic:'诊疗室',gallery:'隔壁房间',lab:'隐藏房间1',basement:'隐藏房间2'};
 const trigger=document.createElement('button');trigger.id='clinic-map-button';trigger.className='ch2-button';trigger.textContent='地图';trigger.hidden=true;trigger.setAttribute('aria-label','打开诊所地图');document.body.append(trigger);
 const modal=document.createElement('dialog');modal.id='clinic-map';modal.setAttribute('aria-labelledby','clinic-map-title');document.body.append(modal);
 let routes=null,excursion=null,pauseOwned=false,mapFocus=null,travelling=false;
 function current(){return excursion?.room||routes?.current||'clinic'}
 function known(){const seen={clinic:true,...routes?.discovered};if(routes?.current)seen[routes.current]=true;return seen}
 function endVisit(){if(!excursion)return;excursion.dialog.close();excursion.dialog.remove();excursion=null;if(pauseOwned){pauseOwned=false;GameClock.resume()}}
 function hide(){if(modal.open)modal.close();endVisit();trigger.hidden=true;routes=null}
 function blocked(){
  return !!document.querySelector('main[inert],dialog[open],#inventory-panel:popover-open,#menu-actions:not([hidden]),#title-screen:not([hidden]),#scene-curtain:not([hidden]),#dialogue:not([hidden]),#dispensary:not([hidden]),#dose-decision:not([hidden]),#register-scene:not([hidden]),#computer-scene:not([hidden]),#cabinet-scene:not([hidden]),.corner-back:popover-open');
 }
 function sync(){
  const hidden=!routes||travelling||blocked();
  if(trigger.hidden!==hidden)trigger.hidden=hidden;
 }
 function show(options){if(excursion)endVisit();routes={...options,discovered:{clinic:true,...options.discovered}};sync();trigger.classList.toggle('map-needed',options.current==='clinic'&&!!options.travel)}
 function close(){modal.close();mapFocus?.focus({preventScroll:true})}
 function roomArt(room){
  if(room==='gallery')return Chapter2.galleryArt;
  if(room==='lab')return [known().basement?'chapter2-art/floor-cleared-v4.png':'chapter2-art/lab-clutter-v6.png'];
  if(room==='basement')return [Chapter4.basementArt];
  return [document.querySelector('#background').getAttribute('src')];
 }
 function visit(room){
  if(!routes||!known()[room]||room===current())return;
  endVisit();SceneTask.hide();
  const dialog=document.createElement('dialog');dialog.className='map-room-visit';dialog.setAttribute('aria-label',names[room]);
  const [source,...paintings]=roomArt(room);
  const art=new Image();art.src=source;art.alt=names[room];art.className='map-visit-scenery';art.dataset.room=room;dialog.append(art);
  if(room==='gallery'){const wall=document.createElement('div');wall.className='map-visit-paintings';for(const painting of paintings){const frame=document.createElement('div'),img=new Image();img.src=painting;img.alt='已整理的画作';frame.append(img);wall.append(frame)}dialog.append(wall)}
  const nav=document.createElement('nav');nav.innerHTML='<button type="button" class="ch2-button" data-open-map>地图</button><span></span><button type="button" class="ch2-button" data-return>返回'+names[routes.current]+'</button>';nav.querySelector('span').textContent=names[room];dialog.append(nav);document.body.append(dialog);
  pauseOwned=!GameClock.paused;if(pauseOwned)GameClock.pause({keepMusic:true});excursion={room,dialog};dialog.showModal();
  nav.querySelector('[data-open-map]').onclick=open;nav.querySelector('[data-return]').onclick=returnVisit;dialog.oncancel=e=>{e.preventDefault();returnVisit()};
 }
 async function roomFade(change){
  if(travelling)return;travelling=true;
  // A top-layer visit dialog must not cover the transition; fade its own layer first.
  if(excursion){if(pauseOwned){pauseOwned=false;GameClock.resume()}await SceneMotion.exit(excursion.dialog,()=>endVisit())}
  try{await SceneCurtain.cover(change)}finally{travelling=false;sync()}
 }
 function returnVisit(){roomFade(()=>{}).then(()=>trigger.focus({preventScroll:true}))}
 function travel(room){
  if(travelling||!known()[room])return;
  const here=current();if(room===here){close();return}
  const callback=room==='clinic'?routes.back:room==='lab'?routes.travel:room==='gallery'?routes.gallery:routes.underground;
  close();
  if(room===routes.current){returnVisit();return}
  if(typeof callback==='function'){roomFade(callback);return}
  // Passive revisits fade their own top-layer scene before pausing simulation.
  roomFade(()=>{}).then(()=>{visit(room);if(excursion){if(pauseOwned){pauseOwned=false;GameClock.resume()}SceneMotion.enter(excursion.dialog);GameClock.setTimeout(()=>{if(excursion&&!GameClock.paused){pauseOwned=true;GameClock.pause({keepMusic:true})}},SceneMotion.duration)}});
 }

 function open(){
  if(!routes||travelling||(!excursion&&(blocked()||GameClock.paused||NarrativeDialogue.active||window.StoryPrompt?.active)))return;
  SceneTask.hide();mapFocus=document.activeElement;
  const seen=known(),here=current(),art=ClinicMapArt;
  const level=seen.basement?5:routes.stairs?4:seen.lab?3:seen.gallery?2:1;
  modal.dataset.level=level;
  const vb=seen.basement?'20 30 960 805':seen.gallery?'20 30 960 580':'25 30 405 550';
  const rooms=['clinic','gallery','lab','basement'].filter(id=>seen[id]);
  let drawing=art.defs+art.corridor(seen);
  for(const room of rooms){drawing+=`<g class="map-room${room===here?' current-room':''}" role="button" tabindex="0" data-room="${room}" aria-label="${names[room]}${room===here?'，当前位置':'，已探索'}" aria-current="${room===here?'location':'false'}">${art.rooms[room]}${room==='lab'&&routes.stairs?art.stairs():''}</g>`}
  drawing+=art.door(222)+(seen.gallery?art.door(751):'')+(seen.lab?art.door(480):'');
  if(seen.basement)drawing+=art.connection();drawing+=art.marker(here);
  modal.innerHTML='<i class="map-corner corner-nw" aria-hidden="true"></i><i class="map-corner corner-ne" aria-hidden="true"></i><i class="map-corner corner-sw" aria-hidden="true"></i><i class="map-corner corner-se" aria-hidden="true"></i><header class="map-heading"><div><small>能力调适诊所</small><h1 id="clinic-map-title">诊所平面图</h1></div><button type="button" class="ch2-button map-close" aria-label="关闭地图">返回</button></header><div class="clinic-floorplan"><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" aria-label="已探索房间与通道">'+drawing+'</svg></div><footer><span class="map-current"><i aria-hidden="true">▲</i> 当前位置 · '+names[here]+'</span><span>点击房间前往 · 仅显示已探索区域</span></footer>';
  modal.querySelector('.map-close').onclick=close;
  modal.querySelectorAll('[data-room]').forEach(room=>{
   const id=room.dataset.room;
   if(id!==here)PixelArt.onIntent(room,()=>modal.open&&known()[id]?roomArt(id):[]);
   room.onclick=()=>travel(room.dataset.room);room.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();travel(room.dataset.room)}}});
  if(!modal.open)modal.showModal();modal.querySelector('.map-close').focus({preventScroll:true});
 }
 // Earlier chapters show a clinic-only plan. Story gates still govern actual exploration.
 function firstChapter(){if(window.Chapter2?.active||window.Chapter3?.active)return;if(GameState.stage==='intro'||document.querySelector('#title-screen:not([hidden])')){hide();return}show({current:'clinic',discovered:{clinic:true}})}
 window.addEventListener('chapter:stage',firstChapter);window.addEventListener('statechange',()=>{if(!routes)firstChapter()});
 trigger.onclick=open;modal.addEventListener('cancel',e=>{e.preventDefault();close()});
 return {show,hide,open,sync,get active(){return modal.open},get visiting(){return excursion?.room},get discovered(){return {...known()}}};
})();
;
/* old-analyzer-ui.js */
// The same instrument shell is reused for samples, recipes and research archives.
window.OldAnalyzerUI=(()=>{
 const icons={sample:'<path d="M12 3h8v4h-2v8l7 11v3H7v-3l7-11V7h-2z"/><path d="M11 22h10"/>',recipes:'<path d="M4 9h10l3-4h11v23H4z"/><path d="M10 15h12M10 20h12"/>',archives:'<path d="M5 4h22v25H5zM5 16h22M12 10h8M12 22h8"/>',maintenance:'<path d="M5 5h22v22H5zM10 11h12M10 16h12M10 21h7"/>'};
 function icon(type){return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" shape-rendering="crispEdges">'+icons[type]+'</svg>'}
 function create({title,view,home,close,deviceName='旧药剂分析仪'}){
  const shell=document.createElement('article');shell.className='old-analyzer';shell.dataset.view=view;shell.setAttribute('aria-label',deviceName);
  shell.innerHTML='<header class="old-analyzer-heading"><h1></h1><nav></nav></header><div class="terminal-body"></div>';
  shell.querySelector('h1').textContent=deviceName;
  shell.querySelector('.terminal-body').setAttribute('aria-label',title);
  const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(!GameClock.paused&&!NarrativeDialogue.active)fn()};shell.querySelector('nav').append(b)};
  if(home)add('主面板',home);if(close)add('关闭设备',close);
  return shell;
 }
 function module({type,title,description,locked=false,onClick}){const b=document.createElement('button');b.type='button';b.className='instrument-module';b.dataset.module=type;b.disabled=locked;b.innerHTML=icon(type)+'<strong></strong><small></small>';b.querySelector('strong').textContent=title;b.querySelector('small').textContent=description;b.onclick=onClick;return b}
 function readPaper(root,content,controls=[],next=null){
  const view=document.createElement('div');view.className='c4-reading';
  const scroll=document.createElement('div');scroll.className='c4-reading-scroll';scroll.tabIndex=0;
  if(content.classList.contains('ch3-paper'))content.classList.replace('ch3-paper','c4-document');
  if(content.classList.contains('c4-document')){
   view.classList.add('c4-folio');
   scroll.removeAttribute('tabindex');
   content.tabIndex=0;
  }
  scroll.append(content);view.append(scroll);
  if(next){
   next.setAttribute('aria-label',next.textContent);next.title=next.textContent;
   next.className='paper-turn';next.textContent='';view.append(next);
  }
  if(controls.length){
   const nav=document.createElement('nav');nav.className='c4-page-actions';
   nav.append(...controls);view.append(nav);
  }
  root.append(view);
  return view;
 }
 return {create,module,readPaper};
})();
window.MachineActivity=(()=>{
 async function react(img,kind){if(!img)return;if(kind==='printer')ClinicAudio.printer();else ClinicAudio.analyzer();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=GameClock.animate(img,[{opacity:1},{opacity:.5},{opacity:1},{opacity:.35},{opacity:1}],{duration:1100,easing:'linear'});try{await a.finished}finally{a.cancel()}}
 return {react};
})();
;
/* chapter4-config.js */
Object.assign(ThirdChapterConfig,{
 "7": {
  "aux": [
   6,
   7,
   8,
   9
  ],
  "harmony": [
   74,
   100
  ],
  "heat": {
   "width": 10,
   "need": 12.0,
   "speed": 1.08,
   "amp": 26,
   "skew": 0.34
  }
 },
 "8": {
  "aux": [
   5,
   6,
   8,
   9
  ],
  "harmony": [
   76,
   100
  ],
  "heat": {
   "width": 8,
   "need": 12.8,
   "speed": 1.14,
   "amp": 28,
   "skew": -0.38
  }
 }
});
;
/* chapter4-data.js */
// Final visits share the same cabinet. Only a confirmed prescription counts.
window.FinalTreatment={
 doses:{1:3,2:3,3:2,4:1,5:3,6:4,7:2,8:2,9:1},
 sets:{7:[[1,6,7,8,9],[2,6,7,8,9],[2,3,6,7,9],[2,3,6,8,9],[2,3,7,8,9]],8:[[1,5,6,8,9],[2,5,6,8,9],[2,3,5,6,9],[2,3,5,8,9],[2,3,6,8,9]]},
 names:{stabilizer:'稳定治疗',suppressant:'普通抑制治疗',permanent:'永久调适'},
 direction(ids){
  if(ids.includes(1))return 'stabilizer';
  if(!ids.includes(2))return null;
  return ids.includes(3)&&ids.includes(9)?'permanent':'suppressant';
 },
 classify(round,formula){
  if(formula?.length!==5||formula.some(t=>t.ml!==this.doses[t.id]))return null;
  const ids=formula.map(t=>t.id).sort((a,b)=>a-b);
  if(!this.sets[round]?.some(set=>set.every((id,i)=>id===ids[i])))return null;
  return this.direction(ids);
 },
 score(round,scheme){
  if(scheme==='permanent')return 100;
  return scheme==='suppressant'?(round===7?98:99):(round===7?74:76);
 },
 evaluation(dose){
  const scheme=this.classify(dose.round,dose.formula);
  if(scheme==='permanent')return '永久调适完成，特殊能力预计将被彻底消除。';
  if(scheme==='suppressant')return dose.round===7?'特殊能力进一步减弱。':'穿墙能力进一步减弱。';
  return dose.round===7?'能力控制有所改善，保留原有特殊能力。':'能力波动预计减少，保留原有穿墙能力。';
 },
 stableCount(records,round){return records.filter(r=>r.round%2===round%2&&r.round<=round&&r.medicine==='stabilizer').length},
 endings(records){
  if(records.length!==8||new Set(records.map(r=>r.round)).size!==8||records.some(r=>!Number.isInteger(r.round)||r.round<1||r.round>8))return null;
  const last=round=>this.classify(round,records.find(r=>r.round===round).formula);
  if(!last(7)||!last(8))return null;
  const permanentRounds=[7,8].filter(round=>last(round)==='permanent');
  const reason=round=>permanentRounds.includes(round)?'permanent':this.stableCount(records,round)>=2?'recovered':'decline';
  return {vitra:reason(7),nox:reason(8),career:permanentRounds.length?'revoked':'new',permanentRounds};
 }
};
Object.assign(ThirdChapterVisits,{
 7:{name:'Vitra',kind:'美杜莎 · 第三次复诊',previous:5,portrait:'assets/pixel-unified-v1/vitra-neutral.png',symptoms:['能力异常','机能衰退','局部擦伤','外部光照刺激','魔力积热'],intro:[['我能更好地控制好自己石化的能力了，而且眼睛也在好转，但……有些地方还没恢复……','公司的报告说我越来越符合标准了，可是我的眼睛和小蛇们都没恢复到原来的样子。'],['Vitra','灯光还是会刺激眼睛，最近蛇发根部发烫，而且感觉皮肤特别脆弱，带个护目镜都会磨破皮肤。视力也有点模糊。']],stable:[['player','我会继续帮助你控制石化，也会处理眼睛、擦伤和积热的情况。'],['Vitra','那太好了！我确实想要自己能够控制它。']],suppress:[['player','这次使用的是医疗管理部门强烈推荐的调适方案。它能彻底消除你的石化能力，但这个过程可能无法逆转。'],['Vitra','彻底消除？那就是说……我以后再也不会把别人变成石头了？'],['player','是的，但你也可能永远失去这项能力。'],['Vitra','……至少公司以后不用再担心我了。'],['Vitra','奇怪……她们怎么都不动了？'],['Vitra','……原来这就是100分。']]},
 8:{name:'Nox',kind:'幽灵 · 第三次复诊',previous:6,portrait:'assets/chapter2/nox.png',symptoms:['能力异常','身体机能衰弱','持续疲劳','外部环境振动','魔力积热'],intro:[['最近我已经能自主决定什么时候穿墙了。','医生！我越来越难穿过墙壁了。有时身体明明很轻，却什么都做不了。'],['Nox','机器振动还是会让我不舒服，最近工作一久身体就发烫、很累。休息后身体边缘也会变得虚弱，偶尔还是失控。']],stable:[['player','这次的药会继续帮助你稳定身体，减少外界振动对你的影响，也能缓解疲劳和魔力积热。'],['Nox','那我以后还是可以自己穿墙，对吧？'],['player','我们会尽量保留你的能力，帮助你重新控制它，而不是把它消除。'],['Nox','那就好！我还想继续做一个能穿墙的幽灵呢。']],suppress:[['player','这次使用的是医疗管理部门强烈推荐的永久调适方案。它能彻底消除你的穿墙能力，但这个过程可能无法逆转。'],['Nox','彻底消除？那就是说……我以后再也不能穿墙了？'],['player','是的，不过这样也不会再发生意外穿墙的情况。'],['Nox','可是……那我还是幽灵吗？'],['Nox','好吧……']]}
});

ThirdChapterVisits[7].ordinary=[['player','这次是普通抑制治疗，会减弱石化反应。'],['Vitra','行吧。']];
ThirdChapterVisits[8].ordinary=[['player','这次是普通抑制治疗。它会降低你穿墙能力的强度，同时处理身体疲劳和魔力积热的问题。'],['Nox','所以不是永久消除，对吧？'],['player','不是永久调适方案，但你的穿墙能力还是会进一步减弱。'],['Nox','好吧……希望这次之后，我至少不用再担心突然掉进地板里了。']];
;
/* chapter4-endings.js */
// Store a treatment snapshot per performance so a replay never depends on the active journey.
window.Chapter4Endings=(()=>{
 const storageKey='crock.endings.v1';
 const entries=[
  ['vitra-good','Vitra','完好无损','assets/pixel-unified-v1/vitra-happy.png'],
  ['vitra-bad','Vitra','最安全的员工','assets/pixel-unified-v1/vitra-neutral.png'],
  ['nox-good','Nox','自由穿行','chapter2-art/nox-smiling-full.png'],
  ['nox-bad','Nox','请走正门','assets/chapter2/nox.png'],
  ['career-good','药剂师','新的开始','chapter2-art/independent-clinic.png'],
  ['career-bad','药剂师','零号的继承者','chapter2-art/basement-archive-center.png'],
  ['career-trial','特殊结局','试营业','chapter2-art/title-town-matte.png']
 ];
 const achievement='医者自医',description='没能治好患者，但成功改变了自己的命运。';
 function goodCount(end){return Number(end.vitra==='recovered')+Number(end.nox==='recovered')}
 function idFor(who,end){
  if(who==='career')return end.career==='revoked'?'career-bad':goodCount(end)?'career-good':'career-trial';
  return who+'-'+(end[who]==='recovered'?'good':'bad');
 }
 function version(id,record){
  const end=record.result,who=id.split('-')[0];
  if(who==='career'){
   if(id==='career-bad')return end.permanentRounds.map(n=>n===7?'Vitra':'Nox').join('、')+' 使用 239';
   if(id==='career-trial')return '试营业';
   return ['旧版回访','一位患者好转','两位患者好转'][goodCount(end)];
  }
  if(end[who]==='recovered')return FinalTreatment.stableCount(record.records,who==='vitra'?7:8)===2?'两次稳定治疗':'三至四次稳定治疗';
  return end[who]==='permanent'?'239 永久调适':'长期普通抑制';
 }
 function read(){return JSON.parse(StoryStorage.getItem(storageKey)||'{}')}
 function merge(existing,incoming,validate){
  const bank={...existing};
  for(const [id,group] of Object.entries(incoming)){
   if(id==='achievements'){
    if(group?.selfHealer!==true||!incoming['career-trial'])throw Error('成就记录无效。');
    bank.achievements={selfHealer:true};continue;
   }
   if(!entries.some(entry=>entry[0]===id))throw Error('未知的结局记录。');
   const bucket={...variants(bank[id],id)};
   for(const entry of Object.values(group?.versions||[group])){
    if(!Array.isArray(entry?.records)||entry.records.length!==8||!entry.records.every(validate)||typeof entry.name!=='string')throw Error('结局记录无效。');
    const result=FinalTreatment.endings(entry.records);
    const legacy=id==='career-good'&&result?.career==='new'&&!goodCount(result)&&(!group.versions||entry.legacy);
    if(!result||(!legacy&&idFor(id.split('-')[0],result)!==id))throw Error('结局与治疗记录不一致。');
    const record={name:entry.name,records:entry.records,result,gender:entry.gender==='female'?'female':'male',date:Number(entry.date)||Date.now(),legacy:!!legacy};
    bucket[version(id,record)]=record;
   }
   bank[id]={versions:bucket};
  }
  return bank;
 }
 function variants(group,id){
  if(!group)return {};
  if(group.versions)return group.versions;
  if(!group.records||!group.result)return {};
  const record={...group,legacy:id==='career-good'&&!goodCount(group.result)};
  return {[version(id,record)]:record};
 }
 function achieved(){return read().achievements?.selfHealer===true}
 function record(who,end){
  if(inHistoryReplay)return false;
  try{
   const bank=read(),id=idFor(who,end),bucket=variants(bank[id],id);
   if(id==='career-trial')bank.achievements={selfHealer:true};
   const item={result:end,records:Chapter3.allSamples(),name:GameState.pharmacistName,gender:GameState.flags.pharmacistGender,date:Date.now()};
   bucket[version(id,item)]=item;bank[id]={versions:bucket};StoryStorage.setItem(storageKey,JSON.stringify(bank));return true;
  }catch{ItemNotice.show('结局暂未写入本机，请保留当前页面。');return false}
 }
 function play(id,title,e){
  const who=id.split('-')[0],first=e.records.find(r=>r.round===1);
  const flags={introComplete:true,labRecipes:true,extendedRecipes:true,undergroundOpen:true,pharmacistGender:e.gender||'male'};
  const step={vitra:'c4-endVitra',nox:'c4-endNox',career:'c4-career'}[who];
  const at={stage:'chapter3',flags,three:{round:8,step,chapter4:true,line:0,records:e.records.filter(r=>r.round!==1),first,intakes:[3,4,5,6,7,8],extended:true,permission:true,dialogueMoved:true,endings:e.result,replayEnding:who,legacyCareer:id==='career-good'&&!goodCount(e.result),evidence:['zero','staff'],name:e.name,flags}};
  JournalReplay.open([{id:'ending-'+id,text:title,kind:'checkpoint',at}],0,e.name,{sample:first,endingReplay:true});
 }
 function open(){
  const bank=read(),page=document.createElement('article');page.className='c4-ending-book';
  const button=(label,onClick)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onClick;return b};
  function catalog(){
   page.replaceChildren();
   const h=document.createElement('h1');
   h.textContent='结局回顾　'+entries.filter(([id])=>Object.keys(variants(bank[id],id)).length).length+' / 7';page.append(h);
   let category;
   for(const [id,who,title,cover] of entries){
    if(category!==who){const heading=document.createElement('h2');heading.textContent=category=who;page.append(heading)}
    const saved=Object.entries(variants(bank[id],id)),b=button(saved.length?title:'🔒　？？？',()=>{
     if(saved.length===1){play(id,title,saved[0][1]);return}
     page.replaceChildren();const h=document.createElement('h2');h.textContent=title;page.append(h);
     for(const [label,item] of saved)page.append(button(label,()=>play(id,title,item)));
     page.append(button('返回',catalog));
    });
    b.disabled=!saved.length;
    if(saved.length){const img=new Image();img.alt='';img.src=cover;b.prepend(img)}
    page.append(b);
   }
   const h2=document.createElement('h2'),reward=document.createElement('p');h2.textContent='隐藏成就';
   reward.textContent=bank.achievements?.selfHealer?achievement+'　'+description:'🔒　？？？';page.append(h2,reward);
  }
  catalog();InventoryUI.read('结局回顾',page);
 }
 return {open,record,merge,achieved,goodCount,achievement,description};
})();
;
/* chapter4.js */
window.Chapter4=(()=>{
 const art='chapter2-art/basement-archive-center.png?v=basement-original-1212';
 const labels={visitsComplete:'几天后',doseReport:'治疗病历',trialSign:'试营业',evidenceFlash:'封存线索',arrivalThought:'复诊来信',experimentFile:'实验报告',identityForm:'零号信息采集表',mailRecall:'方案回忆',personnel:'工作人员管理系统',title:'第四章',enter:'地下病历',case:'零号病历',earlyPage:'早期病历',caseLater:'后续病历',samplePickup:'桌上的留样',sampleDetail:'零号历史留样',experimentPage:'封存实验报告',returnAppointment:'复诊预约',sample:'历史留样',tests:'双仪器检测',testOld:'旧仪器报告',testNew:'新仪器报告',discrepancy:'历史方案',experiment:'实验报告',identity:'身份转换记录',badge:'核对工作证',recoil:'撞到主机',recognition:'身份终端',permission:'模拟身份验证',scan:'正在识别',welcome:'欢迎回家',desktop:'零号档案',faces:'身份档案',memory:'封存记忆',realization:'零号的身份',tomorrow:'第二天',lastAppointment:'最后一次复诊',endVitra:'美杜莎回访',vitraCard:'美杜莎结局',endNox:'幽灵回访',noxCard:'幽灵结局',career:'最终工作评估',careerMail:'工作评估邮件',resign:'辞职申请',newClinic:'新的诊所',inherit:'几周后',investigation:'调查通知',revoked:'执业资格',final:'旅程终点'};
 const badgeReaction='（这怎么跟我的工作编号一样？！）';
 const titleFor=s=>labels[s.replace(/^c4-/,'')];
 const treatment239=[2,3,9].map(number=>{
  const row=MedicineRegisterData.rows.find(medicine=>medicine.number===number);
  return `<span class="c4-ingredient">${RegisterScene.symbolMarkup(row)}${row.name}</span>`;
 }).join('、');
 function analysisReport(label,score,heading,note){
  return '<div class="c4-score"><span>'+label+'</span><strong>'+score+' <small>/ 100</small></strong><meter min="0" max="100" value="'+score+'" aria-label="'+label+'"></meter></div>'+
   '<div class="c4-report-row"><h2>核心成分</h2><p>2 号抑制、3 号舒缓、9 号冷却。</p></div>'+
   '<div class="c4-report-row"><h2>'+heading+'</h2><p>'+note+'</p></div>';
 }
 const docs={
  zero:['Patient #000','<p>编号：000　｜　儿童　｜　种族：吸血鬼</p><h2>治疗目标</h2><p>改善身体状况、适应外部环境，保留原有能力。</p><h2>治疗记录</h2><p>早期：多次稳定治疗。</p><p>后期：多次抑制治疗。</p><p>最终治疗：'+treatment239+'（239）。</p><h2>最终记录</h2><p>原能力反应未检出。零号随后接受额外实验，原有记忆被消除并完成身份重建。</p><p>239 本身消除特殊能力；记忆清除与外貌改变属于此后的额外实验。</p>'],
  later:['Patient #000','<h2>治疗目标变更</h2><p><del>帮助患者控制能力，改善身体状况。</del></p><p>降低能力反应，继而永久消除怪物能力。</p><h2>后续实验</h2><p>'+treatment239+'（239）：抑制怪物能力 → 消除怪物能力。原能力反应未检出。</p><p>额外外貌转换治疗。</p><p>额外记忆消除治疗。</p><p>最新记录：000 号经后续额外治疗，最终以人类身份重新登记。</p>'],
  experiment:['Project Zero · 实验报告','<p>零号实验完成后，治疗程序暂封存。</p><h2>研究目标</h2><p><del>帮助怪物安全控制自身能力。</del></p><p>永久消除怪物能力，实施后续人类化改造。</p><h2>实验结论</h2><p>239 核心方案可令原能力反应消失。身体疼痛及机能变化仍需跟踪。外貌转换与原始记忆清除须另行实施。</p>'],
  identity:['身份转换记录','<p>病人 000 已符合现行人类社会适应标准。</p><p>原能力反应未检出。</p><p>接受 239 后，另行完成记忆消除及身份转换实验。</p><p>原有记忆已消除。</p><p>原身份封存，重新建立工作人员个人档案。</p><h2>工作人员编号</h2><strong class="zero-number">STIN20213303</strong>'],
  old:['旧药剂分析仪',analysisReport('和谐指数',55,'身体反应','身体疼痛、特殊能力大幅减弱。未见自主控制改善。')],
  modern:['新药剂分析仪',analysisReport('官方和谐指数',100,'评价','特殊能力反应已达到现行调适标准。')],
  staff:['工作人员档案','<p>工作人员编号：STIN20213303</p><p>原身份：Patient #000</p><p>原种族：吸血鬼</p><p>身份重建：已完成</p><p>记忆处理：已完成</p>']
 };
 function sheet(key){const [title,html]=docs[key],p=document.createElement('article');p.className='c4-document';p.dataset.file=key;const sample=key==='old'||key==='modern' ? '<p class="c4-report-sample">'+VisitRecords.sampleLabel(null,'000号')+'</p>' : '';
  p.innerHTML='<h1>'+title+'</h1>'+sample+html;return p}
 // A short attachment opens at the top edge of its cover report, including after a restore or resize.
 function dossier(root,page,turn=null){
  const reader=OldAnalyzerUI.readPaper(root,page,[],turn);
  reader.classList.add('c4-dossier');
  const leaf=reader.firstElementChild;
  if(turn)leaf.append(turn);
  if(page.dataset.file==='experiment')return;
  const reference=leaf.cloneNode(false);
  reference.classList.add('c4-dossier-reference');
  reference.inert=true;reference.setAttribute('aria-hidden','true');
  reference.append(sheet('experiment'));reader.append(reference);
 }
 function memoryShot(root){
  const shot=document.createElement('div');shot.className='c4-memory-shot';
  const frame=document.createElement('div');frame.className='c4-memory-frame';frame.setAttribute('aria-hidden','true');
  root.append(shot,frame);return shot;
 }
 function memoryCut(shot){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // The next shot appears beneath a fading curtain. Let the gate shift as the picture becomes visible.
  const delay=document.querySelector('#scene-curtain').hidden?0:420;
  GameClock.animate(shot,[{translate:'0 0'},{translate:'-3px 2px',offset:.2},{translate:'2px -1px',offset:.48},{translate:'0 0'}],{duration:240,delay,easing:'ease-out'});
 }
 function compareSheets(left,right){
  const spread=document.createElement('div');spread.className='c4-comparison';
  for(const key of [left,right]){
   const leaf=document.createElement('div');leaf.className='c4-compare-leaf';
   const page=sheet(key);page.tabIndex=0;leaf.append(page);spread.append(leaf);
  }
  return spread;
 }
 function collect(state,key){state.evidence||=[];if(!state.evidence.includes(key))state.evidence.push(key);restoreItems(state)}
 const bottleArt='chapter2-art/zero-sample.png?v=desk-vial-1212';
 function sampleCard(){
  const card=document.createElement('figure');card.className='c4-sample';
  const bottle=new Image();bottle.src=bottleArt;bottle.alt='零号历史留样，竖立的琥珀色短玻璃瓶，瓶口塞着软木塞，瓶身裹着微微落灰的旧纸签';card.append(bottle);
  return card;
 }
 function analysisPanel(key){
  const panel=document.createElement('section');panel.className='c4-analysis';panel.dataset.instrument=key;
  panel.setAttribute('role','status');
  panel.innerHTML=`<h1>${VisitRecords.sampleLabel(null,'000号')}</h1>
   <div class="analysis-display" aria-hidden="true">
    <div class="analysis-cell"><img src="${bottleArt}" alt=""><i></i></div>
    <svg viewBox="0 0 180 72" preserveAspectRatio="none"><path pathLength="1" d="M0 60H15l4-3 3 3h6l5-13 4 13h6l7-41 7 41h10l5-6 3 6h9l7-26 5 26h11l4-8 4 8h10l8-49 6 49h7l4-13 4 13h20"/></svg>
   </div><p>正在读取中</p>`;
  return panel;
 }
 function restoreItems(state){
  for(const key of state.evidence||[]){
   if(!docs[key])continue;
   const name=key==='modern'||key==='old'?docs[key][0]+'检测报告':key==='zero'?'Patient #000 · 第一页':key==='later'?'Patient #000 · 第二页':docs[key][0];
   GameState.addItem({id:'zero-'+key,name,icon:'assets/report-icon.svg',inspect:()=>{
    const page=sheet(key);page.tabIndex=0;InventoryUI.read(name,page,{type:'zero-document'});
   }});
  }
 }
 // Trace the two objects in the native 1672 × 941 desk illustration.
 const deskClues={
  book:{rect:[59.85,53.8,10.5,9.2],outline:'M1022 507H1142L1161 536L1174 581L1175 590H1001V578Z'},
  bottle:{rect:[72.65,56.65,6.15,5.15],outline:'M1219 547L1223 542H1236L1241 537H1249L1251 535H1297L1308 541L1312 550V568L1306 577H1250L1241 574L1238 570H1222L1219 566Z'}
 };
 function lightClue(root,clue){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');svg.classList.add('ch2-aura','c4-clue-light');
  svg.innerHTML='<g class="object-aura next-object"><path d="'+clue.outline+'" fill="white" filter="url(#pixel-aura)"/></g>';
  root.append(svg);
 }
 function results(){return FinalTreatment.endings(Chapter3.allSamples())}
 function terminalView(root,distance,powered=false){
  const lens=document.createElement('div');
  lens.className='terminal-approach';lens.dataset.distance=distance;
  lens.classList.toggle('terminal-powered',powered);
  lens.setAttribute('aria-hidden','true');root.prepend(lens);
  return lens;
 }
 function welcomeScreen(root,later,finish){
  const screen=document.createElement('div');screen.className='c4-welcome';
  screen.innerHTML='<svg viewBox="0 0 1000 400" preserveAspectRatio="none" role="img" aria-label="欢迎回家"><text x="500" y="341" text-anchor="middle" textLength="950" lengthAdjust="spacingAndGlyphs"></text></svg>';
  const text=screen.querySelector('text');
  const letters=Array.from('欢迎回家',letter=>{
   const span=document.createElementNS(text.namespaceURI,'tspan');
   span.textContent=letter;span.style.opacity='0';text.append(span);return span;
  });
  root.append(screen);
  // Syllable onsets in terminal-welcome.wav, following the introductory “通过验证”.
  const cues=[1.28,1.49,1.70,1.94],duration=3.51;
  const voice=TerminalVoice.play('welcome');
  let shown=0;
  function sync(){
   const time=voice.currentTime;
   while(shown<cues.length&&time>=cues[shown])letters[shown++].style.opacity='1';
   if(voice.ended){finish();return}
   if(voice.error||voice.paused){
    // Keep the same cutscene timing when the browser cannot play the recording.
    for(let i=shown;i<cues.length;i++)later((cues[i]-time)*1000,()=>{letters[i].style.opacity='1'});
    later(Math.max(0,duration-time)*1000,finish);return;
   }
   later(25,sync);
  }
  later(25,sync);
 }
 const frames=[
  ['memory-000-street.png','我曾经也住在歪歪镇。那时候，我每天和街上的怪物们一起玩。'],
  ['memory-000-sunlight.png','那天的阳光太强了。我抬手去挡，手已经烧伤了，只能去诊所求助。'],
  ['memory-000-medicine.png','医生一次又一次递给我药剂。可每次照镜子，脸上的烧伤都还在。'],
  ['memory-000-dose-239.png','那只药瓶上有三个符号……2、3、9。我喝了下去。'],
  ['memory-000-project.png','医生又检查了一遍。他们发现我的能力消失了，互相看了一眼，笑了。他们收起我的病历，拿出了另一份计划。'],
  ['memory-000-mirror.png','他们把我带进地下实验室，反复检查我的能力有没有恢复。后来我在镜子里，已经看不到原来那对尖牙了。'],
  ['memory-000-terminal.png','能力永久抑制成功。人类化改造完成。开始清除原始记忆。']
 ];
 const newClinic='chapter2-art/independent-clinic.png',trialTown='chapter2-art/title-town-matte.png';
 const childPhoto=()=>GameState.flags.pharmacistGender==='female'?'chapter2-art/zero-child-female.png':'chapter2-art/zero-child-male.png';
 const adultPhoto=()=>GameState.flags.pharmacistGender==='female'?'ui-assets/pharmacist-female.png':'ui-assets/pharmacist-male.png';
 function warmNext(s){
  switch(s){
   case 'title':case 'enter':case 'case':PixelArt.warm('assets/polish16/aged-paper.png');break;
   case 'earlyPage':case 'sample':case 'samplePickup':PixelArt.warm(bottleArt);break;
   case 'identityForm':case 'badge':PixelArt.warm('art-revision/staff-credential.png',adultPhoto());break;
   case 'welcome':case 'desktop':PixelArt.warm(childPhoto(),adultPhoto(),'art-revision/guide-page.png');break;
   case 'faces':PixelArt.warm('art-revision/guide-page.png',frames[0][0]);break;
   case 'evidenceFlash':PixelArt.warm(frames[0][0]);break;
   case 'realization':case 'tomorrow':case 'arrivalThought':case 'returnAppointment':Chapter3.warmVisit(7);break;
   case 'lastAppointment':Chapter3.warmVisit(8);break;
   case 'careerMail':case 'investigation':Clinic.warmFor('mail');break;
   case 'doseReport':Clinic.warmFor('report');break;
   case 'endVitra':case 'vitraCard':PixelArt.warm('assets/chapter2/nox.png');break;
   case 'resign':case 'personnel':PixelArt.warm(newClinic);break;
  }
 }
 function render(state,a){
  const {root,go,bg,button,point,paper,hint,lines,later,save,nextVisit,departPatient}=a,s=state.step.slice(3);state.chapter4=true;state.evidence||=[];state.zeroTests||=[];
  const to=step=>go('c4-'+step),speak=(rows,next)=>lines(rows,'c4-'+next);
  const showPage=(content,...controls)=>OldAnalyzerUI.readPaper(root,content,controls);
  function departmentMail(title,html,continueStory){
   if(state.acknowledgedMail===s||state.line>0){continueStory();return}
   VisitAppointment.notify(s,{title,sender:'医疗管理部门',subject:'关于'+(s==='investigation'?'永久调适治疗结果的调查':'本次诊疗周期的工作评估'),html},()=>{
    state.acknowledgedMail=s;save();continueStory();
   });
  }
  function keep(key,next){collect(state,key);to(next)}
  function pageTurn(key,next,label){
   const turn=button(label,()=>keep(key,next));
   OldAnalyzerUI.readPaper(root,sheet(key),[],turn);
  }
  const clinic=['arrivalThought','personnel','visitsComplete','doseReport','tomorrow','returnAppointment','lastAppointment','endVitra','vitraCard','endNox','noxCard','career','careerMail','resign','inherit','investigation','revoked','final'].includes(s);bg(clinic?null:art);ClinicMap.hide();
  if(['case','experiment','samplePickup'].includes(s))ClinicMap.show({current:clinic?'clinic':'basement',discovered:{clinic:true,gallery:true,lab:true,basement:true},stairs:true});
  warmNext(s);
  switch(s){
   case 'title':root.classList.add('c4-black-end');SceneCurtain.title('第四章',()=>{}).then(()=>to('enter'));break;
   case 'enter':speak([['player','（桌上好像有什么东西，点开看看吧……）']],'case');break;
   case 'case':case 'experiment':{
    const report=s==='experiment';
    point(report?'翻开 000 号病历本中的实验报告':'查看 000 号早期病历',
     ...deskClues.book.rect,()=>to(report?'experimentPage':'earlyPage'),false);
    lightClue(root,deskClues.book);
    a.idle(5000,()=>hint(report?'翻开桌上的「000」病历本，查看实验报告。':'点击桌上标注“000”的旧病历。'));
    break;
   }
   case 'earlyPage':pageTurn('zero','sample','下一页');break;
   case 'caseLater':to('sample');break; // Checkpoints saved while the second page was open.
   case 'sample':{
    for(const key of ['zero','later'])if(!state.evidence.includes(key))collect(state,key);
    const turn=document.createElement('button');
    turn.type='button';turn.textContent='上一页';turn.dataset.direction='previous';
    const reader=OldAnalyzerUI.readPaper(root,sheet('later'),[],turn);
    const scroll=reader.querySelector('.c4-reading-scroll');
    turn.onclick=()=>{
     if(GameClock.paused)return;
     const toFirst=turn.dataset.direction==='previous';
     const page=sheet(toFirst?'zero':'later');page.tabIndex=0;scroll.replaceChildren(page);
     scroll.scrollTop=0;
     turn.dataset.direction=toFirst?'next':'previous';
     turn.title=toFirst?'下一页':'上一页';
     turn.setAttribute('aria-label',turn.title);
    };
    speak([['player','（这些符号……看上去很眼熟。）'],['player','（这不就是档案柜的密码……239。）'],['player','（2 号抑制、3 号舒缓、9 号冷却……239 居然是 000 号变成人类的药。）'],['player','（这还有一支药剂，是不是就是他最后用的？我去检测一下。不过新的药剂分析仪和旧的药剂分析仪好像不一样，我得都检测一下。）']],'samplePickup');break;
   }
   case 'samplePickup':
    point('查看桌上的历史留样',...deskClues.bottle.rect,()=>to('sampleDetail'),false);
    lightClue(root,deskClues.bottle);
    a.idle(5000,()=>hint('查看病历旁横放的旧药瓶。'));break;
   case 'sampleDetail':showPage(sampleCard(),button('收起',()=>{state.sampleCollected=true;to('tests')}));break;
   case 'tests':{
    const tests=[['old','旧药剂分析仪','testOld'],['modern','新药剂分析仪','testNew']];
    const controls=tests.map(([key,title,next])=>button(title+(state.zeroTests.includes(key)?' · 已检测':''),()=>to(next)));
    if(state.zeroTests.length===2)controls.push(button('对照两份报告',()=>to('discrepancy')));
    showPage(sampleCard(),...controls);break;
   }
   case 'testOld':case 'testNew':{
    const key=s==='testOld'?'old':'modern';
    const pending=showPage(analysisPanel(key));
    later(2500,()=>{pending.remove();showPage(sheet(key),button('收起',()=>{
     if(!state.zeroTests.includes(key))state.zeroTests.push(key);
     keep(key,'tests');
    }))});break;
   }
   case 'discrepancy':{
    showPage(compareSheets('modern','old'));
    speak([['player','（和刚刚收到的方案完全一样……）']],'mailRecall');break;
   }
   case 'mailRecall':{
    const mail=Chapter3.permanentMail();
    root.append(ComputerScene.mailMemory(mail));
    speak([['player','（原来所谓的新治疗，就是这里过去做过的实验。）'],['player','（原来所谓的和谐指数百分百，就是把怪物的所有原始能力都消灭掉！！）']],'experiment');break;
   }
   case 'experimentPage':{
    dossier(root,sheet('experiment'));
    speak([['player','（他们现在让我使用特别有效的新方案，原来就是为了把这种方法用在更多怪物身上，消除他们的能力。）'],['player','（这里好像还有一些资料……）']],'experimentFile');break;
   }
   case 'experimentFile':{
    const turn=button('下一页：零号信息采集表',()=>keep('experiment','identityForm'));
    dossier(root,sheet('experiment'),turn);break;
   }
   case 'identityForm':{
    const form=paper('<h1>000 号信息采集表</h1><dl class="c4-fields"><dt>姓名</dt><dd><span class="c4-redacted" aria-label="已涂黑">██████</span></dd><dt>编号</dt><dd>000</dd><dt>附件</dt><dd>身份转换记录、封存照片</dd></dl>');
    const turn=button('查看身份转换记录',()=>to('identity'));dossier(root,form,turn);
    a.idle(10000,()=>hint('这里还有一份身份转换资料，也许可以解释 000 号的去向。'));break;
   }
   case 'identity':
    collect(state,'experiment');keep('identity','badge');break;
   case 'badge':{
    if(state.badgeChecked){to('recognition');break}
    dossier(root,sheet('identity'));
    const thought={id:'ch3-'+state.round+'-c4-badge-0',speaker:'player',text:'（这不是我们诊所的工作人员编号吗？）'};
    NarrativeDialogue.hold(thought,{repeat:true});
    DialogueJournal.record(thought);
    break;
   }
   case 'recognition':{
    const rows=[['player',badgeReaction],['终端','持续识别到人员，请进行人脸识别。'],['终端','请靠近一点。'],['终端','请靠近一点。']];
    if(state.line===0){
     terminalView(root,'desk');
     const reader=document.querySelector('#inventory-reader');
     if(!reader.open||reader.dataset.type!=='staff-badge')Chapter1.badge();
     NarrativeDialogue.say({id:'ch3-'+state.round+'-c4-recognition-0',speaker:'player',text:rows[0][1]},{host:reader}).then(()=>{
      if(state.step==='c4-recognition'&&state.line===0)to('recoil');
     });
    }else{
     terminalView(root,state.line===1?'medium':state.line===2?'wake':'closer',true);
     speak(rows,'permission');
    }
    break;
   }
   case 'recoil':{
    const lens=terminalView(root,'desk'),reader=document.querySelector('#inventory-reader');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const thought={id:'ch3-'+state.round+'-c4-recognition-0',speaker:'player',text:badgeReaction};
    if(!reader.open)Chapter1.badge();
    // Timings start when the matched-number thought is fully visible.
    later(2450,()=>{
     if(reader.open&&reader.dataset.type==='staff-badge'&&!reduced){
      GameClock.animate(reader.querySelector('.staff-badge'),[{translate:'0 0',opacity:1},{translate:'0 12dvh',opacity:0}],{duration:240,fill:'forwards'});
     }
    });
    later(2690,()=>{
     NarrativeDialogue.hold(thought);
     if(reader.open&&reader.dataset.type==='staff-badge')InventoryUI.closeReader();
     InventoryUI.close();
    });
    later(3550,()=>{
     lens.dataset.distance='medium';
     if(!reduced)GameClock.animate(lens,[
      {translate:'0 0'},{translate:'-7px 5px'},{translate:'5px -4px'},{translate:'-3px 2px'},{translate:'0 0'}
     ],{duration:340,easing:'ease-out'});
    });
    later(3890,()=>lens.classList.add('terminal-powered'));
    later(4800,()=>go('c4-recognition',1));
    break;
   }
   case 'permission':{
    terminalView(root,'near',true);
    const field=document.createElement('div');field.className='c4-pressure';field.setAttribute('aria-hidden','true');root.append(field);
    const box=document.createElement('dialog');box.className='c4-camera';box.setAttribute('aria-labelledby','camera-title');
    box.innerHTML='<header><span class="camera-window-icon" aria-hidden="true"></span>Oddly Normal</header><div class="camera-request"><span class="camera-device" aria-hidden="true"></span><div><h1 id="camera-title">Oddly Normal 正在申请访问你的摄像头</h1><p>用于终端身份识别。</p></div></div><nav></nav>';
    let accepted=false;
    const yes=button('同意',()=>{
     if(accepted)return;accepted=true;
     if(box.open)box.close();
     state.cameraAllowed=true;to('welcome');
    },'camera-allow');
    const no=button('拒绝',deny,'camera-refuse');
    function impression(){
     const word=document.createElement('span');word.textContent='同意';
     word.style.cssText='left:'+Math.random()*94+'%;top:'+Math.random()*93+'%;font-size:'+(3+Math.random()*10)+'vmin';
     if(field.childElementCount>=48)field.firstChild.remove();field.append(word);
    }
    function deny(){
     if(no.disabled)return;
     no.disabled=true;state.cameraDenied=true;field.classList.add('denied');
     box.close();root.append(yes);box.remove();yes.classList.add('c4-demand');yes.focus();save();
     for(let i=0;i<6;i++)impression();
     function repeat(){if(!field.isConnected)return;impression();later(180,repeat)}
     later(180,repeat);
    }
    box.querySelector('nav').append(yes,no);root.append(box);box.show();yes.focus();
    if(state.cameraDenied)deny();break;
   }
   case 'scan':to('welcome');break;
   case 'welcome':welcomeScreen(root,later,()=>to('desktop'));break;
   case 'desktop':{
    const lens=terminalView(root,'desktop',true);
    lens.removeAttribute('aria-hidden');
    const box=document.createElement('div');box.className='c4-terminal-desktop';
    const folder=button('000 档案',()=>to('faces'),'c4-folder');
    folder.innerHTML='<img src="assets/records-folder.svg" alt="">000 档案';
    box.append(folder);lens.append(box);break;
   }
   case 'faces':{collect(state,'staff');save();const wrap=document.createElement('div');wrap.className='c4-faces';wrap.innerHTML='<figure><img alt="零号童年档案照"><figcaption>Patient #000 · 童年</figcaption></figure><figure class="current"><img alt="当前工作人员照片"><figcaption>STIN20213303 · 当前身份</figcaption></figure>';
    const [child,adult]=wrap.querySelectorAll('img');
    child.src=childPhoto();
    adult.src=adultPhoto();
    root.append(wrap);Promise.all([...wrap.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{if(state.step==='c4-faces')speak([['player','（！！！）'],['player','（怎么可能……这个人是我……吗？？）']],'evidenceFlash')});break}
   case 'evidenceFlash':{
    const shot=memoryShot(root),flash=document.createElement('div');flash.className='c4-flashback';shot.append(flash);
    const cut=content=>{flash.replaceChildren(content);memoryCut(shot)};
    const photo=(src,alt)=>{const img=new Image();img.src=src;img.alt=alt;return img};
    const marks=paper('<h1>239</h1>'+treatment239);
    const pair=document.createElement('div');pair.className='c4-comparison';pair.append(sheet('modern'),sheet('old'));
    const child=photo(childPhoto(),'零号童年档案照');
    const stamp=document.createElement('b');stamp.textContent='变成人类';
    cut(marks);
    later(740,()=>cut(photo('art-revision/guide-page.png','旧指南')));
    later(1480,()=>cut(pair));
    later(2320,()=>cut(sheet('zero')));
    later(3100,()=>cut(child));
    later(3600,()=>flash.append(stamp));
    later(4470,()=>{const adult=photo(adultPhoto(),'当前工作人员照片');adult.className='c4-flash-present';flash.append(adult)});
    later(5500,()=>to('memory'));break;
   }
   case 'memory':{
    const i=state.memoryIndex||0;
    if(i>=frames.length){state.memoryIndex=0;to('realization');break}
    const [src,text]=frames[i];bg(src);root.dataset.memoryFrame=i;
    const shot=memoryShot(root);memoryCut(shot);
    // Warm just the upcoming still while the current line is on screen.
    PixelArt.warm(frames[i+1]?.[0]||art);
    if(i===3){
     const slip=document.createElement('aside');slip.className='c4-memory-formula';
     slip.innerHTML='<strong>最终治疗（239）</strong>'+treatment239;shot.append(slip);
    }else if(i===4){
     const plan=document.createElement('aside');plan.className='c4-memory-formula c4-memory-plan';
     plan.innerHTML='<strong>Project Zero</strong><del>帮助怪物控制能力</del><span>永久消除怪物能力，实现人类化改造。</span>';shot.append(plan);
    }
    const entry={id:'ch3-'+state.round+'-c4-memory-'+i,speaker:i===6?'电脑记录':'回忆',text};
    (async()=>{
     await NarrativeDialogue.say(entry);if(state.step!=='c4-memory')return;
     await NarrativeDialogue.hide();
     await SceneCurtain.cover(()=>{state.memoryIndex=i+1;to('memory')});
    })();break;
   }
   case 'realization':{
    showPage(sheet('zero'));
    speak([['player','（我原来是只怪物。他们把我的能力和记忆消除了，把我登记成新的身份……然后让我用同样的方法治疗其他怪物。）'],['player','（他们重开这家诊所，是想让同样的事情发生在更多怪物身上。）'],['player','……'],['player','（我该怎么办？）']],'tomorrow');break;
   }
   case 'tomorrow':SceneCurtain.title('第二天',()=>{}).then(()=>to('arrivalThought'));break;
   case 'arrivalThought':speak([['player','（有人来复诊了……我先去工作吧……）']],'returnAppointment');break;
   case 'returnAppointment':VisitAppointment.deliver(7,()=>nextVisit(7));break;
   case 'lastAppointment':VisitAppointment.deliver(8,()=>nextVisit(8));break;
   case 'doseReport':ComputerScene.open('report');break;
   case 'visitsComplete':SceneCurtain.title('几天后',()=>{},{reveal:'fade'}).then(()=>to('endVitra'));break;
   case 'endVitra':{
    const end=results();if(!end){hint('尚有诊疗记录未完成，请返回存档继续接诊。');break}
    state.endings=end;save();
    const strong=FinalTreatment.stableCount(Chapter3.allSamples(),7)>=3;
    const texts=end.vitra==='recovered'?['公司终于让我重新参与项目了！',strong?'虽然有些时候我还是需要戴着护目镜，但现在至少知道怎么控制它了。':'虽然我的能力还没有完全恢复，有时候也还是需要戴着护目镜，但现在已经比以前好多了。','谢谢你帮助我控制能力！']:
     end.vitra==='permanent'?['我通过公司的安全评估了。','他们说，以后再也不用担心我把同事变成石头了。','不过……我的蛇再也没有动过。我以前还嫌它们太吵，现在倒是有点想念了。']:
     ['我通过公司的安全评估了。','他们说，我现在已经可以安全地继续工作了。','偶尔还能感觉到她们动一下，可再也不像以前那样活泼了。我以前还嫌它们太吵，现在倒是有点想念了。'];
    speak(texts.map(text=>['Vitra',text]),'vitraCard');break;
   }
   case 'vitraCard':case 'noxCard':{
    const end=state.endings||results(),vitra=s==='vitraCard',who=vitra?'vitra':'nox';
    const name=vitra?'Vitra':'Nox',outcome=end[who],good=outcome==='recovered';
    const title=vitra?(good?'完好无损':'最安全的员工'):(good?'自由穿行':'请走正门');
    async function proceed(){
     await departPatient();await SceneCurtain.title(name+' · '+title,()=>{},{reveal:'fade'});
     Chapter4Endings.record(who,end);
     if(inHistoryReplay&&state.replayEnding===who)JournalReplay.exit();else to(vitra?'endNox':'career');
    }
    proceed();
    break;
   }
   case 'endNox':{
    const end=state.endings||results(),n=new Image();n.src='assets/chapter2/nox.png';n.className='ch3-nox';n.alt='Nox';root.append(n);
    const strong=FinalTreatment.stableCount(Chapter3.allSamples(),8)>=3;
    if(end.nox==='recovered'){
     MachineActivity.react(n,'printer');
     speak([['Nox','以前每次听到机器声，我都会担心自己突然掉进地板里。'],['Nox',strong?'现在好多了！虽然偶尔还是会有点不舒服，但我已经能控制住了。':'现在好多了！虽然有时候还是会控制不住，穿墙也没有以前那么轻松，但至少我已经能慢慢控制自己的能力了。'],['Nox','看！这次可是我自己决定的！']],'noxCard');
    }else speak([['Nox','我昨天想穿过家里的墙，突然发现自己做不到了。'],['Nox',end.nox==='permanent'?'原来不会失控，也可能是因为根本没有能力了。':'以前总是担心自己会突然穿过去，现在想穿过去，反而做不到了。']],'noxCard');break;
   }
   case 'career':to(state.endings.career==='new'?'careerMail':'inherit');break;
   case 'careerMail':
    departmentMail('最终工作评估',
     '<p>本次诊疗周期已结束。</p><p>经审核，你未采用医疗管理部门推荐的永久调适方案。</p><p>现要求你继续执行现行诊疗标准，并在下一诊疗周期重新评估患者的能力调适情况。</p>',
     ()=>speak([['player','又是一样的要求……他们还是不满意。'],['player',['明明是想帮助他们，最后却让他们失去了那么多……我真的做对了吗？','如果当时能作出不同的选择，结果应该会更圆满吧？','可是，他们明明已经比以前好多了。'][Chapter4Endings.goodCount(state.endings)]]],'resign'));break;
   case 'resign':{
    showPage(compareSheets('staff','zero'));
    speak([['player','以前他们决定了我的一切，一直在操控我……'],['player','但现在，我可以自己决定要不要继续留在这里。']],'personnel');break;
   }
   case 'personnel':{
    const manage=paper('<h1>工作人员管理系统</h1><p>工作人员编号　STIN20213303</p>');
    showPage(manage,button('提交辞职申请',async()=>{
     if(manage.dataset.submitted)return;manage.dataset.submitted='true';
     if(!inHistoryReplay){state.resigned=true;save()}
     await SceneCurtain.title('辞职申请已提交',()=>{},{reveal:'fade'});to('newClinic');
    }));break;
   }
   case 'newClinic':{
    bg(newClinic);
    const p=paper('<h1>怪物能力诊所</h1><p>帮助每一位患者了解并控制自己的能力，根据他们的实际需要选择治疗方式。</p>');
    p.classList.add('c4-new-guide');root.append(p);
    const rows=[['？？？','请问，这里可以看诊吗？'],['player','当然，请进。']];
    const special=!state.legacyCareer&&Chapter4Endings.goodCount(state.endings)===0;
    if(special)PixelArt.warm(trialTown);
    if(special)rows.push(['？？？','您之前有治疗怪物的经验吗？'],['player','……有一点。']);
    speak(rows,special?'trialSign':'final');break;
   }
   case 'trialSign':{
    bg(trialTown);
    const sign=document.createElement('div');sign.className='c4-shop-sign';sign.innerHTML='<h1>怪物能力诊所</h1><p>试营业中</p>';root.append(sign);
    later(2600,()=>to('final'));break;
   }
   case 'inherit':SceneCurtain.title('几周后',()=>{},{reveal:'fade'}).then(()=>to('investigation'));break;
   case 'investigation':
    departmentMail('关于永久调适治疗结果的调查通知',
     '<p>近期复查发现，你负责的下列永久调适治疗记录出现不可逆的能力损伤及持续性身体异常。</p><p>'+state.endings.permanentRounds.map(n=>'第 '+n+' 轮 · '+(n===7?'Vitra':'Nox')).join('　／　')+'</p><p>经调查，相关药剂由你负责配制并确认给药。</p><p>按照诊疗管理规定，药剂师应对最终给药决定及患者后续治疗结果承担相应责任。</p><p>现决定撤销你的药剂师执业资格，并终止你在本诊所的工作。</p>',
     ()=>speak([['player','等等……'],['player','这不是他们批准的方案吗？']],'revoked'));break;
   case 'revoked':{const p=sheet('staff');p.insertAdjacentHTML('beforeend','<h2>工作状态：执业资格已撤销</h2>');showPage(p,button('继续',()=>to('final')));break}
   case 'final':{
    root.classList.add('c4-black-end');ClinicMap.hide();
    const end=state.endings||results();
    const trial=!state.legacyCareer&&end.career==='new'&&!Chapter4Endings.goodCount(end);
    const title=end.career==='revoked'?'零号的继承者':trial?'试营业':'新的开始';
    const card=document.createElement('div');card.className='c4-credits';
    card.innerHTML='<p>'+(trial?'特殊结局':'结局')+'</p><h1>'+title+'</h1>';root.append(card);
    later(2400,()=>{
     if(inHistoryReplay){JournalReplay.exit();return}
     const finish=()=>{if(Chapter4Endings.record('career',end))location.reload()};
     if(!trial||Chapter4Endings.achieved()){finish();return}
     const reward=button('',finish,'c4-reward');
     reward.innerHTML='<span>隐藏成就已解锁</span><strong>'+Chapter4Endings.achievement+'</strong><span>'+Chapter4Endings.description+'</span>';
     root.append(reward);reward.focus();
    });break;
   }
  }
 }
 const openEndings=()=>Chapter4Endings.open();
 async function crossWall(img,good){if(!img)return;img.style.animation='none';const x=Math.min(innerWidth*.32,470),frames=good?[{transform:'translateX(0)',opacity:1},{transform:'translateX('+x+'px)',opacity:1,offset:.4},{transform:'translateX('+(x+50)+'px)',opacity:0,offset:.52},{transform:'translateX(-240px)',opacity:0,offset:.64},{transform:'translateX(-170px)',opacity:1,offset:.78},{transform:'translateX(0)',opacity:1}]:[{transform:'translateX(0)'},{transform:'translateX('+x+'px)',offset:.55},{transform:'translateX('+(x-15)+'px)',offset:.66},{transform:'translateX('+(x-10)+'px)'}];const animation=GameClock.animate(img,frames,{duration:good?2200:1500,easing:'ease-in-out',fill:'forwards'});try{await animation.finished}catch{}animation.cancel();img.style.animation='';}
 return {render,basementArt:art,restoreItems,titleFor,results,openEndings,docs,crossWall,sampleCard};
})();

window.addEventListener('narrative:line',({detail})=>{
 const lens=document.querySelector('.terminal-approach');
 if(!lens||detail.role!=='终端')return;
 const first=detail.text.includes('持续识别');
 lens.dataset.distance=first?'wake':detail.id.endsWith('-2')?'closer':'near';
 // Leave two seconds after the recorded prompt. A manual advance cancels this page's turn.
 GameClock.setTimeout(()=>{
  const dialogue=document.querySelector('#dialogue');
  if(lens.isConnected&&Chapter3.step==='c4-recognition'&&dialogue.dataset.entry===detail.id&&NarrativeDialogue.active)NarrativeDialogue.next();
 },(first?3940:1440)+2000);
});
window.TerminalVoice=(()=>{let voice=null,resume=false;function stop(){voice?.pause();voice=null;resume=false}function play(key){stop();voice=new Audio('chapter2-art/terminal-'+key+'.wav');voice.volume=ChapterAudio.level('sfx')*.7;voice.play().catch(()=>{});return voice}window.addEventListener('narrative:line',e=>{stop();if(e.detail.role==='终端')play(e.detail.text.includes('持续识别')?'recognize':'closer')});window.addEventListener('game:pause',e=>{if(e.detail.paused){resume=!!voice&&!voice.paused;voice?.pause()}else if(resume){resume=false;voice?.play().catch(()=>{})}});window.addEventListener('volume:sfx',()=>{if(voice)voice.volume=ChapterAudio.level('sfx')*.7});window.addEventListener('pagehide',stop);return {play,stop};})();
;
/* chapter3.js */
const CLUTTER_BOUNDS={"clutter-basket": {"size": [142, 173], "box": [0, 0, 142, 173]}, "clutter-book": {"size": [137, 34], "box": [0, 0, 137, 34]}, "clutter-box": {"size": [104, 47], "box": [0, 0, 104, 47]}, "clutter-crate": {"size": [219, 176], "box": [0, 0, 219, 176]}, "clutter-scroll": {"size": [41, 48], "box": [0, 0, 41, 48]}, "floor-hatch": {"size": [1774, 887], "box": [139, 175, 1628, 761]}};
const ORIGINAL_CLUTTER={"crate": {"x": 1242, "y": 563, "width": 219, "height": 176}, "book": {"x": 1265, "y": 533, "width": 137, "height": 34}, "box": {"x": 1313, "y": 487, "width": 104, "height": 47}, "scroll": {"x": 1397, "y": 517, "width": 41, "height": 48}, "basket": {"x": 1387, "y": 579, "width": 142, "height": 173}};
window.Chapter3=(()=>{
 const key='crock.chapter3.story.v1',root=document.createElement('section');root.id='chapter-three';root.hidden=true;document.querySelector('#scene').append(root);
 let state,active=false,version=0,timers=[],busy=false;
 const initial=()=>({version:1,round:3,step:'title',line:0,records:[],intakes:[],newRead:false,oldRead:false,comparison:false,extended:false,removed:[],dialogueMoved:false,dialoguePosition:null});
 const clone=x=>JSON.parse(JSON.stringify(x));
 function compareGuides(){InventoryUI.read('两份调适指南',compare(),{type:'comparison',afterClose:()=>{state.comparison=true;go('comparisonThought')}})}
 const current=()=>ThirdChapterVisits[state.round];
 const record=n=>state?.records.find(r=>r.round===n);
 function saved(){
  const current=window.GameSaves?.latest();
  if(current?.payload.at.three)return {...current.payload.at.three,journal:current.payload.journal,draft:current.payload.at.bench};
  return null;
 }
 function legacySave(){try{const s=JSON.parse(StoryStorage.getItem(key));return s?.version===1&&ThirdChapterVisits[s.round]&&Array.isArray(s.records)?s:null}catch{return null}}
 function bookmark(){return clone({...state,first:GameState.sample,flags:GameState.flags,name:GameState.pharmacistName})}
 // 统一由 GameSaves 保存场景和制药进度，避免将整份历史写入第二个存档。
 function save(){if(active&&!GameState.restoring)window.dispatchEvent(new Event('chapter3:checkpoint'))}
 function cancel(){version++;for(const t of timers)GameClock.clearTimeout(t);timers=[];root.querySelectorAll('button').forEach(b=>b.disabled=true)}
 function later(ms,fn){const v=version;const id=GameClock.setTimeout(()=>{timers=timers.filter(t=>t!==id);if(active&&v===version)fn()},ms);timers.push(id)}
 function idle(ms,fn){const v=version;let t=0;const tick=()=>{if(v!==version)return;if(!document.hidden&&!GameClock.paused&&!NarrativeDialogue.active&&!InventoryUI.active&&!InventoryUI.readerActive&&!ComputerScene.active&&!Dispensary.active&&!StoryPrompt.active)t+=250;if(t>=ms)fn();else later(250,tick)};later(250,tick)}
 function go(step,line=0){cancel();state.step=step;state.line=line;save();render()}
 function button(text,fn,cls='ch2-button'){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=()=>{if(!GameClock.paused&&!busy&&!NarrativeDialogue.active)fn()};return b}
 function point(text,x,y,w,h,fn,glow=true){const b=button('',fn,'ch3-point'+(glow?' marked':''));b.setAttribute('aria-label',text);Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});root.append(b);
  const id=text.includes('电脑')||text.includes('病历')||text.includes('新邮件')?'computer':text.includes('配药柜')?'dispensary':text==='检测治疗留样'?'medicine_analyzer':null;
  const oldMachine=(x===54&&y===32),original=!root.classList.contains('has-scenery')&&id&&document.querySelector('#hotspots [data-aura-for="'+id+'"]');
  if(original){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),aura=original.cloneNode(true);svg.classList.add('ch2-aura');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');aura.removeAttribute('data-aura-for');aura.setAttribute('class','object-aura next-object');svg.append(aura);root.append(svg);if(!glow){svg.style.visibility='hidden';b.onpointerenter=b.onfocus=()=>svg.style.visibility='visible';b.onpointerleave=b.onblur=()=>svg.style.visibility='hidden'}}
  if(oldMachine){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('ch2-aura');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.innerHTML='<g class="object-aura next-object"><path fill="white" filter="url(#pixel-aura)" d="M900 491L899 454L914 382L926 367L976 367L978 346L988 340L988 326L1000 312L1060 312L1078 322L1081 341L1113 343L1113 360L1123 363L1123 376L1113 378L1113 412L1134 421L1134 493Z"/></g>';root.append(svg);b.classList.remove('marked');if(!glow){svg.style.visibility='hidden';b.onpointerenter=b.onfocus=()=>svg.style.visibility='visible';b.onpointerleave=b.onblur=()=>svg.style.visibility='hidden'}}
  return b}
 function hint(text){SceneTask.show(text)}
 function bg(src){root.style.setProperty('--third-art',src?'url("'+src+'")':'none');root.classList.toggle('has-scenery',!!src)}
 function actions(...buttons){const nav=document.createElement('nav');nav.className='ch3-actions';nav.append(...buttons);root.append(nav);return nav}
 function paper(html,cls=''){const p=document.createElement('article');p.className='ch3-paper '+cls;p.innerHTML=html;return p}
 function item(id,name,reader,icon='assets/report-icon.svg'){GameState.addItem({id,name,icon,inspect:reader})}
 const bottle={1:'green',2:'blue',3:'ease',4:'senses',5:'vitality',6:'restore',7:'heal',8:'adapt',9:'cool'};
 function bottleImg(id){return '<img src="assets/cabinet-bottles/'+bottle[id]+'.png" alt="'+MedicineRegisterData.rows[id-1].name+'">'}
 function allSamples(){return [GameState.sample,...(state?.records||[])].filter((r,i,a)=>r&&a.findIndex(x=>x?.round===r.round)===i).sort((a,b)=>a.round-b.round)}
 function restoreItems(){
  if(state.oldRead)item('third-old-report','旧分析仪扩展报告',()=>InventoryUI.read('旧分析仪扩展报告',oldReport()));
 }
 async function start({origin=null,checkpoint=null}={}){
  if(active)return;Chapter2.stop();active=true;Clinic.prepare();
  state={...initial(),...(checkpoint||{})};
  delete state.journal;delete state.draft;
  if(state.step==='complete'){state.step='c4-title';state.chapter4=true;state.dialogueMoved=true}
  state.records=state.records.map(r=>Object.freeze({...r,formula:Object.freeze((r.formula||[]).map(x=>Object.freeze({...x})))}));
  if(!inHistoryReplay&&checkpoint){
   if(state.step==='c4-permission')state.cameraDenied=false;
   if(state.step==='c4-welcome'||state.step==='c4-scan')state.step='c4-desktop';
  }
  if(origin?.dose&&!record(2))state.records.push(origin.dose);
  if(checkpoint?.first&&!GameState.sample)GameState.recordFirstDose(checkpoint.first);
  Object.assign(GameState.flags,{introComplete:true,basicRead:true,registerRead:true,guideCollected:true,registerCollected:true,oldGuideCollected:true,labRecipes:true,undergroundOpen:!!state.dialogueMoved},checkpoint?.flags||{}, {extendedRecipes:state.extended});
  GameState.pharmacistName=GameState.flags.registeredName||checkpoint?.name||GameState.pharmacistName||'药剂师';
  if(state.needsPlayerName){
   await NameEntry.open();
   delete state.needsPlayerName;
  }
  document.querySelector('#title-screen').hidden=true;document.querySelector('#scene-curtain').hidden=true;document.querySelector('main').inert=false;InventoryUI.fade(1,0);
  document.body.classList.add('in-chapter-three');GameState.setStage('chapter3');Chapter1.collectManual();Chapter1.collectOld();Chapter1.collectGuide();restoreItems();window.Chapter4?.restoreItems(state);
  Dispensary.configureRound(state.round,current(),checkpoint?.draft);
  if(state.step==='dose'&&state.round>=7&&record(state.round))state.step='c4-doseReport';
  else if(state.step==='dose'&&!checkpoint?.draft?.pending)state.step='brew';
  if(!checkpoint)GameSaves.chapterEntry(3);save();render();
 }
 async function lines(rows,next){const v=version,stage=state.step;busy=true;
  for(;state.line<rows.length;state.line++){if(v!==version)return;save();const [speaker,text]=rows[state.line];if(speaker==='Vitra'){state.mood=PatientEmotion.mood(text);await Encounter.pose(state.mood)}if(speaker==='Nox'){await PatientEmotion.nox(root.querySelector('.ch3-nox'),text);if([6,8].includes(state.round)&&stage==='arrival'&&state.line===1)MachineActivity.react(root.querySelector('.ch3-nox'),'analyzer')}if(stage==='c4-endNox'&&((state.endings?.nox==='recovered'&&state.line===2)||(state.endings?.nox!=='recovered'&&state.line===1)))await Chapter4.crossWall(root.querySelector('.ch3-nox'),state.endings.nox==='recovered');if(speaker==='Vitra'&&text.includes('嘶嘶'))ClinicFoley.play('hiss',.35);await NarrativeDialogue.say({id:'ch3-'+state.round+'-'+stage+'-'+state.line,speaker,text});}
  await NarrativeDialogue.hide();if(v!==version)return;
  if(stage==='treated'&&state.round>=7){
   const scheme=root.dataset.treatment,positive=root.dataset.stability==='steady';
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(state.round===7){
    await Encounter.pose(scheme==='permanent'||!positive?'sad':scheme==='stabilizer'?'happy':'neutral');
    await GameClock.wait(reduced?250:950);
   }else{
    const ghost=root.querySelector('.ch3-nox');
    if(scheme==='permanent')await Chapter4.crossWall(ghost,false);
    else if(ghost){
     const opacity=positive?(scheme==='stabilizer'?1:.84):.56;
     const effect=GameClock.animate(ghost,[{opacity:.95},{opacity:.45},{opacity}],{duration:reduced?1:800,fill:'forwards'});
     try{await effect.finished}finally{ghost.style.opacity=String(opacity);effect.cancel()}
    }
   }
   if(v!==version)return;
  }
  if(next==='leave'||['c4-vitraCard','c4-noxCard'].includes(next)||(stage==='treated'&&state.round!==3))await departPatient();busy=false;if(v===version)go(next);
 }
 function intro(){const visit=current(),previous=visit.previous===1?GameState.sample:record(visit.previous),bad=previous?.medicine==='suppressant';return [[visit.name,visit.intro[0][bad?1:0]],...visit.intro.slice(1)]}
 async function departPatient(){const n=root.querySelector('.ch3-nox');if(n){await SceneMotion.exit(n,()=>n.remove())}else await Encounter.leave();state.mood=null}
 const noxArt=round=>round===4?'chapter2-art/nox-wound.png':'assets/chapter2/nox.png';
 function arrivalMood(round){
  const previous=ThirdChapterVisits[round].previous;
  return (previous===1?GameState.sample:record(previous))?.medicine==='suppressant'?'sad':'worried';
 }
 function warmVisit(round){
  if(ThirdChapterVisits[round].name==='Vitra')Encounter.warmPose(arrivalMood(round));
  else PixelArt.warm(noxArt(round));
 }
 function showPatient(existing){if(current().name==='Vitra'){Encounter.pose(state.mood||arrivalMood(state.round));return}Encounter.leave();const n=existing||new Image();if(!existing)n.src=noxArt(state.round);n.className='ch3-nox';n.alt='Nox';root.append(n)}

 function report(){
  const visit=current(),dose=record(state.round),prior=allSamples().filter(x=>x.patient===visit.name&&x.round<state.round),sections=[];
  if(prior.length)sections.push({title:'既往诊疗记录',text:prior.map(x=>VisitRecords.ordinal(x.round)+' · '+VisitRecords.dates[x.round]+' · '+(x.medicine==='stabilizer'?'稳定':'抑制')+' · 和谐指数 '+x.harmony).join('\n')});
  if(dose){sections.push({title:'处方',text:dose.formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ')},{title:'官方和谐指数',text:'和谐指数 '+dose.harmony+' / 100。'+(dose.round>=7?FinalTreatment.evaluation(dose):dose.medicine==='stabilizer'?'能力波动预计改善。':'能力强度预计进一步降低。')})}
  const [species,followup]=visit.kind.split(' · ');
  const p=PatientReport.visit({name:visit.name,species,portrait:visit.portrait,time:VisitRecords.dates[state.round],timeLabel:'日期',symptoms:visit.symptoms.join('；')+'。',sections});
  if(!state.intakes.includes(state.round)){state.intakes.push(state.round);PatientReport.typeSymptoms(p.querySelector('.symptoms-line'));save()}
  return p;
 }
 function give(dose){if(!active||state.step!=='dose'||record(state.round)||dose.round!==state.round||dose.patient!==current().name)return false;if(state.round>=7){const scheme=FinalTreatment.classify(state.round,dose.formula);if(!scheme||dose.medicine!==(scheme==='stabilizer'?'stabilizer':'suppressant')||dose.harmony!==FinalTreatment.score(state.round,scheme)||!(dose.sealed??dose.cooled)||!dose.filtered||!['完成','跳'].includes(dose.heat))return false;state.records.push(Object.freeze({...dose,scheme,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));restoreItems();go('c4-doseReport');return true}const cfg=ThirdChapterConfig[state.round],base=dose.medicine==='stabilizer'?1:dose.medicine==='suppressant'?2:0,required=[base,...cfg.aux],doses=[0,3,3,2,1,3,4,2,2,1];
  if(!base||dose.formula.length!==required.length||new Set(dose.formula.map(x=>x.id)).size!==required.length||!required.every(id=>dose.formula.some(t=>t.id===id&&t.ml===doses[id]))||dose.harmony!==cfg.harmony[base-1]||!(dose.sealed??dose.cooled)||!['完成','跳'].includes(dose.heat)||(state.round>=5&&!dose.filtered))return false;
  state.records.push(Object.freeze({...dose,formula:Object.freeze(dose.formula.map(t=>Object.freeze({...t})))}));GameState.treatmentRecords[current().name]=state.records.filter(x=>x.patient===current().name);restoreItems();go('treated');return true;
 }
 function oldReport(){const stable=record(3)?.medicine==='stabilizer';const p=paper('<header><h1>药剂检测报告</h1><p>旧分析仪 · '+VisitRecords.sampleLabel(3)+'</p></header><section><h2>和谐指数 '+(stable?88:48)+'</h2><p>'+(stable?'能力控制改善，未见新增机能损伤风险。':'能力减弱，但自主控制未改善；存在进一步视力衰退风险。')+'</p></section><section><h2>配方成分</h2><p>'+record(3).formula.map(t=>MedicineRegisterData.rows[t.id-1].name+' '+t.ml+' mL').join(' ＋ ')+'</p></section>');p.classList.add('assay-result');return p}
 function recipePage(){return paper('<header><h1>辅助原料配方</h1></header><section class="new-recipe">'+bottleImg(7)+'<h2>♡ 治愈</h2><strong>2 mL</strong></section><section class="new-recipe">'+bottleImg(9)+'<h2>❄ 冷却</h2><strong>1 mL</strong></section><section><h2>四原料制药</h2><p>融合 → 过滤 → 加热 → 装瓶 → 封装</p><p>四种及以上原料，融合后须经过滤网，再进行加热、装瓶和封装。</p></section>')}
 function compare(){const wrap=document.createElement('div');wrap.className='guide-comparison';const newGuide=paper('<h1>现行调适指南</h1>'+WorkGuide.html);newGuide.innerHTML=newGuide.innerHTML.replace('减少特殊能力对社会环境的影响','<mark>减少特殊能力对社会环境的影响</mark>');const old=paper('<h1>治疗指南</h1><h2>治疗目的</h2><p class=guide-purpose><strong><mark>帮助患者安全控制能力，改善身体状况</mark>，减少能力失控。</strong></p><h2>配方附页</h2><section class="new-recipe">'+bottleImg(8)+'<h3>适应</h3><strong>2 mL</strong></section><p>8 号 · 辅助原料</p><p>配制方法　加热 → 装瓶 → 封装</p>');newGuide.querySelector('.guide-intro').classList.add('guide-purpose');wrap.append(newGuide,old);return wrap}
 function computerWindow(title){const w=OldAnalyzerUI.create({title,view:state.step,home:state.step==='oldTesting'?null:()=>go('oldHome'),close:state.step==='oldTesting'?null:()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')});root.append(w);return w.querySelector('.terminal-body')}
 function terminalPage(page,primary){
  const controls=[primary];
  if(primary.textContent!=='返回主面板')controls.push(button('主面板',()=>go('oldHome')));
  controls.push(button('关闭设备',()=>go(state.permission?'floor':state.round>=6?'archiveLab':'oldLab')));
  OldAnalyzerUI.readPaper(root,page,controls);
 }
 function analyzerHome(){
  const b=computerWindow('主面板'),grid=document.createElement('div');grid.className='instrument-modules';
  for(const module of [
   {type:'sample',title:'留样检测',description:'读取药剂成分与身体机能反应',locked:!record(3),onClick:()=>go('oldSelect')},
   {type:'recipes',title:'配方资料',description:state.comparison?'辅助原料与制药工艺':'核对治疗指南后开放',locked:!state.comparison,onClick:()=>go('document')},
   {type:'archives',title:'历史研究档案',description:state.round>=6?'研究记录与封存资料':'尚无调阅任务',locked:state.round<6,onClick:()=>go('archives')},
   {type:'maintenance',title:'设备维护记录',description:state.round>=6?'调阅申请与档案转移':'尚无调阅任务',locked:state.round<6,onClick:()=>go('transferRecord')}
  ])grid.append(OldAnalyzerUI.module(module));b.append(grid);
 }
 function mapOptions(current){
  const basement=!!GameState.flags.undergroundOpen;
  return {current,discovered:{clinic:true,gallery:true,lab:true,basement},stairs:basement||!!state.permission||['permission','floor','passageStatus'].includes(state.step)};
 }
 function enterBasement(){
  if(state.chapter4)return;
  state.dialogueMoved=true;state.chapter4=true;GameState.flags.undergroundOpen=true;
  go('c4-title');GameSaves.chapterEntry(4);
 }
 function map(next){ClinicMap.show({...mapOptions('clinic'),travel:()=>go(next)})}
 async function nextVisit(n){busy=true;await SceneCurtain.cover(()=>{state.round=n;state.mood=null;state.step='arrival';state.line=0;Dispensary.configureRound(n,current());save();render({deferArrival:true})});if(active&&state.round===n&&state.step==='arrival')lines(intro(),n===5?'medical':'observe')}
 const labArt='chapter2-art/lab-clutter-v6.png',floorArt='chapter2-art/floor-cleared-v4.png';
 function warmNext(step){
  switch(step){
   case 'title':warmVisit(state.round);break;
   case 'missingBody':case 'toLab':case 'mailThought':case 'archiveMap':PixelArt.warm(labArt);break;
   case 'difference':case 'compare':PixelArt.warm('art-revision/guide-page.png','assets/polish16/aged-paper.png');break;
   case 'recipes':case 'returnClinic':warmVisit(4);break;
   case 'days':if(state.round===4)warmVisit(5);else Clinic.warmFor('mail');break;
   case 'vitraAppointment':warmVisit(5);break;
   case 'appointment':warmVisit(6);break;
   case 'transferRecord':case 'permission':case 'passageStatus':
    PixelArt.warm(floorArt,...Object.keys(CLUTTER_BOUNDS).map(id=>'chapter2-art/'+id+'.png'));break;
   case 'floor':PixelArt.warm(Chapter4.basementArt);break;
   default:Clinic.warmFor(step);
  }
 }
 function render({deferArrival=false}={}){
  if(NarrativeDialogue.held)NarrativeDialogue.hide();
  const task=document.querySelector('#scene-task');task?.style.removeProperty('top');task?.style.removeProperty('bottom');
  VisitAppointment.clear();const v=++version;timers.forEach(t=>GameClock.clearTimeout(t));timers=[];const existingNox=root.querySelector('.ch3-nox');root.replaceChildren();root.classList.remove('light-reaction','c4-black-end');root.hidden=false;root.dataset.step=state.step;delete root.dataset.memoryFrame;delete root.dataset.treatment;delete root.dataset.stability;busy=false;SceneTask.hide();window.ClinicMap?.hide();bg(null);
  window.dispatchEvent(new Event('chapter:audio-mode'));
  if(state.step.startsWith('c4-')){Chapter4.render(state,{root,go,bg,button,point,actions,paper,hint,lines,linesInline,later,idle,save,nextVisit,departPatient,showPatient});return}
  const s=state.step,clinic=['title','arrival','observe','medical','brew','dose','treated','question','leave','reviewNew','missingBody','toLab','appointment','vitraAppointment','days','mail','mailThought'].includes(s);
  if(['observe','medical','brew','reviewNew','mail'].includes(s))ClinicMap.show(mapOptions('clinic'));
  if(clinic&&['arrival','observe','medical','brew','dose','treated','question'].includes(s))showPatient(existingNox);else Encounter.leave();
  warmNext(s);
  if(!clinic&&s!=='archiveMap')bg(['floor','passageStatus'].includes(s)?floorArt:labArt);
  if(['medical','brew','reviewNew','toLab','mail','appointment'].includes(s))point('检测治疗留样',20,32,20,13,()=>AnalyzerScene.open(),false);
  switch(s){
   case 'title':SceneCurtain.title('第三章',()=>{state.step='arrival';state.line=0;save();render({deferArrival:true})}).then(()=>{if(active&&state.step==='arrival')lines(intro(),state.round===5?'medical':'observe')});break;
   case 'arrival':if(deferArrival)busy=true;else lines(intro(),state.round===5?'medical':'observe');break;
   case 'observe':if(state.round===4){point('查看 Nox 的伤口',48,47,10,14,()=>WoundView.open(()=>go('medical')),true);idle(2200,()=>hint('点击 Nox 身体右下方的伤口，放大查看。'))}else{point('打开电脑',13,55,23,29,()=>ComputerScene.open());idle(2200,()=>hint('点击电脑，记录本次症状。'))}break;
   case 'medical':point('打开电脑',13,55,23,29,()=>ComputerScene.open());idle(2200,()=>hint('点击电脑，记录本次症状。'));break;
   case 'brew':point('打开配药柜',4,11,15,40,()=>Dispensary.open());point('查看电脑病历',13,55,23,29,()=>ComputerScene.open(),false);idle(2200,()=>hint('根据病症和药剂手册，在配药柜中完成配药。'));break;
   case 'dose':break;
   case 'treated':{
    const dose=record(state.round);
    if(state.round>=7){
     const scheme=FinalTreatment.classify(state.round,dose.formula);
     const rows=[...current()[{stabilizer:'stable',suppressant:'ordinary',permanent:'suppress'}[scheme]]];
     const stable=FinalTreatment.stableCount(allSamples(),state.round);
     if(scheme==='stabilizer'&&stable===1)rows.push(['player',state.round===7?'这次能缓解不适，但先前衰退的能力还没有恢复。':'身体稳定了一些，但之前衰退的能力还需要继续观察。']);
     root.dataset.treatment=scheme;root.dataset.stability=stable>=2?'steady':'faint';
     lines(rows,state.round===7?'c4-lastAppointment':'c4-visitsComplete');break
    }
    let rows=dose.medicine==='stabilizer'?current().stable:current().suppress;
    if(state.round===5)rows=[...rows,['player','对于上次你提出的问题，我现在暂时没法给你一个确切的回复，我还需要一些时间去研究……'],['Vitra','好的吧……']];
    lines(rows,state.round===3?'question':state.round===4?'days':state.round===5?'appointment':'days');break}
   case 'question':{lines([['Vitra','对了，药剂师，我一直想问……这个和谐指数到底是根据什么计算出来的？它真的能说明我的身体有好转吗？'],['player','检测需要一些时间，下次复诊时如果出了结果我会告诉你。']],'leave');break}
   case 'leave':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊开的抑制剂让她通过了公司的评估，可小蛇的精神和她的视力反而变差了。分数高，就等于身体好转吗？':'初诊开的稳定剂让她能控制一些石化反应，却没能通过公司的评估。身体的变化，似乎没有完整地反映在这个分数里。'],
    ['player','先打开电脑，把她初诊和这次复诊的病历放在一起核对：药底、官方和谐指数，以及她自己说的身体变化。']],'reviewNew');break;
   case 'reviewNew':point('查看 Vitra 完整病历',13,55,23,29,()=>ComputerScene.open());idle(700,()=>hint('打开电脑中的病历，点击左下角 Vitra 第一次就诊病历，查阅之前的治疗记录。'));break;
   case 'missingBody':lines([
    ['player',GameState.sample?.medicine==='suppressant'?'初诊病历给抑制剂的评价很高，但她这次说身体不舒服。报告只写了能力强度降低，没有说明视力和身体机能的代价。':'初诊病历里稳定剂的分数不高，可她已经能控制一部分能力。报告为什么只评价能力变化，却没有单独记录身体有没有好转？'],
    ['player','现行的和谐指数，会不会更看重能力对外界的影响，而不是患者本人的健康？只看分数，恐怕还不能决定下一次该怎么用药。'],
    ['player','旧研究记录提过身体机能检测。我把这次复诊的同一份留样交给旧分析仪，配方不变，只换检测设备，再对比两边的报告。']],'toLab');break;
   case 'toLab':map('oldLab');idle(2000,()=>hint('点击左上角地图，前往隐藏研究室检测同一份样本。'));break;
   case 'oldLab':ClinicMap.show({...mapOptions('lab'),travel:()=>go('oldLab'),back:()=>go('toLab')});point('检测'+VisitRecords.sampleLabel(3),54,32,15,23,()=>go('oldHome'));idle(1600,()=>hint('点击旧分析仪，检测「'+VisitRecords.sampleLabel(3)+'」。'));break;
   case 'oldHome':case 'folder':analyzerHome();break;
   case 'oldSelect':{const b=computerWindow('旧药剂分析仪');b.innerHTML='<div class=sample-chamber><img src=assets/chapter2/compound-bottle.png alt=Vitra留样></div><div><h2>'+VisitRecords.sampleLabel(3)+'</h2><p>配方成分已载入</p></div>';b.append(button('开始检测',()=>{go('oldTesting')}));break}
   case 'oldTesting':{const b=computerWindow('样本检测中');b.innerHTML='<div class="sample-chamber scanning"><img src=assets/chapter2/compound-bottle.png alt=正在检测留样><i></i></div><p>正在分析身体机能反应……</p>';ClinicAudio.printer();later(1800,()=>go('oldResult'));break}
   case 'oldResult':{terminalPage(oldReport(),button('保存检测报告',()=>{const read=state.oldRead;state.oldRead=true;restoreItems();go(read?'oldHome':'difference')}));break}
   case 'difference':lines([['player','同一份样本，怎么会得到完全不同的结果？'],['player','两台设备对药剂的评价正好相反……这个的评判标准到底是什么……']],'compare');break;
   case 'compare':{hint('打开左下角背包中的两份调适指南，核对其治疗目标。');break}
   case 'comparisonThought':lines([['player','两份指南的治疗目标不同：现行标准强调减少能力对外界的影响，旧标准还关注患者自己的控制和身体状况。难怪同一份留样会得到相反的评价……'],['player','旧分析仪的主面板里还有“配方资料”。回去看看，或许有改善这些身体症状的办法。']],'oldHome');break;
   case 'document':{const b=computerWindow('配方资料');b.append(button('辅助原料配方',()=>go('recipes')));break}
   case 'recipes':case 'recipeThought':case 'collect':{
    terminalPage(recipePage(),button(state.extended?'返回主面板':'收录至药方',()=>{
     if(state.extended){go('oldHome');return}
     if(!state.oldRead||!state.newRead||!state.comparison){go('oldHome');return}
     state.extended=true;GameState.flags.extendedRecipes=true;restoreItems();Chapter1.collectManual();
     DialogueJournal.action('将治愈、冷却配方收录至药方。','ch3-collect-recipes');
     ClinicAudio.unlock();go('returnClinic');ItemNotice.show('治愈与冷却已收录至药方。收到一封新邮件。');
    }));
    break;
   }
   case 'returnClinic':VisitAppointment.deliver(4,()=>nextVisit(4));break;
   case 'days':SceneCurtain.title('几天后',()=>state.round===4?go('vitraAppointment'):go('mail'));break;
   case 'vitraAppointment':VisitAppointment.deliver(5,()=>nextVisit(5));break;
   case 'appointment':VisitAppointment.deliver(6,()=>nextVisit(6));break;
   case 'mail':
    VisitAppointment.notify('permanent',permanentMail(),()=>{state.mailRead=true;go('mailThought')});
    break;
   case 'mailThought':lines([['player','重新启用？也就是说，这种治疗方法以前就已经使用过了？'],['player','之前发现的零号计划，研究目标也是消除怪物能力……这两件事会不会有什么联系？']],'archiveMap');break;
   case 'archiveMap':bg(null);map('archiveLab');hint('点击左上角地图，前往隐藏研究室查阅历史实验记录。');break;
   case 'archiveLab':ClinicMap.show({...mapOptions('lab'),travel:()=>go('archiveLab'),back:()=>go('archiveMap')});point('查看旧分析仪历史记录',54,32,15,23,()=>go('oldHome'));break;
   case 'archives':{const b=computerWindow('历史研究档案');for(const [name,moved] of [['01　能力控制治疗',false],['02　抑制药剂反应记录',false],['03　Project Zero',true],['04　治疗对象病历',true]])b.append(button(name+'　'+(moved?'原始档案已转移':'已归档'),()=>{if(moved){state.triedArchive=true;go('transferred')}else ItemNotice.show('已归档')}));b.append(button('设备维护与档案转移记录',()=>go('transferRecord')));break}
   case 'transferred':{const b=computerWindow('原始档案已转移');b.innerHTML='<p>原始档案已转移至封存区，本设备无法读取。</p>';b.append(button('设备维护与档案转移记录',()=>go('transferRecord')));if(!state.transferThought){state.transferThought=true;linesInline([['player','为什么这两份档案被转移了？哪有还有封存区？']],()=>idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']])))}else idle(10000,()=>linesInline([['player','既然档案被转移过，应该会留下相关记录吧。']]));break}
   case 'transferRecord':{const b=computerWindow('设备维护与档案转移记录');b.innerHTML='<p>研究项目终止后，Project Zero的原始数据及病历已停止电子调阅，相关纸质档案仍保存在本研究室的地下诊疗室。</p><p>如需查阅原始资料，请在本设备中申请调阅。</p>';b.append(button('申请调阅',()=>{if(!state.extended)return;state.permission=true;go('permission')}));linesInline([['player','这里居然还有一个地下空间……那些被封存的实验记录肯定就在那里了吧。']]);break}
   case 'permission':{const b=computerWindow('调阅申请已确认');b.innerHTML='<p>地下通道正在开启……</p>';ClinicFoley.play('reel',.38);later(700,()=>ClinicFoley.play('wood-door',.75));later(1600,()=>{b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';b.append(button('关闭旧分析仪',()=>go('floor')));linesInline([['player','什么声音？']])});break}
   case 'floor':floorPuzzle();break;
   case 'passageStatus':{const b=computerWindow('通道状态');b.innerHTML='<p>地下通道已开启，通行权限正常。</p>';b.append(button('返回研究室',()=>go('floor')));linesInline([['player','入口已经打开了，通行权限也没有问题……']]);break}

  }
 }
 async function linesInline(rows,after,{keep=false}={}){const v=version;busy=true;for(const [speaker,text] of rows){await NarrativeDialogue.say({id:'ch3-'+state.step+'-note-'+rows.indexOf(rows.find(x=>x[1]===text)),speaker,text});if(v!==version)return}if(!keep)await NarrativeDialogue.hide();busy=false;after?.()}
 function openMail(){state.mailRead=true;save();return permanentMail()}
 function permanentMail(){
  return {title:'关于重新启用永久调适方案的通知',sender:'医疗管理部门',subject:'关于重新启用永久调适方案',html:'<p>经医疗管理部门审核，诊所将于下一阶段重新启用永久调适方案。该方案已通过早期临床实验验证，是一种<strong class="permanent-claim">非常有效且通用的调适配方</strong>。</p><p>本次正式下发核心配方：</p><div class="mail-formula">'+[2,3,9].map(id=>'<div>'+bottleImg(id)+'<span>'+MedicineRegisterData.rows[id-1].symbol+' '+id+' 号 '+MedicineRegisterData.rows[id-1].name+'</span><strong>'+({2:3,3:2,9:1}[id])+' mL</strong></div>').join('')+'</div><p>另配两种针对患者症状的辅助原料。下一阶段使用五种原料，经管道融合、过滤、加热、装瓶及封装后制成。</p>'};
 }
 function floorPuzzle(){
  const floorVersion=version,card=document.querySelector('#dialogue');
  const pieces=[
   {id:'rearcrate',art:'crate',name:'后排木箱',x:1240,y:590,z:3},
   {id:'crate',name:'大木箱',dx:0,dy:-.80,w:.82,z:6},
   {id:'book',name:'旧书',dx:.04,dy:-.98,w:.57,z:7},
   {id:'box',name:'收纳盒',dx:.22,dy:-1.23,w:.43,z:8},
   {id:'scroll',name:'卷纸',dx:.65,dy:-1.03,w:.16,z:9},
   {id:'basket',name:'卷纸篮',dx:.73,dy:-.62,w:.52,z:10}
  ];
  if(state.clutterVersion!==6){state.removed=[];state.dialoguePosition=null;state.clutterVersion=6;state.floorIntroduced=false;state.floorThought=null;save()}
  bg(floorArt);
  let baseLayout=null,clearTimer=false,ready=false,disposed=false;
  const cleared=()=>pieces.every(p=>state.removed.includes(p.id));
  const entrance=button('',()=>{
   if(!cleared()||overlap())return;
   entrance.disabled=true;enterBasement();
  },'floor-hatch');entrance.setAttribute('aria-label','通往地下诊疗室的入口');root.append(entrance);entrance.hidden=!cleared();
  const metrics=CLUTTER_BOUNDS;
  function sprite(el,id){const {size:[iw,ih],box:[x,y,x1,y1]}=metrics[id],img=new Image();img.src='chapter2-art/'+id+'.png';img.alt='';Object.assign(img.style,{width:iw/(x1-x)*100+'%',height:ih/(y1-y)*100+'%',left:-x/(x1-x)*100+'%',top:-y/(y1-y)*100+'%'});el.append(img);return (y1-y)/(x1-x)}
  const hatchRatio=sprite(entrance,'floor-hatch');
  const objects=pieces.filter(p=>!state.removed.includes(p.id)).map(p=>{const el=button('',()=>{},'floor-clutter');el.dataset.clutter=p.id;el.setAttribute('aria-label','移开'+p.name);el.style.zIndex=p.z;const ratio=sprite(el,'clutter-'+(p.art||p.id));root.append(el);drag(el,false,()=>{const a=el.getBoundingClientRect(),b=entrance.getBoundingClientRect();if(intersects(a,b))return;state.removed.push(p.id);el.remove();save();unlock()});return {el,p,ratio}});
  function intersects(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}
  function overlap(){return intersects(card.getBoundingClientRect(),entrance.getBoundingClientRect())}
  function layout(){
   if(disposed||!ready)return;
   const r=root.getBoundingClientRect(),c=card.getBoundingClientRect();
   // Record the normal, unchanged dialogue location. The hatch moves closer to it.
   if(!baseLayout)baseLayout={right:c.right,top:c.top};
   // Entrance sits entirely on the floor, with a clear gap from the cabinet feet.
   const w=r.width*250/1664,h=w*hatchRatio,left=r.width*1230/1664,top=r.height*785/936;
   Object.assign(entrance.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
   objects.forEach(({el,p,ratio})=>{if(el.dataset.moved)return;const q=ORIGINAL_CLUTTER[p.art||p.id];Object.assign(el.style,{left:(p.x??q.x-36)/1664*100+'%',top:(p.y??q.y+135)/936*100+'%',width:q.width/1664*100+'%',height:q.height/936*100+'%'})});
  }
  function unlock(){
   entrance.hidden=!cleared();card.dataset.movable=String(cleared());card.tabIndex=cleared()?0:-1;
   if(!cleared()||clearTimer)return;clearTimer=true;
   // Count only active, unobstructed play time AFTER the last object is removed.
   idle(20000,()=>{if(!overlap())return;card.dataset.nudged='true';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)GameClock.animate(card,[{translate:'0 0'},{translate:'-1px 0'},{translate:'1px 0'},{translate:'0 0'}],{duration:340,easing:'ease-in-out'});});
  }
  function drag(el,dialogue,done){let grab=null;
   el.onpointerdown=e=>{if(e.button!==0||GameClock.paused||NarrativeDialogue.active||(dialogue&&!cleared()))return;e.preventDefault();const a=el.getBoundingClientRect(),r=dialogue?{left:0,top:0}:root.getBoundingClientRect();grab={x:e.clientX,y:e.clientY,left:a.left-r.left,top:a.top-r.top,moved:false};el.setPointerCapture(e.pointerId)};
   el.onpointermove=e=>{if(!grab||GameClock.paused)return;const width=dialogue?innerWidth:root.clientWidth,height=dialogue?innerHeight:root.clientHeight,dx=e.clientX-grab.x,dy=e.clientY-grab.y;if(Math.hypot(dx,dy)<8&&!grab.moved)return;grab.moved=true;const x=Math.max(0,Math.min(width-el.offsetWidth,grab.left+dx)),y=Math.max(0,Math.min(height-el.offsetHeight,grab.top+dy));Object.assign(el.style,{left:x+'px',top:y+'px',bottom:'auto',transform:'none'});el.dataset.moved='true';if(dialogue)state.dialoguePosition=[x/innerWidth,y/innerHeight]};
   el.onpointerup=()=>{if(grab?.moved)done?.();grab=null;save()};el.onpointercancel=()=>grab=null;
  }
  function keepThought(){
   if(floorVersion!==version)return;
   NarrativeDialogue.hold({id:'ch3-floor-note-0',speaker:'player',text:'入口应该就在这些杂物下面。先把挡路的东西搬开吧……'});
   card.dataset.floorPuzzle='true';ready=true;layout();
   if(state.dialoguePosition){Object.assign(card.style,{left:state.dialoguePosition[0]*innerWidth+'px',top:state.dialoguePosition[1]*innerHeight+'px',bottom:'auto',transform:'none'})}
   drag(card,true);unlock();
   card.onkeydown=e=>{if(!cleared()||GameClock.paused||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=card.getBoundingClientRect(),x=Math.max(0,Math.min(innerWidth-r.width,r.left+({ArrowLeft:-24,ArrowRight:24}[e.key]||0))),y=Math.max(0,Math.min(innerHeight-r.height,r.top+({ArrowUp:-24,ArrowDown:24}[e.key]||0)));Object.assign(card.style,{left:x+'px',top:y+'px',bottom:'auto',transform:'none'});state.dialoguePosition=[x/innerWidth,y/innerHeight];save()};
  }
  NarrativeDialogue.puzzleCleanup=()=>{disposed=true;window.removeEventListener('resize',layout);for(const key of ['floorPuzzle','movable','nudged','moved'])delete card.dataset[key];card.removeAttribute('tabindex');for(const key of ['left','top','bottom','transform'])card.style.removeProperty(key);card.onpointerdown=card.onpointermove=card.onpointerup=card.onpointercancel=card.onkeydown=null};
  window.addEventListener('resize',layout);
  point('确认地下通道状态',54,32,15,23,()=>go('passageStatus'),false);
  if(!state.floorIntroduced){state.floorIntroduced=true;save();linesInline([['player','入口应该就在这些杂物下面。先把挡路的东西搬开吧……']],keepThought,{keep:true})}else keepThought();
 }
 window.addEventListener('patient-record-opened',({detail})=>{if(active&&state.step==='reviewNew'&&detail.round===1){state.newRead=true;save()}});
 window.addEventListener('computer-closed',()=>{if(!active)return;if(state.step==='c4-doseReport')go('treated');else if(['observe','medical'].includes(state.step)&&state.intakes.includes(state.round))go('brew');else if(state.step==='reviewNew'&&state.newRead)go('missingBody');else if(state.step==='mail'&&state.mailRead)go('mailThought')});
 window.addEventListener('inventory:read',({detail})=>{if(active&&state.step==='c4-badge'&&detail.type==='staff-badge'){state.badgeChecked=true;save();later(0,()=>go('c4-recognition'))}});
 window.addEventListener('pagehide',save);window.addEventListener('narrative:line',({detail})=>{if(active&&detail.id?.startsWith('ch3-'))save()});
 return {start,save,saved,legacySave,bookmark,report,warmVisit,record,allSamples,give,compareGuides,mail:openMail,permanentMail,awaitDose:()=>go('dose'),remix:()=>go('brew'),clear:()=>StoryStorage.removeItem(key),get hasZeroSample(){return !!state?.sampleCollected},get step(){return state?.step},get inFourthChapter(){return active&&(!!state?.chapter4||state?.round>=7||!!state?.step?.startsWith('c4-'))},get round(){return state?.round},get active(){return active}};
})();
;
/* clinic-updates.js */
// Shared appointment, dated medical history and close-up presentation.
window.VisitRecords=(()=>{
 const dates={1:'2026年10月14日 09:20',2:'2026年10月15日 14:15',3:'2026年10月18日 11:10',4:'2026年10月19日 15:40',5:'2026年10月23日 09:35',6:'2026年10月24日 13:50',7:'2026年10月29日 10:25',8:'2026年10月29日 16:05'};
 const ordinal=n=>['第一次就诊','第二次就诊','第三次就诊','第四次就诊'][Math.floor((n-1)/2)];
 const name=n=>n%2?'Vitra':'Nox';
 const label=n=>name(n)+' '+ordinal(n);
 const sampleLabel=(round,patient=name(round))=>(dates[round]?.split(' ')[0]||'日期不详')+' · '+patient+'留样';
 function samples(){return window.Chapter3?.active?Chapter3.allSamples():[GameState.sample,window.Chapter2?.dose].filter(Boolean)}
 function historical(n){if(n===1&&GameState.sample)return PatientReport.create();const dose=samples().find(x=>x.round===n),who=name(n),v=n>2?ThirdChapterVisits[n]:null,sections=[];
  if(n===2)sections.push({title:'患者自述',text:'对呀！我上次想穿过墙去拿我的杯子，结果撞了一脑袋包。',quote:true});
  if(dose)sections.push({title:'处方',text:dose.formula.map(x=>MedicineRegisterData.rows[x.id-1].name+' '+x.ml+' mL').join(' ＋ ')},{title:'官方和谐指数',text:dose.harmony+' / 100。'+(n>=7?FinalTreatment.evaluation(dose):dose.medicine==='stabilizer'?'能力波动预计改善。':'能力强度预计降低。')});
  return PatientReport.visit({name:who,species:n%2?'美杜莎':'幽灵',portrait:v?.portrait||(n%2?'assets/pixel-unified-v1/vitra-neutral.png':'assets/chapter2/nox.png'),time:dates[n],symptoms:v?v.symptoms.join('；')+'。':n===1?'非自主石化；事故后精神紧张。':'非自主穿墙；外部机械振动引起身体不稳。',sections});
 }
 function attach(content,currentRound){
  const currentNode=content.querySelector('.visit-note'),available=[...new Set([...samples().map(x=>x.round),currentRound])].filter(n=>n<=currentRound).sort((a,b)=>a-b);
  function show(n){const page=n===currentRound?currentNode:historical(n);content.replaceChildren(page);content.scrollTop=0;nav(page,n);window.dispatchEvent(new CustomEvent('patient-record-opened',{detail:{round:n,patient:name(n)}}))}
  function nav(page,n){page.querySelector('.record-nav')?.remove();const wrap=document.createElement('nav');wrap.className='record-nav';wrap.setAttribute('aria-label','按患者及日期查阅病历');
   const add=(text,fn)=>{const b=document.createElement('button');b.type='button';b.className='record-link';b.textContent=text;b.onclick=e=>{e.stopPropagation();SceneTask.hide();fn()};wrap.append(b);return b};
   available.filter(k=>name(k)===name(n)).forEach(k=>{const b=add(label(k)+'病历 · '+dates[k].slice(5,12),()=>show(k));b.setAttribute('aria-current',String(k===n));});
   add('其他病历',()=>{wrap.replaceChildren();[...new Set(available.map(name))].filter(w=>w!==name(n)).forEach(w=>add(w+'病历',()=>{wrap.replaceChildren();available.filter(k=>name(k)===w).forEach(k=>add(label(k)+'病历 · '+dates[k],()=>show(k)));add('返回当前病历',()=>show(n))}));add('返回当前病历',()=>show(n))});
   page.querySelector('.visit-sign').prepend(wrap);
  }nav(currentNode,currentRound);
 }
 return {dates,ordinal,label,sampleLabel,attach,historical,samples};
})();
// A pending message is tied to the current story step. Only its read status is saved.
window.VisitAppointment=(()=>{
 const icon=document.createElement('button');
 icon.id='clinic-mail';icon.type='button';
 icon.innerHTML='<svg viewBox="0 0 32 24" shape-rendering="crispEdges" aria-hidden="true">'+
  '<path fill="#362438" d="M1 2h30v1h1v19h-1v1H1v-1H0V3h1z"/>'+
  '<path fill="#bf8b77" d="M2 4h28v17H2z"/><path fill="#f2dbc0" d="M2 5h28v14H2z"/>'+
  '<path fill="#bc917e" d="M2 17h3v-2h3v-2h3v-2h10v2h3v2h3v2h3v2H2z"/>'+
  '<path fill="#fff2d8" d="M2 19h3v-2h3v-2h3v-2h10v2h3v2h3v2h3v1H2z"/>'+
  '<path fill="#906076" d="M2 5h28v3h-3v2h-3v2h-3v2H11v-2H8v-2H5V8H2z"/>'+
  '<path fill="#fffaec" d="M2 4h28v2h-3v2h-3v2h-3v2H11v-2H8V8H5V6H2z"/>'+
  '<path fill="#913b4f" d="M14 11h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#ffba84" d="M14 12h3v1h-2v1h-1z"/></svg><b aria-hidden="true">1</b>';
 document.querySelector('#inventory-hud').prepend(icon);
 let pending=null,lastLetter=null;
 const welcome=()=>GameState.stage==='email'&&!GameState.flags.guideCollected;
 function sync(){
  const unread=pending?GameState.flags.lastReadLetter!==pending.id:welcome()&&!GameState.flags.emailOpened;
  icon.classList.toggle('unread',unread);
  icon.setAttribute('aria-label',unread?'收到一封新邮件，点击查看':'查看邮件');
  icon.title=unread?'收到一封新邮件':'邮件';
 }
 function clear(){pending=null;sync()}
 function open(){
  if(GameClock.paused||ComputerScene.active||StoryPrompt.active||InventoryUI.readerActive||UI.modal.open||NarrativeDialogue.active)return;
  InventoryUI.close();
  if(welcome()){ComputerScene.open('mail');return}
  if(!pending){
   // Reopening a read message must never restart a consultation or trigger a story checkpoint.
   const id=GameState.flags.lastReadLetter;
   const previous=lastLetter&&lastLetter.id===id?lastLetter:
    /^visit-[3-8]$/.test(id)?appointment(Number(id.slice(6))):id==='permanent'?Chapter3.permanentMail():null;
   if(previous)ComputerScene.openLetter({...previous,action:'返回'});
   else if(GameState.flags.guideCollected)ComputerScene.open('mail');
   else ItemNotice.show('暂时没有新邮件。');
   return;
  }
  const message=pending;
  ItemNotice.dismissMail();
  const {id,title,sender,subject,html}=message;
  lastLetter={id,title,sender,subject,html};GameState.flags.lastReadLetter=id;sync();
  ComputerScene.openLetter({...message,accept(){
   if(message!==pending)return;
   clear();message.accept();
  }});
  window.dispatchEvent(new Event('statechange'));
 }
 function notify(id,letter,accept,action='继续'){
  pending={id,...letter,accept,action};sync();PixelArt.prepare('assets/computer-lock-000.png','low');
  if(icon.classList.contains('unread')){ClinicAudio.mail();ItemNotice.show('收到一封新邮件。')}
 }
 function appointment(round){
  const {name:patient,kind}=ThirdChapterVisits[round],visit=kind.split('·').at(-1).trim();
  const [date,time]=VisitRecords.dates[round].split(' ');
  return {title:'复诊预约',sender:'能力调适诊所',subject:patient+' · '+visit,
   html:'<p>药剂师，您好！</p><p>您有一位患者预约了复诊，请提前做好接诊准备。</p>'+
   '<dl class="mail-visit"><div><dt>患者</dt><dd>'+patient+'</dd></div><div><dt>就诊日期</dt><dd>'+date+'</dd></div><div><dt>预约时间</dt><dd>'+time+'</dd></div></dl>'
  };
 }
 function deliver(round,accept){
  notify('visit-'+round,appointment(round),accept,'准备接诊');
 }
 icon.onclick=open;
 window.addEventListener('chapter:stage',sync);window.addEventListener('computer-mail-opened',sync);sync();
 return {deliver,notify,clear,open};
})();
window.PatientEmotion=(()=>{
 function mood(text){if(/不舒服|不太舒服|难受|再次伤到|模糊|不怎么动|看不清|衰退|眼睛.*差/.test(text))return 'sad';if(/小蛇|我的蛇/.test(text))return 'pointing';if(/好的，嘶嘶|好的吧|我明白/.test(text))return 'neutral';if(/太好|好啦|好多了|痊愈|舒服|好控制|好了一些|控制能力了|控制能力|愿意|控制能力了|拥有.*控制/.test(text)&&!/没有|无法|不能/.test(text))return 'happy';if(/疲劳|特别累|模糊|衰退|看不清|不佳|伤口|没有.*能力|不怎么动|眼睛.*差/.test(text))return 'sad';return 'worried'}
 const sprites=new WeakMap(),readySprites=new Map();
 function readySprite(source){
  if(!readySprites.has(source)){const asset=new Image();asset.src=source;readySprites.set(source,asset.decode().then(()=>asset.src).catch(error=>{readySprites.delete(source);throw error}))}
  return readySprites.get(source);
 }
 async function nox(img,text){
  if(!img)return;
  let sprite=sprites.get(img);
  if(!sprite){sprite={source:img.src,version:0};sprites.set(img,sprite)}
  const version=++sprite.version,face=mood(text);img.dataset.mood=face;
  if(face!=='happy'){img.src=sprite.source;return}
  const asset=sprite.source.includes('nox-wound')?'chapter2-art/nox-wound-smiling-full.png':'chapter2-art/nox-smiling-full.png';
  try{const source=await readySprite(asset);if(sprite.version===version&&img.isConnected)img.src=source}
  catch{if(sprite.version===version)img.src=sprite.source}
 }
 return {mood,nox};
})();
window.WoundView={open(done){const d=document.createElement('dialog');d.className='wound-closeup';d.innerHTML='<div class="wound-camera"><img src="chapter2-art/nox-wound.png" alt="Nox 身体轮廓上的伤口，放大查看"></div><button class="ch2-button">返回诊疗室</button>';document.body.append(d);const close=()=>{d.close();d.remove();done()};d.querySelector('button').onclick=close;d.oncancel=e=>{e.preventDefault();close()};SceneTask.hide();d.showModal()}};
;
/* title-screen.js */
window.TitleScreen = (() => {
 const root=document.createElement('section');root.id='title-screen';root.hidden=true;document.body.append(root);
 function shell(label,heading){root.className='title-subpage';root.hidden=false;root.replaceChildren();const panel=document.createElement('div');panel.className='title-panel';
  const tag=document.createElement('p');tag.className='title-label';tag.textContent=label;const h=document.createElement('h1');h.textContent=heading;panel.append(tag,h);root.append(panel);return panel}
 function action(parent,label,fn,disabled=false){const b=PixelUI.button(label,fn,{disabled});if(['返回','返回试玩菜单','返回完整游戏','返回主菜单'].includes(label)){b.dataset.sceneBack='';b.dataset.sceneBackLabel=label}parent.append(b);return b}
 function full(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen()?.catch(()=>{})}catch{}}
 function open(){
  const s=Chapter1.saved(),s2=Chapter2.saved(),current=window.GameSaves?.latest();
  if(Chapter2.preview){
   const p=shell('见怪不怪','第二章 试玩');
   action(p,current||s2?'继续 第二章 试玩':'开始 第二章 试玩',()=>{full();if(current){GameSaves.load(current);return}Chapter2.start({resume:!!s2,origin:s?.stage==='scene8_complete'?s:null})});
   action(p,'读取存档',()=>GameSaves.open());
   action(p,'查看诊所历史记录',()=>{root.className='film-screen';const history=ClinicHistory.create(open,{replay:true,log:false});root.replaceChildren(history.element);const back=action(root,'返回试玩菜单',()=>{history.cleanup();open()});back.className='film-preview-back';history.focus()});
   if(s2)action(p,'历史回顾',()=>DialogueJournal.open({...s2,flags:s?.flags||{},historyVersion:2}));
   if(s2)action(p,'重新试玩 第二章',()=>{const q=shell('第二章 试玩','重新开始试玩？');action(q,'重新开始',()=>{GameSaves.newJourney();Chapter2.clear();Chapter2.start({origin:s?.stage==='scene8_complete'?s:null})});action(q,'返回',open)});
   action(p,'返回完整游戏',()=>{const url=new URL(location.href);url.search='';location.assign(url)});action(p,'设置',PixelUI.openSettings);return;
  }
  root.hidden=false;root.className='title-home';root.replaceChildren();
  const world=document.createElement('div');world.className='title-world';
  world.innerHTML='<div class="title-art"><img class="title-landscape" fetchpriority="high" src="town-lossless.webp" alt="蓝天白云下的小镇街道与药剂诊所" draggable="false"><div class="title-identity"><h1 class="title-wordmark" aria-label="见怪不怪"><img src="art-revision/title-wordmark.svg" alt="" draggable="false"></h1></div></div><nav class="title-menu" aria-label="主菜单"></nav><div class="title-bottom"><span>药剂 · 诊疗 · 小镇旧事</span></div>';
  const menu=world.querySelector('.title-menu');
  function entry(label,description,symbol,handler,disabled=false){const b=PixelUI.button(label,handler,{symbol,disabled});b.classList.add('title-entry');b.setAttribute('aria-label',label);const details=document.createElement('small');details.textContent=description;b.append(details);menu.append(b);return b}
  const startButton=entry('开始游戏','开启新的故事','door',()=>{if(s||s2||current){const q=shell('旅程档案','开启新的旅程？');q.insertAdjacentHTML('beforeend','<p class="title-confirm-copy">上次旅程将结束；手动存档仍会保留。</p>');action(q,'重新开始',begin);action(q,'返回',open)}else begin()});
  PixelArt.onIntent(startButton,()=>world.classList.contains('art-ready')?[ClinicHistory.firstArt]:[]);
  entry('继续游戏',current||s||s2?'接续上次的旅程':'暂无存档','book',()=>{full();if(current){GameSaves.load(current);return}root.hidden=true;if(s2&&(!s||s.stage==='scene8_complete'))Chapter2.start({resume:true,origin:s||{name:s2.name||'药剂师',flags:{introComplete:true,guideCollected:true,registerCollected:true,basicRead:true,oldGuideCollected:true},journal:[],historyVersion:2}});else Chapter1.restore(s)},!current&&!s&&!s2);
  entry('设置','声音与画面','settings',PixelUI.openSettings);
  if(s){const journal=PixelUI.button('历史回顾',()=>DialogueJournal.open(s2&&s?.stage==='scene8_complete'?{...s,journal:s2.journal}:s),{secondary:true});world.querySelector('.title-bottom').append(journal)}
  world.querySelector('.title-bottom').append(PixelUI.button('结局回顾',()=>Chapter4.openEndings(),{secondary:true}));
  world.querySelector('.title-bottom').append(PixelUI.button('读取存档',()=>GameSaves.open(),{secondary:true}));
  root.append(world);
  const landscape=world.querySelector('.title-landscape');
  const revealTitle=()=>world.classList.add('art-ready');
  PixelArt.watchScene(landscape,world,revealTitle,'chapter2-art/title-town-matte.png');
  // Arrow navigation supplements native Tab/Enter; disabled entries are skipped.
  menu.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const entries=[...menu.querySelectorAll('button:not(:disabled)')],i=entries.indexOf(document.activeElement);const n=e.key==='Home'?0:e.key==='End'?entries.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+entries.length)%entries.length;e.preventDefault();entries[n]?.focus()});
 }
 function begin(){
  GameSaves.newJourney();Chapter2.clear();DialogueJournal.reset();full();try{StoryStorage.removeItem('crock.chapter1.final.v1')}catch{}
  playOpening(0);
 }
 function playOpening(startIndex){
  root.hidden=false;root.className='film-screen';
  const history=ClinicHistory.create(()=>{root.replaceChildren();root.hidden=true;document.querySelector('main').inert=true;Chapter1.newGame()},{startIndex});
  root.replaceChildren(history.element);history.focus();
 }
 let chapterTransition=false;
 async function completed(){
  if(chapterTransition||Chapter2.active)return;
  if(inHistoryReplay){
   const p=shell('','第一章');
   action(p,'进入 第二章',()=>Chapter2.start());action(p,'历史回顾',()=>DialogueJournal.open());action(p,'回到诊疗室',()=>{root.hidden=true;document.querySelector('#scene-curtain').hidden=true;Dispensary.clearDraft();GameState.setStage('review');DialogueJournal.action('返回诊疗室。')});action(p,'返回主菜单',()=>{DialogueJournal.action('返回了主菜单。');location.reload()});return;
  }
  chapterTransition=true;root.hidden=true;document.querySelector('main').inert=true;
  try{await NarrativeDialogue.hide();await SceneCurtain.title('第二章',()=>{},{delayBefore:2400,reveal:'fade'});await Chapter2.start({entryTitleShown:true})}finally{chapterTransition=false}
 }

 return {open,completed,playOpening};
})();
;
/* game-saves.js */
// Durable bookmarks use the same scene entry points as history, in a fresh page.
// Manual slots and chapter openings are independent of the continuing journey.
window.GameSaves=(()=>{
 const namespace=Chapter2.preview?'crock.saves.preview.v1':'crock.saves.v1';
 const currentKey=namespace+'.current',pendingKey=namespace+'.pending';
 const chapterNames={1:'第一章',2:'第二章',3:'第三章',4:'第四章'};
 const labels={intro:'药剂师报到',email:'诊所邮件',guide:'调适指南',register:'药剂登记表',prepare:'配药准备',ready:'患者来访',vitra:'Vitra 问诊',diagnosis:'症状记录',brew:'配制药剂',dose:'确认给药',treatment:'治疗反馈',report:'治疗报告',print:'打印病历',printing:'打印病历',collect_report:'收取病历',report_notice:'收取病历',archive:'病历归档',puzzle1:'档案柜',filing:'病历归档',old_guide:'旧指南',scene8_complete:'章节交接',review:'诊疗室',title:'章节开场',arrival:'Nox 来访',observe:'观察 Nox',medical:'Nox 病历',treated:'治疗反馈',missing:'诊所里的异动',crossing:'诊所里的异动',nextRoom:'前往隔壁',galleryArrival:'旧储藏室',frames:'整理画作',secret:'隐藏通道',entrance:'隐藏通道',labArrival:'研究室',darkness:'研究室',lamp:'研究室',papers:'实验记录',ink:'实验记录',discovery:'隐藏字迹',record:'拼合记录',answers:'整理实验记录',solved:'研究目标',research:'旧配方',formula:'旧配方',learned:'收录配方',appointment:'复诊预约邮件',notice:'复诊预约邮件',done:'本章结束'};
 const secondSteps=new Set(['title','arrival','observe','medical','diagnosis','brew','dose','treated','missing','crossing','nextRoom','galleryArrival','frames','secret','entrance','labArrival','darkness','lamp','paperDiscovery','papers','ink','discovery','record','answers','solved','research','formula','learned','appointment','notice','done']);
 const clone=v=>JSON.parse(JSON.stringify(v));
 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 function doseValid(d){return object(d)&&['stabilizer','suppressant'].includes(d.medicine)&&Array.isArray(d.formula)&&d.formula.length>=2&&d.formula.length<=5&&d.formula.every(t=>object(t)&&Number.isFinite(t.id)&&Number.isFinite(t.ml))}
 function valid(r){
  const p=r?.payload,a=p?.at;
  if(r?.version!==1||![1,2,3,4].includes(r.chapter)||!Number.isFinite(r.createdAt)||!object(a)||!GameState.stages.includes(a.stage)||!object(a.flags)||typeof p.name!=='string'||(!p.name&&!(a.stage==='intro'&&a.film>=0))||!Array.isArray(p.journal)||!object(p.row)||typeof p.row.id!=='string'||typeof p.row.text!=='string')return false;
  if(p.sample&&!doseValid(p.sample))return false;
  if(p.journal.some(e=>!object(e)||typeof e.id!=='string'||typeof e.text!=='string'))return false;
  if((r.chapter===2)!==!!a.two||(r.chapter>=3)!==!!a.three)return false;
  if(a.three&&(!(thirdLabels[a.three.step]||window.Chapter4?.titleFor(a.three.step))||!ThirdChapterVisits[a.three.round]||!Array.isArray(a.three.records)||a.three.records.some(d=>!doseValid(d))))return false;
  if(a.two&&(!object(a.two)||!secondSteps.has(a.two.step)||!Number.isInteger(a.two.line)||a.two.line<0||!Array.isArray(a.two.order)||a.two.order.length!==4||new Set(a.two.order).size!==4||a.two.order.some(n=>![0,1,2,3].includes(n))||!Array.isArray(a.two.draftAnswers)||a.two.draftAnswers.some(v=>typeof v!=='string')||a.two.dose&&!doseValid(a.two.dose)))return false;
  const b=a.bench;
  if(b){
   const phases=b.brewingVersion===2?['stock','pipe','filter','heat','transport','cork','labels','output','taken']:['stock','choose-base','pipe','filter','heat','cool','output','taken'];
   if(!object(b)||!phases.includes(b.phase)||!object(b.tubes)||Object.values(b.tubes).some(t=>!object(t)||!Number.isFinite(t.ml))||!Array.isArray(b.cells)||!Number.isInteger(b.step)||b.step<0||b.pending&&!doseValid(b.pending))return false;
   if(b.brewingVersion===2&&b.phase!=='stock'){
    const board=BrewBoards[a.three?.round||(a.two?2:1)];
    if(!board||b.step>=board.routes.length||b.phase!=='taken'&&(b.cells.length!==board.layout.length||b.cells.some(c=>typeof c!=='string')))return false;
   }
  }
  return true;
 }
 function empty(){return {version:1,manual:[null,null,null],chapters:{}}}
 function bank(){
  const raw=StoryStorage.getItem(namespace);if(!raw)return empty();
  const b=JSON.parse(raw);if(b?.version!==1||!Array.isArray(b.manual)||b.manual.length!==3||!object(b.chapters))throw Error('存档目录暂时无法读取，请保留此浏览器的数据。');return b;
 }
 function latest(){
  try{
   const r=JSON.parse(StoryStorage.getItem(currentKey));
   if(valid(r))return r;
   if(Chapter2.preview||inHistoryReplay)return null;
   // 兼容仅保存了第三章独立进度的旧版本。正常游戏只写统一存档。
   const old=window.Chapter3?.legacySave();if(!old)return null;
   const {journal=[],draft,...three}=old;
   const at={stage:'chapter3',flags:three.flags||{},three};
   if(draft?.pending)at.bench={phase:'taken',tubes:{},cells:[],step:0,pending:draft.pending};
   const migrated={version:1,chapter:three.chapter4||three.round>=7||three.step.startsWith('c4-')?4:3,createdAt:Date.now(),
    payload:{at,row:{id:'',text:'',kind:'checkpoint'},name:three.name,sample:three.first,journal}};
   return valid(migrated)?migrated:null;
  }catch{return null}
 }
 function canCapture(){
  if(inHistoryReplay||GameState.mode!=='story'||restoring||GameState.restoring||NameEntry.active||JournalReplay.active||document.querySelector('#dialogue-journal[open]'))return false;
  const title=document.querySelector('#title-screen:not([hidden])');
  if(title)return title.classList.contains('film-screen')&&!!title.querySelector('.history-stage[data-line]');
  if(!GameState.pharmacistName||NarrativeDialogue.busy||StoryPrompt.busy||CabinetPuzzle.busy||FollowupChapter.printing)return false;
  if(Encounter.active&&!NarrativeDialogue.active&&!Encounter.inspectReady)return false;
  if(document.querySelector('main').inert&&!NarrativeDialogue.active&&!StoryPrompt.active&&!InventoryUI.readerActive&&!Dispensary.active&&!Encounter.inspectReady&&!ComputerScene.active&&!RegisterScene.active&&!CabinetScene.active)return false;
  return true;
 }
 function capture(chapter=null){
  if(!chapter&&!canCapture())return null;
  let at=JournalReplay.capture(),row={id:'',text:'',kind:'checkpoint'};
  if(!at)return null;
  if(!chapter&&NarrativeDialogue.active)row={id:at.line||'',text:NarrativeDialogue.text,kind:'line'};
  if(chapter===1){at={stage:'intro',flags:{...GameState.flags},reader:'药剂师'};row.text='工作证'}
  if(chapter===2)at={stage:'chapter2',flags:{...GameState.flags},two:Chapter2.bookmark()};
  if(chapter>=3)at={stage:'chapter3',flags:{...GameState.flags},three:Chapter3.bookmark()};
  const r=clone({version:1,chapter:chapter||(at.three?(at.three.chapter4||at.three.round>=7?4:3):at.two?2:1),createdAt:Date.now(),payload:{at,row,name:GameState.pharmacistName,sample:GameState.sample,journal:DialogueJournal.entries}});
  return valid(r)?r:null;
 }
 let dialog=null,frozen=null,playing=false,pausedHere=false,focusBefore=null,restoring=false,navigating=false,timer=null,storageWarned=false,confirmAction=null;
 function warn(){if(!storageWarned){storageWarned=true;ItemNotice.show('存档未能写入，请保持此页面打开。')}}
 function persistCurrent(r){if(!valid(r))return false;try{StoryStorage.setItem(currentKey,JSON.stringify(r));storageWarned=false;return true}catch{warn();return false}}
 function checkpoint(){if(dialog?.open||navigating)return;const r=capture();if(r)persistCurrent(r)}
 function schedule(){if(inHistoryReplay||navigating||restoring)return;clearTimeout(timer);timer=setTimeout(checkpoint,350)}
 function storeOpening(r,onlyIfMissing=false){
  try{
   const b=bank();
   if(onlyIfMissing&&valid(b.chapters[r.chapter]))return;
   b.chapters[r.chapter]=r;StoryStorage.setItem(namespace,JSON.stringify(b));
  }catch{warn()}
 }
 function chapterEntry(chapter){
  if(inHistoryReplay||restoring)return;
  const r=capture(chapter);if(!r)return;
  persistCurrent(r);storeOpening(r);
 }
 const thirdLabels={title:'章节开场',arrival:'复诊问询',observe:'观察病症',medical:'复诊病历',brew:'配制药剂',dose:'确认给药',treated:'治疗反馈',question:'和谐指数',leave:'复诊结束',reviewNew:'查阅新报告',missingBody:'检测疑问',toLab:'前往研究室',oldLab:'旧分析仪',oldHome:'旧分析仪主面板',vitraAppointment:'Vitra 复诊预约',oldSelect:'选择留样',oldTesting:'检测留样',oldResult:'扩展报告',difference:'对照检测结果',compare:'核对指南',comparisonThought:'治疗目标',folder:'配方档案',document:'辅助原料配方',recipes:'阅读配方',recipeThought:'新配方',collect:'收录配方',returnClinic:'Nox 复诊预约',days:'几天后',appointment:'Nox 复诊预约',mail:'医疗管理部门邮件',mailThought:'永久调适方案',archiveMap:'前往研究室',archiveLab:'历史研究档案',archives:'历史研究档案',transferred:'封存档案',transferRecord:'档案转移记录',permission:'调阅申请',floor:'地下入口',passageStatus:'通道状态',complete:'地下诊疗室已开放'};
 function description(r){const a=r.payload.at;return chapterNames[r.chapter]+' · '+((a.three?'第 '+a.three.round+' 轮 · '+(thirdLabels[a.three.step]||window.Chapter4?.titleFor(a.three.step)||'诊所'):labels[a.two?.step||a.stage])||'诊所')}
 // Read the identity that belongs to this journey, including pre-bookmark saves.
 function chosenIdentity(name,flags,journal){
  const registered=flags?.registeredName;
  if(typeof registered==='string'&&registered)return {name:registered,gender:flags.pharmacistGender};
  if(!name||name==='药剂师'&&!(Array.isArray(journal)&&journal.some(row=>row?.id==='named')))return null;
  return {name,gender:flags?.pharmacistGender};
 }
 function savedIdentity(){
  const first=Chapter1.saved(),second=Chapter2.saved();
  const named=chosenIdentity(first?.name,first?.flags,first?.journal)||chosenIdentity(second?.name,second?.flags,second?.journal);
  if(named)return named;
  try{
   const opening=bank().chapters[1]?.payload;
   return chosenIdentity(opening?.name,opening?.at?.flags,opening?.journal);
  }catch{return null}
 }
 function chapterIdentity(){
  const last=latest()?.payload;
  return chosenIdentity(GameState.pharmacistName,GameState.flags,DialogueJournal.entries)
   ||chosenIdentity(last?.name,last?.at.flags,last?.journal)||savedIdentity();
 }
 function chapterOpening(chapter){
  if(!chapterNames[chapter])return null;
  const previous=latest(),identity=chapterIdentity(),name=identity?.name||'药剂师';
  const gender=identity?.gender||GameState.flags.pharmacistGender||previous?.payload.at.flags.pharmacistGender;
  const flags=gender?{pharmacistGender:gender}:{};
  // Chapter starts are fresh checkpoints: never inherit future unlocks or an unfinished puzzle.
  if(identity)flags.registeredName=identity.name;
  if(chapter>=2)Object.assign(flags,{introComplete:true,emailOpened:true,workGuideRead:true,guideCollected:true,registerCollected:true,registerRead:true,basicRead:true,vitraInterviewComplete:true,symptomsRead:true,treatmentComplete:true,reportAvailable:true,reportReviewed:true,reportPrinted:true,reportCollected:true,reportFiled:true,cabinetSeen:true,cabinetUnlocked:true,oldGuideCollected:true,scenes678Complete:true});
  const first={round:1,patient:'Vitra',medicine:'stabilizer',harmony:57,formula:[{id:1,ml:3},{id:3,ml:2}],heat:'完成',sealed:true};
  const second={round:2,patient:'Nox',medicine:'stabilizer',harmony:64,formula:[{id:1,ml:3},{id:8,ml:2}],heat:'完成',sealed:true};
  const at={stage:chapter===1?'intro':'chapter'+Math.min(3,chapter),flags,chapterOpening:chapter};
  if(chapter===2)at.two={step:'title',line:0,order:[2,0,3,1],draftAnswers:['',''],dose:null,recorded:false,lit:false,seenIntro:false,seenLit:false,seenDark:false,recordDone:false,recipes:false,mapSeen:{clinic:true}};
  if(chapter===3){flags.labRecipes=true;at.three={round:3,step:'title',line:0,records:[second],intakes:[],newRead:false,oldRead:false,comparison:false,extended:false,removed:[],dialogueMoved:false,dialoguePosition:null,first,flags,name}}
  if(chapter===4){Object.assign(flags,{labRecipes:true,extendedRecipes:true,undergroundOpen:true});const doses={1:3,2:3,3:2,4:1,5:3,6:4,7:2,8:2,9:1};const records=[second,...[3,4,5,6].map(n=>({round:n,patient:n%2?'Vitra':'Nox',medicine:'stabilizer',harmony:ThirdChapterConfig[n].harmony[0],formula:[1,...ThirdChapterConfig[n].aux].map(id=>({id,ml:doses[id]})),heat:'完成',sealed:true,filtered:n>=5}))];at.three={round:6,step:'c4-title',chapter4:true,needsPlayerName:!identity,line:0,records,intakes:[3,4,5,6],extended:true,permission:true,comparison:true,oldRead:true,newRead:true,dialogueMoved:true,clutterVersion:6,floorIntroduced:true,removed:['crate','book','box','scroll','basket','rearcrate'],first,flags,name}}
  return {version:1,chapter,createdAt:Date.now(),payload:{at,row:{id:'',text:chapterNames[chapter]+'开头',kind:'checkpoint'},name,sample:chapter>=2?first:null,journal:[]}};
 }
 function startChapter(chapter){
  const record=chapterOpening(chapter);if(!record)return;
  const begin=()=>load(record);
  if(playing)confirm('从'+chapterNames[chapter]+'开头重新开始？手动存档会保留。',begin);else begin();
 }
 function message(text){dialog.querySelector('[role=status]').textContent=text}
 function button(text,fn,disabled=false){const b=PixelUI.button(text,fn,{disabled});b.type='button';return b}
 function close(){
  if(!dialog?.open)return;confirmAction=null;dialog.close();frozen=null;
  if(pausedHere){pausedHere=false;GameClock.resume()}
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 }
 function confirm(text,fn){
  const region=dialog.querySelector('.save-confirm');region.replaceChildren();region.hidden=false;confirmAction=fn;
  const p=document.createElement('p');p.textContent=text;region.append(p,button('确认',()=>{const action=confirmAction;confirmAction=null;region.hidden=true;action?.()}),button('取消',()=>{confirmAction=null;region.hidden=true}));region.querySelector('button').focus();
 }
 function saveSlot(index){
  if(!frozen||!valid(frozen))return message('请回到游戏，待当前场景显示完成后再存档。');
  try{const b=bank();const r=clone(frozen);r.createdAt=Date.now();b.manual[index]=r;StoryStorage.setItem(namespace,JSON.stringify(b));render();message('已保存至手动存档 '+(index+1)+'。')}
  catch{message('保存失败，原有存档未被覆盖。请保持此页面打开。')}
 }
 function load(r){
  if(!valid(r)){if(dialog)message('这个存档无法读取，请选择其他存档。');return false}
  try{sessionStorage.setItem(pendingKey,StoryStorage.pack(JSON.stringify(r)))}
  catch{if(dialog)message('暂时无法读取存档，请保持此页面打开。');else ItemNotice.show('暂时无法读取存档。');return false}
  // A fresh page cancels all old dialogue, animation and puzzle callbacks together.
  navigating=true;clearTimeout(timer);const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.delete('sceneReplay');url.hash='';location.replace(url.href);return true;
 }
 function render(){
  const body=dialog.querySelector('.save-list');body.replaceChildren();dialog.querySelector('.save-confirm').hidden=true;confirmAction=null;
  let b;try{b=bank()}catch{message('存档目录暂时无法读取。请保留当前浏览器的数据。');return}
  function slot(title,r,index){
   const section=document.createElement('section');section.className='save-slot';const copy=document.createElement('div'),h=document.createElement('h3');h.textContent=title;copy.append(h);
   const usable=valid(r),p=document.createElement('p');p.textContent=usable?description(r)+' · '+r.payload.name:r?'存档无法读取':'尚未存档';copy.append(p);
   if(usable){const time=document.createElement('time');time.dateTime=new Date(r.createdAt).toISOString();time.textContent=new Date(r.createdAt).toLocaleString('zh-CN',{hour12:false});copy.append(time)}
   const actions=document.createElement('div');actions.className='save-slot-actions';
   if(index!==null)actions.append(button('保存',()=>r?confirm('覆盖手动存档 '+(index+1)+'？',()=>saveSlot(index)):saveSlot(index),!frozen));
   actions.append(button('读取',()=>playing?confirm('读取此存档并离开当前场景？',()=>load(r)):load(r),!usable));section.append(copy,actions);body.append(section);
  }
  b.manual.forEach((r,i)=>slot('手动存档 '+(i+1),r,i));
  slot('最近自动存档',latest(),null);
  const heading=document.createElement('h2');heading.textContent='章节自动存档';body.append(heading);
  const chapters=Object.keys(b.chapters).sort((a,c)=>Number(a)-Number(c));
  if(!chapters.length){const p=document.createElement('p');p.className='save-empty';p.textContent='进入新章节时，会在这里自动保存。';body.append(p)}
  else chapters.forEach(n=>slot((chapterNames[n]||'第 '+n+' 章')+' · 章节开头',b.chapters[n],null));
 }
 function exportSave(){
  try{const data={format:'crock-portable-save',version:1,exportedAt:Date.now(),bank:bank(),current:frozen||latest(),endings:JSON.parse(StoryStorage.getItem('crock.endings.v1')||'{}')};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='见怪不怪_存档_'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);message('存档已导出。请将这个 JSON 文件一起复制到另一台电脑。')}catch{message('导出失败，请保留当前浏览器数据。')}
 }
 async function importSave(file){
  if(!file)return;
  try{
   if(file.size>30*1024*1024)throw Error('存档文件过大。');
   const data=JSON.parse(await file.text()),b=data.bank;
   if(data.format!=='crock-portable-save'||data.version!==1||b?.version!==1||!Array.isArray(b.manual)||b.manual.length!==3||!object(b.chapters)||b.manual.some(r=>r!==null&&!valid(r))||Object.entries(b.chapters).some(([n,r])=>![1,2,3,4].includes(+n)||!valid(r)||+n!==r.chapter)||data.current!==null&&!valid(data.current)||!object(data.endings))throw Error('文件不是有效的游戏存档。');
   const endings=Chapter4Endings.merge({},data.endings,doseValid);
   confirm('导入后将替换本浏览器的手动存档和当前进度，已解锁结局会合并。建议先导出原存档。',()=>{
    const keys=[namespace,currentKey,'crock.endings.v1'],backup=keys.map(k=>StoryStorage.getItem(k));
    try{const merged=Chapter4Endings.merge(JSON.parse(backup[2]||'{}'),endings,doseValid);StoryStorage.setItem(namespace,JSON.stringify(b));if(data.current)StoryStorage.setItem(currentKey,JSON.stringify(data.current));else StoryStorage.removeItem(currentKey);StoryStorage.setItem(keys[2],JSON.stringify(merged));frozen=null;render();message('导入成功。可以读取手动存档或继续导入的进度。');if(data.current)load(data.current)}catch{keys.forEach((k,i)=>{try{if(backup[i]===null)StoryStorage.removeItem(k);else StoryStorage.setItem(k,backup[i])}catch{}});message('导入未完成，已保留原存档。')}
   });
  }catch(e){message(e.message||'无法读取这个文件，原存档未改变。')}
 }
 function open(){
  if(inHistoryReplay||dialog?.open)return;
  focusBefore=document.activeElement;
  const live=capture();
  playing=!document.querySelector('#title-screen:not([hidden]):not(.film-screen)');
  if(live)persistCurrent(live);
  frozen=live||latest();
  pausedHere=!GameClock.paused;if(pausedHere)GameClock.pause({keepMusic:true});
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='save-dialog';dialog.setAttribute('aria-labelledby','save-title');
   dialog.innerHTML='<header><div><small>能力调适诊所 · 旅程档案</small><h1 id="save-title">存档与读取</h1></div></header><section class="chapter-starts" aria-labelledby="chapter-starts-title"><h2 id="chapter-starts-title">从章节开头开始</h2><p>直接检查各章内容，自动备齐前章所需资料；手动存档保留。</p><nav aria-label="选择章节开头"></nav></section><p class="save-help">手动存档随时保留；新章节自动保存至独立档案。</p><div class="save-list"></div><div class="save-confirm" hidden></div><p role="status" aria-live="polite"></p>';
   for(const [number,title] of Object.entries(chapterNames)){const b=button(title+' · 从开头开始',()=>startChapter(Number(number)));b.dataset.chapterStart=number;dialog.querySelector('.chapter-starts nav').append(b)}
   const transfer=document.createElement('section');transfer.className='save-transfer';const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;input.setAttribute('aria-label','选择导入的游戏存档');input.onchange=()=>{importSave(input.files[0]);input.value=''};transfer.append(button('导出存档',exportSave),button('导入存档',()=>input.click()),input);dialog.querySelector('.save-help').after(transfer);
   dialog.querySelector('header').append(button('返回',close));dialog.addEventListener('cancel',e=>{e.preventDefault();close()});document.body.append(dialog);
  }
  dialog.querySelector('.save-help').textContent='进度会自动保存。三个手动存档可分别保留想回来的位置。';
  message(live?'选择一个手动存档，保存当前位置。':frozen?'可将最近的自动进度保存到手动存档。':'开始游戏后，这里即可保存和读取进度。');render();dialog.showModal();dialog.querySelector('header button').focus();
 }
 function resumePending(){
  if(inHistoryReplay)return false;
  let r;try{const raw=StoryStorage.unpack(sessionStorage.getItem(pendingKey));if(!raw)return false;r=JSON.parse(raw);sessionStorage.removeItem(pendingKey)}catch{try{sessionStorage.removeItem(pendingKey)}catch{}return false}
  if(!valid(r)){setTimeout(()=>ItemNotice.show('这个存档无法读取，请选择其他存档。'),100);return false}
  // Early chapter shortcuts could store a generic occupation over the original badge.
  if(r.chapter===4&&r.payload.name==='药剂师'&&!chosenIdentity(r.payload.name,r.payload.at.flags,r.payload.journal)&&!r.payload.at.three.needsPlayerName){
   const nested=r.payload.at.three;
   const identity=chosenIdentity(nested.name,nested.flags,r.payload.journal)||savedIdentity();
   if(identity){
    r.payload.name=identity.name;nested.name=identity.name;
    r.payload.at.flags.registeredName=identity.name;
   }
  }
  restoring=true;persistCurrent(r);
  if(r.payload.at.chapterOpening===r.chapter&&r.chapter>1)storeOpening(r,true);
  // enter() may await a player-controlled line. Do not treat that wait as loading.
  const ready=()=>{if(restoring){restoring=false;schedule()}};
  JournalReplay.restore(clone(r.payload)).then(ready,()=>{restoring=false;ItemNotice.show('这个场景未能载入，可返回主菜单选择其他存档。')});
  // Restore audio after the saved scene has entered, without waiting for another click.
  setTimeout(()=>window.ClinicAudio?.start(),0);
  // Encounter entry awaits the whole conversation. A visible, settled line is already ready to save.
  const interactive=()=>{if(!restoring)return;if(NarrativeDialogue.active&&!NarrativeDialogue.busy||Encounter.inspectReady)ready();else setTimeout(interactive,100)};
  setTimeout(interactive,100);return true;
 }
 function newJourney(){if(inHistoryReplay)return;window.Chapter3?.clear();clearTimeout(timer);try{StoryStorage.removeItem(currentKey);sessionStorage.removeItem(pendingKey)}catch{warn()}}
 for(const e of ['brew:stage','chapter3:checkpoint','chapter:stage','journal:record','statechange','narrative:line','story:prompt'])window.addEventListener(e,schedule);
 document.addEventListener('click',schedule);document.addEventListener('keyup',schedule);document.addEventListener('pointerup',schedule);document.addEventListener('input',schedule);
 window.addEventListener('pagehide',checkpoint);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()});
 return {open,close,load,latest,chapterEntry,resumePending,newJourney,get active(){return !!dialog?.open}};
})();
;
/* scene-navigation.js */
// Keep each scene's original back action and keyboard handling. The active button
// uses the viewport's top layer, including inside transformed scenes and dialogs.
(()=>{
 const $=s=>document.querySelector(s);
 const dialogButtons={
  'history-player':'header button','dialogue-journal':'header button','pause-screen':'#resume-game',
  'inventory-reader':'.item-reader-close','modal':'#close-modal'
 };
 const sources='#menu-restart,#register-back,#cabinet-scene .scene-back,#dispensary [data-act=close],[data-act=cancel-skip],.inventory-close,.item-reader-close,#close-modal,#dialogue-journal header button,#history-player header button,#resume-game,[data-scene-back]';
 let previous=null,pending=false;
 function target(){
  const top=['save-dialog','history-player','dialogue-journal','pause-screen','inventory-reader','modal','name-dialog','story-prompt'].map(id=>$('#'+id)).find(el=>el?.open);
  const menu=$('#menu-actions:not([hidden])');
  if(menu&&(!top||top.contains(menu)))return $('#menu-restart');
  const bag=$('#inventory-panel:popover-open');
  if(bag&&(!top||top.contains(bag)))return bag.querySelector('.inventory-close');
  if(top){
   if(top.id==='inventory-reader'&&(top.dataset.type==='recipe'||top.querySelector('#dialogue:not([hidden])')))return null;
   return dialogButtons[top.id]?top.querySelector(dialogButtons[top.id]):null;
  }
  const title=$('#title-screen:not([hidden])');
  if(title)return title.querySelector('[data-scene-back]');
  if($('#dispensary:not([hidden])'))return $('#dispensary [data-act=cancel-skip]')||$('#dispensary [data-act=close]:not([hidden])');
  const computer=$('#computer-scene:not([hidden])');
  if(computer)return $('#computer-back');
  if($('#register-scene:not([hidden])'))return $('#register-back');
  if($('#cabinet-scene:not([hidden])'))return $('#cabinet-scene .scene-back');
  return $('#chapter-two:not([hidden]) [data-scene-back]');
 }
 function sync(){
  pending=false;
  for(const b of document.querySelectorAll(sources)){
   if(b.matches('.item-reader-close')&&b.closest('#inventory-reader')?.dataset.type==='recipe'){
    if(b.matches(':popover-open'))b.hidePopover();b.removeAttribute('popover');b.classList.remove('corner-back');continue;
   }
   if(b.classList.contains('corner-back'))continue;
   b.classList.add('corner-back');b.popover='manual';b.dataset.noSnapshot='';
   if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.textContent.trim());
  }
  const b=target();
  if(b){const label=b.dataset.sceneBackLabel||({'menu-restart':'返回主菜单','resume-game':'继续游戏'})[b.id]||'返回';b.dataset.cornerLabel='‹　'+label}
  if(previous!==b&&previous?.matches(':popover-open'))previous.hidePopover();
  previous=b;
  if(b&&!b.hidden&&!b.matches(':popover-open'))b.showPopover();
  window.ClinicMap?.sync();
 }
 function request(){if(!pending){pending=true;queueMicrotask(sync)}}
 new MutationObserver(changes=>{
  if(changes.some(change=>change.type==='attributes'||[...change.addedNodes,...change.removedNodes].some(n=>n.nodeType===1)))request();
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','inert','data-view','data-scene-back','aria-expanded']});
 document.addEventListener('toggle',e=>{if(e.target.id==='inventory-panel')request()},true);
 // Blank-space return is bounded to the active surface, never to gameplay clicks.
 let press=null;
 document.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY}},true);
 document.addEventListener('click',e=>{
  if(e.button!==0||GameClock.paused||window.CraftTutorial?.active||StoryPrompt.active||NarrativeDialogue.active)return;
  if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)return;
  if(e.target.closest('button,a,input,select,textarea,[role=button],.inventory-card'))return;
  const reader=$('#inventory-reader[open]');
  if(reader){if(e.target===reader||e.target===reader.querySelector('.item-reader-content'))InventoryUI.closeReader();return}
  const bag=$('#inventory-panel:popover-open');
  if(bag){if(!bag.contains(e.target))InventoryUI.close();return}
  const back=target();if(!back||back.disabled||back.hidden)return;
  let blank=false;
  if($('#register-scene:not([hidden])'))blank=!!e.target.closest('#register-scene')&&!e.target.closest('.register-paper');
  else if($('#dispensary:not([hidden])'))blank=e.target.matches('#dispensary,.bench-layout');
  else if($('#cabinet-scene:not([hidden])')){const r=$('.cabinet-frame').getBoundingClientRect(),x=(e.clientX-r.left)/r.width;blank=e.target.matches('#cabinet-scene,.cabinet-frame,#cabinet-view')&&(x<.18||x>.84)}
  else if($('#chapter-two:not([hidden])'))blank=e.target.matches('#chapter-two,.ch2-overlay,.ch2-paper-overlay');
  else blank=e.target.matches('#modal[open],#dialogue-journal[open],#history-player[open],#title-screen.title-subpage');
  if(blank){e.stopPropagation();back.click()}
 });
 sync();
})();
;
/* clinic-ui.js */
// Presentation only: cue visibility follows existing preparation state.
// It never owns input, awards inventory, or advances a story step.
(()=>{
 const cue=document.createElement('aside');cue.id='recipe-cue';cue.popover='manual';cue.setAttribute('aria-hidden','true');cue.dataset.noSnapshot='';
 cue.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#38282c" d="M10 2h4v4h4v4h4v4h-4v4h-4v4h-4v-6H0V8h10z"/><path fill="#b28a55" d="M12 4h2v4h4v4h2v2h-4v4h-4v-4H2v-4h10z"/><path fill="#f5dfac" d="M12 6h2v4h4v2h-6V10H2v2h10z"/></svg>';
 document.body.append(cue);let pending=false,observedTarget=null;
 const layoutObserver=new ResizeObserver(()=>request());
 function update(){
  pending=false;
  const shelf=document.querySelector('#dispensary'),target=shelf?.querySelector('[data-act=recipe]');
  if(target!==observedTarget){layoutObserver.disconnect();observedTarget=target;if(target){layoutObserver.observe(target);layoutObserver.observe(shelf.querySelector('.bench-panel'))}}
  const show=target&&!shelf.hidden&&shelf.dataset.phase==='stock'&&shelf.dataset.recipeCue==='true'&&!window.InventoryUI?.readerActive&&!window.CraftTutorial?.active&&!window.GameClock?.paused&&!document.querySelector('#pixel-settings[open]');
  if(!show){if(cue.matches(':popover-open'))cue.hidePopover();return}
  const r=target.getBoundingClientRect();
  if(!r.width||!r.height)return;
  // Re-add above a newly opened prompt, without moving/focusing any control.
  if(!cue.matches(':popover-open'))cue.showPopover();
  cue.dataset.direction='right';
  const w=cue.offsetWidth,h=cue.offsetHeight;
  if(r.left>w+20){cue.style.left=Math.round(r.left-w-12)+'px';cue.style.top=Math.round(Math.max(8,r.top+(r.height-h)/2))+'px'}
  else {cue.dataset.direction='down';cue.style.left=Math.round(Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2)))+'px';cue.style.top=Math.round(Math.max(8,r.top-h-10))+'px'}
 }
 function request(){
  const shelf=document.querySelector('#dispensary');
  if(cue.matches(':popover-open')&&(!shelf||shelf.hidden||shelf.dataset.recipeCue!=='true'||window.InventoryUI?.readerActive||window.CraftTutorial?.active||window.GameClock?.paused))cue.hidePopover();
  if(!pending){pending=true;requestAnimationFrame(update)}
 }
 window.addEventListener('story:prompt',()=>{if(cue.matches(':popover-open'))cue.hidePopover();request()});
 for(const name of ['statechange','game:pause','resize'])window.addEventListener(name,request);
 document.addEventListener('toggle',request,true);
 new MutationObserver(request).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','data-phase','data-recipe-cue']});
 document.fonts.ready.then(request);
 document.fonts.addEventListener('loadingdone',request);
 request();
})();
;Chapter1.start();
