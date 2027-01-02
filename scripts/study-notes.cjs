const fs=require('fs'),path=require('path'),{parse,walk}=require('../server');
const regions={ko:'ko/r8/lp-ko',en:'en/r1/lp-e',ru:'ru/r2/lp-u',ja:'ja/r7/lp-j',zh:'cmn-Hans/r23/lp-chs',zht:'cmn-Hant/r24/lp-ch',es:'es/r4/lp-s',fr:'fr/r30/lp-f'};
const has=(n,c)=>n.attrs.class?.split(/\s+/).includes(c);
const text=n=>typeof n==='string'?n:n.children.map(text).join('');
const clean=n=>text(n).replace(/\s+/g,' ').trim();
const origin='https://wol.jw.org';
const mediaCache=new Map();
async function request(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error(String(r.status));
 return r;
}
async function video(code,key){
 const url='https://b.jw-cdn.org/apis/mediator/v1/media-items/'+encodeURIComponent(code)+'/'+encodeURIComponent(key);
 if(!mediaCache.has(url))mediaCache.set(url,request(url).then(r=>r.json()).then(d=>{
  const m=d.media?.find(x=>x.languageAgnosticNaturalKey===key&&x.type==='video');
  return ['480p','360p','720p','240p'].map(q=>m?.files.find(f=>f.label===q)?.progressiveDownloadURL).find(Boolean);
 }).catch(()=>null));
 return mediaCache.get(url);
}
function verseDetails(pane){
 const details={};
 for(const section of walk(pane,n=>has(n,'section')&&/^\d+-\d+-\d+$/.test(n.attrs['data-key']||''))){
  const num=section.attrs['data-key'].split('-')[2],entry={};
  for(const group of walk(section,n=>has(n,'group'))){
   const kind=['footnote','marginal','index'].find(k=>has(group,k));if(!kind)continue;
   entry[kind]=walk(group,n=>n.tag==='li'&&has(n,'item')).map(li=>{
    if(kind==='marginal'){
     const title=walk(li,n=>has(n,'marginal')&&has(n,'title'))[0];
     return {text:title?clean(title):clean(li).replace(/^\+\s*/, '')};
    }
    if(kind==='footnote')return {text:clean(li)};
    return {text:clean(li),links:walk(li,n=>n.tag==='a'&&n.attrs.href).map(a=>({text:clean(a),url:new URL(a.attrs.href,origin).href}))};
   }).filter(x=>x.text);
  }
  if(Object.keys(entry).length)details[num]=entry;
 }
 return details;
}
async function chapter(l,b,c){
 const [site,region,lib]=regions[l].split('/');
 const url=origin+'/'+site+'/wol/b/'+region+'/'+lib+'/nwtsty/'+b+'/'+c;
 const html=await (await request(url)).text();
 const pane=walk(parse(html),n=>n.attrs.id==='studyDiscover')[0];
 if(!pane||!html.includes('value="nwtsty"'))return null;
 const groups=[];
 for(const s of walk(pane,n=>has(n,'section'))){
  const heading=walk(s,n=>n.tag==='h3')[0];if(!heading)continue;
  const outline=walk(s,n=>has(n,'summaryOverview'))[0];
  const key=s.attrs['data-key']||(outline?'outline':'intro');
  const rows=[];
  if(outline)for(const p of walk(outline,n=>n.tag==='p')){
   const a=walk(p,n=>has(n,'outlineItem'))[0];
   rows.push({id:'o'+(a?.attrs.href?.split('#')[1]||rows.length),text:clean(p),sub:!has(p,'se')});
  }
  for(const li of walk(s,n=>n.tag==='li'&&has(n,'studyNote'))){
   for(const p of walk(li,n=>n.tag==='p'&&n.attrs['data-pid'])){
    const bold=walk(p,n=>n.tag==='strong')[0];
    rows.push({id:p.attrs.id,text:clean(p),term:bold?clean(bold):''});
   }
  }
  for(const a of walk(s,n=>n.tag==='a'&&(has(n,'directLinkItem')||has(n,'galleryItem')))){
   const u=new URL(a.attrs.href,origin),img=walk(a,n=>n.tag==='img')[0]?.attrs.src;
   if(!['wol.jw.org','www.jw.org'].includes(u.hostname))continue;
   const q=u.searchParams,k=q.get('lank'),code=q.get('wtlocale');
   const item={id:k||u.pathname.split('/').at(-1),text:clean(a),href:u.href,image:img?new URL(img,origin).href:null};
   if(k&&code&&k.endsWith('_VIDEO')){
    item.src=await video(code,k);
    if(q.get('ts'))item.times=q.get('ts').split('-').map(t=>t.split(':').reduce((v,x)=>v*60+Number(x),0));
   }
   rows.push(item);
  }
  for(const li of walk(s,n=>n.tag==='li'&&has(n,'footnote')))rows.push({id:'f'+rows.filter(r=>r.id.startsWith('f')).length,text:clean(li)});
  const refs=walk(s,n=>n.tag==='li'&&has(n,'marginal')).map(clean);
  if(refs.length)rows.push({id:'refs',text:refs.join('  ')});
  if(rows.length)groups.push({key,title:clean(heading),rows});
 }
 return {url,groups,verseDetails:verseDetails(pane)};
}
async function build(dir,books,limit=80){
 const folder=path.join(dir,'study-notes');fs.mkdirSync(folder,{recursive:true});
 let left=limit;
 for(const b of books){
  const count=JSON.parse(fs.readFileSync(path.join(dir,'../study-bible/en-'+b+'.json')));
  for(const c of Object.keys(count)){
   const file=path.join(folder,b+'-'+c+'.json'),d=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
   let blocked=false,changed=false;
   const queue=Object.keys(regions).filter(l=>!(l in d));
   async function worker(){while(queue.length&&!blocked&&left>0){
    const l=queue.shift();left--;
    try{d[l]=await chapter(l,b,c);changed=true}
    catch(e){console.warn(b,c,l,e.message);if(['403','429'].includes(e.message))blocked=true}
   }}
   await Promise.all([worker(),worker(),worker(),worker()]);
   if(changed){fs.writeFileSync(file,JSON.stringify(d));console.log(b,c,Object.keys(d).length)}
   if(blocked||left<=0)return;
  }
 }
}
module.exports={build,chapter};
if(require.main===module)build(process.argv[2],[40,41,42,43],Number(process.argv[3]||80));
