import {defineConfig} from 'vite';
import {createBridge} from './server/bridge.js';

// Local servers never forward requests to a production relay.
function localRelay(server) {
  const storage = new Map();
  const bridge = createBridge(process.env, async cmds=>cmds.map(([op,key,value,,ttl,nx])=>{
    if (storage.get(key)?.until<=Date.now()) storage.delete(key);
    if(op==='GET')return storage.get(key)?.value??null;
    if(op==='DEL')return Number(storage.delete(key));
    if(nx && storage.has(key))return null;
    storage.set(key,{value,until:Date.now()+1000*ttl});
    return 'OK';
  }));
  server.middlewares.use(async (req,res,next)=>{
    const role=req.url?.match(/^\/api\/funnel\/(sync|control)$/)?.[1];
    if(!role)return next();
    let payload='';
    for await(const chunk of req){
      payload+=chunk;
      if(payload.length>1024){res.statusCode=413;res.end();return}
    }
    try{req.body=JSON.parse(payload)}catch{req.body=null}
    await bridge(role,req,res);
  });
}
export default defineConfig({
  plugins:[{name:'local-funnel',configureServer:localRelay,configurePreviewServer:localRelay}],
  build:{target:'es2022',chunkSizeWarningLimit:650},
  server:{fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**']}}
});
