// 登记表特写：保留夹板外观，正文与美术独立，方便后续维护内容。
window.RegisterScene = (() => {
  const data = MedicineRegisterData;
  const main = document.querySelector('main');
  let active = false, closing = false, previousFocus = null;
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
    const topWidth=Math.min(fw*.485,innerWidth*.9),bottomWidth=topWidth;
    const center=fw/2,y0=fh*.192,y1=fh*.875,W=topWidth,H=y1-y0;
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
    SceneMotion.reveal(layer, frame.querySelector('.register-backdrop'));
    paper.focus({ preventScroll: true });ReadingHint.arm('register',layer);
  }
  function close() {
    if (!active || closing || StoryPrompt.active || GameClock.paused) return;ReadingHint.stop('register');DialogueJournal.action('收起了药剂登记表。');
    closing = true;
    SceneMotion.exit(layer, () => {
      closing = false;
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
