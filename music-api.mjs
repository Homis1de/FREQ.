// Read-only public music APIs. No credentials or OAuth tokens are collected.
const cache = new Map();
const lanes = new Map();
const agent = 'FREQ-local/0.3 (personal development prototype; https://listenbrainz.org/)';
export function createMusicApi(fetcher = globalThis.fetch) {
  async function request(url, service, ttl) {
    const key = url.href;
    const cached = cache.get(key);
    if (cached && cached.until > Date.now()) return cached.data;
    // One request at a time per provider; MusicBrainz permits one request per second.
    const previous = lanes.get(service) || Promise.resolve();
    const task = previous.catch(()=>{}).then(async()=>{
      const hit = cache.get(key); if(hit && hit.until>Date.now()) return hit.data;
      const response = await fetcher(url, {headers:{'User-Agent':agent,'Accept':'application/json'},signal:AbortSignal.timeout(12000)});
      if (!response.ok) throw Object.assign(new Error(response.status===404?'Profile or resource not found.':response.status===429?'Provider rate limit reached; try later.':'Music provider unavailable ('+response.status+').'),{status:response.status===404?404:502});
      const data = await response.json();
      if(cache.size>=150) cache.delete(cache.keys().next().value);
      cache.set(key,{until:Date.now()+ttl,data}); return data;
    });
    lanes.set(service,task.catch(()=>{}).then(()=>new Promise(resolve=>setTimeout(resolve,1100))));
    return task;
  }
  const text = (x,max=200)=>typeof x==='string'?x.trim().slice(0,max):'';
  return async function api(url) {
    if(url.pathname==='/api/catalogue') {
      const q=text(url.searchParams.get('q'),150); if(q.length<2) throw Object.assign(new Error('Enter at least two characters.'),{status:400});
      const remote=new URL('https://musicbrainz.org/ws/2/recording');
      // Escape Lucene special characters; do not accept arbitrary query syntax.
      remote.search=new URLSearchParams({query:q.replace(/[+\-!(){}\[\]^"~*?:\\/|&]/g,'\\$&'),fmt:'json',limit:'15'});
      const data=await request(remote,'mb',300000);
      return {tracks:(data.recordings||[]).map(x=>({id:text(x.id),track:text(x.title),artist:text((x['artist-credit']||[]).map(a=>(a.name||a.artist?.name||'')+(a.joinphrase||'')).join('')),album:text(x.releases?.[0]?.title),releaseId:text(x.releases?.[0]?.id)})).filter(x=>x.track&&x.artist)};
    }
    if(url.pathname==='/api/listens') {
      const user=text(url.searchParams.get('user'),100);
      if(!user||/[\u0000-\u001f/\\]/.test(user)||user==='.'||user==='..') throw Object.assign(new Error('Enter a valid ListenBrainz username.'),{status:400});
      const remote=new URL('https://api.listenbrainz.org/1/user/'+encodeURIComponent(user)+'/listens');
      remote.searchParams.set('count','100');
      const max=Number(url.searchParams.get('max_ts')); if(Number.isSafeInteger(max)&&max>0) remote.searchParams.set('max_ts',String(max));
      const data=await request(remote,'lb',20000);
      const raw=data.payload?.listens;if(!Array.isArray(raw))throw new Error('Invalid provider response.');
      return {user:data.payload.user_id||user,listens:raw.map(x=>({track:text(x.track_metadata?.track_name),artist:text(x.track_metadata?.artist_name),album:text(x.track_metadata?.release_name),at:Number(x.listened_at)*1000})).filter(x=>x.track&&x.artist&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=Date.now()+60000),next:raw.length===100?Math.min(...raw.map(x=>Number(x.listened_at)).filter(Number.isFinite)):null};
    }
    throw Object.assign(new Error('Unknown API route.'),{status:404});
  };
}
