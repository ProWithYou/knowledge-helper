const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||path.join(root,'_site'));
const base='/knowledge-helper/',origin=process.env.READER_ORIGIN||'http://127.0.0.1:4173';
const languages=['ko','en','ru','zh','ja'];
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const key=(route,body)=>route+'\n'+JSON.stringify(body);
const date=d=>d.toISOString().slice(0,10);
function week(d){let x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));x.setUTCDate(x.getUTCDate()+4-(x.getUTCDay()||7));let year=x.getUTCFullYear();return {year,week:Math.ceil(((x-Date.UTC(year,0,1))/86400000+1)/7)}}
async function main(){
 fs.rmSync(out,{recursive:true,force:true});fs.cpSync(path.join(root,'public'),out,{recursive:true});
 fs.mkdirSync(path.join(out,'pages-data'),{recursive:true});
 fs.writeFileSync(path.join(out,'.nojekyll'),'');
 const html=path.join(out,'index.html');fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace(/(src|href)="\//g,'$1="'+base));
 for(const name of ['app.js','study-tools.js','reading-aids.js','liquid-glass.js','alignment.js','daily-alignment.js','semantic-check.js','style.css']){
  const file=path.join(out,name);if(!fs.existsSync(file))continue;
  let s=fs.readFileSync(file,'utf8').replace(/(['"`])\/(?!\/)/g,'$1'+base);
  fs.writeFileSync(file,s);
 }
 let jobs=[],now=new Date();
 for(let n=-7;n<=14;n++){let d=new Date(+now+n*86400000);for(const lang of languages)jobs.push(['/api/daily',{date:date(d),lang}])}
 for(let n=-1;n<=2;n++){let w=week(new Date(+now+n*7*86400000));for(const kind of ['weekday','weekend'])jobs.push(['/api/sync',{kind,year:w.year,week:w.week,languages}]);jobs.push(['/api/availability',{year:w.year,week:w.week,languages}])}
 for(let chapter=1;chapter<=3;chapter++)jobs.push(['/api/bible',{book:1,chapter,languages,versions:{}}]);
 let cursor=0,ok=0,failed=0;
 async function worker(){while(cursor<jobs.length){let [route,body]=jobs[cursor++];try{
  let r=await fetch(origin+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(180000)});
  if(!r.ok)throw Error(r.status);let data=await r.json();
  // Store per-language variants so visitors can use any language order.
  if([' /api/sync','/api/bible','/api/availability','/api/sync'].includes(route)&&body.languages){
   for(const l of body.languages){
    let b={...body,languages:[l]},v=data;
    if(route==='/api/sync')v={...data,results:{[l]:data.results?.[l]},errors:[]};
    if(route==='/api/bible')v={...data,results:{[l]:data.results?.[l]},urls:{[l]:data.urls?.[l]},audio:{[l]:data.audio?.[l]},editions:{[l]:data.editions?.[l]},errors:[]};
    if(route==='/api/availability')v={...data,available:{[l]:data.available?.[l]},errors:[]};
    fs.writeFileSync(path.join(out,'pages-data',hash(key(route,b))+'.json'),JSON.stringify(v));
   }
  }
  fs.writeFileSync(path.join(out,'pages-data',hash(key(route,body))+'.json'),JSON.stringify(data));ok++;
 }catch(e){failed++;if(route!=='/api/daily')console.error(route,JSON.stringify(body).slice(0,140),e.message)}}}
 await Promise.all(Array.from({length:4},worker));console.log('Snapshots',ok,'failed',failed,'of',jobs.length);
 if(ok<languages.length)throw Error('Official data unavailable');
 fs.writeFileSync(path.join(out,'pages-bridge.js'),fs.readFileSync(path.join(__dirname,'pages-bridge.js'),'utf8').replaceAll('__BASE__',base));
 let h=fs.readFileSync(html,'utf8');fs.writeFileSync(html,h.replace('<script src="'+base+'app.js">','<script src="'+base+'pages-bridge.js"></script><script src="'+base+'app.js">'));
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
