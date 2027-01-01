const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(process.argv[2]),dir=path.join(root,'pages-data'),index={},documents=new Map();
function add(lang,p,url,priority=false){
 const body={lang,path:p},id=crypto.createHash('sha256').update('/api/catalog\n'+JSON.stringify(body)).digest('hex');
 const file=path.join(dir,id+'.json');
 if(!fs.existsSync(file))return;
 const d=JSON.parse(fs.readFileSync(file));
 if(url&&d.url!==url||!d.cards?.length)return;
 index[JSON.stringify([lang,p])]=id;
 d.cards.forEach((card,i)=>{
  const next=[...p,i],key=JSON.stringify([lang,next]);
  if(card.kind==='d'){
   const match=card.url?.match(/\/wol\/d\/[^/]+\/[^/]+\/(\d+)$/);
   if(!match)return;
   const doc=match[1];
   if(!documents.has(doc))documents.set(doc,{keys:[],priority:0});
   const job=documents.get(doc);
   job.keys.push({key,lang});
   if(lang==='ko'&&/^(목차|차례)$/.test(card.title))job.priority=4;
   if(lang==='ko'&&process.env.FIRST_BOOK&&d.url.endsWith('/'+process.env.FIRST_BOOK))job.priority=5;
   if(/\/(sjj|sn|snnw|Ssb|sgl|snn)$/i.test(d.url)||/^(노래|찬송)\s*\d+/.test(card.title))job.song=true;
   if(lang==='ko')job.priority=Math.max(job.priority,priority?3:p.slice(1).every(n=>n===0)&&i===0?2.5:i===0?2:1);
  }else if(card.url&&card.kind!=='b'&&next.length<=12){
   add(lang,next,card.url,priority||p.length===1&&card.title.includes(String(new Date().getFullYear())));
  }
 });
}
for(const lang of ['ko','en','ru','zh','ja'])add(lang,[]);
async function main(){
 const folder=path.join(dir,'articles');
 fs.mkdirSync(folder,{recursive:true});
 const origin=process.env.READER_ORIGIN||'http://127.0.0.1:4389';
 const queue=[...documents].filter(([id,j])=>{
  if(!j.priority||j.song)return false;
  const f=path.join(folder,id+'.json');
  return !fs.existsSync(f)||!JSON.parse(fs.readFileSync(f)).multilingual;
 }).sort((a,b)=>b[1].priority-a[1].priority).slice(0,Number(process.env.ARTICLE_LIMIT||100));
 const routes={ko:'ko/wol/d/r8/lp-ko',en:'en/wol/d/r1/lp-e',ru:'ru/wol/d/r2/lp-u',zh:'cmn-Hans/wol/d/r23/lp-chs',ja:'ja/wol/d/r7/lp-j'};
 async function worker(){
  while(queue.length){
   const [id]=queue.shift(),sources={};
   for(const lang of Object.keys(routes))sources[lang]={url:'https://wol.jw.org/'+routes[lang]+'/'+id};
   try{
    const r=await fetch(origin+'/api/direct-publication',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources}),signal:AbortSignal.timeout(45000)});
    if(!r.ok)continue;
    const {docs}=await r.json();
    if(!docs.ko?.blocks?.some(b=>b.text))continue;
    const file=path.join(folder,id+'.json');
    const old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)).docs:{};
    fs.writeFileSync(file,JSON.stringify({docs:{...old,...docs},multilingual:true}));
   }catch(e){console.warn(id,e.message)}
  }
 }
 await Promise.all([worker(),worker()]);
 for(const [id,job] of documents){
  const f=path.join(folder,id+'.json');if(!fs.existsSync(f))continue;
  const {docs}=JSON.parse(fs.readFileSync(f));
  for(const {key,lang} of job.keys)if(docs[lang])index[key]='articles/'+id;
 }
 fs.writeFileSync(path.join(root,'catalog-index.json'),JSON.stringify(index));
 console.log('Indexed paths:',Object.keys(index).length,'article files:',fs.readdirSync(folder).length);
 require('./build-weekend-colors.cjs');
}
main().catch(e=>{console.error(e);process.exitCode=1});
