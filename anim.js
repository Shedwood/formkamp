// Formkamp: animerte øvelsesfigurer. Tegnes lokalt i SVG, henter ingenting utenfra.
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg',G=165;
const L={T:48,UA:26,FA:24,TH:37,SH:37,FT:13,HR:12};
const rad=a=>a*Math.PI/180,dir=a=>[Math.sin(rad(a)),Math.cos(rad(a))];
const add=(p,a,l)=>{const d=dir(a);return[p[0]+d[0]*l,p[1]+d[1]*l]};
const N={t:180,ua:5,fa:8,ub:-3,fb:3,th:0,sh:0,ti:0,si:0,j:0};
const P=o=>Object.assign({},N,o);

// Regn ut leddene for en stilling. Figuren ser mot høyre. Vinkel 0 = rett ned, 90 = fram, 180 = opp, -90 = bak.
function solve(p,ex){
  const H=[0,0],Nk=add(H,p.t,L.T),Hd=add(Nk,p.t+(p.hn||0),L.HR+4);
  const E1=add(Nk,p.ua,L.UA),W1=add(E1,p.fa,L.FA),E2=add(Nk,p.ub,L.UA),W2=add(E2,p.fb,L.FA);
  const K1=add(H,p.th,L.TH),A1=add(K1,p.sh,L.SH),K2=add(H,p.ti,L.TH),A2=add(K2,p.si,L.SH);
  const fv=ex.fv,f1=p.f1!=null?p.f1:fv?p.sh+90:p.sh+90,f2=p.f2!=null?p.f2:fv?p.si-90:p.si+90;
  const T1=add(A1,f1,fv?7:L.FT),T2=add(A2,f2,fv?7:L.FT);
  const pts={H,Nk,Hd,E1,W1,E2,W2,K1,A1,K2,A2,T1,T2};
  // Plasser på gulvet: laveste punkt mot bakken (eller p.gy), ankerpunkt på fast x
  let low=-1e9;for(const k of ['H','Nk','E1','W1','E2','W2','K1','A1','K2','A2','T1','T2'])low=Math.max(low,pts[k][1]+(k[0]==='A'||k[0]==='T'?2:0));
  low=Math.max(low,Hd[1]+L.HR);
  const a=p.a||ex.a||'A1',dx=(p.x!=null?p.x:ex.x!=null?ex.x:120)-pts[a][0],dy=(p.gy!=null?p.gy:G)-low-(p.j||0);
  for(const k in pts)pts[k]=[pts[k][0]+dx,pts[k][1]+dy];
  return pts}

const lerp=(a,b,t)=>a+(b-a)*t;
function mix(p,q,t){const o={};for(const k of new Set([...Object.keys(p),...Object.keys(q)])){const a=p[k],b=q[k];o[k]=typeof a==='number'&&typeof b==='number'?lerp(a,b,t):t<.5?a:b}return o}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

/* ---------- props (tegnes ut fra stillingene) ---------- */
const chair=(x,y,face)=>{const b=face<0?x+30:x-2;return `<g fill="none" stroke="#8a7a6a" stroke-width="5" stroke-linecap="round"><path d="M${x-2} ${y} H${x+30} M${x+2} ${y} V${G} M${x+26} ${y} V${G} M${b} ${y} V${y-38}"/></g>`};
const wall=x=>`<rect x="${x}" y="40" width="12" height="${G-40}" fill="#8a7a6a" opacity=".55" rx="2"/>`;
const box=(x,y,w)=>`<rect x="${x}" y="${y}" width="${w}" height="${G-y}" rx="3" fill="#8a7a6a" opacity=".7"/>`;

