'use strict';
const BibleNotes=(()=>{
 let activeKey='',panel=null,scroll=0,currentData={};
 const cache=new Map();
 function layout(body){
  return '<div class="study-columns">'+body+'<div class="study-slot"></div></div>';
 }
 function noteText(row){
  return row.term&&row.text.startsWith(row.term)?'<strong>'+esc(row.term)+'</strong>'+esc(row.text.slice(row.term.length)):esc(row.text);
 }
 function mediaButton(row,l){
  return '<button type="button" class="study-clip" lang="'+l+'">'+(row.image?'<img loading="lazy" alt="" src="'+esc(row.image)+'">':'')+'<span><b>'+(row.src?'▶ ':'')+esc(names[l])+'</b>'+esc(row.text)+'</span></button>';
 }
 function play(host,row){
  if(!row.src){location.assign(row.href);return}
  panel.querySelectorAll('.note-player').forEach(n=>{n.querySelector('video').pause();n.remove()});
  const box=document.createElement('div'),v=document.createElement('video');
  box.className='note-player';v.controls=true;v.playsInline=true;
  const [start,end]=row.times||[];
  v.src=row.src+(end?'#t='+start+','+end:'');
  if(end){
   v.onloadedmetadata=()=>{v.currentTime=start};
   v.ontimeupdate=()=>{if(v.currentTime>=end&&!v.paused)v.pause()};
   v.onplay=()=>{if(v.currentTime>=end||v.currentTime<start)v.currentTime=start};
  }
  v.onerror=()=>{box.innerHTML='<a href="'+esc(row.href)+'">공식 영상 보기 ↗</a>'};
  box.append(v);host.after(box);v.play().catch(()=>{});
  box.scrollIntoView({block:'nearest'});
 }
 // A paragraph number follows the local word order, even within one verse.
 // These reviewed sequences use the Korean topic order as the common key.
 const topics={
  '40-1-intro':{ru:'21',default:'12'},
  '40-1-1':{ko:'123456',ja:'213456',zh:'132456',zht:'132456',default:'645231'},
  '40-1-6':{default:'12'},'40-1-16':{default:'12'},'40-1-18':{default:'12'},
  '40-1-20':{en:'012345',ru:'21345',fr:'021345',es:'021345',default:'12345'},
  '40-1-22':{ko:'12',default:'21'},
  '40-1-23':{ko:'123',zh:'123',zht:'123',default:'23'}
 };
 function corresponding(group,row,i,base,other,l){
  if(!other)return;
  if(group.key==='outline')return other.rows[i];
  if(!row.term)return other.rows.find(x=>x.id===row.id);
  const source=group.rows.filter(x=>x.term),target=other.rows.filter(x=>x.term);
  if(!target.length)return;
  const map=topics[group.key==='intro'?state.bBook+'-'+state.bChapter+'-intro':group.key];
  if(map){
   const from=map[base]||map.default,to=map[l]||map.default;
   if(from.length===source.length&&to.length===target.length)return target[to.indexOf(from[source.indexOf(row)])];
  }
  if(source.length===1&&target.length===1)return target[0];
  const signature=x=>(x.text.match(/\d+:\d+/g)||[]).join(',');
  const sig=signature(row);
  if(sig&&source.filter(x=>signature(x)===sig).length===1){
   const hits=target.filter(x=>signature(x)===sig);
   if(hits.length===1)return hits[0];
  }
  // Keep ambiguous notes together, labelled with the verse, to avoid false matches.
  return {text:target.map(x=>x.text).join('\n\n'),title:other.title};
 }
 function setupDivider(layout){
  if(layout&&!layout.querySelector('.study-divider')){
   const divider=document.createElement('div');
   divider.className='study-divider';divider.tabIndex=0;
   divider.setAttribute('role','separator');
   divider.setAttribute('aria-label','본문과 연구 노트 크기 조절');
   layout.querySelector('.study-slot').before(divider);
   let share=Number(localStorage.getItem('mr-divider-share'))||60;
   const stacked=()=>layout.getBoundingClientRect().width<735;
   const apply=()=>{
    share=Math.max(25,Math.min(75,share));
    layout.style.setProperty('--body-share',share+'%');
    layout.style.setProperty('--note-fraction',String((100-share)/100));
    layout.style.setProperty('--body-fraction',String(share/100));
    layout.style.setProperty('--bible-height',(78*share/100)+'dvh');
    layout.style.setProperty('--note-height',(78*(100-share)/100)+'dvh');
    divider.setAttribute('aria-orientation',stacked()?'horizontal':'vertical');
    divider.setAttribute('aria-valuenow',Math.round(share));
    localStorage.setItem('mr-divider-share',share);
   };
   divider.setAttribute('aria-valuemin','25');divider.setAttribute('aria-valuemax','75');
   let drag=null;
   divider.onpointerdown=e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,share,stack:stacked()};
    divider.setPointerCapture(e.pointerId);e.preventDefault();
   };
   divider.onpointermove=e=>{
    if(!drag)return;
    const size=drag.stack?layout.clientHeight:layout.clientWidth;
    const delta=drag.stack?e.clientY-drag.y:e.clientX-drag.x;
    share=drag.share+delta/Math.max(size,1)*100;apply();
   };
   divider.onpointerup=divider.onpointercancel=()=>{drag=null};
   divider.onkeydown=e=>{
    const keys=stacked()?['ArrowUp','ArrowDown']:['ArrowLeft','ArrowRight'];
    if(keys.includes(e.key)){e.preventDefault();share+=e.key===keys[0]?-5:5;apply()}
   };
   apply();
  }
 }
 function draw(data,langs){
  currentData=data;
  const available=langs.filter(l=>data[l]?.groups?.length),base=available[0];
  if(!base){panel.closest('.study-slot')?.remove();return}
  panel.innerHTML='<div class="study-heading">개요와 연구 노트 · '+esc(names[base])+'</div><div class="study-scroll"></div>';
  const layout=panel.closest('.study-columns');
  setupDivider(layout);
  const body=panel.lastElementChild;
  body.onscroll=()=>{scroll=body.scrollTop};
  for(const group of data[base].groups){
   const section=document.createElement('section');
   section.dataset.section=group.key;
   const match=group.key.match(/^\d+-\d+-(\d+)$/);
   section.innerHTML='<h3>'+(match?'<button class="study-jump" type="button">'+esc(group.title)+'</button>':esc(group.title))+'</h3>';
   if(match)section.querySelector('button').onclick=()=>{
    const num=+match[1],verse=document.getElementById('verse-'+num);
    if(!verse)return;
    if(state.expandedBible!==num)toggleVerse(num);
    requestAnimationFrame(()=>{
     const target=document.getElementById('verse-'+num);
     const prose=target?.closest('.bible-prose');
     if(prose&&prose.scrollHeight>prose.clientHeight){
      prose.scrollTo({top:prose.scrollTop+target.getBoundingClientRect().top-prose.getBoundingClientRect().top-prose.clientHeight/3,behavior:'smooth'});
     }else target?.scrollIntoView({behavior:'smooth',block:'center'});
     target?.classList.add('study-target');
     setTimeout(()=>target?.classList.remove('study-target'),2200);
     focusVerse(num);
    });
   };
   body.append(section);
   for(const [i,row] of group.rows.entries()){
    const pairs=[];
    for(const l of available){
     const other=data[l].groups.find(g=>g.key===group.key);
     const r=l===base?row:corresponding(group,row,i,base,other,l);
     if(r?.text)pairs.push([l,r]);
    }
    const block=document.createElement('div');
    block.className='study-entry'+(row.sub?' sub':'');section.append(block);
    if(row.href){
     for(const [lang,r] of pairs){
      if(!r.src&&lang!==base)continue;
      block.insertAdjacentHTML('beforeend',mediaButton(r,lang));
      const btn=block.lastElementChild;
      btn.onclick=()=>play(btn,r);
     }
     continue;
    }
    if(pairs.length<2){block.innerHTML=noteText(row);continue}
    block.innerHTML='<button type="button" lang="'+base+'" aria-expanded="false">'+noteText(row)+'</button><div class="study-other" hidden></div>';
    const [btn,other]=block.children;
    btn.onclick=()=>{
     other.hidden=!other.hidden;btn.setAttribute('aria-expanded',String(!other.hidden));
     if(other.hidden||other.childElementCount)return;
     for(const [l,r] of pairs.slice(1)){
      const line=document.createElement('div');line.lang=l;
      line.innerHTML='<b>'+esc(names[l]+(r.title?' · '+r.title+' 전체 노트':''))+'</b><span data-text-lang="'+l+'">'+renderWords(r.text,l)+'</span>';
      other.append(line);
     }
     scheduleInlineGloss();
    };
   }
  }
  body.insertAdjacentHTML('beforeend','<a class="sourceLink" href="'+esc(data[base].url)+'#study=discover">공식 연구 자료 ↗</a>');
 }
 function mount(){
  const slot=document.querySelector('.study-slot');
  if(!slot){panel=null;activeKey='';return}
  const id=state.bBook+'-'+state.bChapter,langs=bibleOrder(),key=id+':'+langs.join(',');
  if(activeKey===key&&panel){
   setupDivider(slot.closest('.study-columns'));
   slot.append(panel);
   const body=panel.querySelector('.study-scroll');
   if(body)body.scrollTop=scroll;
   return;
  }
  activeKey=key;scroll=0;
  panel=document.createElement('section');panel.className='panel study-side';
  panel.innerHTML='<div class="study-heading">개요와 연구 노트</div><p class="note">연구 자료를 불러오는 중입니다…</p>';
  slot.append(panel);
  const current=panel;
  if(!cache.has(id))cache.set(id,fetch(new URL('pages-data/study-notes/'+id+'.json',document.baseURI)).then(r=>{
   if(!r.ok)throw Error();return r.json();
  }).catch(()=>{cache.delete(id);return {}}));
  cache.get(id).then(data=>{
   if(current!==panel)return;
   draw(data,langs);
   if(!current.querySelector('.study-scroll')){current.remove();activeKey='';panel=null}else focusVerse(state.expandedBible);
  });
 }
 function focusVerse(num){
  if(!panel)return;
  const body=panel.querySelector('.study-scroll');
  body?.querySelector('.selected-verse-study')?.remove();
  if(!num||!body)return;
  const content=verseStudyMarkup(currentData,num,bibleOrder()[0]);
  if(content){
   const selected=document.createElement('section');selected.className='selected-verse-study';
   selected.innerHTML='<h3>'+esc(bookNames(bibleOrder()[0])[state.bBook-1])+' '+state.bChapter+':'+num+'</h3>'+content;
   body.prepend(selected);body.scrollTop=0;return;
  }
  const section=panel.querySelector('[data-section="'+state.bBook+'-'+state.bChapter+'-'+num+'"]');
  if(section&&body)body.scrollTop+=section.getBoundingClientRect().top-body.getBoundingClientRect().top;
 }
 return {layout,mount,focusVerse};
})();
