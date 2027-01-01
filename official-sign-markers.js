const codes={kvk:'KSL',ase:'ASL'};
function seconds(value){
 if(typeof value==='number')return value;
 if(typeof value!=='string')return NaN;
 return value.split(':').reduce((n,x)=>n*60+Number(x),0);
}
async function officialMarkers(lang,book,chapter){
 const code=codes[lang];if(!code)throw Error('지원하지 않는 수어입니다.');
 const url='https://b.jw-cdn.org/apis/pub-media/GETPUBMEDIALINKS?output=json&pub=nwt&booknum='+book+'&track='+chapter+'&fileformat=MP4&alllangs=0&langwritten='+code+'&txtCMSLang='+code;
 const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
 if(!response.ok)throw Error('공식 수어 시간표 응답 '+response.status);
 const data=await response.json();
 const files=data.files?.[code]?.MP4||[];
 const file=files.filter(f=>f.file?.url&&Number(f.markers?.bibleBookNumber)===book&&Number(f.markers?.bibleBookChapter)===chapter&&f.markers?.markers?.length).sort((a,b)=>b.frameHeight-a.frameHeight)[0];
 if(!file)throw Error('공식 절별 시간표가 없습니다.');
 const u=new URL(file.file.url);
 if(u.protocol!=='https:'||!/(^|\.)jw-cdn\.org$/.test(u.hostname))throw Error('영상 주소 오류');
 let starts={},ends={};
 for(let m of file.markers.markers){
  let verse=Number(m.verseNumber),start=seconds(m.startTime),duration=seconds(m.duration);
  if(!Number.isInteger(verse)||verse<1||verse>176||!Number.isFinite(start)||start<0)continue;
  starts[verse]=start;if(Number.isFinite(duration)&&duration>0)ends[verse]=start+duration;
 }
 if(!Object.keys(starts).length)throw Error('공식 절별 시간표가 없습니다.');
 return {url:u.href,starts,ends,source:'official'};
}
module.exports={officialMarkers,codes};
