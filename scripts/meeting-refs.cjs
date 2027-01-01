const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {blocks,walk,parse,txt}=require('../server');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
async function extract(url){
 const u=new URL(url);
 if(u.origin!=='https://wol.jw.org'||!/^\/[a-z-]+\/wol\/pc\//i.test(u.pathname))throw Error('invalid reference');
 const get=url=>fetch(url,{redirect:'manual',signal:AbortSignal.timeout(18000)});
 let r=await get(u),range;
 if(r.headers.has('location')){
  const target=new URL(r.headers.get('location'),u);
  if(target.origin!==u.origin||!target.pathname.includes('/wol/d/'))throw Error('unexpected target');
  range=target.hash.match(/h=(\d+):\d+-(\d+):(\d+)/);
  r=await get(target);
 }
 if(!r.ok)throw Error(r.status);
 const html=await r.text();
 const lines=blocks(html,true).filter(b=>{
  const n=Number(String(b.id).replace(/^p/,''));
  return b.text&&b.kind!=='image'&&(!range||(n>=+range[1]&&n<=+range[2]-(range[3]==='0'&&range[1]!==range[2]?1:0)));
 }).map(b=>b.text);
 if(!lines.length&&range)for(const n of walk(parse(html),n=>n.tag==='p'&&+n.attrs['data-pid']>=+range[1]&&+n.attrs['data-pid']<+range[2]))if(txt(n))lines.push(txt(n));
 if(!lines.length)throw Error('empty');
 return lines;
}
async function refresh(dir,weeks){
 const out=path.join(dir,'meeting-refs');fs.mkdirSync(out,{recursive:true});
 for(const {year,week} of weeks){
  const file=path.join(out,year+'-'+week+'.json'),refs=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{},jobs=new Set();
  for(const l of ['ko','en','ru','ja','zh']){
   const f=path.join(dir,hash('/api/sync\n'+JSON.stringify({kind:'weekday',year,week,languages:[l]}))+'.json');
   if(!fs.existsSync(f))continue;
   const d=JSON.parse(fs.readFileSync(f)).results?.[l];
   for(const b of d?.blocks||[])if(b.kind!=='heading')for(const ref of b.refs||[]){
    const url=new URL(ref.href,d.url).href;
    if(!refs[url])jobs.add(url);
    if(ref.href.endsWith('/0')&&/,[ ]*\d+항$/.test(ref.text)){
     const extra=url.slice(0,-1)+'1';
     if(!refs[extra])jobs.add(extra);
    }
   }
  }
  if(!jobs.size)continue;
  const q=[...jobs];let blocked=false;
  async function worker(){while(!blocked&&q.length){
   const url=q.shift();
   try{refs[url]=await extract(url)}catch(e){console.warn(url,e.message);if(['403','429'].includes(e.message))blocked=true}
  }}
  await Promise.all(Array.from({length:2},worker));
  if(Object.keys(refs).length)fs.writeFileSync(file,JSON.stringify(refs));
  if(blocked)return;
  console.log(year,week,Object.keys(refs).length);
 }
}
module.exports={refresh,extract};
if(require.main===module)refresh(path.join(process.argv[2],'pages-data'),process.argv.slice(3).map(s=>{let [year,week]=s.split('-').map(Number);return {year,week}}));
