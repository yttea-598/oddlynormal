// 名字只保存在本轮游戏中。重玩从命名重新开始，不写入浏览器持久存储。
window.NameEntry=(()=>{
 const dialog=document.createElement('dialog');dialog.id='name-dialog';dialog.setAttribute('aria-labelledby','name-title');
 const portrait=(value,caption)=>'<label class="portrait-choice"><input type="radio" name="appearance" value="'+value+'"'+(value==='male'?' checked':'')+'><img alt="" width="160" height="160" data-photo="ui-assets/pharmacist-'+value+'.png" draggable="false"><span>'+caption+'</span></label>';
 dialog.innerHTML=[
  '<form id="name-form" class="name-card" novalidate>',
   '<div class="intake-heading">',
    '<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="30" stroke="currentColor" stroke-width="1.6"/><circle cx="32" cy="32" r="26.5" stroke="currentColor" stroke-dasharray="2 3"/>',
    '<path fill="currentColor" fill-rule="evenodd" d="M25 13h14v5H25zM27 20h10v4a14.7 14.7 0 1 1-10 0zM30 29h4v6h6v4h-6v6h-4v-6h-6v-4h6z"/></svg>',
    '<div><span>能力调适诊所</span><h2 id="name-title">药剂师登记</h2></div>',
    '<span class="intake-id">工作编号<br><b>STIN20213303</b></span>',
   '</div>',
   '<fieldset class="pharmacist-choice"><legend>选择性别</legend>',portrait('male','男'),portrait('female','女'),'</fieldset>',
   '<div class="name-fields">',
    '<label for="pharmacist-name">姓名</label><input id="pharmacist-name" name="pharmacist" aria-label="药剂师姓名" autocomplete="off" maxlength="48" required aria-describedby="name-help" placeholder="输入你的名字">',
    '<p id="name-help" role="status"></p>',
    '<button type="submit">领取工作证 <svg viewBox="0 0 22 16" width="22" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h17m-6-6 6 6-6 6"/></svg></button>',
   '</div>',
  '</form>'
 ].join('');
 document.body.append(dialog);
 const form=dialog.querySelector('form'),input=dialog.querySelector('#pharmacist-name'),help=dialog.querySelector('#name-help');
 const tip='1—12 个字，后续对话会使用这个名字。';
 let done=null,submitting=false;
 // 封面不请求证件照。最后一幅底片出现时才准备登记材料。
 function prepare(){
  for(const img of form.querySelectorAll('[data-photo]')){
   if(!img.hasAttribute('src')||img.complete&&!img.naturalWidth)img.src=img.dataset.photo;
  }
 }
 function open(){
  if(dialog.open)return;
  prepare();submitting=false;form.inert=false;input.value='';input.removeAttribute('aria-invalid');help.textContent=tip;
  dialog.showModal();GameMenu.sync();SceneMotion.enter(dialog);
  if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true});
  return new Promise(resolve=>done=resolve);
 }
 input.addEventListener('input',()=>{
  if(input.hasAttribute('aria-invalid')){input.removeAttribute('aria-invalid');help.textContent=tip}
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(GameClock.paused||submitting)return;
  const name=input.value.trim().replace(/[\u0000-\u001f\u007f]/g,'');
  if(!name||Array.from(name).length>12){help.textContent='请输入 1—12 个字的名字。';input.setAttribute('aria-invalid','true');input.focus();return}
  submitting=true;form.inert=true;GameState.pharmacistName=name;GameState.flags.registeredName=name;GameState.flags.pharmacistGender=form.elements.appearance.value;input.removeAttribute('aria-invalid');
  let exit;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){exit=GameClock.animate(dialog,[{opacity:1},{opacity:0}],{duration:190,easing:'ease-in-out',fill:'forwards'});await exit.finished}
  dialog.close();exit?.cancel();GameMenu.sync();done?.(name);done=null;
 });
 dialog.addEventListener('cancel',e=>e.preventDefault());
 return {open,prepare,get active(){return dialog.open}};
})();
