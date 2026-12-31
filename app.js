{
/* Oh my trip. Eén reis = een verzameling documenten op pad:
   trip/reis, items/*, checks/*, opties/*, links/*, kosten/*. Lokaal in localStorage, online in Firestore (cloud.js). */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const heeft=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const geheugen={};let kanBewaren=true;
const ls=(k,v)=>{k='omt.'+k;try{if(v===undefined){const x=localStorage.getItem(k);return x==null?geheugen[k]??null:JSON.parse(x)}if(v===null){delete geheugen[k];localStorage.removeItem(k)}else{localStorage.setItem(k,JSON.stringify(v))}return true}
  catch(e){if(v===undefined)return geheugen[k]??null;if(v===null)delete geheugen[k];else geheugen[k]=v;kanBewaren=false;return true}};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const INGEBED=(()=>{try{return self!==top}catch(e){return true}})(); // voorbeeld in een kader: geen locatie, geen kaarttegels

const CATS={zien:['Bekijken','#8e4459','<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.500"/>'],eten:['Eten','#c0392b','<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4"/>'],drinken:['Drinken','#9a5b00','<path d="M6 8h10v12H6zM16 11h3v6h-3M6 8c0-3 3-4 5-3 3-1 5 1 5 3"/>'],natuur:['Natuur','#3d7a2a','<path d="M12 21v-7M12 14c-6 0-7-5-6-10 5 0 8 4 6 10zM12 16c4 0 6-3 6-7-4 0-6 3-6 7z"/>'],entertainment:['Uitstap','#6b3fa0','<path d="M4 7h16v4a2 2 0 0 0 0 3v4H4v-4a2 2 0 0 0 0-3zM14 7v11"/>'],uitgaan:['Uitgaan','#b0127a','<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>'],shoppen:['Shoppen','#0e6f78','<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>'],vervoer:['Onderweg','#2f4f8f','<rect x="5" y="4" width="14" height="13" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/>']};
const cat=i=>heeft(CATS,i.cat)?i.cat:'zien';
const VERVOER={vliegtuig:'Vliegtuig',trein:'Trein',auto:'Auto',bus:'Bus',boot:'Boot',fiets:'Fiets'};
const SFEER={stad:'Stad',zee:'Zee en strand',bergen:'Bergen',natuur:'Natuur',feest:'Feestvakantie'};
const GROUPS=['Regelen','Tickets','Inpakken'];

/* ---- toestand ---- */
let reis=null,bron=null,D={},trip={},items=[],checks=[],opt=[],links=[],geld=[],me=null;
let tab='reizen',soort='alles',area='Alles',metIdee=false,plaats=null,peek=false,open=new Set(),zoekIdee='',ideeSoort='alles',ideeBezig=false;
let edit=null,editO=null,typeO='',editK=null,editG=null,bronG='',uitLink=null,punt=null,doel=null,nieuwT=false,wachtHart=null,undo=null,toastT;
let cloud=null,wolk={user:null,reizen:[],uitn:[]};
const drafts={};

/* ---- datums ---- */
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const nu=()=>{const d=new Date();return{d:iso(d),t:pad(d.getHours())+':'+pad(d.getMinutes())}};
const isDatum=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(dt(s)),dt=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c,12)};
const between=(a,b)=>Math.round((dt(b)-dt(a))/864e5),plus=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const fmt=(d,o={weekday:'long',day:'numeric',month:'long'})=>d.toLocaleDateString('nl-BE',o),cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
const dagVan=(n,t=trip)=>dt(plus(t.start,n-1));
const dayName=(n,kort)=>trip.start?cap(fmt(dagVan(n),kort?{weekday:'short',day:'numeric',month:'short'}:undefined)):'Dag '+n;
const dagen=n=>[...Array(n).keys()].map(k=>k+1);

/* ---- opslag ---- */
const veilig=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const PAD=/^(trip\/reis|(items|checks|opties|links|kosten)\/[\w-]{1,60})$/;
function schoonTrip(x){x=veilig(x);return{...x,naam:String(x.naam||'Mijn reis').slice(0,60),start:isDatum(x.start)?x.start:'',days:Math.min(90,Math.max(1,x.days|0||3)),people:(Array.isArray(x.people)?x.people:[]).filter(p=>p&&p.id&&p.name).map(p=>({id:String(p.id),name:String(p.name)})),
  sfeer:heeft(SFEER,x.sfeer)?x.sfeer:'stad',achter:/^[a-z]{1,20}$/.test(x.achter)?x.achter:'',munt:/^[A-Z]{3}$/.test(x.munt)?x.munt:'EUR',p:isPunt(x.p)?x.p:null,land:/^[a-z]{2}$/.test(x.land)?x.land:'',vervoer:Array.isArray(x.vervoer)?x.vervoer.filter(v=>heeft(VERVOER,v)):[]}}
const isPunt=p=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='number'&&isFinite(n));
function lees(map){D=map;const rij=c=>Object.keys(D).filter(k=>k.startsWith(c+'/')).map(k=>({...veilig(D[k]),id:k.slice(c.length+1)}));
  trip=schoonTrip(D['trip/reis']);items=rij('items');checks=rij('checks');opt=rij('opties');links=rij('links');
  geld=rij('kosten').filter(k=>k.wie&&Number.isFinite(k.cent)&&isDatum(k.datum))}
const lokaalLijst=()=>ls('reizen')||[];
const kort=t=>({naam:t.naam,start:t.start,days:t.days,sfeer:t.sfeer,achter:t.achter||''});
function lokaal(id){const k='d.'+id;return{set(p,d){const m=ls(k)||{};if(d===null)delete m[p];else m[p]=JSON.parse(JSON.stringify(d));ls(k,m);if(p==='trip/reis'){const l=lokaalLijst(),r=l.find(x=>x.id===id);if(r){Object.assign(r,kort(d));ls('reizen',l)}}lees(m);redraw()},lees:()=>ls(k)||{},stop(){}}}
async function save(p,d){try{if(!bron)throw 0;await bron.set(p,d);if(!kanBewaren)note('Deze browser bewaart niets. Je reis verdwijnt als je deze pagina sluit.');return true}catch(e){toast('Bewaren lukte niet. Probeer het nog eens.');return false}}
const strip=({id,...r})=>r,bewaar=(c,x)=>save(c+'/'+x.id,strip(x)),saveItem=i=>bewaar('items',i),saveCheck=c=>bewaar('checks',c),saveTrip=x=>save('trip/reis',{...trip,...x});
function toast(t,fn){clearTimeout(toastT);undo=fn||null;$('toast').innerHTML='<span>'+esc(t)+'</span>'+(fn?'<button data-act="undo">Ongedaan maken</button>':'<i style="width:12px"></i>');$('toast').hidden=false;
  // Een open venster ligt boven alles; de melding moet er dan in staan om zichtbaar te zijn.
  const d=[...document.querySelectorAll('dialog[open]')].pop();(d||document.body).append($('toast'));toastT=setTimeout(()=>$('toast').hidden=true,6000)}
document.addEventListener('close',()=>document.body.append($('toast')),true);
function note(t){$('note').hidden=!t;$('note').firstElementChild.textContent=t||''}
const meld=(id,t)=>{$(id).textContent=t||'';$(id).hidden=!t};
function vraag(kop,tekst,ja,fn){$('vKop').textContent=kop;$('vTekst').textContent=tekst;$('vJa').textContent=ja;$('vJa').onclick=()=>{$('dVraag').close();fn()};$('dVraag').showModal()}

/* ---- landschappen ---- */
const achterVan=(s,a)=>{const l=ACHTER[heeft(ACHTER,s)?s:'stad'];return l[heeft(l,a)?a:'basis']};
const achterKleur=(s,a)=>{const v=achterVan(s,a);return v.sky?`--sky:${v.sky};--hk:${v.hk}`:''};
const scene=(s,a,extra='')=>`<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" ${extra}>${achterVan(s,a).teken()}</svg>`;

