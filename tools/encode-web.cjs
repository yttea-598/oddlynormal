// Optional maintenance command. The checked-in delivery files can be reused without sharp.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),sharp=require('sharp')
const dest=path.join(__dirname,'web-media'),root=path.join(__dirname,'..','public')
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
async function encode(){
 fs.mkdirSync(dest,{recursive:true})
 const table={}
 for(const file of fs.readdirSync(path.join(root,'seaside')).sort()){
  if(!file.endsWith('.png'))continue
  const key='seaside/'+file,buf=fs.readFileSync(path.join(root,key))
  if(buf.length<32000)continue
  const im=sharp(buf),m=await im.metadata()
  const quality=file==='cover-journal.png'?85:m.hasAlpha?94:90
  const data=await im.webp({quality,alphaQuality:100,effort:5,smartSubsample:true}).toBuffer()
  if(data.length>=buf.length*.9)continue
  const out=sharp(data),mm=await out.metadata()
  if(mm.width!==m.width||mm.height!==m.height||mm.hasAlpha!==m.hasAlpha)throw Error(file+' invalid dimensions')
  if(m.hasAlpha){
   const alpha=object=>object.extractChannel('alpha').raw().toBuffer()
   if(!(await alpha(sharp(buf))).equals(await alpha(out)))throw Error(file+' invalid alpha')
  }
  const target=file.slice(0,-4)+'.webp'
  fs.writeFileSync(path.join(dest,target),data)
  table[key]={source:digest(buf),file:target,sha256:digest(data)}
  if(file==='ledger.png'){
   // Small paper labels never display the register's lettering or full image.
   const paper=await sharp(buf).resize({width:640,withoutEnlargement:true}).webp({quality:84,effort:5}).toBuffer()
   fs.writeFileSync(path.join(dest,'ledger-paper.webp'),paper)
   table[key].paper=digest(paper)
  }
  console.log(file,buf.length,data.length)
 }
 fs.writeFileSync(path.join(dest,'images.json'),JSON.stringify(table,null,2)+'\n')
}
encode().catch(e=>{console.error(e);process.exitCode=1})
