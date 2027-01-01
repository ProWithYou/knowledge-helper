const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(process.argv[2]),dir=path.join(root,'pages-data'),index={};
function add(lang,p){
 let body={lang,path:p},id=crypto.createHash('sha256').update('/api/catalog\n'+JSON.stringify(body)).digest('hex');
 let file=path.join(dir,id+'.json');if(!fs.existsSync(file))return null;
 index[JSON.stringify([lang,p])]=id;
 try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{return null}
}
for(let l of ['ko','en','ru','zh','ja']){
 let rootData=add(l,[]);for(let i=0;i<(rootData?.cards?.length||0);i++){
  let d=add(l,[i]);for(let j=0;j<(d?.cards?.length||0);j++)add(l,[i,j]);
 }
}
fs.writeFileSync(path.join(root,'catalog-index.json'),JSON.stringify(index));

require('./build-weekend-colors.cjs');
