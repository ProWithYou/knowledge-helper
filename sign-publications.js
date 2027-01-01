const codes={kvk:'KSL',ase:'ASL'};
function seconds(s){return typeof s==='number'?s:String(s).split(':').reduce((a,v)=>a*60+Number(v),0)}
async function issueSigns(year,month,lang){
 const code=codes[lang];if(!code)throw Error('Unsupported sign language');
 const issue=String(year)+String(month).padStart(2,'0');
 const url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=mwb&issue='+issue+'&fileformat=MP4&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
 const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('Sign media '+r.status);
 const j=await r.json(),docs={};
 for(const f of (j.files?.[code]?.MP4||[]).sort((a,b)=>(b.frameHeight||0)-(a.frameHeight||0))){
  let m=f.markers,id=m?.documentId;if(!id||!m.markers?.length||!f.file?.url||docs[id])continue;
  const u=new URL(f.file.url);if(u.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(u.hostname))continue;
  let ranges={};for(const p of m.markers){let start=seconds(p.startTime),duration=seconds(p.duration);if(p.mepsParagraphId&&Number.isFinite(start)&&duration>0)ranges[String(p.mepsParagraphId)] = [start,start+duration]}
  docs[id]={url:u.href,ranges};
 }
 return docs;
}
module.exports={issueSigns,codes};
