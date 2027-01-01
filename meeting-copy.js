'use strict';
function meetingCopyButtons(index=-1){
 if(state.page!=='weekday')return '';
 return '<span class="meeting-export"><button type="button" class="secondary" data-action="copyMeeting" data-n="'+index+'">'+(index<0?'전체 복사':'복사')+'</button><button type="button" class="secondary" data-action="saveMeeting" data-n="'+index+'">TXT 저장</button></span>';
}
function copyLines(lines,split=true){
 const entries=Object.entries(lines).filter(([,t])=>t?.trim());
 if(!entries.length)return '';
 const parts=entries.map(([l,t])=>[l,split?sentences(t.replace(/(min|мин)\.(?=\))/gi,'$1\uE000'),l):[t]]);
 const [[,base],...rest]=parts;
 const rows=rest.every(([,a])=>a.length===base.length)?
  base.map((t,i)=>[t,...rest.map(([,a])=>a[i])]):
  DailyAlignment.group(base,Object.fromEntries(rest),a=>a.join(' ')).map(g=>[g.base,...rest.map(([l])=>g.translations[l])]);
 return rows.map(row=>row.filter(Boolean).join('\n')).join('\n\n').replaceAll('\uE000','.');
}
async function meetingText(index){
 const {year,week}=state,docs=dataset().results,langs=order().filter(l=>docs[l]?.blocks);
 const base=langs[0],blocks=docs[base].blocks,answers=read('mr-answers',{}),prefix=key()+':';
 const heading=blocks.filter(b=>b.kind==='heading')[index];
 if(index>=0&&!heading)throw Error('제목을 찾지 못했습니다.');
 const selected=[];
 for(const b of blocks.slice(heading?blocks.indexOf(heading):0)){
  if(heading&&b!==heading&&b.kind==='heading'&&b.level<=heading.level)break;
  selected.push(b);
 }
 const map=fn=>Object.fromEntries(langs.map(l=>[l,fn(l)]));
 const out=[],chapters=new Map(),missing=new Set();
 if(!heading)for(const k of ['title','reading'])out.push(copyLines(map(l=>docs[l].header?.[k]),false));
 const rows=selected.map(b=>{
  const related=map(l=>docs[l].blocks.find(x=>x.id===b.id&&x.kind===b.kind));
  const template=document.createElement('template');
  template.innerHTML=renderWords(b.text,base);
  const verses=[...template.content.querySelectorAll('[data-action="bibleRef"]')].map(el=>el.dataset);
  for(const {book,chapter} of verses){
   const id=book+':'+chapter;
   if(!chapters.has(id))chapters.set(id,fetch(new URL('api/bible',document.baseURI).href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book:+book,chapter:+chapter,languages:langs,versions:prefs.bibleVersions||{}})}).then(r=>r.json()).then(d=>d.results||{}).catch(()=>({})));
  }
  return {b,related,verses};
 });
 const refs=window.pagesAudioLinks?await fetch(new URL('pages-data/meeting-refs/'+year+'-'+week+'.json',document.baseURI).href).then(r=>r.json()).catch(()=>({})):{};
 for(const {b,related,verses} of rows){
  out.push(copyLines(map(l=>related[l]?.text),b.kind!=='heading'));
  if(b.kind==='heading')continue;
  for(const {book,chapter,verses:nums} of verses){
   const data=await chapters.get(book+':'+chapter);
   for(const num of nums.split(',')){
    const lines=map(l=>{
     const text=data[l]?.find(v=>+v.num===+num)?.text;
     if(!text)missing.add(names[l]+' '+bookNames(l)[book-1]+' '+chapter+':'+num);
     return text;
    });
    if(Object.values(lines).some(Boolean))out.push('['+bookNames(base)[book-1]+' '+chapter+':'+num+']\n'+copyLines(lines));
   }
  }
  const links=map(l=>(related[l]?.refs||[]).map(r=>({...r,url:new URL(r.href,docs[l].url).href})));
  // Some editions combine several ranges into a single link label.
  for(const l of langs)for(const r of [...links[l]]){
   if(/,\s*\d+항$/.test(r.text)&&r.url.endsWith('/0'))links[l].splice(links[l].indexOf(r)+1,0,{...r,url:r.url.slice(0,-1)+'1'});
  }
  for(let i=0;i<Math.max(...Object.values(links).map(a=>a.length));i++){
   if(!window.pagesAudioLinks)await Promise.all(langs.map(async l=>{
    const url=links[l][i]?.url;if(!url||refs[url])return;
    try{
     const r=await fetch('/api/meeting-reference',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})});
     if(r.ok)refs[url]=await r.json();
    }catch{}
   }));
   const parts=map(l=>{
    const ref=links[l][i];if(!ref)return [];
    if(!refs[ref.url]){missing.add(names[l]+' '+ref.text);return [ref.url]}
    return refs[ref.url];
   });
   out.push('[참조 · '+(links[base][i]||Object.values(links).find(a=>a[i])[i]).text+']');
   for(let j=0;j<Math.max(...Object.values(parts).map(a=>a.length));j++)out.push(copyLines(map(l=>parts[l][j])));
  }
  if(b.answerBox&&answers[prefix+b.id]?.trim())out.push('[답변]\n'+answers[prefix+b.id].trim());
 }
 if(missing.size)out.push('[본문을 불러오지 못한 참조]\n'+[...missing].join('\n'));
 return {text:out.filter(Boolean).join('\n\n'),missing:missing.size};
}
async function exportMeeting(el,index,saveFile){
 const label=el.textContent,file=state.year+'-'+state.week+'_'+(index<0?'평일집회':meetingHeadingLines(dataset(),index)[prefs.native]||'집회 순서');
 el.disabled=true;el.textContent='준비 중…';
 try{
  const result=meetingText(index);
  const blob=result.then(d=>new Blob([d.text],{type:'text/plain'}));
  try{
   if(saveFile){
    const a=document.createElement('a');a.href=URL.createObjectURL(await blob);a.download=file.replace(/[\\/:*?"<>|]/g,'_')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }else if(window.ClipboardItem&&navigator.clipboard?.write)await navigator.clipboard.write([new ClipboardItem({'text/plain':blob})]);
   else await navigator.clipboard.writeText((await result).text);
  }catch(e){
   const text=await (await blob).text();
   dialog(dlgHead('텍스트를 선택해 복사하세요')+'<textarea class="answer-box" readonly>'+esc(text)+'</textarea>');
   $('#overlay textarea').select();return;
  }
  const d=await result;
  toast((saveFile?'TXT 저장':'복사 완료')+(d.missing?' · 불러오지 못한 참조 '+d.missing+'개는 끝에 표시했습니다.':''));
 }finally{el.disabled=false;el.textContent=label}
}