/* ---------- øvelsene ---------- */
const stand=P({});
const squatLow=P({t:140,ua:92,fa:92,ub:88,fb:88,th:82,sh:-18,ti:80,si:-16});
const pushUp=P({t:108,hn:-20,ua:-2,fa:-2,ub:2,fb:2,th:-72,sh:-72,ti:-70,si:-70,a:'T1',x:40});
const pushDn=P({t:96,hn:-10,ua:-88,fa:-2,ub:-84,fb:2,th:-84,sh:-84,ti:-82,si:-82,a:'T1',x:40});
const plank=P({t:94,hn:-6,ua:-2,fa:92,ub:3,fb:95,th:-86,sh:-86,ti:-85,si:-85,a:'T1',x:40});
const E={
 squat:{n:'Knebøy',d:900,h:250,poses:[stand,squatLow],cue:['Føttene i skulderbredde, tærne litt ut.','Skyv hoftene bakover som om du skal sette deg.','Hold brystet oppe og knærne i retning tærne.']},
 chairsquat:{n:'Knebøy ned mot stol',d:1000,h:300,poses:[stand,P({t:142,ua:92,fa:92,ub:88,fb:88,th:84,sh:-18,ti:82,si:-16})],
   prop:(s)=>chair(s[1].H[0]-20,s[1].H[1]+6,1),cue:['Stå med stolen rett bak deg.','Senk deg rolig til baken så vidt treffer setet.','Press opp gjennom hælene. Bruk armene som motvekt.']},
 squatpress:{n:'Knebøy med armstrekk',d:900,h:200,poses:[P({t:148,ua:40,fa:178,ub:44,fb:176,th:82,sh:-18,ti:80,si:-16}),P({ua:178,fa:180,ub:176,fb:178})],cue:['Gå ned i knebøy med hendene ved skuldrene.','Reis deg og strekk armene rett opp i samme bevegelse.','Senk armene når du går ned igjen.']},
 jumpsquat:{n:'Hoppende knebøy',d:420,h:120,poses:[squatLow,P({ua:170,fa:175,ub:165,fb:172,sh:-8,si:-6,j:14,f1:20,f2:20})],cue:['Gå ned i knebøy.','Eksploder opp i et hopp med armene over hodet.','Land mykt med bøyde knær og gå rett ned igjen.']},
 pushup:{n:'Armhevinger',d:850,h:150,poses:[pushUp,pushDn],cue:['Hendene litt bredere enn skuldrene.','Hold kroppen rett som en planke fra hode til hæl.','Senk brystet mot gulvet og press opp. På knærne er lov.']},
 wallpush:{n:'Armhevinger mot vegg',d:900,h:200,a:'A1',x:70,
   poses:[P({t:162,ua:92,fa:92,ub:90,fb:90,th:-18,sh:-18,ti:-16,si:-16,f1:72,f2:74}),P({t:150,hn:-8,ua:40,fa:142,ub:38,fb:140,th:-30,sh:-30,ti:-28,si:-28,f1:60,f2:62})],
   prop:(s)=>wall(s[0].W1[0]+3),cue:['Stå en armlengde fra veggen, hendene i skulderhøyde.','Bøy armene og før brystet mot veggen.','Hold kroppen rett og press deg tilbake.']},
 benchpush:{n:'Armhevinger mot benk',d:900,h:200,a:'T1',x:30,
   poses:[P({t:125,hn:-15,ua:2,fa:2,ub:4,fb:4,th:-55,sh:-55,ti:-53,si:-53}),P({t:114,hn:-10,ua:-70,fa:2,ub:-66,fb:4,th:-66,sh:-66,ti:-64,si:-64})],
   prop:(s)=>box(s[0].W1[0]-14,s[0].W1[1]+2,40),cue:['Hendene på kanten av en stødig benk eller bord.','Kroppen rett fra hode til hæl.','Senk brystet mot kanten og press opp.']},
 lunge:{n:'Utfall',d:900,h:200,poses:[P({th:22,sh:0,ti:-22,si:-22,f2:55}),P({th:86,sh:2,ti:-6,si:-84,f2:10})],cue:['Ta et langt steg, begge knær bøyes til 90 grader.','Forreste kne rett over ankelen.','Hold overkroppen oppreist og bytt bein.']},
 lungechair:{n:'Utfall bakover med støtte',d:1000,h:250,
   poses:[P({ua:45,fa:60,th:4,sh:0,ti:-4,si:-4}),P({ua:52,fa:62,th:70,sh:-6,ti:-30,si:-86,f2:10})],
   prop:(s)=>chair(s[0].W1[0]-28,s[0].W1[1]+40,-1),cue:['Hold i en stol ved siden av deg for balanse.','Sett ett bein bakover og senk det bakre kneet mot gulvet.','Press opp med det fremre beinet. Bytt bein.']},
 jumplunge:{n:'Hoppende utfall',d:380,h:120,poses:[P({th:86,sh:2,ti:-6,si:-84,f2:10,ua:-30,ub:40,fb:80}),P({th:30,sh:-10,ti:-30,si:-40,j:20,ua:10,ub:10}),P({ti:86,si:2,th:-6,sh:-84,f1:10,ub:-30,ua:40,fa:80,a:'A2'}),P({th:-30,sh:-40,ti:30,si:-10,j:20,a:'A2'})],cue:['Start i utfall.','Hopp opp og bytt bein i lufta.','Land mykt i utfall på motsatt side.']},
 plank:{n:'Planke',d:1600,h:600,poses:[plank,P(Object.assign({},plank,{t:95.5,th:-84.5,ti:-83.5}))],cue:['Underarmene i gulvet, albuene under skuldrene.','Stram magen og setet, kroppen rett.','Pust rolig. Ikke la hoftene henge.']},
 plankknee:{n:'Planke på knærne',d:1600,h:600,
   poses:[P({t:100,hn:-6,ua:-2,fa:92,ub:3,fb:95,th:-66,sh:-96,ti:-64,si:-96,f1:-6,f2:-6,a:'K1',x:70}),P({t:101,hn:-6,ua:-2,fa:92,ub:3,fb:95,th:-65,sh:-96,ti:-63,si:-96,f1:-6,f2:-6,a:'K1',x:70})],cue:['Underarmene og knærne i gulvet.','Rett linje fra knær til hode.','Stram magen og hold.']},
 sideplank:{n:'Sidelengs planke',d:1500,h:500,fv:1,
   poses:[P({t:110,hn:-5,ua:-4,fa:100,ub:178,fb:180,th:-70,sh:-70,ti:-71,si:-71,f1:-160,f2:-160,a:'A1',x:40}),P({t:104,hn:-5,ua:-8,fa:100,ub:178,fb:180,th:-76,sh:-76,ti:-77,si:-77,f1:-166,f2:-166,a:'A1',x:40})],cue:['Ligg på siden med albuen rett under skulderen.','Løft hoftene så kroppen blir rett.','Hold, og bytt side.']},
 sideplankknee:{n:'Sidelengs planke på knærne',d:1500,h:500,fv:1,
   poses:[P({t:115,hn:-5,ua:-4,fa:100,ub:178,fb:180,th:-55,sh:-112,ti:-56,si:-112,f1:-30,f2:-30,a:'K1',x:62}),P({t:109,hn:-5,ua:-8,fa:100,ub:178,fb:180,th:-62,sh:-112,ti:-63,si:-112,f1:-30,f2:-30,a:'K1',x:62})],cue:['Ligg på siden med knærne bøyd og albuen under skulderen.','Løft hoftene fra gulvet.','Hold, og bytt side.']},
 bridge:{n:'Seteløft',d:900,h:350,a:'A1',x:150,
   poses:[P({t:-90,hn:0,ua:80,fa:88,ub:82,fb:90,th:128,sh:12,ti:126,si:14,f1:96,f2:98}),P({t:-62,hn:-28,ua:58,fa:92,ub:60,fb:94,th:102,sh:-6,ti:104,si:-4,f1:84,f2:86})],cue:['Ligg på ryggen med bøyde knær og føttene i gulvet.','Press hælene ned og løft setet til kroppen er rett fra knær til skuldre.','Klem setet på toppen og senk rolig.']},
 superman:{n:'Superman',d:1000,h:400,a:'H',x:110,
   poses:[P({t:90,hn:0,ua:92,fa:90,ub:92,fb:90,th:-90,sh:-90,ti:-90,si:-90,f1:-4,f2:-4}),P({t:97,hn:4,ua:104,fa:104,ub:104,fb:104,th:-96,sh:-99,ti:-96,si:-99,f1:-10,f2:-10})],cue:['Ligg på magen med armene strakt fram.','Løft armer, bryst og bein litt fra gulvet.','Hold et sekund og senk rolig. Se ned i gulvet.']},
 jacks:{n:'Jumping jacks',d:330,h:60,fv:1,a:'H',x:120,poses:[P({ua:12,fa:8,ub:-12,fb:-8,th:4,sh:4,ti:-4,si:-4}),P({ua:150,fa:168,ub:-150,fb:-168,th:20,sh:20,ti:-20,si:-20,j:8})],cue:['Hopp beina ut og armene over hodet.','Hopp tilbake med beina samlet og armene ned.','Land mykt på fremre del av foten.']},
 sidestep:{n:'Trinn ut til siden',d:500,h:150,fv:1,a:'H',x:120,
   poses:[P({ua:12,fa:8,ub:-12,fb:-8,th:3,sh:3,ti:-3,si:-3}),P({ua:110,fa:120,ub:-110,fb:-120,th:28,sh:24,ti:-6,si:-2}),P({ua:12,fa:8,ub:-12,fb:-8,th:3,sh:3,ti:-3,si:-3}),P({ua:110,fa:120,ub:-110,fb:-120,th:6,sh:2,ti:-28,si:-24})],cue:['Ta et steg ut til siden og løft armene.','Sett foten tilbake og senk armene.','Bytt side. Ingen hopp, bare raske steg.']},
 march:{n:'Marsj på stedet',d:520,h:60,a:'H',x:120,poses:[P({th:70,sh:0,ti:0,si:0,ua:-30,fa:-10,ub:40,fb:90}),P({th:0,sh:0,ti:70,si:0,ua:40,fa:90,ub:-30,fb:-10})],cue:['Løft knærne vekselvis i rolig takt.','Sving armene motsatt av beina.','Stå høyt og hold magen stram.']},
 fastmarch:{n:'Rask marsj med armsving',d:380,h:40,a:'H',x:120,poses:[P({t:176,th:60,sh:-5,ti:-8,si:0,ua:-50,fa:-30,ub:60,fb:110}),P({t:176,th:-8,sh:0,ti:60,si:-5,ua:60,fa:110,ub:-50,fb:-30})],cue:['Marsjer raskt på stedet.','Sving armene kraftig, albuene bøyd.','Hold tempoet så du blir andpusten.']},
 highknees:{n:'Høye kneløft',d:260,h:30,a:'H',x:120,poses:[P({th:95,sh:5,ti:0,si:0,ua:-40,fa:-20,ub:50,fb:120,j:4}),P({th:0,sh:0,ti:95,si:5,ua:50,fa:120,ub:-40,fb:-20,j:4})],cue:['Løp på stedet og dra knærne opp til hoftehøyde.','Sving armene aktivt.','Land lett på fremre del av foten.']},
 climber:{n:'Mountain climbers',d:300,h:40,a:'W1',x:150,
   poses:[P({t:108,hn:-20,ua:-2,fa:-2,ub:2,fb:2,th:40,sh:-90,ti:-72,si:-72,f1:-4}),P({t:108,hn:-20,ua:-2,fa:-2,ub:2,fb:2,th:-72,sh:-72,ti:40,si:-90,f2:-4})],cue:['Start i høy planke med hendene under skuldrene.','Dra knærne vekselvis inn mot brystet.','Hold hoftene lave og ryggen rett.']},
 benchclimber:{n:'Fjellklatrer mot benk',d:650,h:150,a:'W1',x:150,
   poses:[P({t:128,hn:-15,ua:2,fa:2,ub:4,fb:4,th:55,sh:-80,ti:-52,si:-52,f1:6}),P({t:128,hn:-15,ua:2,fa:2,ub:4,fb:4,th:-52,sh:-52,ti:55,si:-80,f2:6})],
   prop:(s)=>box(s[0].W1[0]-14,s[0].W1[1]+2,40),cue:['Hendene på en stødig benk, kroppen skrå og rett.','Før knærne rolig inn mot brystet, ett om gangen.','Ingen hopp. Hold et jevnt tempo.']},
 burpee:{n:'Burpees',d:420,h:80,a:'A1',x:60,
   poses:[stand,P({t:120,hn:-10,ua:5,fa:5,ub:8,fb:8,th:100,sh:-30,ti:98,si:-28}),P({t:108,hn:-20,ua:-2,fa:-2,ub:2,fb:2,th:-72,sh:-72,ti:-70,si:-70,a:'W1',x:122}),P({t:120,hn:-10,ua:5,fa:5,ub:8,fb:8,th:100,sh:-30,ti:98,si:-28}),P({ua:172,fa:176,ub:168,fb:174,j:14,f1:20,f2:20})],cue:['Gå ned og sett hendene i gulvet.','Hopp beina bak til planke, og fram igjen.','Hopp opp med armene over hodet.']},
 skater:{n:'Skøyteløperhopp',d:420,h:120,fv:1,a:'H',
   poses:[P({x:90,t:170,th:8,sh:-12,ti:25,si:30,ua:60,fa:70,ub:-120,fb:-110}),P({x:120,t:180,th:10,sh:10,ti:-10,si:-10,j:16,ua:20,ub:-20}),P({x:150,t:190,th:-25,sh:-30,ti:-8,si:12,ua:120,fa:110,ub:-60,fb:-70}),P({x:120,t:180,th:10,sh:10,ti:-10,si:-10,j:16,ua:20,ub:-20})],cue:['Hopp sidelengs fra ett bein til det andre.','Land mykt på ett bein med bøyd kne.','Sving armene med for balanse.']},
 stepup:{n:'Step-up på trappetrinn',d:900,h:250,a:'A1',x:150,
   poses:[P({th:72,sh:-2,ti:-2,si:0,ua:-10,ub:20}),P({th:0,sh:0,ti:60,si:-10,gy:G-24,ua:20,ub:-10})],
   prop:(s)=>box(s[0].A1[0]-24,G-24,44),cue:['Sett hele foten på trinnet.','Press deg opp til du står rett, og løft det andre kneet.','Gå rolig ned og bytt bein.']},
 wallsit:{n:'Veggsitt',d:1600,h:600,a:'H',x:70,poses:[P({t:178,ua:2,fa:90,ub:4,fb:92,th:90,sh:0,ti:88,si:0}),P({t:178,ua:2,fa:90,ub:4,fb:92,th:90.5,sh:0,ti:88.5,si:0})],prop:(s)=>wall(s[0].H[0]-23),cue:['Len ryggen mot veggen.','Gli ned til lårene er vannrette, knærne over anklene.','Hold stillingen og pust rolig.']},
 walk:{n:'Gåtur',d:480,h:0,a:'H',x:120,poses:[P({th:25,sh:0,ti:-25,si:-10,ua:-25,fa:-15,ub:25,fb:40}),P({th:-25,sh:-10,ti:25,si:0,ua:25,fa:40,ub:-25,fb:-15})],cue:['Gå i et tempo der du blir litt andpusten.','Du skal fortsatt kunne prate.','Hundeturer teller også.']}
};

