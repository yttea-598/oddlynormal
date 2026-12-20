// Optional, like encode-web.cjs. The web build uses the checked-in results without sharp.
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto')
const media=path.join(__dirname,'web-media')
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
async function encode(){
 const assets={}
 for(const [name,file,transform] of [
  ['cover-journal.png','menu-cover.avif',img=>img.avif({quality:53,effort:8,chromaSubsampling:'4:4:4'})],
  ['clipboard.png','menu-icon.png',img=>img.resize({height:40}).png({palette:true,quality:80})]
 ]){
  const input=fs.readFileSync(path.join(__dirname,'../public/seaside',name))
  const data=await transform(sharp(input)).toBuffer()
  fs.writeFileSync(path.join(media,file),data)
  assets['seaside/'+name]={file,source:hash(input),sha256:hash(data)}
  console.log(file,data.length)
 }
 fs.writeFileSync(path.join(media,'entry.json'),JSON.stringify(assets,null,2)+'\n')
}
encode().catch(e=>{console.error(e);process.exitCode=1})
