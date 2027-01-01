// Monotonic alignment of translated passages. Keep ambiguous many-to-one
// matches together so no translation is duplicated or discarded.
(function(root){
 function size(s){return Math.max(1,(String(s).match(/[\p{L}\p{N}]/gu)||[]).length)}
 function nums(s){return (String(s).match(/\d+/g)||[]).join(',')}
 function pairs(a,b){
  const n=a.length,m=b.length;
  if(!n||!m)return [];
  if(n*m>40000)return [{a:0,ae:n,b:0,be:m}];
  let ta=a.reduce((v,s)=>v+size(s),0),tb=b.reduce((v,s)=>v+size(s),0);
  let w=m+1,dist=new Float64Array((n+1)*w).fill(Infinity),prev=new Uint8Array((n+1)*w);
  const steps=[[1,1],[1,2],[2,1],[1,3],[3,1]];
  dist[0]=0;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   let d=dist[i*w+j];if(!Number.isFinite(d))continue;
   steps.forEach(([x,y],k)=>{
    if(i+x>n||j+y>m)return;
    let aa=a.slice(i,i+x).join(' '),bb=b.slice(j,j+y).join(' ');
    let ratio=(size(aa)/ta)/(size(bb)/tb);
    let cost=Math.abs(Math.log(ratio))*.8+(x+y-2)*.52;
    let na=nums(aa),nb=nums(bb);
    if(na&&nb)cost+=na===nb?-.5:.7;
    if(/[?？]\s*$/.test(aa)!==/[?？]\s*$/.test(bb))cost+=.3;
    let z=(i+x)*w+j+y;
    if(d+cost<dist[z]){dist[z]=d+cost;prev[z]=k+1}
   });
  }
  if(!prev[n*w+m])return [{a:0,ae:n,b:0,be:m}];
  let out=[],i=n,j=m;
  while(i||j){
   let [x,y]=steps[prev[i*w+j]-1];out.push({a:i-x,ae:i,b:j-y,be:j});i-=x;j-=y;
  }
  return out.reverse();
 }
 function group(base,translations,join){
  if(!base.length)return [];
  let maps={};
  for(let [l,arr] of Object.entries(translations))if(arr.length)maps[l]={arr,p:pairs(base,arr)};
  let cuts=Array.from({length:base.length+1},(_,i)=>i);
  for(let {p} of Object.values(maps)){
   let allowed=new Set([0,...p.map(x=>x.ae)]);
   cuts=cuts.filter(i=>allowed.has(i));
  }
  let out=[];
  for(let i=1;i<cuts.length;i++){
   let a=cuts[i-1],ae=cuts[i],lines={};
   for(let [l,{arr,p}] of Object.entries(maps)){
    let matches=p.filter(x=>x.a>=a&&x.ae<=ae);
    if(matches.length)lines[l]=join(arr.slice(matches[0].b,matches[matches.length-1].be));
   }
   out.push({base:join(base.slice(a,ae)),translations:lines});
  }
  return out;
 }
 const api={pairs,group};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DailyAlignment=api;
})(typeof window==='undefined'?globalThis:window);
