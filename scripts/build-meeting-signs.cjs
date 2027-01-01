const fs=require('fs'),path=require('path'),{issueSigns,codes}=require('../sign-publications');
const root=process.argv[2]||path.join(__dirname,'../public','meeting-signs');
fs.mkdirSync(root,{recursive:true});
const years=process.argv.slice(3).map(Number);if(!years.length)years.push(2025,2026,2027);
(async()=>{for(const lang of Object.keys(codes))for(const year of years)for(const month of [1,3,5,7,9,11]){
 let docs;for(let attempt=0;attempt<3;attempt++){try{docs=await issueSigns(year,month,lang);break}catch(e){if(attempt===2)console.error(lang,year,month,e.message)}}
 if(docs){fs.writeFileSync(path.join(root,lang+'-'+year+'-'+month+'.json'),JSON.stringify(docs));console.log(lang,year,month,Object.keys(docs).length)}
}})().catch(e=>{console.error(e);process.exitCode=1});
