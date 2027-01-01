const fs=require('fs'),path=require('path'),{parse}=require('../server');
const root=path.resolve(__dirname,'..'),snapshot=JSON.parse(fs.readFileSync(path.join(root,'public/wcg-23.json')));
function walk(n,fn,out=[]){if(!n||typeof n==='string')return out;if(fn(n))out.push(n);for(const c of n.children||[])walk(c,fn,out);return out}
function text(n){return typeof n==='string'?n:(n?.children||[]).map(text).join(' ').replace(/\s+/g,' ').trim()}
async function main(){
 let docs=Object.values(snapshot.docs),dir=process.argv[2],out={};
 if(dir)for(const f of fs.readdirSync(dir)){if(f.endsWith('.json'))docs.push(JSON.parse(fs.readFileSync(path.join(dir,f))))}
 const unique=[...new Map(docs.filter(d=>d.url).map(d=>[d.url,d])).values()];
 let i=0;
 async function worker(){
  while(i<unique.length){
   const d=unique[i++];
   try{
    const r=await fetch(d.url,{signal:AbortSignal.timeout(25000)});if(!r.ok)continue;
    const tree=parse(await r.text()),figs=walk(tree,n=>n.tag==='figure'),ids=new Map(walk(tree,n=>!!n.attrs.id).map(n=>[n.attrs.id,n]));
    let images={};
    for(const fig of figs){
     const img=walk(fig,n=>n.tag==='img'&&!!n.attrs.src)[0];if(!img)continue;
     const src=img.attrs.src;if(!/\/wol\/mp\//.test(src))continue;
     const key=src.match(/\/([^/?]+)(?:\?|$)/)?.[1];if(!key)continue;
     const described=(img.attrs['aria-describedby']||'').split(/\s+/).map(id=>text(ids.get(id))).filter(Boolean);
     const caption=walk(fig,n=>n.tag==='figcaption').map(text).filter(Boolean);
     const description=[...new Set([img.attrs.alt||'',img.attrs['aria-label']||'',...described,...caption].filter(Boolean))].join(' ');
     if(description)images[key]=description;
    }
    if(Object.keys(images).length)out[d.url]=images;
   }catch(e){console.log(d.url,e.message)}
  }
 }
 await Promise.all(Array.from({length:4},worker));
 fs.writeFileSync(path.join(root,'public/study-image-descriptions.json'),JSON.stringify(out));console.log('Documents',Object.keys(out).length);
}
main().catch(e=>{console.error(e);process.exitCode=1});
