const fs=require('fs'),fsp=fs.promises,path=require('path'),os=require('os');
const {execFile}=require('child_process');
const {promisify}=require('util');
const {pipeline}=require('stream/promises');
const {Transform}=require('stream');
const run=promisify(execFile);
const locales={ko:'ko-KR',en:'en-US',ru:'ru-RU',es:'es-ES',fr:'fr-FR',ja:'ja-JP',zh:'zh-CN',zht:'zh-TW'};
let buildPromise,queue=Promise.resolve();
async function executable(){
 if(process.platform!=='darwin')throw Error('기기 내 음성 인식은 현재 macOS에서 지원합니다.');
 if(!buildPromise)buildPromise=(async()=>{
  let dir=await fsp.mkdtemp(path.join(os.tmpdir(),'meeting-reader-speech-'));
  let bin=path.join(dir,'LocalSpeech'),src=path.join(__dirname,'native','LocalSpeech.swift'),plist=path.join(__dirname,'native','SpeechInfo.plist');
  try{
   await run('/usr/bin/swiftc',['-swift-version','5','-module-cache-path',path.join(dir,'module-cache'),'-Xlinker','-sectcreate','-Xlinker','__TEXT','-Xlinker','__info_plist','-Xlinker',plist,src,'-o',bin],{timeout:180000,maxBuffer:1024*1024});
   process.once('exit',()=>{try{fs.rmSync(dir,{recursive:true,force:true})}catch{}});
   return bin;
  }catch{await fsp.rm(dir,{recursive:true,force:true});throw Error('macOS 명령줄 개발 도구의 Swift 컴파일러가 필요합니다.')}
 })().catch(e=>{buildPromise=null;throw e});
 return buildPromise;
}
async function recognize(req,res){
 const url=new URL(req.url,'http://localhost'),lang=url.searchParams.get('lang');
 if(!locales[lang])throw Error('지원하지 않는 언어입니다.');
 const ext=({'audio/mpeg':'mp3','audio/mp3':'mp3','audio/wav':'wav','audio/x-wav':'wav','audio/mp4':'m4a','audio/aac':'aac','audio/ogg':'ogg','audio/webm':'webm','audio/x-m4a':'m4a'})[(req.headers['content-type']||'').split(';')[0]]||'audio';
 const bin=await executable(),dir=await fsp.mkdtemp(path.join(os.tmpdir(),'meeting-reader-input-')),file=path.join(dir,'input.'+ext);
 try{
  let size=0;const limit=new Transform({transform(chunk,enc,cb){size+=chunk.length;cb(size>200*1024*1024?Error('음성 파일이 너무 큽니다.'):null,chunk)}});
  await pipeline(req,limit,fs.createWriteStream(file,{mode:0o600}));
  if(!size)throw Error('빈 음성 파일입니다.');
  const job=queue.then(()=>run(bin,[file,locales[lang]],{timeout:1800000,maxBuffer:32*1024*1024}));
  queue=job.catch(()=>{});
  let output;
  try{output=await job}catch(e){
   if(e.killed||e.signal)throw Error('기기 음성 인식 프로세스가 중단되었습니다. macOS 시스템 설정의 개인정보 보호 및 보안 > 음성 인식 권한을 확인하고 앱을 다시 실행하세요.');
   throw Error('기기 음성 인식 실행에 실패했습니다. macOS 음성 인식 권한과 명령줄 개발 도구를 확인하세요.');
  }
  let data;
  try{data=JSON.parse(output.stdout)}catch{throw Error('기기 음성 인식 결과를 읽을 수 없습니다. macOS 음성 인식 권한을 확인하세요.')}
  if(data.error)throw Error(data.error);
  if(!Array.isArray(data.segments)||!data.segments.length)throw Error('인식된 발화가 없습니다.');
  return data;
 }finally{await fsp.rm(dir,{recursive:true,force:true})}
}
module.exports={recognize};
