// The home globe turns on entry and remains a transparent, still symbol.
(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),ns='http://www.w3.org/2000/svg';
 let home=false,hover=false,focused=false,autoStart=null,frame=0,angle=0,last=0,mark=null;
 function ensureGlobe(m){
  let svg=m.querySelector('.globe-motion');
  if(!svg){
   svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('class','globe-motion');svg.setAttribute('aria-hidden','true');
   svg.innerHTML='<g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="19"/><path d="M13 32h38M17 21.5c9 5 21 5 30 0M17 42.5c9-5 21-5 30 0" opacity=".9"/><path class="globe-meridians"/></g>';
   m.append(svg);
  }
  return svg.querySelector('.globe-meridians');
 }
 function paint(m,a){
  let path=ensureGlobe(m),d='';
  for(let k=0;k<4;k++){
   let lon=a+k*Math.PI/2;if(Math.cos(lon)<0)continue;
   for(let j=0;j<=32;j++){
    let lat=-Math.PI/2+j*Math.PI/32,x=32+19*Math.cos(lat)*Math.sin(lon),y=32+19*Math.sin(lat);
    d+=(j?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
   }
  }
  path.setAttribute('d',d);
 }
 function tick(t){
  frame=0;if(!mark?.isConnected)return;
  if(reduced.matches){autoStart=null;hover=false;focused=false}
  if(hover||focused){
   if(last)angle+=(t-last)*.0018;
  }else if(autoStart!==null){
   let progress=Math.min(1,(t-autoStart)/3500);
   angle=2*Math.PI*(progress*progress*(3-2*progress));
   if(progress===1){autoStart=null;angle=0}
  }else angle=0;
  last=t;paint(mark,angle);
  if(hover||focused||autoStart!==null)frame=requestAnimationFrame(tick);
  else{last=0;mark.classList.remove('globe-moving')}
 }
 function schedule(m){
  if(!m)return;
  if(mark!==m){if(frame)cancelAnimationFrame(frame);frame=0;last=0;mark=m}
  m.classList.add('globe-moving');if(!frame)frame=requestAnimationFrame(tick);
 }
 function sync(){
  let button=document.querySelector('.home-brand'),m=button?.querySelector('.brandmark');
  let next=!!document.querySelector('.main[data-page="home"]');
  if(!m)return;
  if(next!==home){
   home=next;autoStart=home&&!reduced.matches?performance.now():null;angle=0;last=0;
  }
  button.classList.toggle('is-home-current',home);
  if(home||hover||focused){
   paint(m,angle);if(autoStart!==null||hover||focused)schedule(m);
  }else{
   if(frame)cancelAnimationFrame(frame);frame=0;mark=null;last=0;angle=0;
   m.classList.remove('globe-moving');
  }
 }
 function enter(){if(reduced.matches)return;autoStart=null;angle=0;last=0;schedule(document.querySelector('.home-brand .brandmark'))}
 function leave(){if(hover||focused)return;autoStart=null;angle=0;last=0;if(frame)cancelAnimationFrame(frame);frame=0;mark?.classList.remove('globe-moving');if(home&&mark?.isConnected)paint(mark,0)}
 document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&e.target.closest?.('.home-brand')){if(!hover){hover=true;enter()}}});
 document.addEventListener('pointerout',e=>{let b=e.target.closest?.('.home-brand');if(b&&!b.contains(e.relatedTarget)){hover=false;leave()}});
 document.addEventListener('focusin',e=>{if(e.target.matches?.('.home-brand:focus-visible')){focused=true;enter()}});
 document.addEventListener('focusout',e=>{if(e.target.matches?.('.home-brand')){focused=false;leave()}});
 window.addEventListener('blur',()=>{hover=false;focused=false;leave()});
 reduced.addEventListener('change',()=>{hover=false;focused=false;autoStart=null;leave();sync()});
 const app=document.getElementById('app');
 if(app)new MutationObserver(sync).observe(app,{childList:true});
 sync();
})();
