const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=path.resolve(process.argv[2],'pages-data'),origin=process.env.READER_ORIGIN||'http://127.0.0.1:4389';
fs.mkdirSync(dir,{recursive:true});
const file=body=>path.join(dir,crypto.createHash('sha256').update('/api/catalog\n'+JSON.stringify(body)).digest('hex')+'.json');
async function get(body){
 const r=await fetch(origin+'/api/catalog',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error(r.status);
 const d=await r.json();
 if(!d.cards.length&&!d.readable)return null;
 fs.writeFileSync(file(body),JSON.stringify(d));return d;
}
async function main(){
 let ok=0,failed=0,remaining=Number(process.env.CATALOG_LIMIT||500);
 const jobs=[],later=[];
 for(const lang of ['ko','en','ru','zh','ja'])jobs.push({lang,path:[]});
 async function visit({lang,path:p,url,priority,parents=[]}){
  const body={lang,path:p};
  try{
   let d;
   if(p.length>1&&!priority&&fs.existsSync(file(body))){
    const saved=JSON.parse(fs.readFileSync(file(body)));
    if(saved.url===url&&saved.cards?.[0]?.url)d=saved;
   }
   if(!d)d=await get(body);
   if(!d)return;
   ok++;
   for(const [i,card] of d.cards.entries()){
    if(!card.url||parents.includes(card.url)||card.kind==='d'||card.kind==='b'||p.length>=11)continue;
    const urgent=priority||(p.length===1&&/20[0-9]{2}/.test(card.title)&&card.title.includes(String(new Date().getFullYear()))&&lang==='ko');
    const job={lang,path:[...p,i],url:card.url,priority:urgent,parents:[...parents,d.url]};
    const firstBranch=lang==='ko'&&p.slice(1).every(n=>n===0)&&i===0;
    if(!p.length||urgent||firstBranch||p.length===1&&(lang==='ko'||p[0]===0||i===0))jobs.push(job);
    else later.push(job);
   }
  }catch(e){failed++;console.warn(lang,p,e.message)}
 }
 async function worker(){
  while(jobs.length||later.length){
   if(jobs.length)await visit(jobs.shift());
   else {
    const job=later.shift(),f=file({lang:job.lang,path:job.path});
    if(!fs.existsSync(f)&&remaining--<=0)continue;
    await visit(job);
   }
  }
 }
 await Promise.all(Array.from({length:4},worker));
 console.log('Catalog pages',ok,'failed',failed);if(!ok)process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
