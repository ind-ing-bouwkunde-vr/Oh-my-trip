// De checklist op maat, de uitleg erbij, de munt per land en de voorbeeldreis. Links nagekeken op 31 december 2026.
const EU='at be bg cy cz de dk ee es fi fr gr hr hu ie it lt lu lv mt nl pl pt ro se si sk'.split(' '),EER=[...EU,'is','li','no'];
const ROAM=[...EER,'ua','md'],KAART=[...EER,'ch','gb'];
const STOP={G:'gb ie mt cy hk sg my ae ke'.split(' '),'A en B':'us ca mx jp cr'.split(' '),I:'au nz ar cn'.split(' '),J:['ch','li'],K:['dk'],L:['it']};
const LANDMUNT=(()=>{const m={};for(const c of'at be bg cy de ee es fi fr gr hr ie it lt lu lv mt nl pt si sk ad mc sm va me xk'.split(' '))m[c]='EUR';
  for(const x of'gb:GBP ch:CHF li:CHF dk:DKK se:SEK no:NOK is:ISK pl:PLN cz:CZK hu:HUF ro:RON rs:RSD al:ALL ba:BAM mk:MKD tr:TRY ua:UAH md:MDL ge:GEL us:USD ca:CAD mx:MXN cu:CUP cr:CRC pa:USD ec:USD pe:PEN co:COP bo:BOB cl:CLP ar:ARS br:BRL uy:UYU do:DOP jm:JMD aw:AWG cw:XCG sr:SRD ma:MAD tn:TND eg:EGP za:ZAR na:NAD ke:KES tz:TZS ug:UGX rw:RWF gh:GHS sn:XOF gm:GMD cv:CVE mg:MGA mu:MUR sc:SCR et:ETB ae:AED om:OMR qa:QAR sa:SAR jo:JOD il:ILS in:INR lk:LKR np:NPR mv:MVR th:THB vn:VND kh:KHR la:LAK my:MYR sg:SGD id:IDR ph:PHP cn:CNY hk:HKD tw:TWD jp:JPY kr:KRW mn:MNT kz:KZT uz:UZS kg:KGS au:AUD nz:NZD fj:FJD'.split(' ')){const[a,b]=x.split(':');m[a]=b}return m})();
