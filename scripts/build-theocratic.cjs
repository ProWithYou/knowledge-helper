const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=path.resolve(process.argv[2]||'public'),dir=path.join(out,'theocratic-data');
fs.mkdirSync(dir,{recursive:true});
const origin=process.env.READER_ORIGIN||'http://127.0.0.1:4389';
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const langs=(process.env.THEO_LANGS||'ko,en,ru,zh,ja').split(',');
const kinds=['glossary','insight','index','organization'];
async function fetchPage(body){
 const file=path.join(dir,hash(JSON.stringify(body))+'.json');
 if(fs.existsSync(file))return JSON.parse(fs.readFileSync(file));
 let err;
 for(let i=0;i<3;i++)try{
  let r=await fetch(origin+'/api/theocratic/page',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
  if(!r.ok)throw Error(await r.text());
  let d=await r.json();fs.writeFileSync(file,JSON.stringify(d));return d;
 }catch(e){err=e;await new Promise(r=>setTimeout(r,1000*(i+1)))}
 throw err;
}
async function group(lang,kind){
 let queue=[null],seen=new Set(),fails=0;
 while(queue.length){
  let batch=queue.splice(0,4);
  await Promise.all(batch.map(async url=>{
   try{
    let d=await fetchPage(url?{lang,kind,url}:{lang,kind});
    if(!d.url||!Array.isArray(d.entries))throw Error('invalid response');
    if(!url){let canonical=path.join(dir,hash(JSON.stringify({lang,kind,url:d.url}))+'.json');fs.writeFileSync(canonical,JSON.stringify(d))}
    for(let u of d.next||[])if(!seen.has(u)){seen.add(u);queue.push(u)}
   }catch(e){fails++;console.error(lang,kind,url,e.message.slice(0,100))}
  }));
 }
 console.log(lang,kind,'pages',seen.size+1,'failed',fails);
 if(fails)process.exitCode=1;
}
(async()=>{for(let l of langs)for(let k of kinds)await group(l,k)})().catch(e=>{console.error(e);process.exitCode=1});
