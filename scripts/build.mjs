import fs from 'node:fs';
import {resolve} from 'node:path';
const read=name=>fs.readFileSync(resolve('client',name),'utf8');
const uri=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(resolve('client',file)).toString('base64');
const scripts=[];
let html=read('index.html').replace(/<script defer src="([^"]+)"><\/script>/g,(_,name)=>{
  scripts.push('<script>\n'+read(name)+'\n</script>');return '';
}).replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+read(name)+'\n</style>')
.replace(/assets\/(nook|city|lake)\.webp/g,name=>uri(name,'image/webp'))
.replace('assets/moon.svg',uri('assets/moon.svg','image/svg+xml'))
.replace('</body>',()=>scripts.join('\n')+'\n</body>');
if(process.argv[2])fs.writeFileSync(process.argv[2],html);
html=html.replace('<html lang="en">','<html lang="en" data-street>');
fs.mkdirSync('dist/server',{recursive:true});
fs.mkdirSync('dist/.openai',{recursive:true});
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
fs.cpSync('drizzle','dist/drizzle',{recursive:true});
fs.writeFileSync('dist/server/index.js','const GAME_HTML='+JSON.stringify(html)+';\n'+fs.readFileSync('worker/index.js','utf8'));
console.log('Built Dusk Worker');
