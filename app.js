'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={ko:'한국어',en:'English',ru:'Русский',es:'Español',fr:'Français',ja:'日本語',zh:'中文（简体）',zht:'中文（繁體）'};
let jwCatalog=[],catalogById=new Map();
async function loadLanguageCatalog(){
 try{
  let r=await fetch('/knowledge-helper/jw-languages.json');if(!r.ok)return;
  jwCatalog=await r.json();
  for(let item of jwCatalog){
   catalogById.set(item.symbol,item);
   if(!item.isSignLanguage&&item.wolRegion&&!names[item.symbol])names[item.symbol]=item.vernacularName||item.name;
  }
  if(state.page==='settings'&&!document.activeElement?.matches('input,select'))render();
 }catch{}
}
function catalogId(item){return item.symbol==='cmn-hans'?'zh':item.symbol==='cmn-hant'?'zht':item.symbol}
function addLanguageChoices(query=''){
 let q=query.trim().toLocaleLowerCase();
 return jwCatalog.filter(x=>!order().includes(catalogId(x))&&!(prefs.signLangs||[]).includes(catalogId(x))&&(!q||[x.name,x.vernacularName,x.symbol].some(v=>String(v||'').toLocaleLowerCase().includes(q)))).map(x=>{
  let l=catalogId(x),unavailable=!x.isSignLanguage&&(!x.wolRegion||!names[l]);
  return '<button type="button" role="option" data-add-choice="'+esc(l)+'" '+(unavailable?'disabled':'')+'>'+esc(x.vernacularName||x.name)+' ('+esc(x.name)+')'+(x.isSignLanguage?' · 수어 영상':'')+(unavailable?' · '+(x.isSignLanguage?'수어 영상':'WOL 본문 경로 미확인'):'')+'</button>';
 }).join('');
}
function languageDisplay(l){
 let own=names[l]||l,translated;
 let entry=catalogById.get(l);if(entry&&prefs.native==='ko')return own+(entry.name!==own?' ('+entry.name+')':'');
 try{
  let locale=prefs.native==='zht'?'zh-TW':prefs.native==='zh'?'zh-CN':prefs.native;
  translated=new Intl.DisplayNames([locale],{type:'language'}).of(l==='zht'?'zh-Hant':l==='zh'?'zh-Hans':l);
 }catch{}
 return own+(translated&&translated!==own?' ('+translated+')':'');
}
const locales={ko:'ko-KR',en:'en-US',ru:'ru-RU',es:'es-ES',fr:'fr-FR',ja:'ja-JP'};
const paths={
 database:'<ellipse cx="12" cy="5" rx="8" ry="3"/knowledge-helper/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/knowledge-helper/>',
 gem:'<path d="m3 9 4-5h10l4 5-9 12zM3 9h18M8 4l4 5 4-5m-4 5v12"/knowledge-helper/>',
 wheat:'<path d="M12 21V5m0 4c-4 0-6-3-6-6 4 0 6 3 6 6zm0 4c4 0 6-3 6-6-4 0-6 3-6 6zm0 4c-4 0-6-3-6-6 4 0 6 3 6 6z"/knowledge-helper/>',
 sheep:'<path d="M6 15a4 4 0 0 1-1-7 4 4 0 0 1 5-4 4 4 0 0 1 6 1 4 4 0 0 1 4 6c0 3-2 5-5 5H8m0 0v4m8-4v4m1-10h.1"/knowledge-helper/>',
 headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14v5a2 2 0 0 0 2 2h2v-8H5a2 2 0 0 0-2 1zm18 0v5a2 2 0 0 1-2 2h-2v-8h2a2 2 0 0 1 2 1z"/knowledge-helper/>',
 book:'<path d="M3 5.5c4-1 7-.5 9 2 2-2.5 5-3 9-2v13c-4-1-7-.5-9 2-2-2.5-5-3-9-2z"/knowledge-helper/><path d="M12 8v12"/knowledge-helper/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/knowledge-helper/><path d="M7 3v4m10-4v4M3 10h18"/knowledge-helper/>',
 weekend:'<path d="M4 5h7v15H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm16 0h-7v15h6a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/knowledge-helper/>',
 dict:'<path d="M5 3h13a2 2 0 0 1 2 2v14H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zm-2 13a3 3 0 0 1 3-3h14M8 9l2-4 2 4m-3-1h2"/knowledge-helper/>',
 quiz:'<path d="M9 4h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1"/knowledge-helper/><path d="m7 3 1 3h6l1-3m-7 11 2 2 5-6"/knowledge-helper/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/knowledge-helper/>',
 settings:'<path d="M4 7h16M4 17h16"/knowledge-helper/><circle cx="9" cy="7" r="3" fill="currentColor"/knowledge-helper/><circle cx="15" cy="17" r="3" fill="currentColor"/knowledge-helper/>',
 play:'<path d="m8 5 12 7-12 7z" fill="currentColor" stroke="none"/knowledge-helper/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/knowledge-helper/>',
 next:'<path d="m9 6 6 6-6 6"/knowledge-helper/>',prev:'<path d="m15 6-6 6 6 6"/knowledge-helper/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/knowledge-helper/>',
 globe:'<circle cx="12" cy="12" r="9"/knowledge-helper/><path d="M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18z"/knowledge-helper/>',
 search:'<circle cx="10" cy="10" r="6"/knowledge-helper/><path d="m15 15 5 5"/knowledge-helper/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/knowledge-helper/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/knowledge-helper/>',
 repeat:'<path d="M4 8h13l-3-3m3 3-3 3M20 16H7l3-3m-3 3 3 3"/knowledge-helper/>',
 spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/knowledge-helper/>'
};
const officialSectionArt={"gem":{"view":"17.44 -430.56 477.12 477.12","path":"M374 405Q375 405 376 405H377Q377 405 378.0 404.5Q379 404 380.0 403.0Q381 402 381 402L382 401Q382 401 382 400L468 262Q468 261 468 261V260Q469 259 469 258Q469 257 469 257Q469 257 469 256Q469 255 469 254Q469 253 469 252L468 251Q468 251 467 250L264 -17V-18Q263 -19 263 -19Q263 -19 262 -19L261 -20Q261 -20 260.5 -20.0Q260 -20 259.5 -20.5Q259 -21 259 -21Q259 -21 258.5 -21.0Q258 -21 257.5 -21.0Q257 -21 257.0 -21.0Q257 -21 256 -21Q255 -21 255 -21H254H253H252V-20Q251 -20 251 -20Q250 -20 249.5 -19.5Q249 -19 249 -19L248 -17L45 250Q44 251 44 251L43 252Q43 253 43 254Q43 255 43 256Q43 258 43 260L44 261Q44 261 44 262L130 400V401Q131 402 132 403H133Q133 404 134.0 404.0Q135 404 135 405Q136 405 136 405H137Q138 405 138 405H373ZM256 28 319 245H193ZM230 41 171 245H75ZM282 41 437 245H341ZM72 267H165L135 369ZM347 267H440L377 369ZM190 267H322L256 374ZM332 291 359 384H275ZM180 291 237 384H153Z"},"wheat":{"view":"-7.2 -455.2 526.4 526.4","path":"M150 139Q151 139 153 138H154Q154 138 155 137L220 96Q245 81 245 51V20Q251 19 256.0 19.0Q261 19 267 20V51Q267 81 292 96L357 137Q358 137 358 138H359Q361 139 362 139H363Q364 139 364 138H365Q366 138 367 138L368 137H369Q370 136 371 134H372Q373 131 373 128V115Q373 110 373 104V102Q372 100 372 98V96Q370 88 368 80Q365 71 361 63L360 60Q358 58 357 55Q357 55 356 54Q353 49 350 45Q345 38 339 33L338 31L336 29Q334 27 332 25L330 24Q329 23 328 22L326 21Q325 20 323 19L321 18L319 16Q317 15 315 14L312 12L310 11L307 10L305 9Q305 9 304.0 8.5Q303 8 302.5 7.5Q302 7 300.5 6.5Q299 6 297 5H296Q294 4 292 4L290 3Q289 2 287 2L285 1Q276 -1 267 -2V-32Q267 -36 263.5 -39.5Q260 -43 256.0 -43.0Q252 -43 248.5 -39.5Q245 -36 245 -32V-2Q233 -1 222 3L220 4Q218 4 216 5H215Q213 6 211 7L209 8L207 9L204 10L202 11L200 12Q199 13 197 14Q195 15 193 16L191 18L189 19L186 21L184 22Q183 23 182 24L180 25Q178 27 176 29L174 31L173 32L172 33L170 36Q165 41 160 47Q160 48 159 49L158 51Q154 57 151 63L150 65Q146 72 144 80Q144 80 143 82Q143 84 143 84L142 86V88L141 90Q140 96 139 102Q139 102 139.0 102.5Q139 103 139 104Q139 105 139 107Q139 111 139 115V128Q139 131 140 134H141Q142 136 143 137H144L145 138Q146 138 147 138H148Q148 139 149 139ZM160 108Q161 94 167 80Q174 61 189 46Q196 39 205 34Q214 28 224 25V51Q224 69 209 78L160 109Q160 109 160 108ZM303 78Q288 69 288 51V25Q298 28 307 34Q341 56 350 95Q351 101 352 108V109ZM144 255Q147 256 149 256Q152 256 155 254L220 214Q245 198 245 168V128Q245 124 242.0 120.5Q239 117 235 117Q232 117 229 119L164 160Q139 175 139 205V245Q139 252 144 255ZM160 205Q160 187 175 178L224 147V168Q224 186 209 195L160 226ZM357 254Q360 256 363 256Q367 256 370.0 253.0Q373 250 373 245V205Q373 175 348 160L283 119Q280 117 277 117Q273 117 270.0 120.5Q267 124 267 128V168Q267 198 292 214ZM303 195Q288 186 288 168V147L337 178Q352 187 352 205V226ZM144 372Q147 373 149 373Q152 373 155 372L220 331Q245 315 245 286V245Q245 241 242.0 238.0Q239 235 235 235Q232 235 229 236L164 277Q139 293 139 322V363Q139 369 144 372ZM160 322Q160 305 175 295L224 265V286Q224 303 209 313L160 343ZM357 372Q360 373 363 373Q367 373 370.0 370.0Q373 367 373 363V322Q373 293 348 277L283 236Q280 235 277 235Q273 235 270.0 238.0Q267 241 267 245V286Q267 315 292 331ZM303 313Q288 303 288 286V265L337 295Q352 305 352 322V343ZM267 416V352Q267 348 263.5 344.5Q260 341 256.0 341.0Q252 341 248.5 344.5Q245 348 245 352V416Q245 420 248.5 423.5Q252 427 256.0 427.0Q260 427 263.5 423.5Q267 420 267 416ZM224 395V373Q224 369 221.0 366.0Q218 363 213.5 363.0Q209 363 206.0 366.0Q203 369 203 373V395Q203 399 206.0 402.0Q209 405 213.5 405.0Q218 405 221.0 402.0Q224 399 224 395ZM309 395V373Q309 369 306.0 366.0Q303 363 298.5 363.0Q294 363 291.0 366.0Q288 369 288 373V395Q288 399 291.0 402.0Q294 405 298.5 405.0Q303 405 306.0 402.0Q309 399 309 395Z"},"sheep":{"view":"15.7114 -426.86 490.72 490.72","path":"M354 322Q357 326 362 326Q367 326 370.0 323.0Q373 320 373 315Q373 311 370 308Q364 301 364 292Q364 282 372 275Q375 272 375 267Q375 262 372.0 259.0Q369 256 365 256Q361 256 358 259Q343 272 343 292Q343 310 354 323ZM389 384Q417 384 433 364L474 322L475 321Q481 314 480 305Q478 287 465.0 275.5Q452 264 434 264H419L394 140Q394 139 393 137L391 134Q390 132 389 130L388 128Q386 125 384 122V121Q380 117 377 113Q374 110 371 107Q365 102 359 99L372 -9Q372 -10 372 -10Q372 -15 369.0 -18.0Q366 -21 361 -21H326Q318 -21 315 -13L294 63L270 -14Q267 -21 260 -21H228Q223 -21 220.0 -18.0Q217 -15 217 -11Q217 -10 217 -9L229 85H180L170 81L193 -8Q193 -9 193 -11Q193 -15 190.0 -18.0Q187 -21 182 -21H146Q139 -21 136 -14L111 51L110 50L95 -13Q93 -21 84 -21H53Q49 -21 46.0 -18.0Q43 -15 43 -11V96Q43 100 46 104L84 140V171L59 153Q56 151 53 151Q49 151 45.5 154.0Q42 157 42 162V215V216Q42 255 71 281L75 284Q99 304 131 304H265L340 368L341 369Q362 384 388 384ZM387 363Q369 362 354 352L276 285Q273 282 269 282L131 283Q105 283 86 265Q77 258 72 247L70 245Q64 231 64 215V182L89 200Q92 202 95 202Q99 202 102.5 199.0Q106 196 106 191V136Q106 131 102 128L64 91V0H76L90 60L91 62Q92 66 96 67L145 92L153 96L155 97L173 106H175Q176 107 177 107H296H298Q304 105 306 99L334 0H349L337 103Q337 104 337 104Q337 111 343 114Q354 119 362 129Q365 131 366 134H367Q371 140 373 146L400 277L401 278Q403 285 410 285H434Q444 285 451.0 291.5Q458 298 459 307V308L418 350Q417 350 417 351Q408 363 389 363H388ZM240 0H252L279 85H250ZM131 60 154 0H169L151 71Z"}};
function icon(k){
 if(k==='publications')return '<svg class="publications-nav-icon" aria-hidden="true" viewBox="0 0 96 96"><image class="publications-menu-art" href="/knowledge-helper/publications-menu.svg" width="96" height="96"/knowledge-helper/><g class="publications-paper-stack"></g><g class="publications-paper-flutter"></g></svg>';
 if(k==='weekdayCover')return '<img class="weekday-cover-icon" src="/knowledge-helper/weekday-menu.svg" alt="" aria-hidden="true">';
 if(k==='weekend')return '<svg class="weekend-reading-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><defs><clipPath id="weekendReadClip"><rect class="weekend-read-clip-left" x="0" y="4" width="12" height="0"/knowledge-helper/><rect class="weekend-read-clip-right" x="12" y="4" width="12" height="0"/knowledge-helper/></clipPath></defs><path d="M2.5 4.5c3.8-.8 6.8-.2 9.5 2.1 2.7-2.3 5.7-2.9 9.5-2.1v14.2c-3.8-.8-6.8-.1-9.5 2-2.7-2.1-5.7-2.8-9.5-2zM12 6.6v14.1" stroke-width="1.6"/knowledge-helper/><g clip-path="url(#weekendReadClip)" stroke-width="1.05"><path d="M4.8 7.1c2.1-.1 4 .4 5.4 1.3M13.8 8.4c1.4-.9 3.3-1.4 5.4-1.3M4.8 9.1c2.1-.1 4 .4 5.4 1.3M13.8 10.4c1.4-.9 3.3-1.4 5.4-1.3M4.8 11.1c2.1-.1 4 .4 5.4 1.3M13.8 12.4c1.4-.9 3.3-1.4 5.4-1.3M4.8 13.1c2.1-.1 4 .4 5.4 1.3M13.8 14.4c1.4-.9 3.3-1.4 5.4-1.3M4.8 15.1c2.1-.1 4 .4 5.4 1.3M13.8 16.4c1.4-.9 3.3-1.4 5.4-1.3M4.8 17.1c2.1-.1 4 .4 5.4 1.3M13.8 18.4c1.4-.9 3.3-1.4 5.4-1.3"/knowledge-helper/></g></svg>';
 if(officialSectionArt[k]){
  const art=officialSectionArt[k];
  return '<svg class="section-art" aria-hidden="true" viewBox="'+art.view+'" fill="currentColor"><path transform="scale(1 -1)" d="'+art.path+'"/knowledge-helper/></svg>';
 }
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[k]||paths.book)+'</svg>'}
function studyNavigationIcon(k){
 let art={
 quiz:'<path d="M3 6.5c3-1 6-.6 9 1.4 3-2 6-2.4 9-1.4v13c-3-1-6-.6-9 1.4-3-2-6-2.4-9-1.4zM12 8v13"/knowledge-helper/><g class="dict-turn"><path d="M12 8c-2-2-5-2.5-8-2v11c3-.5 6 0 8 2z" fill="var(--nav-fill)"/knowledge-helper/><path d="M5.5 9c2-.2 3.5.3 5 1.3M5.5 12c2-.2 3.5.3 5 1.3"/knowledge-helper/></g><path class="dict-search" d="m16 12 2 2m-2-2a2 2 0 1 0 0 .01"/knowledge-helper/>',
 library:'<path d="M4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0"/knowledge-helper/><ellipse class="db-top" cx="12" cy="6" rx="8" ry="3"/knowledge-helper/>',
 settings:'<path d="M3 7h18M3 17h18"/knowledge-helper/><circle class="setting-knob knob-one" cx="9" cy="7" r="3" fill="currentColor"/knowledge-helper/><circle class="setting-knob knob-two" cx="15" cy="17" r="3" fill="currentColor"/knowledge-helper/>'
 }[k];
 return art?'<svg class="study-nav-icon study-nav-'+k+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg>':icon(k);
}
function isoWeek(d=new Date()){let x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));let y=x.getUTCFullYear();return {year:y,week:Math.ceil(((x-Date.UTC(y,0,1))/86400000+1)/7)}}
function monday(y,w){let d=new Date(Date.UTC(y,0,4));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()||7)+1+(w-1)*7);return d}
function weekLabel(y,w){let d=monday(y,w),e=new Date(+d+6*86400000);return d.getUTCFullYear()+'. '+(d.getUTCMonth()+1)+'. '+d.getUTCDate()+' – '+(e.getUTCMonth()+1)+'. '+e.getUTCDate()}
function shiftWeek(y,w,n){let d=new Date(+monday(y,w)+n*7*86400000);return isoWeek(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12))}
const demo={
 weekday:{title:'평일 집회 예시',sections:[
 {heading:'성경 읽기와 묵상',paragraphs:[
 {label:'1',lines:{ko:['성경을 읽을 시간을 정해 보세요.','짧은 시간이라도 꾸준히 읽으면 도움이 됩니다.'],en:['Set aside time to read the Bible.','Even a few minutes of regular reading can help.'],ru:['Выделите время для чтения Библии.','Даже несколько минут регулярного чтения могут помочь.'],es:['Reserve tiempo para leer la Biblia.','Unos minutos de lectura regular pueden ayudar.'],fr:['Prévoyez du temps pour lire la Bible.','Quelques minutes de lecture régulière peuvent aider.'],ja:['聖書を読む時間を取りましょう。','短い時間でも定期的な読書は役立ちます。']}},
 {label:'2',lines:{ko:['읽은 내용을 자신의 말로 설명해 보세요.'],en:['Try to explain what you read in your own words.'],ru:['Попробуйте объяснить прочитанное своими словами.'],es:['Intente explicar lo que leyó con sus propias palabras.'],fr:['Essayez de reformuler votre lecture avec vos propres mots.'],ja:['読んだ内容を自分の言葉で説明しましょう。']}}]},
 {heading:'대화를 위한 연습',paragraphs:[{label:'3',lines:{ko:['상대방의 말을 주의 깊이 들어 보세요.','따뜻한 질문으로 대화를 이어 갈 수 있습니다.'],en:['Listen carefully to the other person.','A thoughtful question can keep the conversation going.'],ru:['Внимательно выслушайте собеседника.','Продуманный вопрос поможет продолжить беседу.'],es:['Escuche atentamente a la otra persona.','Una buena pregunta puede mantener la conversación.'],fr:['Écoutez attentivement votre interlocuteur.','Une question réfléchie peut poursuivre la conversation.'],ja:['相手の話を注意深く聞きましょう。','よく考えた質問で会話を続けられます。']}}]}]},
 weekend:{title:'주말 집회 예시',sections:[{heading:'서로를 격려하기',paragraphs:[
 {label:'1',lines:{ko:['서로에게 격려가 되는 말을 해 보세요.','작은 친절도 큰 힘이 될 수 있습니다.'],en:['Look for ways to encourage one another.','A small act of kindness can make a difference.'],ru:['Старайтесь ободрять друг друга.','Даже небольшой добрый поступок может многое изменить.'],es:['Busque maneras de animarse unos a otros.','Un pequeño acto de bondad puede marcar la diferencia.'],fr:['Cherchez à vous encourager mutuellement.','Un petit geste de gentillesse peut faire la différence.'],ja:['励まし合う方法を探しましょう。','小さな親切が大きな違いを生みます。']}},
 {label:'2',lines:{ko:['이번 주에 실천할 한 가지를 생각해 보세요.'],en:['Think of one thing you can practice this week.'],ru:['Подумайте, что вы можете применить на этой неделе.'],es:['Piense en algo que pueda practicar esta semana.'],fr:['Pensez à une chose à mettre en pratique cette semaine.'],ja:['今週実践できることを一つ考えましょう。']}}]}]}
};
const seed=[
 ['encourage','en','동사','격려하다, 용기를 주다','격려하다','ободрять'],['kindness','en','명사','친절, 친절한 행동','친절','доброта'],['listen','en','동사','듣다, 귀 기울이다','듣다','слушать'],['read','en','동사','읽다','읽다','читать'],['practice','en','동사·명사','연습하다, 실천하다','실천하다','практиковать'],['together','en','부사','함께','함께','вместе'],['time','en','명사','시간','시간','время'],['conversation','en','명사','대화','대화','беседа'],['격려','ko','명사','용기를 북돋워 줌','격려','ободрение'],['친절','ko','명사','정이 깊고 다정함','친절','доброта'],['ободрять','ru','동사','격려하다, 용기를 주다','격려하다','ободрять'],['доброта','ru','명사','친절, 선량함','친절','доброта'],['слушать','ru','동사','듣다, 귀 기울이다','듣다','слушать'],['читать','ru','동사','읽다','읽다','читать']
];
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
const defaults={dateScrollTop:true,homeAlign:'top',native:'ko',learn:['en','ru'],size:17,dark:false,scroll:true,rate:1,gap:0.6,repeat:false,autoSync:true,ruAccent:true,ruColor:false,ruBold:false,ruStressColor:'#ce557a',zhPinyin:true,zhtPinyin:true};
let prefs={...defaults,...read('mr-prefs',{})}, cache=read('mr-cache',{}), customDict=read('mr-dict',[]), recent=read('mr-recent',[]), positions=read('mr-pos',{});
if(!read('mr-sync-migrated',false)){prefs.autoSync=true;localStorage.setItem('mr-sync-migrated','true')}
const now=isoWeek();let state={page:'home',dailyDate:localDateString(new Date()),year:now.year,week:now.week,selected:null,playing:false,seqIndex:0,activeLang:'',quiz:null,notice:'',syncing:false,expandedMeeting:null,expandedBible:null};
function save(){localStorage.setItem('mr-prefs',JSON.stringify(prefs));localStorage.setItem('mr-dict',JSON.stringify(customDict));localStorage.setItem('mr-recent',JSON.stringify(recent));localStorage.setItem('mr-pos',JSON.stringify(positions))}
function saveCache(){audioStore('put','__meeting_cache',cache).catch(()=>toast('자료 저장 공간을 확인하세요.'))}
function order(){return [...new Set([prefs.native,...prefs.learn])].filter(x=>names[x])}
function key(kind=state.page,y=state.year,w=state.week){return kind+':'+y+':'+w}
function dataset(kind=state.page){return cache[key(kind)]||null}
function sentences(t,lang){
 if(!t)return [];let parts;
 try{
  // Keep a book abbreviation and its chapter/verse in the same sentence.
  let protectedText=t.replace(/(\p{L})\.(?=\s+\d{1,3}\s*:\s*\d)/gu,'$1\uE000');
  parts=[...new Intl.Segmenter(lang,{granularity:'sentence'}).segment(protectedText)].map(x=>x.segment.replace(/\uE000/g,'.').trim()).filter(Boolean);
 }
 catch{parts=t.match(/[^.!?。]+[.!?。]?/g)||[t]}
 let out=[];for(let i=0;i<parts.length;i++){
  let part=parts[i];if(/^\d+(?:[-–]\d+)?[.。]$/.test(part)&&i+1<parts.length)part+=' '+parts[++i];
  out.push(part);
 }return out;
}
function sections(kind=state.page){
 const data=dataset(kind);if(!data)return demo[kind]?.sections||[];
 const base=data.results[prefs.native]||Object.values(data.results)[0];if(!base)return [];
 let sections=[],sec={heading:base.title,paragraphs:[]};sections.push(sec);
 const baseBlocks=base.blocks;let p=0;
 for(let i=0;i<baseBlocks.length;i++){let b=baseBlocks[i];if(b.kind==='heading'){if(sec.paragraphs.length){sec={heading:b.text,paragraphs:[]};sections.push(sec)}else sec.heading=b.text;continue}
 let lines={},pids={};for(const l of order()){let other=data.results[l];if(!other)continue;
 // Only join blocks when the article structures agree; otherwise keep languages separate.
 if(other.blocks.length===baseBlocks.length&&other.blocks[i]?.kind===b.kind){lines[l]=sentences(other.blocks[i].text,l);pids[l]=String(other.blocks[i].id).replace(/^p/,'')}
 else if(other===base){lines[l]=sentences(b.text,l);pids[l]=String(b.id).replace(/^p/,'')}
 }
 sec.paragraphs.push({label:String(++p),lines,pids,imported:true});
 }return sections.filter(s=>s.paragraphs.length);
}
function groups(kind=state.page){let out=[];sections(kind).forEach((s,si)=>s.paragraphs.forEach((p,pi)=>{
 const lines={};for(const l of order()){let v=p.lines[l];if(v)lines[l]=Array.isArray(v)?v:sentences(v,l)}
 let counts=Object.values(lines).map(v=>v.length);let equal=counts.every(n=>n===counts[0]);
 if(!equal){
  let base=order().find(l=>lines[l]?.length);if(!base)return;
  let others=Object.fromEntries(Object.entries(lines).filter(([l,v])=>l!==base&&v.length));
  let aligned=DailyAlignment.group(lines[base],others,a=>a.join(' '));
  let allLines={[base]:aligned.map(g=>g.base)};
  for(let l of Object.keys(others))allLines[l]=aligned.map(g=>g.translations[l]||'');
  aligned.forEach((g,i)=>{
   let unit={[base]:[g.base]};
   for(let [l,t] of Object.entries(g.translations))if(t)unit[l]=[t];
   out.push({id:si+'-'+pi+'-'+i,label:p.label,lines:unit,paragraph:false,pids:p.pids,part:i,parts:aligned.length,allLines});
  });return
 }
 for(let i=0;i<(counts[0]||0);i++)out.push({id:si+'-'+pi+'-'+i,label:p.label,lines:Object.fromEntries(Object.entries(lines).map(([l,v])=>[l,[v[i]]])),paragraph:false,pids:p.pids,part:i,parts:counts[0]||1,allLines:lines});
 }));return out}
