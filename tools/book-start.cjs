// Keep the book interactive until an entry is chosen. The full menu owns
// validation, confirmations and save restoration, including legacy saves.
module.exports=function bookStart({html,js,css,menuFont,first,wordmark,pack,views}){
 const part=(s,a,b)=>{
  const i=s.indexOf(a),j=s.indexOf(b,i)
  if(i<0||j<0)throw Error('Missing title fragment: '+a)
  return s.slice(i,j)
 }
 const draw=part(js,'function journalCover(world)','// 在跳过按钮')
 const button=part(js,'function button(label,handler,{symbol','const settings=document.createElement')
 const styles=part(css,'.journal-world{container-type','@media(prefers-reduced-motion:reduce){.journal-menu')
 const labels=['开始游戏','继续游戏','读取存档','结局回顾','设置']
 for(const label of labels)if(!js.includes("'"+label+"'"))throw Error('Menu label missing: '+label)
 const init=`<style id="arrival-style">
 @font-face{font-family:BookMenu;src:url(data:font/woff2;base64,${menuFont.toString('base64')}) format("woff2");font-display:swap}
 html:not([data-running]),html:not([data-running]) body{margin:0;background:#2d3446;overflow:hidden}
 html:not([data-running]) main{visibility:hidden}
 </style>
 <script>
 (()=>{
 const query=new URLSearchParams(location.search)
 if(window.self!==window.top||document.documentElement.dataset.cover!=='journal'||query.get('mode')==='explore'||
    ['demo','chapter','sceneReplay','framing','debug'].some(k=>query.has(k)))return
 let hasHistory,progress
 try{
  if(sessionStorage.getItem(clinicStoragePrefix+'crock.saves.v1.pending'))return
  const saved=key=>!!localStorage.getItem(clinicStoragePrefix+'crock.'+key)
  hasHistory=saved('chapter1.final.v1')
  progress=hasHistory||saved('saves.v1.current')||saved('chapter2.story.v1')||saved('chapter3.story.v1')
 }catch{return}
 const wrap=document.createElement('div')
 wrap.id='book-start'
 const shadow=wrap.attachShadow({mode:'open'})
 shadow.innerHTML='<style>'+ ${JSON.stringify(`
 :host{position:fixed;inset:0;z-index:10000;background:#2d3446}
 *{box-sizing:border-box}
 #title-screen,.title-world{position:absolute;inset:0;width:100%;height:100%}
 .title-landscape{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
 .journal-menu{position:absolute}
 button{font-family:BookMenu,sans-serif;cursor:pointer}
 output{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);font:16px BookMenu,sans-serif;background:#fff0cf;color:#583828;border-radius:6px;padding:.35em .7em}
 `+styles)} +'</style><div id="title-screen"><div class="title-world"></div></div>'
 const world=shadow.querySelector('.title-world')
 const PixelUI={button}
 ${button}
 ${draw}
 journalCover(world)
 const menu=world.querySelector('nav')
 const labels=${JSON.stringify(labels)}
 if(hasHistory)labels.push('历史回顾')
 const launch=()=>{wrap.dataset.pending='';window.startClinic?.()}
 let choice
 let warm
 const next=()=>{if(!warm){warm=new Image();warm.fetchPriority="high";warm.src=${JSON.stringify(first||"seaside/h1.png")}}}
 for(const label of labels)journalEntry(menu,label,()=>{
  if(choice)return
  choice=label
  const fresh=label==='开始游戏'&&!progress
  if(fresh)next()
  menu.setAttribute('aria-busy','true')
  if((fresh||label==='继续游戏')&&!document.fullscreenElement)document.documentElement.requestFullscreen?.()?.catch(()=>{})
  const status=document.createElement('output')
  status.textContent=ClinicLanguage.en?'Loading…':'载入中…';world.append(status)
  launch()
 },label==='继续游戏'&&!progress)
 // Match PixelArt.onIntent. Moving onto Start or focusing it can warm the
 // opening frame, but a stationary pointer or an idle menu fetches nothing.
 if(!navigator.connection?.saveData&&!['slow-2g','2g'].includes(navigator.connection?.effectiveType)){
  for(const item of menu.querySelectorAll('button:enabled')){
   let intent
   const prepare=()=>{
    if(choice||!wrap.isConnected||!world.classList.contains('art-ready'))return
    if(!progress&&item===menu.firstElementChild)next()
    window.prepareClinicBoot?.()
   }
   item.addEventListener('pointermove',()=>{if(!intent)intent=setTimeout(prepare,140)})
   item.addEventListener('pointerleave',()=>{clearTimeout(intent);intent=null})
   item.addEventListener('pointerdown',prepare)
   item.addEventListener('focus',prepare)
  }
 }
 // Avoid losing a click if the real game finishes between pointerdown and click.
 let pressed=false,release,timer
 const down=()=>{pressed=true;clearTimeout(timer);timer=setTimeout(up,4000)}
 const up=()=>{pressed=false;clearTimeout(timer);if(release)setTimeout(release,0)}
 menu.addEventListener('pointerdown',down)
 window.addEventListener('pointerup',up,true)
 window.addEventListener('pointercancel',up,true)
 menu.addEventListener('keydown',e=>{
  if(e.key===' ')down()
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  const a=[...menu.querySelectorAll('button:enabled')],i=a.indexOf(shadow.activeElement)
  const d=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  a[e.key==='Home'?0:e.key==='End'?a.length-1:(i+d+a.length)%a.length]?.focus()
 })
 menu.addEventListener('keyup',e=>{if(e.key===' ')up()})
 const focusMenu=e=>{
  if(e.target!==document.body||e.defaultPrevented||!world.classList.contains('art-ready'))return
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  e.preventDefault()
  const items=menu.querySelectorAll('button:enabled')
  items[['End','ArrowUp','ArrowLeft'].includes(e.key)?items.length-1:0]?.focus({preventScroll:true})
 }
 document.addEventListener('keydown',focusMenu)
 const cover=world.querySelector('.title-landscape')
 const onReady=()=>{if(!wrap.isConnected||world.classList.contains('art-ready'))return;world.classList.add('art-ready');performance.mark('book-ready')}
 cover.addEventListener('load',onReady,{once:true})
 cover.addEventListener('error',()=>{onReady();launch()},{once:true})
 document.body.prepend(wrap)
 if(cover.complete&&cover.naturalWidth)onReady()
 window.finishBookStart=function transfer(){
  if(pressed){release=transfer;return}
  release=null
  window.removeEventListener('pointerup',up,true)
  window.removeEventListener('pointercancel',up,true)
  document.removeEventListener('keydown',focusMenu)
  if(!wrap.isConnected)return
  const focused=shadow.activeElement?.getAttribute('aria-label')
  const selected=choice?ClinicLanguage.menu(choice):focused
  wrap.remove()
  const entry=[...document.querySelectorAll('#title-screen .journal-menu button')].find(b=>b.getAttribute('aria-label')===selected)
  if(!entry||entry.disabled)return
  if(focused||choice)entry.focus({preventScroll:true})
  if(choice)entry.click()

 }
 })()
 </script>`
 const links=html.match(/<link [^>]*rel="stylesheet"[^>]*>/g)
 if(links.length!==2)throw Error('Unexpected stylesheet list')
 for(const l of links)html=html.replace(l,'')
 const framing=part(html,'<script>\n if(new URLSearchParams(location.search).get(\'framing\')','</script>')+'</script>'
 html=html.replace(framing,'')
 const code=html.match(/<script defer src="[^"]+"><\/script>/)[0]
 html=html.replace(code,'')
 const font=html.match(/<link rel="preload" [^>]*as="font"[^>]*>/)[0]
 html=html.replace(font,'')
 const preload=`<script>if(!ClinicLanguage.en&&document.documentElement.dataset.cover==='journal'&&!location.search&&window.top===window&&document.querySelector('link[as="image"]')){let image=document.createElement('link');image.rel='preload';image.as='image';image.href='${wordmark}';image.fetchPriority='high';document.head.append(image)}</script>`
 const retry=`<script>
 window.addEventListener('error',e=>{
  if(!e.target.matches?.('link[rel="stylesheet"],script[src]'))return
  document.getElementById('book-start')?.remove()
  document.documentElement.classList.remove('story-loading')
  if(document.getElementById('retry-boot'))return
  const b=document.createElement('button');b.id='retry-boot';b.textContent=ClinicLanguage.en?'Load failed. Click to retry.':'加载中断，点击重试'
  b.style='position:fixed;z-index:99999;top:45%;left:50%;transform:translateX(-50%);font-size:18px;padding:1em;background:#fff0cf;color:#583828'
  b.onclick=()=>location.reload();document.body.append(b)
 },true)
 </script>`
 // Keep the fallback links inert. On an ordinary visit only a menu action starts
 // the game. Direct scene links and pending restores always bypass the book.
 const boot=`<template id="game-links">${font}${links.join('')}</template>
 <script>
 (()=>{
 const book=document.getElementById('book-start')
 const template=document.getElementById('game-links')
 const original=new URLSearchParams(location.search).get('framing')==='original'
 function uncompressed(){
  const source=${JSON.stringify(code.match(/src="([^"]+)"/)[1])}
  const preload=document.createElement('link')
  preload.rel='preload';preload.as='script';preload.href=source;document.head.append(preload)
  const resources=[...template.content.querySelectorAll('link[rel="stylesheet"]')].map(tag=>{
   const link=document.importNode(tag,true)
   if(link.id==='scene-framing'&&original){
    link.disabled=true;document.head.append(link);return
   }
   return new Promise(done=>{link.onload=done;document.head.append(link)})
  })
  template.remove()
  Promise.all(resources).then(()=>{const s=document.createElement('script');s.src=source;document.body.append(s)})
 }
 const pack=${JSON.stringify(pack)}
 let pending
 async function unpack(url){
  const response=await fetch(url,{priority:'high',cache:'force-cache'})
  if(!response.ok)throw Error('No game archive')
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).text()
 }
 function prepare(){
  if(pending)return pending
  document.head.append(document.importNode(template.content.querySelector('link[as="font"]'),true))
  pending=Promise.all([unpack(pack.styles).then(JSON.parse),unpack(pack.logic),
   ClinicLanguage.en?unpack(pack.english):'window.EnglishText='+JSON.stringify(pack.answer)+';'
  ]).catch(()=>null)
  return pending
 }
 const compressed=location.protocol!=='file:'&&window.DecompressionStream
 if(compressed)window.prepareClinicBoot=prepare
 async function start(){
  if(!window.startClinic)return
  delete window.prepareClinicBoot
  delete window.startClinic
  const scene=new URLSearchParams(location.search).get('demo')
  const views=${JSON.stringify(views)}
  if(Object.hasOwn(views,scene)){
   const image=document.createElement('link')
   image.rel='preload';image.as='image';image.href=views[scene];image.fetchPriority='high'
   document.head.append(image)
  }
  if(original)document.documentElement.dataset.framing='original'
  if(!compressed)return uncompressed()
  const data=await prepare()
  pending=null
  if(!data)return uncompressed()
  template.remove()
  const [[css,framing],logic,catalog]=data
  const code=catalog+logic
  const styles=document.createElement('style'),frame=document.createElement('style')
  styles.textContent=css;frame.id='scene-framing';frame.textContent=framing
  if(original)frame.media='not all'
  document.head.append(styles,frame)
  const script=document.createElement('script')
  script.textContent=code
  document.body.append(script)
  script.remove()
 }
 window.startClinic=start
 if(!book||book.hasAttribute('data-pending'))start()
 })()
 </script>`
 return html.replace('<!--book-->',()=>retry+preload+init).replace('</body>',()=>boot+'</body>')
}