function keyFor(name){const s=String(name||'').toLowerCase();
  const has=(...w)=>w.some(x=>s.includes(x));
  if(has('veggsitt'))return 'wallsit';
  if(has('hoppende knebøy'))return 'jumpsquat';
  if(has('armstrekk'))return 'squatpress';
  if(has('knebøy'))return has('stol')?'chairsquat':'squat';
  if(has('hoppende utfall'))return 'jumplunge';
  if(has('utfall'))return has('bakover','stol','støtte')?'lungechair':'lunge';
  if(has('sidelengs planke','sideplanke'))return has('knær')?'sideplankknee':'sideplank';
  if(has('planke'))return has('knær')&&!has('helt strak')&&!has('lov')?'plankknee':'plank';
  if(has('armhev','push-up','pushup'))return has('vegg')?'wallpush':has('benk')?'benchpush':'pushup';
  if(has('seteløft','setehøv','bekkenløft'))return 'bridge';
  if(has('superman'))return 'superman';
  if(has('jumping jack'))return 'jacks';
  if(has('ut til siden'))return 'sidestep';
  if(has('høye kne'))return 'highknees';
  if(has('rask marsj'))return 'fastmarch';
  if(has('marsj'))return 'march';
  if(has('mountain'))return 'climber';
  if(has('fjellklatrer'))return 'benchclimber';
  if(has('burpee'))return 'burpee';
  if(has('skøyteløper'))return 'skater';
  if(has('step-up','stepup'))return 'stepup';
  return null}