/* ---- hulpjes voor weergave ---- */
const HART='<svg viewBox="0 0 24 24"><path d="M12 20S3.500 15 3.500 8.800A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 1.800C20.500 15 12 20 12 20z"/></svg>';
const url=t=>{try{const u=new URL(String(t||'').trim());return u.protocol==='https:'||u.protocol==='http:'?u.href:''}catch(e){return''}};
const naarUrl=t=>{t=String(t||'').trim();return t?url(t)||url('https://'+t):''};
const link=(i,naam='Open link')=>{const u=url(i.link);return u?` <a href="${esc(u)}" target="_blank" rel="noopener">${naam}</a>`:''};
const inPlan=i=>i.day>=1&&i.day<=trip.days;
const ofDay=n=>items.filter(i=>i.day===n&&inPlan(i)).sort((a,b)=>String(a.time||'99').localeCompare(String(b.time||'99'))||(a.made||0)-(b.made||0));
const hearts=i=>trip.people.filter(p=>i.hearts?.[p.id]);
const puntVan=i=>isPunt([i.lat,i.lng])?[i.lat,i.lng]:null;
const mapsNaar=t=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(t),mapsZoek=t=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t);
const maps=i=>mapsNaar(puntVan(i)?.join(',')||[i.title,i.area,trip.doel||trip.naam].filter(Boolean).join(', '));
const dot=c=>`<i class="dot" style="--k:${CATS[c][1]}"></i>`;
const aantal=(n,een,meer)=>n+' '+(n===1?een:meer);
const buurtNamen=()=>[...new Set(items.map(i=>String(i.area||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
const hulpKnop='<button class="set" data-act="hulp">Uitleg</button>';
const gezien=k=>(ls('gezien')||[]).includes(k);
const tip=k=>gezien(k)?'':`<section class="tip"><p>${esc(HULP[k].kort)}</p><div class="row"><button class="pri" data-act="snap" data-k="${k}">Begrepen</button><button class="chip" data-act="hulp" data-k="${k}">Hoe werkt dit?</button></div></section>`;
const heldKop=(h1,sub,knop)=>`<div class="knoprij">${knop}</div><h1>${esc(h1)}</h1><p>${esc(sub)}</p>`;
let held='';
function hero(s,html,kort,a){const k=s+!!kort+(a||'');if(held!==k){held=k;$('hero').className=kort?'kort':'';$('hero').innerHTML=scene(s,a)+'<div class="in"></div>'}$('hero').lastElementChild.innerHTML=html}

/* ---- overzicht van reizen ---- */
function reizen(){
  const alle=[...wolk.reizen.map(r=>({...r,online:true})),...lokaalLijst()].map(r=>({...schoonTrip(r),id:r.id,online:r.online})),vandaag=nu().d,voorbij=r=>r.start&&plus(r.start,r.days-1)<vandaag;
  alle.sort((a,b)=>voorbij(a)-voorbij(b)||(a.start||'9').localeCompare(b.start||'9'));
  hero('stad',heldKop(alle.length?'Mijn reizen':'Oh my trip',alle.length?'Waar gaan we heen?':'Plan je reis vooraf en heb onderweg alles bij de hand.','<span></span><button class="set" data-act="uitleg">Uitleg</button>'),true);
  const uitn=wolk.uitn.map(c=>`<section class="tip"><p><b>${esc(c.ownerEmail||'Iemand')}</b> nodigt je uit voor de reis <b>${esc(c.kort?.naam||c.name||'')}</b>.</p><div class="row"><button class="pri" data-act="meedoen" data-id="${esc(c.id)}">Meedoen</button><button class="chip" data-act="weiger" data-id="${esc(c.id)}">Niet meedoen</button></div></section>`).join('');
  const kaart=r=>{const n=r.start?between(vandaag,r.start):null;return`<button class="reis" data-sfeer="${r.sfeer}" style="${achterKleur(r.sfeer,r.achter)}" data-act="reis" data-id="${esc(r.id)}" data-online="${r.online?1:''}">${(k=>k?`<img src="${miniUrl(k)}" alt="">`:scene(r.sfeer,r.achter))(kaftVan(alleFotos.filter(f=>f.reis===r.id)))}<span><b>${esc(r.naam)}</b><span class="muted" style="padding:0">${r.start?esc(fmt(dt(r.start),{day:'numeric',month:'long',year:'numeric'})):'Nog geen datum'}, ${aantal(r.days,'dag','dagen')}</span><span class="small" style="padding:0">${voorbij(r)?'Voorbij':n==null?'':n>1?`Nog ${n} dagen`:n===1?'Morgen!':'Nu bezig'}${r.online?(n==null?'Online':', online'):''}</span></span></button>`};
  const wees=wezen().map(([id,l])=>`<section class="tip"><p>De reis <b>${esc(l[0].rn?.naam||'')}</b> bestaat niet meer, maar je ${l.length===1?'foto staat':l.length+' foto’s staan'} nog op dit toestel.</p><div class="row"><button class="pri" data-act="redfoto" data-id="${esc(id)}">Zet ze in een eigen reis</button></div></section>`).join('');
  return `${uitn}${wees}${alle.length?`<section><div class="head"><h2>${aantal(alle.length,'reis','reizen')}</h2><button class="pri" data-act="nieuw">Nieuwe reis</button></div><div class="wish">${alle.map(kaart).join('')}</div></section>`
  :`<section><div class="head"><h2>Zo werkt het</h2></div><ol class="stappen"><li><h3>Maak een reis</h3><p class="muted">Vul in waar je naartoe gaat en wanneer. Je krijgt meteen een checklist op maat.</p></li><li><h3>Verzamel en plan</h3><p class="muted">Bewaar plekken, laat de app ideeën zoeken en verdeel alles over je dagen.</p></li><li><h3>Neem het mee</h3><p class="muted">Onderweg zie je wat er nu komt, waar het ligt en wie nog wat moet betalen.</p></li></ol>
  <div class="row" style="margin-top:14px"><button class="pri" data-act="nieuw">Nieuwe reis maken</button><button class="sec" data-act="voorbeeld">Voorbeeldreis bekijken</button></div><p class="muted small" style="margin-top:12px">Gratis en zonder account. Je reis blijft op dit toestel, tenzij je ze zelf deelt.</p></section>`}
  <section><h2 style="margin-bottom:12px">Andere mogelijkheden</h2><div class="row">${alle.length?'<button class="sec" data-act="voorbeeld">Voorbeeldreis bekijken</button>':''}<button class="sec" data-act="open">Reservekopie openen</button>${INGEBED?'':`<button class="sec" data-act="inloggen">${wolk.user?'Mijn account':'Inloggen of uitgenodigd?'}</button>`}</div></section>`}

/* ---- vandaag ---- */
const stop=i=>`<li class="stop ${i.done?'done':''}"><time>${esc(i.time||'–')}</time><div><button class="edit" data-act="item" data-id="${esc(i.id)}"><h3>${esc(i.title)}</h3></button><p class="muted small">${dot(cat(i))}${esc(i.area||CATS[cat(i)][0])}${i.booked?' · geboekt':''}${link(i)}</p>${i.note?`<p class="small">${esc(i.note)}</p>`:''}</div><a class="go" href="${esc(maps(i))}" target="_blank" rel="noopener" aria-label="Route naar ${esc(i.title)}">Route</a></li>`;
const gekozen=t=>opt.filter(o=>o.type===t&&o.kies);
const slaap=n=>gekozen('verblijf').filter(o=>n>=(o.dag||1)&&n<(o.dag||1)+(o.nachten||1));
const adres=o=>puntVan(o)?.join(',')||[o.title,o.adres,o.adres?'':trip.doel||trip.naam].filter(Boolean).join(', ');
function stappen(){return[
  ['Vul je datum en reisgenoten in','Dan telt de app af en krijgen je dagen een naam.',!!trip.start&&trip.people.length>0,'<button class="chip" data-act="trip">Invullen</button>'],
  ['Verzamel plekken','Minstens drie dingen die je wil zien, eten of doen.',items.length>2,'<button class="chip" data-tab="wensen">Naar Wensen</button>'],
  ['Kies je vervoer en verblijf','Vergelijk prijzen en hou bij wat geboekt is.',gekozen('vervoer').length>0&&(trip.days<2||gekozen('verblijf').length>0),'<button class="chip" data-tab="opties">Vergelijken</button>'],
  ['Verdeel je plekken over de dagen','Kies bij elke plek een dag, en een uur als je dat al weet.',items.some(inPlan),'<button class="chip" data-tab="plan">Naar Dagen</button>'],
  ['Begin aan je checklist','Van reisdocumenten tot oplader.',checks.some(c=>c.done),'<button class="chip" data-tab="lijst">Naar Checklist</button>'],
  ['Zet de app op je telefoon','Dan heb je alles onderweg bij, ook zonder internet.',ls('opscherm')||matchMedia('(display-mode: standalone)').matches,'<button class="chip" data-act="opscherm">Zo doe je dat</button>']]}
const naarReizen='<button class="set" data-act="reizen">Mijn reizen</button>',reisKnop='<button class="set" data-act="trip">Reis</button>';
function vandaag(){
  const L=nu(),n=trip.start?between(trip.start,L.d)+1:null,on=n>=1&&n<=trip.days,todo=checks.filter(c=>!c.done);let h1,sub;
  if(!trip.start){h1=trip.naam;sub='Wanneer vertrek je?'}
  else if(n<1){h1=n===0?`Morgen ${trip.naam}`:`${trip.naam}, nog ${1-n} dagen`;sub='Vertrek op '+fmt(dagVan(1))+'.'}
  else if(on){h1=trip.days===1?trip.naam:`${trip.naam}, dag ${n} van ${trip.days}`;sub=cap(fmt(dagVan(n)))+', '+L.t}
  else{h1='Dat was '+trip.naam;sub='Welkom thuis!'}
  hero(trip.sfeer,heldKop(h1,sub,naarReizen+hulpKnop+reisKnop),false,trip.achter);
  if(on||peek)return tip('vandaag')+dag(on?n:1,on?L.t:'00:00',!on);
  const st=stappen(),klaar=st.filter(s=>s[2]).length,wens=items.filter(i=>!inPlan(i)).length,na=n>trip.days,tot=geld.filter(k=>k.soort!=='terug').reduce((a,k)=>a+k.cent,0);
  return `${tip('vandaag')}${na?`<section class="empty"><h2>Je reis zit erop</h2><p style="margin:6px 0 12px">${tot?'Jullie gaven '+eur(tot)+' uit. Kijk na of alles is terugbetaald.':'Maak er een mooi boek van met jullie foto’s.'}</p><div class="row"><button class="pri" data-tab="boek">Naar het fotoboek</button>${tot?'<button class="chip" data-tab="kosten">Naar Kosten</button>':''}</div></section>`
  :klaar<st.length?`<section><div class="head"><h2>Zo bouw je je reis op</h2><span class="muted">${klaar} van ${st.length} klaar</span></div><ol class="stappen">${st.map(s=>`<li class="${s[2]?'ok':''}"><h3>${s[0]}</h3>${s[2]?'':`<p class="muted small">${s[1]}</p>${s[3]}`}</li>`).join('')}</ol></section>`:''}
  ${na||fotos.length?strook():''}<div class="duo"><section><div class="head"><h2>Nog te regelen</h2><button class="sec" data-tab="lijst">Hele checklist</button></div>
  ${todo.length?`<ul class="list">${[...todo].sort(perGroep).slice(0,4).map(check).join('')}</ul>`:`<p class="empty">${checks.length?'Alles is afgevinkt. Klaar voor vertrek!':'Je checklist is nog leeg.'}</p>`}</section>
  <section><div class="head"><h2>Vervoer en verblijf</h2><button class="sec" data-tab="opties">Bekijken</button></div><p style="margin-bottom:26px">${['vervoer','verblijf'].map(t=>{const g=gekozen(t);return`<b>${cap(t)}</b>: ${g.length?g.map(o=>esc(o.title)+(o.ok?' (geboekt)':'')).join(', '):'nog te kiezen'}`}).join('<br>')}</p>
  <div class="head"><h2>De planning</h2></div><p>${dagen(Math.min(trip.days,7)).map(k=>{const l=ofDay(k).length;return`<b>${esc(dayName(k,1))}</b>: ${l?aantal(l,'plek','plekken'):'nog leeg'}`}).join('<br>')}${trip.days>7?'<br>…':''}</p>
  ${wens?`<p class="muted" style="margin-top:8px">${wens===1?'1 plek wacht':wens+' plekken wachten'} nog op een dag.</p>`:''}<div class="row" style="margin-top:14px"><button class="sec" data-act="peek">Bekijk dag 1 zoals onderweg</button></div></section></div>`}
const perGroep=(a,b)=>GROUPS.indexOf(a.group)-GROUPS.indexOf(b.group)||(a.ord||0)-(b.ord||0);
function dag(n,t,test){
  const all=ofDay(n),next=all.find(i=>!i.done),late=next?.time&&next.time<=t,bed=slaap(n)[0]||slaap(n-1)[0];
  return `${test?'<section class="near row"><span style="flex:1 1 200px">Zo ziet dit scherm eruit op dag 1 van je reis.</span><button class="chip" data-act="peek">Terug</button></section>':''}
  ${next?`<section class="now"><p>${late?'Nu':'Straks'}${next.time?', om '+esc(next.time):''}</p><h2>${esc(next.title)}</h2>${next.note?`<p>${esc(next.note)}</p>`:''}<div class="row"><a class="btn" href="${esc(maps(next))}" target="_blank" rel="noopener">Toon de route</a><button class="sec" data-act="done" data-id="${esc(next.id)}">Gedaan</button></div></section>`
  :`<section class="empty"><h2>${all.length?'Alles van vandaag is gedaan':'Nog niets gepland'}</h2><p style="margin:6px 0 12px">${all.length?'Geniet van de avond.':'Kies iets uit je wensen, of laat de dag open.'}</p><button class="pri" data-tab="plan">Naar de dagen</button></section>`}
  ${all.length>(next?1:0)?`<section><div class="head"><h2>De hele dag</h2></div><ul class="list">${all.map(stop).join('')}</ul></section>`:''}
  ${bed?`<a class="btn" href="${esc(mapsNaar(adres(bed)))}" target="_blank" rel="noopener" style="margin-bottom:26px">Route naar ${esc(bed.title)}</a>`:''}${test?'':strook()}`}

/* ---- dagen en wensen ---- */
function plan(){
  const los=items.filter(i=>!inPlan(i)).sort((a,b)=>hearts(b).length-hearts(a).length);
  return `${planWissel('plan')}${tip('plan')}<section><div class="days">${dagen(trip.days).map(n=>{const l=ofDay(n),ar=new Set(l.map(i=>i.area).filter(Boolean)),pt=l.map(puntVan).filter(Boolean),near=los.filter(i=>ar.has(i.area)||puntVan(i)&&pt.some(p=>afstand(p,puntVan(i))<800)).slice(0,4),bed=slaap(n);
  return `<article class="day"><div class="head" style="margin:0"><h2>${esc(dayName(n))}</h2><button class="sec" data-act="new" data-day="${n}" aria-label="Iets toevoegen aan ${esc(dayName(n))}">Toevoegen</button></div>
  ${l.length?`<ul class="list">${l.map(stop).join('')}</ul>`:'<p class="muted" style="padding:12px 0">Nog leeg.</p>'}
  ${bed.map(o=>`<p class="nacht">Slapen: <b>${esc(o.title)}</b> <a href="${esc(mapsNaar(adres(o)))}" target="_blank" rel="noopener">Route</a></p>`).join('')}
  ${near.length?`<div class="near"><b class="small">Ook op je lijst en vlakbij</b><br>${near.map(i=>`<button class="chip" data-act="today" data-id="${esc(i.id)}" data-day="${n}">+ ${esc(i.title)}</button>`).join('')}</div>`:''}</article>`}).join('')}</div></section>
  <section><div class="head"><h2>Nog geen dag</h2></div>${los.length?`<div class="wish">${los.map(wish).join('')}</div>`:'<p class="empty">Hier komen de plekken uit Wensen die nog geen dag hebben.</p>'}</section>`}
const daySel=i=>`<select data-day-of="${esc(i.id)}" aria-label="Dag voor ${esc(i.title)}"><option value="0">Kies een dag</option>${dagen(trip.days).map(k=>`<option value="${k}" ${i.day===k?'selected':''}>${esc(dayName(k,1))}</option>`).join('')}</select>`;
const hartKnop=(x,act)=>{const h=hearts(x);return`<button class="heart" data-act="${act}" data-id="${esc(x.id)}" aria-pressed="${!!x.hearts?.[me]}" aria-label="Hartje voor ${esc(x.title)}">${h.length||''}${HART}</button>`};
const metNamen=x=>trip.people.length>1&&hearts(x).length?' · '+esc(hearts(x).map(p=>p.name).join(' en ')):'';
const wish=i=>`<article class="w"><button class="edit" data-act="item" data-id="${esc(i.id)}"><h3>${esc(i.title)}</h3></button>${hartKnop(i,'heart')}
  <p class="muted small">${dot(cat(i))}${CATS[cat(i)][0]}${i.area?', '+esc(i.area):''}${metNamen(i)}${i.booked?' · geboekt':''}${link(i)}</p>${i.note?`<p class="small">${esc(i.note)}</p>`:''}<div class="row">${daySel(i)}</div></article>`;
const soorten=(k,act='soort',ks=Object.keys(CATS))=>['alles',...ks].map(x=>`<button class="chip" data-act="${act}" data-k="${x}" aria-pressed="${x===k}">${x==='alles'?'Alles':dot(x)+CATS[x][0]}</button>`).join('');
const wissel=t=>`<div class="wissel">${[['wensen','Mijn plekken'],['ideeen','Ideeën'],['links','Links']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===t}">${n}</button>`).join('')}</div>`;
const opHart=(a,b)=>hearts(b).length-hearts(a).length||(b.made||0)-(a.made||0);
function wensen(){
  const ar=buurtNamen();if(area!=='Alles'&&!ar.includes(area))area='Alles';
  const l=items.filter(x=>(area==='Alles'||x.area===area)&&(soort==='alles'||cat(x)===soort)).sort(opHart);
  return `${wissel('wensen')}${tip('wensen')}${items.length?`<div class="chips" id="chips2">${soorten(soort)}</div>${ar.length>1?`<div class="chips" id="chips">${['Alles',...ar].map(a=>`<button class="chip" data-act="area" data-a="${esc(a)}" aria-pressed="${a===area}">${a==='Alles'?'Overal':esc(a)}</button>`).join('')}</div>`:''}`:''}
  <section><div class="head"><h2>Mijn plekken</h2><button class="pri" data-act="new">Plek toevoegen</button></div>${l.length?`<div class="wish">${l.map(wish).join('')}</div>`:`<div class="empty"><p style="margin-bottom:12px">${items.length?'Hier staat nog niets bij deze keuze.':'Nog leeg. Voeg zelf een plek toe of laat de app ideeën zoeken rond je bestemming.'}</p><button class="sec" data-tab="ideeen">Ideeën zoeken</button></div>`}</section>`}

/* ---- zoeken: plaatsen (Nominatim) en ideeën (Overpass + Wikidata) ---- */
let laatst=0;
async function zoekPlaats(q,bij){
  const w=laatst+1100-Date.now();laatst=Math.max(Date.now(),laatst+1100);if(w>0)await new Promise(r=>setTimeout(r,w)); // hoogstens één vraag per seconde
  const u=new URLSearchParams({format:'jsonv2',addressdetails:1,limit:5,'accept-language':'nl',q});if(bij)u.set('viewbox',[bij[1]-.6,bij[0]+.4,bij[1]+.6,bij[0]-.4].join());
  const r=await fetch('https://nominatim.openstreetmap.org/search?'+u,{signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw 0;
  return(await r.json()).map(x=>{const a=x.address||{};return{naam:x.name||String(x.display_name).split(',')[0],vol:String(x.display_name),p:[+x.lat,+x.lon],land:a.country_code||'',landNaam:a.country||'',buurt:a.suburb||a.city_district||a.neighbourhood||a.village||a.town||a.city||''}}).filter(x=>isPunt(x.p))}
async function zoekIn(vak,q,bij,fn,leeg){
  if(!q){$(vak).innerHTML='<p class="small muted">Typ eerst een naam.</p>';return}
  $(vak).innerHTML='<p class="small muted">Even zoeken…</p>';let l;
  try{l=await zoekPlaats(q,bij)}catch(e){$(vak).innerHTML=`<p class="small fout">${INGEBED?'Zoeken werkt niet in dit voorbeeld, wel als de app online staat.':'Zoeken lukt nu niet. Heb je internet?'} ${leeg}</p>`;return}
  if(!l.length){$(vak).innerHTML=`<p class="small">Niets gevonden. Probeer een andere schrijfwijze of zet het land erbij. ${leeg}</p>`;return}
  $(vak).replaceChildren(...l.map(x=>{const b=document.createElement('button');b.type='button';const n=document.createElement('b');n.textContent=x.naam;const s=document.createElement('span');s.className='small muted';s.textContent=x.vol;b.append(n,s);b.onclick=()=>{$(vak).innerHTML=`<p class="small">✓ ${esc(x.vol)}</p>`;fn(x)};return b}),Object.assign(document.createElement('p'),{className:'small muted',textContent:'Gegevens: © OpenStreetMap'}))}
const ideeSleutel=()=>'idee.'+reis.id;
const ideeen0=()=>{const x=ls(ideeSleutel());return x&&Array.isArray(x.l)&&JSON.stringify(x.p)===JSON.stringify(trip.p)?x:null};
const ideeCat=t=>/^(park|nature_reserve|garden)$/.test(t.leisure)||t.natural||t.tourism==='viewpoint'?'natuur':/^(zoo|aquarium|theme_park)$/.test(t.tourism)||t.leisure==='water_park'?'entertainment':t.amenity==='marketplace'?'shoppen':'zien';
async function zoekIdeeen(km){
  if(!trip.p||ideeBezig)return;ideeBezig=true;draw();const id=reis.id,p=trip.p;
  try{
    const a=`["wikidata"](around:${km*1000},${p[0]},${p[1]})`,q=`[out:json][timeout:25];(nwr["tourism"~"^(attraction|museum|gallery|viewpoint|zoo|aquarium|theme_park)$"]${a};nwr["historic"~"^(castle|monument|ruins|archaeological_site|fort)$"]${a};nwr["leisure"~"^(park|nature_reserve|garden|water_park)$"]${a};nwr["natural"~"^(beach|peak|waterfall|cave_entrance)$"]${a};nwr["amenity"="marketplace"]${a};);out tags center 3000;`;
    const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:new URLSearchParams({data:q}),signal:AbortSignal.timeout?.(40000)});if(!r.ok)throw 0;
    const per={};for(const e of(await r.json()).elements||[]){const t=e.tags||{},w=t.wikidata,c=e.center||e;if(!/^Q\d+$/.test(w)||!t.name||!isPunt([c.lat,c.lon]))continue;const n=Object.keys(t).length;if(!per[w]||per[w].n<n)per[w]={w,n,t,p:[c.lat,c.lon]}}
    // Wie veel gegevens heeft, is meestal bekend. Van die plekken vragen we op hoeveel Wikipedia's erover schrijven.
    const top=Object.values(per).sort((x,y)=>y.n-x.n).slice(0,250),wd={};
    await Promise.all(dagen(Math.ceil(top.length/50)).map(async k=>{const j=await(await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=sitelinks|labels|descriptions&languages=nl|en&ids='+top.slice(k*50-50,k*50).map(x=>x.w).join('|'),{signal:AbortSignal.timeout?.(20000)})).json();Object.assign(wd,j.entities||{})}));
    const l=top.map(x=>{const e=wd[x.w]||{},s=e.sitelinks||{},wiki=s.nlwiki?['nl',s.nlwiki.title]:s.enwiki?['en',s.enwiki.title]:null;return{k:x.w,title:(e.labels?.nl?.value||x.t['name:nl']||x.t.name).slice(0,80),info:e.descriptions?.nl?.value||'',cat:ideeCat(x.t),area:x.t['addr:suburb']||'',p:x.p,site:url(x.t.website||x.t['contact:website']),wiki:wiki?`https://${wiki[0]}.wikipedia.org/wiki/${encodeURIComponent(wiki[1].replace(/ /g,'_'))}`:'',n:Object.keys(s).filter(y=>y.endsWith('wiki')).length}}).sort((x,y)=>y.n-x.n).slice(0,80);
    ls('idee.'+id,{p,km,l,op:Date.now()});if(!l.length)toast('Geen bekende plekken gevonden. Zoek wat verder rond je bestemming.');
  }catch(e){toast(INGEBED?'Ideeën zoeken werkt niet in dit voorbeeld, wel als de app online staat.':'De ideeën konden niet laden. Kijk of je internet hebt en probeer het over een minuut opnieuw.')}
  ideeBezig=false;redraw()}
