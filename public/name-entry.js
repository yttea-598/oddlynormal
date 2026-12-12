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
