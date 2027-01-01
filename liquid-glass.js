/* Reference glass surface and refraction adapted from Archis Vaze, liquid-glass (MIT).
   See vendor/liquid-glass-reference-LICENSE. */
/* Optical lens adapted from Dinggao UI 01-liquid-dock.
   Copyright (c) 2026 Vane (Dinggao · dinggao.design), MIT.
   See vendor/dinggao-ui-LICENSE. */
(function(){
 'use strict';
 const vertex=`#version 300 es
 const vec2 P[3]=vec2[3](vec2(-1.,-1.),vec2(3.,-1.),vec2(-1.,3.));
 out vec2 uv;
 void main(){vec2 p=P[gl_VertexID];uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
 const fragment=`#version 300 es
 precision highp float;
 in vec2 uv;out vec4 color;
 uniform sampler2D scene;uniform vec2 size;uniform float strength;uniform float dark;
 uniform float referenceMode;uniform float glassThickness;uniform float glassBezel;
 uniform float glassIOR;uniform float glassRadius;uniform float glassSpec;
 float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
 void main(){
  if(referenceMode>.5){
   vec2 p=(uv-.5)*size,halfSize=size*.5-vec2(.6);
   float r=clamp(glassRadius,1.,min(halfSize.x,halfSize.y));
   float sd=box(p,halfSize,r),distFromEdge=-sd;
   if(sd>0.){color=vec4(0.);return;}
   float bezel=max(1.,min(glassBezel,r));
   float t=clamp(distFromEdge/bezel,0.,1.);
   float h=pow(max(0.,1.-pow(1.-t,4.)),.25);
   float t2=min(t+.001,1.);
   float h2=pow(max(0.,1.-pow(1.-t2,4.)),.25);
   float dh=(h2-h)/.001;
   float slope=atan(dh*(glassThickness/bezel));
   float theta=asin(clamp(sin(slope)/glassIOR,-1.,1.));
   float displacement=h*glassThickness*(tan(slope)-tan(theta));
   vec2 grad=vec2(box(p+vec2(.5,0.),halfSize,r)-sd,
                  box(p+vec2(0.,.5),halfSize,r)-sd);
   grad=normalize(grad+vec2(.00001));
   vec2 offset=-grad*min(displacement,bezel*1.5)/size;
   vec3 c=texture(scene,clamp(uv+offset,0.,1.)).rgb;
   float rimDot=abs(dot(grad,normalize(vec2(.5,.7))));
   float rimFalloff=1.-smoothstep(0.,bezel*.4,distFromEdge);
   c+=vec3(pow(rimDot*rimFalloff,1.5)*glassSpec);
   float shadow=1.-smoothstep(0.,bezel*.6,distFromEdge);
   c*=mix(1.,.7,shadow*.3);
   float innerRim=smoothstep(0.,2.,distFromEdge)*(1.-smoothstep(2.,5.,distFromEdge));
   c+=vec3(innerRim*.15*glassSpec);
   color=vec4(clamp(c,0.,1.),smoothstep(0.,1.5,distFromEdge)*.94);return;
  }
  vec2 p=(uv-.5)*size,halfSize=size*.5-vec2(1.);
  float r=min(15.,min(halfSize.x,halfSize.y));
  float d=box(p,halfSize,r);
  float aa=max(.65,size.y/150.);
  float inside=1.-smoothstep(-aa,aa,d);
  if(inside<.001){color=vec4(0.);return;}
  vec2 q=abs(p)-halfSize+r;
  vec2 g=normalize(max(q,0.)*sign(p)+vec2(.0001));
  if(max(q.x,q.y)<0.)g=abs(p.x/halfSize.x)>abs(p.y/halfSize.y)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
  float edge=clamp(1.+d/max(1.,r*.78),0.,1.);
  vec2 shift=(-g*pow(edge,2.05)*7.*strength-p*.035)/size;
  vec3 glass=vec3(texture(scene,clamp(uv+shift*1.12,0.,1.)).r,
                  texture(scene,clamp(uv+shift,0.,1.)).g,
                  texture(scene,clamp(uv+shift*.88,0.,1.)).b);
  float rim=pow(edge,3.3);
  float light=max(0.,dot(g,normalize(vec2(-.62,.78))));
  float bounce=max(0.,dot(g,normalize(vec2(.62,-.78))));
  glass=mix(glass,vec3(1.),rim*pow(light,1.5)*mix(.7,.32,dark));
  glass+=vec3(.38,.48,.72)*rim*pow(bounce,1.9)*.19;
  float contour=smoothstep(.91,.99,edge);
  glass=mix(glass,mix(vec3(.58,.62,.76),vec3(1.),light),contour*.42);
  color=vec4(clamp(glass,0.,1.),inside*.94);
 }`;
 const lenses=new Map(),pool=[];let hovered=null,frame=0;
 function shader(gl,type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s}
 function create(el){
  if(pool.length){let obj=pool.pop();el.append(obj.canvas);el.classList.add('has-optical-lens');return obj}
  let canvas=document.createElement('canvas');canvas.className='optical-lens';canvas.setAttribute('aria-hidden','true');
  let gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,antialias:false,powerPreference:'low-power'});
  if(!gl)return null;
  let vs=shader(gl,gl.VERTEX_SHADER,vertex),fs=shader(gl,gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
  let program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.getExtension('WEBGL_lose_context')?.loseContext();return null}
  let tex=gl.createTexture(),vao=gl.createVertexArray();
  let obj={canvas,gl,program,tex,vao};el.append(canvas);el.classList.add('has-optical-lens');return obj;
 }
 function paint(el,obj){
  let {canvas,gl,program,tex,vao}=obj,r=el.getBoundingClientRect();
  if(r.width<2||r.height<2)return;
  let scale=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*scale),h=Math.round(r.height*scale);
  canvas.width=w;canvas.height=h;
  let source=document.createElement('canvas');source.width=w;source.height=h;
  let ctx=source.getContext('2d'),dark=document.body.classList.contains('dark'),active=el.classList.contains('active');
  let grad=ctx.createLinearGradient(0,0,w*.78,h);
  let colors=dark?(active?['#585378','#383553','#46446b']:['#4a4768','#302e49','#403b5a']):(active?['#f6f4ff','#dddaf7','#c9c5ec']:['#ffffff','#e7e4f8','#d8d4ef']);
  grad.addColorStop(0,colors[0]);grad.addColorStop(.55,colors[1]);grad.addColorStop(1,colors[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
  let sheen=ctx.createRadialGradient(w*.22,-h*.7,0,w*.22,-h*.7,w*.75);
  sheen.addColorStop(0,'rgba(255,255,255,.24)');sheen.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sheen;ctx.fillRect(0,0,w,h);
  gl.viewport(0,0,w,h);gl.useProgram(program);gl.bindVertexArray(vao);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
  gl.uniform1i(gl.getUniformLocation(program,'scene'),0);
  gl.uniform2f(gl.getUniformLocation(program,'size'),r.width,r.height);
  gl.uniform1f(gl.getUniformLocation(program,'strength'),active?.65:.42);
  gl.uniform1f(gl.getUniformLocation(program,'dark'),dark?1:0);
  let prefs=window.glassAppearanceValues||{};
  gl.uniform1f(gl.getUniformLocation(program,'referenceMode'),prefs.style==='classic'?0:1);
  for(let [name,value] of Object.entries({glassThickness:prefs.thickness||36,glassBezel:prefs.bezel||18,
   glassIOR:prefs.ior||2,glassRadius:prefs.radius||24,glassSpec:(prefs.spec??65)/100})){
   gl.uniform1f(gl.getUniformLocation(program,name),value);
  }
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 function dispose(el,obj){
  obj.canvas.remove();el.classList.remove('has-optical-lens');
  lenses.delete(el);
  if(pool.length<3){pool.push(obj);return}
  let {gl,tex,vao,program}=obj;gl.deleteTexture(tex);gl.deleteVertexArray(vao);gl.deleteProgram(program);
  gl.getExtension('WEBGL_lose_context')?.loseContext();
 }
 function sync(){
  frame=0;
  let solid=document.body.dataset.glassMode==='solid'||matchMedia('(prefers-reduced-transparency: reduce)').matches;
  let wanted=new Set(solid?[]:document.querySelectorAll('.navitem.active'));
  if(!solid&&hovered?.isConnected&&hoverGlassEnabled())wanted.add(hovered);
  for(let [el,obj] of lenses)if(!wanted.has(el)||!el.isConnected)dispose(el,obj);
  for(let el of wanted){let obj=lenses.get(el);if(!obj){obj=create(el);if(obj)lenses.set(el,obj)}if(obj)paint(el,obj)}
 }
 function hoverGlassEnabled(){return !matchMedia('(prefers-reduced-motion: reduce)').matches}
 function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
 document.addEventListener('pointerover',e=>{let el=e.target.closest?.('.navitem');if(el!==hovered){hovered=el||null;schedule()}},{passive:true});
 document.addEventListener('pointerout',e=>{if(hovered&&!hovered.contains(e.relatedTarget)){hovered=null;schedule()}},{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('glassappearancechange',schedule);
 let app=document.getElementById('app');if(app)new MutationObserver(schedule).observe(app,{childList:true});
 schedule();
})();


// Pointer-following light on glass controls. No ripple animation.
(function(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const selector='.navitem,.language-listen,.secondary,.primary,.smallbtn,.iconbtn,.book-tile,.chapter-tile,.nav-play-button,.home-brand,.bible-languages button,.weekpick button';
 let active=null,light=null;
 function clear(){
  light?.remove();if(active)active.classList.remove('glass-light-active');
  active=null;light=null;
 }
 function move(e){
  let b=e.target.closest?.(selector);
  if(e.pointerType!=='mouse'||reduced.matches||document.body.dataset.glassMode==='solid'){clear();return}
  if(b!==active){
   clear();if(!b||b.disabled)return;
   active=b;active.classList.add('glass-light-active');
   light=document.createElement('span');light.className='glass-pointer-light';light.setAttribute('aria-hidden','true');active.append(light);
  }
  if(!active||!light)return;
  let r=active.getBoundingClientRect();
  light.style.setProperty('--pointer-x',(e.clientX-r.left)+'px');
  light.style.setProperty('--pointer-y',(e.clientY-r.top)+'px');
 }
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerout',e=>{if(active&&!active.contains(e.relatedTarget))clear()},{passive:true});
 window.addEventListener('blur',clear);
 reduced.addEventListener('change',clear);
})();
