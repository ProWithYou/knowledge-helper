// Build study-edition chapter snapshots from the official WOL pages.
const fs=require('fs'),path=require('path'),{parse}=require('../server');
const out=process.argv[2],langs={ko:['ko','r8','lp-ko','연구용 성경 (신세연)'],en:['en','r1','lp-e','Study Bible (nwtsty)'],ru:['ru','r2','lp-u','Учебная Библия (nwtsty)'],es:['es','r4','lp-s','Biblia de estudio (nwtsty)'],fr:['fr','r30','lp-f','Bible d’étude (nwtsty)'],ja:['ja','r7','lp-j','スタディー版聖書（新世ス）'],zh:['cmn-Hans','r23','lp-chs','精读本圣经 (nwtsty)'],zht:['cmn-Hant','r24','lp-ch','精讀本聖經 (nwtsty)']};
function walk(n,p,out=[]){if(typeof n==='string')return out;if(p(n))out.push(n);for(let c of n.children||[])walk(c,p,out);return out}
const cls=(n,c)=>(n.attrs.class||'').split(/\s+/).includes(c);
function clean(n){if(typeof n==='string')return n;if(['sup','script','style'].includes(n.tag)||cls(n,'pageNum')||n.tag==='a'&&['vp','b','fn'].some(c=>cls(n,c)))return '';return n.children.map(clean).join('')}
async function chapter(l,b,c){
 let [site,region,lib,title]=langs[l],url='https://wol.jw.org/'+site+'/wol/b/'+region+'/'+lib+'/nwtsty/'+b+'/'+c;
 let r=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);
 let html=await r.text();if(!html.includes('value="nwtsty"'))throw Error('No study edition');
 let tree=parse(html),area=walk(tree,n=>cls(n,'bodyTxt'))[0]||walk(tree,n=>n.tag==='article')[0];if(!area)throw Error('No body');
 let verses=walk(area,n=>n.tag==='span'&&cls(n,'v')&&/^v\d+-\d+-\d+-\d+$/.test(n.attrs.id||'')).map(n=>({num:Number(n.attrs.id.split('-')[2]),text:clean(n).replace(/\s+/g,' ').trim()})).filter(v=>v.text.length>1);
 if(!verses.length)throw Error('No verses');return {url,title,verses};
}
fs.mkdirSync(out,{recursive:true});
let jobs=[];for(let l of Object.keys(langs))for(let b=1;b<=66;b++)jobs.push([l,b]);
const counts=[50,40,27,36,34,24,21,4,31,24,22,25,29,36,10,13,10,42,150,31,12,8,66,52,5,48,12,14,3,9,1,4,7,3,3,3,2,14,4,28,16,24,21,28,16,16,13,6,6,4,4,5,3,6,4,3,1,13,5,5,3,5,1,1,1,22];
let completed=0,failed=0;
async function worker(){while(jobs.length){let [l,b]=jobs.shift(),file=path.join(out,l+'-'+b+'.json'),data={};try{data=JSON.parse(fs.readFileSync(file))}catch{}
 for(let c=1;c<=counts[b-1];c++){if(data[c])continue;try{data[c]=await chapter(l,b,c)}catch(e){failed++;if(failed<12)console.error(l,b,c,e.message);if(String(e.message).includes('429'))await new Promise(r=>setTimeout(r,5000))}
 if(c%10===0)fs.writeFileSync(file,JSON.stringify(data));}
 fs.writeFileSync(file,JSON.stringify(data));if(++completed%25===0)console.log('Books',completed,'failed chapters',failed);
}}
Promise.all(Array.from({length:8},worker)).then(()=>console.log('Done',completed,failed)).catch(console.error);
