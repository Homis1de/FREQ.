// Loopback-only development server. No external packages are needed.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createMusicApi } from './music-api.mjs';
import { createAccounts } from './accounts.mjs';
import { cloudConfig, createCloudAccounts } from './cloud-accounts.mjs';
const api=createMusicApi();
let config;
try {try{process.loadEnvFile('.env')}catch(e){if(e.code!=='ENOENT')throw e}config=cloudConfig();}
catch(e){console.error('FREQ configuration error: '+e.message);process.exit(1)}
const accounts=config?createCloudAccounts(config):createAccounts();
console.log(config?'FREQ account mode: Supabase cloud':'FREQ account mode: local SQLite (no .env configuration)');
const files=new Map([
 ['/',['index.html','text/html; charset=utf-8']],['/index.html',['index.html','text/html; charset=utf-8']],
 ['/styles.css',['styles.css','text/css; charset=utf-8']],['/app.js',['app.js','text/javascript; charset=utf-8']],
 ['/state.mjs',['state.mjs','text/javascript; charset=utf-8']]
]);
const routes=new Set(['/overview','/discover','/community','/charts','/library','/settings','/profile','/signin','/signup','/profile/edit','/music']);
const port=Number(process.env.PORT||3000);
if(!Number.isInteger(port)||port<0||port>65535){console.error('Invalid PORT.');process.exit(1)}
const headers={
 'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://coverartarchive.org https://*.coverartarchive.org https://archive.org https://*.archive.org; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};
const server=createServer(async(req,res)=>{
 for(const [k,v] of Object.entries(headers))res.setHeader(k,v);
 // Host validation prevents other sites from reaching this loopback service via DNS rebinding.
 const host=String(req.headers.host||'').toLowerCase(),actualPort=server.address()?.port;
 if(![`localhost:${actualPort}`,`127.0.0.1:${actualPort}`].includes(host)&&!(actualPort===80&&['localhost','127.0.0.1'].includes(host))){res.writeHead(403).end('Use the localhost address printed by FREQ.');return}
 try{
  const url=new URL(req.url,'http://localhost');const path=url.pathname;
  if(path.startsWith('/api/account/')){await accounts(req,res,url);return}
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return}
  if(path.startsWith('/api/')){
   try{const data=await api(url);res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:JSON.stringify(data))}
   catch(e){res.writeHead(e.status||502,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify({error:e.status?e.message:'Could not reach music provider. Try again later.'}))}return;
  }
  if(path==='/favicon.ico'){res.writeHead(204).end();return}
  const file=files.get(path)||(routes.has(path)?files.get('/'):null);
  if(!file){res.writeHead(404).end('Not found');return}
  const data=await readFile(new URL('./public/'+file[0],import.meta.url));
  const etag='"'+createHash('sha256').update(data).digest('base64url')+'"';
  const staticHeaders={'Content-Type':file[1],'Cache-Control':'no-cache',ETag:etag};
  if(req.headers['if-none-match']===etag){res.writeHead(304,staticHeaders).end();return}
  res.writeHead(200,staticHeaders).end(req.method==='HEAD'?undefined:data);
 }catch(e){if(!res.headersSent)res.writeHead(500);res.end('Request failed.');}
});
server.requestTimeout=30000;server.headersTimeout=15000;
server.on('error',error=>{console.error(error.code==='EADDRINUSE'?`Port ${port} is already in use. Stop the other server or choose another port.`:error.message);process.exitCode=1});
server.listen(port,'127.0.0.1',()=>console.log(`FREQ is running at http://localhost:${server.address().port}\nPress Ctrl+C to stop.`));
