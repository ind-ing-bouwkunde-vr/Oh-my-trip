// De tekeningen bovenaan, één per soort reis. Op een telefoon is enkel het midden (x 300 tot 900) te zien.
const SCENE=(()=>{
const R=(n,f)=>[...Array(n).keys()].map(f).join(''),P=(cx,cy,r,a)=>{a*=Math.PI/180;return`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`};
const wig=(cx,cy,r,n,k,uit)=>R(n,i=>i%k===uit?`<path d="M${cx} ${cy}L${P(cx,cy,r,i*360/n)}A${r} ${r} 0 0 1 ${P(cx,cy,r,(i+1)*360/n)}z"/>`:'');
/* stad: een rij gevels met een café */
const ROOD='#b3122d',ROZE='#ff9fae',WIT='#fff4ee',DONKER='#7d0f28',PERZIK='#ffcdb8',LICHT='#ffe9a8';
const raam=(x,y,w,h,k)=>`<path fill="${k}" d="M${x} ${y+h}v${-(h-w/2)}a${w/2} ${w/2} 0 0 1 ${w} 0v${h-w/2}z"/>`,luik=(x,y,w,h,k,l)=>`<path fill="${l}" d="M${x-9} ${y}h8v${h}h-8zM${x+w+1} ${y}h8v${h}h-8z"/><path fill="${k}" d="M${x} ${y}h${w}v${h}h${-w}z"/><path stroke="#0002" stroke-width="2" d="M${x+w/2} ${y}v${h}M${x} ${y+h*.4}h${w}"/>`;
const luifel=(x,y,w,a,b)=>R(w/16,i=>`<path fill="${i%2?a:b}" d="M${x+i*16} ${y}h16v26a8 8 0 0 1-16 0z"/>`);
const pot=(x,y,k)=>`<path fill="${DONKER}" d="M${x} ${y}h30v5H${x}z"/><g fill="${k}">${R(4,i=>`<circle cx="${x+4+i*7.500}" cy="${y-3-i%2*4}" r="5"/>`)}</g>`;
function gevel(x,w,top,k,dak,rk,luiken,verd){const n=w>110?3:2,g=w/n;let s=`<path fill="${k}" d="M${x} 384V${top}h${w}v${384-top}z"/>`;
  if(dak==='trap')s+=`<path fill="${k}" d="M${x} ${top}v-14h${w*.17}v-20h${w*.17}v-20h${w*.32}v20h${w*.17}v20h${w*.17}v14z"/><circle cx="${x+w/2}" cy="${top-20}" r="8" fill="${rk}"/>`;
  if(dak==='klok')s+=`<path fill="${k}" d="M${x} ${top}q2-26 22-30 6-34 ${w/2-22}-38 ${w/2-28} 4 ${w/2-22} 38 20 4 22 30z"/>`+raam(x+w/2-9,top-34,18,26,rk);
  if(dak==='mansard')s+=`<path fill="${DONKER}" d="M${x-4} ${top}l12-46h${w-16}l12 46z"/>`+R(n,i=>raam(x+i*g+g/2-9,top-34,18,28,LICHT))+`<path fill="${DONKER}" d="M${x+w-34} ${top-66}h14v24h-14z"/>`;
  if(dak==='punt')s+=`<path fill="${DONKER}" d="M${x-6} ${top}l${w/2+6}-52 ${w/2+6} 52z"/><circle cx="${x+w/2}" cy="${top-18}" r="7" fill="${LICHT}"/>`;
  s+=`<path fill="#fff5" d="M${x} ${top}h${w}v5h${-w}z"/>`;
  for(let v=0;v<verd;v++)for(let i=0;i<n;i++){const rx=x+i*g+g/2-10,y=top+18+v*52,l=(i*3+v*5+w)%4===0?LICHT:rk;s+=luiken?luik(rx,y,20,32,l,luiken):raam(rx,y,20,34,l);if((i+v)%2&&luiken)s+=pot(rx-5,y+35,ROZE)}
  return s}
const stoel=(x,f)=>`<g transform="translate(${x} 384) scale(${f} 1)" fill="none" stroke="${DONKER}" stroke-width="3" stroke-linecap="round"><path d="M0 0l4-22h16l4 22M4-22L-1-44"/></g>`;
const tafel=x=>`<path stroke="${DONKER}" stroke-width="3" d="M${x} 384v-28M${x-10} 384h20"/><rect x="${x-19}" y="352" width="38" height="5" rx="2" fill="${DONKER}"/><path fill="${WIT}" d="M${x-7} 342h11v10h-11z"/>`;
const lamp=x=>`<path fill="none" stroke="var(--front)" stroke-width="5" d="M${x} 388V262"/><circle cx="${x}" cy="250" r="13" fill="${LICHT}"/><path fill="var(--front)" d="M${x-10} 262h20l-3 8h-14zM${x-9} 238h18l-9-12z"/>`;
const stad=()=>`<circle cx="700" cy="150" r="104" fill="${LICHT}" opacity=".75"/>
<g fill="${ROZE}" opacity=".55"><path d="M0 384V250h70v-40h50v-46l16-28 16 28v46h70v60h90v-30h60v-40q34-46 70-46t70 46v40h100v-60h44v-52l20-44 20 44v52h40v70h110v-40h80v30h70v-70h54v80h70v-50h80v184z"/></g>
${gevel(-10,120,236,PERZIK,'mansard',WIT,'',2)}${gevel(110,96,214,ROOD,'trap',WIT,'',2)}${gevel(206,110,250,WIT,'punt',ROZE,ROOD,2)}
${gevel(316,104,222,ROZE,'klok',WIT,DONKER,2)}${gevel(420,150,238,WIT,'mansard',ROZE,ROOD,2)}${gevel(570,100,204,ROOD,'trap',WIT,'',3)}${gevel(670,112,234,PERZIK,'punt',WIT,ROOD,2)}${gevel(782,100,212,WIT,'klok',ROZE,'',3)}
${gevel(882,132,232,ROOD,'mansard',WIT,'',2)}${gevel(1014,96,244,ROZE,'trap',WIT,'',2)}${gevel(1110,110,222,WIT,'punt',ROZE,ROOD,2)}
<path fill="${DONKER}" d="M432 384v-46h126v46z"/><path fill="${LICHT}" d="M440 384v-40h46v40zM504 384v-40h46v40z"/>${luifel(424,330,144,ROOD,WIT)}
<path fill="${DONKER}" d="M682 384v-42h88v42z"/><path fill="${LICHT}" d="M690 376v-30h72v30z"/>${luifel(678,326,96,ROZE,ROOD)}
${raam(606,340,28,44,DONKER)}${raam(352,340,32,44,DONKER)}${raam(818,346,28,38,DONKER)}${raam(936,338,28,46,DONKER)}${raam(150,336,28,48,DONKER)}${raam(246,340,28,44,ROOD)}${raam(44,338,28,46,DONKER)}${raam(1048,340,28,44,DONKER)}${raam(1150,340,28,44,ROOD)}
<rect y="384" width="1200" height="36" fill="var(--front)"/><path fill="none" stroke="${ROZE}" stroke-width="3" stroke-dasharray="34 22" opacity=".5" d="M0 404h1200"/>
${tafel(400)}${stoel(372,1)}${stoel(430,-1)}${tafel(590)}${stoel(562,1)}${lamp(660)}${lamp(310)}${lamp(890)}
<g fill="none" stroke="var(--front)" stroke-width="4"><circle cx="730" cy="374" r="17"/><circle cx="784" cy="374" r="17"/><path stroke-linecap="round" stroke="${WIT}" d="M730 374l14-28h32l8 28M744 346l14 28 18-28M740 338h-10M776 346l-3-12h9"/></g>`;
/* zee: het strand, recht van boven gezien */
const parasol=(x,y,r,a,b,d=0)=>`<ellipse cx="${x+r*.42}" cy="${y+r*.42}" rx="${r}" ry="${r}" fill="#0b3d4a" opacity=".16"/><g transform="rotate(${d} ${x} ${y})"><circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/><g fill="${a}">${wig(x,y,r,12,2,0)}</g><circle cx="${x}" cy="${y}" r="${r*.09}" fill="#0b3d4a"/></g>`;
const doek=(x,y,d,a,b)=>`<g transform="translate(${x} ${y}) rotate(${d})"><rect x="6" y="7" width="38" height="78" rx="3" fill="#0b3d4a" opacity=".14"/><rect width="38" height="78" rx="3" fill="${b}"/><g fill="${a}">${R(4,i=>`<path d="M0 ${8+i*18}h38v9H0z"/>`)}</g></g>`;
const golf=(y,h)=>`M-20 ${y}q40 ${h} 80 0${R(15,()=>'t80 0')}V460H-20z`;
const zee=()=>`<path fill="#5cc3cd" opacity=".75" d="${golf(96,26)}"/><path fill="#fff" opacity=".5" d="${golf(152,-24)}"/><path fill="#7fd3d8" d="${golf(163,-24)}"/><path fill="#fff" d="${golf(196,20)}"/><path fill="light-dark(#ecd09a,#b8976a)" d="${golf(214,20)}"/><path fill="light-dark(#f8e3b6,#cfae7c)" d="${golf(236,20)}"/>
<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"><path d="M420 60q18-12 36 0t36 0M960 72q18-12 36 0t36 0M150 84q18-12 36 0t36 0M610 112q18-12 36 0t36 0"/></g>
<g><circle cx="806" cy="100" r="30" fill="#e4572e"/><g fill="#fff">${wig(806,100,30,8,2,0)}</g><circle cx="806" cy="100" r="14" fill="#7fd3d8"/></g>
${doek(338,300,-8,'#e4572e','#fff')}${parasol(410,300,46,'#e4572e','#fff',8)}${doek(520,322,6,'#1c9aa6','#fff')}${parasol(604,340,54,'#ffd766','#fffdf2',0)}${doek(676,290,-4,'#ffd766','#fff')}
${parasol(762,304,48,'#1c9aa6','#fff',14)}${doek(818,318,10,'#e4572e','#ffe3d6')}${parasol(900,350,46,'#e4572e','#fff',4)}
${parasol(90,318,52,'#1c9aa6','#fff',4)}${doek(160,316,8,'#ffd766','#fff')}${parasol(252,350,46,'#ffd766','#fffdf2',10)}${doek(980,296,-10,'#1c9aa6','#fff')}${parasol(1064,316,52,'#ffd766','#fffdf2',0)}${doek(1130,314,6,'#e4572e','#fff')}
<g fill="#e4572e"><path transform="translate(480 386) rotate(12)" d="M0-13l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/><path transform="translate(710 398) scale(.7)" d="M0-13l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/></g>`;
/* bergen: een retro skiaffiche */
const den=(x,y,s,k)=>`<path fill="${k}" d="M${x} ${y-s}l${s*.2} ${s*.36}h${-s*.07}l${s*.17} ${s*.3}h${-s*.08}l${s*.16} ${s*.34}h${-s*.76}l${s*.16} ${-s*.34}h${-s*.08}l${s*.17} ${-s*.3}h${-s*.07}z"/>`;
const bergen=()=>`<g class="ring">${[[196,'#c8371f'],[164,'#e2701f'],[132,'#f0a92f'],[100,'#f8d182'],[68,'#fff1d2']].map(([r,k])=>`<circle cx="770" cy="236" r="${r}" fill="${k}"/>`).join('')}</g>
<path fill="light-dark(#8fb0da,#4a659f)" d="M0 384V286l90-70 80 52 110-116 120 118 90-60 110 80 130-90 100 80 120-110 130 104 120-84v194z"/>
<path fill="light-dark(#3f62a6,#2c4580)" d="M250 400l150-150 60 40 150-196 128 160 54-46 200 192z"/><path fill="light-dark(#22386e,#152449)" d="M610 94l128 160 54-46 200 192H640l-40-130 34-60z"/>
<path fill="#fff" d="M610 94l-92 120 34-14 14 30 30-44 12 28z"/><path fill="#d3e2f5" d="M610 94l-2 120 26 12 14-30 40 34 10-20z"/><path fill="#d3e2f5" d="M792 208l-22 20 20-2 14 18 10-18 22 6z"/>
<path fill="light-dark(#3f62a6,#2c4580)" d="M860 400l150-170 190 150v40H860zM0 400V300l120-96 170 196z"/><path fill="#fff" d="M1010 230l-54 62 30-8 20 22 18-26 40 14zM120 204l-60 48 32-2 20 20 14-24 32 8z"/>
<path stroke="var(--ink)" stroke-width="3" d="M-300 275L1500 11"/><g><path stroke="var(--ink)" stroke-width="4" d="M470 163v24"/><rect x="438" y="185" width="64" height="44" rx="12" fill="#c8371f"/><path fill="#fff1d2" d="M446 194h20v17h-20zM471 194h23v17h-23z"/></g>
<path fill="light-dark(#fff,#c9d7ee)" d="M0 420v-50q170-44 330-14 170 34 330 6 200-40 540-2v60z"/><path fill="light-dark(#dbe7f7,#a4b7d8)" d="M0 420v-22q300-30 560-6 330 24 640-10v38z"/>
<g><path fill="#7a2413" d="M690 392v-44h92v44z"/><path fill="#c8371f" d="M676 352l60-46 60 46z"/><path fill="#fff" d="M670 350l66-52 66 52-10 5-56-42-56 42z"/><path fill="#ffe9bd" d="M704 360h18v16h-18zM748 358h20v34h-20z"/><path fill="#7a2413" d="M762 304h12v22l-12-9z"/></g>
${[[330,392,84],[374,398,58],[566,396,70],[610,400,96],[840,398,104],[884,400,70],[60,396,110],[120,400,76],[210,398,92],[980,398,86],[1050,402,116],[1120,400,82]].map(([x,y,s])=>den(x,y,s,'light-dark(#22386e,#0d1833)')).join('')}`;
/* natuur: een wei vol wilde bloemen */
const steel=(x,h,b,k='#5b7d2a')=>`<path fill="none" stroke="${k}" stroke-width="4.500" stroke-linecap="round" d="M${x} 430q${b} ${-h*.5} ${b} ${-h}"/>`;
const blad=(x,y,l,d,k)=>`<path transform="translate(${x} ${y}) rotate(${d})" fill="${k}" d="M0 0Q${l*.5} ${-l*.28} ${l} 0 ${l*.5} ${l*.28} 0 0z"/>`;
const madelief=(x,h,b,r)=>steel(x,h,b)+blad(x+b*.4,430-h*.4,34,-40,'#6f9434')+`<g transform="translate(${x+b} ${430-h})">${R(12,i=>`<ellipse cx="0" cy="${-r*.68}" rx="${r*.2}" ry="${r*.42}" fill="#fff" transform="rotate(${i*30})"/>`)}<circle r="${r*.32}" fill="#f6b62e"/></g>`;
const klaproos=(x,h,b,r)=>steel(x,h,b)+blad(x+b*.3,430-h*.3,40,200,'#6f9434')+`<g transform="translate(${x+b} ${430-h}) scale(${r/40})"><path fill="#a8321f" d="M-40-6Q-34-44 0-40 34-44 40-6 20 20 0 16-20 20-40-6z"/><path fill="#dc4f35" d="M-42-2Q-46-34-14-32 8-26 4 14-26 26-42-2z"/><path fill="#c9452f" d="M42-2Q46-34 14-32-8-26-4 14 26 26 42-2z"/><circle cy="-4" r="8" fill="#2b2016"/></g>`;
const lavendel=(x,h,b,k)=>steel(x,h,b)+`<g fill="${k}">${R(7,i=>`<ellipse cx="${x+b-6+i%2*12}" cy="${430-h+i*11-8}" rx="8" ry="6"/>`)}<ellipse cx="${x+b}" cy="${418-h}" rx="6" ry="9"/></g>`;
const varen=(x,h,b,k)=>steel(x,h,b,k)+R(9,i=>{const t=i/9,y=430-h*(.25+t*.72),px=x+b*(1-(1-(.25+t*.72))**2),l=46*(1-t*.8);return blad(px,y,l,-28,k)+blad(px,y,l,208,k)});
const boterbloem=(x,h,b)=>steel(x,h,b)+`<g transform="translate(${x+b} ${430-h})" fill="#f6c851">${R(5,i=>`<circle cy="-11" r="10" transform="rotate(${i*72})"/>`)}<circle r="6" fill="#d9912a"/></g>`;
const natuur=()=>`<circle cx="650" cy="180" r="80" fill="#fff1bf"/><path fill="light-dark(#b9d38a,#48662d)" d="M0 420V270q170-86 350-14 150-92 340-6 170-84 310-6 110-46 200 6v170z"/><path fill="light-dark(#8fb45a,#36521f)" d="M0 420v-88q230-76 470-10 250-70 450 0 150-42 280 2v96z"/>
<g fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M740 92q10-10 18 0 8-10 18 0M790 116q8-8 14 0 6-8 14 0"/></g>
${varen(330,190,-26,'#4d7325')}${varen(560,150,22,'#5b842d')}${varen(880,230,24,'#4d7325')}${varen(90,220,-20,'#4d7325')}${varen(1130,210,20,'#4d7325')}${varen(720,140,-20,'#5b842d')}
${lavendel(390,196,14,'#a08ad0')}${lavendel(414,160,20,'#8f78c4')}${lavendel(790,210,12,'#a08ad0')}${lavendel(216,186,-8,'#a08ad0')}${lavendel(1000,180,10,'#a08ad0')}${lavendel(1024,146,16,'#8f78c4')}
${madelief(460,150,-12,38)}${madelief(650,118,14,34)}${madelief(850,170,-16,42)}${madelief(150,160,10,40)}${madelief(1070,150,-10,38)}
${klaproos(362,126,-18,38)}${klaproos(520,196,14,44)}${klaproos(742,164,-10,42)}${klaproos(600,82,-8,30)}${klaproos(270,130,10,38)}${klaproos(950,150,12,42)}${klaproos(40,120,8,36)}
${boterbloem(440,82,8)}${boterbloem(560,96,10)}${boterbloem(700,72,-8)}${boterbloem(810,98,14)}${boterbloem(320,66,6)}${boterbloem(900,84,-6)}${boterbloem(190,80,8)}${boterbloem(1110,84,6)}
<path fill="var(--front)" d="M0 420${R(60,i=>`l8 ${-16-i*7%5*7} 12 ${16+i*7%5*7}`)}z"/>`;
/* feest: een discobal boven een dansvloer */
const ster=(x,y,r,k)=>`<path fill="${k}" transform="translate(${x} ${y}) scale(${r})" d="M0-1Q.1-.1 1 0 .1.1 0 1-.1.1-1 0-.1-.1 0-1z"/>`;
function bal(cx,cy,r){const K=['#ff4fa3','#ffb43a','#c9a4ff','#7b3ff2','#ffd9ef','#ff86c3','#5a22c9'],n=11;let s=`<circle cx="${cx}" cy="${cy}" r="${r+2}" fill="#2b0a55"/>`;
  for(let i=0;i<n;i++){const a=-90+i*180/n+1,b=a+180/n-2,m=Math.max(5,Math.round(18*Math.cos((a+b)/2*Math.PI/180)));for(let j=0;j<m;j++){const q=-88+j*176/m,z=q+176/m-3,X=(f,t)=>(cx+r*Math.cos(f*Math.PI/180)*Math.sin(t*Math.PI/180)).toFixed(1),Y=f=>(cy+r*Math.sin(f*Math.PI/180)).toFixed(1),licht=i<5&&j/m>.18&&j/m<.5&&(i+j)%2;
    s+=`<path fill="${licht?'#fff':K[(i*5+j*3+(i*j)%4)%7]}" d="M${X(a,q)} ${Y(a)}L${X(a,z)} ${Y(a)}L${X(b,z)} ${Y(b)}L${X(b,q)} ${Y(b)}z"/>`}}return s}
function vloer(){let s='';const y=t=>330+90*t*t;for(let r=0;r<6;r++)for(let c=-16;c<16;c++){const t=r/6,u=(r+1)/6,f=v=>.32+v*1.1;if((r+c)&1)continue;s+=`<path d="M${600+c*90*f(t)} ${y(t)}h${90*f(t)}L${600+(c+1)*90*f(u)} ${y(u)}h${-90*f(u)}z"/>`}return s}
const feest=()=>`<g class="ring"><g opacity=".34">${[[-300,'#ff4fa3'],[-60,'#ffb43a'],[190,'#c9a4ff'],[440,'#ff4fa3'],[-560,'#7b3ff2'],[700,'#ffb43a']].map(([x,k])=>`<path fill="${k}" d="M740 176L${600+x} 332h130z"/>`).join('')}</g></g>
<rect y="330" width="1200" height="90" fill="#ff4fa3"/><g fill="#3a0f78">${vloer()}</g><g fill="#2b0a55" opacity=".4"><path d="M0 330h1200v12H0z"/><path d="M0 330h1200v28H0z"/></g>
<g class="ring"><path stroke="#e7d3ff" stroke-width="3" d="M740-400V74"/><path fill="#e7d3ff" d="M726 70h28v14h-28z"/>${bal(740,180,100)}
${ster(690,130,34,'#fff')}${ster(850,90,22,'#ffe27a')}${ster(590,210,18,'#ff9fd0')}${ster(410,190,26,'#ffe27a')}${ster(480,270,14,'#fff')}${ster(880,250,20,'#fff')}${ster(340,280,14,'#ff9fd0')}${ster(150,200,24,'#fff')}${ster(240,130,14,'#ffe27a')}${ster(1000,150,26,'#ff9fd0')}${ster(1110,240,18,'#ffe27a')}</g>`;
return{stad,zee,bergen,natuur,feest}})();