/* ---------- tegning ---------- */
const COL={skin:'#f2c9a0',skin2:'#d9ad84',shirt:'#e8432b',leg:'#5b4f45',leg2:'#3f3630',shoe:'#ffffff',shoe2:'#cfc8bf'};
function build(svg,ex){
  svg.setAttribute('viewBox','0 -52 240 230');svg.textContent='';
  const g=(tag,at)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);svg.appendChild(e);return e};
  const ln=(c,w)=>g('line',{stroke:c,'stroke-width':w,'stroke-linecap':'round'});
  const fv=!!ex.fv;
  const propG=g('g',{});
  g('line',{x1:6,y1:G+1,x2:234,y2:G+1,stroke:'currentColor','stroke-opacity':.25,'stroke-width':3,'stroke-linecap':'round'});
  const R={propG,
    ua2:ln(fv?COL.skin:COL.skin2,8),fa2:ln(fv?COL.skin:COL.skin2,7),
    th2:ln(fv?COL.leg:COL.leg2,12),sh2:ln(fv?COL.leg:COL.leg2,10),ft2:ln(fv?COL.shoe:COL.shoe2,8),
    torso:ln(COL.shirt,22),
    th1:ln(COL.leg,12),sh1:ln(COL.leg,10),ft1:ln(COL.shoe,8),
    head:g('circle',{r:L.HR,fill:COL.skin}),
    ua1:ln(COL.skin,8),fa1:ln(COL.skin,7)};
  return R}
