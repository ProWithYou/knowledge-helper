const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, 'public');
const langs = {ko:'lp-ko',en:'lp-e',ru:'lp-u',es:'lp-s',fr:'lp-f',ja:'lp-j',zh:'lp-chs',zht:'lp-ch'};
const regions={ko:'r8',en:'r1',ru:'r2',es:'r4',fr:'r30',ja:'r7',zh:'r23',zht:'r24'};
const siteLang={zh:'cmn-Hans',zht:'cmn-Hant'};
const codes={ko:'KO',en:'E',ru:'U',es:'S',fr:'F',ja:'J',zh:'CHS',zht:'CH'};
// Official JW language catalog. Existing language IDs retain their URLs.
const jwCatalog=JSON.parse(fs.readFileSync(path.join(root,'jw-languages.json'),'utf8'));
for(const item of jwCatalog){
 const id=item.symbol;
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)||item.isSignLanguage||!item.wolRegion||!item.wolLibrary||langs[id])continue;
 langs[id]=item.wolLibrary;regions[id]=item.wolRegion;siteLang[id]=item.wolSite;codes[id]=item.langcode;
}
async function yeartext(year,lang){
 if(!Number.isInteger(year)||year<2000||year>2100||!langs[lang])throw Error('연도 또는 언어 오류');
 const url='https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/d/'+regions[lang]+'/'+langs[lang]+'/110'+year+'212';
 const tree=parse(await get(url));
 const area=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0]||walk(tree,n=>n.tag==='article')[0];
 const p=area&&walk(area,n=>n.tag==='p'&&n.attrs.id==='p3')[0];
 if(!p)throw Error('연표어를 찾지 못했습니다.');
 const ref=walk(p,n=>n.tag==='a'&&(n.attrs.class||'').split(/\s+/).includes('b'))[0];
 let text=txt(p),quoted=text.match(/[“「«„“]([^”」»“]+)[”」»“]/u);
 if(quoted)text=quoted[1];
 else if(ref)text=text.slice(0,text.indexOf(txt(ref))).replace(/[—–:]+\s*$/u,'').trim();
 if(!text||!ref)throw Error('연표어를 확인하지 못했습니다.');
 return {year,lang,text,reference:txt(ref),url};
}
const signCodes=Object.fromEntries(jwCatalog.filter(x=>x.isSignLanguage).map(x=>[x.symbol,x.langcode]));
const signInfoCache=new Map();
async function signVideoInfo(lang,book,chapter){
 const code=signCodes[lang];
 if(!code||!Number.isInteger(book)||book<1||book>66||!Number.isInteger(chapter)||chapter<1||chapter>150)throw Error('수어 영상 요청 오류');
 const key=lang+':'+book;
 if(!signInfoCache.has(key))signInfoCache.set(key,(async()=>{
  let u='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=nwt&booknum='+book+'&fileformat=MP4&alllangs=0&langwritten='+encodeURIComponent(code)+'&txtCMSLang='+encodeURIComponent(code);
  let r=await fetch(u,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('수어 영상 정보 연결 실패');
  return (await r.json()).files?.[code]?.MP4||[];
 })().catch(e=>{signInfoCache.delete(key);throw e}));
 const files=await signInfoCache.get(key),file=files.filter(f=>Number(f.track)===chapter&&f.file?.url).sort((a,b)=>(b.frameHeight||0)-(a.frameHeight||0))[0];
 if(!file)throw Error('이 장의 수어 영상이 없습니다.');
 let u=new URL(file.file.url);
 if(u.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(u.hostname))throw Error('영상 주소 오류');
 let analysis=files.filter(f=>Number(f.track)===chapter&&f.file?.url).sort((a,b)=>Math.abs((a.frameHeight||240)-480)-Math.abs((b.frameHeight||240)-480))[0];
 let au=new URL(analysis.file.url);
 if(au.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(au.hostname))throw Error('영상 주소 오류');
 return {url:u.href,analysisUrl:au.href,title:file.title,duration:file.duration};
}
const signDocCache=new Map();
async function signDocument(lang,doc,pid){
 let code=signCodes[lang];if(!code||!/^\d{7,12}$/.test(doc||''))throw Error('수어 자료 요청 오류');
 // Meeting videos are indexed by issue, and their official markers carry the document ID.
 if(['kvk','ase'].includes(lang)&&/^\d{9}$/.test(doc)){
  let year=Number(doc.slice(2,6)),{issueSigns}=require('./sign-publications');
  for(let month of [11,1,3,5,7,9]){
   let cacheKey='issue:'+lang+':'+year+':'+month;
   if(!signDocCache.has(cacheKey))signDocCache.set(cacheKey,issueSigns(year,month,lang).catch(()=>{signDocCache.delete(cacheKey);return {}}));
   let entry=(await signDocCache.get(cacheKey))[doc];
   if(entry){let range=entry.ranges[String(pid||'').replace(/^p/,'')];return {url:entry.url,timed:!!range,...(range?{start:range[0],end:range[1]}:{})}}
  }
 }
 let key=lang+':'+doc;
 if(!signDocCache.has(key))signDocCache.set(key,(async()=>{
  let u='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&docid='+doc+'&fileformat=MP4&alllangs=0&langwritten='+encodeURIComponent(code)+'&txtCMSLang='+encodeURIComponent(code);
  let r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('공식 수어 영상 없음');
  let files=(await r.json()).files?.[code]?.MP4||[];
  let f=files.filter(x=>x.file?.url).sort((a,b)=>(b.frameHeight||0)-(a.frameHeight||0))[0];
  if(!f)throw Error('공식 수어 영상 없음');
  let url=new URL(f.file.url);if(url.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(url.hostname))throw Error('영상 주소 오류');
  return f;
 })().catch(e=>{signDocCache.delete(key);throw e}));
 let f=await signDocCache.get(key),m=pid&&f.markers?.markers?.find(x=>String(x.mepsParagraphId)===String(pid).replace(/^p/,''));
 return {url:f.file.url,timed:!!m,...(m?{start:seconds(m.startTime),end:seconds(m.startTime)+seconds(m.duration)}:{})};
}
function seconds(s){return String(s).split(':').reduce((a,v)=>a*60+Number(v),0)}
async function narrationInfo(docid,lang,publication=false){
 if(!/^\d{7,12}$/.test(String(docid))||!codes[lang])throw Error('낭독 정보가 올바르지 않습니다.');
 const code=codes[lang],url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?docid='+docid+'&output=json&fileformat=MP3&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
 const r=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('낭독 정보 없음');
 const j=await r.json();
 if(!publication&&!['mwb','w'].includes(j.pub))throw Error('집회 기사 낭독만 지원합니다.');
 const f=j.files?.[code]?.MP3?.find(x=>x.file?.url&&x.markers?.markers?.length);
 if(!f)throw Error('문단 시간 정보가 없습니다.');
 return {url:f.file.url,markers:f.markers.markers.map(m=>({pid:String(m.mepsParagraphId),start:seconds(m.startTime),end:seconds(m.startTime)+seconds(m.duration)})),duration:f.duration};
}
async function bibleAudioInfo(book,chapter,lang){
 if(!Number.isInteger(book)||book<1||book>66||!Number.isInteger(chapter)||chapter<1||chapter>150||!codes[lang])throw Error('성경 낭독 정보 오류');
 const code=codes[lang],url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=nwt&booknum='+book+'&fileformat=MP3&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
 const r=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('성경 낭독 정보 없음');
 let j=await r.json();if(j.pub!=='nwt')throw Error('성경 낭독 정보 없음');
 let f=j.files?.[code]?.MP3?.find(x=>Number(x.markers?.bibleBookChapter)===chapter&&x.file?.url);
 if(!f)throw Error('해당 장 낭독 없음');
 return {url:f.file.url,markers:(f.markers?.markers||[]).map(m=>({verse:Number(m.verseNumber),start:seconds(m.startTime),end:seconds(m.startTime)+seconds(m.duration)}))};
}
async function audioResponse(req,res){
 const u=new URL(req.url,'http://localhost'),docid=u.searchParams.get('docid'),lang=u.searchParams.get('lang');
 const info=u.pathname==='/api/bible-audio'?await bibleAudioInfo(Number(u.searchParams.get('book')),Number(u.searchParams.get('chapter')),lang):await narrationInfo(docid,lang,u.pathname==='/api/pub-audio');
 let target=new URL(info.url);
 function allowed(x){return x.protocol==='https:'&&(x.hostname.endsWith('.jw-cdn.org')||x.hostname==='jw.org'||x.hostname.endsWith('.jw.org'))}
 for(let i=0;i<5;i++){
  if(!allowed(target))throw Error('공식 낭독 주소가 아닙니다.');
  const r=await fetch(target,{redirect:'manual',signal:AbortSignal.timeout(120000)});
  if(r.status>=300&&r.status<400){target=new URL(r.headers.get('location'),target);continue}
  if(!r.ok)throw Error('낭독 다운로드 실패');
  res.writeHead(200,{'Content-Type':'audio/mpeg'});const stream=require('stream');stream.Readable.fromWeb(r.body).pipe(res);return;
 }throw Error('낭독 주소 이동 오류');
}

const entities = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',ndash:'–',mdash:'—',rsquo:'’',lsquo:'‘',ldquo:'“',rdquo:'”',hellip:'…'};
function decode(s){return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(_,v)=>{if(v[0]==='#'){try{return String.fromCodePoint(v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):parseInt(v.slice(1),10))}catch{return ''}}return entities[v]??' '})}
function parse(html){
 const tree={tag:'root',children:[],attrs:{}};let stack=[tree];
 const tokens=html.match(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g)||[];
 const voids=new Set(['br','img','meta','link','input','source','hr','wbr','area','base','embed','param','track']);
 for(const t of tokens){
  if(t.startsWith('<!--')||t.startsWith('<!'))continue;
  if(t.startsWith('</')){const tag=t.match(/^<\/\s*([\w-]+)/)?.[1]?.toLowerCase();for(let i=stack.length-1;i>0;i--)if(stack[i].tag===tag){stack.length=i;break}continue}
  if(t[0]==='<'){const tag=t.match(/^<\s*([\w-]+)/)?.[1]?.toLowerCase();if(!tag)continue;
   const attrs={};for(const m of t.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[m[1].toLowerCase()]=decode(m[2]??m[3]??m[4]);
   const n={tag,attrs,children:[]};stack.at(-1).children.push(n);if(!voids.has(tag)&&!t.endsWith('/>'))stack.push(n);
  }else stack.at(-1).children.push(decode(t));
 }return tree;
}
function walk(n,p,out=[]){if(typeof n==='string')return out;if(p(n))out.push(n);for(const c of n.children)walk(c,p,out);return out}
function txt(n){if(typeof n==='string')return n;if(['script','style','button','nav'].includes(n.tag))return '';return n.children.map(txt).join(' ').replace(/\s+/g,' ').trim()}
function official(url){try{const u=new URL(url);return u.protocol==='https:'&&['jw.org','www.jw.org','wol.jw.org','download-a.akamaihd.net'].includes(u.hostname)}catch{return false}}
async function get(url,allowDaily404=false){if(!official(url))throw Error('공식 주소만 사용할 수 있습니다.');const r=await fetch(url,{signal:AbortSignal.timeout(25000),redirect:'manual',headers:{'User-Agent':'MeetingReader/1.0'}});if(r.status>=300&&r.status<400){const next=new URL(r.headers.get('location'),url).href;if(next===url)throw Error('주소 이동 오류');return get(next,allowDaily404)}if(!r.ok&&!(allowDaily404&&r.status===404))throw Error('공식 자료 응답 '+r.status);return r.text()}
function publicationLinks(n){
 let refs=walk(n,a=>a.tag==='a'&&/\/wol\/pc\//.test(a.attrs.href||'')).map(a=>({text:txt(a).replace(/;$/,''),href:a.attrs.href})).filter(a=>a.text);
 let out=[];for(let ref of refs){let prev=out.at(-1);
  if(prev&&/,\s*$/.test(prev.text)&&/^\d+(?:[-–]\d+)?\s*항$/.test(ref.text)){prev.text+=' '+ref.text}
  else out.push(ref);
 }return out;
}
function blocks(html,illustrated=false){const tree=parse(html);const area=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0]||walk(tree,n=>n.tag==='article')[0];if(!area)return [];
 const scalable=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('scalableui'))[0];
 const review=walk(scalable||area,n=>(n.attrs.class||'').split(/\s+/).includes('blockTeach')).filter(n=>!walk(area,c=>c===n).length);
 const reviewNodes=new Set(review.flatMap(n=>walk(n,()=>true)));
 return [area,...review].flatMap(root=>walk(root,n=>/^(h[1-4]|p|li)$/.test(n.tag)||(illustrated&&n.tag==='img'))).filter(n=>!walk(n,c=>c!==n&&/^(p|li)$/.test(c.tag)).length).map(n=>n.tag==='img'?{kind:'image',src:n.attrs.src||'',alt:n.attrs.alt||'',text:''}:({reviewBox:reviewNodes.has(n),kind:n.tag[0]==='h'?'heading':'paragraph',level:n.tag[0]==='h'?Number(n.tag[1]):0,role:((n.attrs.class||'').split(/\s+/).includes('qu')||(reviewNodes.has(n)&&n.tag==='p'))?'question':'',color:(n.attrs.class||'').match(/du-color--([a-zA-Z]+)-(?:600|700)/)?.[1]||'',text:txt(n),id:n.attrs['data-pid']||n.attrs.id||'',refs:publicationLinks(n)})).filter(n=>n.kind==='image'?/^\/[a-zA-Z-]+\/wol\/mp\//.test(n.src):n.text.length>2&&n.text.length<8000);
}
const bannerColors=require('./data/banner-colors.json');
async function articleLayout(html,url,content,kind,metadataOnly=false,linkImages=false){
 let tree=parse(html),area=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('scalableui'))[0];
 if(!area)return {};
 let header=walk(area,n=>n.tag==='header')[0],head={};
 if(header){
  let h1=walk(header,n=>n.tag==='h1')[0],h2=walk(header,n=>n.tag==='h2')[0];
  let date=walk(header,n=>(n.attrs.class||'').includes('contextTtl'))[0],song=walk(header,n=>(n.attrs.class||'').includes('pubRefs'))[0];
  head={title:h1?txt(h1):'',reading:h2?txt(h2):'',date:date?txt(date):'',song:song?txt(song):''};
  const pid=n=>n?.attrs?.['data-pid']||n?.attrs?.id?.replace(/^p/,'')||null;
  head.pids={title:pid(h1),reading:pid(h2),date:pid(date),song:pid(song)};
  let color=walk(header,n=>/du-bgColor--[a-zA-Z]+-[1-9]00/.test(n.attrs.class||''))[0];
  let name=color?.attrs.class.match(/du-bgColor--([a-zA-Z]+-[1-9]00)/)?.[1];head.color=bannerColors[name]||'';
 }
 let body=walk(area,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0];
 if(!body)return head;
 let ordered=walk(area,()=>true),before=ordered.slice(0,ordered.indexOf(body));
 let theme=before.find(n=>(n.attrs.class||'').includes('themeScrp'));
 let summary=before.filter(n=>n.tag==='p'&&(n.attrs.class||'').includes('pubRefs')&&(!header||!walk(header,()=>true).includes(n)));
 head.theme=theme?txt(theme):'';head.summary=summary.map(txt).join(' ');
 if(head.pids){const pid=n=>n?.attrs?.['data-pid']||n?.attrs?.id?.replace(/^p/,'')||null;
 head.pids.theme=pid(theme);if(summary.length===1)head.pids.summary=pid(summary[0]);}
 let all=walk(body,()=>true),figs=all.filter(n=>n.tag==='figure');
 for(let field of all.filter(n=>(n.attrs.class||'').split(/\s+/).includes('gen-field')&&walk(n,c=>c.tag==='textarea').length)){
  let index=all.indexOf(field),previous=all.slice(0,index).reverse().find(n=>n.tag==='p'&&content.some(b=>String(b.id)===String(n.attrs['data-pid']||n.attrs.id)));
  let block=content.find(b=>String(b.id)===String(previous?.attrs['data-pid']||previous?.attrs.id));
  if(block){let label=walk(field,n=>n.tag==='label')[0];block.answerBox={label:label?txt(label):''}}
 }
 for(let n of all){let symbol=(n.attrs.class||'').match(/dc-icon--(gem|wheat|sheep)/)?.[1];if(!symbol)continue;
  let h=walk(n,c=>c.tag==='h2')[0],b=content.find(b=>String(b.id)===String(h?.attrs['data-pid']));if(b)b.symbol=symbol;
 }
 if(metadataOnly)return head;
 await Promise.all(figs.map(async fig=>{
  let img=walk(fig,n=>n.tag==='img'&&n.attrs.src)[0],cap=walk(fig,n=>n.tag==='p')[0];
  if(!img)return;
  let id=cap?.attrs['data-pid']||cap?.attrs.id;
  let block=content.find(b=>String(b.id)===String(id));
  if(!block){let idx=all.indexOf(fig);let next=all.slice(idx+1).find(n=>n.attrs['data-pid']&&content.some(b=>String(b.id)===String(n.attrs['data-pid'])));block=content.find(b=>String(b.id)===String(next?.attrs['data-pid']));if(block)block.imageBefore=true}
  if(!block)return;
  block.caption=cap?txt(cap):'';block.imageAlt=img.attrs.alt||'';
  let described=(img.attrs['aria-describedby']||'').split(/\s+/).filter(Boolean).map(id=>walk(area,n=>n.attrs.id===id)[0]).filter(Boolean).map(txt);
  block.imageDescription=[...new Set([img.attrs.alt||img.attrs['aria-label']||'',...described].filter(Boolean))].join(' ');
  try{let u=new URL(img.attrs.src,url).href;if(!official(u))return;
   if(linkImages){block.image=u;return}
   let r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok||!official(r.url))return;
   let buf=Buffer.from(await r.arrayBuffer()),mime=r.headers.get('content-type')?.split(';')[0];
   if(buf.length<=6000000&&/^image\/(jpeg|png|webp|gif)$/.test(mime||''))block.image='data:'+mime+';base64,'+buf.toString('base64');
  }catch{}
 }));
 return head;
}
async function sync(body){
 const {year,week,kind}=body;const selected=(body.languages||[]).filter(x=>langs[x]);if(!Number.isInteger(year)||year<2000||year>2100||!Number.isInteger(week)||week<1||week>53||!selected.length)throw Error('주차와 언어를 확인하세요.');
 const results={};const errors=[];
 for(const lang of [...new Set(selected)]){
  try{
   const index='https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/meetings/'+regions[lang]+'/'+langs[lang]+'/'+year+'/'+week;
   const tree=parse(await get(index));
   const links=walk(tree,n=>n.tag==='a'&&n.attrs.href&&/\/wol\/d\//.test(n.attrs.href)).map(n=>({url:new URL(n.attrs.href,index).href,title:txt(n),className:n.attrs.class||''})).filter(n=>official(n.url)&&n.title.length>5);
   const unique=[...new Map(links.map(x=>[x.url.split('?')[0],x])).values()];
   const patterns={weekday:/mwb|생활과 봉사|life and ministry|христианская жизнь|христианское служение|vida y ministerio|vie chrétienne|生活と奉仕/i,weekend:/w\d{2}|파수대|watchtower|сторожевая башня|atalaya|tour de garde|ものみの塔/i};
   let link=unique.find(x=>kind==='weekday'?/(?:^|\s)pub-mwb\d*(?:\s|$)/.test(x.className):/(?:^|\s)pub-w(?:\s|$)/.test(x.className))||unique.find(x=>patterns[kind]?.test(x.title+' '+x.url));if(!link)throw Error('해당 집회 자료 링크를 찾지 못했습니다.');
   const html=await get(link.url);const content=blocks(html);if(!content.length)throw Error('본문 형식을 읽지 못했습니다.');
   const docid=link.url.match(/\/(\d{7,12})(?:[/?#]|$)/)?.[1];
   let audio=null;if(docid){try{const info=await narrationInfo(docid,lang);audio={docid,markers:info.markers,duration:info.duration}}catch{}}
   let header=await articleLayout(html,link.url,content,kind,false,body.linkImages===true);
   results[lang]={title:link.title,url:link.url,blocks:content,index,audio,header,layoutVersion:5};
  }catch(e){errors.push(lang+': '+e.message)}
 }
 if(!Object.keys(results).length)throw Error(errors.join(' / ')||'자료를 가져오지 못했습니다.');
 return {results,errors,updated:new Date().toISOString()};
}
async function publicationAudioInfo(body){
 let {url,lang}=body;
 let u;try{u=new URL(url)}catch{throw Error('출판물 주소 오류')}
 if(u.protocol!=='https:'||u.hostname!=='wol.jw.org'||!/^\/[a-z-]+\/wol\/(?:pc|d)\//i.test(u.pathname)||!langs[lang])throw Error('공식 출판물 주소 오류');
 let html=await get(u.href),tree=parse(html),article=walk(tree,n=>n.tag==='article')[0];
 let docid=article?.attrs.class?.match(/\bdocId-(\d{7,12})\b/)?.[1];
 if(!docid)throw Error('문서 번호 없음');
 let info=await narrationInfo(docid,lang,true);return {docid,markers:info.markers};
}
async function referenceMetadata(body){
 let out={};
 await Promise.all(Object.entries(body.sources||{}).filter(([l])=>langs[l]).map(async([l,u])=>{
  try{let x=new URL(u);if(x.protocol!=='https:'||x.hostname!=='wol.jw.org'||!/^\/[a-z-]+\/wol\/d\//i.test(x.pathname))return;
   let html=await get(u),bs=blocks(html),header=await articleLayout(html,u,bs,body.kind,true);
   out[l]={blocks:bs,header};
  }catch{}
 }));return out;
}
async function directPublication(body){
 const entries=Object.entries(body.sources||{}).filter(([l])=>langs[l]);
 const docs={},errors=[];
 await Promise.all(entries.map(async([l,ref])=>{
  try{
   let u=new URL(ref.url);
   if(u.protocol!=='https:'||u.hostname!=='wol.jw.org'||!/^\/[a-z-]+\/wol\/(pc|d)\//i.test(u.pathname))throw Error('주소 오류');
   let html=await get(u.href),tree=parse(html),content=blocks(html,true);
   if(!content.length)throw Error('본문 없음');
   let title=walk(tree,n=>n.tag==='title')[0];
   docs[l]={title:title?txt(title).split(' — ')[0]:'출판물',url:u.href,blocks:content,label:String(ref.text||'').slice(0,180)};
  }catch{errors.push(l)}
 }));
 if(!Object.keys(docs).length)throw Error('공식 출판물 본문을 가져오지 못했습니다.');
 return {docs,errors};
}
async function publication(body){
 const {sources,lang,label}=body;
 if(!sources||!langs[lang]||typeof label!=='string'||label.length>180)throw Error('출판물 참조를 확인하세요.');
 const valid=u=>{try{let x=new URL(u);return x.protocol==='https:'&&x.hostname==='wol.jw.org'&&/^\/[a-z-]+\/wol\/(?:d|pc)\//i.test(x.pathname)}catch{return false}};
 const src=sources[lang];if(!valid(src))throw Error('공식 원문 주소가 없습니다.');
 const norm=t=>t.replace(/[;；]$/,'').replace(/\s+/g,' ').trim();
 let articles={};await Promise.all(Object.entries(sources).filter(([l,u])=>langs[l]&&valid(u)).map(async([l,u])=>{
  try{articles[l]={url:u,blocks:blocks(await get(u))}}catch{}
 }));
 let a=articles[lang],bi=-1,ri=-1;
 if(a)for(let i=0;i<a.blocks.length;i++){let j=a.blocks[i].refs.findIndex(r=>norm(r.text)===norm(label));if(j>=0){bi=i;ri=j;break}}
 if(bi<0)throw Error('원문에서 출판물 연결을 찾지 못했습니다. 집회 자료를 다시 가져와 보세요.');
 let docs={},errors=[];
 await Promise.all(Object.entries(articles).map(async([l,art])=>{
  let ref=art.blocks[bi]?.refs?.[ri];
  if(!ref||(l!==lang&&art.blocks.length!==a.blocks.length)){errors.push(l);return}
  try{
   let url=new URL(ref.href,art.url).href;if(!valid(url))throw Error('주소 오류');
   let html=await get(url),tree=parse(html),title=walk(tree,n=>n.tag==='title')[0];
   let content=blocks(html,true);if(!content.length)throw Error('본문 없음');
   docs[l]={title:title?txt(title).split(' — ')[0].split(' — ')[0]:'',url,blocks:content,label:ref.text};
  }catch{errors.push(l)}
 }));
 if(!docs[lang])throw Error('출판물 본문을 가져오지 못했습니다.');
 return {docs,errors};
}
async function availability(body){
 const {year,week}=body,selected=[...new Set((body.languages||[]).filter(l=>langs[l]))];
 if(!Number.isInteger(year)||year<2000||year>2150||!Number.isInteger(week)||week<1||week>53||!selected.length)throw Error('주차와 언어를 확인하세요.');
 const available={},errors=[];
 await Promise.all(selected.map(async lang=>{
  const index='https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/meetings/'+regions[lang]+'/'+langs[lang]+'/'+year+'/'+week;
  try{
   const html=await get(index),tree=parse(html);
   const cards=walk(tree,n=>n.tag==='a'&&n.attrs.href&&/\/wol\/d\//.test(n.attrs.href));
   const kinds=[];
   if(cards.some(n=>/(?:^|\s)pub-mwb\d*(?:\s|$)/.test(n.attrs.class||'')))kinds.push('weekday');
   if(cards.some(n=>/(?:^|\s)pub-w(?:\s|$)/.test(n.attrs.class||'')))kinds.push('weekend');
   available[lang]=kinds;
  }catch(e){if(e.message==='공식 자료 응답 404')available[lang]=[];else errors.push(lang+': '+e.message)}
 }));
 return {available,errors};
}

async function bible(body){
 const {book,chapter,languages,versions={}}=body;
 if(!Number.isInteger(book)||book<1||book>66||!Number.isInteger(chapter)||chapter<1||chapter>150)throw Error('책과 장을 확인하세요.');
 const results={},urls={},errors=[],audio={},editions={};
 for(const lang of [...new Set((languages||[]).filter(l=>langs[l]))]){
  let url='https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/b/'+regions[lang]+'/'+langs[lang]+'/nwt/'+book+'/'+chapter;
  try{
   let tree=parse(await get(url));
   // Use the alternate-publication link advertised by WOL for this language.
   const study=walk(tree,n=>n.tag==='a'&&n.attrs['data-pub']==='nwtsty'&&n.attrs.href)[0];
   let edition={code:'nwt',title:'신세계역 성경'},available=[edition];
   if(study){
    const candidate=new URL(study.attrs.href,url);
    if(candidate.origin==='https://wol.jw.org'&&candidate.pathname.includes('/nwtsty/')){
     try{
      const studyTree=parse(await get(candidate.href));
      const preferred=walk(studyTree,n=>n.attrs.id==='sourcePreferredBible')[0];
      const body=walk(studyTree,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0]||walk(studyTree,n=>n.tag==='article')[0];
      if(body&&(!preferred||preferred.attrs.value==='nwtsty')){
       let studyEdition={code:'nwtsty',title:txt(study)||'연구용 성경'};
       available.push(studyEdition);
       if(versions[lang]!=='nwt'){tree=studyTree;url=candidate.href;edition=studyEdition;}
      }
     }catch{}
    }
   }
   editions[lang]={...edition,url,available};
   const area=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0]||walk(tree,n=>n.tag==='article')[0];
   if(!area)throw Error('성경 본문을 찾지 못했습니다.');
   const paraIds=new Map();
   walk(area,n=>n.tag==='p').forEach((p,i)=>{
    for(const v of walk(p,n=>n.tag==='span'&&(n.attrs.class||'').split(/\s+/).includes('v')))paraIds.set(v.attrs.id,p.attrs['data-pid']||p.attrs.id||i);
   });
   let verses=walk(area,n=>n.tag==='span'&&(n.attrs.class||'').split(/\s+/).includes('v')&&/^v\d+-\d+-\d+-\d+$/.test(n.attrs.id||'')).map(n=>{
    const num=Number(n.attrs.id.split('-')[2]);
    function clean(c){if(typeof c==='string')return c;if(c.tag==='a'&&(/(?:^|\s)(?:vp|b|fn)(?:\s|$)/.test(c.attrs.class||'')))return '';if((c.attrs.class||'').includes('pageNum'))return '';return c.children.map(clean).join('')}
    return {num,paragraph:paraIds.get(n.attrs.id)??0,text:clean(n).replace(/\s+/g,' ').trim()};
   }).filter(v=>v.text.length>1);
   if(!verses.length)throw Error('절 정보를 읽지 못했습니다.');
   const combined=new Map();
   for(const v of verses){
    if(combined.has(v.num))combined.get(v.num).text+=' '+v.text;
    else combined.set(v.num,v);
   }
   results[lang]=[...combined.values()];urls[lang]=url;
   if(!body.skipAudio)try{let info=await bibleAudioInfo(book,chapter,lang);audio[lang]={markers:info.markers}}catch{}
  }catch(e){errors.push(lang+': '+e.message)}
 }
 if(!Object.keys(results).length)throw Error(errors.join(' / ')||'성경 자료 없음');
 return {results,urls,errors,audio,editions};
}

const catalog=require('./publication-catalog')({get,parse,walk,txt,langs,regions,siteLang,blocks});
const theocratic=require('./theocratic')({get,parse,walk,txt,langs,regions,siteLang});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff':'font/woff','.json':'application/json'};
async function dailyText(lang,date){
 if(!Object.hasOwn(langs,lang)||!/^\d{4}-\d{2}-\d{2}$/.test(date||''))throw Error('날짜 또는 언어 오류');
 const d=new Date(date+'T00:00:00Z');
 if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==date)throw Error('날짜 오류');
 const url='https://wol.jw.org/'+(siteLang[lang]||lang)+'/wol/h/'+regions[lang]+'/'+langs[lang]+'/'+date.replaceAll('-','/');
 const tree=parse(await get(url,true));
 const day=walk(tree,n=>(n.attrs.class||'').split(/\s+/).includes('tabContent')&&n.attrs['data-date']?.slice(0,10)===date)[0];
 if(!day)throw Error('해당 날짜의 공식 성구를 찾지 못했습니다.');
 const heading=walk(day,n=>n.tag==='h2')[0],theme=walk(day,n=>(n.attrs.class||'').split(/\s+/).includes('themeScrp'))[0];
 const body=walk(day,n=>(n.attrs.class||'').split(/\s+/).includes('bodyTxt'))[0];
 const refs=walk(day,n=>n.tag==='a'&&/\/wol\/(bc|pc)\//.test(n.attrs.href||'')).map(n=>({text:txt(n),url:new URL(n.attrs.href,url).href}));
 if(!theme||!body)throw Error('공식 성구 본문이 없습니다.');
 return {date,lang,title:heading?txt(heading):date,theme:txt(theme),paragraphs:walk(body,n=>n.tag==='p').map(txt).filter(Boolean),refs,url};
}
if(require.main===module)http.createServer(async(req,res)=>{
 const notes=req.url.match(/^\/pages-data\/study-notes\/(\d+)-(\d+)\.json$/);
 if(notes&&Number(notes[1])>=1&&Number(notes[1])<=66&&Number(notes[2])>=1&&Number(notes[2])<=150){
  const {chapter}=require('./scripts/study-notes.cjs'),data={};
  await Promise.all(Object.keys(langs).map(async l=>{
   try{data[l]=await chapter(l,Number(notes[1]),Number(notes[2]))}catch{}
  }));
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'max-age=86400'});res.end(JSON.stringify(data));return;
 }
 if(req.url==='/api/meeting-reference'&&req.method==='POST'){
  try{
   let body='';for await(const c of req){body+=c;if(body.length>1024)throw Error('invalid request')}
   const lines=await require('./scripts/meeting-refs.cjs').extract(JSON.parse(body).url);
   res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(lines));
  }catch{res.writeHead(502);res.end('[]')}
  return;
 }
 if(req.url.startsWith('/api/local-speech?')&&req.method==='POST'){
  try{const data=await require('./local-speech').recognize(req,res);res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/daily'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>1000)throw Error('요청 오류')}const {lang,date}=JSON.parse(body);let data=await dailyText(lang,date);res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if((req.url.startsWith('/api/sign-doc?')||req.url.startsWith('/api/sign-doc-video?'))&&req.method==='GET'){
  try{
   let q=new URL(req.url,'http://localhost').searchParams,info=await signDocument(q.get('lang'),q.get('doc'),q.get('pid'));
   if(req.url.startsWith('/api/sign-doc?')){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({url:info.url,timed:info.timed,start:info.start,end:info.end}));return}
   let headers={};if(req.headers.range&&/^bytes=\d*-\d*$/.test(req.headers.range))headers.Range=req.headers.range;
   let r=await fetch(info.url,{headers,signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('영상 연결 실패');
   let out={'Content-Type':'video/mp4','Accept-Ranges':'bytes'};for(let h of ['content-length','content-range'])if(r.headers.get(h))out[h]=r.headers.get(h);
   res.writeHead(r.status,out);require('stream').Readable.fromWeb(r.body).pipe(res);
  }catch(e){if(!res.headersSent)res.writeHead(404,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url.startsWith('/api/sign-timing?')&&req.method==='GET'){
  try{
   let q=new URL(req.url,'http://localhost').searchParams,lang=q.get('lang'),book=Number(q.get('book')),chapter=Number(q.get('chapter'));
   let info=await signVideoInfo(lang,book,chapter);
   let result;
   try{result=await require('./official-sign-markers').officialMarkers(lang,book,chapter)}
   catch{result=await require('./sign-timings').timings(lang,book,chapter,info)}

   res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(result));
  }catch(e){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if((req.url.startsWith('/api/sign-info?')||req.url.startsWith('/api/sign-video?'))&&req.method==='GET'){
  try{
   let q=new URL(req.url,'http://localhost').searchParams,info=await signVideoInfo(q.get('lang'),Number(q.get('book')),Number(q.get('chapter')));
   if(req.url.startsWith('/api/sign-info?')){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({title:info.title,duration:info.duration}));return}
   let headers={};if(req.headers.range&&/^bytes=\d*-\d*$/.test(req.headers.range))headers.Range=req.headers.range;
   let r=await fetch(info.url,{headers,signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('영상 다운로드 실패');
   let out={'Content-Type':'video/mp4','Accept-Ranges':'bytes'};
   for(let h of ['content-length','content-range'])if(r.headers.get(h))out[h]=r.headers.get(h);
   res.writeHead(r.status,out);const {Readable}=require('stream');Readable.fromWeb(r.body).pipe(res);
  }catch(e){if(!res.headersSent)res.writeHead(404,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url.startsWith('/api/yeartext?')&&req.method==='GET'){
  try{let q=new URL(req.url,'http://localhost').searchParams,d=await yeartext(Number(q.get('year')),q.get('lang'));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(d))}
  catch(e){res.writeHead(404,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/theocratic/page'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>15000)throw Error('요청이 너무 큽니다.')}let data=await theocratic.page(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/pub-audio-info'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>15000)throw Error('요청이 너무 큽니다.')}let data=await publicationAudioInfo(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(404,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/references'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>15000)throw Error('요청이 너무 큽니다.')}let data=await referenceMetadata(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/direct-publication'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>15000)throw Error('요청이 너무 큽니다.')}let data=await directPublication(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/catalog-live'){
  const origin=req.headers.origin;
  if(origin==='https://prowithyou.github.io'){
   res.setHeader('Access-Control-Allow-Origin',origin);
   res.setHeader('Access-Control-Allow-Methods','POST');
   res.setHeader('Access-Control-Allow-Headers','Content-Type');
   res.setHeader('Access-Control-Allow-Private-Network','true');
  }else if(origin&&!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)){
   res.writeHead(403);res.end();return;
  }
  if(req.method==='OPTIONS'){res.writeHead(204);res.end();return}
  if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')){res.writeHead(400);res.end();return}
  res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');
  try{
   let body='';for await(const c of req){body+=c;if(body.length>4096)throw Error('요청이 너무 큽니다.')}
   res.end(JSON.stringify(await catalog.live(JSON.parse(body))));
  }catch(e){res.writeHead(502);res.end(JSON.stringify({error:e.message}))}
  return;
 }
 if((req.url==='/api/catalog' || req.url==='/api/catalog-read')&&req.method==='POST'){
  try{
   let body='';for await(const c of req){body+=c;if(body.length>10000)throw Error('요청이 너무 큽니다.')}
   let {lang,path,languages=[]}=JSON.parse(body);
   if(!Array.isArray(languages)||languages.length>30)throw Error('언어 선택 오류');
   let data=req.url==='/api/catalog'?await catalog.browse(lang,path):await catalog.read(lang,path,languages);
   res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data));
  }catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/publication'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>15000)throw Error('요청이 너무 큽니다.')}let data=await publication(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if(req.url==='/api/availability'&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>10000)throw Error('요청이 너무 큽니다.')}const data=await availability(JSON.parse(body));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }
 if((req.url.startsWith('/api/narration?')||req.url.startsWith('/api/bible-audio?')||req.url.startsWith('/api/pub-audio?'))&&req.method==='GET'){
  try{await audioResponse(req,res)}catch(e){if(!res.headersSent)res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:e.message}))}return;
 }

 if((req.url==='/api/sync'||req.url==='/api/bible')&&req.method==='POST'){
  try{let body='';for await(const c of req){body+=c;if(body.length>10000)throw Error('요청이 너무 큽니다.')}const data=await (req.url==='/api/bible'?bible(JSON.parse(body)):sync(JSON.parse(body)));res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  catch(e){res.writeHead(502,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'공식 자료 연결 실패 · '+e.message}))}return;
 }
 if(req.method!=='GET'){res.writeHead(405);res.end();return}
 let name;try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);res.end();return}
 const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));if(!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return}
 fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);res.end('Not found');return}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data)});
}).listen(Number(process.env.PORT)||4173,'127.0.0.1',()=>console.log('Meeting Reader: http://127.0.0.1:'+(process.env.PORT||4173)));

module.exports={walk,txt,sync,bible,blocks,parse,narrationInfo,availability,publication};
