import * as esbuild from 'esbuild';import fs from 'fs';import path from 'path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');const test=process.argv.includes('--test');const out=test?root+'/dist-test':root;
fs.mkdirSync(out,{recursive:true});
const r=await esbuild.build({entryPoints:[root+'/src/main.js'],bundle:true,minify:!test,format:'esm',target:['es2022','safari16'],outfile:out+'/app.js',metafile:true,logLevel:'warning',define:{TEST:String(test)},alias:{NET:root+(test?'/tools/net-test.js':'/src/net.js')},nodePaths:[root+'/node_modules']});
if(test){for(const f of['index.html','style.css','manifest.webmanifest'])fs.copyFileSync(root+'/'+f,out+'/'+f);fs.rmSync(out+'/a',{recursive:true,force:true});fs.cpSync(root+'/a',out+'/a',{recursive:true});}
if(!test){const v=(await import('crypto')).createHash('md5').update(fs.readFileSync(out+'/app.js')).update(fs.readFileSync(out+'/style.css')).digest('hex').slice(0,8);const h=fs.readFileSync(out+'/index.html','utf8').replace(/(app\.js|style\.css)(\?v=\w+)?"/g,(m,f)=>f+'?v='+v+'"');fs.writeFileSync(out+'/index.html',h);}
console.log((fs.statSync(out+'/app.js').size/1024).toFixed(0)+' KB app.js');
