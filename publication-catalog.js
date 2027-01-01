module.exports=({get,parse,walk,txt,langs,regions,siteLang,blocks})=>{
 const cache=new Map();
 function root(lang){if(!langs[lang])throw Error('지원하지 않는 언어입니다.');return 'https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/lv/'+regions[lang]+'/'+langs[lang]+'/0'}
 function valid(url,lang){
  try{let u=new URL(url);return u.origin==='https://wol.jw.org'&&u.pathname.startsWith(new URL(root(lang)).pathname.split('/wol/')[0]+'/wol/')&&/\/wol\/(?:lv|publication|d|binav|b)\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9/-]+$/i.test(u.pathname)}catch{return false}
 }
 function has(n,c){return (n.attrs.class||'').split(/\s+/).includes(c)}
 async function page(url,lang,fresh=false){
  if(!valid(url,lang))throw Error('공식 출판물 주소 오류');
  let key=lang+':'+url;
  if(fresh)cache.delete(key);
  if(!cache.has(key))cache.set(key,(async()=>{
   let html=await get(url),tree=parse(html);
   const article=walk(tree,n=>n.tag==='article'&&n.attrs.id==='article')[0];
   if(!article)throw Error('목록을 확인할 수 없습니다.');
   const directory=!url.includes('/wol/d/')&&!url.includes('/wol/b/');
   const seen=new Set();
   const cards=directory?walk(article,n=>n.tag==='a'&&!has(n,'backNav')&&n.attrs.href).map(n=>{
    let href;try{href=new URL(n.attrs.href,url).href}catch{return null}
    if(!valid(href,lang)||href.split('#')[0]===url.split('#')[0]||seen.has(href))return null;
    if(url.includes('/wol/lv/')&&!has(n,'cardContainer'))return null;
    let title=walk(n,x=>has(x,'cardLine1'))[0],sub=walk(n,x=>has(x,'cardLine2'))[0];
    title=title||walk(n,x=>has(x,'title'))[0]||n;
    if(!txt(title))return null;
    seen.add(href);
    const image=walk(n,x=>x.tag==='img'&&has(x,'cardThumbnailImage'))[0]?.attrs.src;
    const thumbnail=image?.startsWith('/wol/')?new URL(image,url).href:undefined;
    return {thumbnail,title:txt(title),subtitle:sub?txt(sub):'',url:href,kind:new URL(href).pathname.split('/wol/')[1].split('/')[0]};
   }).filter(Boolean):[];
   let title=txt(walk(tree,n=>n.tag==='title')[0]||{tag:'',children:[]}).split(' — ')[0];
   return {url,title,cards,html:cards.length?null:html};
  })().catch(e=>{cache.delete(key);throw e}));
  return cache.get(key);
 }
 async function resolve(lang,path){
  if(!Array.isArray(path)||path.length>12||path.some(i=>!Number.isInteger(i)||i<0||i>20000))throw Error('목록 경로 오류');
  let p=await page(root(lang),lang),trail=[{title:'',url:p.url}],signature=[],steps=[];
  for(let i of path){
   let card=p.cards[i];if(!card)throw Error('이 언어에서 해당 항목을 찾지 못했습니다.');
   // Check publication symbols and years when comparing paths across languages.
   let u=new URL(card.url),symbol=u.pathname.match(/\/publication\/[^/]+\/[^/]+\/([^/]+)/)?.[1];
   let year=(card.title+' '+card.subtitle).match(/\b(?:19|20)\d{2}\b/)?.[0];
   signature.push({kind:card.kind,symbol:symbol||'',year:year||''});
   steps.push({index:i,count:p.cards.length,kind:card.kind,symbol:symbol||'',year:year||'',url:card.url,root:steps.length===0});
   trail.push({title:card.title,url:card.url});
   p=await page(card.url,lang);
  }
  return {...p,trail,signature,steps};
 }
 async function browse(lang,path){
  let p=await resolve(lang,path);
  return {title:p.title,trail:p.trail.map(x=>x.title),cards:p.cards,readable:!p.cards.length&&/\/wol\/d\//.test(p.url),url:p.url};
 }
 async function equivalent(base,lang){
  let p=await page(root(lang),lang);
  for(let step of base.steps){
   let card;
   if(step.symbol)card=p.cards.find(c=>new URL(c.url).pathname.match(/\/publication\/[^/]+\/[^/]+\/([^/]+)/)?.[1]===step.symbol);
   else if(step.year){
    let matches=p.cards.filter(c=>c.kind===step.kind&&(c.title+' '+c.subtitle).match(/\b(?:19|20)\d{2}\b/)?.[0]===step.year);
    if(matches.length===1)card=matches[0];
    else if(matches.length>1&&p.cards.length===step.count)card=p.cards[step.index];
   }else if(step.root&&p.cards.length===step.count)card=p.cards[step.index];
   else {
    let id=new URL(step.url).pathname.match(/\/lv\/[^/]+\/[^/]+\/0\/(\d+)$/)?.[1];
    if(id)card=p.cards.find(c=>new URL(c.url).pathname.endsWith('/0/'+id));
    if(!card&&step.kind==='d'&&p.cards.length===step.count)card=p.cards[step.index];
   }
   if(!card||card.kind!==step.kind)throw Error('대응 항목 미확인');
   p=await page(card.url,lang);
  }
  return p;
 }
 async function read(lang,path,languages){
  let base=await resolve(lang,path),docs={},errors=[];
  if(base.cards.length)throw Error('먼저 본문 항목을 선택하세요.');
  await Promise.all([...new Set([lang,...languages])].filter(l=>langs[l]).map(async l=>{
   try{
    let p=l===lang?base:await equivalent(base,l);
    if(p.cards.length)throw Error('대응 항목 미확인');
    let content=blocks(p.html);if(!content.length)throw Error('본문 없음');
    docs[l]={title:p.title,url:p.url,blocks:content,label:p.title};
   }catch{errors.push(l)}
  }));
  if(!docs[lang])throw Error('본문을 가져오지 못했습니다.');
  return {docs,errors};
 }
 async function live({lang,url,languages=[]}){
  if(!Object.hasOwn(langs,lang)||!valid(url,lang)||!Array.isArray(languages)||languages.length>30)throw Error('잘못된 출판물 요청입니다.');
  const id=new URL(url).pathname.match(/\/wol\/d\/[^/]+\/[^/]+\/(\d+)$/)?.[1];
  if(!id){
   const {title,cards}=await page(url,lang,true);
   if(!cards.length)throw Error('공식 목록을 확인하지 못했습니다.');
   return {url,title,cards,readable:false};
  }
  // Document numbers, unlike list positions, identify the same article across editions.
  const docs={},errors=[];
  await Promise.all([...new Set([lang,...languages])].filter(l=>Object.hasOwn(langs,l)).map(async l=>{
   try{
    const target=root(l).replace('/wol/lv/','/wol/d/').replace(/0$/,id);
    const html=await get(target),tree=parse(html);
    const title=txt(walk(tree,n=>n.tag==='title')[0]||{tag:'',children:[]}).split(' — ')[0];
    const content=blocks(html,true);
    if(!content.some(b=>b.text))throw Error('empty');
    docs[l]={url:target,title,label:title,blocks:content};
   }catch{errors.push(l)}
  }));
  if(!docs[lang])throw Error('기본 언어의 공식 본문을 가져오지 못했습니다.');
  return {url,title:docs[lang].title,cards:[],docs,errors,readable:true};
 }
 return {browse,read,live};
};