const STRAAL=[[3,'Te voet (3 km)'],[8,'In de stad (8 km)'],[25,'In de buurt (25 km)'],[60,'Daguitstap (60 km)']];
function ideeen(){
  const x=ideeen0(),q=zoekIdee.trim().toLowerCase(),naam=trip.doel||trip.naam,al=k=>items.some(i=>i.idee===k),l=(x?.l||[]).filter(i=>!al(i.k)&&(ideeSoort==='alles'||cat(i)===ideeSoort)&&(!q||(i.title+' '+i.info).toLowerCase().includes(q)));
  const zoek=`<div class="row"><select id="straal" aria-label="Hoe ver zoeken" style="width:auto">${STRAAL.map(([k,t])=>`<option value="${k}" ${k===(x?.km||(trip.sfeer==='stad'?8:25))?'selected':''}>${t}</option>`).join('')}</select><button class="pri" data-act="zoekideeen" ${ideeBezig?'disabled':''}>${ideeBezig?'Even zoeken…':x?'Opnieuw zoeken':'Zoek ideeën'}</button></div>`;
  return `${wissel('ideeen')}${tip('ideeen')}${trip.p?`<section>${zoek}</section>`:'<section class="empty"><p style="margin-bottom:12px">De app weet nog niet waar je bestemming ligt. Druk op Reis, vul je bestemming in en druk op Zoek.</p><button class="pri" data-act="trip">Bestemming zoeken</button></section>'}
  ${x?`<input id="zoekIdee" type="text" autocomplete="off" placeholder="Zoek in deze ideeën" aria-label="Zoek in deze ideeën" value="${esc(zoekIdee)}" style="max-width:420px;margin-bottom:10px"><div class="chips" id="chips2">${soorten(ideeSoort,'ideesoort',['zien','natuur','entertainment','shoppen'])}</div>
  <section><div class="head"><h2>${aantal(l.length,'idee','ideeën')}</h2></div>${l.length?`<div class="wish">${l.map(i=>`<article class="w"><h3>${esc(i.title)}</h3><button class="heart" data-act="ideeplek" data-k="${esc(i.k)}" aria-pressed="false" aria-label="${esc(i.title)} bij mijn plekken zetten">${HART}</button><p class="muted small">${dot(cat(i))}${CATS[cat(i)][0]}, ${ver(afstand(trip.p,i.p))} van het midden</p>${i.info?`<p class="small">${esc(cap(i.info))}</p>`:''}<p class="small">${[i.site&&`<a href="${esc(i.site)}" target="_blank" rel="noopener">Website</a>`,i.wiki&&`<a href="${esc(i.wiki)}" target="_blank" rel="noopener">Wikipedia</a>`,`<a href="${esc(mapsZoek(i.title+', '+naam))}" target="_blank" rel="noopener">Google Maps</a>`].filter(Boolean).join(' &nbsp; ')}</p></article>`).join('')}</div>`:'<p class="empty">Geen ideeën bij deze keuze.</p>'}
  <p class="muted small" style="margin-top:14px">Bekendste eerst. Gegevens: © OpenStreetMap en Wikidata. Kijk openingsuren na op de website zelf.</p></section>`:''}
  <section><h2>Eten, drinken en winkelen</h2><p class="muted small" style="margin:4px 0 10px">Hiervoor kijk je best in Google Maps, met beoordelingen en openingsuren. Vond je iets? Voeg het toe bij Mijn plekken.</p><div class="row">${[['Restaurants','restaurants'],['Ontbijt en koffie','koffiebar'],['Bars','bars'],['Clubs','nachtclubs'],['Markten','markt'],['Winkelstraten','winkelstraat']].map(([t,z])=>`<a class="btn" href="${esc(mapsZoek(z+' in '+naam))}" target="_blank" rel="noopener">${t}</a>`).join('')}</div></section>`}

/* ---- links met tips ---- */
const isSite=(u,s)=>{try{const h=new URL(u).hostname;return h===s||h.endsWith('.'+s)}catch(e){return false}};
const SITES=[['tiktok.com','TikTok'],['instagram.com','Instagram'],['youtube.com','YouTube'],['youtu.be','YouTube'],['pinterest.com','Pinterest'],['facebook.com','Facebook']];
const siteNaam=u=>SITES.find(([s])=>isSite(u,s))?.[1]||(()=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return'Link'}})();
function filmpje(k){const u=url(k.url);if(isSite(u,'tiktok.com')){const n=/\/(?:video|photo|v)\/(\d{6,})/.exec(u)?.[1]||(/^\d+$/.test(k.nr)?k.nr:'');return n?`https://www.tiktok.com/player/v1/${n}?rel=0`:''}
  if(isSite(u,'youtube.com')||isSite(u,'youtu.be')){const n=/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)([\w-]{11})/.exec(u)?.[1];return n?`https://www.youtube-nocookie.com/embed/${n}`:''}return''}
