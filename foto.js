// Foto's: het originele bestand blijft byte voor byte bewaard in IndexedDB op dit toestel. 'mini' is een kleinere versie, alleen om te tonen.
const FOTO=(()=>{
let dbp;const zuiver=(t,n)=>String(t??'').slice(0,n);
const db=()=>dbp||=new Promise((ok,nee)=>{const r=indexedDB.open(window.FOTODB||'omt-fotos',1);r.onupgradeneeded=()=>{r.result.createObjectStore('meta',{keyPath:'id'}).createIndex('reis','reis');r.result.createObjectStore('orig')};r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;nee(r.error)}});
async function tx(modus,fn){const d=await db();return new Promise((ok,nee)=>{const t=d.transaction(['meta','orig'],modus);let uit;const r=fn(t.objectStore('meta'),t.objectStore('orig'));if(r)r.onsuccess=()=>uit=r.result;t.oncomplete=()=>ok(uit);t.onerror=t.onabort=()=>nee(t.error)})}
const lijst=async reis=>(await tx('readonly',m=>m.index('reis').getAll(reis)));
const alles=()=>tx('readonly',m=>m.getAll());
const origineel=id=>tx('readonly',(m,o)=>o.get(id));
const bewaar=(meta,orig)=>tx('readwrite',(m,o)=>{m.put(meta);if(orig)o.put(orig,meta.id)});
const weg=ids=>tx('readwrite',(m,o)=>{ids.forEach(i=>{m.delete(i);o.delete(i)})});
async function verhuis(oud,nieuw){const l=await lijst(oud);if(l.length)await tx('readwrite',m=>{l.forEach(f=>m.put({...f,reis:nieuw}))})}

/* datum en plaats die de camera in het bestand zette */
async function exif(blob){try{
  const b=new Uint8Array(await blob.slice(0,1<<20).arrayBuffer()),v=new DataView(b.buffer);let s=-1;
  for(let i=0;i<b.length-14;i++)if(b[i]===69&&b[i+1]===120&&b[i+2]===105&&b[i+3]===102&&!b[i+4]&&!b[i+5]&&(b[i+6]===73&&b[i+7]===73||b[i+6]===77&&b[i+7]===77)){s=i+6;break}
  if(s<0)return{};const le=b[s]===73,u16=o=>v.getUint16(s+o,le),u32=o=>v.getUint32(s+o,le),MAAT={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
  const ifd=o=>{const r={},n=u16(o);for(let i=0;i<n&&i<200;i++){const e=o+2+i*12,t=u16(e+2),c=u32(e+4),p=(MAAT[t]||1)*c>4?u32(e+8):e+8;r[u16(e)]={t,c,p}}return r},tekst=x=>x?String.fromCharCode(...b.subarray(s+x.p,s+x.p+x.c)).replace(/\0.*$/s,''):'';
  const r0=ifd(u32(4)),ex=r0[0x8769]?ifd(u32(r0[0x8769].p)):{},g=r0[0x8825]?ifd(u32(r0[0x8825].p)):{},d=/^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d)/.exec(tekst(ex[0x9003]||ex[0x9004]||r0[0x132])),gr=(x,r)=>{if(!x||x.c<3)return NaN;const q=i=>u32(x.p+i*8)/(u32(x.p+i*8+4)||1);return(q(0)+q(1)/60+q(2)/3600)*(/[SW]/.test(tekst(r))?-1:1)},la=gr(g[2],g[1]),lo=gr(g[4],g[3]);
  return{tijd:d&&d[1]>'1970'?`${d[1]}-${d[2]}-${d[3]}T${d[4]}`:'',p:Math.abs(la)<=90&&Math.abs(lo)<=180&&(la||lo)?[la,lo]:null}}catch(e){return{}}}
async function beeld(blob){try{return await createImageBitmap(blob,{imageOrientation:'from-image'})}catch(e){}const u=URL.createObjectURL(blob);try{const i=new Image();i.src=u;await i.decode();return i}catch(e){return null}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}}
async function mini(blob){const i=await beeld(blob);if(!i)return{};const w=i.width||i.naturalWidth,h=i.height||i.naturalHeight,s=Math.min(1,1800/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));c.getContext('2d').drawImage(i,0,0,c.width,c.height);i.close?.();const m=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));c.width=c.height=0;return{mini:m,w,h}}
const isFoto=f=>(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(f.name))&&!/svg/i.test(f.type+f.name);

