const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(process.argv[2]),dir=path.join(root,'pages-data'),colors={};
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
for(let year=2020;year<=2100;year++)for(let week=1;week<=53;week++){
 for(let lang of ['ko','en','ru','zh','ja','es','fr']){
  let body={kind:'weekend',year,week,languages:[lang]};
  let file=path.join(dir,hash('/api/sync\n'+JSON.stringify(body))+'.json');
  if(!fs.existsSync(file))continue;
  try{
   let result=JSON.parse(fs.readFileSync(file,'utf8')).results?.[lang],color=result?.header?.color;
   if(/^#[0-9a-f]{6}$/i.test(color||'')){
    colors[year+':'+week]={color,url:result.url};break;
   }
  }catch{}
 }
}
fs.writeFileSync(path.join(dir,'weekend-colors.json'),JSON.stringify(colors));
console.log('Weekend colors:',Object.keys(colors).length);
