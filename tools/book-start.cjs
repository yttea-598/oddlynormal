// Only used on a fresh visit. Reuse the real book, lettering, button and page styles.
// The normal save/load path always owns returning players, demos and replay frames.
module.exports=function bookStart({html,js,css,menuFont,first,wordmark}){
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
 html:not([data-running]) body{margin:0;background:#2d3446}
 html:not([data-running]) main{visibility:hidden}
 </style>
 <script>
 (()=>{
 const enabled=()=>{
  if(location.search||window.self!==window.top||document.documentElement.dataset.cover!=='journal')return false
  try{return !Object.keys(localStorage).some(k=>k.startsWith(clinicStoragePrefix+'crock.'))&&!sessionStorage.getItem(clinicStoragePrefix+'crock.saves.v1.pending')}catch{return false}
 }
 if(!enabled())return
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
 let choice
 let warm
 const next=()=>{if(!warm){warm=new Image();warm.fetchPriority="high";warm.src=${JSON.stringify(first||"seaside/h1.png")}}}
 for(const label of labels)journalEntry(menu,label,()=>{
  if(choice)return
  choice=label
  if(label==='开始游戏')next()
  menu.setAttribute('aria-busy','true')
  if(label==='开始游戏'&&!document.fullscreenElement)document.documentElement.requestFullscreen?.()?.catch(()=>{})
  const status=document.createElement('output')
  status.textContent='载入中…';world.append(status)
 },label==='继续游戏')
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
 const cover=world.querySelector('.title-landscape')
 const onReady=()=>{if(!wrap.isConnected||world.classList.contains('art-ready'))return;world.classList.add('art-ready');performance.mark('book-ready');if(!navigator.connection?.saveData&&document.visibilityState==='visible')next()}
 cover.addEventListener('load',onReady,{once:true})
 cover.addEventListener('error',()=>wrap.remove(),{once:true})
 document.body.prepend(wrap)
 if(cover.complete&&cover.naturalWidth)onReady()
 window.finishBookStart=function transfer(){
  if(pressed){release=transfer;return}
  release=null
  window.removeEventListener('pointerup',up,true)
  window.removeEventListener('pointercancel',up,true)
  if(!wrap.isConnected)return
  const focused=shadow.activeElement?.getAttribute('aria-label')
  const selected=choice||focused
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
 const preload=`<script>if(document.documentElement.dataset.cover==='journal'&&!location.search&&window.top===window){let image=document.createElement('link');image.rel='preload';image.as='image';image.href='${wordmark}';image.fetchPriority='high';document.head.append(image)}</script>`
 const retry=`<script>
 window.addEventListener('error',e=>{
  if(!e.target.matches?.('link[rel="stylesheet"],script[src]'))return
  document.getElementById('book-start')?.remove()
  document.documentElement.classList.remove('story-loading')
  if(document.getElementById('retry-boot'))return
  const b=document.createElement('button');b.id='retry-boot';b.textContent='加载中断，点击重试'
  b.style='position:fixed;z-index:99999;top:45%;left:50%;transform:translateX(-50%);font-size:18px;padding:1em;background:#fff0cf;color:#583828'
  b.onclick=()=>location.reload();document.body.append(b)
 },true)
 </script>`
 // Keep speculative parsing of the full game from competing with the book.
 // Start even if the cover fails, or is slow. CSS must be ready before game layout.
 const boot=`<template id="game-links">${font}${links.join('')}</template>
 <script>
 (()=>{
 const book=document.getElementById('book-start')?.shadowRoot?.querySelector('.title-landscape')
 let started=false
 const start=()=>{
  if(started)return
  started=true
  const source=${JSON.stringify(code.match(/src="([^"]+)"/)[1])}
  const preload=document.createElement('link')
  preload.rel='preload';preload.as='script';preload.href=source;document.head.append(preload)
  const template=document.getElementById('game-links')
  const resources=[...template.content.querySelectorAll('link')].map(tag=>{
   const link=document.importNode(tag,true)
   if(link.rel==='preload'){document.head.append(link);return}
   if(link.id==='scene-framing'&&new URLSearchParams(location.search).get('framing')==='original'){
    document.documentElement.dataset.framing='original'
    link.disabled=true;document.head.append(link);return
   }
   return new Promise(done=>{link.onload=done;document.head.append(link)})
  })
  template.remove()
  Promise.all(resources).then(()=>{const s=document.createElement('script');s.src=source;document.body.append(s)})
 }
 if(book&&!book.complete){
  book.addEventListener('load',start,{once:true})
  book.addEventListener('error',start,{once:true})
  setTimeout(start,1600)
 }else start()
 })()
 </script>`
 return html.replace('<body>',()=>'<body>'+retry+preload+init).replace('</body>',()=>boot+'</body>')
}
