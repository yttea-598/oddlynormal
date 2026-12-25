// Localize at the presentation boundary. The story, journal, puzzle IDs and
// saves keep their original values, even when restoring across languages.
window.ClinicText=(()=>{
 if(!ClinicLanguage.en)return text=>text;
 const catalog=EnglishText,han=/\p{Script=Han}/u;
 const canonical=s=>s.replace(/(?:\.{3,}|…+)/g,'…').replace(/＋/g,'+').replace(/\s+/g,' ').trim();
 const lookup=new Map(),prefixes=new Map();
 for(const [key,value] of Object.entries(catalog)){
  const source=canonical(key);
  lookup.set(source,value);
  const first=source[0];
  if(!prefixes.has(first))prefixes.set(first,[]);
  prefixes.get(first).push(source);
 }
 for(const list of prefixes.values())list.sort((a,b)=>b.length-a.length);
 const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 const missing=new Set();
 const marks=new Map(Object.entries({'、':', ','。':'.','（':'(', '）':')','：':': ','，':', ','！':'!','？':'?','（！！！）':'(!!!)','？？？':'???'}));
 function translate(text){
  if(typeof text!=='string')return text;
  if(!han.test(text))return marks.get(text)||text;
  if(text.includes('\n'))return text.split('\n').map(translate).join('\n');
  const key=canonical(text);
  const name=window.GameState?.pharmacistName;
  if(name&&key===name&&name!=='药剂师')return text;
  let en=lookup.get(key);
  if(!en){
   if(key.startsWith('（')&&key.endsWith('）'))en='('+translate(key.slice(1,-1))+')';
   else en=compound(key);
  }
  en=en.replace(/\b1 additives\b/g,'1 additive').replace(/(Section \d+) section/g,'$1').replace(/(\d) %/g,'$1%');
  if(han.test(en))missing.add(key);
  return text.slice(0,text.length-text.trimStart().length)+en+text.slice(text.trimEnd().length);
 }
 // Some strings combine a patient's name, dose, chapter or date at runtime.
 // Match complete phrases before fragments, never substituting inside English.
 function compound(key){
  const mailCount=key.match(/^共\s*(\d+)\s*封$/);
  if(mailCount)return mailCount[1]+(mailCount[1]==='1'?' message':' messages');
  const file=key.match(/^(Vitra|Nox)\s*病历\s*·\s*(\d+)月(\d+)日$/);
  if(file)return file[1]+' · '+months[file[2]-1]+' '+Number(file[3]);
  const restart=key.match(/^从第([一二三四])章开头重新开始？手动存档会保留。$/);
  if(restart)return 'Restart Chapter '+('一二三四'.indexOf(restart[1])+1)+'? Your manual saves will be kept.';
  const s=key.replace(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日/g,(_,y,m,d)=>' '+months[m-1]+' '+Number(d)+(y?', '+y:'')+' ')
   .replace(/第\s*(\d+)\s*轮/g,'Round $1').replace(/第\s*(\d+)\s*章/g,'Chapter $1')
   .replace(/第\s*(\d+)\s*次/g,'#$1').replace(/第\s*(\d+)\s*页/g,'Page $1');
  if(lookup.has(s))return lookup.get(s);
  let out='';
  for(let i=0;i<s.length;){
   const match=prefixes.get(s[i])?.find(k=>s.startsWith(k,i));
   if(!match){out+=s[i++];continue}
   out+=' '+lookup.get(match)+' ';i+=match.length;
  }
  const punctuation={'（':'(','）':')','，':', ','、':', ','：':': ','！':'! ','？':'? ','。':'. ','；':'. ','「':'“','」':'”','《':'“','》':'”','　':' '};
  return out.replace(/[（），、：！？。；「」《》　]/g,c=>punctuation[c])
   .replace(/\s+/g,' ').replace(/\s+([.,!?:)”])/g,'$1').replace(/([“(])\s+/g,'$1').trim();
 }
 translate.missing=missing;
 const attributes=['title','aria-label','aria-description','aria-valuetext','alt','placeholder'];
 // The bilingual picker opts out locally. A browser setting on the whole
 // page must not turn off the game's own English interface.
 const ignore='script,style,textarea,[translate="no"]:not(html,body)';
 function localize(node){
  if(node.nodeType===Node.TEXT_NODE){
   if(node.parentElement?.closest(ignore))return;
   const value=node.data;
   if(!/[\p{Script=Han}、。（）：，！？]/u.test(value))return;
   let result=translate(value);
   // Inline emphasis is adjacent to Chinese text without word spaces.
   if(node.parentElement?.matches('p,li,.mail-meta div,#attachment-hint,.guide-copy label,figcaption')){
    if(node.previousSibling&&/^[a-zA-Z0-9“]/.test(result))result=' '+result;
    if(node.nextSibling&&/[a-zA-Z0-9,.:)!”]$/.test(result))result+=' ';
   }
   if(result!==node.data)node.data=result;
  }else if(node.nodeType===Node.ELEMENT_NODE){
   for(const key of attributes){
    const value=node.getAttribute(key);
    if(value&&han.test(value)&&!node.closest(ignore)){
     const result=translate(value);
     if(result!==value)node.setAttribute(key,result);
    }
   }
  }
 }
 function scan(node){
  localize(node);
  if(node.nodeType!==Node.ELEMENT_NODE||node.matches(ignore))return;
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walker.nextNode())localize(walker.currentNode);
 }
 // One observer covers dialog portals, SVG labels, history and late scene
 // changes without replacing live controls, handlers or player input.
 const observer=new MutationObserver(records=>{
  const added=new Set();
  for(const record of records){
   if(record.type==='childList'){for(const child of record.addedNodes)if(child.isConnected)added.add(child)}
   else if(record.target.isConnected){
    const el=record.target;
    // Reused panels keep their text nodes while hidden. Recheck them on
    // reveal as well as on insertion, including native modal dialogs.
    if(record.attributeName==='hidden'){if(!el.hidden)added.add(el)}
    else if(record.attributeName==='open'){if(el.open)added.add(el)}
    else localize(el);
   }
  }
  for(const node of added)if(!added.has(node.parentNode))scan(node);
 });
 // The bundle builds the computer, register and prompt templates AFTER
 // locale.js. Translate the completed DOM synchronously before the first
 // scene or save restore, without depending on a startup mutation batch.
 translate.mount=()=>{
  scan(document.body);
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,
   attributeFilter:[...attributes,'hidden','open']});
 };
 return translate;
})();
