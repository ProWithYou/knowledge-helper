// Conservative evidence check using local multilingual dictionary equivalents.
// Absence of evidence is treated as unknown, never as proof of equivalence.
(function(root){
 const stop=new Set('the a an and or of to in on at for is are was were be been it its this that with from by as we our you your he she they their them his her not also will can do does did have has had what which who when how why all more some but if so than into about'.split(' '));
 function tokens(text,lang){
  let parts;
  try{parts=[...new Intl.Segmenter(lang==='zht'?'zh':lang,{granularity:'word'}).segment(text)].filter(x=>x.isWordLike).map(x=>x.segment)}
  catch{parts=String(text).match(/[\p{L}\p{N}]+/gu)||[]}
  return [...new Set(parts.map(x=>x.toLowerCase().normalize('NFC')).filter(x=>x.length>1&&!/^\d+$/.test(x)))].slice(0,60);
 }
 function assess(a,b,ta,tb){
  let na=(a.match(/\d+/g)||[]).join(','),nb=(b.match(/\d+/g)||[]).join(',');
  if(na!==nb)return {status:'unmatched',reason:'numbers'};
  const negative=/(?:\b(?:not|never|no|не|нет|никогда|no|nunca|pas|jamais)\b|않|없|못|아니|ない|ません|なかった|不|没有|沒有|沒)/iu;
  if(negative.test(a)!==negative.test(b))return {status:'unknown',reason:'polarity'};
  let left=ta.map(v=>new Set(v.filter(x=>x&&!stop.has(x)))),right=tb.map(v=>new Set(v.filter(x=>x&&!stop.has(x))));
  let used=new Set(),hits=0;
  for(let s of left){
   let i=right.findIndex((t,k)=>!used.has(k)&&[...s].some(x=>t.has(x)));
   if(i>=0){used.add(i);hits++}
  }
  let coverage=Math.min(hits/Math.max(1,left.length),hits/Math.max(1,right.length));
  return {status:hits>=2&&coverage>=.35?'supported':'unknown',hits,coverage};
 }
 const api={tokens,assess};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SemanticCheck=api;
})(typeof window==='undefined'?globalThis:window);
