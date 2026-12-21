// Offline design review. No pairing UI, credential input or external assets.
import {readFileSync,writeFileSync} from 'node:fs';
import {build} from 'vite';
const read = p=>readFileSync(p,'utf8');
const encode = p=>readFileSync(p).toString('base64');
const result = await build({
  configFile:false,
  build:{
    write:false, target:'es2022',minify:'esbuild',
    lib:{entry:'src/app.js',formats:['iife'],name:'SteamFunnel'},
    rollupOptions:{output:{inlineDynamicImports:true}},
  }
});
const code = result[0].output.find(f=>f.type==='chunk').code
  .replaceAll('/funnel.glb','data:model/gltf-binary;base64,'+encode('public/funnel.glb'))
  .replaceAll('</script','<\\/script');
const html=read('index.html')
  .replace(/<link rel="preload"[^>]*>/g,'')
  .replaceAll('/mark.svg','data:image/svg+xml;base64,'+encode('public/mark.svg'))
  .replace('<link rel="stylesheet" href="/src/style.css">',()=>'<style>'+read('src/style.css').replace(/\/fonts\/([a-z-]+\.woff2)/g,(_,name)=>'data:font/woff2;base64,'+encode('public/fonts/'+name))+'</style>')
  .replace('<script type="module" src="/src/app.js"></script>',()=>'<script>'+code+
    '\n</script>')
  .replace('<head>', '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; font-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; connect-src data:; form-action \'none\'">');
writeFileSync(process.argv[2] || 'dist/Steam-Funnel-Preview.html',html+'\n<!-- '+read('public/three-license.txt')+' -->');
