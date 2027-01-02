/* GitHub Pages serves prebuilt official-data snapshots. */
(()=>{
 const original=window.fetch.bind(window),base='/knowledge-helper/';
 window.pagesAudioLinks=original(base+'audio-links.json').then(r=>r.json()).catch(()=>({}));
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const catalogIndex=original(base+'catalog-index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
 const error=()=>new Response(JSON.stringify({error:'이 자료는 웹 버전에 아직 저장되지 않았습니다. 로컬 앱에서 열어 주세요.'}),{status:503,headers:{'Content-Type':'application/json'}});
 const canonical=(route,b)=>{
  if(route==='/api/daily')return {date:b.date,lang:b.lang};
  if(route==='/api/sync')return {kind:b.kind,year:b.year,week:b.week,languages:b.languages};
  if(route==='/api/availability')return {year:b.year,week:b.week,languages:b.languages};
  if(route==='/api/bible')return {book:b.book,chapter:b.chapter,languages:b.languages,versions:b.versions||{}};
  return b;
 };
 const studyBooks=new Map();
 const studyBible=async(l,book,chapter)=>{
  if(!['ko','en','ru','es','fr','ja','zh','zht'].includes(l))return null;
  let key=l+'-'+book;
  if(!studyBooks.has(key))studyBooks.set(key,original(base+'study-bible/'+key+'.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({})));
  return (await studyBooks.get(key))[chapter]||null;
 };
 const bibleAudioBooks=new Map();
 window.pagesBibleAudio=async(lang,book,chapter)=>{
  if(!/^[a-z]+$/.test(lang)||!Number.isInteger(book)||book<1||book>66)return null;
  let key=lang+'-'+book;
  if(!bibleAudioBooks.has(key))bibleAudioBooks.set(key,original(base+'bible-audio/'+key+'.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({})));
  let entry=(await bibleAudioBooks.get(key))[chapter];
  return entry?.src&&entry?.markers?.length?{src:entry.src,byVerse:Object.fromEntries(entry.markers.map(m=>[m.verse,[m.start,m.end]]))}:null;
 };
 const signIndex=original(base+'sign-chapters.json?v=9').then(r=>r.json()).catch(()=>({}));
 const signTimings=original(base+'sign-timings.json?v=10').then(r=>r.json()).catch(()=>({}));
 const markerBooks=new Map();
 window.pagesSignChapter=async(lang,book,chapter)=>{
  let index=await signIndex,entry=index[lang]?.[book]?.[chapter];
  if(!entry)return null;
  let key=lang+'-'+book;
  if(!markerBooks.has(key))markerBooks.set(key,original(base+'sign-markers/'+key+'.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({})));
  let official=(await markerBooks.get(key))[chapter];
  return {...entry,...(official||{}),timing:official||(await signTimings)[lang+'-'+book+'-'+chapter]||null};
 };
 const meetingSigns=new Map();
 window.pagesMeetingSign=async(lang,doc,pid)=>{
  if(!['kvk','ase'].includes(lang)||!/^\d{9}$/.test(doc)||!/^\d+$/.test(pid))return null;
  let year=Number(doc.slice(2,6));if(year<2000||year>2100)return null;
  let key=lang+'-'+year;
  if(!meetingSigns.has(key))meetingSigns.set(key,Promise.all([1,3,5,7,9,11].map(month=>
   original(base+'meeting-signs/'+key+'-'+month+'.json?v=1').then(r=>r.ok?r.json():{}).catch(()=>({})))));
  let docs=await meetingSigns.get(key),entry=docs.map(d=>d[doc]).find(Boolean);
  if(!entry)return null;
  let range=entry.ranges[pid];
  return {url:entry.url,timed:!!range,...(range?{start:range[0],end:range[1]}:{})};
 };
 const chapterSnapshot=original(base+'wcg-23.json').then(r=>r.json()).catch(()=>null);
 window.fetch=async(input,init={})=>{
  let raw=typeof input==='string'?input:input.url,u=new URL(raw,location.href);
  if(u.origin!==location.origin||!u.pathname.startsWith(base+'api/'))return original(input,init);
  let route='/'+u.pathname.slice(base.length),body;
  try{body=typeof init.body==='string'?JSON.parse(init.body):null}catch{}
  if(!body)return error();
  if((route==='/api/sync'||route==='/api/bible'||route==='/api/availability')&&Array.isArray(body.languages)){
   let parts=await Promise.all(body.languages.map(async l=>{
    let b=canonical(route,{...body,languages:[l]});
    let id=await hash(route+'\n'+JSON.stringify(b));
    try{let r=await original(base+'pages-data/'+id+'.json',{cache:'no-store'});return r.ok?await r.json():null}catch{return null}
   }));
   if(route==='/api/bible'){
    const regions={ko:['ko','r8','lp-ko','신세계역 성경'],en:['en','r1','lp-e','New World Translation'],ru:['ru','r2','lp-u','Перевод «Новый мир»']};
    await Promise.all(body.languages.map(async(l,i)=>{
     if(parts[i]?.results?.[l]||!regions[l]||!Number.isInteger(body.book)||body.book<1||body.book>66)return;
     try{
      let r=await original(base+'bible-fallback/'+l+'-'+body.book+'.json');
      if(!r.ok)return;
      let verses=(await r.json())[String(body.chapter)];if(!verses?.length)return;
      let [site,region,library,title]=regions[l],url='https://wol.jw.org/'+site+'/wol/b/'+region+'/'+library+'/nwt/'+body.book+'/'+body.chapter;
      parts[i]={results:{[l]:verses},urls:{[l]:url},editions:{[l]:{code:'nwt',title,url,available:[{code:'nwt',title}]}},audio:{},errors:[]};
     }catch{}
    }));
   }
   if(route==='/api/bible')await Promise.all(body.languages.map(async(l,i)=>{
    if(body.versions?.[l]==='nwt')return;
    let study=await studyBible(l,body.book,body.chapter);if(!study?.verses?.length)return;
    let part=parts[i]||{results:{},urls:{},audio:{},editions:{},errors:[]};
    let baseEdition=part.editions?.[l]?.available?.find(e=>e.code==='nwt')||{code:'nwt',title:({ko:'신세계역 성경',en:'New World Translation',ru:'Перевод «Новый мир»'})[l]||'New World Translation'};
    let edition={code:'nwtsty',title:study.title,url:study.url};
    let paragraphs=new Map((part.results[l]||[]).map(v=>[v.num,v.paragraph]));
    part.results[l]=study.verses.map(v=>({...v,paragraph:paragraphs.get(v.num)??v.num}));part.urls[l]=study.url;part.editions[l]={...edition,available:[baseEdition,edition]};parts[i]=part;
   }));
   let valid=parts.filter(Boolean);if(!valid.length)return error();
   let result={...valid[0],errors:parts.flatMap(x=>x?.errors||[])};
   for(let prop of ['results','urls','audio','editions','available'])if(valid.some(x=>x[prop]))result[prop]=Object.assign({},...valid.map(x=>x[prop]||{}));
   return new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json'}});
  }
  if(route==='/api/theocratic/page'){
   let normalized={lang:body.lang,kind:body.kind};
   if(body.url)normalized.url=body.url;
   if(body.detail)normalized.detail=true;
   let id=await hash(JSON.stringify(normalized));
   let r=await original(base+'theocratic-data/'+id+'.json',{cache:'no-cache'});
   return r.ok?r:error();
  }
  if(route==='/api/publication'){
   const index=await original(base+'meeting-references/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
   const refs=index[body.sources?.[body.lang]+'\n'+body.label];
   if(!refs)return error();
   const docs={};
   await Promise.all(Object.entries(refs).map(async([lang,ref])=>{
    try{
     const r=await original(base+'meeting-references/'+await hash(ref.url)+'.json');
     if(r.ok)docs[lang]={...await r.json(),label:ref.text};
    }catch{}
   }));
   return docs[body.lang]?Response.json({docs,errors:[]}):error();
  }
  if(route==='/api/direct-publication'){
   let entries=Object.entries(body.sources||{}),docs={};
   await Promise.all(entries.map(async([l,ref])=>{
    try{let u=new URL(ref.url);if(u.origin!=='https://wol.jw.org')return;
     let r=await original(base+'study-publications/'+await hash(u.href)+'.json');
     if(r.ok)docs[l]=await r.json();
    }catch{}
   }));
   if(Object.keys(docs).length)return new Response(JSON.stringify({docs,errors:[]}),{headers:{'Content-Type':'application/json'}});

   let snap=await chapterSnapshot;
   if(snap&&entries.length&&entries.every(([l,r])=>snap.docs?.[l]?.url===r.url)){
    let docs=Object.fromEntries(entries.map(([l])=>[l,snap.docs[l]]));
    return new Response(JSON.stringify({docs,errors:[]}),{headers:{'Content-Type':'application/json'}});
   }
  }
  if(route==='/api/catalog'){
   const index=await catalogIndex,path=body.path||[],id=index[JSON.stringify([body.lang,path])];
   if(!id)return error();
   const r=await original(base+'pages-data/'+id+'.json',{cache:'no-cache'});
   if(!r.ok)return error();
   const data=await r.json();
   if(data.docs){
    const doc=data.docs[body.lang];if(!doc)return error();
    return Response.json({url:doc.url,title:doc.title,readable:true,cards:[],docs:data.docs});
   }
   data.cards.forEach((card,i)=>{card.external=!index[JSON.stringify([body.lang,[...path,i]])]});
   return Response.json(data);
  }
  let id=await hash(route+'\n'+JSON.stringify(canonical(route,body)));
  let r=await original(base+'pages-data/'+id+'.json',{cache:'no-store'});return r.ok?r:error();
 };
})();
