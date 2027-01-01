const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),snap=process.argv[2],codes={ko:'KO',en:'E',ru:'U',zh:'CHS',ja:'J',zht:'CH'};
async function main(){
 const docs=new Map(),books=new Map(),out={};
 for(const n of fs.readdirSync(snap)){
  let d=JSON.parse(fs.readFileSync(path.join(snap,n),'utf8'));
  for(const [l,x] of Object.entries(d.results||{})){
   if(x?.audio?.docid&&codes[l])docs.set(l+':'+x.audio.docid,[l,x.audio.docid]);
   if(d.audio?.[l]&&codes[l]&&Array.isArray(x)&&x[0]?.book){} 
  }
 }
 for(let l of Object.keys(codes))for(let book=1;book<=1;book++)books.set(l+':'+book,[l,book]);
 const jobs=[...Array.from(docs,([k,[l,id]])=>({key:'doc:'+k,l,query:'docid='+id})),...Array.from(books,([k,[l,b]])=>({key:'book:'+k,l,query:'pub=nwt&booknum='+b}))];
 let i=0;async function worker(){while(i<jobs.length){let j=jobs[i++];try{
 let c=codes[j.l],u='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?'+j.query+'&output=json&fileformat=MP3&alllangs=0&langwritten='+c+'&txtCMSLang='+c;
 let r=await fetch(u,{signal:AbortSignal.timeout(30000)});if(!r.ok)continue;
 let d=await r.json(),files=d.files?.[c]?.MP3||[];
 if(j.key.startsWith('doc:')){let f=files.find(f=>f.file?.url&&f.markers?.markers?.length);if(f)out[j.key]=f.file.url}
 else for(let f of files){let ch=Number(f.markers?.bibleBookChapter);if(ch>=1&&ch<=3&&f.file?.url)out[j.key+':'+ch]=f.file.url}
 }catch(e){console.error(j.key,e.message)}}}
 await Promise.all(Array.from({length:4},worker));
 fs.writeFileSync(path.join(root,'public','audio-links.json'),JSON.stringify(out));console.log('Audio links',Object.keys(out).length);
}
main().catch(console.error);
