const fs=require('fs'),path=require('path'),crypto=require('crypto'),{blocks}=require('../server');
const pages=process.argv[2],out=path.join(pages,'study-publications');fs.mkdirSync(out,{recursive:true});
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'),urls=new Set();
for(const file of fs.readdirSync(path.join(pages,'pages-data'))){
 try{let d=JSON.parse(fs.readFileSync(path.join(pages,'pages-data',file)));
 for(const v of Object.values(d.results||{}))for(const b of v.blocks||[])for(const r of b.refs||[])
  if(/(?:「용하」|wcg\s*(?:chap\.|гл\.)|勇\s*\d+章)/i.test(r.text)&&/\/wol\/pc\//.test(r.href))urls.add(new URL(r.href,v.url).href);
 }catch{}
}
async function main(){
 let queue=[...urls],failed=0;
 async function worker(){while(queue.length){let url=queue.shift();try{
 let r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(r.status);
 let html=await r.text(),bs=blocks(html,true);if(!bs.some(b=>b.kind==='image'))throw Error('No illustrations');
 let title=(html.match(/<title>([^<]+?)(?: &mdash; | — |<\/title>)/i)?.[1]||'회중 성서 연구').replace(/&amp;/g,'&');
 let lang=new URL(url).pathname.split('/')[1];if(lang==='cmn-Hans')lang='zh';if(lang==='cmn-Hant')lang='zht';
 fs.writeFileSync(path.join(out,hash(url)+'.json'),JSON.stringify({url,title,label:'',blocks:bs,lang}));
 }catch(e){failed++;console.error(url,e.message)}}}
 await Promise.all(Array.from({length:4},worker));console.log('Study chapters',urls.size-failed,'/',urls.size);
}
main().catch(e=>{console.error(e);process.exitCode=1});
