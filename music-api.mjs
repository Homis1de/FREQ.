// Read-only public music APIs. No credentials or OAuth tokens are collected.
const agent = 'FREQ-local/0.9 (personal development prototype; https://listenbrainz.org/)';
const failure=(status,message)=>Object.assign(new Error(message),{status});
export function createMusicApi(fetcher = globalThis.fetch, {interval=1100,maxQueue=12,now=Date.now}={}) {
  const cache = new Map(), lanes = new Map(), inflight=new Map();
  function pump(lane){
    if(lane.busy||!lane.queue.length)return;
    lane.busy=true;
    const delay=Math.max(0,lane.next-now());
    const run=async()=>{
      // Interactive searches take priority over background artwork. Never interrupt an active request.
      lane.queue.sort((a,b)=>b.priority-a.priority);
      const job=lane.queue.shift();
      try{
        if(now()-job.queued>18000)throw failure(503,'Music request expired; try again.');
        lane.next=now()+interval;
        const response=await fetcher(job.url,{headers:{'User-Agent':agent,'Accept':'application/json'},signal:AbortSignal.timeout(12000)});
        if(!response.ok){
          if(response.status===429){const raw=response.headers?.get('retry-after');const seconds=raw&&Number.isFinite(Number(raw))?Number(raw):raw?(Date.parse(raw)-now())/1000:10;lane.next=Math.max(lane.next,now()+Math.min(120000,Math.max(1000,(Number.isFinite(seconds)?seconds:10)*1000)));}
          throw failure(response.status===404?404:response.status===429?429:502,response.status===404?'Profile or resource not found.':response.status===429?'Provider rate limit reached; try later.':'Music provider unavailable ('+response.status+').');
        }
        const data=await response.json();if(!data||typeof data!=='object')throw failure(502,'Invalid music provider response.');
        if(cache.size>=300)cache.delete(cache.keys().next().value);
        cache.set(job.key,{until:now()+job.ttl,data});job.resolve(data);
      }catch(e){job.reject(e)}finally{lane.busy=false;inflight.delete(job.key);pump(lane)}
    };
    if(delay>18000){lane.busy=false;for(const j of lane.queue.splice(0)){inflight.delete(j.key);j.reject(failure(429,'Provider rate limit reached; try later.'))}return}if(delay>0)setTimeout(run,delay);else void run();
  }
  function request(url,service,ttl,priority=1){
    const key=url.href,hit=cache.get(key);
    if(hit&&hit.until>now()){cache.delete(key);cache.set(key,hit);return Promise.resolve(hit.data)}
    if(inflight.has(key))return inflight.get(key);
    let lane=lanes.get(service);if(!lane){lane={queue:[],busy:false,next:0};lanes.set(service,lane)}
    if(lane.queue.length>=maxQueue){
      const idx=priority?lane.queue.findIndex(j=>j.priority===0):-1;
      if(idx<0)return Promise.reject(failure(503,'Music provider busy; retry shortly.'));
      const [old]=lane.queue.splice(idx,1);inflight.delete(old.key);old.reject(failure(503,'Artwork deferred; retry shortly.'));
    }
    let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});
    inflight.set(key,promise);lane.queue.push({url,key,ttl,priority,resolve,reject,queued:now()});pump(lane);return promise;
  }
  const text = (x,max=200)=>typeof x==='string'?x.trim().slice(0,max):'';
  const uuid = x => typeof x==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x) ? x : '';
  const norm=x=>String(x||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const quoted=x=>'"'+x.replace(/["\\]/g,'\\$&')+'"';
  function mapListen(x){const m=x?.track_metadata||{}, a=m.additional_info||{}, b=m.mbid_mapping||{};return {track:text(m.track_name),artist:text(m.artist_name),album:text(m.release_name),at:Number(x?.listened_at)*1000,id:uuid(b.recording_mbid)||uuid(a.recording_mbid),releaseId:uuid(a.release_mbid)||uuid(b.release_mbid),groupId:uuid(a.release_group_mbid)||uuid(b.release_group_mbid)};}
  return async function api(url) {
    if(url.pathname==='/api/artwork') {
      const artist=text(url.searchParams.get('artist')),album=text(url.searchParams.get('album'));
      if(!artist||!album) throw Object.assign(new Error('Artist and album required.'),{status:400});
      const remote=new URL('https://musicbrainz.org/ws/2/release-group');
      remote.search=new URLSearchParams({query:'releasegroup:'+quoted(album)+' AND artist:'+quoted(artist),fmt:'json',limit:'8'});
      const data=await request(remote,'mb',86400000,0);
      const match=(Array.isArray(data['release-groups'])?data['release-groups']:[]).find(g=>g&&norm(g.title)===norm(album)&&(g['artist-credit']||[]).some(a=>norm(a.name||a.artist?.name)===norm(artist))&&uuid(g.id));
      return {groupId:match?.id||null};
    }
    if(url.pathname==='/api/playing-now') {
      const user=text(url.searchParams.get('user'),100);
      if(!user||/[\u0000-\u001f/\\]/.test(user)||user==='.'||user==='..') throw Object.assign(new Error('Invalid username.'),{status:400});
      const remote=new URL('https://api.listenbrainz.org/1/user/'+encodeURIComponent(user)+'/playing-now');
      const data=await request(remote,'lb',15000);const x=data.payload?.listens?.[0];
      if(!data.payload?.playing_now||!x)return {playing:null};
      const {at,...playing}=mapListen(x);return {playing:playing.track&&playing.artist?playing:null};
    }
    if(url.pathname==='/api/music-index') {
      const kind=url.searchParams.get('kind'),artist=text(url.searchParams.get('artist')),title=text(url.searchParams.get('title'));
      if(!['track','artist','album'].includes(kind)||!artist||(kind!=='artist'&&!title))throw Object.assign(new Error('Choose a valid music page.'),{status:400});
      const remote=new URL('https://musicbrainz.org/ws/2/recording');
      remote.search=new URLSearchParams({query:'artist:'+quoted(artist)+(kind==='track'?' AND recording:'+quoted(title):kind==='album'?' AND release:'+quoted(title):''),fmt:'json',limit:'25'});
      const data=await request(remote,'mb',300000);
      const result=[],seen=new Set();
      for(const x of Array.isArray(data.recordings)?data.recordings:[]){if(!x||typeof x!=='object')continue;
        const credit=text((x['artist-credit']||[]).map(a=>(a.name||a.artist?.name||'')+(a.joinphrase||'')).join(''));
        if(norm(credit)!==norm(artist)||!x.title||!uuid(x.id)||(kind==='track'&&norm(x.title)!==norm(title)))continue;
        const release=kind==='album'?(x.releases||[]).find(r=>norm(r.title)===norm(title)):x.releases?.[0];
        if(kind==='album'&&!release)continue;
        const key=JSON.stringify([norm(x.title),norm(credit),norm(release?.title)]);if(seen.has(key))continue;seen.add(key);
        result.push({id:x.id,track:text(x.title),artist:credit,album:text(release?.title),releaseId:uuid(release?.id)});
      }
      return {tracks:result};
    }
    if(url.pathname==='/api/catalogue') {
      const q=text(url.searchParams.get('q'),150); if(q.length<2) throw Object.assign(new Error('Enter at least two characters.'),{status:400});
      const remote=new URL('https://musicbrainz.org/ws/2/recording');
      // Escape Lucene special characters; do not accept arbitrary query syntax.
      remote.search=new URLSearchParams({query:q.replace(/[+\-!(){}\[\]^"~*?:\\/|&]/g,'\\$&'),fmt:'json',limit:'15'});
      const data=await request(remote,'mb',300000);
      return {tracks:(Array.isArray(data.recordings)?data.recordings:[]).filter(x=>x&&typeof x==='object').map(x=>({id:text(x.id),track:text(x.title),artist:text((x['artist-credit']||[]).map(a=>(a.name||a.artist?.name||'')+(a.joinphrase||'')).join('')),album:text(x.releases?.[0]?.title),releaseId:text(x.releases?.[0]?.id)})).filter(x=>x.track&&x.artist)};
    }
    if(url.pathname==='/api/listens') {
      const user=text(url.searchParams.get('user'),100);
      if(!user||/[\u0000-\u001f/\\]/.test(user)||user==='.'||user==='..') throw Object.assign(new Error('Enter a valid ListenBrainz username.'),{status:400});
      const remote=new URL('https://api.listenbrainz.org/1/user/'+encodeURIComponent(user)+'/listens');
      remote.searchParams.set('count','100');
      const max=Number(url.searchParams.get('max_ts')); if(Number.isSafeInteger(max)&&max>0) remote.searchParams.set('max_ts',String(max));
      const data=await request(remote,'lb',20000);
      const raw=data.payload?.listens;if(!Array.isArray(raw))throw new Error('Invalid provider response.');
      return {user:data.payload.user_id||user,listens:raw.map(mapListen).filter(x=>x.track&&x.artist&&Number.isSafeInteger(x.at)&&x.at>0&&x.at<=Date.now()+60000),next:raw.length===100?Math.min(...raw.map(x=>Number(x?.listened_at)).filter(x=>Number.isSafeInteger(x)&&x>0),Infinity):null};
    }
    throw Object.assign(new Error('Unknown API route.'),{status:404});
  };
}
