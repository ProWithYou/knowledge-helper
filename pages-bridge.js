/* GitHub Pages serves prebuilt official-data snapshots. */
(()=>{
 const original=window.fetch.bind(window),base='/knowledge-helper/';
 window.pagesAudioLinks=original(base+'audio-links.json').then(r=>r.json()).catch(()=>({}));
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const catalogIndex=original(base+'catalog-index.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
 const error=()=>new Response(JSON.stringify({error:'이 자료는 웹 버전에 아직 저장되지 않았습니다. 로컬 앱에서 열어 주세요.'}),{status:503,headers:{'Content-Type':'application/json'}});
 const canonical=(route,b)=>{
  if(route==='/api/daily')return {date:b.date,lang:b.lang};
  if(route==='/api/sync')return {kind:b.kind,year:b.year,week:b.week,languages:b.languages};
  if(route==='/api/availability')return {year:b.year,week:b.week,languages:b.languages};
  if(route==='/api/bible')return {book:b.book,chapter:b.chapter,languages:b.languages,versions:b.versions||{}};
  return b;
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
  if(route==='/api/direct-publication'){
   let snap=await chapterSnapshot,entries=Object.entries(body.sources||{});
   if(snap&&entries.length&&entries.every(([l,r])=>snap.docs?.[l]?.url===r.url)){
    let docs=Object.fromEntries(entries.map(([l])=>[l,snap.docs[l]]));
    return new Response(JSON.stringify({docs,errors:[]}),{headers:{'Content-Type':'application/json'}});
   }
  }
  if(route==='/api/catalog'){
   let index=await catalogIndex,id=index[JSON.stringify([body.lang,body.path||[]])];
   if(id){let r=await original(base+'pages-data/'+id+'.json',{cache:'no-cache'});if(r.ok)return r}
  }
  let id=await hash(route+'\n'+JSON.stringify(canonical(route,body)));
  let r=await original(base+'pages-data/'+id+'.json',{cache:'no-store'});return r.ok?r:error();
 };
})();