const linkUit=t=>{const m=/https?:\/\/[^\s"<>]+/.exec(t||'');return m?naarUrl(m[0]):naarUrl(t)};
function linksView(){
  const l=links.filter(k=>soort==='alles'||cat(k)===soort).sort(opHart);
  return `${wissel('links')}${tip('links')}${links.length?`<div class="chips" id="chips2">${soorten(soort)}</div>`:''}<section><div class="head"><h2>Links met tips</h2><button class="pri" data-act="nieuwtip">Link toevoegen</button></div>${l.length?`<div class="wish">${l.map(k=>{const pl=items.filter(i=>i.tip===k.id),f=filmpje(k);return`<article class="w"><button class="edit" data-act="tipje" data-id="${esc(k.id)}"><h3>${esc(k.title)}</h3></button>${hartKnop(k,'tiphart')}<p class="muted small">${dot(cat(k))}${CATS[cat(k)][0]}, ${esc(siteNaam(k.url))}${metNamen(k)}</p>${pl.length?`<p class="small"><b>Bij mijn plekken:</b> ${esc(pl.map(i=>i.title).join(', '))}</p>`:''}
  <div class="row" style="margin-top:6px">${f&&!INGEBED?`<button class="pri" data-act="kijk" data-id="${esc(k.id)}">Bekijken</button>`:`<a class="btn" href="${esc(url(k.url))}" target="_blank" rel="noopener">Openen</a>`}<button class="sec" data-act="tipplek" data-id="${esc(k.id)}">${pl.length?'Nog een plek':'Zet bij mijn plekken'}</button></div></article>`}).join('')}</div>`:`<p class="empty">${links.length?'Hier staat nog niets bij deze keuze.':'Nog leeg. Zie je ergens een leuke tip? Kopieer de link en plak ze hier.'}</p>`}</section>`}

/* ---- vervoer en verblijf ---- */
const groep=()=>Math.max(1,trip.people.length);
const somOpt=o=>(+o.prijs||0)*(o.per==='persoon'?groep():1);
const euro=n=>'€ '+n.toLocaleString('nl-BE',{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2});
const nachtTekst=o=>`${aantal(o.nachten||1,'nacht','nachten')} vanaf ${dayName(o.dag||1,1).toLowerCase()}`;
function opties(){
  const g=[...gekozen('vervoer'),...gekozen('verblijf')],tot=g.reduce((a,o)=>a+somOpt(o),0),p=groep(),kaartje=o=>{const u=url(o.link);return`<article class="w ${o.kies?'keus':''}"><button class="edit" data-act="optie" data-id="${esc(o.id)}"><h3>${esc(o.title)}</h3></button>${hartKnop(o,'ohart')}
  <p class="prijs">${o.prijs?euro(+o.prijs):'Prijs onbekend'} <span>${o.prijs?(o.per==='persoon'?'per persoon':'samen'):''}</span></p>${o.type==='verblijf'?`<p class="small muted">${esc(nachtTekst(o))}${o.prijs?`, ${euro(somOpt(o)/p/(o.nachten||1))} per persoon per nacht`:''}</p>`:''}${o.info?`<p class="small">${esc(o.info)}</p>`:''}
  <div class="row" style="margin-top:6px"><button class="${o.kies?'sec':'pri'}" data-act="kies" data-id="${esc(o.id)}">${o.kies?'Toch niet':'Kiezen'}</button>${u?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Bekijken</a>`:''}${o.kies?`<label class="tick"><input type="checkbox" data-geboekt="${esc(o.id)}" ${o.ok?'checked':''}><b>Geboekt</b></label>`:''}</div></article>`};
  const blok=(t,kop,leeg,zoek)=>{const l=opt.filter(o=>o.type===t).sort((a,b)=>!!b.kies-!!a.kies||hearts(b).length-hearts(a).length||somOpt(a)-somOpt(b));return`<section><div class="head"><h2>${kop}</h2><button class="pri" data-act="nieuwopt" data-t="${t}">Toevoegen</button></div>${l.length?`<div class="wish">${l.map(kaartje).join('')}</div>`:`<p class="empty">${leeg}</p>`}${zoek}</section>`};
  const vb=trip.start?`&checkin=${trip.start}&checkout=${plus(trip.start,Math.max(1,trip.days-1))}`:'',doelT=encodeURIComponent(trip.doel||trip.naam);
  return `${tip('opties')}<section class="som">${g.length?`<span>Gekozen, met ${aantal(p,'persoon','personen')}</span><b>${euro(tot/p)} per persoon</b><span>${euro(tot)} samen</span>`:'<b>Nog niets gekozen</b><span>Zet je mogelijkheden naast elkaar en druk op Kiezen. Hier zie je dan wat het per persoon kost.</span>'}</section>
  ${blok('vervoer','Vervoer','Nog leeg. Voeg een vlucht, trein, ferry of huurauto toe met de prijs die je vond.',`<div class="row" style="margin-top:12px"><a class="btn" href="https://www.google.com/travel/flights?q=${encodeURIComponent('vluchten naar '+(trip.doel||trip.naam)+(trip.start?' op '+trip.start:''))}" target="_blank" rel="noopener">Zoek vluchten</a><a class="btn" href="https://www.rome2rio.com/map/${encodeURIComponent({be:'Brussel',nl:'Amsterdam'}[trip.thuis]||'')}/${encodeURIComponent(trip.naam)}" target="_blank" rel="noopener">Vergelijk trein, bus en auto</a></div>`)}
  ${blok('verblijf','Verblijf','Nog leeg. Voeg een hotel, appartement of camping toe. Het adres zet ze op de kaart.',`<div class="row" style="margin-top:12px"><a class="btn" href="https://www.booking.com/searchresults.nl.html?ss=${doelT}${vb}&group_adults=${p}" target="_blank" rel="noopener">Zoek op Booking.com</a><a class="btn" href="https://www.airbnb.be/s/${doelT}/homes?adults=${p}${vb}" target="_blank" rel="noopener">Zoek op Airbnb</a></div>`)}`}

/* ---- checklist ---- */
const check=c=>{const h=typeof c.hulp==='string'&&heeft(LIJSTHULP,c.hulp)?LIJSTHULP[c.hulp]:null,u=h&&(typeof h[1]==='function'?h[1](trip):h[1]);return`<li class="c ${c.done?'done':''}"><input type="checkbox" id="c_${esc(c.id)}" data-check="${esc(c.id)}" ${c.done?'checked':''}><label for="c_${esc(c.id)}"><span>${esc(c.text)}</span></label><button class="x" data-act="delcheck" data-id="${esc(c.id)}" aria-label="${esc(c.text)} verwijderen">×</button>${h&&!c.done?`<details data-h="${esc(c.id)}" ${open.has(c.id)?'open':''}><summary>Zo regel je dit</summary><ul>${h[0].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(h[2])}</a>`:''}</details>`:''}</li>`};
function lijst(){
  const d=checks.filter(c=>c.done).length;
  return `${tip('lijst')}<section><p style="margin-bottom:8px"><b>${d} van ${checks.length}</b> afgevinkt</p><div class="bar"><i style="width:${checks.length?d/checks.length*100:0}%"></i></div></section>
  <div class="days">${GROUPS.map(g=>`<article class="day"><h2>${g}</h2><ul class="list">${checks.filter(c=>c.group===g).sort((a,b)=>(a.ord||0)-(b.ord||0)).map(check).join('')}</ul><form class="add" data-g="${g}"><input id="n_${g}" aria-label="Toevoegen bij ${g}" placeholder="Iets toevoegen" maxlength="140" autocomplete="off" value="${esc(drafts[g]||'')}"><button class="sec">Voeg toe</button></form></article>`).join('')}</div>${checks.length?'':'<p style="margin-top:16px"><button class="pri" data-act="vullijst">Maak een checklist op maat</button></p>'}`}
const maakLijst=t=>LIJST(t).map(([group,text,hulp],k)=>[ 'checks/s'+pad(k+1),{group,text,hulp:hulp||'',done:false,ord:k+1}]);

/* ---- fotoboek: foto's staan enkel op dit toestel, zie foto.js ---- */
let fotos=[],alleFotos=[],fotoUrl=new Map(),editF=null,fotoBezig=false;
const miniUrl=f=>{if(!f.mini)return'';if(!fotoUrl.has(f.id))fotoUrl.set(f.id,URL.createObjectURL(f.mini));return fotoUrl.get(f.id)};
const kaftVan=l=>l.find(f=>f.kaft&&f.mini)||l.find(f=>f.mini&&f.w>=f.h)||l.find(f=>f.mini);
async function leesFotos(){try{alleFotos=(await FOTO.alles()).sort((a,b)=>String(a.volg).localeCompare(String(b.volg)))}catch(e){alleFotos=[]}fotos=reis?alleFotos.filter(f=>f.reis===reis.id):[];
  const er=new Set(alleFotos.map(f=>f.id));for(const[k,u]of fotoUrl)if(!er.has(k)){URL.revokeObjectURL(u);fotoUrl.delete(k)}
  if(tab!=='kaart')redraw()}
const fotoDag=f=>f.day>=1&&f.day<=trip.days?f.day:0;
const perDag=()=>[...dagen(trip.days),0].map(n=>[n,fotos.filter(f=>fotoDag(f)===n)]).filter(x=>x[1].length);
const grootte=b=>b<1e6?Math.max(1,Math.round(b/1e3))+' kB':b<1e9?(b/1e6).toLocaleString('nl-BE',{maximumFractionDigits:1})+' MB':(b/1e9).toLocaleString('nl-BE',{maximumFractionDigits:1})+' GB';
const totaal=l=>l.reduce((a,f)=>a+(f.size||0),0);
const planWissel=t=>`<div class="wissel">${[['plan','Planning'],['boek','Fotoboek']].map(([k,n])=>`<button data-tab="${k}" aria-pressed="${k===t}">${n}</button>`).join('')}</div>`;
const periode=()=>{if(!trip.start)return aantal(trip.days,'dag','dagen');const o={day:'numeric',month:'long',year:'numeric'};return trip.days===1?fmt(dagVan(1),o):`${fmt(dagVan(1),{day:'numeric',month:'long'})} tot ${fmt(dagVan(trip.days),o)}`};
const delenVan=()=>perDag().map(([n,l])=>({kop:esc(n?dayName(n):'Nog geen dag'),sub:esc([...new Set(l.map(f=>f.plek).filter(Boolean))].slice(0,5).join(', ')),l}));
const onderschrift=f=>f.tekst||f.plek?`<figcaption>${esc(f.tekst)}${f.plek?`<small>${esc(f.plek)}</small>`:''}</figcaption>`:'';
const boekKop=()=>({titel:esc(trip.naam),sub:esc(periode()),sfeer:trip.sfeer,stijl:achterKleur(trip.sfeer,trip.achter),scene:scene(trip.sfeer,trip.achter)});
function boekView(){
  const k=kaftVan(fotos);
  if(!fotos.length){const vb=(s,v,t,p)=>({w:v*100,h:100,s,tekst:t,plek:p}),l=[vb(0,1.5,'Eerste avond, meteen verliefd','Het plein'),vb(1,1,'Beste ijsje ooit','Aan de haven')];
    return`${planWissel('boek')}${tip('boek')}<section class="empty"><h2>Jullie eigen fotoboek</h2><p style="margin:6px 0 14px">Kies foto’s van je reis. De app zet ze bij de juiste dag en maakt er meteen een boek van. Jij voegt een plaats en een tekstje toe.</p><div class="row"><button class="pri" data-act="fotobij">Foto’s toevoegen</button><button class="chip" data-act="fotozip">Foto’s van een reisgenoot</button></div></section>
    <section aria-hidden="true"><p class="muted" style="margin-bottom:12px">Zo gaat het er ongeveer uitzien:</p>${FOTO.boek({...boekKop(),kaft:'',delen:[{kop:esc(dayName(1)),l}],kiek:f=>`<div class="pr">${scene(trip.sfeer,trip.achter,'class="vb"')}</div>${onderschrift(f)}`})}</section>`}
  return`${planWissel('boek')}${tip('boek')}<div class="boekknop"><button class="pri" data-act="fotobij">Foto’s toevoegen</button><button class="sec" data-act="boekweg">Downloaden</button><button class="chip" data-act="fotozip">Foto’s van een reisgenoot</button></div>
  ${FOTO.boek({...boekKop(),kaft:k?miniUrl(k):'',delen:delenVan(),kiek:f=>`<button class="pr" data-act="foto" data-id="${esc(f.id)}" aria-label="Foto aanpassen: ${esc(f.tekst||f.plek||f.naam)}">${f.mini?`<img src="${miniUrl(f)}" alt="" loading="lazy">`:`<span class="geen">${esc(f.naam)}<br>Dit toestel kan deze foto niet tonen. Het origineel is wel bewaard.</span>`}</button>${onderschrift(f)}`})}
  <p class="muted small">${aantal(fotos.length,'foto','foto’s')}, samen ${grootte(totaal(fotos))} in originele kwaliteit. Ze staan alleen op dit toestel.</p>`}
const strook=()=>fotos.length?`<section><div class="head"><h2>Fotoboek</h2><button class="sec" data-tab="boek">Openen</button></div><div class="album">${fotos.slice(-8).reverse().map(f=>`<button data-act="foto" data-id="${esc(f.id)}" aria-label="Foto openen">${f.mini?`<img src="${miniUrl(f)}" alt="">`:'<span class="geen">Foto</span>'}</button>`).join('')}</div><button class="chip" data-act="fotobij">Foto’s toevoegen</button></section>`
  :`<section><div class="head"><h2>Fotoboek</h2><button class="sec" data-tab="boek">Bekijken</button></div><p style="margin-bottom:12px">Zet je foto’s erin, dan maakt de app er een boek van, dag per dag.</p><button class="chip" data-act="fotobij">Foto’s toevoegen</button></section>`;
const vol=e=>e?.name==='QuotaExceededError'?'Er is geen plaats meer op dit toestel. Download je fotoboek en maak ruimte vrij.':'Deze browser kan geen foto’s bewaren. Een privévenster werkt niet.';
function voortgang(kop,n,t){$('bKop').textContent=kop;$('bTekst').textContent=`${n} van ${t}`;$('bStand').max=t;$('bStand').value=n;if(!$('dBezig').open)$('dBezig').showModal()}
$('dBezig').addEventListener('cancel',e=>e.preventDefault());
async function voegToe(lijst){
  if(!reis||fotoBezig)return;const id=reis.id,l=[...lijst].filter(FOTO.isFoto),niet=lijst.length-l.length;if(!l.length)return toast('Kies foto’s. Filmpjes passen niet in het fotoboek.');
  fotoBezig=true;navigator.storage?.persist?.().catch(()=>{});let ok=0,dubbel=0,metDag=0,fout=null;const plekken=items.filter(puntVan);
  try{for(let i=0;i<l.length;i++){const f=l[i];voortgang('Foto’s toevoegen',i+1,l.length);
    if(alleFotos.some(x=>x.reis===id&&x.naam===f.name&&x.size===f.size)){dubbel++;continue}
    const x=await FOTO.exif(f),m=await FOTO.mini(f),d=x.tijd?.slice(0,10)||'';let day=trip.start&&d?between(trip.start,d)+1:0;if(!(day>=1&&day<=trip.days))day=0;
    const dicht=x.p?plekken.map(p=>[afstand(x.p,puntVan(p)),p]).sort((a,b)=>a[0]-b[0])[0]:null;
    const meta={id:'f'+uid(),reis:id,rn:kort(trip),naam:f.name||'foto.jpg',type:f.type||'',size:f.size,w:m.w||0,h:m.h||0,mini:m.mini||null,tijd:x.tijd||'',volg:x.tijd||iso(new Date(f.lastModified||Date.now()))+'T'+new Date(f.lastModified||Date.now()).toTimeString().slice(0,5),p:x.p||null,day,plek:dicht&&dicht[0]<400?dicht[1].title:'',tekst:'',made:Date.now()};
    await FOTO.bewaar(meta,f);alleFotos.push(meta);ok++;if(day)metDag++}}catch(e){fout=e}
  fotoBezig=false;$('dBezig').close();await leesFotos();if(fout)return toast(vol(fout));
  if(ok&&reis?.id===id)go('boek');toast([ok?aantal(ok,'foto','foto’s')+' toegevoegd.':'',ok&&metDag<ok?`Kies zelf een dag bij ${ok-metDag}.`:'',dubbel?(dubbel===1?'1 foto stond':dubbel+' foto’s stonden')+' er al in.':'',niet?aantal(niet,'bestand was','bestanden waren')+' geen foto.':''].filter(Boolean).join(' '))}
$('fotoKies').addEventListener('change',e=>{const l=[...e.target.files];e.target.value='';if(l.length)voegToe(l)});
const volgorde=()=>perDag().flatMap(x=>x[1]);
function openFoto(f){editF=f.id;const l=volgorde(),i=l.findIndex(x=>x.id===f.id);$('fBeeldVak').innerHTML=f.mini?`<img id="fBeeld" src="${miniUrl(f)}" alt="">`:`<div class="geen">${esc(f.naam)}<br>Dit toestel kan deze foto niet tonen. Het origineel is wel bewaard.</div>`;
  $('fTel').textContent=`${i+1} van ${l.length}`;$('fVorige').disabled=i<1;$('fVolgende').disabled=i>=l.length-1;$('fDag').innerHTML='<option value="0">Nog geen dag</option>'+dagen(trip.days).map(k=>`<option value="${k}">${esc(dayName(k,1))}</option>`).join('');$('fDag').value=fotoDag(f);$('fPlek').value=f.plek||'';$('fTekst').value=f.tekst||'';$('fKaft').checked=kaftVan(fotos)?.id===f.id;
  $('fPlekken').innerHTML=[...new Set([...items.map(x=>x.title),...buurtNamen()])].map(t=>`<option value="${esc(t)}">`).join('');$('fInfo').textContent=[f.w?`${f.w} × ${f.h} pixels`:'',grootte(f.size),f.tijd?'genomen op '+fmt(dt(f.tijd.slice(0,10)),{day:'numeric',month:'long'})+' om '+f.tijd.slice(11,16):''].filter(Boolean).join(', ');if(!$('dFoto').open)$('dFoto').showModal()}
async function bewaarFoto(){const f=fotos.find(x=>x.id===editF);if(!f)return;const n={...f,day:+$('fDag').value,plek:$('fPlek').value.trim(),tekst:$('fTekst').value.trim()},wil=$('fKaft').checked,was=kaftVan(fotos)?.id===f.id;
  try{if(wil&&!was){for(const x of fotos)if(x.kaft)await FOTO.bewaar({...x,kaft:false});n.kaft=true}else if(!wil)n.kaft=false;if(JSON.stringify([n.day,n.plek,n.tekst,!!n.kaft])!==JSON.stringify([f.day,f.plek,f.tekst,!!f.kaft]))await FOTO.bewaar(n);await leesFotos();return true}catch(e){toast(vol(e))}}
$('fFoto').addEventListener('submit',async e=>{e.preventDefault();if(await bewaarFoto())$('dFoto').close()});
const blader=async d=>{const l=volgorde(),n=l[l.findIndex(x=>x.id===editF)+d];if(n&&await bewaarFoto()){const m=fotos.find(x=>x.id===n.id);if(m)openFoto(m)}};
const veiligeNaam=s=>String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().replace(/^\.+|\.+$/g,'').slice(0,90)||'foto';
function geefBestand(blob,naam){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=naam;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12e4)}
const mapje=n=>veiligeNaam(n?`Dag ${pad(n)}${trip.start?' '+fmt(dagVan(n),{day:'numeric',month:'long'}):''}`:'Zonder dag');
const DEEL=9e8;let delenKlaar=[];
async function boekPagina(paden){const css=(await Promise.all(['style.css','boek.css'].map(u=>fetch(u).then(r=>r.text())))),st=css[0].slice(0,css[0].indexOf('*{box-sizing')),k=kaftVan(fotos);
  return`<!DOCTYPE html><html lang="nl" data-sfeer="${trip.sfeer}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(trip.naam)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cabin:wght@400;700&family=Caprasimo&family=Gloock&family=Reenie+Beanie&family=Righteous&family=Shrikhand&family=Unbounded:wght@700&display=swap"><style>${st}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 Cabin,sans-serif}main{max-width:900px;margin:auto;padding:18px}h2,h3,p{margin:0}.geenprint{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:18px}.geenprint button{font:700 16px Cabin,sans-serif;min-height:44px;border:0;border-radius:var(--rk);padding:0 18px;background:var(--ac);color:#fff;cursor:pointer}${css[1]}</style></head><body><main><div class="geenprint"><button onclick="print()">Afdrukken of bewaren als pdf</button><span>Klik op een foto voor het origineel.</span></div>${FOTO.boek({...boekKop(),kaft:k?encodeURI(paden.get(k.id).mini):'',delen:delenVan(),kiek:f=>{const p=paden.get(f.id);return`<a class="pr" href="${esc(encodeURI(p.orig).replace(/#/g,'%23'))}" target="_blank">${f.mini?`<img src="${encodeURI(p.mini)}" alt="${esc(f.tekst||f.plek)}" loading="eager">`:`<span class="geen">${esc(f.naam)}</span>`}</a>${onderschrift(f)}`}})}</main></body></html>`}
async function maakBoek(){
  if(fotoBezig)return;fotoBezig=true;delenKlaar=[];try{
    const paden=new Map(),namen=new Set(),rij=volgorde(),t=rij.length;
    for(const f of rij){let n=veiligeNaam(f.naam),k=1;const m=/^(.*?)(\.[^.]*)?$/.exec(n);let p;do{p=`foto's/${mapje(fotoDag(f))}/${m[1]}${k>1?` (${k})`:''}${m[2]||''}`;k++}while(namen.has(p.toLowerCase()));namen.add(p.toLowerCase());paden.set(f.id,{orig:p,mini:`boek/${f.id}.jpg`})}
    // Eén zip blijft onder 900 MB, zodat elk toestel hem kan openen. Bij meer foto's komen er meerdere.
    const groepen=[[]];let s=0;for(const f of rij){if(s+f.size>DEEL&&groepen.at(-1).length){groepen.push([]);s=0}groepen.at(-1).push(f);s+=f.size}
    let n=0;for(let g=0;g<groepen.length;g++){const l=[];if(!g){l.push({pad:'fotoboek.html',blob:new Blob([await boekPagina(paden)])});for(const f of rij)if(f.mini)l.push({pad:paden.get(f.id).mini,blob:f.mini,tijd:f.volg})}
      l.push({pad:`fotoboek${g?'-'+(g+1):''}.json`,blob:new Blob([JSON.stringify({app:'oh-my-trip-fotos',versie:1,reis:kort(trip),fotos:groepen[g].map(({mini,reis:_,rn,...f})=>({...f,pad:paden.get(f.id).orig}))})])});
      for(const f of groepen[g]){voortgang('Fotoboek maken',++n,t);const o=await FOTO.origineel(f.id);if(!o)throw 0;l.push({pad:paden.get(f.id).orig,blob:o,tijd:f.volg})}
      delenKlaar.push({naam:`${veiligeNaam(trip.naam)} fotoboek${groepen.length>1?` deel ${g+1}`:''}.zip`,blob:await FOTO.zip(l)})}
    $('dBezig').close();toonDelen()}catch(e){$('dBezig').close();toast('Het fotoboek maken lukte niet. Probeer het nog eens.')}fotoBezig=false}
function toonDelen(){const kan=x=>{try{return navigator.canShare?.({files:[new File([x.blob],x.naam,{type:'application/zip'})]})}catch(e){return false}};
  $('klaar').innerHTML=delenKlaar.map((x,i)=>`<div class="row" style="margin-bottom:12px"><button class="pri" data-act="deelneer" data-i="${i}">Bewaar ${delenKlaar.length>1?'deel '+(i+1):'fotoboek'} (${grootte(x.blob.size)})</button>${kan(x)?`<button class="sec" data-act="deeldoor" data-i="${i}">Doorsturen</button>`:''}</div>`).join('')+(delenKlaar.length>1?'<p class="small muted">Pak alle delen uit in dezelfde map, dan werken de originelen vanuit het boek.</p>':'');$('dKlaar').showModal()}
$('dKlaar').addEventListener('close',()=>delenKlaar=[]);
$('zipKies').addEventListener('change',async e=>{const l=[...e.target.files];e.target.value='';if(!l.length||!reis||fotoBezig)return;fotoBezig=true;const id=reis.id;let ok=0,dubbel=0,fout='';
  for(const f of l)try{const m=await FOTO.unzip(f),jp=[...m.keys()].find(k=>/^([^/]+\/)?fotoboek(-\d+)?\.json$/.test(k));if(!jp)throw 0;const voor=jp.slice(0,jp.lastIndexOf('/')+1),j=JSON.parse(await(await m.get(jp)()).text());if(j.app!=='oh-my-trip-fotos'||!Array.isArray(j.fotos))throw 0;
    const van=isDatum(j.reis?.start)?j.reis.start:'';
    for(let i=0;i<j.fotos.length;i++){const x=veilig(j.fotos[i]);voortgang('Foto’s toevoegen',i+1,j.fotos.length);const haal=m.get(voor+x.pad);if(!haal||!FOTO.isFoto({name:String(x.naam),type:String(x.type||'')}))continue;
      const naam=FOTO.zuiver(x.naam,120),tijd=/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.tijd)?x.tijd:'';let b=await haal();if(alleFotos.some(y=>y.reis===id&&y.naam===naam&&y.size===b.size)){dubbel++;continue}
      const type=/^image\/[\w.+-]+$/.test(x.type)?x.type:'';b=new Blob([b],{type});const k=await FOTO.mini(b);let day=x.day|0;if(van&&trip.start&&day)day+=between(trip.start,van);
      const meta={id:'f'+uid(),reis:id,rn:kort(trip),naam,type,size:b.size,w:k.w||0,h:k.h||0,mini:k.mini||null,tijd,volg:/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.volg)?x.volg:tijd||'9999',p:isPunt(x.p)?x.p:null,day:day>=1&&day<=trip.days?day:0,plek:FOTO.zuiver(x.plek,80),tekst:FOTO.zuiver(x.tekst,300),made:Date.now()};await FOTO.bewaar(meta,b);alleFotos.push(meta);ok++}
  }catch(x){fout=x?.name==='QuotaExceededError'?vol(x):'Dit is geen fotoboek van Oh my trip. Kies het zipbestand dat je reisgenoot downloadde.'}
  fotoBezig=false;$('dBezig').close();await leesFotos();toast([ok?aantal(ok,'foto','foto’s')+' toegevoegd.':'',dubbel?dubbel+' had je al.':'',fout].filter(Boolean).join(' ')||'Er zaten geen foto’s in.')});
