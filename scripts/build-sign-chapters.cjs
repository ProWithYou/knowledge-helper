// Refresh official sign Bible chapter links, retaining previously available books on errors.
const fs=require('fs'),path=require('path');
const file=path.join(__dirname,'../public/sign-chapters.json');
let index={};try{index=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
async function main(){
 for(const [lang,code] of Object.entries({kvk:'KSL',ase:'ASL'})){
  index[lang]||={};let books=Array.from({length:66},(_,i)=>i+1);
  await Promise.all(Array.from({length:4},async()=>{while(books.length){
   let book=books.shift();
   try{
    let url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=nwt&booknum='+book+'&fileformat=MP4&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
    let response=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(response.status);
    let files=(await response.json()).files?.[code]?.MP4||[],chapters={};
    for(let f of files){
     let u=new URL(f.file?.url||'https://invalid');
     if(u.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(u.hostname))continue;
     if(!chapters[f.track]||f.frameHeight>chapters[f.track].height)chapters[f.track]={url:u.href,height:f.frameHeight,title:f.title};
    }
    if(Object.keys(chapters).length)index[lang][book]=chapters;
   }catch(e){console.warn(code,book,e.message)}
  }}));
 }
 fs.writeFileSync(file,JSON.stringify(index));
}
main().catch(e=>{console.error(e);process.exitCode=1});
