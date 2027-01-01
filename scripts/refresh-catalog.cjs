const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=path.resolve(process.argv[2]),dir=path.join(out,'pages-data'),origin=process.env.READER_ORIGIN||'http://127.0.0.1:4389';
fs.mkdirSync(dir,{recursive:true});
function save(body,data){let id=crypto.createHash('sha256').update('/api/catalog\n'+JSON.stringify(body)).digest('hex');fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(data))}
async function get(lang,p){
 let body={lang,path:p},r=await fetch(origin+'/api/catalog',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
 if(!r.ok)throw Error(r.status);let d=await r.json();save(body,d);return d;
}
async function main(){
 let jobs=[],ok=0,fail=0;
 for(let l of ['ko','en','ru','zh','ja']){
  try{let root=await get(l,[]);ok++;for(let i=0;i<root.cards.length;i++)jobs.push([l,[i]])}catch(e){fail++;console.error(l,e.message)}
 }
 let n=0;async function worker(){while(n<jobs.length){let [l,p]=jobs[n++];try{
  const page=await get(l,p);ok++;
  // The first catalog category contains Bible editions.
  if(p.length===1&&p[0]===0){
   for(const [i,card] of page.cards.entries())if(card.kind==='lv')jobs.push([l,[0,i]]);
  }
 }catch(e){fail++;console.error(l,p,e.message)}}}
 await Promise.all(Array.from({length:3},worker));console.log('Catalog pages',ok,'failed',fail);if(!ok)process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
