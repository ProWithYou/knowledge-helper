// Rotate the visible meridians of the home globe on hover or keyboard focus.
(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),ns='http://www.w3.org/2000/svg';
 let frame=0,mark=null,angle=0,last=0;
 function draw(t){
  if(!mark||!mark.isConnected){stop();return}
  if(last)angle+=(t-last)*0.0018;
  last=t;
  const path=mark.querySelector('.globe-meridians');
  let d='';
  for(let k=0;k<4;k++){
   let lon=angle+k*Math.PI/2;
   if(Math.cos(lon)<0)continue;
   for(let j=0;j<=32;j++){
    let lat=-Math.PI/2+j*Math.PI/32;
    let x=32+19*Math.cos(lat)*Math.sin(lon),y=32+19*Math.sin(lat);
    d+=(j?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
   }
  }
  path.setAttribute('d',d);frame=requestAnimationFrame(draw);
 }
 function stop(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;last=0;angle=0;
  mark?.classList.remove('globe-moving');mark=null;
 }
 function start(button){
  if(reduced.matches)return;
  let m=button?.querySelector('.brandmark');if(!m||mark===m)return;
  stop();mark=m;
  if(!m.querySelector('.globe-motion')){
   let svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('class','globe-motion');svg.setAttribute('aria-hidden','true');
   svg.innerHTML='<g fill="none" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="19"/><path d="M13 32h38M17 21.5c9 5 21 5 30 0M17 42.5c9-5 21-5 30 0" opacity=".9"/><path class="globe-meridians"/></g>';
   m.append(svg);
  }
  m.classList.add('globe-moving');frame=requestAnimationFrame(draw);
 }
 document.addEventListener('pointerover',e=>{let b=e.target.closest?.('.home-brand');if(b&&e.pointerType==='mouse')start(b)});
 document.addEventListener('pointerout',e=>{let b=e.target.closest?.('.home-brand');if(b&&!b.contains(e.relatedTarget)&&!b.matches(':focus-visible'))stop()});
 document.addEventListener('focusin',e=>{if(e.target.matches?.('.home-brand:focus-visible'))start(e.target)});
 document.addEventListener('focusout',e=>{if(e.target.matches?.('.home-brand'))stop()});
 window.addEventListener('blur',stop);reduced.addEventListener('change',stop);
})();
