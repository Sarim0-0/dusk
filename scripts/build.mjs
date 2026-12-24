import fs from 'node:fs';
import {build} from 'esbuild';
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
fs.cpSync('drizzle','dist/drizzle',{recursive:true});
await build({
  entryPoints:['worker/entry.js'],bundle:true,format:'esm',platform:'neutral',target:'es2022',
  outfile:'dist/server/index.js',external:['node:*'],conditions:['workerd','worker','browser'],
  banner:{js:'const GAME_HTML='+JSON.stringify(html)+';'}
});
console.log('Built Dusk Worker');
