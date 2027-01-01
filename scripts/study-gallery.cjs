const fs=require('fs'),path=require('path');
const {walk,parse}=require('../server');
async function build(dir){
 const jobs=new Map();
 for(const file of fs.readdirSync(dir)){
  const f=path.join(dir,file),data=JSON.parse(fs.readFileSync(f));
  for(const doc of Object.values(data))for(const group of doc?.groups||[])for(const row of group.rows){
   if(!row.src&&row.href?.includes('/wol/gallery/')&&row.image?.includes('/thumbnail')){
    if(!jobs.has(row.id))jobs.set(row.id,[]);
    jobs.get(row.id).push({row,f});
   }
  }
 }
 const get=async url=>{
  const r=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error(r.status);return r;
 };
 let count=0;
 for(const [id,entries] of jobs){
  try{
   const first=entries[0].row;
   const tree=parse(await (await get(first.href)).text());
   const selected=walk(tree,n=>n.attrs['data-docid']===id)[0];
   const ref=selected&&walk(selected,n=>n.attrs['data-json-src']?.includes('/wol/vidlink/'))[0]?.attrs['data-json-src'];
   if(!ref)continue;
   const query=new URL(ref,'https://wol.jw.org').search;
   for(const {row,f} of entries){
    const [,, , ,region,lib]=new URL(row.href).pathname.split('/');
    const result=await (await get('https://wol.jw.org/wol/vidlink/'+region+'/'+lib+query)).json();
    const mp4=Object.values(result.files||{})[0]?.MP4;
    const src=(mp4?.find(v=>v.label==='480p')||mp4?.[0])?.file?.url;
    if(!src)continue;
    const data=JSON.parse(fs.readFileSync(f));
    for(const doc of Object.values(data))for(const g of doc?.groups||[])for(const r of g.rows)if(r.href===row.href)r.src=src;
    fs.writeFileSync(f,JSON.stringify(data));count++;
   }
  }catch(e){console.warn(id,e.message);if(['403','429'].includes(e.message))break}
 }
 console.log('Study gallery videos',count);
}
module.exports=build;
if(require.main===module)build(process.argv[2]);
