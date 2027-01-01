// Refresh official Bible recording links and verse markers. No audio files are downloaded.
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'../public/bible-audio');fs.mkdirSync(dir,{recursive:true});
const codes={ko:'KO',en:'E',ru:'U',zh:'CHS',ja:'J',zht:'CH',es:'S',fr:'F'};
function seconds(x){return typeof x==='number'?x:String(x).split(':').reduce((n,v)=>n*60+Number(v),0)}
const only=process.argv.find(x=>x.startsWith('--book='))?.split('=')[1];
let jobs=[];for(let [lang,code] of Object.entries(codes))for(let book=1;book<=66;book++){
 if(only&&book!==Number(only))continue;
 let file=path.join(dir,lang+'-'+book+'.json');
 if(process.argv.includes('--refresh')||!fs.existsSync(file))jobs.push({lang,code,book,file});
}
let ok=0,failed=0;
async function worker(){
 while(jobs.length){
  let {lang,code,book,file}=jobs.shift(),data;
  for(let attempt=0;attempt<3;attempt++)try{
   let url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=nwt&booknum='+book+'&fileformat=MP3&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
   let r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(r.status);
   data=await r.json();break;
  }catch{if(attempt<2)await new Promise(r=>setTimeout(r,500*(attempt+1)))}
  if(!data){failed++;continue}
  let chapters={};
  for(let f of data.files?.[code]?.MP3||[]){
   let ch=Number(f.markers?.bibleBookChapter),src=f.file?.url;
   if(!ch||!src||!f.markers?.markers?.length)continue;
   let u=new URL(src);if(u.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(u.hostname))continue;
   let markers=f.markers.markers.map(m=>({verse:Number(m.verseNumber),start:seconds(m.startTime),end:seconds(m.startTime)+seconds(m.duration)})).filter(m=>m.verse>0&&Number.isFinite(m.start)&&m.end>m.start);
   if(markers.length)chapters[ch]={src,markers};
  }
  if(Object.keys(chapters).length)fs.writeFileSync(file,JSON.stringify(chapters));
  ok++;
 }
}
Promise.all(Array.from({length:10},worker)).then(()=>console.log('Books',ok,'failed',failed)).catch(e=>{console.error(e);process.exitCode=1});
