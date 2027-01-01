// Build official verse timings from the JW media API. Existing book files are retained unless --refresh is passed.
const fs=require('fs'),path=require('path');
const {officialMarkers,codes}=require('../official-sign-markers');
const root=path.join(__dirname,'../public'),index=JSON.parse(fs.readFileSync(path.join(root,'sign-chapters.json')));
const dir=path.join(root,'sign-markers');fs.mkdirSync(dir,{recursive:true});
const only=process.argv.find(x=>x.startsWith('--book='))?.split('=')[1];
const jobs=[];
for(let lang of Object.keys(codes))for(let [book,chapters] of Object.entries(index[lang]||{})){
 if(only&&book!==only)continue;
 let file=path.join(dir,lang+'-'+book+'.json'),data={};
 try{data=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
 jobs.push({lang,book,chapters:Object.keys(chapters),file,data});
}
let queue=[];
for(let job of jobs)for(let ch of job.chapters)if(!job.data[ch]||process.argv.includes('--refresh'))queue.push([job,Number(ch)]);
// Prioritize the example and early chapters.
queue.sort((a,b)=>Number(b[0].book==='14'&&b[1]===1)-Number(a[0].book==='14'&&a[1]===1));
let ok=0,failed=0;
async function worker(){
 while(queue.length){
  let [job,ch]=queue.shift(),result;
  for(let attempt=0;attempt<3;attempt++){
   try{result=await officialMarkers(job.lang,Number(job.book),ch);break}
   catch(e){if(attempt<2)await new Promise(r=>setTimeout(r,500*(attempt+1)))}
  }
  if(result){job.data[ch]=result;ok++;fs.writeFileSync(job.file,JSON.stringify(job.data))}
  else failed++;
  if((ok+failed)%100===0)console.log('processed',ok+failed,'success',ok,'failed',failed);
 }
}
console.log('Queued',queue.length);
Promise.all(Array.from({length:10},worker)).then(()=>console.log('Finished',ok,failed)).catch(e=>{console.error(e);process.exitCode=1});
