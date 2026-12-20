// Run with Node before a release. The manifest preserves classic script order,
// stylesheet cascade and URLs relative to public/. No third-party build tools.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const base=path.join(__dirname,'../public'),read=name=>fs.readFileSync(path.join(base,name),'utf8')
const version=body=>crypto.createHash('sha256').update(body).digest('hex').slice(0,12);
const source=fs.readFileSync(path.join(__dirname,'index.source.html'),'utf8');
const artPaths=Object.entries(require('./seaside.json')).sort((a,b)=>b[0].length-a[0].length);
const adapt=s=>artPaths.reduce((body,[old,art])=>body.replaceAll(old,art),s);
let entry=adapt(source).replace('<!--language-->',()=>fs.readFileSync(path.join(__dirname,'language.html'),'utf8'));
const assets=new Map();
// Keep each game layer on the same canvas while the outer browser changes size.
// CSS strings, comments, URLs and media query thresholds are left untouched.
const units={vw:'unitW',vh:'unitH',dvh:'unitH',vmin:'unitMin',vmax:'unitMax'};
function frameLengths(css){
 return css.replace(/\/\*[\s\S]*?\*\/|@media[^{]*\{|url\([^)]*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|(-?(?:\d+\.)?\d+|-?\.\d+)(dvh|vw|vh|vmin|vmax)\b/g,
  (token,n,unit)=>unit?'calc('+n+' * var(--'+units[unit]+'))':token);
}
// The pipe board and its help sheet share these small SVGs. Bundle their
// sources so even a direct restore paints the devices with the pipe cells.
function bundledSource(name){
 const data=adapt(read(name)).trim();
 if(name==='brew-finish.js'){
  // Use the same SVG as the pipe icon. Only the live workstation needs movable layers.
  const svg=read('seaside/oat-filter.svg');
  const layers=svg.slice(svg.indexOf('<defs>'),svg.lastIndexOf('</svg>'))
   .replace(/<filter [\s\S]*?<\/filter>/,'').replace(' filter="url(#grain)"','')
   .replaceAll('id="','id="drain-').replaceAll('url(#','url(#drain-');
  return data.replace("'inline:filter-apparatus'",()=>JSON.stringify(layers));
 }
 if(name!=='alchemy-art.js')return data;
 return data.replace(/seaside\/oat-[\w-]+\.svg/g,file=>
  'data:image/svg+xml,'+encodeURIComponent(read(file)).replaceAll("'","%27"));
}
function bundle(ext,pattern){
 const list=Array.from(source.matchAll(pattern),match=>match[1]);
 if(!list.length||new Set(list).size!==list.length)throw Error('Invalid startup file list');
 const data=list.map(name=>'/* '+name+' */\n'+bundledSource(name)).join(ext==='js'?'\n;\n':'\n')+'\n';
 const output=ext==='js'?data+';Chapter1.start();\n':frameLengths(data)+'\n/* viewport.css */\n'+read('viewport.css');
 const name='oddly-start.'+ext;
 if(ext==='js')new vm.Script(output,{filename:name});
 const href=name+'?v='+version(output);
 let rendered=false;
 entry=entry.replace(pattern,()=>{
  if(rendered)return '';
  rendered=true;
  return ext==='js'?'<script defer src="'+href+'"></script>':'<link rel="stylesheet" href="'+href+'">';
 });
 assets.set(name,output);
 console.log(name,list.length,version(output));
}
bundle('css',/<link rel="stylesheet" href="([^"]+\.css)">/g);
bundle('js',/<script src="([^"]+\.js)"><\/script>/g);
// Run within the same deferred task, once markup and all classic scripts are ready.
if(!entry.includes('<script>Chapter1.start();</script>'))throw Error('Missing boot call');
entry=entry.replace('<script>Chapter1.start();</script>','').replace(/\n{2,}/g,'\n');
assets.set('index.html',entry);
for(const [name,content] of assets){
 if(process.argv.includes('--check')){
  if(read(name)!==content)throw Error('Run node tools/build-startup.cjs to update '+name);
 }else fs.writeFileSync(path.join(base,name),content)
}
