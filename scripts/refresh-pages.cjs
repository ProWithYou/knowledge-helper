const fs=require('fs'),path=require('path'),crypto=require('crypto');
const out=path.resolve(process.argv[2]),origin=process.env.READER_ORIGIN||'http://127.0.0.1:4173';
const langs=['ko','en','ru','zh','ja'],codes={ko:'KO',en:'E',ru:'U',zh:'CHS',ja:'J'};
const dir=path.join(out,'pages-data');fs.mkdirSync(dir,{recursive:true});
const linkFile=path.join(out,'audio-links.json');
let links={};try{links=JSON.parse(fs.readFileSync(linkFile,'utf8'))}catch{}
function week(d){let x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));let year=x.getUTCFullYear();return {year,week:Math.ceil(((x-Date.UTC(year,0,1))/86400000+1)/7)}}
function write(route,body,data){let id=crypto.createHash('sha256').update(route+'\n'+JSON.stringify(body)).digest('hex');fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(data))}
async function post(route,body){let r=await fetch(origin+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(300000)});if(!r.ok)throw Error(route+' '+r.status);return r.json()}
async function audio(l,id){
 let k='doc:'+l+':'+id;if(links[k])return;
 try{let c=codes[l],r=await fetch('https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?docid='+id+'&output=json&fileformat=MP3&alllangs=0&langwritten='+c+'&txtCMSLang='+c,{signal:AbortSignal.timeout(30000)});if(!r.ok)return;let d=await r.json(),f=d.files?.[c]?.MP3?.find(x=>x.file?.url&&x.markers?.markers?.length);if(f)links[k]=f.file.url}catch{}
}
async function main(){
 let count=0,fail=0;
 for(let n=-4;n<Number(process.env.WEEKS||8);n++){
  let w=week(new Date(Date.now()+n*604800000));
  for(let kind of ['weekday','weekend']){
   try{
    let body={kind,year:w.year,week:w.week,languages:langs},d=await post('/api/sync',body);
    for(let l of langs){let v=d.results?.[l];if(!v)continue;
     write('/api/sync',{kind,year:w.year,week:w.week,languages:[l]},{...d,results:{[l]:v},errors:[]});
     if(v.audio?.docid)await audio(l,v.audio.docid);count++;
    }
    write('/api/sync',body,d);
   }catch(e){fail++;console.error(e.message)}
  }
  try{let body={year:w.year,week:w.week,languages:langs},d=await post('/api/availability',body);
   write('/api/availability',body,d);
   for(let l of langs)if(d.available?.[l])write('/api/availability',{year:w.year,week:w.week,languages:[l]},{...d,available:{[l]:d.available[l]}});
  }catch(e){fail++;console.error(e.message)}
 }
 fs.writeFileSync(linkFile,JSON.stringify(links));console.log('Updated language documents:',count,'errors:',fail);if(!count)process.exitCode=1;
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
