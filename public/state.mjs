// Stable track slots and calendar-day helpers, shared by browser and backup validation.
export const BASE_TRACKS = 6;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,n)=>typeof x==='string'?x.slice(0,n):'';
const mbid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x)?x:undefined;
const dateOk=(x,now)=>Number.isSafeInteger(x)&&x>=0&&x<=now+60000;
export function cleanTrack(t){
 if(!obj(t)||!str(t.t,200).trim()||!str(t.a,200).trim())return null;
 return {t:str(t.t,200),a:str(t.a,200),album:str(t.album,200),g:str(t.g,80)||'Unclassified',f:str(t.f,80)||'Unclassified',mood:str(t.mood,80),c:/^#[0-9a-f]{6}$/i.test(t.c)?t.c:'#c4ceab',note:str(t.note,500)||'From your music library.',mbid:mbid(t.mbid),releaseId:mbid(t.releaseId),groupId:mbid(t.groupId)};
}
export function normalizeLibrary(x,{strict=false,now=Date.now()}={}){
 if(!obj(x))throw Error('Invalid library object.');
 const limits={custom:30000,history:100000,saved:30030,posts:10000,baseMeta:BASE_TRACKS};
 let repaired=false;const bad=()=>{repaired=true;if(strict)throw Error('Invalid library entries.');};
 const arr=k=>{if(x[k]===undefined&&!strict)return [];if(!Array.isArray(x[k])||x[k].length>limits[k]){bad();return []}return x[k]};
 const custom=[],map=new Map(Array.from({length:BASE_TRACKS},(_,i)=>[i,i]));
 arr('custom').forEach((t,i)=>{const clean=cleanTrack(t);if(!clean){bad();return}map.set(BASE_TRACKS+i,BASE_TRACKS+custom.length);custom.push(clean)});
 const remap=i=>Number.isInteger(i)&&map.has(i)?map.get(i):null;
 const seen=new Set(),history=[];for(const h of arr('history')){const i=remap(h?.i);if(!obj(h)||i===null||!dateOk(h.at,now)||typeof h.id!=='string'||!h.id||h.id.length>200){bad();continue}if(seen.has(h.id)){bad();continue}seen.add(h.id);const entry={id:h.id,i,at:h.at,demo:h.demo===true};if(typeof h.source==='string')entry.source=str(h.source,40);if(typeof h.sourceUser==='string')entry.sourceUser=str(h.sourceUser,100);history.push(entry)}
 const saved=[],savedSet=new Set();for(const k of arr('saved')){const i=remap(k);if(i===null){bad();continue}if(!savedSet.has(i)){savedSet.add(i);saved.push(i)}}
 const posts=[];for(const p of arr('posts')){const i=remap(p?.i);if(!obj(p)||i===null||typeof p.n!=='string'||typeof p.u!=='string'){bad();continue}const clean={i,u:str(p.u,60),n:str(p.n,280),liked:p.liked===true,likes:Number.isSafeInteger(p.likes)?Math.max(p.liked?1:0,Math.min(1000000,p.likes)):0};if(p.demo===true)clean.demo=true;if(Array.isArray(p.comments))clean.comments=p.comments.slice(0,1000).filter(c=>obj(c)&&typeof c.u==='string'&&typeof c.text==='string').map(c=>({u:str(c.u,60),text:str(c.text,180)}));posts.push(clean)}
 const baseMeta=arr('baseMeta').map(m=>({mbid:mbid(m?.mbid),releaseId:mbid(m?.releaseId),groupId:mbid(m?.groupId)}));
 return {state:{custom,history,saved,posts,baseMeta,platform:['Spotify','Apple Music','YouTube Music'].includes(x.platform)?x.platform:'Spotify',demo:history.some(h=>h.demo),username:str(x.username,30)||'afterhours_'},repaired};
}
// Use local date parts mapped to UTC day ordinals, avoiding DST and rolling-day drift.
export function dayOrdinal(at){const d=new Date(at);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
export function dayDate(ordinal){const d=new Date(ordinal*86400000);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),12)}
export function dayBuckets(entries,n,now=Date.now()){const a=Array(n).fill(0),today=dayOrdinal(now);for(const h of entries){const offset=today-dayOrdinal(h.at);if(offset>=0&&offset<n)a[n-1-offset]++}return a}