const advies=t=>t.thuis==='nl'?'https://www.nederlandwereldwijd.nl/reizen/reischecklist':'https://diplomatie.belgium.be/nl/reisadviezen';
const LIJSTHULP={
  id:[['Kijk na of je identiteitskaart nog geldig is tot na je terugkeer.','Kinderen hebben een eigen reisdocument nodig. Vraag het op tijd aan bij je gemeente.']],
  paspoort:[['Kijk na of een identiteitskaart volstaat of dat je een internationaal paspoort nodig hebt.','Veel landen vragen dat je paspoort nog zes maanden geldig is na aankomst.','Vraag een nieuw paspoort ruim op tijd aan bij je gemeente.'],advies,'Officieel reisadvies'],
  visum:[['Regels verschillen per nationaliteit. Kijk op het officiële reisadvies van je eigen land.','Regel het via de officiële website. Tussenpersonen vragen vaak veel meer geld.'],advies,'Officieel reisadvies'],
  eta:[['Voor het Verenigd Koninkrijk heb je een ETA nodig, een online reistoelating. Op 31 december 2026 kostte ze £20 per persoon.','Je hebt een internationaal paspoort nodig. Een identiteitskaart volstaat meestal niet.','Vraag ze aan op de officiële website van de Britse overheid.'],'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta','Naar gov.uk'],
  esta:[['Voor een vakantie in de Verenigde Staten heb je een ESTA of een visum nodig.','Vraag de ESTA minstens enkele dagen vooraf aan, enkel op de officiële website.'],'https://esta.cbp.dhs.gov','Naar de officiële ESTA-website'],
  canada:[['Vlieg je naar Canada, dan heb je een eTA of een visum nodig.','Vraag ze aan op de website van de Canadese overheid.'],'https://www.canada.ca/eTA','Naar canada.ca'],
  zorgkaart:[['Vraag de Europese ziekteverzekeringskaart gratis aan bij je ziekenfonds of zorgverzekeraar.','De kaart dekt noodzakelijke zorg, maar geen repatriëring. Kijk na of je daar een reisbijstand voor hebt.'],'https://employment-social-affairs.ec.europa.eu/policies-and-activities/moving-working-europe/eu-social-security-coordination/european-health-insurance-card_nl','Uitleg van de Europese Commissie'],
  verzekering:[['Kijk na of je ziekenfonds of zorgverzekeraar kosten in dit land terugbetaalt.','Buiten Europa kan een ziekenhuis heel duur zijn. Neem een reisverzekering met medische kosten en repatriëring.','Bewaar het noodnummer van je verzekering op je telefoon.']],
  prik:[['Kijk minstens zes tot acht weken vooraf na of je vaccins of malariapillen nodig hebt.','Maak een afspraak bij je huisarts of een reiskliniek.'],t=>t.thuis==='nl'?'https://www.nederlandwereldwijd.nl/reizen/reischecklist':'https://diplomatie.belgium.be/nl/reisadviezen/wanda','Gezondheid op reis'],
  roaming:[['Buiten de Europese roamingzone kan mobiel internet erg duur zijn.','Koop vooraf een databundel of een eSIM, of zet mobiele data uit en gebruik wifi.']],
  vervoer:[['Zet de vluchten, treinen of ferry’s die je vond met hun prijs bij Vervoer en verblijf.','Let op extra kosten, zoals bagage en stoelkeuze.','Vink Geboekt aan zodra het vastligt.']],
  verblijf:[['Vergelijk een paar plekken bij Vervoer en verblijf en geef samen hartjes.','Kijk na tot wanneer je gratis kan annuleren.','Met het adres erbij staat je verblijf op de kaart.']],
  inchecken:[['Online inchecken kan meestal vanaf één of twee dagen voor vertrek.','Kijk na hoe groot en zwaar je handbagage mag zijn.','Zet je instapkaart op je telefoon.']],
  auto:[['Kijk na of je een vignet of tolbadge nodig hebt, ook voor landen waar je alleen doorrijdt.','Veel steden hebben een lage-emissiezone waarvoor je je auto vooraf moet registreren.','Neem je rijbewijs, verzekeringsbewijs en boorddocumenten mee.','Kijk na wat verplicht in de auto ligt, zoals een fluohesje, gevarendriehoek of winterbanden.']],
  geld:[['Kijk na of je bankkaart in het buitenland werkt. Buiten Europa staat ze soms standaard uit.','Neem een tweede kaart mee en bewaar ze apart.','Kies aan de geldautomaat om af te rekenen in de lokale munt. Dat is meestal goedkoper.']],
  offline:[['Open deze app één keer op wifi en bekijk de kaart van je bestemming. Die stukken blijven zichtbaar.','Download het gebied ook in Google Maps, voor de route zonder internet.']],
  uitgaan:[['Koop tickets voor festivals en clubs alleen bij de organisator of een officiële verkoper.','Kijk na vanaf welke leeftijd je binnen mag en of je een identiteitskaart moet tonen.','Zet het ticket op je telefoon en hou je batterij vol.']],
  veilig:[['Spreek een vaste plek af waar jullie elkaar terugvinden als iemand de groep kwijt is.','Regel vooraf hoe je ’s nachts terug geraakt: nachtbus, taxi of een bestuurder die niet drinkt.','Deel je locatie met je groep en ga nooit alleen naar huis.','In de Europese Unie bel je bij nood 112. Zoek voor andere landen het noodnummer vooraf op.']],
  tickets:[['Populaire plekken zijn soms weken vooraf uitverkocht.','Loop je plekken bij Wensen na en vink “Geboekt” aan als een ticket in orde is.']]
};
function LIJST(t){
  const l=t.land,eigen=l&&l===t.thuis,v=new Set(t.vervoer),R=[],T=[],I=[],soort=Object.keys(STOP).find(k=>STOP[k].includes(l)),st=soort&&!(t.thuis&&STOP[soort].includes(t.thuis))?soort:'';
  if(!eigen){
    if(l==='gb'){R.push(['Internationaal paspoort nakijken','paspoort'],['ETA aanvragen, de online reistoelating','eta'])}
    else if(EER.includes(l)||l==='ch')R.push(['Identiteitskaart of paspoort nakijken','id']);
    else{R.push(['Internationaal paspoort nakijken','paspoort']);R.push(l==='us'?['ESTA of visum aanvragen','esta']:l==='ca'?['eTA of visum aanvragen','canada']:['Nakijken of je een visum of reistoelating nodig hebt','visum'])}
  }
  R.push(['Vervoer boeken','vervoer']);if(t.days>1)R.push(['Verblijf boeken','verblijf']);
  if(v.has('auto'))R.push(['Vignet, tol, milieuzones en autopapieren nakijken','auto']);
  if(!eigen){
    R.push(KAART.includes(l)?['Europese ziekteverzekeringskaart en reisbijstand nakijken','zorgkaart']:['Reisverzekering met medische kosten nakijken','verzekering']);
    if(l&&!EER.includes(l)&&!['ch','gb','us','ca','au','nz','jp'].includes(l))R.push(['Vaccins en gezondheidsadvies nakijken','prik']);
    if(!ROAM.includes(l))R.push(['Mobiel internet in het buitenland regelen','roaming']);
    R.push(['Bankkaarten nakijken'+(t.munt!=='EUR'?' en wat '+t.munt+' voorzien':''),'geld']);
  }
  R.push(['Huisdieren, planten en post laten verzorgen']);
  T.push(['Tickets boeken voor plekken die snel uitverkocht zijn','tickets']);if(v.has('vliegtuig'))T.push(['Online inchecken en bagageregels nakijken','inchecken']);
  T.push(['Een tafel reserveren voor een speciale avond'],['Schermafdrukken van alle tickets op je telefoon zetten'],['Kaart van je bestemming offline klaarzetten','offline']);
  I.push([eigen||EER.includes(l)||l==='ch'?'Identiteitskaart of paspoort':'Paspoort'],['Bankkaarten en wat cash'],['Oplader en powerbank']);
  if(st)I.push([`Stekkeradapter (type ${st})`]);else if(!eigen&&!EER.includes(l)&&l!=='ch')I.push(['Stekkeradapter, als de stopcontacten anders zijn']);
  I.push(['Medicatie en kleine reisapotheek'],['Toiletzak'],['Kleren en ondergoed voor elke dag'],['Comfortabele schoenen'],['Regenjas of paraplu']);
  if(t.sfeer==='zee')I.push(['Zwemkleding en strandhanddoek'],['Zonnecrème, zonnebril en hoed'],['Slippers']);
  if(t.sfeer==='bergen')I.push(['Stevige wandelschoenen'],['Warme laagjes, ook in de zomer'],['Rugzak, drinkbus en blarenpleisters'],['Zonnecrème en zonnebril']);
  if(t.sfeer==='feest'){T.push(['Tickets voor festivals, clubs en feesten boeken','uitgaan']);R.push(['Afspraken maken om veilig uit te gaan','veilig']);I.push(['Uitgaanskleren en schoenen waarop je lang kan dansen'],['Oordoppen tegen gehoorschade'],['Klein tasje dat goed dicht kan'],['Pijnstillers, pleisters en condooms'],['Zonnebril en herbruikbare drinkfles'],['Slaapmasker'])}
  if(t.sfeer==='natuur')I.push(['Stevige schoenen en drinkbus'],['Zaklamp of hoofdlamp'],['Muggenmelk en tekentang']);
  if(v.has('vliegtuig'))I.push(['Vloeistoffen voor de handbagage in een doorzichtig zakje']);if(v.has('auto'))I.push(['Rijbewijs, verzekeringsbewijs en autopapieren']);if(v.has('fiets'))I.push(['Fietshelm, licht, slot en herstelset']);if(v.has('boot'))I.push(['Pilletje tegen zeeziekte']);
  return[...R.map(x=>['Regelen',...x]),...T.map(x=>['Tickets',...x]),...I.map(x=>['Inpakken',...x])]}
