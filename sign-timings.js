const fs=require('fs'),fsp=fs.promises,path=require('path'),os=require('os');
const {execFile}=require('child_process'),{promisify}=require('util');
const run=promisify(execFile);
const dir=path.join(__dirname,'data','sign-timings'),pending=new Map();
let compiler;
async function executable(){
 if(process.platform!=='darwin')throw Error('수어 절 번호 분석은 현재 macOS에서 지원합니다.');
 if(!compiler)compiler=(async()=>{
  let tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'mr-sign-')),bin=path.join(tmp,'SignTimings');
  try{
   await run('/usr/bin/swiftc',['-swift-version','5','-module-cache-path',path.join(tmp,'cache'),path.join(__dirname,'native','SignTimings.swift'),'-o',bin],{timeout:180000});
   process.once('exit',()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}});
   return bin;
  }catch{await fsp.rm(tmp,{recursive:true,force:true});throw Error('수어 분석에 필요한 macOS Swift 개발 도구를 확인하세요.')}
 })().catch(e=>{compiler=null;throw e});
 return compiler;
}
async function timings(lang,book,chapter,info){
 let key=lang+'-'+book+'-'+chapter,file=path.join(dir,key+'.json');
 try{return JSON.parse(await fsp.readFile(file,'utf8'))}catch{}
 if(!pending.has(key))pending.set(key,(async()=>{
  let bin=await executable(),tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'mr-sign-video-'));
  try{
   let response=await fetch(info.analysisUrl||info.url,{signal:AbortSignal.timeout(180000)});
   if(!response.ok)throw Error('공식 수어 영상 다운로드 실패');
   let video=path.join(tmp,'video.mp4');
   const {pipeline}=require('stream/promises'),{Readable,Transform}=require('stream');
   let size=0,limit=new Transform({transform(c,e,cb){size+=c.length;cb(size>500000000?Error('영상 크기 제한 초과'):null,c)}});
   await pipeline(Readable.fromWeb(response.body),limit,fs.createWriteStream(video));
   let {stdout}=await run(bin,[video,String(chapter)],{timeout:1800000,maxBuffer:1024*1024});
   let result=JSON.parse(stdout);
   if(!Object.keys(result.starts||{}).length)throw Error('화면에서 절 번호를 확인하지 못했습니다.');
   await fsp.mkdir(dir,{recursive:true});await fsp.writeFile(file,JSON.stringify(result));return result;
  }finally{await fsp.rm(tmp,{recursive:true,force:true})}
 })().finally(()=>pending.delete(key)));
 return pending.get(key);
}
module.exports={timings};