// Foto's van een online reis die iemand anders verwijderde, blijven hier vindbaar.
const wezen=()=>{const er=new Set([...lokaalLijst(),...wolk.reizen].map(r=>r.id)),m=new Map();alleFotos.forEach(f=>{if(!er.has(f.reis)&&wolk.vers)m.set(f.reis,[...(m.get(f.reis)||[]),f])});return[...m]};

/* ---- uitleg ---- */
function uitleg(){
  hero('zee',heldKop('Zo werkt de app','Druk op een vraag om ze te openen.',reis?'<button class="set" data-act="terugreis">Terug naar mijn reis</button>':naarReizen),true);
  const schermen=Object.values(HULP).map(h=>`<h3>${esc(h.kop)}</h3><p>${esc(h.kort)}</p><ol>${h.stap.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`).join('');
  return `<section class="uitleg">${UITLEG.map(([k,kop,html,knop],i)=>`<details id="u_${k}" ${i?'':'open'}><summary>${kop}</summary><div>${html==='@schermen'?schermen:html}${knop?`<div class="row">${knop}</div>`:''}</div></details>`).join('')}</section>`}
function toonHulp(k){k=heeft(HULP,k)?k:heeft(HULP,tab)?tab:'vandaag';const h=HULP[k];$('hulp').innerHTML=`<h2>${esc(h.kop)}</h2><p>${esc(h.kort)}</p><ol>${h.stap.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;$('dHulp').showModal()}

/* ---- kaart ---- */
let map=null,laag=null,pins={},zetId=null,gepast=null,watch=null,mijn=null;
const afstand=(a,b)=>{const k=Math.PI/180,x=(b[1]-a[1])*k*Math.cos((a[0]+b[0])/2*k),y=(b[0]-a[0])*k;return Math.hypot(x,y)*6371000};
const ver=m=>m<950?Math.max(1,Math.round(m/50))*50+' m':(m/1000).toLocaleString('nl-BE',{maximumFractionDigits:m<2e4?1:0})+' km';
const stap=m=>{const t=Math.max(1,Math.round(m*1.3/80));return t<=45?`, ± ${t} min te voet`:''};
const HUIS='<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>';
function maakKaart(){
  map=L.map('map').setView(trip.p||[50.85,4.35],12);
  if(!INGEBED)L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  laag=L.layerGroup().addTo(map);
  map.on('click',e=>{if(!zetId)return;const i=items.find(x=>x.id===zetId);klaarZet();if(i)saveItem({...i,lat:+e.latlng.lat.toFixed(6),lng:+e.latlng.lng.toFixed(6)}).then(ok=>ok&&toast(i.title+' staat op de kaart.'))})}
const klaarZet=()=>{zetId=null;$('map').classList.remove('zet')};
const speld=(k,svg,s=34,x='')=>L.divIcon({className:'',iconSize:[s,s],iconAnchor:[s/2,s*1.12],popupAnchor:[0,-s],html:`<div class="pin ${x}" style="width:${s}px;height:${s}px;--k:${k}"><svg viewBox="0 0 24 24">${svg}</svg></div>`});
function kaart(){
  const ids=(ideeen0()?.l||[]).filter(x=>!items.some(i=>i.idee===x.k)),bedden=gekozen('verblijf').filter(puntVan);
  $('kaarttip').innerHTML=tip('kaart')+(INGEBED?'<p class="near small">In dit voorbeeld ontbreken de straten op de kaart. Online staan ze er wel.</p>':'');
  $('soort').innerHTML=soorten(soort);$('bIdee').hidden=!ids.length;$('bIdee').setAttribute('aria-pressed',metIdee);$('bGeo').hidden=INGEBED;$('bGeo').textContent=plaats==='gps'?'Ga naar mijn plek':'Toon waar ik ben';
  if(!window.L)$('map').textContent='De kaart kon niet laden. De lijst werkt wel.';else{if(!map)maakKaart();map.invalidateSize()}
  const rijen=[...bedden.map(o=>({id:'b'+o.id,title:o.title,note:nachtTekst(o),k:'var(--front)',svg:HUIS,p:puntVan(o),r:mapsNaar(adres(o)),bed:true})),
    ...items.map(i=>({id:i.id,title:i.title,note:i.note,k:CATS[cat(i)][1],svg:CATS[cat(i)][2],p:puntVan(i),r:maps(i),sub:i.area,c:cat(i)})),
    ...(metIdee?ids:[]).map(x=>({id:'~'+x.k,title:x.title,note:x.info,k:CATS[cat(x)][1],svg:CATS[cat(x)][2],p:x.p,r:mapsNaar(x.p.join()),c:cat(x),idee:x.k}))].filter(x=>x.bed||soort==='alles'||x.c===soort);
  const kan=rijen.filter(x=>x.p),van=plaats==='gps'?mijn:kan.find(x=>x.id===plaats)?.p||null;
  if(document.activeElement!==$('basis'))$('basis').innerHTML='<option value="">Kies een plek</option>'+(plaats==='gps'?'<option value="gps" selected>Mijn locatie</option>':'')+kan.filter(x=>!x.idee).map(x=>`<option value="${esc(x.id)}" ${x.id===plaats?'selected':''}>${esc(x.title)}</option>`).join('');
  if(map){laag.clearLayers();pins={};
    kan.forEach(x=>{pins[x.id]=L.marker(x.p,{title:x.title,alt:x.title,zIndexOffset:x.bed?900:0,icon:speld(x.k,x.svg,x.bed?42:34,x.idee?'idee':'')}).addTo(laag).bindPopup(`<b>${esc(x.title)}</b>${x.note?'<br>'+esc(x.note):''}<br><a class="go" href="${esc(x.r)}" target="_blank" rel="noopener">Route</a>${x.idee?` <button class="go" data-act="ideeplek" data-k="${esc(x.idee)}">Zet bij mijn plekken</button>`:''}`)});
    if(van)L.marker(van,{interactive:false,zIndexOffset:999,icon:L.divIcon({className:'ik',iconSize:[20,20]})}).addTo(laag);
    if(gepast!==reis.id){gepast=reis.id;const pt=kan.filter(x=>!x.idee).map(x=>x.p);if(pt.length>1)map.fitBounds(pt,{padding:[40,40],maxZoom:15});else map.setView(pt[0]||trip.p||[50.85,4.35],pt.length||trip.p?13:4)}}
  const l=rijen.map(x=>({...x,d:van&&x.p?afstand(van,x.p):null}));if(van)l.sort((a,b)=>(a.d??1e9)-(b.d??1e9));
  $('buurtkop').textContent=van?'Dichtst bij jou':'Op de kaart';$('buurtnota').textContent=!l.length?'':van?'Afstand in vogelvlucht, de wandeltijd is een schatting.':'Kies waar je bent, dan staat het dichtste bovenaan.';
  $('buurt').innerHTML=l.map(x=>`<li class="buurt"><button class="edit" ${x.p?`data-act="toon" data-id="${esc(x.id)}"`:`data-act="item" data-id="${esc(x.id)}"`}><i class="dot" style="--k:${x.k}"></i>${esc(x.title)}</button><a class="go" href="${esc(x.r)}" target="_blank" rel="noopener" aria-label="Route naar ${esc(x.title)}">Route</a><span class="muted small">${x.d!=null?ver(x.d)+stap(x.d):esc(x.bed?'Verblijf':x.sub||CATS[x.c][0])}${x.idee?' · idee':''}${x.p?'':` · nog niet op de kaart <button class="edit small" style="text-decoration:underline;font-size:14px" data-act="zet" data-id="${esc(x.id)}">Aanduiden</button>`}</span></li>`).join('')||`<li class="empty">${soort==='alles'?'Nog geen plekken. Voeg ze toe bij Wensen, dan verschijnen ze hier.':'Niets van deze soort op je lijst.'}</li>`}
function toonPin(id){const m=pins[id];if(!m)return;$('map').scrollIntoView({block:'center'});map.setView(m.getLatLng(),Math.max(map.getZoom(),15));m.openPopup()}
async function zetOpKaart(id){const i=items.find(x=>x.id===id);if(!i||!map)return;
  if(!INGEBED){toast('Even zoeken…');try{const l=await zoekPlaats([i.title,i.area||trip.doel||trip.naam].join(', '),trip.p),x=l[0];if(x&&(!trip.p||afstand(trip.p,x.p)<2e5)){if(await saveItem({...i,lat:x.p[0],lng:x.p[1]}))toast('Gevonden: '+x.vol.split(',').slice(0,3).join(','),()=>saveItem(i));return}}catch(e){}}
  zetId=id;$('map').classList.add('zet');$('map').scrollIntoView({block:'center'});toast('Tik op de kaart waar '+i.title+' ligt.')}
function geo(){
  if(plaats==='gps'&&mijn){map?.setView(mijn,16);return}if(!navigator.geolocation)return toast('Dit toestel geeft geen locatie door.');
  toast('Je locatie wordt gezocht…');let eerst=true;if(watch!=null)navigator.geolocation.clearWatch(watch);
  watch=navigator.geolocation.watchPosition(p=>{const n=[p.coords.latitude,p.coords.longitude];if(!eerst&&(plaats!=='gps'||afstand(n,mijn)<15))return;mijn=n;
    if(eerst){eerst=false;plaats='gps';$('toast').hidden=true;if(trip.p&&afstand(n,trip.p)>1e5)toast('Je bent nog niet op je bestemming. De afstanden tellen vanaf waar je nu bent.');else map?.setView(n,16)}
    if(tab==='kaart'&&reis)kaart()},e=>toast(e.code===1?'Geef deze pagina toegang tot je locatie in de instellingen van je browser.':'Je locatie is nu niet te vinden. Kies hieronder waar je bent.'),{enableHighAccuracy:true,maximumAge:10000,timeout:20000})}
$('basis').addEventListener('change',e=>{plaats=e.target.value||null;e.target.blur();kaart();const m=pins[plaats];if(m)map.setView(m.getLatLng(),15)});

/* ---- kosten: alles in eurocent, koers = hoeveel vreemde munt voor 1 euro ---- */
const eur=c=>'€ '+(c/100).toLocaleString('nl-BE',{minimumFractionDigits:2,maximumFractionDigits:2});
const getal=(t,d=2)=>{const m=String(t).replace(/[\s€£$]/g,'');return new RegExp('^\\d{1,9}([.,]\\d{1,'+d+'})?$').test(m)?+m.replace(',','.'):NaN},komma=n=>String(n).replace('.',',');
const MUNTEN=(()=>{let c=[];try{c=Intl.supportedValuesOf('currency')}catch(e){}return c.length?c:['EUR','USD','GBP','CHF','DKK','SEK','NOK','PLN','CZK','HUF','TRY','MAD','JPY','THB','AUD','CAD']})();
const muntNaam=(()=>{let n;try{n=new Intl.DisplayNames('nl',{type:'currency'})}catch(e){}return m=>{try{return cap(n.of(m))}catch(e){return m}}})();
let koersen=ls('koersen');if(!(koersen?.r?.USD>0))koersen=null;
const muntLijst=()=>{const k=koersen?.r,m=k?MUNTEN.filter(x=>k[x]):MUNTEN;return[...new Set(['EUR',trip.munt||'EUR',...m.sort((a,b)=>muntNaam(a).localeCompare(muntNaam(b)))])]};
const muntOpties=()=>muntLijst().map(m=>`<option value="${m}">${esc(muntNaam(m))} (${m})</option>`).join('');
const koersVan=m=>m==='EUR'?1:koersen?.r?.[m]||[...geld].filter(k=>k.munt===m).sort((a,b)=>(b.made||0)-(a.made||0))[0]?.koers||null;
const rond=k=>k?+k.toPrecision(5):'';
async function haalKoers(){if(INGEBED||koersen&&Date.now()-koersen.op<12*36e5)return;try{const j=await(await fetch('https://open.er-api.com/v6/latest/EUR')).json();if(j.rates?.USD>0){koersen={r:j.rates,d:iso(new Date(j.time_last_update_unix*1000)),op:Date.now()};ls('koersen',koersen);if(tab==='kosten')redraw()}}catch(e){}}
const naam=(id,k)=>trip.people.find(p=>p.id===id)?.name||k?.namen?.[id]||geld.find(x=>x.namen?.[id])?.namen[id]||'Iemand';
const namenNu=()=>Object.fromEntries(trip.people.map(p=>[p.id,p.name]));
// Verdeelt cent volgens gewichten; wat overblijft door afronding gaat eerst naar wie betaalde.
function verdeel(cent,w,wie){const ids=Object.keys(w).filter(k=>w[k]>0).sort((a,b)=>(b===wie)-(a===wie)||(a<b?-1:1)),t=ids.reduce((a,k)=>a+w[k],0),d=Object.fromEntries(ids.map(k=>[k,Math.floor(cent*w[k]/t)]));let rest=cent-Object.values(d).reduce((a,b)=>a+b,0);for(let i=0;rest>0;i++,rest--)d[ids[i%ids.length]]++;return d}
function saldi(){const s={},bij=(id,c)=>s[id]=(s[id]||0)+c;geld.forEach(k=>{bij(k.wie,k.cent);if(k.soort==='terug')bij(k.naar,-k.cent);else Object.entries(k.delen||{}).forEach(([id,c])=>bij(id,-c))});return s}
function schulden(){const s=Object.entries(saldi()),min=s.filter(x=>x[1]<0).map(([id,c])=>[id,-c]).sort((a,b)=>b[1]-a[1]),pl=s.filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),uit=[];for(let i=0,j=0;i<min.length&&j<pl.length;){const c=Math.min(min[i][1],pl[j][1]);uit.push({van:min[i][0],naar:pl[j][0],cent:c});if(!(min[i][1]-=c))i++;if(!(pl[j][1]-=c))j++}return uit}
const isMe=id=>id===me&&trip.people.some(p=>p.id===me);
const schuldZin=x=>isMe(x.van)?`Jij moet ${naam(x.naar)} nog`:isMe(x.naar)?`${naam(x.van)} moet jou nog`:`${naam(x.van)} moet ${naam(x.naar)} nog`;
const klaarKost=()=>['vervoer','verblijf'].flatMap(gekozen).filter(o=>o.ok&&somOpt(o)>0&&!geld.some(k=>k.bron===o.id)).map(o=>({t:o.id,wat:o.title,p:Math.round(somOpt(o)*100)/100}));
const reken={a:'',b:'',van:''};
const rekenUit=()=>{const k=koersVan(trip.munt),v=reken.van,n=v==='a'?'b':'a',x=getal(reken[v]);reken[n]=x>=0&&k?(v==='a'?x/k:x*k).toFixed(2).replace('.',','):''};
const omrekenaar=()=>{const m=trip.munt,k=koersVan(m);if(m==='EUR'||!k)return'';return`<section class="reken" aria-label="Munt omrekenen">${[['a',muntNaam(m)],['b','Euro']].map(([v,t])=>`<label>${esc(t)}<input type="text" id="reken_${v}" data-reken="${v}" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(reken[v])}"></label>`).join('<span aria-hidden="true">=</span>')}
  <p class="small muted">€ 1 is ${esc(komma(rond(k)))} ${m}${koersen?`, koers van ${esc(fmt(dt(koersen.d),{day:'numeric',month:'long'}))}. <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>`:''}</p>
  <div class="row" id="rekenKnop" ${reken.van?'':'hidden'}><button class="chip" data-act="rekenkost">Zet bij kosten</button><button class="chip" data-act="rekenwis">Wissen</button></div></section>`};
function kosten(){
  if(!trip.people.length)return`${tip('kosten')}<section class="empty"><h2>Wie gaat er mee?</h2><p style="margin:6px 0 12px">Vul eerst je naam in, en die van je reisgenoten. Dan kan de app bijhouden wie wat betaalde.</p><button class="pri" data-act="trip">Namen invullen</button></section>${omrekenaar()}`;
  const l=[...geld].sort((a,b)=>b.datum.localeCompare(a.datum)||(b.made||0)-(a.made||0)),sch=schulden(),ks=geld.filter(k=>k.soort!=='terug'),tot=ks.reduce((a,k)=>a+k.cent,0),vk=klaarKost(),solo=trip.people.length===1&&!sch.length,
    ids=[...new Set([...trip.people.map(p=>p.id),...ks.flatMap(k=>[k.wie,...Object.keys(k.delen||{})])])];
  return `${tip('kosten')}<section class="som">${sch.length?sch.map(x=>`<div><span>${esc(schuldZin(x))}</span><br><b>${eur(x.cent)}</b></div>`).join(''):`<span>${solo?'Uitgegeven':ks.length?'Alles is verrekend':'Nog geen kosten'}</span><b>${eur(solo?tot:0)}</b>`}</section>
  <section class="row"><button class="pri" data-act="nieuwkost">Kost toevoegen</button>${sch.map((x,i)=>`<button class="sec" data-act="terug" data-i="${i}">${sch.length>1?esc(naam(x.van))+' betaalde terug':'Terugbetaald'}</button>`).join('')}</section>${omrekenaar()}
  ${vk.length?`<section><h2>Al geboekt?</h2><p class="muted small" style="margin:4px 0 10px">Zet erin wie het betaalde.</p><div class="row">${vk.map(x=>`<button class="chip" data-act="klaarkost" data-t="${esc(x.t)}">${esc(x.wat)}, ${euro(x.p)}</button>`).join('')}</div></section>`:''}
  <div class="duo"><section><div class="head"><h2>Alle kosten</h2></div>${l.length?`<ul class="list">${l.map(k=>{const d=fmt(dt(k.datum),{weekday:'short',day:'numeric',month:'short'});return`<li><button class="kost" data-act="kost" data-id="${esc(k.id)}">${k.soort==='terug'?`<b>Terugbetaling</b><b>${eur(k.cent)}</b><span class="small muted">${esc(naam(k.wie,k))} aan ${esc(naam(k.naar,k))}, ${esc(d)}</span>`
    :`<b>${esc(k.wat)}</b><b>${eur(k.cent)}</b><span class="small muted">${esc(naam(k.wie,k))} betaalde${k.munt!=='EUR'?' '+esc((+k.bedrag||0).toLocaleString('nl-BE'))+' '+esc(k.munt):''}, ${esc(d)}${solo?'':'<br>'+Object.entries(k.delen||{}).map(([id,c])=>esc(naam(id,k))+' '+eur(c)).join(', ')}</span>`}</button></li>`}).join('')}</ul>`:'<p class="empty">Nog leeg. Betaal je iets, zet het er dan meteen in.</p>'}</section>
  ${ks.length&&!solo?`<section><div class="head"><h2>Samen uitgegeven</h2></div><p class="prijs" style="margin-bottom:10px">${eur(tot)}</p><ul class="list">${ids.map(id=>`<li class="buurt"><b>${esc(naam(id))}</b><b>${eur(ks.reduce((a,k)=>a+(k.delen?.[id]||0),0))}</b><span class="small muted">Betaalde zelf ${eur(ks.reduce((a,k)=>a+(k.wie===id?k.cent:0),0))}</span></li>`).join('')}</ul></section>`:''}</div>`}
const mensen=k=>{const l=trip.people.map(p=>[p.id,p.name]);if(k)[k.wie,k.naar,...Object.keys(k.delen||{})].forEach(id=>{if(id&&!l.some(x=>x[0]===id))l.push([id,naam(id,k)])});return l};
const keuzelijst=l=>l.map(([id,n])=>`<option value="${esc(id)}">${esc(n)}</option>`).join('');
let vorigeMunt='';
function kostVorm(){const m=$('gMunt').value,b=getal($('gBedrag').value);if(m!==vorigeMunt){vorigeMunt=m;$('gKoers').value=komma(rond(koersVan(m)))}const k=getal($('gKoers').value,8),eigen=$('gEigen').checked;$('gKoersVak').hidden=m==='EUR';$('gKoersL').textContent=`Hoeveel ${m} krijg je voor 1 euro?`;$('gOm').textContent=b>0&&k>0?'Dat is '+eur(Math.round(b/k*100))+'.':'Staat op je rekening een bedrag in euro? Kies dan Euro en vul dat in.';
  document.querySelectorAll('#gVoor .deel').forEach(d=>{const[v,t]=d.querySelectorAll('input');t.hidden=!eigen||!v.checked})}
function openKost(k,voor){editG=k?.id||null;bronG=k?.bron||voor?.t||'';meld('gMis');const l=mensen(k),t=nu().d;$('gKop').textContent=k?'Kost aanpassen':'Kost toevoegen';$('gWat').value=k?.wat||voor?.wat||'';$('gBedrag').value=k?komma(k.bedrag):voor?komma(voor.p):'';
  $('gMunt').innerHTML=muntOpties();vorigeMunt=$('gMunt').value=k?.munt||voor?.munt||(voor||!trip.start||t<trip.start?'EUR':trip.munt);$('gKoers').value=komma(rond(k?.koers||koersVan(vorigeMunt)));$('gWie').innerHTML=keuzelijst(l);$('gWie').value=k?.wie||(isMe(me)?me:l[0][0]);$('gDatum').value=k?.datum||t;$('gEigen').checked=!!k?.eigen;$('gDel').hidden=!k;
  $('gVoor').innerHTML=l.map(([id,n])=>`<div class="deel"><label class="tick"><input type="checkbox" value="${esc(id)}" ${!k||k.delen?.[id]?'checked':''}>${esc(n)}</label><input inputmode="decimal" autocomplete="off" placeholder="0,00" aria-label="Bedrag voor ${esc(n)}" value="${k?.eigen?.[id]?esc(komma(k.eigen[id])):''}"></div>`).join('');kostVorm();$('dKost').showModal()}
$('fKost').addEventListener('input',()=>{meld('gMis');kostVorm()});
$('fKost').addEventListener('submit',e=>{e.preventDefault();const oud=geld.find(x=>x.id===editG),b=getal($('gBedrag').value),munt=$('gMunt').value,koers=munt==='EUR'?1:getal($('gKoers').value,8),wat=$('gWat').value.trim(),wie=$('gWie').value;
  if(!wat)return meld('gMis','Vul in waarvoor je betaalde.');if(!(b>0))return meld('gMis','Vul een bedrag in, bijvoorbeeld 24,50.');if(!(koers>0))return meld('gMis','Vul de koers in: hoeveel '+munt+' krijg je voor 1 euro?');
  const rij=[...document.querySelectorAll('#gVoor .deel')].map(d=>d.querySelectorAll('input')).filter(([v])=>v.checked);if(!rij.length)return meld('gMis','Kies voor wie dit was.');
  let eigen=null,w=Object.fromEntries(rij.map(([v])=>[v.value,1]));
  if($('gEigen').checked){eigen={};for(const[v,t]of rij){const x=t.value.trim()?getal(t.value):0;if(isNaN(x))return meld('gMis','Kijk de bedragen per persoon na.');if(x)eigen[v.value]=x}
    const m=Math.round(b*100)-Object.values(eigen).reduce((a,x)=>a+Math.round(x*100),0);if(m)return meld('gMis',m>0?`Er moet nog ${komma((m/100).toFixed(2))} ${munt} verdeeld worden.`:`Er is ${komma((-m/100).toFixed(2))} ${munt} te veel verdeeld.`);w=eigen}
  const cent=Math.round(b/koers*100);if(cent<1)return meld('gMis','Dit bedrag is te klein.');
  save('kosten/'+(editG||uid()),{soort:'kost',wat,bedrag:b,munt,koers,cent,wie,delen:verdeel(cent,w,wie),eigen,datum:$('gDatum').value,namen:{...oud?.namen,...namenNu()},bron:bronG,made:oud?.made||Date.now()}).then(ok=>ok&&$('dKost').close())});
function openTerug(k,x){editG=k?.id||null;meld('rMis');const h=keuzelijst(mensen(k||{wie:x.van,naar:x.naar}));$('rVan').innerHTML=h;$('rNaar').innerHTML=h;$('rVan').value=k?.wie||x.van;$('rNaar').value=k?.naar||x.naar;$('rBedrag').value=komma(((k||x).cent/100).toFixed(2));$('rDatum').value=k?.datum||nu().d;$('rDel').hidden=!k;$('dTerug').showModal()}
$('fTerug').addEventListener('submit',e=>{e.preventDefault();const oud=geld.find(x=>x.id===editG),b=getal($('rBedrag').value),wie=$('rVan').value,naar=$('rNaar').value;if(!(b>0))return meld('rMis','Vul een bedrag in, bijvoorbeeld 24,50.');if(wie===naar)return meld('rMis','Kies twee verschillende personen.');
  save('kosten/'+(editG||uid()),{soort:'terug',cent:Math.round(b*100),wie,naar,datum:$('rDatum').value,namen:{...oud?.namen,...namenNu()},made:oud?.made||Date.now()}).then(ok=>ok&&$('dTerug').close())});

/* ---- vensters ---- */
$('tVervoer').innerHTML=Object.entries(VERVOER).map(([k,t])=>`<label class="pil"><input type="checkbox" value="${k}"><span>${t}</span></label>`).join('');
const gekozenSfeer=()=>document.querySelector('#tSfeer input:checked')?.value||'stad';
function toonAchter(a){const s=gekozenSfeer(),l=ACHTER[s],nu=heeft(l,a)?a:'basis';$('tAchter').innerHTML=Object.entries(l).map(([k,v])=>`<label data-sfeer="${s}"><input type="radio" name="achter" value="${k}" ${k===nu?'checked':''}><svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style="${v.sky?'background:'+v.sky:''}">${v.teken()}</svg><span>${v.naam}</span></label>`).join('')}
$('tSfeer').addEventListener('change',()=>toonAchter());
$('tSfeer').innerHTML=Object.entries(SFEER).map(([k,t])=>`<label data-sfeer="${k}"><input type="radio" name="sfeer" value="${k}">${scene(k)}<span>${t}</span></label>`).join('');
for(const k of['iCat','kCat'])$(k).innerHTML=Object.entries(CATS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
function openTrip(nieuw){nieuwT=!!nieuw;const t=nieuw?schoonTrip({naam:' ',thuis:ls('thuis')??'be'}):trip;doel=null;meld('tMis');$('tGevonden').innerHTML='';$('tKop').textContent=nieuw?'Nieuwe reis':'Je reis';$('tDoel').value=nieuw?'':trip.doel||trip.naam;$('tStart').value=t.start;$('tDays').value=nieuw?'':t.days;$('tDays').placeholder=nieuw?'3':'';$('tPeople').value=t.people.map(p=>p.name).join(', ');
  document.querySelectorAll('#tVervoer input').forEach(x=>x.checked=t.vervoer.includes(x.value));document.querySelectorAll('#tSfeer input').forEach(x=>x.checked=x.value===t.sfeer);toonAchter(t.achter);$('tThuis').value=t.thuis||'';$('tMunt').innerHTML=muntOpties();$('tMunt').value=t.munt;$('tLijstVak').hidden=!nieuw;$('tMeer').hidden=!!nieuw;$('bWeg').textContent=reis?.online&&!cloud?.baas(reis.id)?'Reis verlaten':'Reis verwijderen';
  $('tWho').hidden=nieuw||trip.people.length<2;$('tMe').textContent='Dit toestel is van '+(t.people.find(p=>p.id===me)?.name||'nog niemand')+'.';$('tOk').textContent=nieuw?'Reis maken':'Bewaren';$('dTrip').showModal()}
$('tDoel').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ACT.zoekdoel()}});$('iTitle').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ACT.zoekplek()}});
$('fTrip').addEventListener('submit',async e=>{e.preventDefault();const tekst=$('tDoel').value.trim();if(!tekst){meld('tMis','Vul in waar je naartoe gaat.');return $('tDoel').focus()}
  const names=[...new Set($('tPeople').value.split(/[,;]/).map(s=>s.trim().slice(0,40)).filter(Boolean))],P=nieuwT?[]:trip.people;
  const people=names.map((name,k)=>{const s=P.find(p=>p.name===name)||(names.length===P.length&&!names.includes(P[k].name)?P[k]:null);return{id:s?.id||'p'+uid(),name}});
  const zelfde=!nieuwT&&tekst===(trip.doel||trip.naam),plek=doel?{naam:doel.naam,doel:tekst,p:doel.p,land:doel.land}:zelfde?{}:{naam:cap(tekst.split(',')[0]),doel:tekst,p:null,land:''};
  const x={...plek,start:$('tStart').value,days:Math.min(90,Math.max(1,+$('tDays').value||3)),people,vervoer:[...document.querySelectorAll('#tVervoer input:checked')].map(i=>i.value),sfeer:gekozenSfeer(),achter:document.querySelector('#tAchter input:checked')?.value||'',thuis:$('tThuis').value,munt:$('tMunt').value};
  ls('thuis',x.thuis);
  if(nieuwT){const t=schoonTrip(x),m={'trip/reis':t};if($('tLijst').checked)Object.assign(m,Object.fromEntries(maakLijst(t)));$('dTrip').close();openReis(nieuweReis(m));if(people.length===1){me=people[0].id;ls('ik.'+reis.id,me)}}
  else if(await saveTrip(x)){$('dTrip').close();if(doel)gepast=null}});
function nieuweReis(m){const id='r'+uid(),t=schoonTrip(m['trip/reis']);ls('d.'+id,m);ls('reizen',[...lokaalLijst(),{id,...kort(t)}]);navigator.storage?.persist?.().catch(()=>{});return{id}}
function openItem(i,day){edit=i?.id||null;uitLink=null;punt=i?puntVan(i):null;$('iGevonden').innerHTML='';$('buurten').innerHTML=buurtNamen().map(a=>`<option value="${esc(a)}">`).join('');$('iDay').innerHTML='<option value="0">Nog geen dag</option>'+dagen(trip.days).map(k=>`<option value="${k}">${esc(dayName(k,1))}</option>`).join('');
  $('itemKop').textContent=i?'Plek aanpassen':'Plek toevoegen';$('iTitle').value=i?.title||'';$('iArea').value=i?i.area||'':area!=='Alles'?area:'';$('iDay').value=String(i?(inPlan(i)?i.day:0):day||0);$('iTime').value=i?.time||'';$('iCat').value=i?cat(i):soort!=='alles'?soort:'zien';$('iNote').value=i?.note||'';$('iLink').value=i?.link||'';$('iBooked').checked=!!i?.booked;$('iDel').hidden=!i;$('dItem').showModal()}
const ikke=()=>isMe(me)?me:trip.people.length===1?trip.people[0].id:null;
$('fItem').addEventListener('submit',e=>{e.preventDefault();const old=items.find(x=>x.id===edit),w=ikke(),l=$('iLink').value.trim();
  const i={...(uitLink?{tip:uitLink}:{}),hearts:w&&!old?{[w]:true}:{},made:Date.now(),done:false,...old,id:old?.id||uid(),title:$('iTitle').value.trim(),area:$('iArea').value.trim(),day:+$('iDay').value,time:$('iTime').value,note:$('iNote').value.trim(),link:naarUrl(l),booked:$('iBooked').checked,cat:$('iCat').value};
  const m=/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(l)||/@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(l);if(m&&l!==old?.link)punt=[+m[1],+m[2]];if(punt){i.lat=punt[0];i.lng=punt[1]}
  if(!i.title)return;saveItem(i).then(ok=>ok&&$('dItem').close())});
function openOpt(o,t){editO=o?.id||null;typeO=o?.type||t;punt=o?puntVan(o):null;const v=typeO==='verblijf';meld('oMis');$('oGevonden').innerHTML='';$('oKop').textContent=(o?'':'Nieuw ')+(o?cap(typeO)+' aanpassen':typeO);$('oTitle').placeholder=v?'Naam van het hotel of de camping':'Bijvoorbeeld: vlucht Brussel – Lissabon';$('oTitle').value=o?.title||'';$('oPrijs').value=o?.prijs?komma(o.prijs):'';$('oPer').value=o?.per||(v?'samen':'persoon');
  $('oVerblijf').hidden=$('oAdresVak').hidden=!v;$('oDag').innerHTML=dagen(trip.days).map(k=>`<option value="${k}">${esc(dayName(k,1))}</option>`).join('');$('oDag').value=Math.min(trip.days,o?.dag||1);$('oNacht').value=o?.nachten||Math.max(1,trip.days-1);$('oAdres').value=o?.adres||'';$('oInfo').value=o?.info||'';$('oLink').value=o?.link||'';$('oDel').hidden=!o;$('dOpt').showModal()}
$('fOpt').addEventListener('submit',e=>{e.preventDefault();const oud=opt.find(o=>o.id===editO),pr=$('oPrijs').value.trim(),x={hearts:{},kies:false,ok:false,...oud,id:editO||uid(),type:typeO,title:$('oTitle').value.trim(),prijs:pr?getal(pr):0,per:$('oPer').value,info:$('oInfo').value.trim(),link:naarUrl($('oLink').value)};
  if(isNaN(x.prijs))return meld('oMis','Kijk de prijs na, bijvoorbeeld 129,50.');if(typeO==='verblijf'){x.dag=+$('oDag').value;x.nachten=Math.min(90,Math.max(1,+$('oNacht').value||1));const a=$('oAdres').value.trim();if(oud&&a!==oud.adres&&punt&&oud.lat===punt[0])punt=null;x.adres=a;x.lat=punt?.[0]??null;x.lng=punt?.[1]??null}
  if(x.title)bewaar('opties',x).then(ok=>ok&&$('dOpt').close())});
let tikWeet={};
async function tipGevuld(){const u=linkUit($('kUrl').value);if(!isSite(u,'tiktok.com')||tikWeet.url===u)return;tikWeet={url:u};try{const j=await(await fetch('https://www.tiktok.com/oembed?url='+encodeURIComponent(u),{signal:AbortSignal.timeout?.(6000)})).json(),t=String(j.title||'').replace(/#\S+/g,'').trim().slice(0,120);if(tikWeet.url!==u)return;tikWeet.nr=/^\d+$/.test(j.embed_product_id)?j.embed_product_id:'';if(t&&!$('kTitle').value&&$('dTip').open)$('kTitle').value=t}catch(e){}}
$('kUrl').addEventListener('input',tipGevuld);
function openTip(k,u){editK=k?.id||null;meld('kMis');$('kKop').textContent=k?'Link aanpassen':'Link toevoegen';$('kUrl').value=k?.url||u||'';$('kTitle').value=k?.title||'';$('kCat').value=k?cat(k):soort!=='alles'?soort:'zien';$('kDel').hidden=!k;$('dTip').showModal();if(u)tipGevuld()}
$('fTip').addEventListener('submit',e=>{e.preventDefault();const u=linkUit($('kUrl').value),old=links.find(k=>k.id===editK),w=ikke();if(!u||!new URL(u).hostname.includes('.'))return meld('kMis','Dit is geen geldige link.');if(links.some(k=>k.id!==editK&&k.url===u))return meld('kMis','Deze link staat er al bij.');
  const x={hearts:w&&!old?{[w]:true}:{},made:Date.now(),...old,id:editK||uid(),url:u,nr:tikWeet.url===u&&tikWeet.nr||(old?.url===u?old.nr:'')||'',title:$('kTitle').value.trim(),cat:$('kCat').value};if(x.title)bewaar('links',x).then(ok=>ok&&$('dTip').close())});
$('dKijk').addEventListener('close',()=>$('speler').removeAttribute('src'));
function wie(fn){if(!isMe(me))me=null;if(!me&&trip.people.length===1)me=trip.people[0].id;if(me)return fn(me);vraagWie(fn)}
function vraagWie(fn){wachtHart=fn;$('wNaam').value='';$('who').innerHTML=trip.people.map(p=>`<button class="sec" data-act="ik" data-id="${esc(p.id)}">${esc(p.name)}</button>`).join('');$('dWho').showModal()}
const zetMe=id=>{me=id;ls('ik.'+reis.id,id);$('dWho').close();const f=wachtHart;wachtHart=null;f?.(id);draw()};
$('fWho').addEventListener('submit',async e=>{e.preventDefault();const n=$('wNaam').value.trim();if(!n)return;const oud=trip.people.find(p=>p.name===n);if(oud)return zetMe(oud.id);const id='p'+uid();if(await saveTrip({people:[...trip.people,{id,name:n}]}))zetMe(id)});
const hart=(x,c)=>wie(p=>{if(!x)return;const h={...x.hearts};h[p]?delete h[p]:h[p]=true;bewaar(c,{...x,hearts:h})});

/* ---- reservekopie ---- */
function kopie(){const tekst=JSON.stringify({app:'oh-my-trip',versie:1,data:D}),f=new File([tekst],`${trip.naam.replace(/[^\p{L}\d -]/gu,'')||'reis'} - Oh my trip.json`,{type:'application/json'});
  if(INGEBED)return toast('In dit voorbeeld kan je niets downloaden, online wel.');const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);toast('De reservekopie staat bij je downloads.'+(fotos.length?' Je foto’s zitten er niet in, die download je bij Fotoboek.':''))}
$('bestand').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='oh-my-trip')throw 0;const m={};for(const[k,v]of Object.entries(veilig(j.data)))if(PAD.test(k)&&v&&typeof v==='object')m[k]=v;if(!m['trip/reis'])throw 0;m['trip/reis']=schoonTrip(m['trip/reis']);openReis(nieuweReis(m));toast('De reis is toegevoegd.')}catch(x){toast('Dit is geen reservekopie van Oh my trip.')}});

/* ---- samen plannen ---- */
async function metCloud(){if(cloud)return cloud;if(INGEBED)throw{tekst:'Samen plannen werkt niet in dit voorbeeld, wel als de app online staat.'};
  const m=await import('./cloud.js');cloud=await m.start({wijzig(w){wolk={...wolk,...w};ls('ingelogd',wolk.user?1:null);if(reis?.online&&w.reizen&&!wolk.user)naarOverzicht();if($('dSamen').open)samen();if(!reis)redraw()},fout:t=>note(t)});return cloud}
let modus='nieuw';
async function openSamen(){meld('sMis');$('samen').innerHTML='<h2>Samen plannen</h2><p class="muted">Even laden…</p>';if(!$('dSamen').open)$('dSamen').showModal();try{await metCloud();samen()}catch(e){$('samen').innerHTML='<h2>Samen plannen</h2>';meld('sMis',e?.tekst||'Hiervoor heb je internet nodig. Probeer het straks opnieuw.')}}
const appLink=()=>location.origin+location.pathname.replace(/index\.html$/,'')+'?samen';
function samen(){
  const u=wolk.user;let h;
  if(!u)h=`<h2>${modus==='nieuw'?'Account maken':'Inloggen'}</h2><p style="margin:8px 0 12px">Met een gratis account zet je een reis online, zodat jij en je reisgenoten ze op elk toestel zien. ${modus==='nieuw'?'<b>Ben je uitgenodigd?</b> Gebruik dan het mailadres waarop je bent uitgenodigd.':'Een account van Voilà of Oh my London werkt hier ook.'}</p>
  <form id="fLog"><label>Mailadres<input id="lMail" type="email" required autocomplete="username"></label><label>Wachtwoord<input id="lPw" type="password" required minlength="6" autocomplete="${modus==='nieuw'?'new-password':'current-password'}"></label>
  <div class="row"><button class="pri">${modus==='nieuw'?'Account maken':'Inloggen'}</button><button class="sec" type="button" data-act="modus">${modus==='nieuw'?'Ik heb al een account':'Nieuw account'}</button>${modus==='nieuw'?'':'<button type="button" data-act="wachtwoord" style="text-decoration:underline;padding:0 4px">Wachtwoord vergeten</button>'}</div></form><p class="small muted" style="margin-top:12px">Je mailadres is zichtbaar voor wie met jou meereist. Online reizen staan op een server van Google (Firebase).</p>`;
  else{h=`<h2>Samen plannen</h2><p style="margin:6px 0 14px" class="muted">Ingelogd als ${esc(u.mail)}. <button data-act="uitloggen" style="text-decoration:underline;padding:0 4px">Uitloggen</button></p>`;
    if(!reis)h+=wolk.uitn.length?'<p>Je hebt een uitnodiging. Sluit dit venster, ze staat bovenaan bij Mijn reizen.</p>':'<p>Je online reizen staan bij Mijn reizen. Word je uitgenodigd op dit mailadres, dan verschijnt de uitnodiging daar vanzelf.</p>';
    else if(!reis.online)h+=`<p style="margin-bottom:12px"><b>${esc(trip.naam)}</b> staat nu alleen op dit toestel. Zet ze online om ze te delen of op een ander toestel te openen.</p><button class="pri" data-act="online">Zet deze reis online</button>`;
    else{const c=wolk.reizen.find(r=>r.id===reis.id)||{};h+=`<h3>Wie kan deze reis zien?</h3><div class="leden">${Object.values(c.memberEmails||{}).map(m=>`<p>${esc(m)} <span class="muted">${m===u.mail?'jij':'doet mee'}</span></p>`).join('')}${(c.invites||[]).map(m=>`<p>${esc(m)} <span class="muted">uitgenodigd</span> <button data-act="intrekken" data-m="${esc(m)}" style="text-decoration:underline;padding:0 8px">Intrekken</button></p>`).join('')}</div>
    <form id="fUit" style="margin-top:12px"><label>Iemand uitnodigen<input id="uMail" type="email" required autocomplete="off" placeholder="Mailadres"></label><div class="row"><button class="pri">Uitnodigen</button><button class="sec" type="button" data-act="deel">Link van de app kopiëren</button></div></form><p class="small muted" style="margin-top:12px">Er gaat geen mail weg. Stuur zelf de link door. Je reisgenoot maakt een account met precies dat mailadres en drukt op Meedoen.</p>`}}
  const a=document.activeElement?.id,v=a&&$('samen').contains($(a))?$(a).value:null;$('samen').innerHTML=h;if(v!=null&&$(a)){$(a).value=v;$(a).focus()}}
async function doe(b,fn){if(b)b.disabled=true;meld('sMis');try{await fn()}catch(e){meld('sMis',e?.tekst||'Dat lukte niet. Probeer het nog eens.');if(!$('dSamen').open)toast(e?.tekst||'Dat lukte niet. Probeer het nog eens.')}if(b)b.disabled=false}
$('dSamen').addEventListener('submit',e=>{e.preventDefault();const b=e.target.querySelector('.pri');
  if(e.target.id==='fLog')doe(b,async()=>{await cloud.login($('lMail').value.trim(),$('lPw').value,modus==='nieuw');samen()});
  if(e.target.id==='fUit')doe(b,async()=>{const m=$('uMail').value.trim().toLowerCase(),c=wolk.reizen.find(r=>r.id===reis.id);if(Object.values(c?.memberEmails||{}).includes(m))throw{tekst:'Deze persoon doet al mee.'};await cloud.nodig(reis.id,m);$('uMail').value='';samen();toast(m+' is uitgenodigd. Stuur nu de link van de app door.')})});

/* ---- tekenen en navigeren ---- */
const TITLES={boek:'Fotoboek',ideeen:'Ideeën',links:'Links',opties:'Vervoer en verblijf',kaart:'Kaart',plan:'Dagen',wensen:'Wensen',lijst:'Checklist',kosten:'Kosten'};
const VIEW={reizen,boek:boekView,uitleg,vandaag,plan,wensen,ideeen,links:linksView,opties,lijst,kosten};
function draw(){
  if(!reis&&!['reizen','uitleg'].includes(tab))tab='reizen';
  const los=!reis||tab==='uitleg',held=los||tab==='vandaag';document.body.classList.toggle('los',los);document.documentElement.dataset.sfeer=tab==='uitleg'?'zee':reis?trip.sfeer:'stad';document.documentElement.style.cssText=reis&&tab!=='uitleg'?achterKleur(trip.sfeer,trip.achter):'';
  document.title=reis?trip.naam+' · Oh my trip':'Oh my trip';$('nav').hidden=los;$('hero').hidden=!held;$('top').hidden=held;$('title').textContent=TITLES[tab]||'';if(!held)$('topknop').innerHTML=naarReizen+hulpKnop+reisKnop;
  document.querySelectorAll('#nav button').forEach(b=>b.dataset.tab===({boek:'plan',opties:'vandaag',links:'wensen',ideeen:'wensen'}[tab]||tab)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('view').hidden=tab==='kaart';$('mapv').hidden=tab!=='kaart';if(tab==='kaart')return kaart();
  const a=document.activeElement,fid=a?.id,pos=a?.selectionStart,sx=['chips','chips2'].map(k=>[k,$(k)?.scrollLeft]),op=tab==='uitleg'?[...document.querySelectorAll('.uitleg details')].map(d=>[d.id,d.open]):[];
  $('view').innerHTML=VIEW[tab]();
  op.forEach(([k,o])=>{if($(k))$(k).open=o});sx.forEach(([k,x])=>{if(x&&$(k))$(k).scrollLeft=x});
  if(fid&&$('view').contains($(fid))){$(fid).focus({preventScroll:true});if(pos!=null&&$(fid).type==='text')$(fid).setSelectionRange(pos,pos)}}
// Wacht met hertekenen terwijl iemand een keuzelijst open heeft, anders klapt ze dicht.
let wait=false;const redraw=()=>{if(document.activeElement?.matches?.('#view select')){wait=true;return}wait=false;draw()};
addEventListener('focusout',()=>setTimeout(()=>{if(wait)redraw()},50));
function go(t){tab=t;if(zetId)klaarZet();peek=false;if(reis&&t!=='uitleg')ls('laatst',{id:reis.id,online:!!reis.online,tab:t});if(document.activeElement?.matches?.('#view *'))document.activeElement.blur();draw();scrollTo(0,0)}
function openReis(r,t='vandaag'){bron?.stop();reis={id:r.id,online:!!r.online};soort=ideeSoort='alles';area='Alles';plaats=null;metIdee=false;zoekIdee='';reken.a=reken.b=reken.van='';open.clear();me=ls('ik.'+r.id);fotos=alleFotos.filter(f=>f.reis===r.id);
  if(r.online){lees({});$('view').innerHTML='<p class="muted">Je reis wordt geladen…</p>';let eerst=true;bron=cloud.open(r.id,m=>{if(reis?.id!==r.id)return;lees(m);if(eerst){eerst=false;go(t);deelKlaar()}else redraw()},()=>{if(reis?.id===r.id){naarOverzicht();toast('Deze reis is niet meer beschikbaar.')}});return}
  bron=lokaal(r.id);lees(bron.lees());go(t);deelKlaar()}
function naarOverzicht(){bron?.stop();bron=null;reis=null;fotos=[];ls('laatst',null);go('reizen')}
// Vanuit een andere app gedeeld (Android, als de app op het beginscherm staat).
let gedeeld='';function deelKlaar(){if(!gedeeld||!reis)return;const u=gedeeld;gedeeld='';go('links');openTip(null,u)}

const ACT={
  fotobij:()=>$('fotoKies').click(),fotozip:()=>$('zipKies').click(),foto:b=>{const f=fotos.find(x=>x.id===b.dataset.id);f&&openFoto(f)},fvorige:()=>blader(-1),fvolgende:()=>blader(1),
  fneer:async()=>{const f=fotos.find(x=>x.id===editF),o=f&&await FOTO.origineel(f.id);if(!o)return;if(INGEBED)return toast('In dit voorbeeld kan je niets downloaden, online wel.');geefBestand(o,veiligeNaam(f.naam))},
  fweg:async()=>{const f=fotos.find(x=>x.id===editF),o=f&&await FOTO.origineel(f.id);if(!f)return;await FOTO.weg([f.id]);$('dFoto').close();await leesFotos();toast('De foto is uit het fotoboek.',async()=>{await FOTO.bewaar(f,o);leesFotos()})},
  boekweg:()=>INGEBED?toast('In dit voorbeeld kan je niets downloaden, online wel.'):maakBoek(),deelneer:b=>{const x=delenKlaar[+b.dataset.i];geefBestand(x.blob,x.naam);toast('Het fotoboek staat bij je downloads.')},
  deeldoor:async b=>{const x=delenKlaar[+b.dataset.i];try{await navigator.share({files:[new File([x.blob],x.naam,{type:'application/zip'})]})}catch(e){if(e.name!=='AbortError')toast('Doorsturen lukt niet. Bewaar het fotoboek en stuur het bestand zelf door.')}},
  redfoto:async b=>{const l=alleFotos.filter(f=>f.reis===b.dataset.id),t=schoonTrip(l[0]?.rn),r=nieuweReis({'trip/reis':t});await FOTO.verhuis(b.dataset.id,r.id);await leesFotos();openReis(r,'boek')},
  close:b=>b.closest('dialog').close(),undo:()=>{const f=undo;$('toast').hidden=true;f?.()},
  reizen:naarOverzicht,nieuw:()=>openTrip(true),trip:()=>openTrip(),reis:b=>openReis({id:b.dataset.id,online:!!b.dataset.online}),terugreis:()=>go('vandaag'),
  voorbeeld:()=>{const l=lokaalLijst().find(r=>r.vb);if(l)return openReis(l);const m=VOORBEELD(plus(nu().d,30)),t=schoonTrip(m['trip/reis']);Object.assign(m,Object.fromEntries(maakLijst(t).map(([k,c],i)=>[k,{...c,done:i<2}])));const r=nieuweReis(m);ls('reizen',lokaalLijst().map(x=>x.id===r.id?{...x,vb:1}:x));openReis(r);me='v1';ls('ik.'+r.id,me);draw();toast('Dit is een voorbeeld. Probeer gerust alles uit.')},
  hulp:b=>toonHulp(b.dataset.k),snap:b=>{ls('gezien',[...new Set([...(ls('gezien')||[]),b.dataset.k])]);draw()},uitleg:()=>{$('dHulp').close();go('uitleg')},
  opscherm:()=>{ls('opscherm',1);go('uitleg');document.querySelectorAll('.uitleg details').forEach(d=>d.open=d.id==='u_toestel');$('u_toestel').scrollIntoView()},
  zoekdoel:()=>zoekIn('tGevonden',$('tDoel').value.trim(),null,x=>{doel=x;$('tDoel').value=x.naam===x.landNaam||!x.landNaam?x.naam:x.naam+', '+x.landNaam;const m=heeft(LANDMUNT,x.land)?LANDMUNT[x.land]:null;if(m&&[...$('tMunt').options].some(o=>o.value===m))$('tMunt').value=m},'Je kan ook gewoon bewaren.'),
  zoekplek:()=>zoekIn('iGevonden',$('iTitle').value.trim(),trip.p,x=>{punt=x.p;if(!$('iArea').value)$('iArea').value=x.buurt.slice(0,50)},'Je kan de plek ook gewoon bewaren.'),
  zoekadres:()=>zoekIn('oGevonden',$('oAdres').value.trim()||[$('oTitle').value.trim(),trip.doel||trip.naam].join(', '),trip.p,x=>{punt=x.p;$('oAdres').value=x.vol.slice(0,160)},'Je kan het verblijf ook gewoon bewaren.'),
  reisweg:()=>{const on=reis.online,baas=!on||cloud?.baas(reis.id);$('dTrip').close();vraag(baas?`${trip.naam} verwijderen?`:`${trip.naam} verlaten?`,(fotos.length?`Je ${fotos.length===1?'foto':fotos.length+' foto’s'} in het fotoboek ${fotos.length===1?'verdwijnt':'verdwijnen'} mee van dit toestel. Download eerst je fotoboek als je ${fotos.length===1?'ze':'die'} wil houden. `:'')+(baas?(on?'De reis verdwijnt voor iedereen die meedoet. Dit kan je niet ongedaan maken.':'De reis verdwijnt van dit toestel. Dit kan je niet ongedaan maken.'):'Je ziet de reis dan niet meer. De anderen houden ze wel.'),baas?'Definitief verwijderen':'Verlaten',async()=>{const id=reis.id;
    if(on){try{bron.stop();await cloud.weg(id,Object.keys(D));wolk.reizen=wolk.reizen.filter(r=>r.id!==id)}catch(e){naarOverzicht();return toast(e?.tekst||'Verwijderen lukte niet. Heb je internet?')}}else{ls('reizen',lokaalLijst().filter(r=>r.id!==id));ls('d.'+id,null)}ls('idee.'+id,null);ls('ik.'+id,null);const fw=fotos.map(f=>f.id);naarOverzicht();FOTO.weg(fw).catch(()=>{}).then(leesFotos);toast(baas?'De reis is verwijderd.':'Je hebt de reis verlaten.')})},
  kopie,open:()=>$('bestand').click(),wissel:()=>{$('dTrip').close();vraagWie()},ik:b=>zetMe(b.dataset.id),
  samen:()=>{$('dTrip').close();openSamen()},inloggen:()=>openSamen(),modus:()=>{modus=modus==='nieuw'?'in':'nieuw';meld('sMis');samen()},
  wachtwoord:b=>{if($('lMail').reportValidity())doe(b,async()=>{await cloud.reset($('lMail').value.trim());meld('sMis','Heeft dit adres een account, dan krijg je een mail om een nieuw wachtwoord te kiezen.')})},
  uitloggen:b=>doe(b,async()=>{await cloud.uit();modus='in';if(reis?.online)naarOverzicht();samen()}),
  online:b=>doe(b,async()=>{const oud=reis.id,id=await cloud.maak(kort(trip),D);await FOTO.verhuis(oud,id).catch(()=>{});await leesFotos();ls('ik.'+id,me);const ide=ls('idee.'+oud);if(ide)ls('idee.'+id,ide);ls('reizen',lokaalLijst().filter(r=>r.id!==oud));for(const k of['d.','ik.','idee.'])ls(k+oud,null);openReis({id,online:true});samen();toast('De reis staat online.')}),
  intrekken:b=>doe(b,()=>cloud.intrek(reis.id,b.dataset.m)),deel:async()=>{try{await navigator.clipboard.writeText(appLink());toast('Link gekopieerd.')}catch(e){toast(appLink())}},
  meedoen:b=>doe(b,async()=>{await cloud.meedoen(b.dataset.id);toast('Je doet mee. De reis staat bij Mijn reizen.')}),weiger:b=>doe(b,()=>cloud.weiger(b.dataset.id)),
  peek:()=>{peek=!peek;draw();scrollTo(0,0)},new:b=>openItem(null,+b.dataset.day||0),item:b=>openItem(items.find(i=>i.id===b.dataset.id)),
  heart:b=>hart(items.find(x=>x.id===b.dataset.id),'items'),ohart:b=>hart(opt.find(x=>x.id===b.dataset.id),'opties'),tiphart:b=>hart(links.find(x=>x.id===b.dataset.id),'links'),
  today:b=>{const i=items.find(x=>x.id===b.dataset.id);i&&saveItem({...i,day:+b.dataset.day})},done:b=>{const i=items.find(x=>x.id===b.dataset.id);i&&saveItem({...i,done:true}).then(ok=>ok&&toast(i.title+' is gedaan.',()=>saveItem({...i,done:false})))},
  delitem:()=>{const i=items.find(x=>x.id===edit);if(i)save('items/'+i.id,null).then(ok=>{if(ok){$('dItem').close();toast(i.title+' is verwijderd.',()=>saveItem(i))}})},
  delcheck:b=>{const c=checks.find(x=>x.id===b.dataset.id);if(c)save('checks/'+c.id,null).then(ok=>ok&&toast('Verwijderd.',()=>saveCheck(c)))},
  vullijst:async()=>{for(const[k,c]of maakLijst(trip))if(!await save(k,c))return},
  area:b=>{area=b.dataset.a;draw()},soort:b=>{soort=b.dataset.k;draw()},ideesoort:b=>{ideeSoort=b.dataset.k;draw()},idee:()=>{metIdee=!metIdee;draw()},
  zoekideeen:()=>zoekIdeeen(+$('straal').value||8),
  ideeplek:b=>{const x=ideeen0()?.l.find(y=>y.k===b.dataset.k);if(!x)return;const w=ikke();saveItem({id:'w-'+x.k,idee:x.k,title:x.title,area:x.area||'',cat:cat(x),note:cap(x.info),link:x.site||x.wiki||'',lat:x.p[0],lng:x.p[1],hearts:w?{[w]:true}:{},day:0,time:'',booked:false,done:false,made:Date.now()}).then(ok=>ok&&toast(x.title+' staat bij je plekken.',()=>save('items/w-'+x.k,null)))},
  tipje:b=>openTip(links.find(k=>k.id===b.dataset.id)),nieuwtip:()=>openTip(),kijk:b=>{const k=links.find(x=>x.id===b.dataset.id),f=k&&filmpje(k);if(!f)return;$('kijkKop').textContent=k.title;$('kijkLink').href=url(k.url);$('speler').src=f;$('dKijk').showModal()},
  tipplek:b=>{const k=links.find(x=>x.id===b.dataset.id);if(!k)return;openItem();uitLink=k.id;$('iTitle').value=items.some(i=>i.tip===k.id)?'':k.title.slice(0,80);$('iCat').value=cat(k);$('iLink').value=k.url},
  tipweg:()=>{const k=links.find(x=>x.id===editK);if(k)save('links/'+k.id,null).then(ok=>{if(ok){$('dTip').close();toast('De link is verwijderd.',()=>bewaar('links',k))}})},
  optie:b=>openOpt(opt.find(o=>o.id===b.dataset.id)),nieuwopt:b=>openOpt(null,b.dataset.t),kies:b=>{const o=opt.find(x=>x.id===b.dataset.id);if(o)bewaar('opties',{...o,kies:!o.kies,ok:false}).then(ok=>ok&&toast(o.kies?o.title+' is niet meer gekozen.':o.title+' is gekozen.',()=>bewaar('opties',o)))},
  optweg:()=>{const o=opt.find(x=>x.id===editO);if(o)save('opties/'+o.id,null).then(ok=>{if(ok){$('dOpt').close();toast(o.title+' is verwijderd.',()=>bewaar('opties',o))}})},
  geo,zet:b=>zetOpKaart(b.dataset.id),toon:b=>toonPin(b.dataset.id),
  rekenwis:()=>{reken.a=reken.b=reken.van='';draw()},rekenkost:()=>{const p=getal(reken[reken.van]);if(!(p>0))return toast('Vul eerst een bedrag in.');if(!trip.people.length)return openTrip();const munt=reken.van==='a'?trip.munt:'EUR';wie(()=>openKost(null,{p,munt,wat:''}))},
  nieuwkost:()=>wie(()=>openKost()),klaarkost:b=>{const x=klaarKost().find(k=>k.t===b.dataset.t);x&&wie(()=>openKost(null,x))},terug:b=>{const x=schulden()[+b.dataset.i];x&&openTerug(null,x)},
  kost:b=>{const k=geld.find(x=>x.id===b.dataset.id);k&&(k.soort==='terug'?openTerug(k):openKost(k))},
  kostweg:b=>{const k=geld.find(x=>x.id===editG);if(k)save('kosten/'+k.id,null).then(ok=>{if(ok){b.closest('dialog').close();toast(k.soort==='terug'?'De terugbetaling is verwijderd.':k.wat+' is verwijderd.',()=>bewaar('kosten',k))}})}
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-tab]');if(t)return go(t.dataset.tab);const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](b)});
document.addEventListener('change',e=>{const d=e.target.dataset;
  if(d.geboekt){const o=opt.find(x=>x.id===d.geboekt);o&&bewaar('opties',{...o,ok:e.target.checked})}
  if(d.check){const x=checks.find(y=>y.id===d.check);x&&saveCheck({...x,done:e.target.checked})}
  if(d.dayOf){const i=items.find(y=>y.id===d.dayOf);e.target.blur();i&&saveItem({...i,day:+e.target.value}).then(ok=>ok&&+e.target.value&&toast(i.title+' staat nu op '+dayName(+e.target.value).toLowerCase()+'.',()=>saveItem(i)))}});
document.addEventListener('toggle',e=>{const h=e.target.dataset?.h;if(h)e.target.open?open.add(h):open.delete(h)},true);
document.addEventListener('focusin',e=>{if(e.target.dataset?.reken)e.target.select()});
document.addEventListener('input',e=>{const t=e.target,m=t.dataset?.reken;if(t.id==='zoekIdee'){zoekIdee=t.value;return draw()}
  if(m){reken[m]=t.value;reken.van=t.value.trim()?m:'';const n=m==='a'?'b':'a';if(reken.van)rekenUit();else reken[n]='';$('reken_'+n).value=reken[n];$('rekenKnop').hidden=!reken.van;return}
  const g=t.closest('#view form.add')?.dataset.g;if(g)drafts[g]=t.value});
$('tDoel').addEventListener('input',()=>{doel=null;$('tGevonden').innerHTML=''});
document.addEventListener('submit',e=>{const f=e.target.closest('#view form.add');if(!f)return;e.preventDefault();const g=f.dataset.g,text=f.elements[0].value.trim();if(!text)return;drafts[g]='';f.elements[0].value='';saveCheck({id:uid(),group:g,text,done:false,hulp:'',ord:Date.now()})});
addEventListener('storage',e=>{if(e.key==='omt.d.'+reis?.id&&!reis.online){lees(ls('d.'+reis.id)||{});redraw()}else if(e.key==='omt.reizen'&&!reis)redraw()});

leesFotos();
/* ---- start ---- */
(async()=>{
  const q=new URLSearchParams(location.search),bekend=ls('ingelogd');gedeeld=[q.get('url'),q.get('text'),q.get('title')].map(t=>/https?:\/\/[^\s"<>]+/.exec(t||'')?.[0]).find(Boolean)||'';if(location.search)try{history.replaceState(null,'',location.pathname)}catch(e){}
  const l=ls('laatst'),een=lokaalLijst().find(r=>r.id===l?.id);
  if(een&&!l.online)openReis(een,heeft(VIEW,l.tab)||l.tab==='kaart'?l.tab:'vandaag');else draw();
  if(gedeeld&&!reis)toast('Open de reis waar je deze link bij wil bewaren.');
  if(q.has('samen')&&!bekend)openSamen();
  else if(bekend&&!INGEBED)try{await metCloud();if(l?.online&&!reis){if(await cloud.wacht(l.id))openReis({id:l.id,online:true},heeft(VIEW,l.tab)||l.tab==='kaart'?l.tab:'vandaag')}}catch(e){note('Je online reizen konden niet laden. Open de app opnieuw als je internet hebt.')}
})();
haalKoers();addEventListener('online',haalKoers);document.addEventListener('visibilitychange',()=>{if(!document.hidden)haalKoers()});
setInterval(()=>{if(reis&&tab==='vandaag'&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches?.('#view *'))draw()},60000);
if(!INGEBED&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
