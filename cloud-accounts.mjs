import { randomBytes } from 'node:crypto';
const defaults={displayName:'',platform:'Spotify',theme:'light',motion:'system',bio:'',artwork:true,avatar:'',location:'',accent:'lime'};
const fail=(status,message)=>Object.assign(new Error(message),{status});
export function cloudConfig(env=process.env){
 const url=env.SUPABASE_URL?.trim(),key=env.SUPABASE_PUBLISHABLE_KEY?.trim();
 if(!url&&!key)return null;
 if(!url||!key)throw Error('Set both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env.');
 const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.supabase.co')||u.pathname!=='/'||u.username||u.password||u.search||u.hash)throw Error('Use the HTTPS Supabase project URL from Connect.');
 if(key.startsWith('sb_secret_'))throw Error('Use a publishable key, not a secret key.');
 if(!key.startsWith('sb_publishable_')){try{const payload=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString());if(payload.role!=='anon')throw Error()}catch{throw Error('Use a publishable or legacy anon key.')}}
 return {url:u.origin,key};
}
export function validAvatar(x){return typeof x==='string'&&x.length<=180000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(x);}
export function cleanSettings(input={},previous={}){
 const s={...defaults};for(const x of [previous,input]){
 for(const k of ['displayName','bio'])if(typeof x?.[k]==='string')s[k]=x[k].trim().slice(0,k==='bio'?200:30);
 if(['Spotify','Apple Music','YouTube Music'].includes(x?.platform))s.platform=x.platform;
 if(['light','dark'].includes(x?.theme))s.theme=x.theme;
 if(['system','reduced'].includes(x?.motion))s.motion=x.motion;
 if(typeof x?.artwork==='boolean')s.artwork=x.artwork;
 if(typeof x?.location==='string')s.location=x.location.trim().slice(0,60);
 if(['lime','blue','orange','ink'].includes(x?.accent))s.accent=x.accent;
 if(typeof x?.avatar==='string'&&(x.avatar===''||validAvatar(x.avatar)))s.avatar=x.avatar;
 }return s;
}
export function checkSnapshot(x){
 if(!x||x.version!==1||!x.state||typeof x.state!=='object'||Array.isArray(x.state))throw fail(400,'Invalid FREQ library snapshot.');
 const s=x.state;if(!Array.isArray(s.history)||s.history.length>100000||!Array.isArray(s.saved)||!Array.isArray(s.custom)||!Array.isArray(s.posts)||!Array.isArray(s.baseMeta))throw fail(400,'Invalid or oversized library.');
 if(s.custom.length>30000||s.saved.length>30030||s.posts.length>10000||s.history.some(h=>!h||!Number.isInteger(h.i)||h.i<0||!Number.isFinite(h.at)||h.at<0||h.at>8640000000000000||typeof h.id!=='string')||s.custom.some(t=>!t||typeof t.t!=='string'||typeof t.a!=='string'||typeof t.g!=='string'||typeof t.f!=='string'))throw fail(400,'Invalid library entries.');
 return {version:1,state:s,syncUser:typeof x.syncUser==='string'?x.syncUser.slice(0,100):''};
}
export function createCloudAccounts(config,fetcher=globalThis.fetch){
 // Development-only local sessions: Supabase tokens remain in server memory, never in browser storage.
 const sessions=new Map(),attempts=new Map(),lifetime=7*86400000;
 const cookie=req=>String(req.headers.cookie||'').match(/(?:^|;\s*)freq_cloud=([a-f0-9]{64})(?:;|$)/)?.[1];
 const setCookie=(token='',age=0)=>`freq_cloud=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}`;
 function reply(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}).end(JSON.stringify(data));}
 async function body(req,limit){let size=0;const parts=[];for await(const c of req){size+=c.length;if(size>limit)throw fail(413,'Request too large.');parts.push(c)}try{const x=JSON.parse(Buffer.concat(parts));if(!x||typeof x!=='object'||Array.isArray(x))throw Error();return x}catch{throw fail(400,'Invalid JSON.')}}
 async function call(path,{method='GET',data,token,prefer}={}){
  const headers={apikey:config.key,'Content-Type':'application/json',Accept:'application/json'};if(token)headers.Authorization='Bearer '+token;if(prefer)headers.Prefer=prefer;
  let res;try{res=await fetcher(config.url+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),signal:AbortSignal.timeout(10000)})}catch{throw fail(503,'Supabase unavailable. Check your connection.');}
  const json=await res.json().catch(()=>null);if(!res.ok){const message=json?.msg||json?.message||json?.error_description||'Cloud request failed.';throw fail(res.status===401||res.status===403?res.status:res.status===429?429:res.status>=500?502:400,String(message).slice(0,250));}return json;
 }
 function attach(session,tokens){session.access=tokens.access_token;session.refresh=tokens.refresh_token;session.expires=Date.now()+Math.max(30,Number(tokens.expires_in)||3600)*1000;session.user=tokens.user||session.user;}
 async function current(req){const id=cookie(req),s=sessions.get(id);if(!s)return null;if(s.until<Date.now()){sessions.delete(id);return null;}if(s.expires-Date.now()<60000){if(!s.pending)s.pending=call('/auth/v1/token?grant_type=refresh_token',{method:'POST',data:{refresh_token:s.refresh}}).then(x=>attach(s,x)).finally(()=>{s.pending=null});try{await s.pending}catch(e){if(e.status===400||e.status===401||e.status===403){sessions.delete(id);return null}throw e;}}return s;}
 async function readRow(s,table,select){const rows=await call(`/rest/v1/${table}?user_id=eq.${encodeURIComponent(s.user.id)}&select=${select}`,{token:s.access});return rows?.[0]||null;}
 async function writeRow(s,table,data){await call(`/rest/v1/${table}?on_conflict=user_id`,{method:'POST',token:s.access,prefer:'resolution=merge-duplicates,return=minimal',data:{user_id:s.user.id,...data,updated_at:new Date().toISOString()}});}
 async function publicUser(s){if(!s)return null;const row=await readRow(s,'freq_preferences','settings');const username='listener_'+s.user.id.slice(0,8);const settings=cleanSettings({},row?.settings);if(!settings.displayName)settings.displayName=username;return {id:s.user.id,username,settings};}
 return async(req,res,url)=>{try{
 const action=url.pathname.split('/').pop();if(req.method==='GET'&&action==='session')return reply(res,200,{mode:'cloud',user:await publicUser(await current(req))});
 if(req.method!=='POST')throw fail(405,'Method not allowed.');if(req.headers.origin&&req.headers.origin!==`http://${req.headers.host}`)throw fail(403,'Origin rejected.');if(!String(req.headers['content-type']).startsWith('application/json'))throw fail(415,'Use JSON.');
 const x=await body(req,action==='backup-save'?8000000:action==='settings'?200000:16000);
 if(action==='login'||action==='register'){
  const email=typeof x.email==='string'?x.email.trim():'';const password=typeof x.password==='string'?x.password:'';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||password.length<8||password.length>128)throw fail(400,'Enter a valid email and an 8–128 character password.');
  const ip=req.socket.remoteAddress||'local',now=Date.now();let a=attempts.get(ip)||{n:0,until:now+60000};if(a.until<now)a={n:0,until:now+60000};if(++a.n>12)throw fail(429,'Too many attempts. Try again in a minute.');attempts.set(ip,a);
  const tokens=await call(action==='register'?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',data:{email,password}});
  if(!tokens?.access_token){if(action==='register')return reply(res,200,{mode:'cloud',confirmationRequired:true});throw fail(401,'Sign in failed.');}
  const s={until:now+lifetime};attach(s,tokens);const user=await publicUser(s);for(const [id,old] of sessions)if(old.until<now)sessions.delete(id);sessions.delete(cookie(req));const id=randomBytes(32).toString('hex');sessions.set(id,s);return reply(res,200,{mode:'cloud',user},{'Set-Cookie':setCookie(id,lifetime/1000)});
 }
 if(action==='logout'){const id=cookie(req),s=sessions.get(id);sessions.delete(id);if(s)await call('/auth/v1/logout?scope=local',{method:'POST',token:s.access}).catch(()=>{});return reply(res,200,{mode:'cloud',user:null},{'Set-Cookie':setCookie()});}
 const s=await current(req);if(!s)throw fail(401,'Sign in first.');
 if(action==='settings'){const u=await publicUser(s);const settings=cleanSettings(x,u.settings);await writeRow(s,'freq_preferences',{settings});return reply(res,200,{user:{...u,settings}});}
 if(action==='backup-save'){const snapshot=checkSnapshot(x);await writeRow(s,'freq_library',{snapshot});return reply(res,200,{ok:true});}
 if(action==='backup-load'){const row=await readRow(s,'freq_library','snapshot,updated_at');return reply(res,200,{backup:row?{snapshot:row.snapshot,updatedAt:row.updated_at}:null});}
 throw fail(404,'Unknown account endpoint.');
 }catch(e){reply(res,e.status||500,{mode:'cloud',error:e.status?e.message:'Cloud account service unavailable.'});}};
}