const navLabels={
 ko:['평일 집회','주말 집회','성경','단어·표현','데이터','설정','집회','학습 도구','재생','재생 대기','홈','중지'],
 en:['Midweek Meeting','Weekend Meeting','Bible','Words & Expressions','Data','Settings','Meetings','Study tools','Play','Ready','Home','Stop'],
 ru:['Встреча в будний день','Встреча в выходной','Библия','Слова и выражения','Данные','Настройки','Встречи','Учебные инструменты','Воспроизвести','Готово','Главная','Стоп'],
 es:['Reunión entre semana','Reunión de fin de semana','Biblia','Palabras y expresiones','Datos','Ajustes','Reuniones','Herramientas de estudio','Reproducir','En espera','Inicio','Detener'],
 fr:['Réunion de semaine','Réunion de fin de semaine','Bible','Mots et expressions','Données','Paramètres','Réunions','Outils d’étude','Lecture','En attente','Accueil','Arrêter'],
 ja:['平日の集会','週末の集会','聖書','単語・表現','データ','設定','集会','学習ツール','再生','再生待機','ホーム','停止'],
 zh:['周中聚会','周末聚会','圣经','词语·表达','数据','设置','聚会','学习工具','播放','等待播放','主页','停止'],
 zht:['週中聚會','週末聚會','聖經','詞語·表達','資料','設定','聚會','學習工具','播放','等待播放','首頁','停止'],
 de:['Zusammenkunft unter der Woche','Zusammenkunft am Wochenende','Bibel','Wörter und Ausdrücke','Daten','Einstellungen','Zusammenkünfte','Lernwerkzeuge','Abspielen','Bereit','Startseite','Stopp'],
 pt:['Reunião do meio de semana','Reunião do fim de semana','Bíblia','Palavras e expressões','Dados','Configurações','Reuniões','Ferramentas de estudo','Reproduzir','Em espera','Início','Parar'],
 it:['Adunanza infrasettimanale','Adunanza nel fine settimana','Bibbia','Parole ed espressioni','Dati','Impostazioni','Adunanze','Strumenti di studio','Riproduci','In attesa','Home','Ferma'],
 ar:['اجتماع وسط الأسبوع','اجتماع نهاية الأسبوع','الكتاب المقدس','الكلمات والتعابير','البيانات','الإعدادات','الاجتماعات','أدوات الدراسة','تشغيل','في الانتظار','الرئيسية','إيقاف']
};
const publicationLabels={ko:'출판물',en:'Publications',ru:'Публикации',es:'Publicaciones',fr:'Publications',ja:'出版物',zh:'出版物',zht:'出版物',de:'Publikationen',pt:'Publicações',it:'Pubblicazioni',ar:'المطبوعات'};
function navLabel(i){if(i===12)return publicationLabels[prefs.native]||publicationLabels.en;return (navLabels[prefs.native]||navLabels.en)[i]||''}
function navItemLabel(id){return navLabel(({weekday:0,weekend:1,bible:2,quiz:3,library:4,settings:5,publications:12})[id])}
const nav=[['weekday','calendar','평일 집회'],['weekend','weekend','주말 집회'],['bible','book','성경'],['publications','publications','출판물'],['quiz','dict','단어·표현'],['library','database','데이터'],['settings','settings','설정']];
const glassPresets={
 reference:{radius:28,thickness:48,bezel:20,ior:2.2,spec:75},
 soft:{radius:20,thickness:18,bezel:12,ior:1.5,spec:40},
 classic:{radius:16,thickness:24,bezel:10,ior:1.7,spec:45}
};
function glassAppearance(){
 let style=['reference','soft','classic'].includes(prefs.glassStyle)?prefs.glassStyle:'reference';
 return {style,...glassPresets[style],...(prefs.glassCustom||{})};
}
function applyGlassAppearance(){
 let g=glassAppearance();window.glassAppearanceValues=g;
 document.body.dataset.glassStyle=g.style;
 document.body.style.setProperty('--glass-radius',g.radius+'px');
 document.body.style.setProperty('--glass-spec',String(g.spec/100));
 window.dispatchEvent(new Event('glassappearancechange'));
}
function glassSettings(){
 let g=glassAppearance();
 return '<div class="glass-settings"><label class="field">글라스 디자인<select id="glassStyle">'+
 [['reference','Liquid Glass 예제'],['soft','부드러운 글라스'],['classic','기존 글라스']].map(([v,t])=>'<option value="'+v+'" '+(g.style===v?'selected':'')+'>'+t+'</option>').join('')+
 '</select></label><div class="glass-preview"><button class="secondary">빛반사 미리보기</button></div>'+
 [['radius','모서리 둥글기',8,40,1],['thickness','유리 두께',10,80,1],['bezel','가장자리 폭',4,36,1],['ior','굴절률',1.2,3,.1],['spec','반사 밝기',10,100,5]].map(([k,t,min,max,step])=>
 '<label class="field">'+t+' <output data-glass-value="'+k+'">'+g[k]+'</output><input type="range" data-glass-param="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+g[k]+'"></label>').join('')+
 '<button class="secondary" data-action="resetGlass">선택한 디자인 초기화</button><p class="note">예제 굴절 계산을 적용했습니다. <a href="https://github.com/archisvaze/liquid-glass" target="_blank" rel="noopener">Archis Vaze · MIT</a></p></div>';
}
function render(){
 recordNavigation();
 let movingPublicationIcon=$('.publications-nav-icon.flipping');
 applyGlassAppearance();
 let openedLanguageSettings=[...document.querySelectorAll('details[data-language-settings][open]')].map(x=>x.dataset.languageSettings);

 document.body.dataset.homeAlign=prefs.homeAlign||'top';document.body.dataset.glassMode=prefs.glassMode||'auto';
 document.body.classList.toggle('dark',prefs.dark);document.querySelector('meta[name=theme-color]')?.setAttribute('content',prefs.dark?'#18192c':'#e9eaf2');document.documentElement.style.setProperty('--fontsize',prefs.size+'px');
 $('#app').innerHTML='<div class="shell"><aside class="sidebar"><button class="brand home-brand" data-action="home" aria-label="'+esc(navLabel(10))+'" title="'+esc(navLabel(10))+'"><span class="brandmark"><img src="/knowledge-helper/app-icon.svg" alt=""></span><span class="brandtext"><strong>Meeting Reader</strong><small>LANGUAGE STUDIO</small></span></button><button class="navitem home-mobile" data-action="home" title="'+esc(navLabel(10))+'">'+icon('globe')+'<span>'+esc(navLabel(10))+'</span></button><nav class="nav-glass" aria-label="'+esc(navLabel(6))+'">'+nav.filter(([id])=>id!=='library').map(([id,ic],i)=>((i===0||i===2||i===5)?'<div class="navlabel">'+esc(navLabel(i===0?6:i===2?7:5))+'</div>':'')+'<button aria-label="'+esc(navItemLabel(id))+'" class="navitem '+(state.page===id||(id==='settings'&&state.page==='library')?'active':'')+(id==='settings'?' extra':'')+'" data-action="nav" data-id="'+id+'">'+(id==='bible'?bibleNavigationIcon():id==='weekday'?weekdayNavMark('weekdayCover'):['quiz','settings'].includes(id)?studyNavigationIcon(id):icon(ic))+'<span class="nav-caption"><span class="nav-caption-text">'+esc(navItemLabel(id))+'</span></span></button>').join('')+'</nav><div class="nav-playback nav-playback-separate" id="navPlayback"></div></aside><main class="main" data-page="'+state.page+'">'+(state.page==='weekday'||state.page==='weekend'?meeting():otherPage())+'</main></div>';
 BibleNotes.mount();
 if(movingPublicationIcon){let fresh=$('.publications-nav-icon');if(fresh)fresh.replaceWith(movingPublicationIcon)}
 for(let d of document.querySelectorAll('details[data-language-settings]'))if(openedLanguageSettings.includes(d.dataset.languageSettings))d.open=true;
 scheduleInlineGloss();updateNavigationIcons();syncPublicationsIcon();scheduleNavigationIcons();syncPlaybackControls();
 if(state.page==='weekend')queueMicrotask(()=>ensureWeekendReview());
}
let weekdayNavIcon='calendar',weekdayNavColor='',weekendNavColor='',navigationFrame=0,weekdayNavSelection=null;
let weekendBannerColors={};
fetch(new URL('pages-data/weekend-colors.json',document.baseURI).href).then(r=>r.ok?r.json():{}).then(colors=>{
 weekendBannerColors=colors||{};updateNavigationIcons();
}).catch(()=>{});
function weekendBannerColor(){
 let d=dataset('weekend'),h=(d?.results?.[prefs.native]||Object.values(d?.results||{})[0])?.header;
 let c=h?.color||weekendBannerColors[state.year+':'+state.week]?.color;
 return /^#[0-9a-f]{6}$/i.test(c||'')?c:'#3f3c6d';
}

function updateNavigationIcons(){
 let weekday=$('.navitem[data-id="weekday"]'),weekend=$('.navitem[data-id="weekend"]');
 if(!weekday||!weekend)return;
 let chosen=null;
 if(state.page==='weekday'){
  let sections=[...document.querySelectorAll('.weekday-reader [data-nav-section]')];
  // On phones the fixed navigation occupies the top of the viewport.
  let mobile=matchMedia('(max-width: 560px)').matches;
  let threshold=mobile?($('.sidebar')?.getBoundingClientRect().bottom||0)+4:Math.min(80,window.innerHeight*.12);
  for(let section of sections){if(section.getBoundingClientRect().top<=threshold)chosen=section;else break}
  if(weekdayNavSelection)chosen=sections.find(s=>s.dataset.navSection===weekdayNavSelection)||chosen;
 }
 let next=chosen?.dataset.navSection||'weekdayCover',color=chosen?.dataset.navColor||'';
 if(weekdayNavIcon!==next||weekday.dataset.navIcon!==next){
  weekday.firstElementChild?.replaceWith(navIconElement(next));weekday.dataset.navIcon=next;
 }
 weekdayNavIcon=next;weekdayNavColor=color;
 if(/^#[0-9a-f]{6}$/i.test(color))weekday.style.setProperty('--nav-icon-color',color);else weekday.style.removeProperty('--nav-icon-color');
 let labels={gem:'성경에 담긴 보물',wheat:'야외 봉사에 힘쓰십시오',sheep:'그리스도인 생활'};
 weekday.title=chosen?'평일 집회 · '+(labels[chosen.dataset.navSection]||chosen.textContent):'평일 집회';
 weekendNavColor=weekendBannerColor();
 weekend.style.setProperty('--nav-icon-color',weekendNavColor);
 weekend.style.setProperty('--weekend-banner',weekendNavColor);
}
function updateWeekendReadingProgress(){
 let button=$('.navitem[data-id="weekend"]'),left=button?.querySelector('.weekend-read-clip-left'),right=button?.querySelector('.weekend-read-clip-right');if(!left||!right)return;
 let id=state.year+':'+state.week,progress=read('mr-watch-progress',{}),saved=Number(progress[id]||0),value=saved;
 if(state.page==='weekend'){
  let head=$('.official-watch-head'),body=$('.watch-reader .reading');
  if(head&&body){
   let top=head.getBoundingClientRect().top,bottom=body.getBoundingClientRect().bottom,height=bottom-top;
   if(height>0){
    let seen=Math.max(0,Math.min(100,Math.floor((window.innerHeight-top)/height*100)));
    value=seen;
    if(value!==saved){progress[id]=value;try{localStorage.setItem('mr-watch-progress',JSON.stringify(progress))}catch{}}
   }
  }
 }
 value=Math.max(0,Math.min(100,value));
 left.setAttribute('height',String(16*Math.min(1,value/50)));
 right.setAttribute('height',String(16*Math.max(0,(value-50)/50)));
 button.dataset.readProgress=String(value);
 button.title='주말 집회 · 읽기 진행 '+value+'%';
 button.setAttribute('aria-description','읽기 진행 '+value+'%');
}
function weekdayNavMark(name){
 let section=name!=='weekdayCover';
 let person='<svg class="weekday-podium" aria-hidden="true" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><g class="weekday-person"><path d="M40 32 C32 23 37 14 48 14 S64 23 56 32 L53 37 69 46 69 57 M40 32 L43 37 25 46 25 57 M48 43 V55"/knowledge-helper/></g><path class="weekday-lectern" d="M13 61 H83 L71 79 M13 61 26 79"/knowledge-helper/></svg>';
 return '<span class="weekday-nav-mark '+(section?'is-section entering':'is-podium')+'" aria-hidden="true">'+person+'<span class="weekday-next-symbol">'+icon(section?name:'gem')+'</span></span>';
}
function navIconElement(name){
 let template=document.createElement('template');template.innerHTML=weekdayNavMark(name);let el=template.content.firstElementChild;
 if(el.classList.contains('entering'))setTimeout(()=>el.classList.remove('entering'),550);
 return el;
}
function scheduleNavigationIcons(){
 if(navigationFrame)return;navigationFrame=requestAnimationFrame(()=>{navigationFrame=0;updateNavigationIcons();updateWeekendReadingProgress()});
}
document.addEventListener('click',e=>{
 if(state.page!=='weekday')return;
 let section=e.target.closest('.weekday-reader [data-nav-section]');
 if(section){weekdayNavSelection=section.dataset.navSection;updateNavigationIcons()}
 else if(e.target.closest('.official-week-head,.weekday-reader .official-subhead')&&window.scrollY<100){
  weekdayNavSelection=null;updateNavigationIcons();
 }
},true);
window.addEventListener('scroll',()=>{weekdayNavSelection=null;scheduleNavigationIcons()},{passive:true});
window.addEventListener('resize',scheduleNavigationIcons,{passive:true});
function sourceLink(data){
 return order().map(l=>{let u=data.results?.[l]?.url;return u&&/^https:\/\/wol\.jw\.org\//.test(u)?'<a class="sourceLink" target="_blank" rel="noopener" href="'+esc(u)+'">'+esc(names[l])+'</a>':''}).filter(Boolean).join(' · ');
}
function meetingDateControls(){
 return '<div class="meeting-date-controls"><div class="weekpick"><button class="iconbtn" aria-label="이전 주" title="이전 주" data-action="week" data-n="-1">'+icon('prev')+'</button><button class="iconbtn" aria-label="다음 주" title="다음 주" data-action="week" data-n="1">'+icon('next')+'</button></div><button class="secondary" data-action="currentWeek">이번 주</button></div>';
}
function meetingPlaybackToolbar(){
 return '<div class="toolbar meeting-toolbar"><button class="secondary" data-action="play">'+icon(state.playing?'pause':'play')+' '+(state.playing?'순차 듣기 중지':'순차 듣기')+'</button></div>';
}
function meetingLegacy(){
 const kind=state.page, data=dataset(), gs=groups(), isDay=kind==='weekday', pos=positions[key()]||0;
 let cursor=0;
 const title=isDay?'생활과 봉사 집회 교재':'파수대 연구';
 return '<header class="reader-heading"><div class="meeting-date-row"><div><div class="reader-kicker">'+(isDay?'평일 집회':'주말 집회')+'</div><h1>'+weekLabel(state.year,state.week)+'</h1></div>'+meetingDateControls()+'</div><p>'+title+'</p></header>'+
 meetingPlaybackToolbar()+
 '<div class="reader-layout"><div class="reading prose-reader">'+
 (!data?'<div class="reader-note">예시 자료를 보고 있습니다. <button class="syncinline" data-action="sync">공식 자료 가져오기</button></div>':'<div class="reader-note">공식 원문 · '+sourceLink(data)+'</div>')+
 sections().map((sec,si)=>'<div class="prose-heading">'+esc(sec.heading)+'</div>'+sec.paragraphs.map((p,pi)=>{
 let subset=gs.filter(g=>g.id.startsWith(si+'-'+pi+'-'));
 return '<div class="prose-paragraph">'+subset.map(g=>sentenceCard(g,gs.indexOf(g))).join(' ')+'</div>'
 }).join('')).join('')+'</div><details class="reader-tools"><summary>읽기 도구와 자료 관리</summary><aside class="rail">'+
 '<section class="panel"><h3>'+icon('globe')+' 언어 순서</h3><p class="note">자신의 언어부터 학습 언어 순으로 표시하고 재생합니다.</p><div class="languageorder">'+order().map((l,i)=>'<div class="orderrow"><i>'+(i+1)+'</i>'+esc(languageDisplay(l))+'<small>'+(i?'학습':'자신의 언어')+'</small></div>').join('')+'</div><button class="secondary full" data-action="nav" data-id="settings">'+icon('settings')+' 언어 설정</button></section>'+
 '<section class="panel"><h3>'+icon('sound')+' 순차 듣기</h3><p class="note">문장마다 언어를 바꿔가며 듣습니다. 문장을 누르면 다른 언어가 펼쳐집니다.</p><div class="playerbuttons"><button class="iconbtn" aria-label="이전 문장" data-action="step" data-n="-1">'+icon('prev')+'</button><button class="playbig" aria-label="재생 또는 일시정지" data-action="play">'+icon(state.playing?'pause':'play')+'</button><button class="iconbtn" aria-label="다음 문장" data-action="step" data-n="1">'+icon('next')+'</button></div><div class="progress"><i style="width:'+Math.min(100,pos/Math.max(1,gs.length)*100)+'%"></i></div><p class="note">'+(Math.min(pos+1,gs.length))+' / '+gs.length+' 문장 묶음</p><button class="secondary full" data-action="audio">음성 관리</button></section>'+
 '<section class="panel"><h3>'+icon('download')+' 공식 자료</h3><p class="note">선택한 주차와 언어의 본문을 가져옵니다.</p><button class="primary full" data-action="sync" '+(state.syncing?'disabled':'')+'>'+icon('download')+(state.syncing?' 가져오는 중…':' 자료 가져오기')+'</button>'+(data?'<p class="note">저장된 언어 · '+Object.keys(data.results).map(l=>esc(names[l])+(data.results[l].audio?' 🔊':' · 낭독 없음')).join(', ')+'</p>':'')+'</section>'+
 '<section class="panel"><h3>'+icon('quiz')+' 표현 복습</h3><p class="note">최근 확인한 단어와 표현을 문제로 복습합니다.</p><button class="secondary full" data-action="nav" data-id="quiz">복습 시작</button></section></aside></details></div>';
}
const layoutColors={gray:'#626262',coolGray:'#476467',warmGray:'#524832',blue:'#345996',cyan:'#2f8ac9',teal:'#3c7f8b',turquoise:'#22959f',mint:'#04806f',jade:'#179e54',green:'#54941f',lime:'#93b000',sage:'#5e8c6b',brown:'#684e2a',yellow:'#cca500',amber:'#b47119',gold:'#d68f00',orange:'#d65a00',coral:'#b15124',red:'#bf2f13',maroon:'#942926',pink:'#b32d61',purple:'#824676',violet:'#664194',indigo:'#3f3c6d',teal:'#3c7f8b'};
const openIllustrations=new Set();
function illustrationFigure(b,data,caption=''){
 if(!b.image)return '';
 let pictures=bs=>(bs||[]).filter(x=>x.image||x.imageAlt||x.imageDescription);
 let base=data.results[prefs.native]||Object.values(data.results)[0],index=pictures(base.blocks).indexOf(b);
 if(index<0)return '';
 let k=key()+':fig:'+index,open=openIllustrations.has(k),descriptions=order().map(l=>{
  let other=pictures(data.results[l]?.blocks)[index],text=other?.imageDescription||other?.imageAlt||other?.caption;
  if(!text)return '';
  return '<div class="illustration-language"><button class="language-listen" data-tts="true" data-action="illustrationListen" data-lang="'+l+'" aria-label="'+esc(names[l])+' 설명 듣기">'+speakerGlyph()+'</button><span data-text-lang="'+l+'">'+renderWords(text,l)+'</span></div>';
 }).join('');
 return '<figure class="official-figure"><button class="illustration-button" data-action="illustration" data-key="'+esc(k)+'" aria-expanded="'+open+'" aria-label="삽화 설명 보기"><img src="'+esc(b.image)+'" alt="'+esc(b.imageAlt||'')+'"></button>'+
 (caption?'<figcaption>'+caption+'</figcaption>':'')+'<div class="illustration-description" '+(open?'':'hidden')+'>'+descriptions+'</div></figure>';
}
function toggleIllustration(button){
 let k=button.dataset.key,open=!openIllustrations.has(k);
 if(open)openIllustrations.add(k);else openIllustrations.delete(k);
 button.setAttribute('aria-expanded',String(open));let panel=button.closest('figure')?.querySelector('.illustration-description');if(panel)panel.hidden=!open;
}
function nativeHeaderSpeaker(lang,action,key,value){
 return '<button type="button" class="language-listen native-header-speaker" data-action="'+action+'" data-'+key+'="'+esc(value)+'" data-lang="'+lang+'" aria-label="'+esc(names[lang])+' 듣기">'+speakerGlyph()+'</button>';
}
function headerField(data,field,tag,cls=''){
 let lines={};
 for(let l of order()){
  let d=data?.results?.[l],text=d?.header?.[field]||(field==='title'?d?.title:'');
  if(text)lines[l]=text;
 }
 let langs=Object.keys(lines),base=langs[0];if(!base)return '';
 let open=state.expandedHeader===field;
 let translations=open?'<span class="header-translations">'+langs.filter(l=>l!==base).map(l=>
  '<span class="header-translation"><button class="language-listen" data-action="headerListen" data-field="'+field+'" data-lang="'+l+'" aria-label="'+esc(names[l])+' 듣기">'+speakerGlyph()+'</button><span data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>'
 ).join('')+'</span>':'';
 let readingLinks='',readingTarget=null;
 if(field==='reading'){
  const label=lines.ko||'';
  const book=[...bookMap.keys()].sort((a,b)=>b.length-a.length).find(n=>label.toLowerCase().startsWith(n));
  const range=label.slice(book?.length||0).match(/(\d+)\s*[-–—]\s*(\d+)|(?:^|\s)(\d+)\s*장/);
  if(book&&range){
   const first=Number(range[1]||range[3]),last=Number(range[2]||first),id=bookMap.get(book);
   if(last>=first&&last-first<20)readingTarget={book:id,chapter:first};
   if(open&&last>=first&&last-first<20)readingLinks='<span class="reading-chapter-links">'+Array.from({length:last-first+1},(_,i)=>'<button class="secondary" data-action="readingChapter" data-book="'+id+'" data-n="'+(first+i)+'">'+esc(bookNames(base)[id-1])+' '+(first+i)+'장 ↗</button>').join(' ')+'</span>';
  }
 }
 return '<'+tag+' class="'+cls+' header-field"><span class="header-base" role="button" tabindex="0" aria-expanded="'+open+'" data-action="'+(readingTarget?'readingChapter':'toggleHeader')+'" data-field="'+field+'" '+(readingTarget?'data-book="'+readingTarget.book+'" data-n="'+readingTarget.chapter+'"':'')+' data-text-lang="'+base+'">'+renderWords(lines[base],base)+'</span>'+(readingTarget?'<button class="smallbtn" data-action="toggleHeader" data-field="reading" aria-label="언어 보기">⌄</button>':'')+(open?nativeHeaderSpeaker(base,'headerListen','field',field):'')+(open&&field==='title'?meetingCopyButtons():'')+translations+readingLinks+'</'+tag+'>';
}
function toggleHeader(field){
 state.expandedSection=null;state.expandedMeeting=null;state.expandedHeader=state.expandedHeader===field?null:field;render();
}
function meetingHeadingLines(data,index){
 let lines={};
 for(let l of order()){
  let headings=data?.results?.[l]?.blocks?.filter(b=>b.kind==='heading')||[];
  if(headings[index]?.text)lines[l]=headings[index].text;
 }
 return lines;
}
function meetingHeadingContent(data,index,baseText,baseLang){
 let lines=meetingHeadingLines(data,index),base=Object.keys(lines)[0]||baseLang;
 if(!lines[base])lines[base]=baseText;
 let open=state.expandedSection===index;
 return '<span class="header-base section-base" role="button" tabindex="0" aria-expanded="'+open+'" data-action="toggleSection" data-n="'+index+'" data-text-lang="'+base+'">'+renderWords(lines[base],base)+'</span>'+(open?nativeHeaderSpeaker(base,'sectionListen','n',index)+meetingCopyButtons(index):'')+
 (open?'<span class="header-translations">'+Object.keys(lines).filter(l=>l!==base).map(l=>'<span class="header-translation"><button class="language-listen" data-action="sectionListen" data-n="'+index+'" data-lang="'+l+'" aria-label="'+esc(names[l])+' 제목 듣기">'+speakerGlyph()+'</button><span data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>').join('')+'</span>':'');
}
async function playMeetingHeading(index,lang){
 const d=dataset()?.results?.[lang],heading=d?.blocks?.filter(b=>b.kind==='heading')[index];
 if(!heading){toast('제목을 찾지 못했습니다.');return}
 return playMeetingMarker(String(heading.id).replace(/^p/,''),lang,
  ()=>document.querySelector('.section-base[data-n="'+index+'"]'),()=>playMeetingHeading(index,lang));
}
async function playMeetingHeader(field,lang){
 const d=dataset()?.results?.[lang],day=state.page==='weekday';
 const fallback=day?{title:'1',reading:'2'}:{date:'1',song:'2',title:'3',theme:'4'};
 const pid=d?.header?.pids?.[field]||fallback[field];
 if(!pid){toast('이 항목의 공식 낭독 구간이 없습니다.');return}
 return playMeetingMarker(String(pid).replace(/^p/,''),lang,
  ()=>document.querySelector('.header-base[data-field="'+field+'"]'),()=>playMeetingHeader(field,lang));
}
async function playMeetingMarker(pid,lang,getElement,replay){
 const info=dataset()?.results?.[lang]?.audio;
 if(!info){toast('이 항목의 공식 낭독 정보가 없습니다.');return}
 const marker=info.markers?.find(m=>String(m.pid)===pid);
 if(!marker||marker.end<=marker.start){toast('이 항목의 낭독 구간을 찾지 못했습니다.');return}
 stop();let token=playToken;
 try{
  let file=await downloadNarration(state.page,state.year,state.week,lang,info);
  if(token!==playToken)return;
  let a=new Audio(file.src||URL.createObjectURL(file.blob));player=a;a.playbackRate=prefs.rate;
  const finish=()=>{a.pause();clearNarrationUnderline(a);if(a.src.startsWith('blob:'))URL.revokeObjectURL(a.src);if(player===a)player=null};
  a.onloadedmetadata=()=>{a.currentTime=marker.start};
  a.ontimeupdate=()=>{if(a.currentTime>=marker.end)finish()};
  a.onended=finish;a.onerror=()=>{finish();toast('공식 낭독을 재생하지 못했습니다.')};
  trackNarrationUnderline(a,marker.start,marker.end,getElement,replay);
  await a.play();
 }catch(e){if(token===playToken){stop();toast('공식 낭독 연결 실패 · '+e.message)}}
}
function toggleSection(index){
 let el=document.querySelector('.section-base[data-n="'+index+'"]'),top=el?.getBoundingClientRect().top;
 state.expandedSection=state.expandedSection===index?null:index;state.expandedMeeting=null;state.expandedHeader=null;render();
 let next=document.querySelector('.section-base[data-n="'+index+'"]');
 if(next&&top!=null)window.scrollBy(0,next.getBoundingClientRect().top-top);
}
function meeting(){
 let legacy=meetingLegacy(),data=dataset(),base=data?.results?.[prefs.native]||Object.values(data?.results||{})[0];
 if(!data&&['weekday','weekend'].includes(state.page)){
  let url='https://wol.jw.org/ko/wol/meetings/r8/lp-ko/'+state.year+'/knowledge-helper/'+state.week;
  return (state.page==='weekday'?legacy.slice(0,legacy.indexOf('</header>')+9):'<header class="official-watch-head" style="--banner:'+weekendBannerColor()+'"><div class="meeting-date-row watch-date-row"><div class="meeting-date-text"><div class="watch-date">'+esc(weekLabel(state.year,state.week))+'</div></div>'+meetingDateControls()+'</div></header>')+
   '<section class="panel empty"><p>'+(state.syncing?'공식 자료를 가져오는 중입니다…':'이 주의 집회 자료를 불러오지 못했습니다. 공식 집회 일정에서 자료가 있는지 확인해 주세요.')+'</p><button class="secondary" data-action="sync" '+(state.syncing?'disabled':'')+'>다시 시도</button> <a href="'+url+'" target="_blank" rel="noopener">공식 집회 자료 보기 ↗</a></section>';
 }
 if(!base?.layoutVersion||!base.header)return legacy;
 let h=base.header,day=state.page==='weekday',gs=groups(),blocks=base.blocks;
 let toolbar=meetingPlaybackToolbar();
 let tools=legacy.slice(legacy.indexOf('<details class="reader-tools">'));
 let color=day? (h.color||'#3f3c6d') : weekendBannerColor();
 let dateField=day?headerField(data,'title','h1'):headerField(data,'date','div','watch-date');
 if(!dateField)dateField='<h1>'+esc(weekLabel(state.year,state.week))+'</h1>';
 let dateRow='<div class="meeting-date-row '+(day?'':'watch-date-row')+'"><div class="meeting-date-text">'+dateField+'</div>'+meetingDateControls()+'</div>';
 let head=day?'<header class="official-week-head">'+dateRow+headerField(data,'reading','div','weekly-reading')+'</header>':
 '<header class="official-watch-head" style="--banner:'+color+'">'+dateRow+headerField(data,'song','div','watch-song')+headerField(data,'title','h1')+headerField(data,'theme','div','watch-theme')+headerField(data,'summary','div','watch-summary')+'</header>';
 let l=Object.keys(data.results).find(k=>data.results[k]===base)||prefs.native;
 let sectionNumber=0,headingIndex=0;
 let body=blocks.map((b,bi)=>{
  let fragment=(()=>{
  let col=layoutColors[b.color]||'';
  if(b.kind==='heading'){
   // Review box labels may be generic. The actual questions below are the
   // useful headings, and come from the publication's box content.
   if(b.reviewBox&&blocks.slice(bi+1).some((x,j)=>x.reviewBox&&x.role==='question'&&blocks.slice(bi+1,bi+1+j).every(y=>y.reviewBox)))return '';
   let cl=day?(b.level===2?'official-section':'official-subhead'):'watch-subhead';
   let sectionIcon=day&&b.level===2?(b.symbol||['gem','wheat','sheep'][sectionNumber++]):'';
   if(day&&b.level===2&&b.symbol)sectionNumber++;
   if(!col&&sectionIcon)col=layoutColors[{gem:'teal',wheat:'gold',sheep:'maroon'}[sectionIcon]]||'';
   let symbol=sectionIcon?'<span class="section-symbol" aria-hidden="true">'+icon(sectionIcon)+'</span>':'';
   let marker=sectionIcon?' data-nav-section="'+sectionIcon+'" data-nav-color="'+esc(col)+'"':'';
   return illustrationFigure(b,data)+'<div class="'+cl+'"'+marker+' '+(col?'style="--section-color:'+col+'"':'')+'>'+symbol+meetingHeadingContent(data,headingIndex++,b.text,l)+'</div>';
  }
  let subset=gs.map((g,i)=>({g,i})).filter(({g})=>String(g.pids?.[l])===String(b.id).replace(/^p/,''));
  let text=subset.length?subset.map(({g,i})=>sentenceCard(g,i)).join(' '):renderWords(b.text,l);
  let figure=illustrationFigure(b,data,b.caption?text:'');
  if(figure&&!b.imageBefore)return figure;
  if(/^\(\d+\s*(?:분|min|мин)\)\s*$/i.test(b.text))return '<div class="official-time">'+esc(b.text)+'</div>';
  let question=!day&&b.role==='question',answerKey=key()+':'+b.id,answerLabel=day?b.answerBox?.label:question?'답변':'';
  return figure+'<div class="'+(question?(b.reviewBox?'watch-question review-question-title':'watch-question'):day?'official-paragraph':'watch-paragraph')+'">'+text+'</div>'+
   ((day?!!b.answerBox:question)?'<textarea class="answer-box" aria-label="'+esc(answerLabel||'답변')+'" data-answer="'+esc(answerKey)+'">'+esc(read('mr-answers',{})[answerKey]||'')+'</textarea>':'');
  })();
  return (b.reviewBox&&!blocks[bi-1]?.reviewBox?'<section class="watch-review-box">':'')+fragment+(b.reviewBox&&!blocks[bi+1]?.reviewBox?'</section>':'');
 }).join('');
 if(!day&&!blocks.some(b=>b.reviewBox))body+='<div class="review-recovery"><button class="secondary" data-action="reloadWeekendReview">복습 상자 가져오기</button></div>';
 return head+toolbar+'<div class="reader-layout official-reader '+(day?'weekday-reader':'watch-reader')+'"><div class="reading prose-reader"><div class="reader-note">공식 원문 · '+sourceLink(data)+'</div>'+body+'</div>'+tools;
}
function norm(s){return String(s).normalize('NFC').replace(/\u0301/g,'').toLocaleLowerCase().replace(/[.,!?;:。]+$/,'').trim()}
let kanaTokenizer=null,kanaLoading=false,kanaReadings=new Map();
function ensureKana(){
 if(kanaTokenizer||kanaLoading||typeof kuromoji==='undefined')return;
 kanaLoading=true;kuromoji.builder({dicPath:'/knowledge-helper/vendor/kuromoji/dict'}).build((err,t)=>{
  kanaLoading=false;if(err){toast('일본어 읽기 사전을 불러오지 못했습니다.');return}
  kanaTokenizer=t;render();
 });
}
function kanaConvert(s,mode){
 return [...s].map(c=>{let n=c.codePointAt(0);return mode==='hiragana'&&n>=0x30a1&&n<=0x30f6?String.fromCodePoint(n-96):mode==='katakana'&&n>=0x3041&&n<=0x3096?String.fromCodePoint(n+96):c}).join('');
}
function readingWord(s,l){
 if(l==='ja'&&prefs.jaKana&&prefs.jaKana!=='off'){
  ensureKana();let reading=kanaReadings.get(s);
  if(!reading&&kanaTokenizer){try{reading=kanaTokenizer.tokenize(s).map(t=>t.reading||t.surface_form).join('')}catch{}}
  if(reading&&/[一-龯々]/u.test(s))return '<ruby>'+esc(s)+'<rt>'+esc(kanaConvert(reading,prefs.jaKana))+'</rt></ruby>';
 }

 if(l==='ru'&&(prefs.ruAccent||prefs.ruColor||prefs.ruBold)){
  let marked=ReadingAids.stress(s),chars=[...marked],out='';
  for(let i=0;i<chars.length;i++){
   let c=chars[i],stressed=chars[i+1]==='\u0301'||c.toLowerCase()==='ё';
   if(chars[i+1]==='\u0301')i++;
   let acute=chars[i] === '\u0301' && c.toLowerCase()!=='ё';
   out+=stressed&&(prefs.ruColor||prefs.ruBold)?'<span class="ru-stress '+(prefs.ruBold?'stress-bold':'')+'" '+(prefs.ruColor?'style="color:'+(/^#[0-9a-f]{6}$/i.test(prefs.ruStressColor)?prefs.ruStressColor:'#ce557a')+'"':'')+'>'+esc(c)+(prefs.ruAccent&&acute?'&#769;':'')+'</span>':esc(c)+(prefs.ruAccent&&acute?'&#769;':'');
  }return out;
 }
 if((l==='zh'||l==='zht')&&prefs[l+'Pinyin']&&rootPinyin()) {
  let readings=pinyinPro.pinyin(s,{type:'array',toneType:'symbol'});
  return [...s].map((c,i)=>/\p{Script=Han}/u.test(c)?'<ruby>'+esc(c)+'<rt>'+esc(readings[i]||'')+'</rt></ruby>':esc(c)).join('');
 }
 return esc(s);
}
function rootPinyin(){return typeof pinyinPro!=='undefined'&&typeof pinyinPro.pinyin==='function'}
function renderPlainWords(t,l){
 let seg;try{seg=[...new Intl.Segmenter(l==='zht'?'zh':l,{granularity:'word'}).segment(t)].map(x=>[x.segment,x.isWordLike])}catch{seg=t.split(/(\s+)/).map(x=>[x,/\S/.test(x)])}
 return seg.map(([s,word])=>{if(!word)return esc(s);let n=norm(s),sel=state.selected;let cls=sel?(n===norm(sel.word)&&l===sel.lang?'match':related(n,l,sel)?(l===sel.lang?'match':'related'):''):'';return '<span tabindex="0" role="button" class="word '+cls+'" data-action="word" data-word="'+esc(s)+'" data-lang="'+l+'">'+readingWord(s,l)+'</span>'}).join('');
}
function foldLanguageLine(text,l,active=false){
 return '<div class="langline '+(active?'active-language':'')+'"><div class="langtext" data-text-lang="'+l+'">'+renderWords(text,l)+'</div></div>';
}
function speakerGlyph(){return icon('sound')}
function bibleEditionLabel(l,data=state.bibleData){
 let e=data?.editions?.[l];
 return '<span class="bible-edition" title="'+esc(e?.title||'판본 확인 필요')+'">'+esc(e?.title||'판본 확인 필요')+'</span>';
}
function speakerButton(l,kind,id,translation=false){
 let button='<button class="language-listen" aria-label="'+esc(names[l])+' 문장만 듣기" data-action="sentenceListen" data-kind="'+kind+'" data-n="'+id+'" data-lang="'+l+'">'+speakerGlyph()+'</button>';
 if(translation)return kind==='bible'?bibleEditionLabel(l)+button:button;
 if(kind==='meeting'&&l!==prefs.native)return button;
 if(kind==='meeting')return '<span class="listen-options meeting-listen-options">'+button+'<span class="listen-options-panel"><button type="button" data-action="meetingListenMode" data-mode="all" data-n="'+id+'">전체 재생</button><button type="button" data-action="meetingListenMode" data-mode="native" data-n="'+id+'">기본 언어 재생</button></span></span>';
 if(kind!=='bible')return button;
 if(l!==prefs.native)return bibleEditionLabel(l)+button;
 return bibleEditionLabel(l)+button;
}
function bibleFileOptions(l,id){
 return '<span class="listen-options-panel"><button type="button" data-action="sentenceListen" data-kind="bible" data-n="'+id+'" data-lang="'+l+'">문장만 듣기</button>'+
 '<button type="button" data-action="importVerseAudio" data-n="'+id+'" data-lang="'+l+'">문장 오디오 파일 가져오기</button>'+
 '<button type="button" data-action="importChapterAudio" data-lang="'+l+'">장 낭독 파일 가져오기</button></span>';
}
function markSentenceTts(kind,id,l){
 if(!$('#ttsNotice'))return;
 let btn=document.querySelector('.language-listen[data-kind="'+kind+'"][data-n="'+id+'"][data-lang="'+l+'"]');
 if(btn)btn.dataset.tts='true';
}
function proseTranslations(langs,lines,context=null){
 return '<span class="prose-translations">'+langs.map(l=>'<span class="prose-translation">'+(context?speakerButton(l,context.kind,context.id,true):'<span class="langtag '+l+'">'+esc(names[l])+'</span>')+'<span class="translation-text" data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>').join('')+'</span>';
}
function meetingSignTranslation(i,l,g){
 let data=dataset(),base=data?.results?.[prefs.native]||Object.values(data?.results||{})[0];
 let doc=base?.url?.match(/\/wol\/(?:d|pc)\/[^/]+\/[^/]+\/(\d{7,12})(?:\/|$)/)?.[1]||'';
 let sourceLang=Object.entries(data?.results||{}).find(([,v])=>v===base)?.[0]||prefs.native;
 let pid=String(g.pids?.[sourceLang]||'').replace(/^p/,'');
 return '<span class="prose-translation sign-translation" data-sign-doc="'+esc(doc)+'" data-sign-lang="'+esc(l)+'" data-sign-pid="'+esc(pid)+'">'+
 '<button type="button" class="smallbtn" data-meeting-sign>'+esc(catalogById.get(l)?.vernacularName||l)+' ▸</button><span class="sign-translation-result"></span></span>';
}
function meetingTranslations(g,i,lines){
 return '<span class="prose-translations">'+allLanguageOrder().filter(l=>l!==prefs.native&&(isSignLanguage(l)||lines[l])).map(l=>
  isSignLanguage(l)?meetingSignTranslation(i,l,g):'<span class="prose-translation">'+speakerButton(l,'meeting',i,true)+'<span class="translation-text" data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>'
 ).join('')+'</span>';
}
async function loadMeetingSign(row){
 let area=row?.querySelector('.sign-translation-result');if(!area||!row.isConnected)return;
 let request=Symbol();row.signRequest=request;
 let lang=row.dataset.signLang,doc=row.dataset.signDoc,pid=row.dataset.signPid;
 if(!doc){area.textContent='이 문장에 대응하는 공식 수어 영상을 확인하지 못했습니다.';return}
 area.textContent='공식 수어 영상 확인 중…';
 let q=new URLSearchParams({lang,doc,pid});
 try{
  let info;
  if(window.pagesMeetingSign)info=await window.pagesMeetingSign(lang,doc,pid);
  else {let r=await fetch('/knowledge-helper/api/sign-doc?'+q);if(!r.ok)throw Error();info=await r.json()}
  if(!info?.url)throw Error();
  if(!row.isConnected||row.signRequest!==request)return;
  let v=document.createElement('video');v.controls=true;v.playsInline=true;v.muted=true;v.defaultMuted=true;v.className='sign-video';
  const play=()=>{v.play().catch(()=>{ /* Controls allow manual playback if autoplay is blocked. */ })};
  v.addEventListener('loadedmetadata',()=>{
   if(Number.isFinite(info.start)&&info.start>0){
    v.addEventListener('seeked',play,{once:true});v.currentTime=info.start;
   }else play();
  },{once:true});
  if(Number.isFinite(info.end))v.addEventListener('timeupdate',()=>{if(v.currentTime>=info.end)v.pause()});
  v.addEventListener('error',()=>{if(area.isConnected)area.textContent='수어 영상을 재생하지 못했습니다.'},{once:true});
  area.replaceChildren(v);v.src=info.url;
  if(!info.timed){let note=document.createElement('small');note.textContent='출판물 전체 영상 · 문장별 시간 정보 없음';area.prepend(note)}
 }catch{if(row.isConnected&&row.signRequest===request)area.textContent='이 문장에 대응하는 공식 수어 영상을 확인하지 못했습니다.'}
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-meeting-sign]');if(b)loadMeetingSign(b.closest('.sign-translation'))});
function sentenceCard(g,i){
 let langs=order().filter(l=>g.lines[l]),base=langs[0];if(!base)return '';
 let expanded=state.expandedMeeting===i,playing=state.playing&&state.seqIndex===i;
 let lines=Object.fromEntries(langs.map(l=>[l,g.lines[l].join(' ')]));
 return '<span id="sentence-'+i+'" class="prose-unit '+(expanded?'prose-open ':'')+(playing?'prose-playing':'')+'">'+
 '<span class="foldbase prose-base" role="button" tabindex="0" aria-expanded="'+expanded+'" data-action="toggleSentence" data-n="'+i+'" data-fold-kind="meeting" data-fold-id="'+i+'" data-text-lang="'+base+'">'+renderWords(lines[base],base)+'</span>'+
 (expanded?'<span class="base-listen">'+speakerButton(base,'meeting',i)+'</span>'+meetingTranslations(g,i,lines):'')+'</span>';
}
function toggleMeeting(i){
 let el=document.getElementById('sentence-'+i),top=el?.getBoundingClientRect().top;
 state.expandedSection=null;state.expandedHeader=null;state.expandedMeeting=state.expandedMeeting===i?null:i;render();
 if(state.expandedMeeting===i){
  document.querySelectorAll('#sentence-'+i+' .sign-translation').forEach(row=>loadMeetingSign(row));
 }
 let next=document.getElementById('sentence-'+i);if(next&&top!=null)window.scrollBy(0,next.getBoundingClientRect().top-top);
}
let publicationsTurnFrame=0;
function publicationPaper(x,y,w=49,h=w,bend=0,opacity=1){
 return '<path d="M'+x+' '+y+' Q'+(x+w/2)+' '+(y-bend)+' '+(x+w)+' '+y+' L'+(x+w)+' '+(y+h)+' Q'+(x+w/2)+' '+(y+h-bend)+' '+x+' '+(y+h)+' Z" fill="var(--nav-fill, #554ba8)" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" opacity="'+opacity+'"/knowledge-helper/>';
}
function syncPublicationsIcon(){
 let svg=$('.navitem[data-id="publications"] .publications-nav-icon');if(!svg)return;
 svg.classList.remove('has-stack','flipping');
 svg.querySelector('.publications-paper-stack').innerHTML='';
 svg.querySelector('.publications-paper-flutter').innerHTML='';
}
function animatePublicationsNavigation(back=false){
 let icon=$('.navitem[data-id="publications"] .publications-nav-icon');if(!icon)return;
 cancelAnimationFrame(publicationsTurnFrame);syncPublicationsIcon();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let group=icon.querySelector('.publications-paper-flutter'),ns='http://www.w3.org/2000/svg',count=10;
 let sheets=Array.from({length:count+3},()=>{
  let p=document.createElementNS(ns,'path');
  p.setAttribute('d','M0 0 H49 V49 H0 Z');p.setAttribute('fill','var(--nav-fill, #554ba8)');
  p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','2.2');p.setAttribute('stroke-linejoin','round');
  group.append(p);return p;
 });
 const place=(p,x,y,opacity)=>{p.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')');p.setAttribute('opacity',String(Math.max(0,Math.min(1,opacity))))};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 icon.classList.add('flipping');
 let start=null;
 function frame(now){
  if(!icon.isConnected)return;
  if(start===null)start=now;
  let elapsed=Math.min(1,(now-start)/950),t=back?1-elapsed:elapsed;
  let open=smooth(t/.27)*(1-smooth((t-.72)/.28));
  let front=[10-5*open,31+13*open],rear=[25+14*open,16-10*open];
  place(sheets[0],rear[0],rear[1],1);
  for(let i=1;i<=count;i++){
   let f=i/(count+1),appear=smooth((t-.16-i/count*.17)/.16)*(1-smooth((t-.66-(count-i)/count*.08)/.15));
   let fall=smooth((t-.62-(1-f)*.09)/.24);
   place(sheets[i],rear[0]*(1-f)+front[0]*f,rear[1]*(1-f)+front[1]*f+42*fall,appear*(1-fall));
  }
  let exit=smooth((t-.68)/.2);place(sheets[count+1],front[0],front[1]+42*exit,1-exit);
  let rise=smooth((t-.48)/.2),settle=smooth((t-.72)/.28);
  place(sheets[count+2],((rear[0]+front[0])/2)*(1-settle)+10*settle,((rear[1]+front[1])/2)*(1-settle)+31*settle-12*Math.sin(Math.PI*settle),rise);
  if(elapsed<1)publicationsTurnFrame=requestAnimationFrame(frame);
  else {group.replaceChildren();icon.classList.remove('flipping')}
 }
 publicationsTurnFrame=requestAnimationFrame(frame);
}
function bibleNavigationIcon(){
 return '<svg class="bible-nav-icon" aria-hidden="true" viewBox="0 0 144 96"><image class="bible-menu-art" href="/knowledge-helper/bible-menu.svg" width="144" height="96"/knowledge-helper/><g class="bible-turn-scene" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M24 42 L19 56 Q38 60 56 66 Q63 73 69 67 L99 76 L122 35 L108 24 M19 51 Q38 54 57 61 Q63 67 69 62 L98 70 L118 35"/knowledge-helper/><path d="M49 13 Q68 14 79 25 Q91 17 108 24 L89 57 Q71 51 57 55 Q46 43 24 42 Z M79 25 L57 55"/knowledge-helper/><path class="bible-turn-leaf" fill="var(--nav-fill, #554ba8)"/knowledge-helper/></g></svg>';
}
let bibleIconAnimation=0;
function animateBibleNavigation(back=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let svg=$('.navitem[data-id="bible"] .bible-nav-icon'),leaf=svg?.querySelector('.bible-turn-leaf');
 if(!svg||!leaf)return;
 cancelAnimationFrame(bibleIconAnimation);
 svg.classList.add('page-turning');
 let start=performance.now(),duration=680;
 const point=(a,b,t,lift)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-lift];
 function frame(now){
  if(!svg.isConnected){svg.classList.remove('page-turning');return}
  let raw=Math.min(1,(now-start)/duration),v=raw*raw*(3-2*raw);if(back)v=1-v;
  let t=(1-Math.cos(v*Math.PI))/2,lift=Math.sin(v*Math.PI);
  let a=point([108,24],[49,13],t,30*lift),b=point([89,57],[24,42],t,27*lift);
  let midTop=[(79+a[0])/2,(25+a[1])/2-4*lift],midBottom=[(57+b[0])/2,(55+b[1])/2-3*lift];
  leaf.setAttribute('d','M79 25 Q'+midTop.join(' ')+' '+a.join(' ')+' L'+b.join(' ')+' Q'+midBottom.join(' ')+' 57 55 Z');
  if(raw<1)bibleIconAnimation=requestAnimationFrame(frame);
  else svg.classList.remove('page-turning');
 }
 bibleIconAnimation=requestAnimationFrame(frame);
}
function turnBiblePage(change,back=false){
 change();animateBibleNavigation(back);
}
function toggleVerse(i){
 turnBiblePage(()=>{
 let el=document.getElementById('verse-'+i),top=el?.getBoundingClientRect().top;
 state.expandedBible=state.expandedBible===i?null:i;render();BibleNotes.focusVerse(state.expandedBible);
 if(state.expandedBible===i){for(let box of document.querySelectorAll('#verse-'+i+' .inline-sign'))playInlineSign(box,box.dataset.signLang)}
 let next=document.getElementById('verse-'+i);if(next&&top!=null)window.scrollBy(0,next.getBoundingClientRect().top-top);
 });
}
function related(n,l,sel){let a=findWord(sel.word,sel.lang);if(!a)return false;
 if(l===sel.lang){let b=findWord(n,l);return !!b&&norm(b[0])===norm(a[0])}
 return [a[4],a[5],...(a[6]?.translations?.[l]||[])].flatMap(x=>String(x||'').split(',')).some(x=>norm(x)===n)
}
const cedictLoads=new Map();
const packShards=new Map(),packIndex=new Map(),packAliases=new Map(),packEntries=[];
function shardKey(l,w){let n=norm(w);return l+'-'+((n.codePointAt(0)||0)%64)}
async function loadShard(l,w){
 if(!['ko','en','ru'].includes(l)||!norm(w))return;
 const k=shardKey(l,w);
 if(!packShards.has(k))packShards.set(k,(async()=>{
  try{
   let r=await fetch('/knowledge-helper/dict/'+k+'.json');if(!r.ok)return;
   let d=await r.json();
   for(let x of d.entries||[]){let id=l+':'+norm(x[0]);if(!packIndex.has(id))packIndex.set(id,[]);packIndex.get(id).push(x);packEntries.push(x)}
   for(let [form,bases] of Object.entries(d.aliases||{}))packAliases.set(l+':'+norm(form),bases);
  }catch{}
 })());
 return packShards.get(k);
}
const ruAnalyses=new Map();
function variants(w,l){
 let n=norm(w),v=[n];
 if(l==='ru')v.push(...(ruAnalyses.get(n)||[]).map(a=>norm(a.lemma)));
 if(l==='ko')for(let suffix of ['에서는','에게서','으로는','에서','에게','으로','까지','부터','처럼','보다','하고','이며','은','는','이','가','을','를','의','에','와','과','도','로','들'])if(n.endsWith(suffix)&&n.length>suffix.length)v.push(n.slice(0,-suffix.length));
 if(l==='en')for(let [a,b] of [['ies','y'],['ing',''],['ing','e'],['ed',''],['ed','e'],['es',''],['s','']])if(n.endsWith(a)&&n.length>a.length+1)v.push(n.slice(0,-a.length)+b);
 return [...new Set(v)];
}
async function ensureWord(w,l){
 if(l==='zh'||l==='zht'){
  let n=norm(w),key=(n.codePointAt(0)||0)%64;
  if(!cedictLoads.has(key))cedictLoads.set(key,fetch('/knowledge-helper/cedict/'+key+'.json').then(r=>r.json()).catch(()=>({})));
  let rows=(await cedictLoads.get(key))[n]||[];
  for(let row of rows){
   let entry=[row[0],l,'중국어 · CC-CEDICT',row[2]+' · '+row[1],'','',''];
   let id=l+':'+n;if(!packIndex.has(id))packIndex.set(id,[]);
   if(!packIndex.get(id).some(x=>x[3]===entry[3])){packIndex.get(id).push(entry);packEntries.push(entry)}
  }
 }

 if(l==='ru'&&!ruAnalyses.has(norm(w))){
  try{ruAnalyses.set(norm(w),await ReadingAids.analyze(norm(w)))}catch{ruAnalyses.set(norm(w),[])}
 }
 let vs=variants(w,l);await Promise.all(vs.map(v=>loadShard(l,v)));
 let bases=vs.flatMap(v=>packAliases.get(l+':'+v)||[]);
 await Promise.all(bases.map(v=>loadShard(l,v)));
}
// Offline, short lexical hints. The parallel text in the current source is shown in the word panel.
const glossLoads=new Map(),glossCache=new Map();let glossFrame=0;
const glossLangs=['en','es','fr','ja','zh','zht'];
async function glossData(l,w){
 let n=norm(w);if(!n||!glossLangs.includes(l)&&l!=='ru')return null;
 let key=l+'-'+(n.codePointAt(0)%32);
 if(!glossLoads.has(key))glossLoads.set(key,fetch('/knowledge-helper/gloss/'+key+'.json').then(r=>r.ok?r.json():{}).catch(()=>({})));
 return (await glossLoads.get(key))[n]||null;
}
let englishRussian=null;
function enRuData(){return englishRussian||(englishRussian=fetch('/knowledge-helper/gloss/en-ru.json').then(r=>r.json()).catch(()=>({})))}
function shortMeaning(s,l){
 if(!s)return '';
 let v=String(s).replace(/\([^)]*\)|（[^）]*）/g,'').split(/[\n,;；，.。]/)[0].trim();
 if(l==='ko')v=v.replace(/^(?:~|…)+/,'').trim();
 return v.length>0&&[...v].length<=18?v:'';
}
// Russian prepositions are often homographs of letter names or abbreviations
// in dictionary dumps. Prefer their grammatical use in running text.
const ruPrepositionGloss={
 'в':['~에, ~에서','in, into'], 'во':['~에, ~에서','in, into'], 'у':['~곁에, ~에게','by, at'],
 'на':['~에, ~위에','on, at'], 'к':['~에게, ~쪽으로','to, toward'],
 'ко':['~에게, ~쪽으로','to, toward'], 'с':['~와, ~에서','with, from'],
 'со':['~와, ~에서','with, from'], 'у':['~곁에, ~에게','by, at'],
 'о':['~에 관해','about'], 'об':['~에 관해','about'], 'обо':['~에 관해','about'],
 'из':['~에서, ~로부터','from, out of'], 'от':['~로부터','from'],
 'до':['~까지','until, to'], 'для':['~을 위해','for'], 'без':['~없이','without'],
 'по':['~에 따라','along, according to'], 'при':['~에서, ~때에','at, during'],
 'через':['~을 통해','through'], 'между':['~사이에','between'],
 'под':['~아래에','under'], 'над':['~위에','above'], 'перед':['~앞에','before'],
 'за':['~뒤에, ~을 위해','behind, for'], 'про':['~에 관해','about'],
 'вдоль':['~을 따라','along'], 'вокруг':['~주위에','around'],
 'вместо':['~대신에','instead of'], 'вне':['~밖에','outside'],
 'внутри':['~안에','inside'], 'возле':['~근처에','near'],
 'мимо':['~을 지나','past'], 'около':['~근처에','near'],
 'после':['~후에','after'], 'среди':['~가운데','among'],
 'ради':['~을 위해','for the sake of'], 'против':['~에 반대하여','against'],
 'из-за':['~때문에','because of'], 'из-под':['~아래에서','from under'],
 'насчёт':['~에 관해','about'], 'согласно':['~에 따라','according to'],
 'благодаря':['~덕분에','thanks to'], 'вопреки':['~에도 불구하고','despite'],
 'путём':['~을 통해','by means of'], 'вследствие':['~의 결과로','due to'],
 'насчет':['~에 관해','about'], 'посредством':['~을 통해','by means of']
};
const ruFunctionGloss={
 'и':['접속사','그리고','and'], 'а':['접속사','그러나, 그리고','and, but'],
 'но':['접속사','그러나','but'], 'или':['접속사','또는','or'],
 'если':['접속사','만약 ~라면','if'], 'чтобы':['접속사','~하도록','so that'],
 'что':['접속사·대명사','~라는 것, 무엇','that, what'],
 'не':['불변화사','~하지 않다','not'], 'ни':['불변화사','~도 (부정)','neither'],
 'бы':['불변화사','~일 텐데','would'], 'же':['불변화사','강조','emphasis'],
 'ли':['불변화사','~인지','whether'],
 'этот':['대명사','이','this'], 'это':['대명사','이것','this'],
 'этого':['대명사','이것의','of this'], 'этому':['대명사','이것에','to this'],
 'этом':['대명사','이것에, 이 안에','in this'], 'эти':['대명사','이것들','these'],
 'он':['대명사','그','he'], 'она':['대명사','그녀','she'],
 'они':['대명사','그들','they'], 'мы':['대명사','우리','we'],
 'я':['대명사','나','I'], 'ты':['대명사','너','you']
};
function ruReadingEntry(w,l){
 if(l!=='ru'||typeof w!=='string')return null;
 let n=norm(w),g=Object.hasOwn(ruPrepositionGloss,n)?ruPrepositionGloss[n]:null;
 if(g)return [w,'ru','전치사',g[0],g[1],''];
 let f=Object.hasOwn(ruFunctionGloss,n)?ruFunctionGloss[n]:null;
 return f?[w,'ru',f[0],f[1],f[2],'']:null;
}
function localEntry(w,l){
 for(let v of variants(w,l)){
  let x=customDict.find(x=>x[1]===l&&norm(x[0])===v)||packIndex.get(l+':'+v)?.[0]||seed.find(x=>x[1]===l&&norm(x[0])===v);
  if(x)return x;
  for(let b of packAliases.get(l+':'+v)||[]){x=packIndex.get(l+':'+norm(b))?.[0];if(x)return x}
 }return null;
}
const ruPosLabels={
 NOUN:['명사'],ADJF:['형용사'],ADJS:['형용사'],COMP:['형용사','부사'],
 VERB:['동사'],INFN:['동사'],PRTF:['분사','형용사'],PRTS:['분사','형용사'],
 GRND:['동사','부사'],NPRO:['대명사'],PREP:['전치사'],CONJ:['접속사'],
 ADVB:['부사'],NUMR:['수사'],PRCL:['불변화사','조사'],INTJ:['감탄사']
};
function ruMorphCandidates(w){
 let analyses=ruAnalyses.get(norm(w))||[],out=[];
 for(let a of analyses){
  let labels=ruPosLabels[a.pos];if(!labels)continue;
  for(let x of packIndex.get('ru:'+norm(a.lemma))||[]){
   if(labels.includes(x[2])&&x[3]&&!out.includes(x))out.push(x);
  }
 }
 return out;
}
async function getInlineGloss(w,l,native){
 let prep=ruReadingEntry(w,l);
 if(prep&&(native==='ko'||native==='en'))return native==='ko'?prep[3]:prep[4];
 // Short Russian forms collide with letter names and abbreviations.
 // Omit uncertain hints instead of displaying an unrelated dictionary sense.
 if(l==='ru'&&norm(w).length<=2&&!prep)return '';
 let id=l+':'+norm(w)+':'+native;if(glossCache.has(id))return glossCache.get(id);
 let promise=(async()=>{
  if(native==='ko'){
   if(l==='ru'){
    await ensureWord(w,l);
    let x=ruMorphCandidates(w)[0];
    return shortMeaning(x?.[3],'ko');
   }
   if(['en','ru','ko'].includes(l)){
    await Promise.all(variants(w,l).map(v=>loadShard(l,v)));
    let x=localEntry(w,l),g=shortMeaning(x?.[3],'ko');if(g)return g;
   }
  }
  if(l==='ko'){
   await loadShard('ko',w);let x=localEntry(w,'ko');
   return shortMeaning(native==='en'?x?.[4]:native==='ru'?x?.[5]:'',native);
  }
  let forms=[norm(w),...variants(w,l).slice(1)],row=null;
  for(let form of forms){row=await glossData(l,form);if(row)break}
  if(!row)return '';
  let pivot=row[0];
  if(native==='ko'&&pivot){await loadShard('en',pivot);return shortMeaning(localEntry(pivot,'en')?.[3],'ko')}
  if(native==='ru'&&pivot)return shortMeaning((await enRuData())[pivot],native);
  let ix=glossLangs.indexOf(native);return ix>=0?shortMeaning(row[ix],native):'';
 })().catch(()=>'');
 glossCache.set(id,promise);return promise;
}
function scheduleInlineGloss(){
 if(glossFrame)cancelAnimationFrame(glossFrame);
 glossFrame=requestAnimationFrame(()=>{
  glossFrame=0;
  let words=[...document.querySelectorAll('#app .word[data-lang],#overlay .word[data-lang]')].filter(el=>prefs.gloss?.[el.dataset.lang]&&!el.querySelector('.word-gloss'));
  // Limit concurrent local reads while preserving the order of the visible text.
  let cursor=0;
  async function worker(){
   while(cursor<words.length){
    let el=words[cursor++],l=el.dataset.lang,w=el.dataset.word,g=await getInlineGloss(w,l,prefs.native);
    if(!el.isConnected||!g||!prefs.gloss?.[l]||el.querySelector('.word-gloss'))continue;
    let node=document.createElement('small');node.className='word-gloss';node.textContent='('+g+')';el.append(node);
   }
  }
  for(let i=0;i<Math.min(12,words.length);i++)worker();
 });
}
function dictionary(){return [...customDict,...seed,...packEntries]}
function findAllWords(w,l){
 let prep=ruReadingEntry(w,l);if(prep)return [prep];
 if(l==='ru'&&norm(w).length<=2)return [];
 if(l==='ru'){let matches=ruMorphCandidates(w);if(matches.length)return matches}
 let vs=variants(w,l),out=[];
 for(let v of vs){let a=packIndex.get(l+':'+v);if(a?.length){out.push(...a);break}}
 if(!out.length)for(let v of vs)for(let b of packAliases.get(l+':'+v)||[])out.push(...(packIndex.get(l+':'+b)||[]));
 if(!out.length){let f=findWord(w,l);if(f)out.push(f)}
 return out;
}
function findWord(w,l){
 let prep=ruReadingEntry(w,l);if(prep)return prep;
 if(l==='ru'&&norm(w).length<=2)return null;
 if(l==='ru'){let matches=ruMorphCandidates(w);if(matches.length)return matches[0]}
 let vs=variants(w,l);
 for(let v of vs){let x=customDict.find(x=>x[1]===l&&norm(x[0])===v)||packIndex.get(l+':'+v)?.[0];if(x)return x}
 for(let v of vs)for(let b of packAliases.get(l+':'+v)||[]){let x=packIndex.get(l+':'+b)?.[0];if(x)return x}
 return seed.find(x=>x[1]===l&&norm(x[0])===norm(w))||null;
}
function toast(t){let el=document.createElement('div');el.className='toast';el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),3800)}
function dialog(html){$('#overlay').innerHTML='<div class="overlay"><section role="dialog" aria-modal="true" class="dialog">'+html+'</section></div>';syncPlaybackControls()}
function closeWord(){$('#wordLayer')?.remove()}
function closeDialog(){closeWord();$('#overlay').innerHTML='';state.pubView=null}
function wordDialog(html,point){
 closeWord();let layer=document.createElement('div');layer.id='wordLayer';layer.className='word-overlay';layer.innerHTML='<section role="dialog" aria-label="단어 사전" class="dialog">'+html+'</section>';document.body.append(layer);
 syncPlaybackControls();let box=layer.querySelector('.dialog');
 let details=box.querySelector('.word-popup-details');
 details?.addEventListener('toggle',()=>{if(details.open&&box.isConnected){let r=box.getBoundingClientRect();if(r.bottom>innerHeight-12)box.style.top=Math.max(12,innerHeight-r.height-12)+'px'}});
 if(point){let width=box.getBoundingClientRect().width,height=box.getBoundingClientRect().height;box.style.left=Math.max(12,Math.min(innerWidth-width-12,point.x-30))+'px';box.style.top=Math.max(12,Math.min(innerHeight-height-15,point.y-height-8>=12?point.y-height-8:point.y+16))+'px'}
}
function wordHead(){return dlgHead('단어 사전').replace('data-action="close"','data-action="closeWord"')}
function dlgHead(t){return '<div class="split"><h2>'+esc(t)+'</h2><button class="iconbtn" aria-label="닫기" data-action="close">'+icon('close')+'</button></div>'}
const ruCases={nomn:'주격',gent:'생격',datv:'여격',accs:'대격',ablt:'조격',loct:'전치격',gen2:'제2생격',loc2:'제2전치격',voct:'호격'};
const ruParts={NOUN:'명사',ADJF:'형용사',ADJS:'단형 형용사',VERB:'동사',INFN:'동사 원형',PRTF:'분사',PRTS:'단형 분사',NPRO:'대명사',PREP:'전치사',CONJ:'접속사',ADVB:'부사',NUMR:'수사',PRCL:'불변화사'};
function ruGrammar(w,l){
 if(l!=='ru')return '';
 let entry=ruReadingEntry(w,l);if(entry)return '<div class="note">형태 분석 · '+esc(entry[2])+'</div>';
 let a=ruAnalyses.get(norm(w))||[];
 return a.length?'<div class="note">형태 분석 · '+a.map(x=>readingWord(x.lemma,'ru')+' '+esc([ruParts[x.pos]||x.pos,ruCases[x.case],x.number==='plur'?'복수':x.number==='sing'?'단수':''].filter(Boolean).join(' · '))).join('<br>')+'</div>':'';
}
async function wordPopup(w,l,point,ctx=null){
 recordWordStudy(w,l,ctx);
 await ensureWord(w,l);state.selected={word:w,lang:l};let found=findWord(w,l),all=findAllWords(w,l);recent=[{word:w,lang:l,at:Date.now()},...recent.filter(x=>norm(x.word)!==norm(w)||x.lang!==l)].slice(0,100);save();render();
 let meaning=found?.[3]||'뜻을 찾지 못했습니다.',pos=found?.[2]||'';
 let extra=ruGrammar(w,l)+(found?.[6]?.ipa?'<p class="note">IPA · '+esc(found[6].ipa)+'</p>':'')+
  (found?.[0]&&norm(found[0])!==norm(w)?'<p class="note">기본형 · '+readingWord(found[0],l)+'</p>':'')+
  (all.length>1?'<p class="note">'+esc([...new Set(all.map(x=>x[2]+' · '+x[3]))].join('\n'))+'</p>':'')+
  (found?.[6]?.source?'<p class="note"><a target="_blank" rel="noopener" href="'+esc(found[6].source)+'">위키낱말사전 원문</a> · CC BY-SA</p>':'')+
  studyContextHtml(ctx);
 wordDialog('<div class="word-popup-main"><button type="button" class="word-pronounce" aria-label="'+esc(w)+' 발음 듣기" data-action="pronounce" data-word="'+esc(w)+'" data-lang="'+l+'">'+readingWord(w,l)+'</button>'+
  '<button class="word-popup-close" aria-label="닫기" data-action="closeWord">'+icon('close')+'</button>'+
  '<span class="word-popup-meaning">'+(pos?'<small>'+esc(pos)+'</small> ':'')+esc(meaning)+'</span></div>'+
  '<details class="word-popup-details"><summary>상세 정보</summary>'+extra+'</details>'+
  '<div class="word-popup-actions">'+studySaveButton(w,l)+'<button class="secondary" data-action="findOccurrences" data-word="'+esc(w)+'" data-lang="'+l+'">'+icon('search')+' 위치 찾기</button></div>',point);

}
function otherPage(){
 if(state.page==='home')return dailyPage();
 if(state.page==='settings')return settingsPage();
 if(state.page==='library')return libraryPage();
 if(state.page==='publications')return catalogPage();
 if(state.page==='dict')return dictPage();
 if(state.page==='quiz')return quizPage();
 if(state.page==='bible')return biblePage();
 return '';
}
const catalogRoots={"ko":{"title":"출판물","trail":[""],"cards":[{"title":"성서","subtitle":"","kind":"lv"},{"title":"용어 설명","subtitle":"","kind":"lv"},{"title":"통찰","subtitle":"","kind":"lv"},{"title":"색인","subtitle":"","kind":"lv"},{"title":"파수대","subtitle":"","kind":"lv"},{"title":"깨어라!","subtitle":"","kind":"lv"},{"title":"서적","subtitle":"","kind":"lv"},{"title":"집회 교재","subtitle":"","kind":"lv"},{"title":"왕국 봉사","subtitle":"","kind":"lv"},{"title":"팜플렛/소책자","subtitle":"","kind":"lv"},{"title":"전도지","subtitle":"","kind":"lv"},{"title":"프로그램","subtitle":"","kind":"lv"},{"title":"연재 기사","subtitle":"","kind":"lv"},{"title":"지침/가이드라인","subtitle":"","kind":"lv"}],"readable":false,"url":"https://wol.jw.org/ko/wol/lv/r8/lp-ko/0"},"en":{"title":"Publications","trail":[""],"cards":[{"title":"Bibles","subtitle":"","kind":"lv"},{"title":"Glossary","subtitle":"","kind":"lv"},{"title":"Insight","subtitle":"","kind":"lv"},{"title":"Index","subtitle":"","kind":"lv"},{"title":"Watchtower","subtitle":"","kind":"lv"},{"title":"Awake!","subtitle":"","kind":"lv"},{"title":"Books","subtitle":"","kind":"lv"},{"title":"Meeting Workbooks","subtitle":"","kind":"lv"},{"title":"Kingdom Ministry","subtitle":"","kind":"lv"},{"title":"Brochures and Booklets","subtitle":"","kind":"lv"},{"title":"Tracts","subtitle":"","kind":"lv"},{"title":"Programs","subtitle":"","kind":"lv"},{"title":"Article Series","subtitle":"","kind":"lv"},{"title":"Manuals and Guidelines","subtitle":"","kind":"lv"}],"readable":false,"url":"https://wol.jw.org/en/wol/lv/r1/lp-e/0"},"ru":{"title":"Публикации","trail":[""],"cards":[{"title":"Библии","subtitle":"","kind":"lv"},{"title":"Словарь","subtitle":"","kind":"lv"},{"title":"Понимание Писания","subtitle":"","kind":"lv"},{"title":"Предметные указатели","subtitle":"","kind":"lv"},{"title":"Сторожевая башня","subtitle":"","kind":"lv"},{"title":"Пробудитесь!","subtitle":"","kind":"lv"},{"title":"Книги","subtitle":"","kind":"lv"},{"title":"Рабочие тетради","subtitle":"","kind":"lv"},{"title":"Священное служение","subtitle":"","kind":"lv"},{"title":"Брошюры","subtitle":"","kind":"lv"},{"title":"Буклеты и карточки для служения","subtitle":"","kind":"lv"},{"title":"Программы мероприятий","subtitle":"","kind":"lv"},{"title":"Серии статей","subtitle":"","kind":"lv"},{"title":"Руководства","subtitle":"","kind":"lv"}],"readable":false,"url":"https://wol.jw.org/ru/wol/lv/r2/lp-u/0"},"zh":{"title":"出版物","trail":[""],"cards":[{"title":"圣经","subtitle":"","kind":"lv"},{"title":"词语解释","subtitle":"","kind":"lv"},{"title":"洞悉","subtitle":"","kind":"lv"},{"title":"索引","subtitle":"","kind":"lv"},{"title":"守望台","subtitle":"","kind":"lv"},{"title":"警醒！","subtitle":"","kind":"lv"},{"title":"书籍","subtitle":"","kind":"lv"},{"title":"聚会手册","subtitle":"","kind":"lv"},{"title":"月报","subtitle":"","kind":"lv"},{"title":"册子","subtitle":"","kind":"lv"},{"title":"传单","subtitle":"","kind":"lv"},{"title":"节目表","subtitle":"","kind":"lv"},{"title":"系列文章","subtitle":"","kind":"lv"},{"title":"手册和指南","subtitle":"","kind":"lv"}],"readable":false,"url":"https://wol.jw.org/cmn-Hans/wol/lv/r23/lp-chs/0"},"ja":{"title":"出版物","trail":[""],"cards":[{"title":"聖書","subtitle":"","kind":"lv"},{"title":"用語集","subtitle":"","kind":"lv"},{"title":"洞察","subtitle":"","kind":"lv"},{"title":"索引","subtitle":"","kind":"lv"},{"title":"ものみの塔","subtitle":"","kind":"lv"},{"title":"目ざめよ！","subtitle":"","kind":"lv"},{"title":"書籍","subtitle":"","kind":"lv"},{"title":"集会ワークブック","subtitle":"","kind":"lv"},{"title":"王国宣教","subtitle":"","kind":"lv"},{"title":"冊子類","subtitle":"","kind":"lv"},{"title":"パンフレット","subtitle":"","kind":"lv"},{"title":"プログラム","subtitle":"","kind":"lv"},{"title":"シリーズ記事","subtitle":"","kind":"lv"},{"title":"マニュアルとガイドライン","subtitle":"","kind":"lv"}],"readable":false,"url":"https://wol.jw.org/ja/wol/lv/r7/lp-j/0"}};
let catalogView={urls:[],labels:[],lang:null,native:null,path:[],data:null,loading:false,error:'',request:0,parentUrl:''};
// Only page changes and catalog steps create browser history entries.
function recordNavigation(){
 const c=catalogView;
 const route={page:state.page};
 if(state.page==='publications')Object.assign(route,{path:c.path,urls:c.urls,labels:c.labels,lang:c.lang,parentUrl:c.parentUrl});
 const prev=history.state?.readerRoute;
 if(prev?.page===route.page&&prev.lang===route.lang&&String(prev.path)===String(route.path))return;
 const entry={...history.state,readerRoute:route};
 if(prev)history.pushState(entry,'');
 else history.replaceState(entry,'');
}
function restoreNavigation(route){
 if(!route)return;
 stop();closeDialog();
 state.page=route.page;
 if(route.page==='publications'){
  Object.assign(catalogView,{native:prefs.native,lang:route.lang||prefs.native,path:[...route.path],urls:[...(route.urls||[])],labels:[...route.labels],parentUrl:route.parentUrl});
  loadCatalog();
 }else{
  render();
  if(route.page==='home')loadDaily();
  if(['weekday','weekend'].includes(route.page))autoLoad(route.page,state.year,state.week);
 }
}
window.addEventListener('popstate',event=>restoreNavigation(event.state?.readerRoute));
function catalogPage(){
 let c=catalogView,d=c.data;
 const labels=[navLabel(12),...c.labels];
 const crumbs=labels.map((label,i)=>{
  const current=i===labels.length-1;
  const item=current?'<span aria-current="page">'+esc(label)+'</span>':'<button type="button" data-action="catalogBack" data-depth="'+i+'">'+esc(label)+'</button>';
  return '<span class="catalog-step">'+(i?'<span aria-hidden="true">›</span>':'')+item+'</span>';
 }).join('');
 function card(r,i){
  const image=r.thumbnail?.startsWith('https://wol.jw.org/wol/')?'<img class="catalog-cover" loading="lazy" alt="" src="'+esc(r.thumbnail)+'">':'';
  const title=image+'<span><strong>'+esc(r.title)+'</strong>'+(r.subtitle?'<small>'+esc(r.subtitle)+'</small>':'')+'</span>';
  return '<button class="catalog-card" data-action="catalogOpen" data-index="'+i+'">'+title+'<span aria-hidden="true">›</span></button>';
 }
 const rows=c.loading?'<p class="note">공식 목록을 가져오는 중입니다…</p>':
  c.error?'<p class="note">'+esc(c.error)+'</p><a class="secondary" href="'+esc(c.parentUrl||catalogRootUrl(c.lang))+'">공식 페이지 열기 ↗</a> <button class="secondary" data-action="catalogRetry">다시 가져오기</button>':
  d?.cards?.length?'<div class="catalog-grid">'+d.cards.map(card).join('')+'</div>':
  d?.readable?catalogReaderBody():'<a class="secondary" href="'+esc(d?.url||catalogRootUrl(c.lang))+'">공식 페이지 열기 ↗</a>';

 return '<div class="contentpage"><nav aria-label="출판물 경로"><h1 class="pageheading catalog-crumbs">'+crumbs+'</h1></nav><section class="panel">'+rows+'</section></div>';
}
function catalogReaderBody(){
 let c=catalogView,p=c.reader;
 if(c.readerError)return '<p class="note">'+esc(c.readerError)+'</p><button class="secondary" data-action="catalogRetry">다시 가져오기</button>';
 if(!p)return '<p class="note">본문을 가져오는 중입니다…</p>';
 state.pubView=p;
 let d=p.docs[p.lang];if(!d)return '';
 let body=d.blocks.map((b,bi)=>b.kind==='image'&&b.src?.startsWith('/knowledge-helper/')?
  '<figure class="publication-illustration"><button type="button" class="publication-image-toggle" data-action="publicationImage" data-bi="'+bi+'" aria-expanded="false" aria-label="삽화 설명 보기"><img loading="lazy" src="https://wol.jw.org'+esc(b.src)+'" alt="'+esc(b.alt||'')+'"></button></figure>':b.kind==='heading'?'<h3 class="prose-heading">'+publicationParts(bi).map((_,si)=>publicationSentence(bi,si)).join(' ')+'</h3>':'<div class="prose-paragraph">'+publicationParts(bi).map((_,si)=>publicationSentence(bi,si)).join(' ')+'</div>').join('');
 return '<a class="sourceLink" href="'+esc(d.url)+'">공식 원문 ↗</a><article class="catalog-reader publication-body">'+body+'</article>';
}
function catalogRootUrl(l){
 let root=catalogRoots[l]?.url;if(root)return root;
 let item=catalogById.get(l);if(!item?.wolRegion||!item?.wolLibrary)return 'https://wol.jw.org/';
 return 'https://wol.jw.org/'+(item.wolSite||l)+'/knowledge-helper/wol/lv/'+item.wolRegion+'/knowledge-helper/'+item.wolLibrary+'/knowledge-helper/0';
}
async function loadCatalog(){
 let c=catalogView;
 if(c.native!==prefs.native){c.native=prefs.native;c.lang=prefs.native;c.labels=[];c.path=[];c.urls=[];c.parentUrl=''}
 let request=++c.request,lang=c.lang,path=[...c.path],url=c.parentUrl;
 c.loading=true;c.error='';c.data=null;c.reader=null;c.readerError='';if(state.page==='publications')render();
 try{
  const post=async(endpoint,body)=>{
   const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
   const data=await r.json();if(!r.ok)throw Error(data.error);
   return data;
  };
  const live=()=>post(new URL('/knowledge-helper/api/catalog-live',window.pagesAudioLinks?'http://127.0.0.1:4173':location.origin).href,{lang,url,languages:order()});
  const saved=async()=>{
   const data=await post('/knowledge-helper/api/catalog',{lang,path});
   if(url&&data.url!==url)throw Error('목록이 변경되었습니다.');
   return data;
  };
  let d;
  if(!url)d=await saved();
  else if(!window.pagesAudioLinks)d=await live();
  else{
   const article=url.includes('/knowledge-helper/wol/d/');
   try{d=await (article?live():saved())}
   catch{
    try{d=await (article?saved():live())}
    catch{throw Error('실시간 자료를 가져오지 못했습니다. 이 기기의 지식 도우미 서버와 브라우저의 로컬 네트워크 접근 권한을 확인하세요.')}
   }
  }
  if(request!==c.request)return;c.data=d;
  if(d.docs)c.reader={docs:d.docs,inline:true,fromCatalog:true,lang};
  if(d.trail?.length===path.length+1)c.labels=d.trail.slice(1);
 }catch(e){if(request===c.request)c.error=e.message||'목록을 가져오지 못했습니다.'}
 finally{if(request===c.request){c.loading=false;if(state.page==='publications')render()}}
 if(request===c.request&&c.data?.readable&&!c.reader)await readCatalog(request);
}
async function readCatalog(request){
 let c=catalogView,lang=c.lang,path=[...c.path],langs=[...new Set([lang,...order()])],key='catalog-read:'+lang+':'+path.join('.')+':'+langs.join(',');
 try{
  let stored=cache[key];
  if(!stored){let r=await fetch('/knowledge-helper/api/catalog-read',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang,path,languages:langs})});stored=await r.json();if(!r.ok)throw Error(stored.error);cache[key]=stored;saveCache()}
  if(request!==c.request)return;
  c.reader={...stored,inline:true,fromCatalog:true,lang:stored.docs[lang]?lang:Object.keys(stored.docs)[0]};
 }catch(e){if(request===c.request)c.readerError=e.message||'본문을 가져오지 못했습니다.'}
 if(request===c.request&&state.page==='publications')render();
}
function pageHead(t,sub){return '<div class="contentpage"><h1 class="pageheading">'+esc(t)+'</h1><p class="muted">'+esc(sub)+'</p>'}
function langOptions(selected,exclude=[]){return Object.entries(names).filter(([l])=>!exclude.includes(l)||l===selected).map(([l,n])=>'<option value="'+l+'" '+(l===selected?'selected':'')+'>'+esc(languageDisplay(l))+'</option>').join('')}
let pendingAnswerBackup=null;
function exportAnswers(){
 try{
  let answers=read('mr-answers',{}),file=new Blob([JSON.stringify({format:'meeting-reader-answers',version:1,exportedAt:new Date().toISOString(),answers},null,2)],{type:'application/json'});
  let url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='meeting-reader-answers-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){toast('백업 실패 · '+e.message)}
}
function importAnswers(){
 let input=document.createElement('input');input.type='file';input.accept='.json,application/json';
 input.onchange=async()=>{
  try{
   let file=input.files[0];if(!file)return;if(file.size>10000000)throw Error('백업 파일이 너무 큽니다.');
   let d=JSON.parse(await file.text());if(d.format!=='meeting-reader-answers'||d.version!==1||!d.answers||typeof d.answers!=='object'||Array.isArray(d.answers))throw Error('답변 백업 형식이 아닙니다.');
   let entries=Object.entries(d.answers).filter(([k,v])=>/^(weekday|weekend):\d{4}:\d{1,2}:[\w-]+$/.test(k)&&typeof v==='string'&&v.length<=100000);
   if(!entries.length)throw Error('복원할 답변이 없습니다.');
   pendingAnswerBackup=Object.fromEntries(entries);let current=read('mr-answers',{}),conflicts=entries.filter(([k,v])=>current[k]&&current[k]!==v).length;
   dialog(dlgHead('답변 복원')+'<p>백업 답변 '+entries.length+'개 · 내용이 다른 기존 답변 '+conflicts+'개</p><p class="note">기존 답변을 유지하거나 백업 내용으로 덮어쓸 수 있습니다.</p><button class="primary full" data-action="restoreAnswers" data-mode="missing">기존 답변 유지하고 복원</button><button class="secondary full" data-action="restoreAnswers" data-mode="overwrite">백업 내용으로 덮어쓰기</button>');
  }catch(e){toast('복원 실패 · '+e.message)}
 };input.click();
}
function restoreAnswers(mode){
 if(!pendingAnswerBackup)return;
 let current=read('mr-answers',{}),count=0;
 for(let [k,v] of Object.entries(pendingAnswerBackup)){if(mode==='overwrite'||!current[k]){current[k]=v;count++}}
 try{localStorage.setItem('mr-answers',JSON.stringify(current));pendingAnswerBackup=null;closeDialog();render();toast(count+'개 답변을 복원했습니다.')}catch(e){toast('저장 실패 · '+e.message)}
}
function answerBackupSettings(){
 return '<section class="panel"><h3>'+icon('folder')+' 답변 백업과 복원</h3><p class="note">집회에 작성한 답변을 파일로 보관하거나 다른 브라우저에서 복원합니다.</p><div class="split"><button class="secondary" data-action="exportAnswers">'+icon('download')+' 백업 파일 저장</button><button class="secondary" data-action="importAnswers">'+icon('folder')+' 백업 복원</button></div></section>';
}
function allLanguageOrder(){
 let valid=[...prefs.learn,...(prefs.signLangs||[])].filter(l=>l!==prefs.native);
 return [prefs.native,...new Set([...(prefs.languageOrder||[]).filter(l=>valid.includes(l)),...valid])];
}
function isSignLanguage(l){return (prefs.signLangs||[]).includes(l)}
function signLanguageSettings(l){
 return '<details class="language-settings" data-language-settings="'+esc(l)+'"><summary>설정</summary><p class="note">수어는 공식 영상이 확인되는 자료에서 표시됩니다. 영상은 성경의 절 위치를 추정해 재생할 수 있습니다.</p><button class="secondary" data-action="openSignBible" data-id="'+esc(l)+'">수어 성경 영상 열기</button></details>';
}
function ownLanguageChoices(query=''){
 let q=query.trim().toLocaleLowerCase();
 return Object.keys(names).filter(l=>{
  let entry=catalogById.get(l);
  return !q||[l,names[l],languageDisplay(l),entry?.name,entry?.vernacularName,entry?.symbol].some(v=>String(v||'').toLocaleLowerCase().includes(q));
 }).map(l=>'<button type="button" role="option" aria-selected="'+(l===prefs.native)+'" data-native-choice="'+esc(l)+'">'+esc(languageDisplay(l))+(l===prefs.native?' ✓':'')+'</button>').join('')||'<span class="language-search-empty">검색 결과가 없습니다.</span>';
}
function ownLanguagePicker(){
 return '<div class="native-language-select"><span class="native-picker"><button type="button" class="native-menu-trigger" aria-haspopup="listbox" aria-expanded="false" data-native-menu><b>'+esc(languageDisplay(prefs.native))+'</b> ▾</button><select id="native" hidden aria-label="자신의 언어 선택">'+langOptions(prefs.native)+'</select><span class="native-menu own-language-menu" hidden><input type="search" class="catalog-search" id="ownLanguageSearch" placeholder="언어 이름 또는 코드 검색" aria-label="자신의 언어 검색" autocomplete="off"><span class="own-language-options" role="listbox" aria-label="자신의 언어 선택">'+ownLanguageChoices()+'</span></span></span></div>';
}
function languageOrderRows(){
 return allLanguageOrder().slice(1).map((l,n)=>{
  let sign=isSignLanguage(l),i=prefs.learn.indexOf(l);
  let controls='<button class="language-drag" type="button" aria-label="'+esc(names[l]||catalogById.get(l)?.vernacularName||l)+' 순서 이동" data-drag-lang="'+esc(l)+'">⠿</button><button class="iconbtn" aria-label="삭제" data-action="'+(sign?'removeSign':'removeLang')+'" data-id="'+esc(l)+'" data-i="'+i+'">'+icon('close')+'</button>';
  let name='<b>'+esc(sign?(catalogById.get(l)?.vernacularName||l):languageDisplay(l))+'</b><small>'+(sign?'수어 영상':'학습')+'</small>';
  return '<div class="language-order-item" data-order-lang="'+esc(l)+'"><div class="orderrow"><i>'+(n+1)+'</i>'+name+'<div class="language-row-actions">'+controls+'</div></div>'+(sign?signLanguageSettings(l):languageSettings(l))+'</div>';
 }).join('');
}
function settingsPage(){return pageHead('설정','언어 순서에 맞춰 본문과 재생 순서가 자동으로 바뀝니다.')+
 '<section class="panel own-language-panel"><h3>'+icon('globe')+' 자신의 언어</h3><p class="note">내비게이션과 기본 표시 언어를 선택합니다.</p>'+ownLanguagePicker()+'</section>'+
 '<section class="panel"><h3>'+icon('globe')+' 언어와 순서</h3><p class="note">자신의 언어 다음에 학습 언어가 표시됩니다. 각 행의 설정에서 해당 언어의 읽기와 음성을 조정합니다.</p><div class="languageorder">'+languageOrderRows()+'</div><div class="language-add-row"><div class="add-language-picker"><button type="button" class="native-menu-trigger" data-add-menu aria-haspopup="listbox" aria-expanded="false">추가할 언어 ▾</button><select id="addLanguage" hidden aria-label="추가할 언어">'+langOptions('',order())+'</select><div class="native-menu" role="listbox" hidden><input class="catalog-search" id="catalogSearch" placeholder="언어 검색" aria-label="언어 검색"><div class="catalog-options">'+addLanguageChoices()+'</div></div></div><button class="primary" data-action="addLang" '+(order().length===Object.keys(names).length?'disabled':'')+'>언어 추가</button></div></section>'+
 '<section class="panel"><h3>성경 판본</h3><p class="note">성경에 표시할 판본과 수어를 선택합니다.</p>'+bibleLanguageBar()+'</section>'+
 libraryContents()+answerBackupSettings()+
 '<section class="panel"><h3>'+icon('settings')+' 읽기와 듣기</h3><label class="field">글자 크기 <input id="fontSize" type="range" min="14" max="26" value="'+prefs.size+'"></label><label class="field">재생 속도<select id="rate">'+[0.75,1,1.25,1.5].map(x=>'<option '+(x===prefs.rate?'selected':'')+' value="'+x+'">'+x+'×</option>').join('')+'</select></label><label class="field">언어 사이 쉬는 시간 (초)<input id="gap" type="number" min="0" max="5" step=".1" value="'+prefs.gap+'"></label>'+
 [['dateScrollTop','날짜 변경 시 맨 위로 이동'],['scroll','재생 중 자동 스크롤'],['repeat','현재 문장 반복'],['dark','어두운 화면'],['autoSync','주차 자료 자동 가져오기']].map(([k,t])=>'<label class="checkrow"><input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'>'+t+'</label>').join('')+
 glassSettings()+'<label class="field">유리 표시<select id="glassMode"><option value="auto" '+(prefs.glassMode!=='solid'?'selected':'')+'>자동</option><option value="solid" '+(prefs.glassMode==='solid'?'selected':'')+'>불투명</option></select></label><label class="field">홈 화면 세로 정렬<select id="homeAlign"><option value="top" '+(prefs.homeAlign!=='center'?'selected':'')+'>위쪽</option><option value="center" '+(prefs.homeAlign==='center'?'selected':'')+'>가운데</option></select></label></section>'+
 '</div>'}
function meetingEntries(){return Object.entries(cache).filter(([k,v])=>/^(weekday|weekend):\d+:\d+$/.test(k)&&v.results)}
function gaugeWeeks(){
 let entries=meetingEntries();if(!entries.length)return [];
 let dates=entries.map(([k])=>{let [,y,w]=k.split(':');return monday(+y,+w)}),first=new Date(Math.min(...dates)),last=new Date(Math.max(...dates)),out=[];
 for(let d=first;+d<=+last&&out.length<520;d=new Date(+d+604800000))out.push(isoWeek(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12)));
 return out;
}
function libraryGauge(kind,weeks){
 let langs=[...new Set([...order(),...meetingEntries().filter(([k])=>k.startsWith(kind+':')).flatMap(([,v])=>Object.keys(v.results))])];
 if(!weeks.length)return '<section class="panel"><h3>'+icon(kind==='weekday'?'calendar':'weekend')+' '+(kind==='weekday'?'평일 집회':'주말 집회')+'</h3><p class="note">아직 저장된 주차가 없습니다.</p></section>';
 return '<section class="panel"><h3>'+icon(kind==='weekday'?'calendar':'weekend')+' '+(kind==='weekday'?'평일 집회':'주말 집회')+'</h3><p class="note">'+weeks[0].year+'년 '+weeks[0].week+'주 ~ '+weeks.at(-1).year+'년 '+weeks.at(-1).week+'주 · '+weekLabel(weeks[0].year,weeks[0].week)+' ~ '+weekLabel(weeks.at(-1).year,weeks.at(-1).week)+'</p>'+
 langs.filter(l=>names[l]).map(l=>{
 let cells=weeks.map(({year,week})=>{let k=key(kind,year,week),has=!!cache[k]?.results?.[l],audio=state.libAudio?.[k+':'+l],c=has?(audio?'complete':'textonly'):'missing',label=weekLabel(year,week)+' · '+names[l]+' · '+(audio?'본문과 낭독 저장':has?'본문 저장':'미저장');
 return '<button class="gauge-cell '+c+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" '+(has?'data-action="openCache" data-id="'+k+'"':'disabled')+'></button>'}).join('');
 let texts=weeks.filter(({year,week})=>cache[key(kind,year,week)]?.results?.[l]).length, aud=weeks.filter(({year,week})=>state.libAudio?.[key(kind,year,week)+':'+l]).length;
 return '<div class="gauge-row"><div class="split"><b>'+esc(names[l])+'</b><span class="note">본문 '+texts+'/knowledge-helper/'+weeks.length+'주 · 낭독 '+aud+'주</span></div><div class="gauge-track">'+cells+'</div></div>';
 }).join('')+'</section>';
}
function libraryPage(){return pageHead('데이터','언어별로 저장된 본문과 낭독의 주차 범위를 확인합니다.')+libraryContents()+'</div>'}
function libraryContents(){let weeks=gaugeWeeks(),b=state.bulk||{};
 return '<section class="library-settings"><h2>데이터</h2><p class="note">언어별로 저장된 본문과 낭독의 주차 범위를 확인합니다.</p>'+
 '<section class="panel"><h3>'+icon('download')+' 새로 올라온 자료 가져오기</h3><p class="muted">공개된 집회 자료를 확인합니다. 웹 버전의 원문은 매일 자동 갱신됩니다.</p><p class="note">선택 언어 · '+order().map(l=>esc(names[l])).join(' / ')+'</p>'+
 (b.running?'<button class="secondary" data-action="stopBulk">현재 주차 후 중지</button>':'<button class="primary" data-action="bulk">새로 올라온 자료 가져오기</button>')+
 (b.message?'<p class="note" role="status">'+esc(b.message)+'</p>':'')+(b.running?'<div class="progress"><i style="width:100%;opacity:.6"></i></div>':'')+'</section>'+
 '<div class="gauge-legend"><span><i class="complete"></i> 본문·낭독</span><span><i class="textonly"></i> 본문만</span><span><i class="missing"></i> 미저장</span></div>'+
 libraryGauge('weekday',weeks)+libraryGauge('weekend',weeks)+
 '<p class="note">막대를 누르면 해당 주차를 엽니다. 낭독이 제공되지 않으면 TTS를 사용합니다.</p></section>';
}
async function audioExists(k){
 let d=await db();return new Promise((resolve,reject)=>{let tx=d.transaction('audio','readonly'),r=tx.objectStore('audio').getKey(k);r.onsuccess=()=>resolve(r.result!==undefined);r.onerror=()=>reject(r.error)});
}
async function refreshLibraryStatus(){
 let status={};for(let [k,v] of meetingEntries())for(let l of Object.keys(v.results)){try{status[k+':'+l]=await audioExists(k+':'+l)}catch{}}
 let changed=JSON.stringify(state.libAudio||{})!==JSON.stringify(status);state.libAudio=status;if(changed&&['library','settings'].includes(state.page))render();
}
function dictPage(){return pageHead('단어 사전','오프라인 사전을 검색하고 최근에 확인한 단어를 다시 살펴보세요.')+
 '<section class="panel"><div class="split"><h3>'+icon('search')+' 사전 검색</h3><button class="secondary" data-action="dictHelp">사전 가져오기</button></div><input class="searchbox" id="dictSearch" placeholder="단어나 표현 입력" value="'+esc(state.dictQuery||'')+'"><div id="dictResults">'+dictResults(state.dictQuery||'')+'</div></section>'+
 '<section class="panel"><h3>최근 확인한 단어</h3>'+(recent.length?recent.slice(0,20).map(x=>'<div class="resultrow"><span>'+readingWord(x.word,x.lang)+' · '+esc(names[x.lang])+'</span><button class="smallbtn" data-action="word" data-word="'+esc(x.word)+'" data-lang="'+x.lang+'">보기</button></div>').join(''):'<p class="note">본문에서 단어를 누르면 기록됩니다.</p>')+'</section><section class="panel"><h3>사전 출처</h3><p class="note">한국어 위키낱말사전에서 Kaikki가 추출한 한국어·영어·러시아어 자료입니다. 뜻은 주로 한국어로 제공됩니다. 누락되거나 문맥에 맞지 않는 뜻이 있을 수 있습니다.</p><a href="https://kaikki.org/kowiktionary/index.html">Kaikki</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></section></div>'}
function dictResults(q){let list=(q?[...customDict,...packEntries,...seed]:[...customDict,...seed]).filter(x=>!q||norm(x[0]).startsWith(norm(q))||x[3].includes(q)).slice(0,30);return list.length?list.map(x=>'<div class="resultrow"><div><b>'+readingWord(x[0],x[1])+'</b><div class="note">'+esc(names[x[1]])+' · '+esc(x[3])+'</div></div><button class="iconbtn" aria-label="발음" data-action="pronounce" data-word="'+esc(x[0])+'" data-lang="'+esc(x[1])+'">'+icon('sound')+'</button></div>').join(''):'<p class="note">일치하는 단어가 없습니다.</p>'}
function wordQuizPage(){
 if(!state.quiz)makeQuiz();
 let q=state.quiz;
 return pageHead('표현 복습','최근 확인한 표현을 뜻 고르기로 복습합니다. 사전에 뜻이 있는 단어를 사용합니다.')+
 '<section class="panel">'+(q&&q.items.length? q.i>=q.items.length?'<div class="empty"><h2>복습 완료</h2><p>'+q.score+' / '+q.items.length+' 정답</p><button class="primary" data-action="newQuiz">다시 풀기</button></div>':
 '<div class="split"><span class="pill">'+(q.i+1)+' / '+q.items.length+'</span><span class="note">정답 '+q.score+'개</span></div><h2 class="dictword">'+readingWord(q.items[q.i].word,q.items[q.i].lang||'ru')+'</h2><p class="muted">알맞은 뜻을 고르세요.</p>'+q.items[q.i].choices.map((c,i)=>'<button class="quizchoice '+(q.answer!=null?(c===q.items[q.i].meaning?'correct':q.answer===i?'wrong':''):'')+'" data-action="answer" data-i="'+i+'" '+(q.answer!=null?'disabled':'')+'>'+esc(c)+'</button>').join('')+(q.answer!=null?'<button class="primary" data-action="nextQuiz">다음 문제</button>':''):
 '<div class="empty">복습할 단어가 부족합니다.<br>본문에서 사전에 등록된 단어를 몇 개 눌러보세요.<br><button class="secondary" data-action="nav" data-id="weekday">집회 읽기로</button></div>')+'</section></div>'
}
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function makeQuiz(){
 let seen=recent.map(x=>({...x,entry:findWord(x.word,x.lang)})).filter(x=>x.entry);
 let meanings=[...new Set([...seed,...customDict,...packEntries.slice(0,150)].map(x=>x[3]))];
 if(meanings.length<3){state.quiz={items:[],i:0,score:0,answer:null};return}
 let items=seen.slice(0,10).map(x=>({word:x.word,lang:x.lang,meaning:x.entry[3],choices:shuffle([x.entry[3],...shuffle(meanings.filter(m=>m!==x.entry[3])).slice(0,2)])}));
 state.quiz={items,i:0,score:0,answer:null};
}
let bibleBooks=['창세기','출애굽기','레위기','민수기','신명기','여호수아','사사기','룻기','사무엘상','사무엘하','열왕기상','열왕기하','역대기상','역대기하','에스라','느헤미야','에스더','욥기','시편','잠언','전도서','솔로몬의 노래','이사야','예레미야','예레미야 애가','에스겔','다니엘','호세아','요엘','아모스','오바댜','요나','미가','나훔','하박국','스바냐','학개','스가랴','말라기','마태복음','마가복음','누가복음','요한복음','사도행전','로마서','고린도 전서','고린도 후서','갈라디아서','에베소서','빌립보서','골로새서','데살로니가 전서','데살로니가 후서','디모데 전서','디모데 후서','디도서','빌레몬서','히브리서','야고보서','베드로 전서','베드로 후서','요한 1서','요한 2서','요한 3서','유다서','요한 계시록'];
const chapterCounts=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
const chineseBibleNames='创世记|出埃及记|利未记|民数记|申命记|约书亚记|士师记|路得记|撒母耳记上|撒母耳记下|列王纪上|列王纪下|历代志上|历代志下|以斯拉记|尼希米记|以斯帖记|约伯记|诗篇|箴言|传道书|雅歌|以赛亚书|耶利米书|耶利米哀歌|以西结书|但以理书|何西阿书|约珥书|阿摩司书|俄巴底亚书|约拿书|弥迦书|那鸿书|哈巴谷书|西番雅书|哈该书|撒迦利亚书|玛拉基书|马太福音|马可福音|路加福音|约翰福音|使徒行传|罗马书|哥林多前书|哥林多后书|加拉太书|以弗所书|腓立比书|歌罗西书|帖撒罗尼迦前书|帖撒罗尼迦后书|提摩太前书|提摩太后书|提多书|腓利门书|希伯来书|雅各书|彼得前书|彼得后书|约翰一书|约翰二书|约翰三书|犹大书|启示录'.split('|');
const traditionalBibleNames='創世記|出埃及記|利未記|民數記|申命記|約書亞記|士師記|路得記|撒母耳記上|撒母耳記下|列王紀上|列王紀下|歷代志上|歷代志下|以斯拉記|尼希米記|以斯帖記|約伯記|詩篇|箴言|傳道書|雅歌|以賽亞書|耶利米書|耶利米哀歌|以西結書|但以理書|何西阿書|約珥書|阿摩司書|俄巴底亞書|約拿書|彌迦書|那鴻書|哈巴谷書|西番雅書|哈該書|撒迦利亞書|瑪拉基書|馬太福音|馬可福音|路加福音|約翰福音|使徒行傳|羅馬書|哥林多前書|哥林多後書|加拉太書|以弗所書|腓立比書|歌羅西書|帖撒羅尼迦前書|帖撒羅尼迦後書|提摩太前書|提摩太後書|提多書|腓利門書|希伯來書|雅各書|彼得前書|彼得後書|約翰一書|約翰二書|約翰三書|猶大書|啟示錄'.split('|');
const extraBibleNames={
 zh:chineseBibleNames,zht:traditionalBibleNames,
 es:'Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|El Cantar de los Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Ageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis'.split('|'),
 fr:'Genèse|Exode|Lévitique|Nombres|Deutéronome|Josué|Juges|Ruth|1 Samuel|2 Samuel|1 Rois|2 Rois|1 Chroniques|2 Chroniques|Esdras|Néhémie|Esther|Job|Psaumes|Proverbes|Ecclésiaste|Le Chant de Salomon|Isaïe|Jérémie|Lamentations|Ézéchiel|Daniel|Osée|Joël|Amos|Obadia|Yona|Michée|Nahum|Habacuc|Sophonie|Haggaï|Zacharie|Malachie|Matthieu|Marc|Luc|Jean|Actes|Romains|1 Corinthiens|2 Corinthiens|Galates|Éphésiens|Philippiens|Colossiens|1 Thessaloniciens|2 Thessaloniciens|1 Timothée|2 Timothée|Tite|Philémon|Hébreux|Jacques|1 Pierre|2 Pierre|1 Jean|2 Jean|3 Jean|Jude|Révélation'.split('|'),
 ja:'創世記|出エジプト記|レビ記|民数記|申命記|ヨシュア|裁き人|ルツ|サムエル第一|サムエル第二|列王第一|列王第二|歴代第一|歴代第二|エズラ|ネヘミヤ|エステル|ヨブ|詩編|格言|伝道の書|ソロモンの歌|イザヤ|エレミヤ|哀歌|エゼキエル|ダニエル|ホセア|ヨエル|アモス|オバデヤ|ヨナ|ミカ|ナホム|ハバクク|ゼパニヤ|ハガイ|ゼカリヤ|マラキ|マタイ|マルコ|ルカ|ヨハネ|使徒の活動|ローマ|コリント第一|コリント第二|ガラテア|エフェソス|フィリピ|コロサイ|テサロニケ第一|テサロニケ第二|テモテ第一|テモテ第二|テトス|フィレモン|ヘブライ|ヤコブ|ペテロ第一|ペテロ第二|ヨハネ第一|ヨハネ第二|ヨハネ第三|ユダ|啓示'.split('|')
};
function bibleOrder(){let l=order().includes(state.bibleLang)?state.bibleLang:prefs.native;return [l,...order().filter(x=>x!==l)]}
function bookNames(l){return l==='en'?booksEn:l==='ru'?booksRu:extraBibleNames[l]||bibleBooks}
function uniqueBibleLines(num,results,preferred){
 let seen=new Set(),lines={},langs=[];
 for(let l of preferred){
  let text=results[l]?.filter(v=>Number(v.num)===Number(num)).map(v=>v.text.trim()).join(' ');
  if(!text)continue;
  let key=text.normalize('NFKC').replace(/\s+/g,' ').toLocaleLowerCase();
  if(seen.has(key))continue;
  seen.add(key);langs.push(l);lines[l]=text;
 }
 return {langs,lines};
}
function inlineSignBible(book,chapter,verse,lang){
 return '<span class="prose-translation sign-translation bible-sign-row inline-sign" data-sign-book="'+book+'" data-sign-chapter="'+chapter+'" data-sign-verse="'+verse+'" data-sign-lang="'+esc(lang)+'">'+
 '<span class="sign-language-label">'+esc(catalogById.get(lang)?.vernacularName||lang)+'</span><span class="inline-sign-player"></span></span>';
}
async function playInlineSign(box,lang){
 if(!box?.isConnected)return;
 let book=Number(box.dataset.signBook),chapter=Number(box.dataset.signChapter),verse=Number(box.dataset.signVerse);
 let area=box.querySelector('.inline-sign-player'),query=new URLSearchParams({lang,book,chapter}),key='sign:'+lang+':'+book+':'+chapter;
 let request=Symbol();box.signRequest=request;area.textContent='공식 수어 영상 확인 중…';
 try{
  let saved=await audioStore('get',key),source=saved?.blob?URL.createObjectURL(saved.blob):null, timing=null;
  if(window.pagesSignChapter){
   let data=await window.pagesSignChapter(lang,book,chapter);
   if(!data?.url&&!source)throw Error('공식 수어 영상을 확인하지 못했습니다.');
   source=source||data?.url;timing=data?.timing;
  }else{
   if(!source){let r=await fetch('/knowledge-helper/api/sign-info?'+query);if(!r.ok)throw Error('이 언어의 해당 장 영상이 없습니다.');source='/knowledge-helper/api/sign-video?'+query}
   let r=await fetch('/knowledge-helper/api/sign-timing?'+query);if(r.ok)timing=await r.json();
  }
  if(!box.isConnected||box.signRequest!==request)return;
  let start=timing?.starts?.[String(verse)],next=timing?.ends?.[String(verse)]??timing?.starts?.[String(verse+1)];
  let video=document.createElement('video');video.controls=true;video.playsInline=true;video.muted=true;video.defaultMuted=true;video.className='sign-video';
  let play=()=>{let attempt=video.play();if(attempt)attempt.catch(()=>{ /* Native controls remain available if autoplay is blocked. */ })};
  if(Number.isFinite(start)){
   video.addEventListener('loadedmetadata',()=>{
    let target=Math.min(Math.max(0,video.duration-.1),start);
    if(target>0){video.addEventListener('seeked',play,{once:true});video.currentTime=target}
    else play();
   },{once:true});
  }
  if(Number.isFinite(next)){
   let limit=()=>{if(video.currentTime>=next){video.pause();video.removeEventListener('timeupdate',limit)}};
   video.addEventListener('timeupdate',limit);
  }
  video.addEventListener('error',()=>{if(area.isConnected)area.textContent='수어 영상을 재생할 수 없습니다.'});
  area.replaceChildren(video);
  if(!Number.isFinite(start)){let note=document.createElement('small');note.textContent='이 절의 시작 시간을 확인하지 못했습니다. 영상에서 직접 위치를 선택할 수 있습니다.';area.prepend(note)}
  video.src=source;
  
 }catch(e){if(box.isConnected&&box.signRequest===request)area.textContent=e.message}
}
function bibleVerseCard(num,results){
 let {langs,lines}=uniqueBibleLines(num,results,bibleOrder()),base=langs[0];if(!base)return '';
 let expanded=state.expandedBible===num;
 let sequence=allLanguageOrder().filter(l=>l!==base&&(isSignLanguage(l)||langs.includes(l)));
 let translations='<span class="prose-translations">'+sequence.map(l=>isSignLanguage(l)?inlineSignBible(state.bBook,state.bChapter,num,l):
  '<span class="prose-translation">'+speakerButton(l,'bible',num,true)+'<span class="translation-text" data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>').join('')+'</span>';
 return '<span class="prose-unit '+(expanded?'prose-open':'')+'" id="verse-'+num+'"><sup class="verse-num">'+num+'</sup>'+
 '<span class="foldbase prose-base" role="button" tabindex="0" aria-expanded="'+expanded+'" data-action="toggleVerse" data-n="'+num+'" data-fold-kind="bible" data-fold-id="'+num+'" data-text-lang="'+base+'">'+renderWords(lines[base],base)+'</span>'+
 (expanded?'<span class="base-listen">'+speakerButton(base,'bible',num)+'</span>'+translations:'')+'</span>';
}
let bibleVersionOpen=null,bibleEditionCache={};
async function openBibleVersions(lang){
 if(bibleVersionOpen===lang){bibleVersionOpen=null;render();return}
 bibleVersionOpen=lang;render();
 if(state.bibleData?.editions?.[lang]?.available||bibleEditionCache[lang])return;
 try{
  let r=await fetch('/knowledge-helper/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book:1,chapter:1,languages:[lang],versions:prefs.bibleVersions||{}})});
  let d=await r.json();if(!r.ok||!d.editions?.[lang])throw Error('판본 정보를 가져오지 못했습니다.');
  bibleEditionCache[lang]=d.editions[lang].available;
 }catch(e){bibleEditionCache[lang]=[];toast(e.message)}
 if(['bible','settings'].includes(state.page)&&bibleVersionOpen===lang)render();
}
function bibleLanguageBar(){
 let text=bibleOrder(),signs=prefs.signLangs||[];
 let ids=[...new Set([...text,...signs])];
 return '<div class="bible-languages bible-language-folds" aria-label="성경 표시 언어">'+ids.map(l=>{
  let sign=signs.includes(l),open=bibleVersionOpen===l,edition=state.bibleData?.editions?.[l],options=edition?.available||bibleEditionCache[l];
  let title=sign?(catalogById.get(l)?.vernacularName||l):names[l]||l;
  let selected=sign?state.bibleSign===l:!state.bibleSign&&text[0]===l;
  return '<div class="bible-language-fold '+(open?'is-open':'')+'"><button class="smallbtn '+(selected?'chosen':'')+'" data-action="bibleVersions" data-lang="'+esc(l)+'" aria-expanded="'+open+'">'+esc(title)+' <span aria-hidden="true">'+(open?'▴':'▾')+'</span></button>'+
   (open?'<div class="bible-version-options">'+(sign?'<button class="smallbtn '+(selected?'chosen':'')+'" data-action="bibleSelectSign" data-lang="'+esc(l)+'">수어 영상 함께 보기</button>':(options?options.map(v=>'<button class="smallbtn '+((prefs.bibleVersions?.[l]||edition?.code||'nwt')===v.code?'chosen':'')+'" data-action="bibleSelectVersion" data-lang="'+esc(l)+'" data-version="'+esc(v.code)+'">'+esc(v.title)+'</button>').join('')||'<span class="note">판본 정보를 확인할 수 없습니다.</span>':'<span class="note">판본 확인 중…</span>'))+'</div>':'')+'</div>';
 }).join('')+'</div>';
}
async function changeBibleVersion(lang,version){
 let old=prefs.bibleVersions||{},next={...old,[lang]:version};
 if(state.page!=='bible'||state.bibleNav!=='read'){prefs.bibleVersions=next;save();return}
 stop();
 let book=state.bBook,chapter=state.bChapter;
 try{
  let r=await fetch('/knowledge-helper/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book,chapter,languages:order(),versions:next})});
  let d=await r.json();if(!r.ok||d.editions?.[lang]?.code!==version)throw Error('선택한 판본을 가져오지 못했습니다.');
  prefs.bibleVersions=next;save();cache['bible:'+book+':'+chapter]=d;saveCache();
  if(state.page==='bible'&&state.bBook===book&&state.bChapter===chapter){state.bibleData=d;state.expandedBible=null;render()}
 }catch(e){toast(e.message);render()}
}
document.addEventListener('change',e=>{let l=e.target.dataset.bibleVersion;if(l)changeBibleVersion(l,e.target.value)});
function signSettingsRows(){
 let list=prefs.signLangs||[];
 if(!list.length)return '';
 return '<section class="panel"><h3>수어 영상 언어</h3>'+list.map(l=>'<div class="orderrow"><b>'+esc(catalogById.get(l)?.vernacularName||l)+'</b><button class="iconbtn" data-action="removeSign" data-id="'+esc(l)+'" aria-label="수어 삭제">'+icon('close')+'</button></div>').join('')+'</section>';
}
function signBiblePanel(){
 let list=prefs.signLangs||[];if(!list.length)return '';
 let book=state.signBook||1,chapter=state.signChapter||1,l= list.includes(state.signLang)?state.signLang:list[0];
 return '<details class="panel sign-bible-panel" '+(state.signOpen?'open':'')+'><summary>수어 성경 영상</summary>'+
 '<div class="sign-controls"><label class="field">수어<select id="signLang">'+list.map(x=>'<option value="'+esc(x)+'" '+(x===l?'selected':'')+'>'+esc(catalogById.get(x)?.vernacularName||x)+'</option>').join('')+'</select></label>'+
 '<label class="field">성경 책<select id="signBook">'+bookNames(prefs.native).map((n,i)=>'<option value="'+(i+1)+'" '+(i+1===book?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
 '<label class="field">장<select id="signChapter">'+Array.from({length:chapterCounts[book-1]},(_,i)=>'<option '+(i+1===chapter?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label>'+
 '<button class="primary" data-action="signPlay">영상 재생</button><button class="secondary" data-action="signSave">오프라인 저장</button><label class="checkrow"><input type="checkbox" id="signContinue" '+(state.signContinue?'checked':'')+'>다음 장 이어 보기</label></div><div id="signVideoArea"></div></details>';
}
async function openSignVideo(saveOnly){
 let lang=$('#signLang')?.value,book=Number($('#signBook')?.value),chapter=Number($('#signChapter')?.value),area=$('#signVideoArea');
 if(!lang||!area)return;
 let key='sign:'+lang+':'+book+':'+chapter,query=new URLSearchParams({lang,book,chapter});
 area.textContent='수어 영상 확인 중…';
 try{
  let saved=await audioStore('get',key),blob=saved?.blob;
  if(saveOnly){
   if(!blob){let r=await fetch('/knowledge-helper/api/sign-video?'+query);if(!r.ok)throw Error('이 언어의 해당 장 영상을 가져올 수 없습니다.');blob=await r.blob()}
   await audioStore('put',key,{blob});if(area.isConnected)area.textContent='수어 영상을 기기에 저장했습니다.';return;
  }
  if(!blob){let r=await fetch('/knowledge-helper/api/sign-info?'+query);if(!r.ok)throw Error('이 언어의 해당 장 영상이 없습니다.')}
  if(!area.isConnected)return;
  let video=document.createElement('video');video.controls=true;video.playsInline=true;video.className='sign-video';video.src=blob?URL.createObjectURL(blob):'/knowledge-helper/api/sign-video?'+query;
  area.replaceChildren(video);video.play().catch(()=>{});
  video.addEventListener('ended',()=>{
   if(!$('#signContinue')?.checked||chapter>=chapterCounts[book-1])return;
   let next=$('#signChapter');if(next){next.value=String(chapter+1);state.signChapter=chapter+1;openSignVideo(false)}
  });
  video.addEventListener('error',()=>{if(area.isConnected)area.textContent='수어 영상을 재생하지 못했습니다.'});
  if(blob)video.addEventListener('emptied',()=>URL.revokeObjectURL(video.src),{once:true});
 }catch(e){if(area.isConnected)area.textContent=e.message}
}
document.addEventListener('change',e=>{
 if(e.target.id==='signContinue'){state.signContinue=e.target.checked;return}
 if(!['signLang','signBook','signChapter'].includes(e.target.id))return;
 state.signOpen=true;state.signLang=$('#signLang')?.value;state.signBook=Number($('#signBook')?.value)||1;
 state.signChapter=e.target.id==='signBook'?1:Number($('#signChapter')?.value)||1;
 if(e.target.id==='signBook')render();
 else if($('#signVideoArea'))$('#signVideoArea').replaceChildren();
});
function bibleBookGrid(){
 let l=bibleOrder()[0],books=bookNames(l);
 function group(start,end,title,cl){return '<section class="book-group '+cl+'"><h2>'+title+'</h2><div class="book-grid">'+books.slice(start,end).map((b,i)=>'<button class="book-tile" data-action="bibleBook" data-n="'+(start+i+1)+'"><span>'+esc(b)+'</span>'+icon('headphones')+'</button>').join('')+'</div></section>'}
 return '<div class="bible-book-groups">'+group(0,39,'히브리어·아람어 성경','hebrew')+group(39,66,'그리스도인 그리스어 성경','greek')+'</div>';
}
function bibleChapterGrid(){
 let book=state.bibleChoice||state.bBook||1,name=bookNames(bibleOrder()[0])[book-1];
 return '<div class="bible-breadcrumb"><button class="secondary" data-action="bibleBooks">← 모든 성경 책</button><h2>'+esc(name)+'</h2></div><div class="chapter-grid">'+Array.from({length:chapterCounts[book-1]},(_,i)=>'<button class="chapter-tile" data-action="bibleChapter" data-n="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div>';
}
function chapterSignControls(){
 let lang=state.bibleSign;if(!lang)return '';
 return '<section class="panel chapter-sign-controls"><div class="bible-breadcrumb"><b>'+esc(catalogById.get(lang)?.vernacularName||lang)+'</b><button class="smallbtn" data-action="bibleChapterSign" data-lang="'+esc(lang)+'">이 장 영상 재생</button><button class="smallbtn" data-action="bibleSaveSign" data-lang="'+esc(lang)+'">오프라인 저장</button></div><div id="chapterSignVideo"></div></section>';
}
async function playChapterSign(lang,saveOnly){
 let area=$('#chapterSignVideo'),book=state.bBook,chapter=state.bChapter;if(!area)return;
 let key='sign:'+lang+':'+book+':'+chapter,query=new URLSearchParams({lang,book,chapter});
 area.textContent='수어 영상 확인 중…';
 try{
  let blob=(await audioStore('get',key))?.blob;
  if(saveOnly){
   if(!blob){let r=await fetch('/knowledge-helper/api/sign-video?'+query);if(!r.ok)throw Error('수어 영상이 없습니다.');blob=await r.blob()}
   await audioStore('put',key,{blob});if(area.isConnected)area.textContent='영상이 저장되었습니다.';return;
  }
  if(!blob){let r=await fetch('/knowledge-helper/api/sign-info?'+query);if(!r.ok)throw Error('이 언어의 해당 장 영상이 없습니다.')}
  if(!area.isConnected)return;
  let video=document.createElement('video');video.controls=true;video.playsInline=true;video.className='sign-video';video.src=blob?URL.createObjectURL(blob):'/knowledge-helper/api/sign-video?'+query;area.replaceChildren(video);video.play().catch(()=>{});
  if(blob)video.addEventListener('emptied',()=>URL.revokeObjectURL(video.src),{once:true});
 }catch(e){if(area.isConnected)area.textContent=e.message}
}
function adjacentBibleChapter(book,chapter,direction){
 if(direction<0){
  if(chapter>1)return {book,chapter:chapter-1};
  if(book>1)return {book:book-1,chapter:chapterCounts[book-2]};
 }else{
  if(chapter<chapterCounts[book-1])return {book,chapter:chapter+1};
  if(book<chapterCounts.length)return {book:book+1,chapter:1};
 }
 return null;
}
function bibleReadingBreadcrumb(){
 let book=state.bBook,chapter=state.bChapter;
 function arrow(direction){
  let target=adjacentBibleChapter(book,chapter,direction),label=direction<0?'이전 장':'다음 장';
  let title=target?bookNames(bibleOrder()[0])[target.book-1]+' '+target.chapter+'장':label;
  return '<button class="secondary bible-chapter-arrow" data-action="bibleAdjacent" data-direction="'+direction+'" aria-label="'+label+'" title="'+esc(title)+'" '+(target?'':'disabled')+'>'+(direction<0?'←':'→')+'</button>';
 }
 return '<div class="bible-breadcrumb"><button class="secondary" data-action="bibleBooks">← 성경 책</button><h2>'+esc(bookNames(bibleOrder()[0])[book-1])+' '+chapter+'장</h2><div class="bible-chapter-arrows">'+arrow(-1)+arrow(1)+'</div>'+bibleSequenceControls()+'</div>';
}
async function openBibleChapter(book,chapter,back=false){
 stop();
 turnBiblePage(()=>{
  state.bBook=book;state.bChapter=chapter;state.bibleNav='read';state.bibleData=null;
  state.expandedBible=null;state.bibleLoading=true;render();window.scrollTo(0,0);
 },back);
 await loadBible(book,chapter);
 if(state.bBook===book&&state.bChapter===chapter){state.bibleLoading=false;render()}
}
function biblePage(){
 let view=state.bibleNav||'books',results=state.bibleData?.results,base=results&&(results[bibleOrder()[0]]||Object.values(results)[0]),paragraphs=[];
 if(base)for(let v of base.filter((v,i,a)=>a.findIndex(x=>Number(x.num)===Number(v.num))===i)){let p=v.paragraph??0;let last=paragraphs.at(-1);if(!last||last.p!==p){last={p,verses:[]};paragraphs.push(last)}last.verses.push(v)}
 let reading=view==='read'&&base?bibleReadingBreadcrumb()+chapterSignControls()+BibleNotes.layout('<section class="panel bible-prose"><p class="note">절을 누르면 다른 언어가 펼쳐집니다.</p>'+paragraphs.map(p=>'<div class="prose-paragraph">'+p.verses.map(v=>bibleVerseCard(v.num,results)).join(' ')+'</div>').join('')+'</section>'):'';
 return (view==='read'?'':'<h1 class="pageheading">성경</h1>')+'<div class="bible-browser">'+(view==='books'?bibleBookGrid():view==='chapters'?bibleChapterGrid():reading||(state.bibleLoading?'<div class="panel empty">성경 본문을 가져오는 중입니다…</div>':'<div class="panel empty">장 자료를 가져오지 못했습니다. <p class="note">'+esc(state.bibleError||'이 언어의 웹 저장 자료를 확인할 수 없습니다.')+'</p><button class="secondary" data-action="bibleRetry">다시 시도</button> <button class="secondary" data-action="bibleChapters">장 선택으로</button></div>'))+'</div></div>';
}
function bibleSequenceControls(){
 let scope=localStorage.getItem('mr-bible-play-scope')||'chapter';
 let labels={chapter:'이 장만 듣기',book:'이 책의 다음 장까지',continuous:'계속 듣기'};
 return '<div class="bible-sequence-controls"><button class="secondary" data-action="bibleSequence" aria-label="전체 재생" title="전체 재생">'+(bibleSequence?'■':'▶')+'</button>'+
 '<details class="scope-menu"><summary class="secondary" title="재생 범위" aria-label="재생 범위"><span>▾</span></summary><div class="scope-choices">'+Object.entries(labels).map(([k,v])=>'<button type="button" data-scope="'+k+'">'+v+'</button>').join('')+'</div></details></div>';
}
async function playBibleSequence(){
 stop();let token=playToken,book=state.bBook,chapter=state.bChapter,scope=localStorage.getItem('mr-bible-play-scope')||'chapter',langs=order();
 bibleSequence=true;state.activeLang=langs[0];render();
 const valid=()=>token===playToken&&bibleSequence&&state.page==='bible';
 async function chapterData(){
  let k='bible:'+book+':'+chapter,d=cache[k];
  if(d&&langs.every(l=>d.results?.[l]?.length))return d;
  let r=await fetch('/knowledge-helper/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book,chapter,languages:langs,versions:prefs.bibleVersions||{}})});
  let data=await r.json();if(!r.ok)throw Error(data.error||'성경 가져오기 실패');
  cache[k]=data;saveCache();return data;
 }
 function waitGap(){return new Promise(r=>setTimeout(r,Math.max(0,prefs.gap||0)*1000))}
 function playPart(text,l,verse,range,file){
  return new Promise((resolve,reject)=>{
   if(!valid()){resolve(false);return}
   if((file?.blob||file?.src)&&range&&range[1]>range[0]){
    let a=new Audio(file.src||URL.createObjectURL(file.blob));player=a;a.playbackRate=prefs.rate;a.currentTime=range[0];
    trackNarrationUnderline(a,range[0],range[1],()=>bibleNarrationText(verse,l),null);
    let done=false;const end=(ok,err)=>{if(done)return;done=true;clearInterval(watch);a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null;err?reject(err):resolve(ok)};
    let watch=setInterval(()=>{if(!valid())end(false);else if(a.currentTime>=range[1])end(true)},35);
    a.onended=()=>end(true);a.onerror=()=>end(false,Error('녹음 재생 실패'));a.play().catch(e=>end(false,e));
   }else{
    let watch=setInterval(()=>{if(!valid()){clearInterval(watch);resolve(false)}},100);
    let ok=speakNarration(text,l,()=>{clearInterval(watch);resolve(true)},()=>bibleNarrationText(verse,l));
    if(!ok){clearInterval(watch);resolve(false)}
   }
  });
 }
 try{
  while(valid()){
   let d=await chapterData();if(!valid())break;
   state.bBook=book;state.bChapter=chapter;state.bibleData=d;state.bibleNav='read';
   let files={};
   for(let l of langs){
    try{files[l]=await officialBibleFile(book,chapter,l)||await audioStore('get','bible:'+book+':'+chapter+':'+l);
     if(!files[l]&&d.audio?.[l])files[l]=await downloadBibleAudio(book,chapter,l,d.audio[l]);
    }catch{files[l]=null}
    if(!valid())return;
   }
   let nums=[...new Set(langs.flatMap(l=>(d.results[l]||[]).map(v=>Number(v.num))))].sort((a,b)=>a-b);
   for(let verse of nums){
    let parts=langs.map(l=>sentences(d.results[l]?.find(v=>Number(v.num)===verse)?.text||'',l));
    for(let i=0;i<Math.max(0,...parts.map(a=>a.length));i++)for(let j=0;j<langs.length;j++){
     let l=langs[j],text=parts[j][i];if(!text)continue;
     if(!valid())return;
     state.expandedBible=verse;state.activeLang=l;render();
     document.getElementById('verse-'+verse)?.scrollIntoView({block:'nearest'});
     let f=files[l],whole=f?.byVerse?.[verse]||f?.times?.[(d.results[l]||[]).findIndex(v=>Number(v.num)===verse)],range=null;
     if(whole){
      // Sentence boundaries inside a verse are estimated from text length.
      let weights=parts[j].map(t=>Math.max(1,t.length)),total=weights.reduce((a,b)=>a+b,0),before=weights.slice(0,i).reduce((a,b)=>a+b,0),duration=whole[1]-whole[0];
      range=[whole[0]+duration*before/total,whole[0]+duration*(before+weights[i])/total];
     }
     if(!await playPart(text,l,verse,range,f)){if(valid())toast('재생할 수 없는 음성이 있습니다.');stop();render();return}
     if(!valid())return;await waitGap();
    }
   }
   if(scope==='chapter')break;
   if(chapter<chapterCounts[book-1])chapter++;
   else if(scope==='continuous'&&book<66){book++;chapter=1}
   else break;
  }
 }catch(e){if(valid())toast('전체 재생 중단 · '+e.message)}
 finally{if(token===playToken){stop();render()}}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-scope]');if(!b)return;
 localStorage.setItem('mr-bible-play-scope',b.dataset.scope);
 let menu=b.closest('details');menu.querySelector('summary span').textContent=b.textContent;
 menu.querySelectorAll('[data-scope]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 menu.open=false;menu.querySelector('summary').focus();
});
let dbPromise;
function db(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open('meeting-reader-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbPromise}
async function audioStore(mode,k,v){let d=await db();return new Promise((resolve,reject)=>{let tx=d.transaction('audio',mode==='get'?'readonly':'readwrite'),s=tx.objectStore('audio'),r=mode==='get'?s.get(k):mode==='delete'?s.delete(k):s.put(v,k);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error)})}
let player=null,playToken=0,queueTimer=null,bibleSequence=false;
function clearTts(){document.getElementById('ttsNotice')?.remove();document.querySelectorAll('.tts-tag').forEach(el=>el.remove())}
function showTts(l){
 clearTts();let el=document.createElement('div');el.id='ttsNotice';el.className='tts-notice';el.setAttribute('role','status');el.textContent='TTS · '+(names[l]||l)+' 읽는 중';document.body.append(el);
}
let narrationUnderline=null;
function narrationText(container,l){
 if(!container)return null;
 return container.querySelector('[data-text-lang="'+l+'"]')||null;
}
function meetingNarrationText(i,l){return narrationText(document.getElementById('sentence-'+i),l)}
function bibleNarrationText(verse,l){
 let ref=$('#overlay .ref-verse[data-verse="'+verse+'"]');
 return narrationText(ref,l)||narrationText(document.getElementById('verse-'+verse),l);
}
let narrationActive=false,narrationLast=null,narrationLocation='';
function playbackPlace(el,l){
 let page=el?.closest('#overlay .publication-dialog')?'출판물':el?.closest('#overlay')?'성구 창':({weekday:'평일 집회',weekend:'주말 집회',bible:'성경',home:'일용할 성구'}[state.page]||'읽기');
 let unit=el?.closest('.prose-unit[id^="sentence-"],.prose-unit[id^="verse-"],.ref-verse,.publication-sentence');
 let id=unit?.id?.match(/(?:sentence|verse)-(\d+)/)?.[1]||unit?.dataset?.verse;
 let excerpt=el?.textContent?.replace(/\s+/g,' ').trim().slice(0,30)||'';
 return page+(id?' · '+(page==='성경'||page==='성구 창'?id+'절':'문장 '+(Number(id)+1)):'')+' · '+(names[l]||l)+(excerpt?' · '+excerpt:'');
}
let alignmentBusy=0;
function syncPlaybackControls(){
 let nav=$('#navPlayback');
 if(nav){
  let active=narrationActive||state.playing||bibleSequence||alignmentBusy>0,label=alignmentBusy?'…':active?'▶':navLabel(8);
  let place=active?(narrationLocation||'재생 준비 중'):(narrationLast?'마지막 재생 · '+narrationLast.place:'');
  nav.innerHTML='<button class="nav-play-button" data-action="navPlayback" aria-label="'+(active?navLabel(11):navLabel(8))+'" '+(!active&&!narrationLast&&!['weekday','weekend'].includes(state.page)?'disabled':'')+'>'+(active?'<span class="stop-square"></span>':icon('play'))+'<span>'+label+'</span></button><span class="nav-play-location" title="'+esc(place)+'" role="status">'+esc(place||navLabel(9))+'</span>';
 }
 for(let box of document.querySelectorAll('.overlay .dialog,.word-overlay .dialog')){
  let btn=box.querySelector('.dialog-stop-playback');
  if(narrationActive&&!btn){
   btn=document.createElement('button');btn.className='dialog-stop-playback';btn.dataset.action='stopPlayback';btn.textContent='■ 재생 중지';btn.setAttribute('aria-label','재생 중지');box.prepend(btn);
  }else if(!narrationActive&&btn)btn.remove();
 }
}
function beginNarration(el,l,text,replay){
 narrationActive=true;narrationLocation=playbackPlace(el,l);
 if(el&&!text){let clone=el.cloneNode(true);clone.querySelectorAll('.word-gloss').forEach(n=>n.remove());text=clone.textContent}
 if(text)narrationLast={text,l,place:narrationLocation,replay};
 syncPlaybackControls();
}
function finishNarrationActivity(){if(!state.playing){narrationActive=false;syncPlaybackControls()}}
function findNarrationText(text,l){
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 return [...document.querySelectorAll('[data-text-lang="'+l+'"]')].find(el=>{
  let clone=el.cloneNode(true);clone.querySelectorAll('.word-gloss').forEach(n=>n.remove());
  return clean(clone.textContent)===clean(text)&&el.getClientRects().length;
 })||null;
}
function drawUnderline(layer,el,progress){
 layer.replaceChildren();if(!el?.isConnected||progress<=0){window.CSS?.highlights?.delete('narration');return;}
 let walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('.word-gloss')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}),nodes=[],node,total=0;
 while((node=walker.nextNode())){nodes.push(node);total+=node.length}
 let left=total*Math.min(1,progress),range=document.createRange(),frag=document.createDocumentFragment();
 if(window.CSS?.highlights&&typeof Highlight!=='undefined'){
  let ranges=[];
  for(let n of nodes){if(left<=0)break;let take=Math.min(n.length,Math.ceil(left));let r=document.createRange();r.setStart(n,0);r.setEnd(n,take);ranges.push(r);left-=take}
  CSS.highlights.set('narration',new Highlight(...ranges));return;
 }
 let covers=[...document.querySelectorAll('.overlay .dialog,.word-overlay .dialog')].filter(d=>!d.contains(el)).map(d=>d.getBoundingClientRect());
 for(let n of nodes){
  if(left<=0)break;let take=Math.min(n.length,Math.ceil(left));range.setStart(n,0);range.setEnd(n,take);left-=take;
  for(let rect of range.getClientRects()){
   if(rect.width<1||rect.bottom<0||rect.top>innerHeight)continue;
   let spans=[[rect.left,rect.right]];
   for(let cover of covers)if(rect.bottom>=cover.top&&rect.bottom<=cover.bottom){
    spans=spans.flatMap(([a,b])=>b<=cover.left||a>=cover.right?[[a,b]]:[[a,Math.min(b,cover.left)],[Math.max(a,cover.right),b]].filter(([x,y])=>y>x));
   }
   for(let [a,b] of spans){let bar=document.createElement('i');bar.style.left=a+'px';bar.style.top=(rect.bottom-1)+'px';bar.style.width=(b-a)+'px';frag.append(bar)}
  }
 }
 layer.append(frag);
}
function clearNarrationUnderline(audio){
 if(!narrationUnderline||audio&&narrationUnderline.audio!==audio)return;
 cancelAnimationFrame(narrationUnderline.frame);narrationUnderline.layer.remove();window.CSS?.highlights?.delete('narration');narrationUnderline=null;
}
function trackNarrationUnderline(audio,start,end,resolve,replay,words){
 clearNarrationUnderline();if(!(end>start))return;
 let el=resolve();beginNarration(el,el?.closest('[data-text-lang]')?.dataset.textLang||state.activeLang||prefs.native,null,replay);
 let layer=document.createElement('div');layer.className='narration-underline-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer);
 let track={audio,layer,frame:0,last:0};narrationUnderline=track;
 function draw(now){
  if(narrationUnderline!==track)return;
  if(now-track.last>=65){
   track.last=now;let el=resolve(),progress=Math.max(0,Math.min(1,(audio.currentTime-start)/(end-start)));
   let mapped=words?.filter(w=>w.start<=audio.currentTime);
   if(mapped?.length&&el){
    let w=mapped[mapped.length-1],fraction=Math.max(0,Math.min(1,(audio.currentTime-w.start)/Math.max(.01,w.end-w.start)));
    progress=(w.offset+(w.endOffset-w.offset)*fraction)/Math.max(1,el.textContent.length);
   }else if(words?.length)progress=0;
   drawUnderline(layer,el,progress);
  }
  track.frame=requestAnimationFrame(draw);
 }
 audio.addEventListener('playing',()=>{if(narrationUnderline===track&&!track.frame)track.frame=requestAnimationFrame(draw)},{once:true});
 audio.addEventListener('pause',()=>{clearNarrationUnderline(audio);finishNarrationActivity()},{once:true});
 audio.addEventListener('ended',()=>{clearNarrationUnderline(audio);finishNarrationActivity()},{once:true});
 audio.addEventListener('error',()=>{clearNarrationUnderline(audio);finishNarrationActivity()},{once:true});
}
function stop(){bibleSequence=false;narrationActive=false;clearNarrationUnderline();state.playing=false;playToken++;clearTimeout(queueTimer);clearTts();if(player){player.pause();if(player.src.startsWith('blob:'))URL.revokeObjectURL(player.src);player=null}if('speechSynthesis'in window)speechSynthesis.cancel();syncPlaybackControls()}
const voiceSamples={ko:'안녕하세요. 이 목소리로 발음을 들어보세요.',en:'Hello. This is a preview of the selected English voice.',ru:'Здравствуйте. Это пример выбранного русского голоса.',es:'Hola. Esta es una muestra de la voz en español.',fr:'Bonjour. Voici un aperçu de la voix française.',ja:'こんにちは。選択した音声のサンプルです。',zh:'你好，这是中文语音的示例。',zht:'你好，這是中文語音的範例。'};
function localVoices(l){
 if(!('speechSynthesis'in window))return [];
 return speechSynthesis.getVoices().filter(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===(l==='zht'?'zh':l)).sort((a,b)=>voiceRank(b)-voiceRank(a)||a.name.localeCompare(b.name));
}
function voiceRank(v){
 let n=v.name,quality=/premium|enhanced|natural|neural|siri/i.test(n)?20:0;
 let standard=/^(Alex|Samantha|Daniel|Karen|Moira|Tessa|Serena|Ava|Allison|Tom|Susan|Zoe|Evan|Nicky|Joanna)(\b|\s)/i.test(n)?10:0;
 let effect=/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Jester|Organ|Rocko|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph/i.test(n)?-30:0;
 return quality+standard+effect+(v.default?3:0)+(/en-US/i.test(v.lang)?1:0)+(/^zh/i.test(v.lang)&&/Tingting|Meijia|Mei-Jia|Lili|Xiaoxiao|Yating|Yu-shu/i.test(n)?12:0);
}
function readingSettings(l){
 let kana=l==='ja'?'<label class="field">한자 읽기 표시<select id="jaKana">'+[['off','표시 안 함'],['hiragana','히라가나'],['katakana','가타카나']].map(([v,t])=>'<option value="'+v+'" '+((prefs.jaKana||'off')===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>':'';
 let rows=l==='ru'?[['ruAccent','강세 기호 표시'],['ruColor','강세 모음 색상 변경'],['ruBold','강세 모음 굵게 표시']]:l==='zh'||l==='zht'?[[l+'Pinyin','한자 위에 병음 표시']]:[];
 return kana+'<label class="checkrow"><input type="checkbox" data-gloss-pref="'+l+'" '+(prefs.gloss?.[l]?'checked':'')+'>단어 뒤에 자신의 언어 짧은 뜻</label>'+rows.map(([k,t])=>'<label class="checkrow"><input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'>'+t+'</label>').join('')+(l==='ru'?'<label class="field">강세 색상 <input type="color" id="ruStressColor" value="'+esc(prefs.ruStressColor)+'"></label><p class="note">문맥에 따라 강세가 달라지는 동형이의어와 사전에 없는 단어는 표시하지 않을 수 있습니다.</p>':'');
}
function languageSettings(l){
 return '<details class="language-settings" data-language-settings="'+l+'"><summary aria-label="'+esc(names[l])+' 설정">설정</summary>'+readingSettings(l)+((l=>{let voices=localVoices(l),saved=prefs.voices?.[l]||'',rate=prefs.ttsRates?.[l]||1,pitch=prefs.ttsPitches?.[l]||1;
 return '<div class="voicecard"><div class="split"><b>'+esc(names[l])+'</b><button class="secondary" data-action="previewVoice" data-lang="'+l+'" '+(!voices.length?'disabled':'')+'>'+icon('sound')+' 미리 듣기</button></div>'+
 '<label class="field">음성<select data-voice="'+l+'"><option value="" '+(!saved?'selected':'')+'>자동 선택</option>'+voices.map(v=>'<option value="'+esc(v.voiceURI)+'" '+(saved===v.voiceURI?'selected':'')+'>'+esc(v.name)+' · '+esc(v.lang)+'</option>').join('')+'</select></label>'+
 (!voices.length?'<p class="note">이 언어의 로컬 음성이 보이지 않습니다. 기기 음성 설정에서 해당 언어 음성을 설치한 뒤 다시 열어주세요.</p>':saved&&!voices.some(v=>v.voiceURI===saved)?'<p class="note">저장한 음성이 없어 자동 선택을 사용합니다.</p>':'')+
 '<div class="grid2"><label class="field">속도<select data-tts-rate="'+l+'">'+[0.7,0.8,0.9,1,1.1,1.2,1.3].map(v=>'<option value="'+v+'" '+(v===rate?'selected':'')+'>'+v+'×</option>').join('')+'</select></label>'+
 '<label class="field">높낮이<select data-tts-pitch="'+l+'">'+[0.8,0.9,1,1.1,1.2].map(v=>'<option value="'+v+'" '+(v===pitch?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div></div>'
 })(l))+'</details>';
}
function speakLocal(text,l,onend,onerror,onboundary){
 if(!('speechSynthesis'in window)){toast('기기 음성 합성을 사용할 수 없습니다.');return false}
 let voices=localVoices(l),voice=voices.find(v=>v.voiceURI===prefs.voices?.[l])||voices[0];
 if(!voice){toast('이 언어의 오프라인 음성이 없습니다. 설정에서 음성을 확인하세요.');return false}
 let u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=Math.max(.1,Math.min(10,prefs.rate*(prefs.ttsRates?.[l]||((l==='zh'||l==='zht')?0.9:1))));u.pitch=prefs.ttsPitches?.[l]||1;
 if(onboundary)u.onboundary=onboundary;
 u.onend=onend||(()=>{});u.onerror=()=>{onerror?.();if(onend&&state.playing){stop();render();toast('음성 재생을 완료하지 못했습니다.')}else if(!onend)toast('기기 음성 재생에 실패했습니다.')};speechSynthesis.speak(u);return true;
}
// Map speech character offsets to the visible text, excluding glosses.
function ttsTextOffsets(el){
 if(!el)return null;
 let walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('.word-gloss')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 let n,total=0,ends=[];
 while((n=walker.nextNode())){
  for(let i=0;i<n.length;i++){
   if(/[\p{L}\p{N}]/u.test(n.data[i]))ends.push(total+i+1);
  }
  total+=n.length;
 }
 return {ends,total};
}
function ttsWordEnd(text,index,length,lang){
 if(length>0)return Math.min(text.length,index+length);
 try{
  let seg=new Intl.Segmenter(lang==='zht'?'zh':lang,{granularity:'word'}).segment(text).containing(index);
  if(seg?.isWordLike)return seg.index+seg.segment.length;
 }catch{}
 let tail=text.slice(index).match(/^[\p{L}\p{N}\p{M}]+/u);
 return index+(tail?.[0].length||1);
}
function speakNarration(text,l,onend,resolve){
 showTts(l);
 let el=resolve?.()||findNarrationText(text,l),started=0,boundary=null;
 clearNarrationUnderline();
 let layer=document.createElement('div');layer.className='narration-underline-layer';layer.setAttribute('aria-hidden','true');document.body.append(layer);
 let track={audio:null,layer,frame:0};narrationUnderline=track;
 beginNarration(el,l,text);
 let lastEl=null,offsets=null;
 function draw(now){
  if(narrationUnderline!==track)return;
  let current=resolve?.()||findNarrationText(text,l);
  if(current!==lastEl){lastEl=current;offsets=ttsTextOffsets(current)}
  let progress=0;
  if(boundary!==null&&offsets?.total){
   // Count only spoken letters and digits so punctuation and glosses cannot shift the underline.
   let count=(text.slice(0,boundary).match(/[\p{L}\p{N}]/gu)||[]).length;
   progress=(offsets.ends[Math.min(count,offsets.ends.length)-1]||0)/offsets.total;
  }else if(started&&now-started>500){
   // Some local voices do not emit word boundaries.
   progress=Math.min(.98,(now-started-500)/Math.max(800,text.length*85/(prefs.rate||1)));
  }
  drawUnderline(layer,current,progress);
  track.frame=requestAnimationFrame(draw);
 }
 track.frame=requestAnimationFrame(draw);
 const finish=()=>{if(narrationUnderline!==track)return;clearNarrationUnderline();clearTts();finishNarrationActivity()};
 let ok=speakLocal(text,l,()=>{finish();onend?.()},finish,e=>{
  if(e.name&&e.name!=='word')return;
  boundary=ttsWordEnd(text,e.charIndex,e.charLength,l);
 });
 // Do not estimate until speech has actually started.
 if(ok)started=performance.now();
 if(!ok)finish();return ok;
}
function queueFor(){let gs=groups();return gs.flatMap((g,i)=>order().filter(l=>g.lines[l]).map(l=>({i,l,text:g.lines[l].join(' ')})))}
// Safari requires an audio element to be started during a user gesture.
let sharedNarrationAudio=null, silentAudioUrl='';
function silentWav(){
 if(silentAudioUrl)return silentAudioUrl;
 let bytes=new Uint8Array(46),v=new DataView(bytes.buffer);
 const put=(i,s)=>{for(let c of s)bytes[i++]=c.charCodeAt(0)};
 put(0,'RIFF');v.setUint32(4,38,true);put(8,'WAVE');put(12,'fmt ');
 v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
 v.setUint32(24,8000,true);v.setUint32(28,16000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 put(36,'data');v.setUint32(40,2,true);
 silentAudioUrl=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));return silentAudioUrl;
}
function narrationElement(src){
 if(!sharedNarrationAudio)sharedNarrationAudio=new Audio();
 let a=sharedNarrationAudio;
 a.ontimeupdate=null;a.onended=null;a.onerror=null;a.onloadedmetadata=null;
 a.src=src;a.preload='auto';return a;
}
function primeNarration(){
 if(!sharedNarrationAudio)sharedNarrationAudio=new Audio();
 let a=sharedNarrationAudio;
 if(!a.paused)return;
 let src=silentWav();a.src=src;
 let p=a.play();if(p)p.then(()=>{if(a.src===src)a.pause()}).catch(()=>{});
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-action]');
 if(b&&['play','navPlayback','startAt','paragraph','meetingListenMode'].includes(b.dataset.action))primeNarration();
},true);
function offerAudioRetry(audio,token){
 if(token!==playToken)return;
 state.playing=false;render();
 dialog(dlgHead('낭독 재생')+'<p class="note">브라우저에서 자동 재생을 차단했습니다. 아래 버튼을 눌러 낭독을 시작하세요.</p><button class="primary full" id="retryNarration">▶ 낭독 재생</button>');
 $('#retryNarration').onclick=()=>{
  state.playing=true;let p=audio.play();
  if(p)p.then(()=>{closeDialog();render()}).catch(()=>{state.playing=false;toast('낭독을 재생하지 못했습니다.')});
 };
}
async function playFrom(i,langIndex=0){
 stop();let gs=groups(),q=queueFor(),start=q.findIndex(x=>x.i===i&&order().indexOf(x.l)>=langIndex);if(start<0){toast('재생할 문장이 없습니다.');render();return}
 state.playing=true;let token=playToken,kind=state.page,k=key();let files={},playedWhole=new Set();
 async function run(n){
  if(token!==playToken||!state.playing)return;
  if(n>=q.length){stop();render();return}
  let item=q[n],paragraphKey=item.l+':'+(gs[item.i].pids?.[item.l]||'');
  if(paragraphKey.endsWith(':'))paragraphKey=''; 
  if(paragraphKey&&playedWhole.has(paragraphKey)){await run(n+1);return}
  state.expandedMeeting=item.i;state.seqIndex=item.i;state.activeLang=item.l;positions[k]=item.i;save();render();
  if(prefs.scroll)document.getElementById('sentence-'+item.i)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
  const next=()=>{if(token!==playToken)return;let dest=prefs.repeat?(n+1<q.length&&q[n+1].i===item.i?n+1:q.findIndex(x=>x.i===item.i)):n+1;queueTimer=setTimeout(()=>run(dest),prefs.gap*1000)};
  try{
   if(!(item.l in files))files[item.l]=await audioStore('get',k+':'+item.l);
   if(token!==playToken)return;
   let f=files[item.l],range=null,whole=false;
   if(!f&&dataset(kind)?.results[item.l]?.audio){
    try{f=await downloadNarration(kind,state.year,state.week,item.l,dataset(kind).results[item.l].audio);files[item.l]=f}catch{f=null;range=null}
   }
   if(token!==playToken)return;
   if(f?.markers){await ensureMeetingAlignment(f,gs[item.i],item.l,k+':'+item.l);if(token!==playToken)return;}
   if(f?.markers){let choice=meetingPlaybackRange(f,gs[item.i],item.l);range=choice?.range;whole=!!choice?.whole}
   else if(f&&!f.estimated&&['provided','manual'].includes(f.alignment))range=f.times?.[item.i];
   if(whole&&paragraphKey){playedWhole.add(paragraphKey);toast('문장 경계가 확인되지 않아 공식 문단 전체를 재생합니다.')}

   if((f?.blob||f?.src)&&range&&range[1]>range[0]){
    clearTts();
    let a=narrationElement(f.src||URL.createObjectURL(f.blob));player=a;a.playbackRate=prefs.rate;a.currentTime=range[0];trackNarrationUnderline(a,range[0],range[1],()=>whole?null:meetingNarrationText(item.i,item.l),()=>playFrom(item.i,order().indexOf(item.l)),f.wordTimingsByPid?.[gs[item.i].pids?.[item.l]]?.[gs[item.i].part||0]);
    let done=false;const end=()=>{if(done)return;done=true;a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null;next()};
    a.ontimeupdate=()=>{if(a.currentTime>=range[1])end()};a.onended=end;a.onerror=()=>{stop();render();toast('음성 파일을 재생하지 못했습니다.')};try{await a.play()}catch(e){if(e.name==='NotAllowedError'){offerAudioRetry(a,token);return}throw e}
   }else{
    if(!speakNarration(item.text,item.l,next,()=>meetingNarrationText(item.i,item.l))){stop();render()}
   }
  }catch(e){stop();render();toast('재생 오류 · '+e.message)}
 }
 await run(start);
}
async function playMeetingSentence(i,l){
 let g=groups()[i],text=g?.lines[l]?.join(' ');if(!text)return;
 stop();state.expandedMeeting=i;render();
 let token=playToken,f=null;
 try{f=await audioStore('get',key()+':'+l);
 if(!f&&dataset()?.results[l]?.audio)f=await downloadNarration(state.page,state.year,state.week,l,dataset().results[l].audio);
 }catch{}
 if(token!==playToken)return;
 if(f?.markers){await ensureMeetingAlignment(f,g,l,key()+':'+l);if(token!==playToken)return}
 let choice=f?.markers?meetingPlaybackRange(f,g,l):null;
 let range=choice?.range||(!f?.markers&&!f?.estimated&&['provided','manual'].includes(f?.alignment)?f.times?.[i]:null);
 if(choice?.whole)toast('문장 경계가 확인되지 않아 공식 문단 전체를 재생합니다.');
 if(!(f?.blob||f?.src)||!range||range[1]<=range[0]){speakNarration(text,l,undefined,()=>meetingNarrationText(i,l));return}
 let a=new Audio(f.src||URL.createObjectURL(f.blob));player=a;a.playbackRate=prefs.rate;a.currentTime=range[0];trackNarrationUnderline(a,range[0],range[1],()=>choice?.whole?null:meetingNarrationText(i,l),()=>playMeetingSentence(i,l),f.wordTimingsByPid?.[g.pids?.[l]]?.[g.part||0]);
 let finish=()=>{a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null};
 a.ontimeupdate=()=>{if(a.currentTime>=range[1])finish()};a.onended=finish;
 try{await a.play()}catch(e){finish();toast('재생 실패 · '+e.message)}
}
function audioDialog(){
 const kind=state.page,k=key();dialog(dlgHead('음성 관리')+'<p class="note">직접 보유한 공식 낭독 음성 파일을 연결하세요. 파일은 이 기기에만 저장됩니다. 공식 낭독은 자동 연결됩니다. 필요할 때 개인 파일을 연결하고 구간을 수정할 수 있습니다.</p><label class="field">언어<select id="audioLang">'+order().map(l=>'<option value="'+l+'">'+esc(names[l])+'</option>').join('')+'</select></label><label class="field">낭독 파일<input id="audioFile" type="file" accept="audio/*"></label><label class="field">시간 정보 JSON (선택)<input id="timeFile" type="file" accept=".json,application/json"></label><p class="note">JSON 형식 · 문장 묶음 순서의 초 단위 배열 [[시작, 종료], …]. 없으면 음성 인식 결과와 본문이 정확히 일치하는 경계를 확인합니다. 확인되지 않으면 시간 정보 JSON이 필요합니다.</p><button class="primary full" data-action="saveAudio">분석하고 저장</button><div id="audioEdit"></div><button class="secondary full" data-action="editAudio">저장된 구간 편집</button>');
}
const decodedAudio=new WeakMap(),alignmentPending=new Map(),alignmentFailed=new Set();
async function audioSliceWav(blob,start,end){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('음성 디코딩을 지원하지 않습니다.');
 let promise=decodedAudio.get(blob);
 if(!promise){let ctx=new C();promise=blob.arrayBuffer().then(b=>ctx.decodeAudioData(b)).finally(()=>ctx.close());decodedAudio.set(blob,promise)}
 let buffer=await promise,rate=16000,from=Math.max(0,start),to=Math.min(buffer.duration,end);
 if(!(to>from))throw Error('음성 구간 오류');
 let count=Math.floor((to-from)*rate),raw=new ArrayBuffer(44+count*2),view=new DataView(raw);
 const str=(offset,t)=>{for(let i=0;i<t.length;i++)view.setUint8(offset+i,t.charCodeAt(i))};
 str(0,'RIFF');view.setUint32(4,36+count*2,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,count*2,true);
 let channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i)),sr=buffer.sampleRate;
 for(let i=0;i<count;i++){let pos=Math.min(buffer.length-1,Math.floor((from+i/rate)*sr)),v=channels.reduce((sum,c)=>sum+c[pos],0)/channels.length;view.setInt16(44+i*2,Math.max(-1,Math.min(1,v))*32767,true)}
 return new Blob([raw],{type:'audio/wav'});
}
async function recognizeLocal(blob,lang){
 let r=await fetch('/knowledge-helper/api/local-speech?lang='+encodeURIComponent(lang),{method:'POST',headers:{'Content-Type':blob.type||'audio/mpeg'},body:blob});
 let d=await r.json();if(!r.ok)throw Error(d.error||'기기 내 음성 인식 실패');return d.segments;
}
async function ensureMeetingAlignment(f,g,lang,k){
 if(!f?.blob||!f.markers||g.parts<=1)return;
 let pid=String(g.pids?.[lang]||''),marker=f.markers.find(m=>String(m.pid)===pid);
 if(!marker||f.verifiedByPid?.[pid])return;
 let id='verified-v1:'+k+':'+pid;
 if(alignmentFailed.has(id))return;
 if(!alignmentPending.has(id)){
  let job=(async()=>{
   let blob=await audioSliceWav(f.blob,marker.start,marker.end);
   let segments=await recognizeLocal(blob,lang);
   let ranges=SpeechAlignment.verifiedRanges(g.allLines?.[lang]||[],segments,lang,marker.end-marker.start);
   if(!ranges)throw Error('문장 경계를 확인하지 못했습니다.');
   return ranges.map(r=>[r[0]+marker.start,r[1]+marker.start]);
  })();alignmentPending.set(id,job);
 }
 alignmentBusy++;syncPlaybackControls();
 try{
  let ranges=await alignmentPending.get(id);
  f.verifiedByPid={...(f.verifiedByPid||{}),[pid]:ranges};
  await audioStore('put',k,f);
 }catch{alignmentFailed.add(id)}
 finally{alignmentPending.delete(id);alignmentBusy--;syncPlaybackControls()}
}

async function alignUploadedAudio(blob,texts,lang){
 let segments=await recognizeLocal(blob,lang),ranges=SpeechAlignment.align(texts,segments,lang);
 if(!ranges||ranges.some(r=>!r))throw Error('본문과 음성 인식 결과의 일치도가 낮습니다.');
 return ranges;
}
async function estimateTimes(blob,texts){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('이 브라우저는 음성 분석을 지원하지 않습니다.');
 let ctx=new C();try{
  let buf=await ctx.decodeAudioData(await blob.arrayBuffer()),data=buf.getChannelData(0),sr=buf.sampleRate,dur=buf.duration;
  let step=Math.max(1,Math.floor(sr*.025)),energy=[];
  for(let i=0;i<data.length;i+=step){let sum=0,n=0;for(let j=i;j<Math.min(i+step,data.length);j+=8){sum+=data[j]*data[j];n++}energy.push(Math.sqrt(sum/Math.max(n,1)))}
  let weights=texts.map(t=>Math.max(1,t.replace(/\s/g,'').length)),total=weights.reduce((a,b)=>a+b,0),sum=0,bounds=[0],prev=0;
  for(let i=0;i<weights.length-1;i++){
   sum+=weights[i];let target=dur*sum/total,rad=Math.min(1.2,dur/weights.length*.35),best=target,score=Infinity;
   for(let t=Math.max(prev+.03,target-rad);t<Math.min(dur-.03,target+rad);t+=.025){let e=energy[Math.min(energy.length-1,Math.floor(t*sr/step))]||0;let s=e+Math.abs(t-target)*.008;if(s<score){score=s;best=t}}
   bounds.push(best);prev=best;
  }
  bounds.push(dur);return bounds.slice(0,-1).map((t,i)=>[+t.toFixed(2),+bounds[i+1].toFixed(2)]);
 }finally{await ctx.close()}
}
async function saveAudio(){
 const file=$('#audioFile')?.files[0],lang=$('#audioLang').value,tf=$('#timeFile').files[0],gs=groups(),k=key()+':'+lang;
 if(!file){toast('낭독 파일을 선택하세요.');return}
 const texts=gs.map(g=>(g.lines[lang]||[]).join(' '));
 const btn=$('[data-action="saveAudio"]');btn.disabled=true;btn.textContent='분석 중…';
 try{
  let times,method='provided';
  if(tf)times=JSON.parse(await tf.text());
  else{
   try{times=await alignUploadedAudio(file,texts,lang);method='speech'}
   catch(e){throw Error('문장 경계를 확인하지 못했습니다. 시간 정보 JSON을 연결해 주세요. '+e.message)}
  }
  if(!Array.isArray(times)||times.length!==gs.length||times.some(t=>!Array.isArray(t)||t.length!==2||!t.every(Number.isFinite)||t[0]<0||t[1]<=t[0]))throw Error('시간 정보는 문장 묶음 수와 일치하는 유효한 [시작, 종료] 배열이어야 합니다.');
  await audioStore('put',k,{blob:file,times,name:file.name,estimated:method==='estimated',alignment:method});toast('음성과 구간 정보를 저장했습니다.');closeDialog();render();
 }catch(e){toast('저장 실패 · '+e.message);btn.disabled=false;btn.textContent='분석하고 저장'}
}
async function editAudio(){
 let l=$('#audioLang').value,k=key()+':'+l,f=await audioStore('get',k);
 if(!f){toast('저장된 음성이 없습니다.');return}
 let gs=groups();if(f.markers){f.times=gs.map(g=>officialRange(f,g,l)||[0,0]);}
 dialog(dlgHead('재생 구간 편집')+'<p class="note">'+esc(f.name)+' · '+(f.estimated?'자동 추정값은 직접 검토하세요.':f.alignment==='speech'?'기기 내 음성 인식으로 맞춘 시간':'저장된 시간 정보')+'</p>'+f.times.map((t,i)=>'<div class="sentence"><b>묶음 '+(i+1)+'</b><p class="note">'+esc((gs[i]?.lines[l]||[]).join(' '))+'</p><div class="grid2"><label class="field">시작 (초)<input class="timeStart" type="number" min="0" step=".01" value="'+t[0]+'"></label><label class="field">종료 (초)<input class="timeEnd" type="number" min="0" step=".01" value="'+t[1]+'"></label></div></div>').join('')+'<button class="primary full" data-action="saveTimes" data-key="'+esc(k)+'">시간 저장</button><button class="secondary full" data-action="deleteAudio" data-key="'+esc(k)+'">음성 삭제</button>');
}
async function syncData(kind,y,w,languages=order(),silent=false){
 if(state.syncing)return false;state.syncing=true;render();
 try{
  let r=await fetch('/knowledge-helper/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,year:y,week:w,languages})}),d=await r.json();if(!r.ok)throw Error(d.error||'연결 실패');
  let k=key(kind,y,w),old=cache[k];cache[k]={...d,results:{...(old?.results||{}),...d.results}};save();saveCache();render();
  let audioErrors=[];
  for(let l of languages){let info=d.results[l]?.audio;if(window.pagesAudioLinks)continue;if(info){try{await downloadNarration(kind,y,w,l,info);if(state.libAudio)state.libAudio[k+':'+l]=true}catch{audioErrors.push(names[l])}}}
  if(!silent){if(audioErrors.length)toast('본문 저장 완료 · 낭독 다운로드 실패 '+audioErrors.join(', '));else toast(d.errors?.length?'일부 언어만 저장했습니다.':'공식 자료를 저장했습니다.')}
  return !d.errors?.length&&!audioErrors.length;
 }catch(e){if(!silent)toast('자료를 가져오지 못했습니다. '+e.message);return false}
 finally{state.syncing=false;if(state.page==='library'&&!state.bulk?.running)await refreshLibraryStatus();render()}
}
async function refreshPublishedMeetings(){
 if(state.bulk?.running||state.syncing)return;
 let b=state.bulk={running:true,stop:false,message:'공개 사이트 자료 확인 중…'};
 render();let count=0;
 try{
  const langs=order();let y=now.year,w=now.week;
  for(let i=0;i<8&&!b.stop;i++){
   b.message=weekLabel(y,w)+' · 공개 사이트 확인 중';render();
   let r=await fetch('/knowledge-helper/api/availability',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year:y,week:w,languages:langs})});
   if(!r.ok){let next=shiftWeek(y,w,1);y=next.year;w=next.week;continue}
   let d=await r.json();
   for(let kind of ['weekday','weekend']){
    let available=langs.filter(l=>d.available?.[l]?.includes(kind));
    if(available.length&&await syncData(kind,y,w,available,true))count++;
   }
   let next=shiftWeek(y,w,1);y=next.year;w=next.week;
  }
  b.message='공개 사이트 자료 확인 완료 · '+count+'개 집회 주차 반영. 새 원문은 매일 자동 갱신됩니다.';
 }catch(e){b.message='공개 자료 확인 실패 · '+e.message}
 finally{b.running=false;render()}
}
async function bulkImport(){
 if(window.pagesAudioLinks)return refreshPublishedMeetings();
 if(state.bulk?.running||state.syncing)return;
 let b=state.bulk={running:true,stop:false,message:'공개 주차 확인 중…'},langs=order(),y=now.year,w=now.week,empty=0,saved=0,failed=0,checked=0;
 render();
 try{
  while(!b.stop&&empty<3&&checked<260){
   b.message=weekLabel(y,w)+' · 공개 자료 확인 중 · 확인 '+checked+'주';render();
   let r=await fetch('/knowledge-helper/api/availability',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({year:y,week:w,languages:langs})}),d=await r.json();
   if(!r.ok||d.errors?.length)throw Error(d.error||d.errors.join(' / ')||'공식 연결 실패');
   let any=false;
   for(let kind of ['weekday','weekend']){
    let available=langs.filter(l=>d.available[l]?.includes(kind));if(!available.length)continue;any=true;
    let k=key(kind,y,w),missing=[];
    for(let l of available){let v=cache[k]?.results?.[l];if(!v||(v.audio&&!await audioExists(k+':'+l)))missing.push(l)}
    if(missing.length){
     b.message=weekLabel(y,w)+' · '+(kind==='weekday'?'평일':'주말')+' 저장 중 · '+missing.map(l=>names[l]).join(', ');render();
     if(await syncData(kind,y,w,missing,true))saved++;else failed++;
    }
    if(b.stop)break;
   }
   empty=any?0:empty+1;checked++;
   let next=shiftWeek(y,w,1);y=next.year;w=next.week;
   if(!b.stop)await new Promise(r=>setTimeout(r,250));
  }
  b.message=(b.stop?'중지됨':checked>=260?'확인 한도에 도달했습니다':'새로 올라온 자료 확인 완료')+' · 새로 저장 '+saved+'개 집회 주차'+(failed?' · 실패 '+failed+'개':'');
 }catch(e){b.message='연결 중단 · '+e.message+' · 저장된 자료는 유지됩니다.'}
 finally{b.running=false;await refreshLibraryStatus();render()}
}
async function loadBible(book,chapter){
 if(!Number.isInteger(chapter)||chapter<1||chapter>150){toast('장 번호를 확인하세요.');return}
 const k='bible:'+book+':'+chapter;state.bBook=book;state.bChapter=chapter;state.bibleError='';
 if(cache[k]?.editions&&order().every(l=>cache[k].results[l]&&(prefs.bibleVersions?.[l]?cache[k].editions[l]?.code===prefs.bibleVersions[l]:cache[k].editions[l]?.code==='nwtsty'||!['ko','en','ru','es','fr','ja','zh','zht'].includes(l)))){state.bibleData=cache[k];render();await prepareBibleAudio(book,chapter,cache[k]);return}
 toast('공식 성경 자료를 가져옵니다.');
 try{
  let r=await fetch('/knowledge-helper/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book,chapter,languages:order(),versions:prefs.bibleVersions||{}})}),d=await r.json();if(!r.ok)throw Error(d.error);
  cache[k]=d;save();saveCache();if(state.bBook!==book||state.bChapter!==chapter)return;state.bibleData=d;render();await prepareBibleAudio(book,chapter,d);
 }catch(e){if(state.bBook!==book||state.bChapter!==chapter)return;state.bibleData=cache[k]||null;state.bibleError=e.message||'연결 실패';render();toast('성경 연결 실패 · '+state.bibleError)}
}
function bibleListen(l){
 const k='bible:'+state.bBook+':'+state.bChapter;
 dialog(dlgHead('성경 낭독')+'<p class="muted">공식 낭독 음성을 오프라인에서 들으려면 해당 장의 음성 파일을 연결하세요.</p><button class="secondary full" data-action="bibleFile" data-lang="'+l+'">장 낭독 파일 연결</button><label class="field">시작 초<input id="bStart" type="number" min="0" step=".1" value="0"></label><label class="field">종료 초<input id="bEnd" type="number" min="0" step=".1" placeholder="장 끝까지"></label><button class="primary full" data-action="playBibleFile" data-lang="'+l+'">구간 재생</button><p class="note">장 파일은 구절별 시간이 자동 확인되지 않습니다. 구절 시작과 종료 시간을 입력할 수 있습니다.</p>');
}
function importVerseAudio(verse,lang){
 let book=state.bBook,chapter=state.bChapter,input=document.createElement('input');
 input.type='file';input.accept='audio/*,.mp3,.m4a,.wav,.ogg';
 input.onchange=async()=>{let file=input.files[0];if(!file)return;
  try{await audioStore('put','bible-clip:'+book+':'+chapter+':'+verse+':'+lang,{blob:file,name:file.name});toast('이 구절의 오디오 파일을 저장했습니다.')}
  catch(e){toast('오디오 저장 실패 · '+e.message)}
 };input.click();
}
async function bibleFile(l){
 let input=document.createElement('input');input.type='file';input.accept='audio/*';input.onchange=async()=>{
  let f=input.files[0];if(!f)return;
  try{
   toast('장 낭독 구간을 추정합니다.');
   let verses=state.bibleData?.results[l];if(!verses?.length)throw Error('장 본문을 먼저 여세요.');
   let times=await estimateTimes(f,verses.map(v=>v.text));await audioStore('put','bible:'+state.bBook+':'+state.bChapter+':'+l,{blob:f,times,name:f.name,estimated:true});closeDialog();toast('장 음성을 저장했습니다. 구간은 추정값입니다.');
  }catch(e){toast(e.message)}
 };input.click();
}
async function playBibleFile(l,verse){
 let f=await audioStore('get','bible:'+state.bBook+':'+state.bChapter+':'+l);
 if(!f){toast('먼저 장 낭독 파일을 연결하세요.');return}
 stop();let a=new Audio(f.src||URL.createObjectURL(f.blob));player=a;a.playbackRate=prefs.rate;
 let vs=state.bibleData?.results[l]||[],idx=vs.findIndex(v=>v.num===verse),range=idx>=0?f.times[idx]:null;
 let start=range?.[0]??Number($('#bStart')?.value||0),end=range?.[1]??Number($('#bEnd')?.value||Infinity);
 a.currentTime=start;if(Number.isFinite(end))trackNarrationUnderline(a,start,end,()=>bibleNarrationText(verse,l),()=>playBibleFile(l,verse));else beginNarration(null,l,null,()=>playBibleFile(l,verse));const finish=()=>{a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null};
 a.ontimeupdate=()=>{if(a.currentTime>=end)finish()};a.onended=finish;try{await a.play()}catch(e){toast(e.message);finish()}
}
function importDict(){
 const inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';
 inp.onchange=async()=>{try{
  let rows=JSON.parse(await inp.files[0].text());
  if(!Array.isArray(rows)||!rows.every(x=>Array.isArray(x)&&x.length>=4&&names[x[1]]&&x.slice(0,4).every(v=>typeof v==='string')))throw Error('형식이 올바르지 않습니다.');
  customDict=[...rows,...customDict];save();render();toast(rows.length+'개 단어를 가져왔습니다.');
 }catch(e){toast(e.message)}};inp.click();
}
function dictionaryHelp(){dialog(dlgHead('사전 자료 가져오기')+'<p>사용 권한이 있는 사전 JSON 파일을 선택하세요.</p><pre style="white-space:pre-wrap">[["word","en","명사","뜻","한국어 대응","러시아어 대응"]]</pre><button class="primary full" data-action="importDict">파일 선택</button>')}
function occurrenceDialog(w,l){
 let gs=groups(),hits=gs.map((g,i)=>({i,text:(g.lines[l]||[]).join(' ')})).filter(x=>norm(x.text).includes(norm(w)));
 let head=dlgHead('같은 표현 · '+w),body='<p class="note">현재 집회에서 '+hits.length+'개 문장 묶음을 찾았습니다.</p>'+hits.map(x=>'<div class="resultrow"><span>'+esc(x.text.slice(0,90))+'</span><button class="smallbtn" data-action="jump" data-n="'+x.i+'">이동</button></div>').join('');
 if($('#wordLayer'))wordDialog(head.replace('data-action="close"','data-action="closeWord"')+body,{x:innerWidth/2,y:Math.max(15,innerHeight/2-180)});
 else dialog(head+body);
}
async function openRef(book,chapter,verse){
 stop();closeDialog();state.page='bible';await loadBible(book,chapter);
 if(state.bibleData){let el=document.getElementById('verse-'+verse);el?.scrollIntoView({block:'center'});el?.classList.add('playing')}
}
function toggleRef(row){
 if(!row)return;let open=row.classList.toggle('expanded'),extra=row.querySelector('.ref-extra'),btn=row.querySelector('.foldtoggle');
 if(extra)extra.hidden=!open;if(btn){btn.setAttribute('aria-expanded',String(open));btn.textContent=open?'⌃ 접기':'⌄ 언어 보기'}
}
document.addEventListener('click',e=>{
 let base=e.target.closest('.header-base');
 if(base&&e.target.closest('[data-action="word"]')&&base.getAttribute('aria-expanded')==='false'&&!window.getSelection()?.toString()){
  e.preventDefault();e.stopImmediatePropagation();if(base.dataset.action==='readingChapter'){state.page='bible';openBibleChapter(Number(base.dataset.book),Number(base.dataset.n))}else if(base.classList.contains('section-base'))toggleSection(Number(base.dataset.n));else if(base.dataset.action==='dailyFold'){state.dailyExpanded=Number(base.dataset.n);render()}else toggleHeader(base.dataset.field);
 }
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('#app .catalog-reader')&&catalogView.reader)state.pubView=catalogView.reader;
 let base=e.target.closest('.foldbase');if(!base||e.target.closest('.reference')||e.target.closest('button[data-action]')||window.getSelection()?.toString())return;
 if(base.dataset.foldKind==='ref'){
  if(e.target.closest('[data-action="word"]'))return;
  if(!base.closest('.ref-fold').classList.contains('expanded')){e.preventDefault();e.stopImmediatePropagation();toggleRef(base.closest('.ref-fold'))}
  else if(!e.target.closest('[data-action]')){e.preventDefault();e.stopImmediatePropagation();toggleRef(base.closest('.ref-fold'))}
  return;
 }
 if(base.dataset.foldKind==='pub'){
  let bi=Number(base.dataset.bi),si=Number(base.dataset.si),open=state.pubView?.expanded===bi+'-'+si;
  if(!open){e.preventDefault();e.stopImmediatePropagation();togglePublicationSentence(bi,si)}
  else if(!e.target.closest('[data-action="word"]')){e.preventDefault();e.stopImmediatePropagation();togglePublicationSentence(bi,si)}
  return;
 }
 let id=Number(base.dataset.foldId),isBible=base.dataset.foldKind==='bible',open=isBible?state.expandedBible===id:state.expandedMeeting===id;
 if(!open){e.preventDefault();e.stopImmediatePropagation();isBible?toggleVerse(id):toggleMeeting(id)}
 else if(!e.target.closest('[data-action="word"]')){e.preventDefault();e.stopImmediatePropagation();isBible?toggleVerse(id):toggleMeeting(id)}
},true);
document.addEventListener('click',async e=>{
 let el=e.target.closest('[data-action]');if(!el){if(e.target.id==='wordLayer')closeWord();else if(e.target.classList.contains('overlay'))closeDialog();return}
 let a=el.dataset.action,n=Number(el.dataset.n||0),i=Number(el.dataset.i||0),l=el.dataset.lang,w=el.dataset.word;
 try{
 switch(a){
 case 'reloadWeekendReview':await ensureWeekendReview(true);break;
 case 'stopPlayback':stop();render();break;
 case 'catalogLanguage':catalogView.lang=l;catalogView.labels=[];catalogView.path=[];catalogView.urls=[];catalogView.parentUrl='';await loadCatalog();window.scrollTo(0,0);break;
 case 'catalogOpen':{
  const c=catalogView,i=Number(el.dataset.index),card=c.data.cards[i];
  const verse=card.url?.match(/\/wol\/b\/[^/]+\/[^/]+\/[^/]+\/(\d+)\/(\d+)$/);
  if(verse){state.page='bible';await openBibleChapter(+verse[1],+verse[2]);break}
  c.parentUrl=card.url||'';c.urls.push(c.parentUrl);c.labels.push(card.title);c.path.push(i);
  await loadCatalog();animatePublicationsNavigation();window.scrollTo(0,0);break;
 }
 case 'catalogBack':{
  const c=catalogView,depth=Number(el.dataset.depth);
  c.labels.length=depth;c.path.length=depth;c.urls.length=depth;c.parentUrl=c.urls.at(-1)||'';
  await loadCatalog();animatePublicationsNavigation(true);window.scrollTo(0,0);break;
 }
 case 'catalogRetry':await loadCatalog();break;
 
 case 'navPlayback':if(narrationActive||state.playing||bibleSequence||alignmentBusy){stop();render()}else if(narrationLast){let last=narrationLast;stop();if(last.replay)await last.replay();else speakNarration(last.text,last.l)}else if(['weekday','weekend'].includes(state.page)){await playFrom(positions[key()]||0)}break;
 case 'reviewTab':state.reviewTab=el.dataset.id;render();break;
 case 'exprMode':state.exprMode=el.dataset.id;render();break;
 case 'exprSave':{let row=expressionRows(el.dataset.mode,l)[i];if(row){toggleStudySave(row.word,l,row.context);render()}break}
 case 'studySave':toggleStudySave(w,l,study.clicks[studyId(w,l)]?.context);el.textContent=study.saved[studyId(w,l)]?'저장 해제':'표현 저장';break;
 case 'theoImport':await importTheocratic();break;
 case 'theoStop':if(theoImport)theoImport.stop=true;break;
 case 'theoKind':state.theoKind=el.dataset.id;state.theoSelected=null;state.theoReveal=false;state.theoPageNo=0;render();break;
 case 'theoMode':state.theoMode=el.dataset.id;state.theoSelected=null;state.theoReveal=false;render();break;
 case 'theoSelect':state.theoSelected=state.theoSelected===el.dataset.key?null:el.dataset.key;render();break;
 case 'theoReveal':state.theoSelected=el.dataset.key;state.theoReveal=true;render();break;
 case 'theoGrade':gradeTheo(el.dataset.key,el.dataset.id==='known');break;
 case 'theoPage':state.theoPageNo=Math.max(0,(state.theoPageNo||0)+n);state.theoSelected=null;render();break;
 case 'theoFetchDetail':await fetchTheoDetail(el.dataset.key);break;
 case 'home':stop();closeDialog();state.page='home';state.dailyDate=localDateString(new Date());state.dailyExpanded=null;render();window.scrollTo({top:0,left:0,behavior:'instant'});loadDaily();break;
 case 'dailyShift':{let d=new Date(state.dailyDate+'T12:00:00');d.setDate(d.getDate()+n);state.dailyDate=localDateString(d);state.dailyExpanded=null;render();alignDateChange();loadDaily();break}
 case 'dailyToggle':state.dailyOpen=!state.dailyOpen;render();break;
 case 'dailyRetry':loadDaily(true);break;
 case 'dailyToday':state.dailyDate=localDateString(new Date());state.dailyExpanded=null;render();alignDateChange();loadDaily();break;
 case 'dailyFold':state.dailyExpanded=state.dailyExpanded===n?null:n;render();break;
 case 'illustrationListen':{let line=el.parentElement.querySelector('[data-text-lang]'),text=el.dataset.description||line?.textContent;if(text){stop();speakNarration(text,l,null,()=>line)}break}
 case 'dailyLineListen':{let text=state.dailyUnits?.[n]?.[l];if(text){stop();speakNarration(text,l)}break}
 case 'dailyListen':{let item=dailyData()[l];if(item){stop();speakNarration(item.theme+' '+item.paragraphs.join(' '),l)}break}
 case 'resetGlass':prefs.glassCustom={};save();render();break;
 case 'nav':weekdayNavSelection=null;stop();closeDialog();state.expandedMeeting=null;state.expandedHeader=null;state.expandedSection=null;state.expandedBible=null;state.page=el.dataset.id;if(state.page==='dict'){state.page='quiz';state.reviewTab='dict'}if(state.page==='bible')state.bibleNav='books';if(['library','settings'].includes(state.page))refreshLibraryStatus();if(state.page==='publications'){
  Object.assign(catalogView,{path:[],urls:[],labels:[],parentUrl:'',reader:null});
  loadCatalog();
 }if(state.page==='quiz')await Promise.all(recent.map(x=>ensureWord(x.word,x.lang)));state.selected=null;if(state.page==='quiz')state.quiz=null;render();if(state.page==='bible')animateBibleNavigation();if(state.page==='publications')animatePublicationsNavigation();window.scrollTo(0,0);if(['weekday','weekend'].includes(state.page))autoLoad(state.page,state.year,state.week);break;
 case 'currentWeek':{
  weekdayNavSelection=null;stop();state.expandedHeader=null;state.expandedSection=null;state.expandedMeeting=null;state.selected=null;
  Object.assign(state,isoWeek());render();alignDateChange();autoLoad(state.page,state.year,state.week);break;
 }
 case 'week':weekdayNavSelection=null;stop();state.expandedHeader=null;state.expandedSection=null;state.expandedMeeting=null;state.selected=null;Object.assign(state,shiftWeek(state.year,state.week,n));render();alignDateChange();autoLoad(state.page,state.year,state.week);break;
 case 'sync':await syncData(state.page,state.year,state.week);break;
 case 'bulk':await bulkImport();break;
 case 'stopBulk':if(state.bulk){state.bulk.stop=true;state.bulk.message='현재 주차 저장 후 중지합니다.';render()}break;
 case 'librarySync':{let v=$('#syncWeek').value.match(/^(\d{4})-W(\d{2})$/);if(!v){toast('주차를 선택하세요.');break}await syncData($('#syncKind').value,Number(v[1]),Number(v[2]));break}
 case 'openCache':{let [p,y,ww]=el.dataset.id.split(':');stop();state.page=p;state.year=+y;state.week=+ww;render();window.scrollTo(0,0);break}
 case 'deleteCache':if(confirm('저장된 본문을 삭제할까요?')){delete cache[el.dataset.id];save();saveCache();render()}break;
 case 'play':if(state.playing){stop();render()}else await playFrom(positions[key()]||0);break;
 case 'step':{stop();let p=Math.max(0,Math.min(groups().length-1,(state.playing?state.seqIndex:positions[key()]||0)+n));positions[key()]=p;save();render();document.getElementById('sentence-'+p)?.scrollIntoView({block:'nearest'});break}
 case 'startAt':await playFrom(n);break;
 case 'paragraph':{let ix=groups().findIndex(g=>g.id===el.dataset.id);if(ix>=0)await playFrom(ix);break}
 case 'word':if(state.page==='quiz'&&!narrationActive){stop();speakLocal(w,l)}await wordPopup(w,l,{x:e.clientX,y:e.clientY},sourceContext(el,l));break;
 case 'close':closeDialog();break;
 case 'closeWord':closeWord();break;
 case 'previewVoice':stop();speakNarration(voiceSamples[l]||names[l],l);break;
 case 'pronounce':stop();if(!speakNarration(w,l))toast('오프라인 발음 음성이 필요합니다.');break;
 case 'findOccurrences':occurrenceDialog(w,l);break;
 case 'jump':closeDialog();document.getElementById('sentence-'+n)?.scrollIntoView({block:'center',behavior:'smooth'});break;
 case 'audio':stop();render();audioDialog();break;
 case 'saveAudio':await saveAudio();break;
 case 'editAudio':await editAudio();break;
 case 'saveTimes':{
  let k=el.dataset.key,f=await audioStore('get',k),s=[...document.querySelectorAll('.timeStart')],t=[...document.querySelectorAll('.timeEnd')];
  let times=s.map((v,j)=>[Number(v.value),Number(t[j].value)]);
  if(times.some(v=>!v.every(Number.isFinite)||v[0]<0||v[1]<=v[0])){toast('시작과 종료 시간을 확인하세요.');break}
  await audioStore('put',k,{...f,times,estimated:false,alignment:'manual'});closeDialog();toast('시간 정보를 저장했습니다.');break}
 case 'deleteAudio':if(confirm('저장된 음성을 삭제할까요?')){await audioStore('delete',el.dataset.key);closeDialog();toast('음성을 삭제했습니다.')}break;
 case 'moveLang':{let j=i+n;if(j>=0&&j<prefs.learn.length){[prefs.learn[i],prefs.learn[j]]=[prefs.learn[j],prefs.learn[i]];save();render()}break}
 case 'removeLang':prefs.learn.splice(i,1);save();render();break;
 case 'addLang':{let v=$('#addLanguage').value;if(catalogById.get(v)?.isSignLanguage){prefs.signLangs=[...new Set([...(prefs.signLangs||[]),v])];save();render();break}if(v&&names[v]&&!order().includes(v)){prefs.learn.push(v);save();render()}break}
 case 'openSignBible':stop();state.signLang=el.dataset.id;state.signOpen=true;state.page='bible';state.bibleNav='books';render();window.scrollTo(0,0);break;
 case 'removeSign':prefs.signLangs=(prefs.signLangs||[]).filter(x=>x!==el.dataset.id);save();render();break;
 case 'signPlay':await openSignVideo(false);break;
 case 'signSave':await openSignVideo(true);break;
 case 'illustration':toggleIllustration(el);break;
 case 'exportAnswers':exportAnswers();break;
 case 'importAnswers':importAnswers();break;
 case 'restoreAnswers':restoreAnswers(el.dataset.mode);break;
 case 'importDict':importDict();break;
 case 'dictHelp':dictionaryHelp();break;
 case 'newQuiz':state.quiz=null;render();break;
 case 'answer':if(state.quiz.answer==null){state.quiz.answer=i;let q=state.quiz;if(q.items[q.i].choices[i]===q.items[q.i].meaning)q.score++;render()}break;
 case 'nextQuiz':state.quiz.i++;state.quiz.answer=null;render();break;
 case 'toggleRef':toggleRef(el.closest('.ref-fold'));break;
 case 'copyMeeting':case 'saveMeeting':await exportMeeting(el,n,a==='saveMeeting');break;
 case 'toggleHeader':toggleHeader(el.dataset.field);break;
 case 'readingChapter':state.page='bible';await openBibleChapter(Number(el.dataset.book),n);break;
 case 'toggleSection':toggleSection(n);break;
 case 'sectionListen':await playMeetingHeading(n,l);break
 case 'headerListen':await playMeetingHeader(el.dataset.field,l);break;
 case 'toggleSentence':toggleMeeting(n);break;
 case 'toggleVerse':toggleVerse(n);break;
 case 'bibleBook':turnBiblePage(()=>{state.bibleChoice=n;state.bibleNav='chapters';render();window.scrollTo(0,0)});break;
 case 'bibleBooks':turnBiblePage(()=>{state.bibleNav='books';state.expandedBible=null;render();window.scrollTo(0,0)},true);break;
 case 'bibleChapters':turnBiblePage(()=>{state.bibleChoice=state.bBook||state.bibleChoice||1;state.bibleNav='chapters';state.expandedBible=null;render();window.scrollTo(0,0)},true);break;
 case 'bibleSequence':if(bibleSequence){stop();render()}else await playBibleSequence();break;
 case 'bibleRetry':state.bibleLoading=true;render();await loadBible(state.bBook,state.bChapter);state.bibleLoading=false;render();break;
 case 'bibleChapter':await openBibleChapter(state.bibleChoice||1,n);break;
 case 'bibleAdjacent':{
  let direction=Number(el.dataset.direction),target=adjacentBibleChapter(state.bBook,state.bChapter,direction);
  if(target)await openBibleChapter(target.book,target.chapter,direction<0);
  break;
 }
 case 'bibleVersions':await openBibleVersions(l);break;
 case 'bibleSelectVersion':{
  bibleVersionOpen=null;state.bibleSign=null;state.bibleLang=l;state.expandedBible=null;
  await changeBibleVersion(l,el.dataset.version);render();
  if(state.page==='bible'&&state.bibleNav==='read'&&!state.bibleData?.results?.[l])await loadBible(state.bBook,state.bChapter);
  break;
 }
 case 'bibleSelectSign':state.bibleSign=l;bibleVersionOpen=null;render();break;
 case 'bibleChapterSign':await playChapterSign(el.dataset.lang,false);break;
 case 'bibleSaveSign':await playChapterSign(el.dataset.lang,true);break;
 case 'bibleLang':state.bibleLang=l;state.expandedBible=null;render();if(state.bibleNav==='read'&&!state.bibleData?.results[l])await loadBible(state.bBook,state.bChapter);break;
 case 'bibleLoad':state.expandedBible=null;await loadBible(Number($('#bBook').value),Number($('#bChapter').value));break;
 case 'meetingListenMode':if(el.dataset.mode==='all')await playFrom(n);else await playMeetingSentence(n,prefs.native);break;
 case 'verseListenMode':await playVerseLanguages(n,el.dataset.mode==='native'?[prefs.native]:order());break;
 case 'sentenceListen':if(el.dataset.kind==='bible')await playRefAudio(state.bBook,state.bChapter,n,l);else await playMeetingSentence(n,l);markSentenceTts(el.dataset.kind,n,l);break;
 case 'bibleAudio':await playRefAudio(state.bBook,state.bChapter,Number(el.dataset.verse),l);break;
 case 'bibleFile':await bibleFile(l);break;
 case 'importVerseAudio':importVerseAudio(n,l);break;
 case 'importChapterAudio':await connectRefAudio(state.bBook,state.bChapter,l);break;
 case 'playBibleFile':await playBibleFile(l,0);break;
 case 'retryBibleRef':await refPopup(Number(el.dataset.book),Number(el.dataset.chapter),el.dataset.verses.split(',').map(Number),l);break;
 case 'bibleRef':await refPopup(Number(el.dataset.book),Number(el.dataset.chapter),(el.dataset.verses||el.dataset.verse).split(',').map(Number),l);break;
 case 'publication':await publicationPopup(el.dataset.label,l);break;
 case 'dailyPub':await dailyPublicationPopup(l,Number(el.dataset.refIndex));break;
 case 'printStudy':window.print();break;
 case 'expandPublication':{let box=$('#overlay .dialog');box?.classList.toggle('publication-full');el.setAttribute('aria-pressed',String(box?.classList.contains('publication-full')));el.textContent=box?.classList.contains('publication-full')?'창으로 보기':'전체 화면';break}
 case 'togglePub':togglePublicationSentence(Number(el.dataset.bi),Number(el.dataset.si));break;
 case 'publicationImage':await togglePublicationImage(el);break;
 case 'pubListen':await playPublicationSentence(Number(el.dataset.bi),Number(el.dataset.si),l);break;
 case 'refPlay':await playRefAudio(Number(el.dataset.book),Number(el.dataset.chapter),Number(el.dataset.verse),l);break;
 case 'refFile':await connectRefAudio(Number(el.dataset.book),Number(el.dataset.chapter),l);break;
 case 'phrase':await wordPopup(w,l,{x:e.clientX,y:e.clientY});$('#selectionTool')?.remove();break;
 }
 }catch(err){toast('작업을 완료하지 못했습니다. '+err.message)}
});
document.addEventListener('change',e=>{
 let el=e.target;
 if(el.dataset.glossPref){prefs.gloss={...(prefs.gloss||{}),[el.dataset.glossPref]:el.checked};save();render()}
 else if(el.dataset.voice){prefs.voices={...(prefs.voices||{}),[el.dataset.voice]:el.value};save()}
 else if(el.dataset.ttsRate){prefs.ttsRates={...(prefs.ttsRates||{}),[el.dataset.ttsRate]:Number(el.value)};save()}
 else if(el.dataset.ttsPitch){prefs.ttsPitches={...(prefs.ttsPitches||{}),[el.dataset.ttsPitch]:Number(el.value)};save()}
 else if(el.id==='theoGroup'){state.theoGroup=el.value;state.theoPageNo=0;state.theoSelected=null;render()}
 else if(el.id==='theoSort'){state.theoSort=el.value;state.theoPageNo=0;state.theoSelected=null;render()}
 else if(el.id==='exprLang'){state.exprLang=el.value;render()}
 else if(el.id==='exprKind'){state.exprKind=el.value;render()}
 else if(el.id==='native'){let old=prefs.native;prefs.native=el.value;prefs.learn=[...new Set([...(prefs.learn.includes(el.value)?[old]:[]),...prefs.learn])].filter(l=>l!==prefs.native);save();render()}
 else if(el.id==='ruStressColor'){prefs.ruStressColor=el.value;save();render()}
 else if(el.id==='fontSize'){prefs.size=Number(el.value);save();render()}
 else if(el.id==='rate'){prefs.rate=Number(el.value);save()}
 else if(el.id==='gap'){prefs.gap=Math.min(5,Math.max(0,Number(el.value)||0));save()}
 else if(el.id==='homeAlign'){prefs.homeAlign=el.value;save();render()}
 else if(el.id==='glassMode'){prefs.glassMode=el.value;save();render()}
 else if(el.id==='glassStyle'){prefs.glassStyle=el.value;prefs.glassCustom={};save();render()}
 else if(el.dataset.pref){prefs[el.dataset.pref]=el.checked;save();render()}
});
let searchTimer;
document.addEventListener('input',e=>{
 if(e.target.id==='theoQuery'){
  state.theoQuery=e.target.value;state.theoPageNo=0;state.theoSelected=null;let el=$('#theoRows');if(el)el.innerHTML=theoRows();return
 }
 if(e.target.dataset.answer){let answers=read('mr-answers',{});answers[e.target.dataset.answer]=e.target.value;localStorage.setItem('mr-answers',JSON.stringify(answers));return}
 if(e.target.id==='dictSearch'){
 state.dictQuery=e.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(async()=>{
  let q=state.dictQuery;if(q.trim())await Promise.all(['ko','en','ru','zh','zht'].map(l=>ensureWord(q.trim(),l)));
  if($('#dictResults'))$('#dictResults').innerHTML=dictResults(q);
 },180);
}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#wordLayer'))closeWord();else closeDialog()};if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role="button"][data-action]')){e.preventDefault();e.target.click()}});
const booksEn=['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth','1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther','Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations','Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi','Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'];
const booksRu=['Бытие','Исход','Левит','Числа','Второзаконие','Иисус Навин','Судьи','Руфь','1 Самуила','2 Самуила','1 Царей','2 Царей','1 Летопись','2 Летопись','Ездра','Неемия','Эсфирь','Иов','Псалмы','Притчи','Экклезиаст','Песнь песней','Исаия','Иеремия','Плач Иеремии','Иезекииль','Даниил','Осия','Иоиль','Амос','Авдий','Иона','Михей','Наум','Аввакум','Софония','Аггей','Захария','Малахия','Матфея','Марка','Луки','Иоанна','Деяния','Римлянам','1 Коринфянам','2 Коринфянам','Галатам','Эфесянам','Филиппийцам','Колоссянам','1 Фессалоникийцам','2 Фессалоникийцам','1 Тимофею','2 Тимофею','Титу','Филимону','Евреям','Иакова','1 Петра','2 Петра','1 Иоанна','2 Иоанна','3 Иоанна','Иуды','Откровение'];
function reEscape(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
const bookMap=new Map();[bibleBooks,booksEn,booksRu,...Object.values(extraBibleNames)].forEach(list=>list.forEach((b,i)=>bookMap.set(b.toLowerCase(),i+1)));
const koShort='창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계'.split(' ');
koShort.forEach((b,i)=>bookMap.set(b,i+1));
const enShort='Ge Ex Le Nu De Jos Jg Ru 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Ne Es Job Ps Pr Ec Ca Isa Jer La Eze Da Ho Joe Am Ob Jon Mic Na Hab Zep Hag Zec Mal Mt Mr Lu Joh Ac Ro 1Co 2Co Ga Eph Php Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jas 1Pe 2Pe 1Jo 2Jo 3Jo Jude Re'.split(' ');
enShort.forEach((b,i)=>{if(!bookMap.has(b.toLowerCase()))bookMap.set(b.toLowerCase(),i+1)});
const moreEn={'Gen':1,'Exod':2,'Lev':3,'Num':4,'Deut':5,'Josh':6,'Judg':7,'Ruth':8,'1 Sam':9,'2 Sam':10,'1 Kings':11,'2 Kings':12,'Ezek':26,'Dan':27,'Matt':40,'Mark':41,'Luke':42,'John':43,'Acts':44,'Rom':45,'Rev':66};
Object.entries(moreEn).forEach(([b,i])=>bookMap.set(b.toLowerCase(),i));
const moreRu={'Быт':1,'Исх':2,'Лев':3,'Чис':4,'Втор':5,'ИсН':6,'Суд':7,'Руф':8,'Пс':19,'Пр':20,'Ис':23,'Иер':24,'Иез':26,'Дан':27,'Мф':40,'Мк':41,'Лк':42,'Ин':43,'Деян':44,'Рим':45,'Откр':66};
Object.entries(moreRu).forEach(([b,i])=>{if(!bookMap.has(b.toLowerCase()))bookMap.set(b.toLowerCase(),i)});
Object.entries({'마태':40,'마가':41,'누가':42,'요한':43,'사도':44,'로마':45,'고린도 전서':46,'고린도 후서':47,'디모데 전서':54,'디모데 후서':55,'베드로 전서':60,'베드로 후서':61,'요한 1서':62,'요한 2서':63,'요한 3서':64,'마태복음':40}).forEach(([b,i])=>bookMap.set(b,i));
const refPattern=new RegExp('('+[...bookMap.keys()].sort((a,b)=>b.length-a.length).map(reEscape).join('|')+')\\.?\\s+(\\d{1,3})\\s*:\\s*(\\d{1,3})(?!\\d)((?:\\s*[-–—]\\s*\\d{1,3}(?!\\d)|(?:\\s*,\\s*\\d{1,3}(?![\\d:]))*))','giu');
function verseNumbers(first,tail){
 let out=[Number(first)],last=Number(first);
 for(let m of String(tail||'').matchAll(/([-–—,，])\s*(\d+)/g)){
  let n=Number(m[2]);
  if(/[-–—]/.test(m[1])&&n>=last&&n<=176)for(let v=last+1;v<=n;v++)out.push(v);
  else out.push(n);
  last=n;
 }
 return [...new Set(out)].filter(n=>n>0&&n<=176);
}
function referenceSources(){
 if(state.pubView)return Object.fromEntries(Object.entries(state.pubView.docs).map(([l,d])=>[l,d.url]));
 return Object.fromEntries(Object.entries(dataset()?.results||{}).filter(([,d])=>d.url).map(([l,d])=>[l,d.url]));
}
function referenceBlocks(l){return state.pubView?.docs[l]?.blocks||dataset()?.results?.[l]?.blocks||[]}
function renderWords(t,l){
 let hits=[];
 function addBible(i,text,book,chapter,first,tail){
  let vs=verseNumbers(first,tail);
  hits.push({i,end:i+text.length,html:'<button class="reference" data-action="bibleRef" data-lang="'+l+'" data-book="'+book+'" data-chapter="'+Number(chapter)+'" data-verses="'+vs.join(',')+'">'+esc(text)+'</button>'});
 }
 function addMatch(m,book){
  addBible(m.index,m[0],book,m[2],m[3],m[4]);
  let end=m.index+m[0].length;
  // A semicolon can introduce another chapter of the same book.
  while(end<t.length){
   let next=t.slice(end).match(/^(\s*[;；]\s*)(\d{1,3})\s*:\s*(\d{1,3})((?:\s*[-–—,，]\s*\d{1,3}(?![\d:]))*)/u);
   if(!next)break;
   let text=next[0].slice(next[1].length);
   addBible(end+next[1].length,text,book,next[2],next[3],next[4]);end+=next[0].length;
  }
 }
 if(l==='zh'||l==='zht'){
  let books=extraBibleNames[l].slice().sort((a,b)=>b.length-a.length).map(reEscape).join('|');
  let pattern=new RegExp('('+books+')\\s*(\\d{1,3})\\s*:\\s*(\\d{1,3})(?!\\d)((?:\\s*[-–—,，]\\s*\\d{1,3}(?![\\d:]))*)','gu');
  for(let m of t.matchAll(pattern))addMatch(m,bookMap.get(m[1]));
 }
 for(let m of t.matchAll(refPattern))addMatch(m,bookMap.get(m[1].toLowerCase()));
 function addPub(label,i,index=null){
  if(!label||i<0)return;
  let action=index===null?'publication':'dailyPub';
  hits.push({i,end:i+label.length,html:'<button class="reference publication-ref" data-action="'+action+'" data-lang="'+l+'" data-label="'+esc(label)+'" '+(index===null?'':'data-ref-index="'+index+'"')+'>'+esc(label)+'</button>'});
 }
 if(state.page==='home'){
  (dailyData()[l]?.refs||[]).forEach((ref,index)=>{
   if(!/\/wol\/pc\//.test(ref.url||''))return;
   let label=ref.text?.trim();if(!label)return;
   let i=-1;while((i=t.indexOf(label,i+1))>=0)addPub(label,i,index);
  });
 }else if(Object.keys(referenceSources()).length){
  let refs=[...new Set(referenceBlocks(l).flatMap(b=>(b.refs||[]).map(r=>r.text)))];
  for(let label of refs){let i=-1;while((i=t.indexOf(label,i+1))>=0)addPub(label,i)}
  if(l==='ko')for(let m of t.matchAll(/「[^」]{1,20}」\s*\d+(?:[-–]\d+)?\s*(?:면|과|장|항)(?:\s*\d+(?:[-–]\d+)?\s*항)?/g))addPub(m[0],m.index);
 }
 hits.sort((a,b)=>a.i-b.i||b.end-a.end);
 let out='',last=0;for(let h of hits){if(h.i<last)continue;out+=renderPlainWords(t.slice(last,h.i),l)+h.html;last=h.end}
 return out+renderPlainWords(t.slice(last),l);
}
function officialBibleLink(book,chapter,verse,lang){
 let codes={ko:'KO',en:'E',ru:'U',zh:'CHS',zht:'CH',ja:'J',es:'S',fr:'F',de:'X',pt:'T',it:'I',ar:'A'};
 let ref=String(book).padStart(2,'0')+String(chapter).padStart(3,'0')+String(verse||1).padStart(3,'0');
 return 'https://www.jw.org/finder?bible='+ref+'&wtlocale='+(codes[lang]||'E')+'&pub=nwt';
}
function verseStudyMarkup(data,verse,preferred){
 const languages=[preferred,...order().filter(l=>l!==preferred)];
 const langs=languages.filter(l=>data[l]?.verseDetails?.[verse]||data[l]?.groups?.some(g=>g.key?.endsWith('-'+verse)));
 if(!langs.length)return '';
 const labels={footnote:'각주',marginal:'상호 참조 성구',index:'색인'};
 return langs.map(l=>{
  const detail=data[l].verseDetails?.[verse];
  if(!detail){
   const group=data[l].groups.find(g=>g.key?.endsWith('-'+verse));
   return '<div class="verse-study-language" lang="'+esc(l)+'"><b>'+esc(names[l])+'</b>'+(group?.rows||[]).map(r=>'<div class="verse-study-row">'+esc(r.text||'')+'</div>').join('')+'</div>';
  }
  return '<div class="verse-study-language" lang="'+esc(l)+'">'+(langs.length>1?'<b>'+esc(names[l])+'</b>':'')+
   Object.entries(labels).map(([kind,title])=>{
    const rows=detail[kind]||[];if(!rows.length)return '';
    const content=rows.map(row=>'<div class="verse-study-row">'+(kind==='marginal'?renderWords(row.text,l):esc(row.text))+
     (kind==='index'&&row.links?.length?'<div class="verse-study-links">'+row.links.map(a=>'<a href="'+esc(a.url)+'" target="_blank" rel="noopener">'+esc(a.text)+' ↗</a>').join(' · ')+'</div>':'')+'</div>').join('');
    return kind==='footnote'?'<h4>'+title+'</h4>'+content:'<details class="verse-study-group" open><summary>'+title+'</summary>'+content+'</details>';
   }).join('')+'</div>';
 }).join('');
}
async function fillReferenceStudy(book,chapter,verses,lang){
 try{
  const r=await fetch(new URL('pages-data/study-notes/'+book+'-'+chapter+'.json',document.baseURI));
  if(!r.ok)return;
  const data=await r.json(),host=document.getElementById('reference-study-notes');if(!host)return;
  host.innerHTML=verses.map(v=>{const content=verseStudyMarkup(data,v,lang);return content?'<section><h3>'+esc(bookNames(lang)[book-1])+' '+chapter+':'+v+'</h3>'+content+'</section>':''}).join('');
 }catch{}
}
async function refPopup(book,chapter,verses,fromLang){
 if(!Array.isArray(verses))verses=[verses];
 let k='bible:'+book+':'+chapter,d=cache[k];
 if(!d?.results||order().some(l=>!d.results[l]?.length)){
  dialog(dlgHead('성경 구절')+'<p>공식 본문을 가져오는 중입니다.</p>');
  try{
   let r=await fetch('/knowledge-helper/api/bible',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({book,chapter,languages:order(),versions:prefs.bibleVersions||{}})});
   d=await r.json();if(!r.ok||!d.results||!Object.keys(d.results).length)throw Error('본문 없음');
   if(cache[k]?.results){
    for(const prop of ['results','urls','editions','audio'])d[prop]={...cache[k][prop],...d[prop]};
   }
   cache[k]=d;saveCache();prepareBibleAudio(book,chapter,d);
  }catch(e){
   let title=(bookNames(fromLang)[book-1]||'성경')+' '+chapter+':'+verses.join(', ');
   dialog(dlgHead(title)+'<p class="muted">이 구절의 본문은 현재 웹 저장 자료에 없습니다.</p>'+
    verses.map(v=>'<p><a class="secondary" target="_blank" rel="noopener" href="'+esc(officialBibleLink(book,chapter,v,fromLang))+'">'+v+'절 공식 성경 열기 ↗</a></p>').join('')+
    '<button class="secondary" data-action="retryBibleRef" data-book="'+book+'" data-chapter="'+chapter+'" data-verses="'+verses.join(',')+'" data-lang="'+esc(fromLang)+'">다시 가져오기</button>');
   return
  }
 }
 let title=bookNames(fromLang)[book-1]+' '+chapter+':'+(verses.length>1?verses[0]+'–'+verses.at(-1):verses[0]);
 let body=verses.map(verse=>{
  let langs=order().filter(l=>d.results[l]?.some(v=>v.num===verse));if(langs.includes(fromLang))langs=[fromLang,...langs.filter(l=>l!==fromLang)];
  function line(l){let v=d.results[l].find(x=>x.num===verse);return '<div class="verse-language"><div class="verse-text">'+foldLanguageLine(v.text,l)+'</div><div class="verse-audio"><button class="language-listen" aria-label="'+esc(names[l])+' 낭독" data-action="refPlay" data-book="'+book+'" data-chapter="'+chapter+'" data-verse="'+verse+'" data-lang="'+l+'">'+icon('sound')+'</button>'+bibleEditionLabel(l,d)+'</div></div>'}
  return '<section class="ref-verse" data-verse="'+verse+'"><b class="ref-verse-num">'+verse+'절</b>'+(langs.length?'<div class="foldrow ref-fold"><button class="foldtoggle" data-action="toggleRef" aria-expanded="false">⌄ 언어 보기</button><div class="foldbase" data-fold-kind="ref">'+line(langs[0])+'</div><div class="foldextra ref-extra" hidden>'+langs.slice(1).map(line).join('')+'</div></div>':'<p class="note">절 자료 없음</p>')+'</section>';
 }).join('');
 dialog(dlgHead(title)+body+'<div id="reference-study-notes" class="reference-study-notes"></div>');
 fillReferenceStudy(book,chapter,verses,fromLang);
}
function chapterReference(label,lang){
 if(!/(?:\d+\s*장|chap\.?\s*\d+|гл\.?\s*\d+)/i.test(label))return null;
 let blocks=referenceBlocks(lang),sources=referenceSources();
 for(let i=0;i<blocks.length;i++){
  let refs=blocks[i].refs||[],j=refs.findIndex(r=>r.text.trim()===label.trim());
  if(j<0)continue;
  let out={};
  for(let l of order()){
   let other=referenceBlocks(l),r=other[i]?.refs?.[j];
   if(!r||!sources[l]||(l!==lang&&other.length!==blocks.length))continue;
   try{let url=new URL(r.href,sources[l]);if(url.hostname==='wol.jw.org'&&url.protocol==='https:')out[l]={text:r.text,url:url.href}}catch{}
  }
  return out[lang]?out:null;
 }
 return null;
}
async function openChapterReference(label,lang,sources){
 let key='chapter-ref-v2:'+sources[lang].url,stored=cache[key];
 if(!stored){
  dialog(dlgHead(label)+'<p>공식 장 본문을 가져오는 중입니다.</p>');
  $('#overlay .dialog')?.classList.add('publication-dialog','publication-full');
  try{
   let r=await fetch('/knowledge-helper/api/direct-publication',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources})});
   stored=await r.json();if(!r.ok||!stored.docs?.[lang])throw Error(stored.error||'본문을 가져오지 못했습니다.');
   cache[key]=stored;saveCache();
  }catch(e){
   dialog(dlgHead(label)+'<p class="note">'+esc(e.message)+'</p><a class="secondary" target="_blank" rel="noopener" href="'+esc(sources[lang].url)+'">공식 원문 열기 ↗</a>');return;
  }
 }
 state.pubView={...stored,lang,chapterFull:true,studyReader:/「용하」|wcg|勇/i.test(label),chapterLabel:label};renderPublication();
}
async function publicationPopup(label,lang){
 let chapter=chapterReference(label,lang);if(chapter)return openChapterReference(label,lang,chapter);
 let sources=referenceSources(),k='publication-v2:'+sources[lang]+':'+label,stored=cache[k];
 if(!stored){
  dialog(dlgHead(label)+'<p>공식 출판물 본문을 가져오는 중입니다.</p>');
  try{
   let r=await fetch('/knowledge-helper/api/publication',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources,lang,label})});stored=await r.json();if(!r.ok)throw Error(stored.error);cache[k]=stored;saveCache();
  }catch(e){dialog(dlgHead(label)+'<p class="note">'+esc(e.message)+'</p>');return}
 }
 state.pubView={...stored,lang:stored.docs[lang]?lang:Object.keys(stored.docs)[0],chapterFull:/「용하」|wcg|勇/i.test(label),studyReader:/「용하」|wcg|勇/i.test(label),chapterLabel:label};renderPublication();
}
async function dailyPublicationPopup(l,index){
 let data=dailyData(),refs=data[l]?.refs||[],ref=refs[index];if(!ref)return;
 let sources={};
 for(let lang of order()){
  let r=data[lang]?.refs||[];
  if(r.length===refs.length&&r[index]&&/\/wol\/pc\//.test(r[index].url||''))sources[lang]=r[index];
 }
 sources[l]=ref;
 let k='daily-pub:'+ref.url,stored=cache[k];
 if(!stored){
  dialog(dlgHead(ref.text)+'<p>공식 출판물 본문을 가져오는 중입니다.</p>');
  try{
   let r=await fetch('/knowledge-helper/api/direct-publication',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources})});
   stored=await r.json();if(!r.ok)throw Error(stored.error);
   cache[k]=stored;saveCache();
  }catch(e){dialog(dlgHead(ref.text)+'<p class="note">'+esc(e.message)+'</p><a href="'+esc(ref.url)+'" target="_blank" rel="noopener">공식 참조 열기</a>');return}
 }
 state.pubView={...stored,lang:stored.docs[l]?l:Object.keys(stored.docs)[0]};renderPublication();
}
function publicationBlock(p,l,bi){
 const source=p.docs[p.lang].blocks,list=p.docs[l]?.blocks,b=source[bi];
 if(!list||!b)return null;
 if(list[bi]&&list[bi].id===b.id&&list[bi].kind===b.kind)return list[bi];
 return b.id?list.find(x=>x.id===b.id&&x.kind===b.kind):null;
}
function publicationParts(bi){
 let p=state.pubView,d=p?.docs[p.lang],b=d?.blocks[bi];if(!b)return [];
 let base=sentences(b.text,p.lang);
 const matching={};
 for(const l of order()){
  const other=publicationBlock(p,l,bi);
  if(other?.kind===b.kind)matching[l]=other;
 }
 const langs=Object.keys(matching);
 if(!base.length)base=[b.text];
 let translated={};for(let l of langs)translated[l]=sentences(matching[l].text,l);
 return base.map((text,i)=>{
  let lines={[p.lang]:text};
  for(let l of langs){if(l===p.lang)continue;let a=translated[l],start=Math.floor(i*a.length/base.length),end=Math.floor((i+1)*a.length/base.length);
   if(a.length)lines[l]=a.slice(start,Math.max(start+1,end)).join(' ');
  }return lines;
 });
}
function publicationSpeaker(l,bi,si){
 return '<button class="language-listen" aria-label="'+esc(names[l])+' 문장만 듣기" data-action="pubListen" data-bi="'+bi+'" data-si="'+si+'" data-lang="'+l+'">'+speakerGlyph()+'</button>';
}
function publicationSentence(bi,si){
 let p=state.pubView,lines=publicationParts(bi)[si];if(!lines)return '';
 let key=bi+'-'+si,open=p.expanded===key,base=p.lang;
 let other=order().filter(l=>l!==base&&lines[l]);
 let missing=p.inline?order().filter(l=>l!==base&&!lines[l]):[];
 return '<span class="prose-unit publication-sentence '+(open?'prose-open':'')+'" data-key="'+key+'"><span class="foldbase prose-base" role="button" tabindex="0" aria-expanded="'+open+'" data-action="togglePub" data-fold-kind="pub" data-bi="'+bi+'" data-si="'+si+'" data-text-lang="'+base+'">'+renderWords(lines[base],base)+'</span>'+
 (open?'<span class="base-listen">'+publicationSpeaker(base,bi,si)+'</span><span class="prose-translations">'+other.map(l=>'<span class="prose-translation">'+publicationSpeaker(l,bi,si)+'<span class="translation-text" data-text-lang="'+l+'">'+renderWords(lines[l],l)+'</span></span>').join('')+'</span>':'')+'</span>';
}
function togglePublicationSentence(bi,si){
 let p=state.pubView;if(!p)return;let prev=p.expanded,key=bi+'-'+si;p.expanded=prev===key?null:key;
 for(let k of new Set([prev,key].filter(Boolean))){let el=$((p.inline?'#app .catalog-reader ':'#overlay ')+'.publication-sentence[data-key="'+k+'"]');if(!el)continue;
  let [b,i]=k.split('-').map(Number);el.outerHTML=publicationSentence(b,i);
 }
}
function renderPublication(){
 let p=state.pubView;if(!p)return;let d=p.docs[p.lang];if(!d)return;
 let focus=d.label.match(/(\d+)(?:[-–]\d+)?항/),num=focus?Number(focus[1]):null;
 let relatedIndex=p.studyReader?d.blocks.findLastIndex(b=>b.kind==='heading'&&b.level===2):-1;
 function relatedSection(start){
  let heading=d.blocks[start],rows=[],row=null;
  for(let i=start+1;i<d.blocks.length;i++){
   let b=d.blocks[i];
   if(b.kind==='image'){
    let src='';try{let u=new URL(b.src,'https://wol.jw.org');if(u.protocol==='https:'&&u.hostname==='wol.jw.org'&&/^\/[a-zA-Z-]+\/wol\/mp\//.test(u.pathname))src=u.href}catch{}
    row={src,alt:b.alt||'',bi:i,parts:[]};rows.push(row);
   }else{
    if(!row){row={src:'',alt:'',parts:[]};rows.push(row)}
    row.parts.push(publicationParts(i).map((_,si)=>publicationSentence(i,si)).join(' '));
   }
  }
  return '<section class="study-related" id="pub-section-'+start+'"><h3>'+renderWords(heading.text,p.lang)+'</h3>'+
   rows.map(r=>'<div class="study-related-row">'+(r.src?'<button type="button" class="publication-image-toggle" data-action="publicationImage" data-bi="'+r.bi+'" aria-expanded="false" aria-label="삽화 설명 보기"><img loading="lazy" src="'+esc(r.src)+'" alt="'+esc(r.alt)+'"></button>':'')+
    '<div>'+r.parts.map(x=>'<div>'+x+'</div>').join('')+'</div></div>').join('')+'</section>';
 }
 let body=d.blocks.map((b,bi)=>{
  if(relatedIndex>=0&&bi>=relatedIndex)return bi===relatedIndex?relatedSection(bi):'';
  if(b.kind==='image'){
   let src;try{let u=new URL(b.src,'https://wol.jw.org');if(u.protocol!=='https:'||u.hostname!=='wol.jw.org'||!/^\/[a-zA-Z-]+\/wol\/mp\//.test(u.pathname))return '';src=u.href}catch{return ''}
   return '<figure class="publication-illustration"><button type="button" class="publication-image-toggle" data-action="publicationImage" data-bi="'+bi+'" aria-expanded="false" aria-label="삽화 설명 보기"><img loading="lazy" src="'+esc(src)+'" alt="'+esc(b.alt||'출판물 삽화')+'"></button></figure>';
  }
  if(b.kind==='heading')return '<h3 class="prose-heading '+(p.studyReader?'study-heading-level-'+b.level:'')+'" id="pub-section-'+bi+'">'+renderWords(b.text,p.lang)+'</h3>';
  let marked=num&&new RegExp('^'+num+'(?:[ .]|$)').test(b.text);
  let sectionHeading=p.studyReader?d.blocks.slice(0,bi).findLast(x=>x.kind==='heading'):null;
  let studyList=sectionHeading?.level===2 && /^\s*\d+[.]/.test(b.text);
  let studyBullet=sectionHeading?.level===2 && /[?？]/.test(b.text) && !studyList;
  let answerKey='pub-answer:'+d.url+':'+(b.id||bi),question=p.chapterFull&&(b.role==='question'||/[?？](?:\s*\([^)]*\))?\s*$/.test(b.text));
  return '<div class="prose-paragraph '+(marked?'pub-focus':'')+(p.studyReader&&String(b.id)==='47'?' study-picture-caption':'')+(studyList?' study-numbered-question':'')+(studyBullet?' study-bullet-question':'')+(p.studyReader&&(b.role==='question'||/[?？]\s*$/.test(b.text))?' study-question':'')+'">'+publicationParts(bi).map((_,si)=>publicationSentence(bi,si)).join(' ')+
   (question?'<textarea class="answer-box" aria-label="답변" data-answer="'+esc(answerKey)+'">'+esc(read('mr-answers',{})[answerKey]||'')+'</textarea>':'')+'</div>';
 }).join('');
 let catalogNotice=p.fromCatalog?'<p class="note">'+esc(Object.keys(p.docs).map(l=>names[l]||l).join(' · '))+(p.errors?.length?' · 대응 본문 미확인 '+esc(p.errors.map(l=>names[l]||l).join(', ')):'')+(Object.values(p.docs).some(x=>x.blocks.length!==d.blocks.length)?' · 문단 구조가 달라 일부 언어의 문장 연결을 표시할 수 없습니다.':'')+'</p>':'';
 if(p.studyReader){
  let chapter=p.chapterLabel?.match(/\d+/)?.[0]||'';
  dialog('<header class="study-reader-bar"><button type="button" class="study-close" data-action="close" aria-label="닫기">'+icon('close')+'</button></header>'+
   '<div class="study-reader-layout">'+
   '<div class="study-reader-scroll"><div class="study-reader-banner" aria-hidden="true"></div>'+
   '<div class="study-chapter-line"><span>'+esc(d.chapterHeading||(chapter==='23'&&p.lang==='ko'?'23 다윗':chapter?chapter+'장':'회중 성서 연구'))+'</span><span>'+esc(d.pageLabel||(chapter==='23'?'110':''))+'</span></div>'+
   '<article class="publication-body study-reader-body"><h1>'+esc(d.title)+'</h1>'+
   '<div class="study-print-row"><button class="study-print-button" data-action="printStudy"><span class="study-print-preview" aria-hidden="true">'+icon('book')+'</span> 인쇄판</button>'+
   '</div>'+body+'</article></div></div>');
  let box=$('#overlay .dialog');box?.classList.add('publication-dialog','publication-full','study-reader');
  return;
 }
 dialog('<div class="split publication-head"><h2>'+esc(d.title)+'</h2><div class="publication-actions"><button class="smallbtn" data-action="expandPublication" aria-pressed="false">전체 화면</button><button class="iconbtn" aria-label="닫기" data-action="close">'+icon('close')+'</button></div></div><p class="note">'+esc(d.label)+'</p>'+catalogNotice+'<article class="publication-body">'+body+'</article>');
 $('#overlay .dialog')?.classList.add('publication-dialog');
 if(p.chapterFull){$('#overlay .dialog')?.classList.add('publication-full');let btn=$('#overlay [data-action=expandPublication]');if(btn){btn.textContent='창으로 보기';btn.setAttribute('aria-pressed','true')}}
 $('#overlay .pub-focus')?.scrollIntoView({block:'nearest'});
}
let studyImageIndex;
function loadStudyImageIndex(){
 if(!studyImageIndex)studyImageIndex=fetch(new URL('study-image-descriptions.json',document.baseURI))
  .then(r=>r.ok?r.json():{}).catch(()=>({}));
 return studyImageIndex;
}
async function togglePublicationImage(button){
 let p=state.pubView,host=button.closest('.publication-illustration,.study-related-row');
 if(!p||!host)return;
 let panel=host.querySelector('.publication-image-description');
 if(panel){panel.remove();button.setAttribute('aria-expanded','false');return}
 panel=document.createElement('div');panel.className='publication-image-description';
 panel.textContent='삽화 설명을 불러오는 중입니다.';host.append(panel);button.setAttribute('aria-expanded','true');
 let index=await loadStudyImageIndex();
 if(!panel.isConnected||state.pubView!==p)return;
 let base=p.docs[p.lang]?.blocks[Number(button.dataset.bi)],key=base?.src?.match(/\/([^/?]+)(?:\?|$)/)?.[1];
 let langs=[p.lang,...order().filter(l=>l!==p.lang&&p.docs[l])],lines=[];
 for(let l of langs){
  let doc=p.docs[l];if(!doc)continue;
  let b=doc.blocks.find(x=>x.kind==='image'&&x.src?.match(/\/([^/?]+)(?:\?|$)/)?.[1]===key);
  let description=index[doc.url]?.[key]||b?.alt||b?.caption||'';
  if(description)lines.push('<div class="publication-image-language" lang="'+esc(l)+'"><strong>'+esc(names[l]||l)+'</strong>'+
   '<div class="illustration-language"><button type="button" class="language-listen" data-tts="true" data-action="illustrationListen" data-lang="'+esc(l)+'" data-description="'+esc(description)+'" aria-label="'+esc(names[l]||l)+' 설명 듣기">'+speakerGlyph()+'</button>'+
   '<span data-text-lang="'+esc(l)+'">'+renderWords(description,l)+'</span></div></div>');
 }
 panel.innerHTML=lines.join('')||'<span>공식 삽화 설명이 없습니다.</span>';
 scheduleInlineGloss();
}
let studyAudioIndex;
function loadStudyAudioIndex(){
 if(!studyAudioIndex)studyAudioIndex=fetch(new URL('study-audio.json',document.baseURI))
  .then(r=>r.ok?r.json():{}).catch(()=>({}));
 return studyAudioIndex;
}
async function playPublicationSentence(bi,si,l){
 let p=state.pubView,d=p?.docs[l],lines=publicationParts(bi)[si],text=lines?.[l];if(!d||!text)return;
 let scope=p.inline?'#app .catalog-reader ':'#overlay ';
 stop();let token=playToken,k='pub-audio:'+d.url+':'+l,f=null;
 try{f=await audioStore('get',k);
  if(!f){
   let entry=(await loadStudyAudioIndex())[d.url];
   if(entry?.url&&entry?.markers?.length)f={src:entry.url,markers:entry.markers};
  }
  if(!f&&navigator.onLine){
   let r=await fetch('/knowledge-helper/api/pub-audio-info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:d.url,lang:l}),signal:AbortSignal.timeout(7000)});
   if(r.ok){let info=await r.json(),a=await fetch('/knowledge-helper/api/pub-audio?docid='+info.docid+'&lang='+l,{signal:AbortSignal.timeout(30000)});
    if(a.ok){f={blob:await a.blob(),markers:info.markers};await audioStore('put',k,f)}
   }
  }
 }catch{}
 if(token!==playToken||state.pubView!==p)return;
 let b=publicationBlock(p,l,bi),parts=sentences(b.text,l),baseParts=publicationParts(bi),localIndex=Math.min(parts.length-1,Math.floor(si*parts.length/baseParts.length));
 let pg={pids:{[l]:String(b.id).replace(/^p/,'')},parts:parts.length,part:localIndex,allLines:{[l]:parts}};
 let range=f&&officialRange(f,pg,l),whole=false;
 if(!range&&f){range=officialParagraphRange(f,pg,l);whole=!!range}
 if(whole)toast('문장 경계가 확인되지 않아 공식 문단 전체를 재생합니다.');
 if(!(f?.blob||f?.src)||!range||range[1]<=range[0]){
  if(speakNarration(text,l,undefined,()=>narrationText($(scope+'.publication-sentence[data-key="'+bi+'-'+si+'"]'),l))){let btn=$(scope+'[data-action="pubListen"][data-bi="'+bi+'"][data-si="'+si+'"][data-lang="'+l+'"]');if(btn)btn.dataset.tts='true'}return;
 }
 let a=new Audio(f.src||URL.createObjectURL(f.blob));player=a;a.playbackRate=prefs.rate;a.currentTime=range[0];trackNarrationUnderline(a,range[0],range[1],()=>whole?null:narrationText($(scope+'.publication-sentence[data-key="'+bi+'-'+si+'"]'),l),()=>playPublicationSentence(bi,si,l));
 let end=()=>{a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null};
 a.ontimeupdate=()=>{if(a.currentTime>=range[1])end()};a.onended=end;
 try{await a.play()}catch(e){end();toast('재생 실패 · '+e.message)}
}
async function connectRefAudio(book,chapter,l){
 let d=cache['bible:'+book+':'+chapter]||state.bibleData,vs=d?.results[l];if(!vs?.length){toast('먼저 해당 장을 가져오세요.');return}
 let inp=document.createElement('input');inp.type='file';inp.accept='audio/*';inp.onchange=async()=>{
  let f=inp.files[0];if(!f)return;try{let times=await estimateTimes(f,vs.map(v=>v.text));await audioStore('put','bible:'+book+':'+chapter+':'+l,{blob:f,times,name:f.name,estimated:true});toast('낭독 파일과 추정 구간을 저장했습니다.')}catch(e){toast(e.message)}
 };inp.click();
}
async function playVerseLanguages(verse,langs){
 stop();let token=playToken,book=state.bBook,chapter=state.bChapter;
 for(let l of langs){
  if(token!==playToken)return;
  if(!state.bibleData?.results?.[l]?.some(v=>Number(v.num)===verse))continue;
  await playRefAudio(book,chapter,verse,l);
  // Each individual playback starts its own session.
  token=playToken;
  await new Promise(resolve=>{
   let timer=setInterval(()=>{if(token!==playToken||(!player&&!('speechSynthesis'in window&&speechSynthesis.speaking))){clearInterval(timer);resolve()}},60);
  });
  if(token!==playToken)return;
 }
}
async function officialBibleFile(book,chapter,lang){
 try{
  if(window.pagesBibleAudio)return await window.pagesBibleAudio(lang,book,chapter);
  if(!window.pagesAudioLinks)return null;
  let links=await window.pagesAudioLinks,key=lang+':'+book+':'+chapter,src=links['book:'+key],markers=links['markers:'+key];
  return src&&markers?.length?{src,byVerse:Object.fromEntries(markers.map(m=>[m.verse,[m.start,m.end]]))}:null;
 }catch{return null}
}
async function playRefAudio(book,chapter,verse,l){
 // A user-selected recording takes priority for this verse.
 let clip;try{clip=await audioStore('get','bible-clip:'+book+':'+chapter+':'+verse+':'+l)}catch{}
 if(clip?.blob){
  stop();let a=new Audio(URL.createObjectURL(clip.blob));player=a;a.playbackRate=prefs.rate;
  const finish=()=>{a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null};
  a.onended=finish;a.onerror=()=>{finish();toast('저장한 오디오를 재생할 수 없습니다.')};
  beginNarration(null,l,null,()=>playRefAudio(book,chapter,verse,l));
  try{await a.play()}catch(e){finish();toast(e.message)}return;
 }
 // Use the official recording even when the text was restored from an older cache.
 let imported;try{imported=await audioStore('get','bible:'+book+':'+chapter+':'+l)}catch{}
 let official=imported?.estimated?null:await officialBibleFile(book,chapter,l),rangeOfficial=official?.byVerse?.[verse];
 if(official?.src&&rangeOfficial){
  stop();let a=new Audio(official.src);player=a;a.playbackRate=prefs.rate;
  const finish=()=>{a.pause();clearNarrationUnderline(a);if(player===a)player=null};
  a.onloadedmetadata=()=>{a.currentTime=rangeOfficial[0]};
  a.ontimeupdate=()=>{if(a.currentTime>=rangeOfficial[1])finish()};
  a.onended=finish;a.onerror=()=>{finish();toast('공식 낭독 연결에 실패했습니다. 네트워크를 확인하세요.')};
  trackNarrationUnderline(a,rangeOfficial[0],rangeOfficial[1],()=>bibleNarrationText(verse,l),()=>playRefAudio(book,chapter,verse,l));
  try{await a.play()}catch(e){finish();toast('낭독 재생 실패 · '+e.message)}
  return;
 }
 let k='bible:'+book+':'+chapter,d=cache[k]||state.bibleData,verses=d?.results?.[l]||[],idx=verses.findIndex(v=>v.num===verse),text=verses[idx]?.text;
 let f=null;try{f=await audioStore('get',k+':'+l)}catch{}
 if(!f&&d?.audio?.[l]){try{f=await downloadBibleAudio(book,chapter,l,d.audio[l])}catch{}}
 let range=f?.byVerse?.[verse]||f?.times?.[idx];
 if(!f||!range){if(!text){toast('해당 언어의 본문이 없습니다.');return}stop();if(!speakNarration(text,l,undefined,()=>bibleNarrationText(verse,l)))clearTts();return}
 stop();let a=new Audio(f.src||URL.createObjectURL(f.blob));player=a;a.playbackRate=prefs.rate;a.currentTime=range[0];trackNarrationUnderline(a,range[0],range[1],()=>bibleNarrationText(verse,l),()=>playRefAudio(book,chapter,verse,l));
 const finish=()=>{a.pause();clearNarrationUnderline(a);URL.revokeObjectURL(a.src);if(player===a)player=null};a.ontimeupdate=()=>{if(a.currentTime>=range[1])finish()};a.onended=finish;try{await a.play()}catch(e){finish();toast(e.message)}
}
let selectionTimer;
document.addEventListener('selectionchange',()=>{
 clearTimeout(selectionTimer);selectionTimer=setTimeout(()=>{
  $('#selectionTool')?.remove();let sel=window.getSelection(),text=sel?.toString().trim(),parent=sel?.anchorNode?.parentElement,lang=parent?.closest('[data-text-lang]')?.dataset.textLang;
  if(!text||!lang||text.length>100||!/[\s]/.test(text))return;
  let rect=sel.getRangeAt(0).getBoundingClientRect(),b=document.createElement('button');b.id='selectionTool';b.className='primary';b.textContent='표현 사전';b.style.cssText='position:fixed;z-index:12;left:'+Math.max(8,Math.min(innerWidth-110,rect.left))+'px;top:'+Math.max(8,rect.top-43)+'px';
  b.onmousedown=e=>e.preventDefault();b.onclick=e=>{wordPopup(text,lang,{x:e.clientX,y:e.clientY});b.remove();sel.removeAllRanges()};document.body.append(b);
 },200);
});

async function downloadNarration(kind,y,w,lang,info){
 if(window.pagesAudioLinks){
  let links=await window.pagesAudioLinks,src=links['doc:'+lang+':'+info.docid];
  if(src)return {src,markers:info.markers,docid:info.docid};
 }
 const k=key(kind,y,w)+':'+lang,old=await audioStore('get',k);
 if(old?.docid===info.docid&&old.blob)return old;
 const r=await fetch('/knowledge-helper/api/narration?docid='+encodeURIComponent(info.docid)+'&lang='+encodeURIComponent(lang));
 if(!r.ok)throw Error('낭독 다운로드 실패');
 const blob=await r.blob(),energy=await audioEnergy(blob),f={blob,markers:info.markers,docid:info.docid,energy,estimated:true,name:'JW.ORG '+lang};
 await audioStore('put',k,f);return f;
}
async function audioEnergy(blob){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 let ctx=new C();try{
  const buf=await ctx.decodeAudioData(await blob.arrayBuffer()),d=buf.getChannelData(0),sr=buf.sampleRate,step=Math.floor(sr*.025),values=[];
  for(let i=0;i<d.length;i+=step){let sum=0,n=0;for(let j=i;j<Math.min(i+step,d.length);j+=16){sum+=d[j]*d[j];n++}values.push(Math.sqrt(sum/Math.max(1,n)))}
  return {step:step/sr,values};
 }catch{return null}finally{await ctx.close()}
}
function officialParagraphRange(f,g,lang){
 let pid=g?.pids?.[lang],m=f?.markers?.find(x=>String(x.pid)===String(pid));
 return m&&Number.isFinite(m.start)&&Number.isFinite(m.end)&&m.end>m.start?[m.start,m.end]:null;
}
function officialRange(f,g,lang){
 let whole=officialParagraphRange(f,g,lang);if(!whole)return null;
 if(g.parts<=1)return whole;
 let r=f.verifiedByPid?.[String(g.pids[lang])]?.[g.part];
 return r&&r[0]>=whole[0]&&r[1]<=whole[1]&&r[1]>r[0]?r:null;
}
function meetingPlaybackRange(f,g,lang){
 let range=officialRange(f,g,lang);
 if(range)return {range,whole:false};
 let whole=officialParagraphRange(f,g,lang);
 return whole?{range:whole,whole:true}:null;
}

async function downloadBibleAudio(book,chapter,lang,info){
 if(window.pagesAudioLinks){
  let links=await window.pagesAudioLinks,src=links['book:'+lang+':'+book+':'+chapter];
  if(src)return {src,byVerse:Object.fromEntries(info.markers.map(m=>[m.verse,[m.start,m.end]]))};
 }
 let k='bible:'+book+':'+chapter+':'+lang,old=await audioStore('get',k);if(old?.byVerse&&old.blob)return old;
 let r=await fetch('/knowledge-helper/api/bible-audio?book='+book+'&chapter='+chapter+'&lang='+encodeURIComponent(lang));if(!r.ok)throw Error('낭독 다운로드 실패');
 let blob=await r.blob(),byVerse=Object.fromEntries(info.markers.map(m=>[m.verse,[m.start,m.end]]));
 let f={blob,byVerse,name:'JW.ORG Bible '+lang};await audioStore('put',k,f);return f;
}
async function prepareBibleAudio(book,chapter,data){
 // Pages streams official recordings on demand and cannot use the local download API.
 if(window.pagesAudioLinks)return;
 for(let l of order())if(data.audio?.[l]){try{await downloadBibleAudio(book,chapter,l,data.audio[l])}catch{toast(names[l]+' 성경 낭독 저장 실패')}}
}

const attemptedReferences=new Set();
async function hydrateReferences(kind,y,w){
 let k=key(kind,y,w),data=cache[k];if(!data||attemptedReferences.has(k)||!navigator.onLine)return;
 let sources=Object.fromEntries(Object.entries(data.results||{}).filter(([,d])=>d.url&&(d.blocks?.some(b=>!('refs'in b))||!d.layoutVersion||d.layoutVersion<5||(kind==='weekend'&&!d.blocks?.some(b=>b.reviewBox)))).map(([l,d])=>[l,d.url]));
 if(!Object.keys(sources).length)return;attemptedReferences.add(k);
 try{
  let r=await fetch('/knowledge-helper/api/references',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources,kind})});if(!r.ok)return;
  let meta=await r.json(),changed=false;
  for(let [l,mdata] of Object.entries(meta)){let entry=data.results[l],old=entry?.blocks;if(!old||!mdata.blocks)continue;
   for(let b of old){let m=mdata.blocks.find(x=>x.id===b.id&&x.text===b.text);if(m){Object.assign(b,m);changed=true}}
   if(mdata.blocks.some(b=>b.reviewBox)&&!old.some(b=>b.reviewBox)){entry.blocks=mdata.blocks.map(m=>({...old.find(b=>b.id===m.id&&b.text===m.text),...m}));changed=true}
   entry.header=mdata.header;entry.layoutVersion=5;changed=true
  }
  if(changed){saveCache();if(state.page===kind&&state.year===y&&state.week===w)render()}
 }catch{}
}
const attemptedSync=new Set();
async function autoLoad(kind,y,w){
 if(!prefs.autoSync||state.bulk?.running||!['weekday','weekend'].includes(kind))return;
 let k=key(kind,y,w);
 if(cache[k]&&order().every(l=>cache[k].results?.[l])){hydrateReferences(kind,y,w);return;}
 if(attemptedSync.has(k)||state.syncing)return;
 attemptedSync.add(k);await syncData(kind,y,w);
 // Follow the latest selection if the user moved again during the request.
 if(key()!==k)autoLoad(state.page,state.year,state.week);
}

if('speechSynthesis'in window){
 speechSynthesis.getVoices();
 speechSynthesis.addEventListener('voiceschanged',()=>{if(state.page==='settings'&&!document.activeElement?.matches('select,input'))render()});
}

ReadingAids.loadStress().then(()=>{if(order().includes('ru'))render()});




function localDateString(d){
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
const dailyMemory=new Map(),dailyPending=new Set();
function dailyData(){return dailyMemory.get(state.dailyDate)||{}}
async function loadDaily(force=false){
 const date=state.dailyDate;if(!date)return;
 let items=dailyMemory.get(date)||{};dailyMemory.set(date,items);
 state.dailyErrors={};
 await Promise.all(order().map(async lang=>{
  const id='__daily:'+date+':'+lang;
  if(items[lang]&&!force)return;
  if(!force){try{let saved=await audioStore('get',id);if(saved){items[lang]=saved;return}}catch{}}
  if(dailyPending.has(id))return;
  dailyPending.add(id);
  try{
   let r=await fetch('/knowledge-helper/api/daily',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({date,lang})});
   let data=await r.json();if(!r.ok)throw Error(data.error||'연결 실패');
   items[lang]=data;try{await audioStore('put',id,data)}catch{}
  }catch(e){if(state.dailyDate===date)state.dailyErrors[lang]=e.message}
  finally{dailyPending.delete(id)}
 }));
 if(state.page==='home'&&state.dailyDate===date)render();
}
const dailyEvidence=new Map(),dailyChecks=new Map();let dailyCheckRender=0;
async function dailyConcepts(text,l){
 let ts=SemanticCheck.tokens(text,l);
 return Promise.all(ts.map(async w=>{
  let values=new Set();
  if(l==='ko'){
   await ensureWord(w,l);
   for(let v of variants(w,l)){
    let e=localEntry(v,l);
    for(let t of [e?.[4],...(e?.[6]?.translations?.en||[])])
     for(let x of String(t||'').toLowerCase().split(/[,;\n/]/))if(x.trim())values.add(x.trim());
   }
  }else{
   if(l==='en'||l==='ru')await ensureWord(w,l);
   for(let v of variants(w,l)){
    let row=await glossData(l,v);if(row?.[0])values.add(row[0].toLowerCase());
    if(l==='en')values.add(v);
    if(l==='ru'){
     let e=localEntry(v,l);
     for(let x of String(e?.[4]||'').toLowerCase().split(/[,;\n/]/))if(x.trim())values.add(x.trim());
    }
   }
  }
  return [...values];
 }));
}
function dailyCheck(a,la,b,lb){
 let k=JSON.stringify([la,a,lb,b]);
 if(dailyEvidence.has(k))return dailyEvidence.get(k);
 if(!dailyChecks.has(k)){
  let job=Promise.all([dailyConcepts(a,la),dailyConcepts(b,lb)])
   .then(([x,y])=>SemanticCheck.assess(a,b,x,y)).catch(()=>({status:'unknown'}))
   .then(result=>{
    dailyEvidence.set(k,result);dailyChecks.delete(k);
    if(!dailyCheckRender)dailyCheckRender=setTimeout(()=>{
     dailyCheckRender=0;if(state.page==='home')render();
    },250);
   });
  dailyChecks.set(k,job);
 }
 return {status:'pending'};
}
function dailyNotice(lang,base,pending){
 let display;
 try{display=new Intl.DisplayNames([base==='zht'?'zh-Hant':base],{type:'language'}).of(lang==='zht'?'zh-Hant':lang)}catch{display=names[lang]}
 let messages={
  ko:pending?'대응 문장 확인 중':'이 언어에 대응하는 문장이 확인되지 않음',
  en:pending?'Checking correspondence':'No corresponding sentence confirmed',
  ru:pending?'Проверка соответствия':'Соответствующее предложение не подтверждено',
  es:pending?'Comprobando correspondencia':'No se ha confirmado una oración correspondiente',
  fr:pending?'Vérification en cours':'Aucune phrase correspondante confirmée',
  ja:pending?'対応を確認中':'対応する文を確認できません',
  zh:pending?'正在核对':'未确认对应句子',zht:pending?'正在核對':'未確認對應句子'
 };
 return display+' · '+(messages[base]||messages.ko);
}
function dailyPage(){
 const data=dailyData(),langs=order().filter(l=>data[l]),base=langs[0],item=data[base];
 const controls='<div class="daily-date-controls"><div class="weekpick"><button class="iconbtn" aria-label="전날" title="전날" data-action="dailyShift" data-n="-1">'+icon('prev')+'</button><button class="iconbtn" aria-label="다음 날" title="다음 날" data-action="dailyShift" data-n="1">'+icon('next')+'</button></div><button class="secondary" data-action="dailyToday">오늘</button></div>';
 let fallback=state.dailyDate||'',dateObj=new Date(fallback+'T12:00:00');
 if(Number.isFinite(+dateObj)){try{fallback=new Intl.DateTimeFormat(prefs.native==='zht'?'zh-TW':prefs.native,{year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(dateObj)}catch{}}
 const header='<div class="contentpage daily-page"><header class="daily-page-head"><div><p class="daily-kicker">일용할 성구</p><h1 class="daily-date-title">'+esc(item?.title||fallback)+'</h1></div>'+controls+'</header>';
 if(!item)return header+'<p class="muted">'+(Object.keys(state.dailyErrors||{}).length?'저장된 성구가 없고 공식 자료를 불러오지 못했습니다.':'공식 성구를 불러오는 중입니다…')+'</p><button class="secondary" data-action="dailyRetry">다시 가져오기</button></div>';
 // Align translated paragraphs first, then sentences within each matched
 // passage. Adjacent sentences stay together for one-to-many translations.
 const translations=Object.fromEntries(langs.filter(l=>l!==base).map(l=>[l,data[l].paragraphs||[]]));
 const paragraphs=DailyAlignment.group(item.paragraphs||[],translations,a=>a.join(' ')).map(p=>{
  let original=sentences(p.base,base);
  let others=Object.fromEntries(Object.entries(p.translations).map(([l,t])=>[l,sentences(t,l)]));
  return {source:p.translations,units:DailyAlignment.group(original,others,a=>a.join(' ')).map(g=>({[base]:g.base,...g.translations}))};
 });
 const unit=(texts,id)=>{
  let first=base;if(!texts[first])return '';
  let open=state.dailyExpanded===id,visible={[first]:texts[first]},estimated=new Set(),missing=[];
  for(let l of langs.filter(l=>l!==first)){
   if(!texts[l]){missing.push(dailyNotice(l,first,false));continue}
   // Preserve the monotonic alignment even when dictionary evidence is weak.
   // Such a passage remains available for reading and playback, marked as estimated.
   let result=dailyCheck(texts[first],first,texts[l],l);
   visible[l]=texts[l];
   if(result.status!=='supported')estimated.add(l);
  }
  let ls=Object.keys(visible);
  let hints={ko:'순서 기준 연결',en:'Aligned by order',ru:'По порядку',es:'Según el orden',fr:'Selon l’ordre',ja:'順序で対応',zh:'按顺序对应',zht:'按順序對應'};
  return '<span class="prose-unit '+(open?'prose-open':'')+'"><span class="header-base" role="button" tabindex="0" data-text-lang="'+first+'" aria-expanded="'+open+'" data-action="dailyFold" data-n="'+id+'">'+renderWords(texts[first],first)+'</span>'+
   (open?'<span class="prose-translations">'+ls.map(l=>'<span class="prose-translation"><button class="language-listen" data-tts="true" data-action="dailyLineListen" aria-label="'+esc(names[l])+' 문장 듣기" data-n="'+id+'" data-lang="'+l+'">'+speakerGlyph()+'</button><span><span data-text-lang="'+l+'">'+renderWords(visible[l],l)+'</span>'+(estimated.has(l)?'<small class="daily-alignment-hint">'+esc(hints[first]||hints.ko)+'</small>':'')+'</span></span>').join('')+
   missing.map(t=>'<span class="daily-match-notice">'+esc(t)+'</span>').join('')+'</span>':'')+'</span>';
 };
 let units={},counter=1,body='';
 let theme=Object.fromEntries(langs.map(l=>[l,data[l].theme]));units[0]=theme;
 body+='<div class="daily-theme">'+unit(theme,0)+'</div>';
 for(let pi=0;pi<paragraphs.length;pi++){
  let p=paragraphs[pi];
  body+='<p class="daily-paragraph">'+p.units.map(t=>{let id=counter++;units[id]=t;return unit(t,id)}).join(' ')+'</p>';
  if(Object.keys(p.source).length){
   body+='<details class="daily-source"><summary>언어별 문단 원문 보기</summary>'+Object.entries(p.source).map(([l,t])=>'<p><b>'+esc(names[l])+'</b><br><span data-text-lang="'+l+'">'+renderWords(t,l)+'</span></p>').join('')+'</details>';
  }
 }
 state.dailyUnits=units;
 return header+'<article class="daily-reader"><div class="reader-note">공식 원문 · <a href="'+esc(item.url)+'" target="_blank" rel="noopener">워치타워 온라인 라이브러리</a></div>'+body+'</article>'+
 (Object.keys(state.dailyErrors||{}).length?'<p class="muted">일부 언어의 공식 성구가 없거나 연결되지 않았습니다. ('+Object.keys(state.dailyErrors).map(l=>esc(names[l])).join(', ')+') <button class="secondary" data-action="dailyRetry">다시 가져오기</button></p>':'')+'</div>';
}

function alignDateChange(){if(prefs.dateScrollTop!==false)window.scrollTo({top:0,left:0,behavior:'instant'})}

if(history.state?.readerRoute)restoreNavigation(history.state.readerRoute);
else {render();loadDaily()}
(async()=>{
 try{let stored=await audioStore('get','__meeting_cache');if(stored){cache={...cache,...stored};render()}else if(Object.keys(cache).length)saveCache()}catch{}
 autoLoad(state.page,state.year,state.week);
})();

const reviewRequests=new Set();
async function ensureWeekendReview(force=false){
 if(state.page!=='weekend')return;
 let k=key('weekend'),entry=cache[k];if(!entry)return;
 let missing=Object.entries(entry.results||{}).filter(([l,d])=>d.url&&!d.blocks?.some(b=>b.reviewBox)&&(force||!reviewRequests.has(k+':'+l+':'+d.url)));
 let sources=Object.fromEntries(missing.map(([l,d])=>[l,d.url]));
 if(!missing.length)return;
 for(let [l,d] of missing)reviewRequests.add(k+':'+l+':'+d.url);
 try{
  let r=await fetch('/knowledge-helper/api/references',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sources,kind:'weekend'})});
  if(!r.ok)throw Error('공식 자료 연결 실패');
  let result=await r.json(),changed=false;
  for(let [l,m] of Object.entries(result)){
   let d=entry.results[l];if(!d||!m.blocks?.some(b=>b.reviewBox))continue;
   let old=d.blocks||[];
   d.blocks=m.blocks.map(b=>({...old.find(x=>x.id===b.id&&x.text===b.text),...b}));
   d.header=m.header;d.layoutVersion=5;changed=true;
  }
  if(changed){saveCache();if(state.page==='weekend'&&key('weekend')===k)render()}
  else if(force)toast('공식 원문에서 복습 상자를 찾지 못했습니다.');
 }catch(e){if(force)toast(e.message)}
}

// Resolve the playback type locally when the speaker is inspected.
async function describeSpeakerButton(button){
 const action=button.dataset.action,l=button.dataset.lang;
 if(!l)return;
 let type=button.dataset.tts==='true'?'TTS · 기기 음성':null;
 if(!type&&action==='sentenceListen'){
  if(button.dataset.kind==='bible'){
   let k='bible:'+state.bBook+':'+state.bChapter;
   let d=cache[k]||state.bibleData,f=null;
   try{f=await audioStore('get',k+':'+l)}catch{}
   type=(f?.blob||d?.audio?.[l])?'녹음 낭독':'TTS · 기기 음성';
  }else{
   let d=dataset()?.results?.[l],f=null;
   try{f=await audioStore('get',key()+':'+l)}catch{}
   type=(f?.blob||d?.audio)?'녹음 낭독':'TTS · 기기 음성';
  }
 }else if(!type&&action==='refPlay'){
  let k='bible:'+button.dataset.book+':'+button.dataset.chapter,d=cache[k],f=null;
  try{f=await audioStore('get',k+':'+l)}catch{}
  type=(f?.blob||d?.audio?.[l])?'녹음 낭독':'TTS · 기기 음성';
 }else if(!type&&action==='pubListen'){
  let d=state.pubView?.docs?.[l],f=null;
  if(d)try{f=await audioStore('get','pub-audio:'+d.url+':'+l)}catch{}
  type=f?.blob?'녹음 낭독':'낭독 · 음성 확인 후 TTS 대체';
 }
 if(type&&button.isConnected){button.style.setProperty('--audio-description','"'+type+'"');button.dataset.audioType=type.startsWith('TTS')?'tts':'recording';}
}
document.addEventListener('pointerover',e=>{
 let b=e.target.closest?.('.language-listen');
 if(b&&!b.contains(e.relatedTarget))describeSpeakerButton(b);
},{passive:true});
document.addEventListener('focusin',e=>{
 let b=e.target.closest?.('.language-listen');if(b)describeSpeakerButton(b);
});

document.addEventListener('input',e=>{
 let el=e.target,k=el.dataset.glassParam;if(!k)return;
 prefs.glassCustom={...(prefs.glassCustom||{}),[k]:Number(el.value)};
 let out=document.querySelector('[data-glass-value="'+k+'"]');if(out)out.textContent=el.value;
 save();applyGlassAppearance();
});

// Reorder learning languages with a pointer handle, including touch.
let languageDrag=null;
function animateLanguageRows(list,before){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(let row of list.querySelectorAll('.language-order-item')){
  let old=before.get(row);if(!old)continue;
  let dy=old.top-row.getBoundingClientRect().top;
  if(Math.abs(dy)>1)row.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.2,.75,.2,1)'});
 }
}
document.addEventListener('pointerdown',e=>{
 let handle=e.target.closest('[data-drag-lang]');if(!handle||e.button!==0)return;
 let item=handle.closest('.language-order-item'),list=item.parentElement,row=item.querySelector('.orderrow'),r=row.getBoundingClientRect();
 e.preventDefault();handle.setPointerCapture(e.pointerId);
 let ghost=row.cloneNode(true);ghost.className='orderrow language-drag-ghost';ghost.setAttribute('aria-hidden','true');ghost.inert=true;
 Object.assign(ghost.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 document.body.append(ghost);
 languageDrag={handle,item,list,ghost,pointer:e.pointerId,offset:e.clientY-r.top,original:[...list.children]};
 item.classList.add('dragging-language');
});
document.addEventListener('pointermove',e=>{
 let d=languageDrag;if(!d||d.pointer!==e.pointerId)return;
 d.ghost.style.top=(e.clientY-d.offset)+'px';
 if(e.clientY<65)window.scrollBy(0,-12);else if(e.clientY>innerHeight-65)window.scrollBy(0,12);
 let others=[...d.list.querySelectorAll('.language-order-item')].filter(x=>x!==d.item&&x.dataset.orderLang!==prefs.native);
 let next=others.find(x=>{let r=x.getBoundingClientRect();return e.clientY<r.top+r.height/2});
 if((next&&d.item.nextElementSibling===next)||(!next&&d.item===d.list.lastElementChild))return;
 let before=new Map([...d.list.children].map(x=>[x,x.getBoundingClientRect()]));
 if(next)d.list.insertBefore(d.item,next);else d.list.append(d.item);
 try{d.handle.setPointerCapture(e.pointerId)}catch{}
 [...d.list.querySelectorAll('.language-order-item')].forEach((x,i)=>{let n=x.querySelector('.orderrow i');if(n)n.textContent=i+1});
 animateLanguageRows(d.list,before);
});
function finishLanguageDrag(e){
 let d=languageDrag;if(!d||d.pointer!==e.pointerId)return;
 languageDrag=null;d.item.classList.remove('dragging-language');
 if(e.type==='pointercancel')for(let row of d.original)d.list.append(row);
 let target=d.item.querySelector('.orderrow').getBoundingClientRect(),g=d.ghost.getBoundingClientRect();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let a=d.ghost.animate([{transform:'none',opacity:1},{transform:'translateY('+(target.top-g.top)+'px)',opacity:0}],{duration:170,easing:'ease-out',fill:'forwards'});
  a.finished.catch(()=>{}).finally(()=>d.ghost.remove());
 }else d.ghost.remove();
 let ids=[...d.list.querySelectorAll('.language-order-item')].map(x=>x.dataset.orderLang);
 prefs.languageOrder=ids;prefs.learn=ids.filter(l=>l!==prefs.native&&!isSignLanguage(l));prefs.signLangs=ids.filter(isSignLanguage);
 save();render();
}
document.addEventListener('pointerup',finishLanguageDrag);
document.addEventListener('pointercancel',finishLanguageDrag);
document.addEventListener('keydown',e=>{
 let h=e.target.closest('[data-drag-lang]');if(!h||!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();let ids=allLanguageOrder(),i=ids.indexOf(h.dataset.dragLang),j=i+(e.key==='ArrowUp'?-1:1);
 if(i<1||j<1||j>=ids.length)return;
 [ids[i],ids[j]]=[ids[j],ids[i]];prefs.languageOrder=ids;let signs=prefs.signLangs||[];
 prefs.learn=ids.filter(l=>l!==prefs.native&&!signs.includes(l));prefs.signLangs=ids.filter(l=>signs.includes(l));save();render();
 document.querySelector('[data-drag-lang="'+h.dataset.dragLang+'"]')?.focus();
});

document.addEventListener('change',e=>{
 if(e.target.id==='jaKana'){prefs.jaKana=e.target.value;save();if(prefs.jaKana!=='off')ensureKana();render()}
});

function closeNativeMenu(){
 let menu=document.querySelector('.native-menu:not([hidden])');if(!menu)return;
 menu.hidden=true;menu.parentElement.querySelector('[data-native-menu]')?.setAttribute('aria-expanded','false');
}
document.addEventListener('click',e=>{
 let trigger=e.target.closest('[data-native-menu]'),choice=e.target.closest('[data-native-choice]');
 if(trigger){
  let menu=trigger.parentElement.querySelector('.native-menu'),open=menu.hidden;
  closeNativeMenu();menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
  if(open){let input=menu.querySelector('input');input.value='';menu.querySelector('.own-language-options').innerHTML=ownLanguageChoices();input.focus()}
  return;
 }
 if(choice){
  let select=document.getElementById('native');if(select){select.value=choice.dataset.nativeChoice;closeNativeMenu();select.dispatchEvent(new Event('change',{bubbles:true}))}
  return;
 }
 if(!e.target.closest('.native-menu'))closeNativeMenu();
});
document.addEventListener('keydown',e=>{
 let menu=document.querySelector('.native-menu:not([hidden])');if(!menu)return;
 let buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();let trigger=menu.parentElement.querySelector('[data-native-menu]');closeNativeMenu();trigger?.focus()}
 else if(buttons.length&&(['ArrowDown','ArrowUp'].includes(e.key)||(!e.target.matches('input')&&['Home','End'].includes(e.key)))){
  e.preventDefault();let j=e.key==='Home'?0:e.key==='End'?buttons.length-1:i<0?(e.key==='ArrowDown'?0:buttons.length-1):(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[j]?.focus();
 }
});

function closeAddMenu(){
 let menu=document.querySelector('.add-language-picker .native-menu');if(menu){menu.hidden=true;menu.parentElement.querySelector('[data-add-menu]')?.setAttribute('aria-expanded','false')}
}
document.addEventListener('click',e=>{
 let trigger=e.target.closest('[data-add-menu]'),choice=e.target.closest('[data-add-choice]');
 if(trigger){let menu=trigger.parentElement.querySelector('.native-menu'),open=menu.hidden;closeAddMenu();menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(open)menu.querySelector('input')?.focus();return}
 if(choice){let select=document.getElementById('addLanguage'),trigger=choice.closest('.add-language-picker').querySelector('[data-add-menu]');if(select){let id=choice.dataset.addChoice;if(![...select.options].some(o=>o.value===id))select.add(new Option(catalogById.get(id)?.vernacularName||languageDisplay(id),id));select.value=id;trigger.textContent=languageDisplay(select.value)+' ▾'}closeAddMenu();trigger.focus();return}
 if(!e.target.closest('.add-language-picker'))closeAddMenu();
});
document.addEventListener('keydown',e=>{
 let menu=document.querySelector('.add-language-picker .native-menu:not([hidden])');if(!menu)return;
 let buttons=[...menu.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
 if(e.key==='Escape'){e.preventDefault();closeAddMenu();menu.parentElement.querySelector('[data-add-menu]')?.focus()}
 else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();let j=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[j]?.focus()}
});

document.addEventListener('input',e=>{
 if(e.target.id==='ownLanguageSearch'){let box=e.target.parentElement.querySelector('.own-language-options');if(box)box.innerHTML=ownLanguageChoices(e.target.value)}
 if(e.target.id==='catalogSearch'){let box=e.target.parentElement.querySelector('.catalog-options');if(box)box.innerHTML=addLanguageChoices(e.target.value)}
});
loadLanguageCatalog();

// Show the current year's official yeartext once per browser session.
async function startYeartextIntro(){
 let year=new Date().getFullYear(),lang=prefs.native,key='mr-yeartext:'+year+':'+lang;
 try{if(sessionStorage.getItem(key))return}catch{}
 let data=null;
 try{data=JSON.parse(localStorage.getItem(key)||'null')}catch{}
 if(!data){
  try{let r=await fetch('/knowledge-helper/yeartexts.json');let seed=await r.json();if(seed[lang]?.year===year)data=seed[lang]}catch{}
 }
 if(!data){
  try{let r=await fetch('/knowledge-helper/api/yeartext?year='+year+'&lang='+encodeURIComponent(lang),{signal:AbortSignal.timeout(2500)});if(r.ok)data=await r.json()}catch{}
 }
 if(!data?.text)return;
 try{localStorage.setItem(key,JSON.stringify(data));sessionStorage.setItem(key,'1')}catch{}
 let overlay=document.createElement('div');overlay.className='yeartext-intro';
 overlay.setAttribute('role','status');
 overlay.innerHTML='<div class="yeartext-card"><div class="yeartext-kicker">'+year+'년 연표어</div><div class="yeartext-verse" dir="auto">“'+esc(data.text)+'”</div><div class="yeartext-ref">'+esc(data.reference)+'</div></div>';
 document.body.append(overlay);
 let card=overlay.firstElementChild,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dismiss=async()=>{
  if(!overlay.isConnected)return;
  let home=[...document.querySelectorAll('.home-brand .brandmark,.home-mobile')].find(x=>x.getBoundingClientRect().width&&x.getBoundingClientRect().height);
  let a=card.getBoundingClientRect(),b=home?.getBoundingClientRect();
  let transform=b?'translate('+((b.left+b.width/2)-(a.left+a.width/2))+'px,'+((b.top+b.height/2)-(a.top+a.height/2))+'px) scale('+Math.min(b.width/a.width,b.height/a.height)+')':'scale(.1)';
  try{
   await Promise.all([
    card.animate([{transform:'none',opacity:1},{transform:reduced?'none':transform,opacity:0}],{duration:reduced?180:650,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'}).finished,
    overlay.animate([{backgroundColor:'var(--surface)'},{backgroundColor:'transparent'}],{duration:reduced?180:650,fill:'forwards'}).finished
   ]);
  }catch{}
  overlay.remove();
 };
 overlay.addEventListener('click',dismiss,{once:true});
 setTimeout(dismiss,2400);
}
startYeartextIntro();



function measureNavCaption(e){
 let button=e.target.closest('.nav-glass .navitem');if(!button)return;
 let caption=button.querySelector('.nav-caption'),text=caption?.querySelector('.nav-caption-text');if(!text)return;
 let distance=Math.max(0,text.scrollWidth-caption.clientWidth);
 caption.classList.toggle('is-overflowing',distance>1);
 caption.style.setProperty('--nav-travel',-distance+'px');
 caption.style.setProperty('--nav-duration',Math.max(2.4,distance/22)+'s');
}
document.addEventListener('pointerover',measureNavCaption);
document.addEventListener('focusin',measureNavCaption);

// Touch devices open the speaker choices explicitly.
document.addEventListener('click',e=>{
 if(!matchMedia('(hover: none)').matches)return;
 let button=e.target.closest('.listen-options > .language-listen');
 document.querySelectorAll('.listen-options.touch-open').forEach(w=>{if(!w.contains(e.target))w.classList.remove('touch-open')});
 if(button){
  e.preventDefault();e.stopImmediatePropagation();
  let w=button.closest('.listen-options');w.classList.toggle('touch-open');
  button.setAttribute('aria-expanded',String(w.classList.contains('touch-open')));
 }else if(e.target.closest('.listen-options-panel button')){
  let w=e.target.closest('.listen-options');setTimeout(()=>w?.classList.remove('touch-open'),0);
 }
},true);
function positionListenChoices(e){
 let w=e.target.closest?.('.listen-options');if(!w)return;
 let panel=w.querySelector('.listen-options-panel');if(!panel)return;
 let available=window.innerWidth-w.getBoundingClientRect().right-8;
 w.style.setProperty('--listen-shift',Math.min(0,available-Math.max(132,panel.offsetWidth))+'px');
}
document.addEventListener('pointerover',positionListenChoices,{passive:true});
document.addEventListener('focusin',positionListenChoices);
document.addEventListener('click',positionListenChoices,true);
