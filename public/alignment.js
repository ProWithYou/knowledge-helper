(function(root){
 function tokens(text,lang){
  let s=String(text||'').normalize('NFC').toLowerCase().replace(/\u0301/g,'');
  try{return [...new Intl.Segmenter(lang==='zht'?'zh':lang,{granularity:'word'}).segment(s)].filter(x=>x.isWordLike).map(x=>x.segment.replace(/[^\p{L}\p{N}]/gu,'')).filter(Boolean)}
  catch{return s.match(/[\p{L}\p{N}]+/gu)||[]}
 }
 function similarity(a,b){
  if(a===b)return 3;
  if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>2)return 0;
  if(a.slice(0,4)!==b.slice(0,4))return 0;
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
   let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;
  }
  return row[b.length]<=2?1:0;
 }
 function align(units,segments,lang){
  let source=units.flatMap((s,unit)=>tokens(s,lang).map(word=>({word,unit})));
  let spoken=segments.flatMap(s=>{
   let words=tokens(s.text,lang),total=words.reduce((a,w)=>a+w.length,0),pos=0;
   return words.map(word=>{let start=s.start+(s.end-s.start)*pos/total;pos+=word.length;return {word,start,end:s.start+(s.end-s.start)*pos/total}});
  });
  let n=source.length,m=spoken.length;if(!n||!m||n*m>8000000)return null;
  let width=m+1,dirs=new Uint8Array((n+1)*width),prev=new Float32Array(width);
  for(let i=1;i<=n;i++){
   let curr=new Float32Array(width);
   for(let j=1;j<=m;j++){
    let sim=similarity(source[i-1].word,spoken[j-1].word);
    let diag=sim?prev[j-1]+sim:-1,up=prev[j],left=curr[j-1],idx=i*width+j;
    if(diag>=up&&diag>=left&&sim){curr[j]=diag;dirs[idx]=1}
    else if(up>=left){curr[j]=up;dirs[idx]=2}
    else{curr[j]=left;dirs[idx]=3}
   }prev=curr;
  }
  let hits=Array.from({length:units.length},()=>[]),i=n,j=m;
  while(i&&j){let d=dirs[i*width+j];if(d===1){hits[source[i-1].unit].push(spoken[j-1]);i--;j--}else if(d===2)i--;else j--}
  let counts=Array(units.length).fill(0);source.forEach(x=>counts[x.unit]++);
  let ranges=hits.map((h,k)=>{
   if(!h.length||h.length/Math.max(1,counts[k])<.5)return null;
   return [Math.min(...h.map(x=>x.start)),Math.max(...h.map(x=>x.end))];
  });
  if(hits.reduce((a,h)=>a+h.length,0)/n<.55)return null;
  for(let k=0;k<ranges.length-1;k++)if(ranges[k]&&ranges[k+1]){
   let mid=(ranges[k][1]+ranges[k+1][0])/2;ranges[k][1]=mid;ranges[k+1][0]=mid;
  }
  return ranges.map(r=>r&&r[1]>r[0]?r.map(x=>+x.toFixed(3)):null);
 }
 // Only accept cuts at actual recognition segment boundaries, with every
 // source token accounted for in order. No character-length interpolation.
 function verifiedRanges(units,segments,lang,duration){
  if(!units.length||!segments.length||!(duration>0))return null;
  const expected=units.map(x=>tokens(x,lang));
  if(expected.some(x=>!x.length))return null;
  const wanted=expected.flat(),spoken=segments.flatMap(s=>tokens(s.text,lang));
  if(wanted.length!==spoken.length||wanted.some((w,i)=>w!==spoken[i]))return null;
  let ends=new Map(),n=0,last=0;
  for(let s of segments){
   if(!Number.isFinite(s.start)||!Number.isFinite(s.end)||s.start<last||s.end<s.start||s.end>duration+.05)return null;
   n+=tokens(s.text,lang).length;ends.set(n,s.end);last=s.end;
  }
  let bounds=[0],count=0;
  for(let i=0;i<expected.length-1;i++){
   count+=expected[i].length;
   if(!ends.has(count)||ends.get(count)<=bounds.at(-1))return null;
   bounds.push(ends.get(count));
  }
  bounds.push(duration);
  return bounds.slice(0,-1).map((t,i)=>[t,bounds[i+1]]);
 }
 function wordAlign(text,segments,lang){
  let spans=[];
  try{for(let x of new Intl.Segmenter(lang==='zht'?'zh':lang,{granularity:'word'}).segment(text))if(x.isWordLike)spans.push({text:x.segment,offset:x.index,endOffset:x.index+x.segment.length})}
  catch{for(let x of text.matchAll(/[\\p{L}\\p{N}]+/gu))spans.push({text:x[0],offset:x.index,endOffset:x.index+x[0].length})}
  let ranges=align(spans.map(x=>x.text),segments,lang);if(!ranges)return null;
  return spans.flatMap((s,i)=>ranges[i]?[{offset:s.offset,endOffset:s.endOffset,start:ranges[i][0],end:ranges[i][1]}]:[]);
 }
 const api={align,tokens,wordAlign,verifiedRanges};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SpeechAlignment=api;
})(typeof window==='undefined'?globalThis:window);
