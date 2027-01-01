const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=path.resolve(process.argv[2]),origin=process.env.READER_ORIGIN||'http://127.0.0.1:4173';
const langs=['ko','en','ru','zh','ja'],codes={ko:'KO',en:'E',ru:'U',zh:'CHS',ja:'J'};
const dir=path.join(out,'pages-data');fs.mkdirSync(dir,{recursive:true});
const linkFile=path.join(out,'audio-links.json');
let links={};try{links=JSON.parse(fs.readFileSync(linkFile,'utf8'))}catch{}
function week(d){let x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));let year=x.getUTCFullYear();return {year,week:Math.ceil(((x-Date.UTC(year,0,1))/86400000+1)/7)}}
function file(route,body){let id=crypto.createHash('sha256').update(route+'\n'+JSON.stringify(body)).digest('hex');return path.join(dir,id+'.json')}
function write(route,body,data){fs.writeFileSync(file(route,body),JSON.stringify(data))}
async function post(route,body){let r=await fetch(origin+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(300000)});if(!r.ok)throw Error(route+' '+r.status);return r.json()}
async function audio(l,id){
 let k='doc:'+l+':'+id;if(links[k])return;
 try{let c=codes[l],r=await fetch('https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?docid='+id+'&output=json&fileformat=MP3&alllangs=0&langwritten='+c+'&txtCMSLang='+c,{signal:AbortSignal.timeout(30000)});if(!r.ok)return;let d=await r.json(),f=d.files?.[c]?.MP3?.find(x=>x.file?.url&&x.markers?.markers?.length);if(f)links[k]=f.file.url}catch{}
}
async function main(){
 const weeks=new Map(),jobs=[],route='/api/sync',today=Date.now();
 const at=n=>week(new Date(today+n*604800000));
 let saved=0,failed=0;
 function queue(n){
  const w=at(n),before=jobs.length;
  weeks.set(n,w);
  for(const kind of ['weekend','weekday'])for(const lang of langs){
   const body={kind,...w,languages:[lang]};
   const filename=file(route,body);
   if(fs.existsSync(filename)&&!process.env.REBUILD){
    const v=JSON.parse(fs.readFileSync(filename)).results?.[lang];
    if(v?.blocks?.length&&(kind==='weekday'||v.header?.color||v.layoutVersion>=6)){
     if(v.audio?.docid&&!links['doc:'+lang+':'+v.audio.docid])jobs.push({body,lang,audioOnly:v.audio.docid});
     continue;
    }
   }
   jobs.push({body,lang});
  }
  return jobs.length>before;
 }
 for(let n=0;n<Number(process.env.WEEKS||9);n++)queue(n);
 // Fill missing historical weeks in batches. Rotate the starting point so
 // unavailable issues cannot keep older weeks out of the queue.
 const cursor=path.join(dir,'meeting-history.json');
 let next=1;
 if(fs.existsSync(cursor))next=JSON.parse(fs.readFileSync(cursor)).next;
 if(process.env.FROM_START)next=5;
 for(let n=1;n<=4;n++)queue(-n);
 let batches=0;
 while(batches<Number(process.env.HISTORY||12)&&at(-next).year>=2016){
  if(next>4&&queue(-next))batches++;
  next++;
 }
 if(at(-next).year<2016)next=5;
 async function worker(){
  while(jobs.length){
   const {body,lang,audioOnly}=jobs.shift();
   if(audioOnly){await audio(lang,audioOnly);continue}
   try{
    const d=await post(route,{...body,linkImages:true}),v=d.results?.[lang];
    if(!v?.blocks?.length)throw Error('empty article');
    v.layoutVersion=6;write(route,body,d);saved++;
    if(v.audio?.docid)await audio(lang,v.audio.docid);
   }catch(e){failed++;console.warn(body.year,body.week,body.kind,lang,e.message)}
  }
 }
 await Promise.all(Array.from({length:4},worker));
 // Revisit saved articles as well as newly discovered weeks, in small batches.
 const refCursor=path.join(dir,'reference-history.json');
 let offset=fs.existsSync(refCursor)?JSON.parse(fs.readFileSync(refCursor)).offset:5;
 const refWeeks=Array.from(weeks.values()).slice(0,Number(process.env.WEEKS||9)+4);
 for(let n=0;n<4;n++){
  if(at(-offset).year<2016)offset=5;
  refWeeks.push(at(-offset++));
 }
 await require('./meeting-refs.cjs').refresh(dir,refWeeks);
 fs.writeFileSync(refCursor,JSON.stringify({offset}));
 for(const w of weeks.values())for(const lang of langs){
  const body={...w,languages:[lang]};
  const kinds=['weekday','weekend'].filter(kind=>fs.existsSync(file(route,{kind,...body})));
  if(kinds.length)write('/api/availability',body,{available:{[lang]:kinds},errors:[]});
 }
 fs.writeFileSync(cursor,JSON.stringify({next}));
 fs.writeFileSync(linkFile,JSON.stringify(links));
 const books=Array.from({length:66},(_,i)=>(i+39)%66+1);
 await require('./study-notes.cjs').build(dir,books,120);
 console.log('Saved:',saved,'unavailable:',failed);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