const set=(e,a,b)=>{e.setAttribute('x1',a[0].toFixed(1));e.setAttribute('y1',a[1].toFixed(1));e.setAttribute('x2',b[0].toFixed(1));e.setAttribute('y2',b[1].toFixed(1))};
function draw(R,s){
  set(R.ua2,s.Nk,s.E2);set(R.fa2,s.E2,s.W2);set(R.th2,s.H,s.K2);set(R.sh2,s.K2,s.A2);set(R.ft2,s.A2,s.T2);
  // overkropp litt kortere i toppen, så hodet sitter på skuldrene
  const nk=[s.H[0]+(s.Nk[0]-s.H[0])*.92,s.H[1]+(s.Nk[1]-s.H[1])*.92];set(R.torso,s.H,nk);
  set(R.th1,s.H,s.K1);set(R.sh1,s.K1,s.A1);set(R.ft1,s.A1,s.T1);
  R.head.setAttribute('cx',s.Hd[0].toFixed(1));R.head.setAttribute('cy',s.Hd[1].toFixed(1));
  set(R.ua1,s.Nk,s.E1);set(R.fa1,s.E1,s.W1)}

const RM=matchMedia('(prefers-reduced-motion: reduce)');
const live=new Map();
function play(svg,key){
  stop(svg);const ex=E[key];if(!ex){svg.textContent='';return false}
  const R=build(svg,ex);const S=ex.poses.map(p=>solve(p,ex));
  if(ex.prop)R.propG.innerHTML=ex.prop(S);
  svg.setAttribute('role','img');svg.setAttribute('aria-label','Animasjon: '+ex.n);
  const n=ex.poses.length,seg=ex.d+ex.h;let t0=null,id=0;
  const frame=ts=>{if(t0==null)t0=ts;const el=ts-t0;
    if(RM.matches){draw(R,S[Math.floor(el/1400)%n])}
    else{const i=Math.floor(el/seg)%n,f=el%seg,tt=f<ex.h?0:ease((f-ex.h)/ex.d);draw(R,solve(mix(ex.poses[i],ex.poses[(i+1)%n],tt),ex))}
    id=requestAnimationFrame(frame);live.set(svg,id)};
  draw(R,S[0]);id=requestAnimationFrame(frame);live.set(svg,id);return true}
function stop(svg){if(svg){const id=live.get(svg);if(id)cancelAnimationFrame(id);live.delete(svg)}else{for(const id of live.values())cancelAnimationFrame(id);live.clear()}}
function pose(svg,key,i){stop(svg);const ex=E[key];if(!ex)return;const R=build(svg,ex);const S=ex.poses.map(p=>solve(p,ex));if(ex.prop)R.propG.innerHTML=ex.prop(S);draw(R,S[i%S.length])}
function info(key){const e=E[key];return e?{name:e.n,cues:e.cue.slice()}:null}
window.FKDemo=Object.freeze({keyFor,play,stop,info,pose,keys:()=>Object.keys(E)});
})();
