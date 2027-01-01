/* Local reading aids. Russian dictionary: zdarsch/russian-stress-marker (MIT).
   Russian morphology: Az.js / OpenCorpora. Pinyin: pinyin-pro (MIT). */
(function(root){
 'use strict';
 let fsa=null, pending=null, morphPending=null;
 const labels=new Map(), special={129:'а\u0301',131:'е',140:'и',144:'а\u0301',154:'е\u0301',156:'о',157:'и\u0301',158:'о\u0301',159:'у\u0301',161:'у',165:'ы',178:'ы\u0301',179:'э\u0301',184:'ё',186:'ю\u0301',188:'э',189:'ю',190:'я',191:'я\u0301'};
 // The source dictionary uses Windows-1251 with additional accented vowels.
 for(let n=224;n<=255;n++)labels.set(n,String.fromCharCode(n+848));
 for(let [n,s] of Object.entries(special))labels.set(+n,s);
 // Grave forms in the source are also stressed vowels.
 for(let [n,s] of Object.entries({129:'а́',131:'е́',140:'и́',156:'о́',161:'у́',165:'ы́',188:'э́',189:'ю́',190:'я́'}))labels.set(+n,s);
 const plain=s=>s.toLowerCase().replace(/\u0301/g,'').replace(/ё/g,'е');
 const memo=new Map();
 function loadStress(){
  if(!pending)pending=fetch('/knowledge-helper/vendor/ru-stress/dictionary').then(r=>{if(!r.ok)throw Error('dictionary');return r.arrayBuffer()}).then(b=>{fsa=new Uint32Array(b)}).catch(()=>{pending=null});
  return pending;
 }
 function stress(word){
  if(!fsa||!/^[а-яё]+$/iu.test(word))return word;
  let lower=word.toLowerCase(),key=lower;if(memo.has(key))return restore(memo.get(key),word);
  let matches=new Set(),visited=0;
  function walk(pos,idx,out){
   if(++visited>3000||idx>=fsa.length||matches.size>1)return;
   for(let j=idx;j<fsa.length;j++){
    let edge=fsa[j],label=labels.get(edge>>>24),next=(edge&0xffffff)>>>2;
    if(label&&plain(label)===plain(lower[pos]||'')&&!(lower[pos]==='ё'&&label!=='ё')){
     if(pos===lower.length-1){if(edge&1)matches.add(out+label)}
     else walk(pos+1,next,out+label);
    }
    if(edge&2)break;
   }
  }
  walk(0,0,'');let result=matches.size===1?[...matches][0]:lower;
  // Do not add a mark to one-syllable words or to ё.
  if((result.match(/[аеёиоуыэюя]/giu)||[]).length<2)result=result.replace(/\u0301/g,'');
  if(memo.size>50000)memo.clear();memo.set(key,result);return restore(result,word);
 }
 function restore(s,original){
  if(!s)return original;let i=0;return [...s].map(c=>{if(c==='\u0301')return c;let old=original[i++];return old&&old===old.toUpperCase()?c.toUpperCase():c}).join('');
 }
 function loadScript(src){return new Promise((resolve,reject)=>{let s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})}
 function morph(){
  if(!morphPending)morphPending=(async()=>{
   if(!root.Az?.Morph)await loadScript('/knowledge-helper/vendor/az/az.min.js');
   await new Promise((resolve,reject)=>root.Az.Morph.init('/knowledge-helper/vendor/az/dicts',(e)=>e?reject(e):resolve()));
   return root.Az.Morph;
  })().catch(e=>{morphPending=null;throw e});
  return morphPending;
 }
 async function analyze(word){
  if(!/^[а-яё]+$/iu.test(word))return [];
  let m=await morph(),p=m(word.toLowerCase(),{parsers:['Dictionary'],stutter:false});
  return p.slice(0,6).map(x=>({lemma:String(x.normalize()||x),case:x.tag.CAse||'',pos:x.tag.POS||'',number:x.tag.sing?'sing':x.tag.plur?'plur':'',score:x.score})).filter(x=>x.lemma);
 }
 root.ReadingAids={loadStress,stress,analyze};
})(globalThis);
