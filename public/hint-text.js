// 只标记操作关键词，保留原文及阅读顺序；不将文案作为 HTML 执行。
window.HintText = (() => {
 const actions=['药剂分析仪','直接点击药剂','电脑','配药柜','打印机','档案柜','台灯','查看邮件','新邮件','现行调适指南','药剂登记表','药方','物品栏','接诊病人','阅读附件','点击附件','空白处','返回门诊'];
 function render(element,text,terms=actions){
  text=ClinicText(text);
  const words=[...new Set(Array.from(terms,ClinicText))].filter(Boolean).sort((a,b)=>b.length-a.length);
  const search=ClinicLanguage.en?text.toLowerCase():text;
  const fragment=document.createDocumentFragment();let cursor=0;
  while(cursor<text.length){
   let start=text.length,word='';
   for(const term of words){const found=search.indexOf(ClinicLanguage.en?term.toLowerCase():term,cursor);if(found>=0&&found<start){start=found;word=term}}
   fragment.append(document.createTextNode(text.slice(cursor,start)));
   if(!word)break;
   const mark=document.createElement('strong');mark.className='hint-emphasis';mark.textContent=text.slice(start,start+word.length);fragment.append(mark);cursor=start+word.length;
  }
  element.replaceChildren(fragment);
 }
 function savedPrompt(text){return text.replace('点击背包上方的信封查看','点击桌上的电脑查看').replace(/点击(?:左侧|右侧)(?:的)?配药柜/g,'点击配药柜').replace('查看台灯旁的实验记录','查看实验记录').replace('查看档案柜中的实验报告。','翻开桌上的「000」病历本，查看实验报告。')}
 return {render,savedPrompt};
})();
