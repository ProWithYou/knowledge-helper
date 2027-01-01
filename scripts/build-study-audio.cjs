const fs=require('fs'),path=require('path');
const {narrationInfo}=require('../server');
const root=path.resolve(__dirname,'..'),outFile=path.join(root,'public/study-audio.json');
const docs=Object.values(JSON.parse(fs.readFileSync(path.join(root,'public/wcg-23.json'))).docs);
if(process.argv[2]){
 for(const name of fs.readdirSync(process.argv[2])){
  if(!name.endsWith('.json'))continue;
  const d=JSON.parse(fs.readFileSync(path.join(process.argv[2],name)));
  if(d.lang&&d.url)docs.push(d);
 }
}
async function main(){
 const out=fs.existsSync(outFile)?JSON.parse(fs.readFileSync(outFile)):{};
 const jobs=[...new Map(docs.map(d=>[d.url,d])).values()].filter(d=>!out[d.url]);
 let i=0;
 async function worker(){
  while(i<jobs.length){
   const d=jobs[i++],lang=d.lang||Object.entries(JSON.parse(fs.readFileSync(path.join(root,'public/wcg-23.json'))).docs).find(([,v])=>v.url===d.url)?.[0];
   if(!lang)continue;
   try{
    const r=await fetch(d.url,{signal:AbortSignal.timeout(25000)});
    if(!r.ok)throw Error('HTTP '+r.status);
    const html=await r.text(),id=html.match(/\bdocId-(\d{7,12})\b/)?.[1];
    if(!id)throw Error('문서 번호 없음');
    const audio=await narrationInfo(id,lang,true);
    out[d.url]={...audio,docid:id};console.log(lang,id,audio.markers.length);
   }catch(e){console.log(lang,d.url,e.message)}
  }
 }
 await Promise.all(Array.from({length:4},worker));
 fs.writeFileSync(outFile,JSON.stringify(out));
}
main().catch(e=>{console.error(e);process.exitCode=1});