/* zip zonder compressie: de foto's gaan er onaangeroerd in */
const T=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n>>>0});
async function crc(blob){let c=~0;const r=blob.stream().getReader();for(;;){const{done,value}=await r.read();if(done)break;for(let i=0;i<value.length;i++)c=T[(c^value[i])&255]^c>>>8}return~c>>>0}
async function zip(l,stap){const enc=new TextEncoder(),uit=[],cd=[];let pos=0,k=0;
  for(const{pad,blob,tijd}of l){const n=enc.encode(pad),c=await crc(blob),d=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(tijd||''),dd=d&&+d[1]>=1980?(d[1]-1980)<<9|d[2]<<5|+d[3]:0x21,dt=d?d[4]<<11|d[5]<<5:0;
    const kop=(sig,x)=>{const b=new DataView(new ArrayBuffer(x?46:30));let o=0;const a=(v,s)=>{s===2?b.setUint16(o,v,true):b.setUint32(o,v,true);o+=s};a(sig,4);if(x)a(20,2);a(20,2);a(0x800,2);a(0,2);a(dt,2);a(dd,2);a(c,4);a(blob.size,4);a(blob.size,4);a(n.length,2);a(0,2);if(x){a(0,2);a(0,2);a(0,2);a(0,4);a(pos,4)}return b.buffer};
    cd.push(kop(0x02014b50,1),n);uit.push(kop(0x04034b50),n,blob);pos+=30+n.length+blob.size;stap?.(++k,l.length)}
  const maat=cd.reduce((a,x)=>a+x.byteLength,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,l.length,true);e.setUint16(10,l.length,true);e.setUint32(12,maat,true);e.setUint32(16,pos,true);
  return new Blob([...uit,...cd,e.buffer],{type:'application/zip'})}
async function unzip(f){const st=Math.max(0,f.size-65558),e=new DataView(await f.slice(st).arrayBuffer());let i=e.byteLength-22;while(i>=0&&e.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw 0;
  const n=e.getUint16(i+10,true),c0=e.getUint32(i+16,true),b=await f.slice(c0,c0+e.getUint32(i+12,true)).arrayBuffer(),v=new DataView(b),m=new Map();let o=0;
  for(let k=0;k<n;k++){if(v.getUint32(o,true)!==0x02014b50)throw 0;const w=v.getUint16(o+10,true),cs=v.getUint32(o+20,true),nl=v.getUint16(o+28,true),pad=new TextDecoder().decode(new Uint8Array(b,o+46,nl)),lo=v.getUint32(o+42,true);m.set(pad,async()=>{const h=new DataView(await f.slice(lo,lo+30).arrayBuffer()),s=lo+30+h.getUint16(26,true)+h.getUint16(28,true),x=f.slice(s,s+cs);if(w===0)return x;if(w===8)return new Response(x.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();throw 0});o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
  return m}

/* opmaak: rijen van één tot drie foto's, zonder ze bij te snijden */
function rijen(l){const uit=[],v=f=>f.w&&f.h?Math.min(2.6,Math.max(.5,f.w/f.h)):1.6;let i=0,k=0;while(i<l.length){const rest=l.length-i;let n=rest===1?1:[2,1,3,2][k%4];if(k===0&&rest%2)n=1;n=Math.min(n,rest);if(n===3&&l.slice(i,i+3).reduce((a,f)=>a+v(f),0)>4.2)n=2;uit.push(l.slice(i,i+n).map(f=>({f,v:v(f)})));i+=n;k++}return uit}
function boek({titel,sub,kaft,scene,delen,kiek,sfeer,stijl=''}){return`<div class="boek" data-sfeer="${sfeer}" style="${stijl}"><div class="kaft ${kaft?'foto':''}">${kaft?`<img src="${kaft}" alt="">`:scene}<div><h2 class="tf">${titel}</h2><p>${sub}</p></div></div>${delen.map(d=>`<section class="hoofdstuk"><header><h3>${d.kop}</h3>${d.sub?`<p>${d.sub}</p>`:''}</header>${rijen(d.l).map(r=>`<div class="rij ${['','een','twee','drie'][r.length]}" style="--v:${r[0].v}">${r.map(({f,v})=>`<figure class="kiek" style="--v:${v}">${kiek(f)}</figure>`).join('')}</div>`).join('')}</section>`).join('')}</div>`}
return{lijst,alles,origineel,bewaar,weg,verhuis,exif,mini,isFoto,zip,unzip,boek,zuiver}})();
