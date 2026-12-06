// A small local development server. No external packages are needed.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createMusicApi } from './music-api.mjs';
import { createAccounts } from './accounts.mjs';
const api = createMusicApi();
import { cloudConfig, createCloudAccounts } from './cloud-accounts.mjs';
try { process.loadEnvFile('.env'); } catch (e) { if(e.code!=='ENOENT')throw e; }
const config=cloudConfig();
const accounts = config ? createCloudAccounts(config) : createAccounts();
console.log(config?'FREQ account mode: Supabase cloud':'FREQ account mode: local SQLite (no .env configuration)');

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);
const port = Number(process.env.PORT || 3000);
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if(url.pathname.startsWith('/api/account/')) return accounts(req,res,url);
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = url.pathname;
  if (path.startsWith('/api/')) {
    try { const data = await api(url); res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(JSON.stringify(data)); }
    catch(e) {res.writeHead(e.status||502, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}).end(JSON.stringify({error:e.status?e.message:'Could not reach music provider. Try again later.'}));}
    return;
  }
  if (path === '/favicon.ico') { res.writeHead(204).end(); return; }
  const file = files.get(path) || (['/overview','/discover','/community','/charts','/library','/settings','/profile','/signin','/signup','/profile/edit','/music'].includes(path) ? files.get('/') : null);
  if (!file) { res.writeHead(404).end('Not found'); return; }
  try {
    const data = await readFile(new URL('./public/' + file[0], import.meta.url));
    res.writeHead(200, { 'Content-Type': file[1], 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(500).end('Unable to read the file.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Stop the other server or choose another port.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`FREQ is running at http://localhost:${port}\nPress Ctrl+C to stop.`));
