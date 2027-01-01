// Local study tools and official theocratic terminology.
const study=read('mr-study',{clicks:{},saved:{},theoProgress:{}});
function saveStudy(){try{localStorage.setItem('mr-study',JSON.stringify(study))}catch{toast('학습 기록 저장 공간을 확인하세요.')}}
function studyId(w,l){return l+':'+norm(w)}
function groupContext(g,l,kind,index){
 if(!g?.lines?.[l])return null;
 return {kind,index,year:state.year,week:state.week,lang:l,text:g.lines[l].join(' '),translation:(g.lines[prefs.native]||[]).join(' '),paragraph:!!g.paragraph};
}
function sourceContext(el,l){
 let unit=el?.closest('.prose-unit');if(!unit)return null;
 if(unit.classList.contains('publication-sentence')){
  let [bi,si]=unit.dataset.key.split('-').map(Number),lines=publicationParts(bi)?.[si];
  return lines?.[l]?{kind:'publication',index:unit.dataset.key,lang:l,text:lines[l],translation:lines[prefs.native]||''}:null;
 }
 if(unit.id.startsWith('verse-')){
  let num=Number(unit.id.slice(6)),r=state.bibleData?.results||{},v=r[l]?.find(x=>x.num===num);
  return v?{kind:'bible',index:num,lang:l,text:v.text,translation:r[prefs.native]?.find(x=>x.num===num)?.text||''}:null;
 }
 if(unit.id.startsWith('sentence-')){
  let i=Number(unit.id.slice(9));return groupContext(groups()[i],l,state.page,i);
 }
 return null;
}
function recordWordStudy(w,l,ctx){
 let id=studyId(w,l),old=study.clicks[id]||{word:w,lang:l,count:0};
 old.count++;old.at=Date.now();if(ctx)old.context=ctx;study.clicks[id]=old;saveStudy();
}
function studyContextHtml(ctx){
 if(!ctx?.text)return '';
 return '<div class="study-context"><b>같은 자료의 문맥</b><p>'+esc(ctx.text)+'</p>'+(ctx.translation&&ctx.translation!==ctx.text?'<p class="note">'+esc(ctx.translation)+'</p>':'')+'</div>';
}
function studySaveButton(w,l){
 return '<button class="secondary full" data-action="studySave" data-word="'+esc(w)+'" data-lang="'+l+'">'+(study.saved[studyId(w,l)]?'저장 해제':'표현 저장')+'</button>';
}
function toggleStudySave(w,l,ctx){
 let id=studyId(w,l);if(study.saved[id])delete study.saved[id];
 else study.saved[id]={word:w,lang:l,context:ctx||study.clicks[id]?.context||null,at:Date.now()};
 saveStudy();
}
function reviewTabs(){
 let tab=state.reviewTab||'dict';
 return '<div class="review-tabs" role="tablist">'+[['dict','사전 검색'],['words','뜻 고르기'],['expressions','표현 모아보기'],['theo','신권용어집']].map(([k,t])=>'<button role="tab" aria-selected="'+(tab===k)+'" class="smallbtn '+(tab===k?'chosen':'')+'" data-action="reviewTab" data-id="'+k+'">'+t+'</button>').join('')+'</div>';
}
function embeddedStudyPage(html){
 return html.slice(html.indexOf('</p>')+4,html.lastIndexOf('</div>'));
}
function quizPage(){
 let tab=state.reviewTab||'dict';
 let content=tab==='dict'?embeddedStudyPage(dictPage()):tab==='words'?embeddedStudyPage(wordQuizPage()):tab==='theo'?theoPage():expressionPage();
 return pageHead('단어·표현','사전을 검색하고 자료에서 만난 표현을 복습합니다.')+reviewTabs()+content+'</div>';
}
function tokenizeStudy(text,l){
 try{return [...new Intl.Segmenter(l==='zht'?'zh':l,{granularity:'word'}).segment(text)].filter(x=>x.isWordLike).map(x=>x.segment).filter(x=>/\p{L}/u.test(x))}
 catch{return text.split(/\s+/).filter(Boolean)}
}
let frequencyMemo=null;
function frequentExpressions(kind,l){
 let d=dataset(kind),stamp=[kind,state.year,state.week,l].join(':');
 if(frequencyMemo?.data===d&&frequencyMemo?.stamp===stamp)return frequencyMemo.rows;
 let counts=new Map();
 for(let [i,g] of groups(kind).entries()){
  if(!g.lines[l])continue;let words=tokenizeStudy(g.lines[l].join(' '),l);
  for(let n of [2,3])for(let j=0;j+n<=words.length;j++){
   let phrase=words.slice(j,j+n).join(l==='zh'||l==='zht'||l==='ja'?'':' '),id=norm(phrase);
   if(id.length<5||/^\d/.test(id))continue;
   let v=counts.get(id)||{word:phrase,lang:l,count:0,context:groupContext(g,l,kind,i)};
   v.count++;counts.set(id,v);
  }
 }
 let rows=[...counts.values()].filter(x=>x.count>1).sort((a,b)=>b.count-a.count||b.word.length-a.word.length).slice(0,60);
 frequencyMemo={data:d,stamp,rows};return rows;
}
function expressionPage(){
 let mode=state.exprMode||'frequent',kind=state.exprKind||'weekday',l=order().includes(state.exprLang)?state.exprLang:(order()[1]||prefs.native);
 let rows=mode==='frequent'?frequentExpressions(kind,l):Object.values(mode==='clicked'?study.clicks:study.saved).filter(x=>x.lang===l).sort((a,b)=>mode==='clicked'?b.count-a.count:b.at-a.at).slice(0,100);
 return '<section class="panel"><div class="review-tabs">'+[['frequent','많이 나온 표현'],['clicked','뜻을 많이 확인한 표현'],['saved','저장한 표현']].map(([k,t])=>'<button class="smallbtn '+(mode===k?'chosen':'')+'" data-action="exprMode" data-id="'+k+'">'+t+'</button>').join('')+'</div>'+
 '<div class="expression-filters"><label class="field">언어<select id="exprLang">'+order().map(x=>'<option value="'+x+'" '+(x===l?'selected':'')+'>'+esc(names[x])+'</option>').join('')+'</select></label><label class="field">자료<select id="exprKind"><option value="weekday" '+(kind==='weekday'?'selected':'')+'>평일 집회</option><option value="weekend" '+(kind==='weekend'?'selected':'')+'>주말 집회</option></select></label></div>'+
 '<p class="note">'+(mode==='frequent'?weekLabel(state.year,state.week)+' · 현재 주차에서 반복된 2~3단어 표현':'기기에 저장한 학습 기록')+'</p>'+
 (rows.length?rows.map((x,i)=>'<div class="study-row"><div><b>'+readingWord(x.word,l)+'</b><small>'+(x.count?x.count+'회':'저장됨')+'</small></div>'+studyContextHtml(x.context)+
 '<button class="secondary" data-action="exprSave" data-mode="'+mode+'" data-i="'+i+'" data-lang="'+l+'">'+(study.saved[studyId(x.word,l)]?'저장 해제':'저장')+'</button></div>').join(''):'<p class="empty">해당 표현이 없습니다. 자료를 읽거나 단어 뜻을 눌러보세요.</p>')+'</section>';
}
function expressionRows(mode,l){
 return mode==='frequent'?frequentExpressions(state.exprKind||'weekday',l):Object.values(mode==='clicked'?study.clicks:study.saved).filter(x=>x.lang===l).sort((a,b)=>mode==='clicked'?b.count-a.count:b.at-a.at).slice(0,100);
}
function theoPage(){return theocraticPanel()}
const theoKinds={glossary:'용어 설명',insight:'통찰',index:'색인 · 조직책 주제별 색인',organization:'조직'};
let theoCatalog={},theoDetails={},theoLoaded=false,theoLoading=false,theoImport=null;
async function loadTheocratic(){
 if(theoLoaded||theoLoading)return;theoLoading=true;
 try{
  for(let l of order())for(let k of Object.keys(theoKinds)){
   let d=await audioStore('get','__theo:'+l+':'+k);if(d)theoCatalog[l+':'+k]=d;
  }
  theoDetails=await audioStore('get','__theo-details')||{};
 }catch{toast('용어 저장 공간을 확인하세요.')}
 theoLoaded=true;theoLoading=false;if(state.page==='quiz'&&state.reviewTab==='theo')render();
}
async function theoRequest(body){
 let r=await fetch('/knowledge-helper/api/theocratic/page',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),d=await r.json();
 if(!r.ok)throw Error(d.error||'공식 자료 연결 실패');return d;
}
async function importTheocratic(){
 if(theoImport?.running)return;
 let job=theoImport={running:true,stop:false,message:'공식 목차 확인 중',done:0};
 let langs=order();
 for(let l of langs)for(let kind of Object.keys(theoKinds)){
  if(job.stop)break;
  let queue=[null],seen=new Set(),entries=new Map(),sourceUrl='',errors=[];
  while(queue.length&&!job.stop){
   let batch=queue.splice(0,3);
   await Promise.all(batch.map(async url=>{
    try{
     let d=await theoRequest(url?{lang:l,kind,url}:{lang:l,kind});
     if(!url)sourceUrl=d.url;
     seen.add(d.url);
     for(let e of d.entries||[])if(e.id&&e.title)entries.set(e.id,{...e,lang:l});
     for(let u of d.next||[])if(!seen.has(u)&&!queue.includes(u)){seen.add(u);queue.push(u)}
    }catch(e){errors.push(e.message)}
   }));
   job.done+=batch.length;job.message=names[l]+' · '+theoKinds[kind]+' · '+entries.size+'개 용어 확인';
   if(state.page==='quiz'&&state.reviewTab==='theo')render();
  }
  if(entries.size){
   let d={entries:[...entries.values()],url:sourceUrl,updated:Date.now(),partial:!!errors.length||job.stop};
   theoCatalog[l+':'+kind]=d;await audioStore('put','__theo:'+l+':'+kind,d);
  }
  if(errors.length)job.errors=(job.errors||0)+errors.length;
 }
 job.running=false;job.message=(job.stop?'중지했습니다.':'가져오기를 마쳤습니다.')+(job.errors?' 일부 자료 '+job.errors+'건 연결 실패. 다시 가져올 수 있습니다.':'');
 if(state.page==='quiz'&&state.reviewTab==='theo')render();
}
function theoItems(){
 let kind=state.theoKind||'glossary',map=new Map();
 for(let l of order()){
  for(let e of theoCatalog[l+':'+kind]?.entries||[]){
   // The publication index has language-specific paragraph numbers.
   let id=kind==='index'?l+':'+e.id:e.id;
   if(!map.has(id))map.set(id,{id,kind,langs:{}});
   map.get(id).langs[l]=e;
  }
 }
 return [...map.values()].sort((a,b)=>(a.langs[prefs.native]?.title||Object.values(a.langs)[0].title).localeCompare(b.langs[prefs.native]?.title||Object.values(b.langs)[0].title,prefs.native));
}
function theoDue(item){return (study.theoProgress[item.id]?.due||0)<=Date.now()}
function theoTitle(item){return item?.langs[prefs.native]?.title||Object.values(item?.langs||{})[0]?.title||''}
function theoHasDetail(item){
 return Object.entries(item.langs).some(([l,e])=>!!(theoDetails[l+':'+e.id]||e.description));
}
function theoCompare(a,b){
 try{return String(a).localeCompare(String(b),prefs.native==='zht'?'zh-TW':prefs.native,{numeric:true,sensitivity:'base'})}
 catch{return String(a).localeCompare(String(b))}
}
// Topic labels use title keywords when the source supplies no topic metadata.
const theoTopics=[
 ['성경 인물',/인물|아브라함|모세|다윗|바울|베드로|abraham|moses|david|peter|apostle|авраам|моисей|давид|петр|пётр/i],
 ['성경 지리',/예루살렘|이스라엘|바빌론|이집트|jerusalem|israel|babylon|egypt|иерусалим|израиль|вавилон|египет/i],
 ['성경 책',/복음|사도행전|창세기|출애굽기|시편|matthew|mark|luke|john|genesis|exodus|psalms|евангели|бытие|псалтир/i],
 ['믿음과 숭배',/믿음|기도|숭배|예배|여호와|faith|prayer|worship|jehovah|вера|молитв|поклонени|иегов/i],
 ['조직과 집회',/회중|집회|장로|조직|congregation|meeting|elder|organization|собрани|встреч|старейшин|организаци/i],
 ['봉사와 전파',/봉사|전파|전도|ministry|preach|witness|служени|проповед|свидетельств/i],
 ['생활과 성품',/사랑|친절|겸손|가족|결혼|love|kindness|humility|family|marriage|любов|доброта|смирени|семь|брак/i],
 ['역사와 문화',/역사|문화|관습|왕국|history|culture|custom|kingdom|истори|культур|обыча|царств/i]
];
function theoTopic(item){
 let titles=Object.values(item.langs).map(e=>e.title).join(' ');
 return theoTopics.find(([,pattern])=>pattern.test(titles))?.[0]||'미분류';
}
function theoFiltered(){
 let q=norm(state.theoQuery||''),items=theoItems();
 if(q)items=items.filter(x=>Object.values(x.langs).some(v=>norm(v.title).includes(q)));
 if(state.theoMode==='cards')items=items.filter(theoDue);
 let sort=state.theoSort||'name-asc';
 return items.sort((a,b)=>{
  let name=theoCompare(theoTitle(a),theoTitle(b));
  if(state.theoGroup!=='none'){let group=theoCompare(theoTopic(a),theoTopic(b));if(group)return group;}
  if(sort==='name-desc')return -name;
  if(sort==='languages')return Object.keys(b.langs).length-Object.keys(a.langs).length||name;
  if(sort==='detail')return Number(theoHasDetail(b))-Number(theoHasDetail(a))||name;
  if(sort==='review')return (study.theoProgress[a.id]?.due||0)-(study.theoProgress[b.id]?.due||0)||name;
  return name;
 });
}
function theoRows(){
 let list=theoFiltered(),page=state.theoPageNo||0,limit=60;
 if(state.theoMode==='cards'){
  let item=list.find(x=>x.id===state.theoSelected)||list[0];if(!item)return '<p class="empty">복습할 용어가 없습니다. 자료를 가져오거나 나중에 다시 확인하세요.</p>';
  return '<div class="theo-card"><p class="note">복습 대기 '+list.length+'개</p><h2>'+esc(theoTitle(item))+'</h2>'+
   (state.theoReveal?theoDetailHtml(item)+'<div class="split"><button class="secondary" data-action="theoGrade" data-id="again" data-key="'+esc(item.id)+'">다시</button><button class="primary" data-action="theoGrade" data-id="known" data-key="'+esc(item.id)+'">알고 있음</button></div>':'<button class="primary" data-action="theoReveal" data-key="'+esc(item.id)+'">뜻과 언어 보기</button>')+'</div>';
 }
 let rows=list.slice(page*limit,(page+1)*limit);
 if(!rows.length)return '<p class="empty">저장된 용어가 없습니다. 위에서 공식 목차를 가져오세요.</p>';
 let langs=order();
 let previousTopic=page&&state.theoGroup!=='none'?theoTopic(list[page*limit-1]):null;
 let body=rows.map(x=>{
  let heading='';
  if(state.theoGroup!=='none'){
   let topic=theoTopic(x);
   if(topic!==previousTopic)heading='<tr class="theo-topic"><th colspan="'+(langs.length+2)+'">'+esc(topic)+'</th></tr>';
   previousTopic=topic;
  }
  let expanded=state.theoSelected===x.id;
  let cells=langs.map(l=>{
   let e=x.langs[l];
   return '<td>'+(e?'<button class="theo-title-button" data-action="theoSelect" data-key="'+esc(x.id)+'" aria-expanded="'+expanded+'">'+esc(e.title)+' <span aria-hidden="true">'+(expanded?'⌄':'›')+'</span></button>':'<span class="note">대응 용어 없음</span>')+'</td>';
  }).join('');
  return heading+'<tr>'+cells+'<td>'+esc(theoKinds[x.kind])+'</td><td><span class="theo-status">'+(theoHasDetail(x)?'저장됨':'설명 미저장')+'</span></td></tr>'+
   (expanded?'<tr><td colspan="'+(langs.length+2)+'">'+theoDetailHtml(x)+'</td></tr>':'');
 }).join('');
 return '<p class="note">'+list.length.toLocaleString()+'개 용어</p><div class="theo-table-wrap"><table class="theo-table"><thead><tr>'+langs.map(l=>'<th scope="col">'+esc(names[l])+'</th>').join('')+'<th scope="col">자료 종류</th><th scope="col">설명</th></tr></thead><tbody>'+body+'</tbody></table></div>'+
 (list.length>limit?'<div class="split"><button class="secondary" data-action="theoPage" data-n="-1" '+(!page?'disabled':'')+'>이전</button><span class="note">'+(page+1)+' / '+Math.ceil(list.length/limit)+'</span><button class="secondary" data-action="theoPage" data-n="1" '+((page+1)*limit>=list.length?'disabled':'')+'>다음</button></div>':'');
}
function theoDetailHtml(item){
 return '<div class="theo-detail">'+order().filter(l=>item.langs[l]).map(l=>{
  let e=item.langs[l],detail=theoDetails[l+':'+e.id]||e.description||'';
  return '<div class="study-context"><b>'+esc(names[l])+' · '+esc(e.title)+'</b>'+(detail?'<p>'+esc(detail)+'</p>':'<p class="note">설명이 아직 저장되지 않았습니다.</p>')+
   '<a href="'+esc(e.url)+'" target="_blank" rel="noopener">공식 원문</a></div>';
 }).join('')+
 (['glossary','insight'].includes(item.kind)?'<button class="secondary" data-action="theoFetchDetail" data-key="'+esc(item.id)+'">선택 용어 설명 저장</button>':'')+'</div>';
}
function theocraticPanel(){
 if(!theoLoaded&&!theoLoading)queueMicrotask(loadTheocratic);
 let kind=state.theoKind||'glossary',job=theoImport,mode=state.theoMode||'list';
 return '<section class="panel"><h3>신권용어집</h3><p class="note">선택한 언어의 공식 목차를 저장합니다. 통찰과 용어 설명은 같은 문서 번호로 연결합니다. 색인은 언어별 항목으로 표시합니다. 주제 묶음은 제목의 키워드로 분류하며 나머지는 미분류로 표시합니다.</p>'+
 '<div class="split">'+(job?.running?'<button class="secondary" data-action="theoStop">가져오기 중지</button>':'<button class="primary" data-action="theoImport">공식 목차 가져오기</button>')+'</div>'+
 (job?.message?'<p class="note" role="status">'+esc(job.message)+'</p>':'')+
 '<div class="review-tabs">'+Object.entries(theoKinds).map(([k,t])=>'<button class="smallbtn '+(kind===k?'chosen':'')+'" data-action="theoKind" data-id="'+k+'">'+t+'</button>').join('')+'</div>'+
 '<div class="split"><button class="smallbtn '+(mode==='list'?'chosen':'')+'" data-action="theoMode" data-id="list">용어 목록</button><button class="smallbtn '+(mode==='cards'?'chosen':'')+'" data-action="theoMode" data-id="cards">암기 카드</button></div>'+
 '<div class="theo-filters"><label class="field">묶기<select id="theoGroup"><option value="none" '+(state.theoGroup==='none'?'selected':'')+'>없음</option><option value="topic" '+(state.theoGroup!=='none'?'selected':'')+'>주제별</option></select></label><label class="field">정렬<select id="theoSort">'+
 [['name-asc','가나다 · 오름차순'],['name-desc','가나다 · 내림차순'],['languages','언어 수 많은 순'],['detail','설명 저장된 순'],['review','복습 예정 순']].map(([v,t])=>'<option value="'+v+'" '+((state.theoSort||'name-asc')===v?'selected':'')+'>'+t+'</option>').join('')+
 '</select></label>'+'<label class="field">용어 검색<input id="theoQuery" class="searchbox" value="'+esc(state.theoQuery||'')+'" placeholder="용어 입력"></label></div>'+
 '<div id="theoRows">'+(theoLoaded?theoRows():'<p class="note">저장 자료 확인 중…</p>')+'</div></section>';
}
async function fetchTheoDetail(id){
 let item=theoItems().find(x=>x.id===id);if(!item)return;
 toast('선택 용어의 공식 설명을 가져옵니다.');
 let failures=0;
 for(let [l,e] of Object.entries(item.langs)){
  if(e.description||theoDetails[l+':'+e.id])continue;
  try{let d=await theoRequest({lang:l,kind:item.kind,url:e.url,detail:true});let text=d.entries?.[0]?.description;if(text)theoDetails[l+':'+e.id]=text;else failures++}catch{failures++}
 }
 await audioStore('put','__theo-details',theoDetails);render();toast(failures?'일부 설명을 가져오지 못했습니다.':'용어 설명을 저장했습니다.');
}
function gradeTheo(id,known){
 let p=study.theoProgress[id]||{level:0};p.level=known?Math.min(4,p.level+1):0;
 p.due=Date.now()+(known?[0,1,3,7,14][p.level]*86400000:600000);study.theoProgress[id]=p;saveStudy();
 state.theoSelected=null;state.theoReveal=false;render();
}
