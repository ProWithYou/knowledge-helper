// Official JW publication indexes. Each language has its own index numbering.
module.exports=function({get,parse,walk,txt,langs,regions,siteLang}){
 const labels={
  ko:{insight:/^통찰$/,index:/^색인$/},en:{insight:/^Insight$/i,index:/^Index$/i},
  ru:{insight:/Понимание|Проницательность/i,index:/^Указатель/i},
  es:{insight:/Perspicacia/i,index:/^Índice/i},fr:{insight:/Étude perspicace/i,index:/^Index/i},
  ja:{insight:/洞察/,index:/索引/},zh:{insight:/洞悉/,index:/索引/},zht:{insight:/洞悉/,index:/索引/}
 };
 const kinds=['glossary','insight','index','organization'];
 const site=l=>siteLang[l]||l;
 const base=l=>'https://wol.jw.org/'+site(l)+'/wol/';
 const stem=l=>regions[l]+'/'+langs[l];
 function absolute(u,origin){try{let x=new URL(u,origin);return x.hostname==='wol.jw.org'&&x.protocol==='https:'?x.href:''}catch{return ''}}
 function links(tree,url){
  let area=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('scalableui'))[0]||tree;
  return walk(area,n=>n.tag==='a'&&n.attrs.href).map(n=>({url:absolute(n.attrs.href,url),title:txt(n)})).filter(x=>x.url&&x.title);
 }
 function docId(u){return u.match(/\/wol\/(?:d|pc)\/[^/]+\/[^/]+\/(\d{7,12})(?:\/|$)/)?.[1]||''}
 function valid(l,u){
  if(!langs[l]||typeof u!=='string')return false;
  try{let x=new URL(u);return x.origin==='https://wol.jw.org'&&x.pathname.startsWith('/'+site(l)+'/wol/')&&
   (x.pathname.includes('/'+stem(l)+'/'))&&/^\/[\w-]+\/wol\/(?:d|pc|lv|publication)\//i.test(x.pathname)}catch{return false}
 }
 async function root(l,kind){
  if(!langs[l]||!kinds.includes(kind))throw Error('언어와 자료를 확인하세요.');
  if(kind==='glossary'||kind==='organization')return base(l)+'publication/'+stem(l)+'/'+(kind==='glossary'?'nwtstg':'od');
  if(kind==='index')return base(l)+'d/'+stem(l)+'/1102014955';
  let u=base(l)+'lv/'+stem(l)+'/0',a=links(parse(await get(u)),u).find(x=>labels[l].insight.test(x.title)&&x.url.includes('/wol/lv/'));
  if(!a)throw Error('이 언어의 통찰 목차를 찾지 못했습니다.');return a.url;
 }
 function body(tree){return walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0]||walk(tree,n=>n.tag==='article')[0]}
 function titleOf(tree){let h=walk(tree,n=>n.tag==='h1')[0];return h?txt(h):''}
 function articleEntries(tree,url,kind){
  let area=body(tree);if(!area)return [];
  let doc=docId(url),out=[];
  if(kind==='index'){
   let rows=walk(area,n=>n.tag==='p');let current=null;
   for(let n of rows){
    let cl=(n.attrs.class||'').split(/\s+/);
    if(cl.includes('sm')){
     let strong=walk(n,c=>c.tag==='strong')[0],title=strong?txt(strong).replace(/[:：]$/,''):txt(n);
     if(!title)continue;
     current={id:'index:'+doc+':'+(n.attrs['data-pid']||n.attrs.id),title,url,kind,description:txt(n),reference:''};out.push(current);
    }else if(current&&current.description.length<500){current.description+=' · '+txt(n)}
   }
   return out;
  }
  if(kind==='organization'){
   let nodes=walk(area,n=>/^(h[2-4]|p)$/.test(n.tag)),current=null;
   for(let n of nodes){
    if(/^h[2-4]$/.test(n.tag)){
     let title=txt(n),pid=n.attrs['data-pid']||n.attrs.id;if(!title||!pid)continue;
     current={id:'organization:'+doc+':'+pid,title,url,kind,description:''};out.push(current);
    }else if(current&&current.description.length<700)current.description+=(current.description?' ':'')+txt(n);
   }
   if(!out.length){let title=titleOf(tree);if(title)out.push({id:'organization:'+doc,title,url,kind,description:txt(area).slice(0,700)})}
   return out;
  }
  let title=titleOf(tree),description=walk(area,n=>n.tag==='p').map(txt).filter(Boolean).slice(0,3).join(' ').slice(0,1600);
  return title?[{id:kind+':'+doc,title,url,kind,description}]:[];
 }
 async function page({lang,kind,url,detail=false}){
  if(!langs[lang]||!kinds.includes(kind))throw Error('자료 종류 오류');
  if(!url)url=await root(lang,kind);
  if(!valid(lang,url))throw Error('공식 자료 주소 오류');
  let tree=parse(await get(url)),doc=docId(url);
  if(detail&&doc)return {entries:articleEntries(tree,url,kind),next:[],url};
  if(kind==='index')return {entries:articleEntries(tree,url,kind),next:[],url};
  if(kind==='organization'&&doc)return {entries:articleEntries(tree,url,kind),next:[],url};
  let entries=[],next=[];
  for(let a of links(tree,url)){
   let id=docId(a.url),path=new URL(a.url).pathname;
   if(kind==='glossary'){
    if(id&&/^100107/.test(id)){entries.push({id:kind+':'+id,title:a.title,url:a.url,kind});continue}
    if(path.includes('/nwtstg/')&&/\/\d+$/.test(path))next.push(a.url);
   }else if(kind==='insight'){
    if(id&&/^12\d{8}$/.test(id)){entries.push({id:kind+':'+id,title:a.title,url:a.url,kind});continue}
    if(path.includes('/wol/lv/')&&/\/0\/\d+$/.test(path)&&a.url!==url)next.push(a.url);
   }else if(kind==='organization'){
    if(id&&/^11020149\d{2}$/.test(id)&&id!=='1102014955'){next.push(a.url);continue}
    if(/\/od\/\d+$/.test(path))next.push(a.url);
   }
  }
  return {entries,next:[...new Set(next)].filter(u=>u!==url&&valid(lang,u)),url};
 }
 return {page,root};
};
