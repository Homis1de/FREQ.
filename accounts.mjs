import { cleanSettings } from './cloud-accounts.mjs';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
const derive=promisify(scrypt), hash=x=>createHash('sha256').update(x).digest('hex');
const defaults={displayName:'',platform:'Spotify',theme:'light',motion:'system',bio:'',artwork:true};
export function createAccounts(path='.freq-data/accounts.sqlite'){
 if(path!==':memory:')mkdirSync('.freq-data',{recursive:true});
 const db=new DatabaseSync(path);db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password TEXT NOT NULL, settings TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);');
 const fail=(status,message)=>Object.assign(new Error(message),{status});
 const cookie=req=>String(req.headers.cookie||'').match(/(?:^|;\s*)freq_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 function current(req){const token=cookie(req);if(!token)return null;return db.prepare('SELECT u.* FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token=? AND s.expires>?').get(hash(token),Date.now())||null;}
 function publicUser(u){return u?{id:u.id,username:u.username,settings:JSON.parse(u.settings)}:null;}
 async function body(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>200000)throw fail(413,'Request too large');chunks.push(c)}try{const x=JSON.parse(Buffer.concat(chunks).toString());if(!x||typeof x!=='object'||Array.isArray(x))throw Error();return x}catch{throw fail(400,'Invalid JSON')}}
 function reply(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}).end(JSON.stringify(data))}
 const attempts=new Map();
 return async(req,res,url)=>{try{
  const action=url.pathname.split('/').pop();if(req.method==='GET'&&action==='session')return reply(res,200,{user:publicUser(current(req))});
  if(req.method!=='POST')throw fail(405,'Method not allowed');
  const origin=req.headers.origin;if(origin&&origin!==`http://${req.headers.host}`)throw fail(403,'Origin rejected');if(!/^application\/json(?:\s*;|$)/i.test(String(req.headers['content-type'])))throw fail(415,'Use JSON');
  const x=await body(req);
  if(action==='register'||action==='login'){
   const name=typeof x.username==='string'?x.username.trim().toLowerCase():'';const password=typeof x.password==='string'?x.password:'';
   if(!/^[a-z0-9_]{3,24}$/.test(name)||password.length<8||password.length>128)throw fail(400,'Use 3–24 letters, numbers or underscores and a password of 8–128 characters.');
   const key=req.socket.remoteAddress||'local';for(const [k,v] of attempts)if(Date.now()-v.start>60000)attempts.delete(k);let a=attempts.get(key)||{start:Date.now(),n:0};if(Date.now()-a.start>60000)a={start:Date.now(),n:0};if(++a.n>12)throw fail(429,'Too many attempts. Try again in a minute.');attempts.set(key,a);
   let u=db.prepare('SELECT * FROM users WHERE username=?').get(name);
   if(action==='register'){if(u)throw fail(409,'Username already exists. Sign in instead.');const salt=randomBytes(16).toString('hex'),pw=(await derive(password,salt,64)).toString('hex'),id=randomBytes(16).toString('hex');try{db.prepare('INSERT INTO users VALUES (?,?,?,?,?)').run(id,name,salt,pw,JSON.stringify({...defaults,displayName:name}));}catch{throw fail(409,'Username already exists.')}u=db.prepare('SELECT * FROM users WHERE id=?').get(id);}
   else {const candidate=await derive(password,u?.salt||'missing-user-salt',64);if(!u||!timingSafeEqual(candidate,Buffer.from(u.password,'hex')))throw fail(401,'Incorrect username or password.');}
   const old=cookie(req);if(old)db.prepare('DELETE FROM sessions WHERE token=?').run(hash(old));const token=randomBytes(32).toString('hex');db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(token),u.id,Date.now()+7*86400000);return reply(res,200,{user:publicUser(u)},{'Set-Cookie':`freq_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800`});
  }
  if(action==='logout'){const token=cookie(req);if(token)db.prepare('DELETE FROM sessions WHERE token=?').run(hash(token));return reply(res,200,{user:null},{'Set-Cookie':'freq_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'});}
  if(action==='settings'){const u=current(req);if(!u)throw fail(401,'Sign in first.');const s=cleanSettings(x,JSON.parse(u.settings));db.prepare('UPDATE users SET settings=? WHERE id=?').run(JSON.stringify(s),u.id);return reply(res,200,{user:{...publicUser(u),settings:s}});}
  throw fail(404,'Unknown account endpoint');
 }catch(e){reply(res,e.status||500,{error:e.status?e.message:'Account service unavailable.'})}};
}
