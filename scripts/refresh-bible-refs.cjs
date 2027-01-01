// Cache chapters referenced by the published meeting snapshots.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),vm=require('vm');
const root=path.resolve(process.argv[2]),dir=path.join(root,'pages-data');
const app=fs.readFileSync('public/app.js','utf8');
const short=vm.runInNewContext(app.match(/const koShort=(.*?);/)[1]);
const full=vm.runInNewContext(app.match(/let bibleBooks=(.*?);/)[1]);
const map=new Map([...short.map((s,i)=>[s,i+1]),...full.map((s,i)=>[s,i+1])]);
const re=new RegExp('('+[...map.keys()].sort((a,b)=>b.length-a.length).join('|')+')\\s+(\\d{1,3})\\s*:\\s*\\d{1,3}','gu');
const refs=new Map([['26:9',[26,9]],['26:10',[26,10]]]);
for(let file of fs.readdirSync(dir)){
 try{
  let d=JSON.parse(fs.readFileSync(path.join(dir,file))),r=d.results?.ko;
  if(!r?.blocks)continue;
  for(let block of r.blocks)for(let m of String(block.text||'').matchAll(re)){
   let book=map.get(m[1]),chapter=Number(m[2]);if(book&&chapter>0&&chapter<=150)refs.set(book+':'+chapter,[book,chapter]);
  }
 }catch{}
}
function name(book,chapter,lang){
 let body={book,chapter,languages:[lang],versions:{}};
 return crypto.createHash('sha256').update('/api/bible\n'+JSON.stringify(body)).digest('hex')+'.json';
}
async function worker(queue){
 while(queue.length){
  let [book,chapter]=queue.shift(),langs=['ko','en','ru','zh','ja'].filter(l=>!fs.existsSync(path.join(dir,name(book,chapter,l))));
  if(!langs.length)continue;
  try{
   let r=await fetch((process.env.READER_ORIGIN||'http://127.0.0.1:4389')+'/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book,chapter,languages:langs,versions:{},skipAudio:true}),signal:AbortSignal.timeout(240000)});
   if(!r.ok)throw Error(r.status);
   let d=await r.json();
   for(let l of langs)if(d.results?.[l]){
    let part={results:{[l]:d.results[l]},urls:{[l]:d.urls?.[l]},editions:{[l]:d.editions?.[l]},audio:{},errors:[]};
    fs.writeFileSync(path.join(dir,name(book,chapter,l)),JSON.stringify(part));
   }
  }catch(e){console.error(book,chapter,e.message)}
 }
}
let queue=[...refs.values()].slice(0,Number(process.env.MAX_BIBLE_REFS||60));
Promise.all(Array.from({length:3},()=>worker(queue))).then(()=>console.log('Referenced chapters checked',refs.size)).catch(console.error);