// Verzonnen reis met echte plekken, om de app te leren kennen.
const VOORBEELD=start=>{const m={},w=(id,title,cat,area,lat,lng,day,time,note='',x={})=>m['items/v-'+id]={title,cat,area,lat,lng,day,time,note,link:'',hearts:{v1:true},booked:false,done:false,made:Date.now(),...x},P=n=>{const[a,b,c]=start.split('-').map(Number),d=new Date(a,b-1,c+n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  m['trip/reis']={naam:'Lissabon',doel:'Lissabon, Portugal',p:[38.7078,-9.1366],land:'pt',start,days:4,people:[{id:'v1',name:'Noor'},{id:'v2',name:'Sam'}],vervoer:['vliegtuig'],sfeer:'zee',munt:'EUR',thuis:'be'};
  w('alfama','Wandelen door Alfama','zien','Alfama',38.7118,-9.13,1,'15:00','De oudste wijk, met smalle straatjes en trappen.');
  w('senhora','Miradouro da Senhora do Monte','natuur','Graça',38.7191,-9.1328,1,'18:30','Uitkijkpunt, mooi bij zonsondergang.',{hearts:{v1:true,v2:true}});
  w('jeronimos','Mosteiro dos Jerónimos','zien','Belém',38.6979,-9.2068,2,'10:00','Tickets vooraf boeken scheelt wachttijd.',{booked:true,hearts:{v1:true,v2:true}});
  w('pasteis','Pastéis de Belém','eten','Belém',38.6975,-9.2033,2,'12:00','De bekende roomtaartjes.',{hearts:{v1:true,v2:true}});
  w('torre','Torre de Belém','zien','Belém',38.6916,-9.216,2,'14:00');
  w('castelo','Castelo de São Jorge','zien','Alfama',38.7139,-9.1335,3,'10:30');
  w('timeout','Time Out Market','eten','Cais do Sodré',38.7069,-9.1459,3,'19:00','Overdekte eethal, handig als iedereen iets anders wil.');
  w('oceanario','Oceanário de Lisboa','entertainment','Parque das Nações',38.7636,-9.0937,0,'','Groot zeeaquarium.',{hearts:{v2:true}});
  w('lx','LX Factory','shoppen','Alcântara',38.7036,-9.1787,0,'','Winkels en cafés in oude fabrieksgebouwen.');
  m['opties/v-vlucht']={type:'vervoer',title:'Rechtstreekse vlucht',prijs:140,per:'persoon',info:'Voorbeeldprijs, heen en terug.',link:'',hearts:{v1:true},kies:true,ok:true};
  m['opties/v-overstap']={type:'vervoer',title:'Vlucht met overstap',prijs:105,per:'persoon',info:'Voorbeeldprijs. Duurt drie uur langer.',link:'',hearts:{},kies:false,ok:false};
  m['opties/v-hotel']={type:'verblijf',title:'Pension in Baixa',prijs:270,per:'samen',info:'Voorbeeld, geen echt adres.',link:'',adres:'Baixa, Lissabon',lat:38.7107,lng:-9.1378,dag:1,nachten:3,hearts:{v1:true,v2:true},kies:true,ok:false};
  m['kosten/v-1']={soort:'kost',wat:'Vliegtickets',bedrag:280,munt:'EUR',koers:1,cent:28000,wie:'v1',delen:{v1:14000,v2:14000},eigen:null,datum:P(-25),namen:{v1:'Noor',v2:'Sam'},bron:'v-vlucht',made:1};
  m['kosten/v-2']={soort:'kost',wat:'Tickets klooster',bedrag:36,munt:'EUR',koers:1,cent:3600,wie:'v2',delen:{v1:1800,v2:1800},eigen:null,datum:P(-20),namen:{v1:'Noor',v2:'Sam'},bron:'',made:2};
  return m};
