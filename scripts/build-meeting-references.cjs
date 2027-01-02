const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {blocks}=require('../server');
const pages=process.argv[2],doc=process.argv[3],out=path.join(__dirname,'../public/meeting-references');
fs.mkdirSync(out,{recursive:true});
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const versions={};
for(const file of fs.readdirSync(path.join(pages,'pages-data'))){
 try{
  let d=JSON.parse(fs.readFileSync(path.join(pages,'pages-data',file)));
  for(const [lang,v] of Object.entries(d.results||{}))if(v.url?.endsWith('/'+doc)&&v.blocks?.length)versions[lang]=v;
 }catch{}
}
const index={},jobs=new Map();
for(const [lang,v] of Object.entries(versions)){
 for(const [bi,b] of v.blocks.entries())for(const [ri,r] of (b.refs||[]).entries()){
  if(!/\/wol\/pc\//.test(r.href||''))continue;
  const key=v.url+'\n'+r.text,refs={};
  for(const [l,other] of Object.entries(versions)){
   const suffix=r.href.match(/\/wol\/pc\/.*?\/(\d+\/\d+\/\d+)(?:#.*)?$/)?.[1];
   const x=suffix?other.blocks.flatMap(b=>b.refs||[]).find(x=>x.href?.endsWith('/'+suffix)):null;
   if(!x)continue;
   try{
    let url=new URL(x.href,other.url).href;
    if(!url.startsWith('https://wol.jw.org/'))continue;
    refs[l]={url,text:x.text};
    jobs.set(url,l);
   }catch{}
  }
  index[key]=refs;
 }
}
fs.writeFileSync(path.join(out,'index.json'),JSON.stringify(index));
async function worker(){
 while(jobs.size){
  const [url,lang]=jobs.entries().next().value;jobs.delete(url);
  const file=path.join(out,hash(url)+'.json');if(fs.existsSync(file))continue;
  try{
   let r=await fetch(url,{signal:AbortSignal.timeout(25000)});
   if(!r.ok)throw Error(r.status);
   let html=await r.text(),content=blocks(html,true);
   if(!content.length)throw Error('empty');
   let title=html.match(/<title>([^<]+)/i)?.[1]?.split(' — ')[0]||'출판물';
   fs.writeFileSync(file,JSON.stringify({url,title,blocks:content,lang}));
  }catch(e){console.error(url,e.message)}
 }
}
Promise.all(Array.from({length:6},worker)).then(()=>console.log('Reference entries',Object.keys(index).length));
