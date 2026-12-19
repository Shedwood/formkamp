// Kjør aldri inne i en annen side (hindrer klikkfeller)
if(window.top!==window.self){document.documentElement.textContent='';throw new Error('framed')}
// Gammel side med ny kode (eller omvendt) etter en oppdatering: last inn på nytt én gang
if(!document.getElementById('jump')){let n=0;try{n=+sessionStorage.getItem('fk-reload')||0;sessionStorage.setItem('fk-reload',n+1)}catch(e){n=9}if(n<1){location.reload();throw new Error('reload')}}else{try{sessionStorage.removeItem('fk-reload')}catch(e){}}
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseD=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(k,n)=>{const d=parseD(k);d.setDate(d.getDate()+n);return dkey(d)};
function isoWeek(k){const d=parseD(k);const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=t.getUTCFullYear();const w=Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7);return{y,w,key:y+'-W'+pad(w)}}
const monday=k=>{const d=parseD(k);const day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return dkey(d)};
function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}

/* [navn, faktor, XP per km] */
const TYPES=[['Løping',1.5,20],['Gåtur',1,15],['Sykling',1.3,5],['Styrketrening',1.4],['Intervaller',2],['Svømming',1.5,60],['Yoga / uttøyning',1],['Ski',1.6,8],['Lagidrett',1.5],['Dans',1.3],['Klatring',1.5],['Annet',1.2]];
const CHAL=[
 ['squat','50 knebøy i løpet av dagen',60,15],['plank','Planke i 2 minutter totalt',50,12],['walk','Gå minst 30 minutter',80,20],
 ['stairs','Ta trappene hele dagen, ingen heis',40,10],['push','30 armhevinger (på knærne er lov)',60,15],['stretch','10 minutter uttøyning',40,10],
 ['water','Drikk 2 liter vann',30,8],['sugar','En dag uten godteri og brus',50,15],['steps','10 000 skritt',100,25],
 ['sleep','I seng før klokka 23',40,10],['lunge','40 utfall',60,15],['mob','5 minutter mobilitet før frokost',30,8],
 ['cardio','Løp, sykle eller svøm i 20 minutter',80,20],['wall','Veggsitt: 3 × 45 sekunder',50,12],['phone','Gå en tur uten mobil',50,12],
 ['burpee','20 burpees',70,18],['dance','Dans til tre sanger',40,10],['bridge','3 × 15 seteløft',40,10]];
const EX=[['Knebøy',0],['Jumping jacks',0],['Seteløft',0],['Høye kneløft',0],['Superman',0],['Armhevinger',1],['Utfall',1],['Planke',1],['Mountain climbers',1],['Sidelengs planke',1],['Burpees',2],['Hoppende knebøy',2],['Skøyteløperhopp',2],['Hoppende utfall',2]];
/* Skånsom modus: ingen hopp eller støt, samme nivåer */
const EXG=[['Knebøy ned mot stol',0],['Trinn ut til siden',0],['Seteløft',0],['Marsj på stedet',0],['Superman',0],['Armhevinger mot vegg',0],['Utfall bakover med støtte',1],['Planke på knærne',1],['Fjellklatrer mot benk, rolig',1],['Sidelengs planke på knærne',1],['Step-up på trappetrinn',2],['Knebøy med armstrekk',2],['Rask marsj med armsving',2],['Sakte utfall bakover',2]];
const CHALG={squat:'50 knebøy ned mot en stol i løpet av dagen',push:'30 armhevinger mot vegg eller benk',lunge:'20 utfall bakover, hold deg i en stol',cardio:'Gå raskt, sykle eller svøm i 20 minutter',burpee:'10 minutter rask gange',wall:'Veggsitt: 3 × 20 sekunder',plank:'Planke i 1 minutt totalt (knærne i gulvet er lov)'};
const ctext=c=>S.gentle&&CHALG[c[0]]||c[1];
const BOSSES=[['Sofamonsteret','#7a5cff'],['Snooze-dragen','#2bb3a3'],['Pizzatrollet','#f08a24'],['Skjermzombien','#5b8c3a'],['Unnskyldningsspøkelset','#9aa6b8'],['Brusbeistet','#c83a6b']];
const TITLES=[[1,'Sofasliter','#8a8178'],[3,'Trappeløper','#2449ff'],[5,'Svettebanditt','#e8432b'],[8,'Jernvilje','#1b1712'],[12,'Formkonge','#c99a00'],[18,'Legende','#7a5cff']];
const BADGES=[
 ['first','Første økt','Logg din første trening',s=>s.log.length>=1],
 ['ten','Vanedyr','10 økter logget',s=>s.log.length>=10],
 ['fifty','Maskin','50 økter logget',s=>s.log.length>=50],
 ['st3','Tre på rad','3 dager på rad',s=>s.best>=3],
 ['st7','Ukeskriger','7 dager på rad',s=>s.best>=7],
 ['st30','Ustoppelig','30 dager på rad',s=>s.best>=30],
 ['l5','Nivå 5','Nå nivå 5',s=>level(s.xp).l>=5],
 ['l10','Nivå 10','Nå nivå 10',s=>level(s.xp).l>=10],
 ['boss','Bossdreper','Slå en ukesboss',s=>Object.keys(s.bosses).length>=1],
 ['boss4','Seriemorder','Slå fire bosser',s=>Object.keys(s.bosses).length>=4],
 ['all3','Perfekt dag','Klar alle dagens utfordringer',s=>Object.values(s.done).some(a=>a.length>=3)],
 ['h10','Ti timer','600 minutter totalt',s=>s.log.reduce((a,e)=>a+e.min,0)>=600],
 ['hard','Knallhard','En knallhard økt på 45+ minutter',s=>s.log.some(e=>e.int>=2&&e.min>=45)],
 ['km50','Langtur','50 km totalt',s=>s.log.reduce((a,e)=>a+(e.km||0),0)>=50],
 ['km250','Veifarer','250 km totalt',s=>s.log.reduce((a,e)=>a+(e.km||0),0)>=250],
 ['stp10k','Ti tusen','10 000 skritt på én dag',s=>Object.values(s.steps).some(n=>n>=10000)],
 ['stp20k','Fotsoldat','20 000 skritt på én dag',s=>Object.values(s.steps).some(n=>n>=20000)],
 ['stp1m','Millionær','1 million skritt totalt',s=>Object.values(s.steps).reduce((a,n)=>a+n,0)>=1e6],
 ['treat','Belønnet','Løs inn en belønning',s=>s.redeemed>=1]];

const fresh=()=>({v:1,name:'',gentle:false,goal:150,stepGoal:8000,steps:{},plan:null,planChk:{},xp:0,coins:0,best:0,log:[],done:{},rewards:[{id:'r1',name:'Kaffe og bolle på kafé',cost:80,n:0},{id:'r2',name:'Ny treningstopp',cost:400,n:0},{id:'r3',name:'Massasje',cost:900,n:0}],badges:{},bosses:{},redeemed:0,bonus:{}});
let S=fresh(),ready=false,mode='lokal',docRef=null;
const LS='formkamp-v1';

function level(xp){let l=1,need=100,rest=xp;while(rest>=need){rest-=need;l++;need=100+(l-1)*60}return{l,rest,need}}
function title(l){let t=TITLES[0];for(const x of TITLES)if(l>=x[0])t=x;return t}
function nextTitle(l){return TITLES.find(x=>x[0]>l)}
function minsOn(k){return S.log.filter(e=>e.d===k).reduce((a,e)=>a+e.min,0)}
function activeDays(){const set=new Set(S.log.map(e=>e.d));for(const[k,a]of Object.entries(S.done))if(a.length)set.add(k);for(const[k,n]of Object.entries(S.steps))if(n>=S.stepGoal)set.add(k);return set}
function streak(){const set=activeDays();let k=dkey();if(!set.has(k))k=addD(k,-1);let n=0;while(set.has(k)){n++;k=addD(k,-1)}return n}
function todayChal(){const k=dkey();const h=hash(k);const pool=CHAL.slice();const out=[];let x=h;while(out.length<3){x=(Math.imul(x,1103515245)+12345)>>>0;out.push(pool.splice(x%pool.length,1)[0])}return out}
function bossOf(k){const w=isoWeek(k);return{...w,b:BOSSES[(w.w+w.y)%BOSSES.length]}}
function weekMins(k){const m=monday(k);let t=0;for(let i=0;i<7;i++)t+=minsOn(addD(m,i));return t}

/* ---------- sprites ---------- */
function hero(l){
  const t=title(l),c=t[2];
  const fit=Math.min(1,(l-1)/15);const belly=14-fit*8;const arm=4+fit*3;
  let extra='';
  if(l>=8)extra+=`<path d="M44 52 L20 120 L44 108 Z" fill="#e8432b" opacity=".9"/><path d="M76 52 L100 120 L76 108 Z" fill="#e8432b" opacity=".9"/>`;
  if(l>=12)extra+=`<path d="M46 18 l4-12 6 8 4-10 4 10 6-8 4 12z" fill="#ffc83d"/>`;
  return `${extra}<circle cx="60" cy="32" r="16" fill="#f2c9a0"/><circle cx="54" cy="31" r="2" fill="#1b1712"/><circle cx="66" cy="31" r="2" fill="#1b1712"/><path d="M54 39 q6 5 12 0" stroke="#1b1712" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${l>=3?`<rect x="44" y="22" width="32" height="6" rx="3" fill="${c==='#1b1712'?'#e8432b':c}"/>`:''}
  <path d="M60 50 C${60-belly-12} 60 ${60-belly-12} 100 60 104 C${60+belly+12} 100 ${60+belly+12} 60 60 50Z" fill="${c}"/>
  <path d="M42 60 L24 ${l>=5?40:84}" stroke="#f2c9a0" stroke-width="${arm*2}" stroke-linecap="round"/><path d="M78 60 L96 ${l>=5?40:84}" stroke="#f2c9a0" stroke-width="${arm*2}" stroke-linecap="round"/>
  ${l>=5?`<circle cx="24" cy="40" r="${arm+2}" fill="#f2c9a0"/><circle cx="96" cy="40" r="${arm+2}" fill="#f2c9a0"/>`:''}
  <path d="M52 102 L46 148" stroke="#5b4f45" stroke-width="10" stroke-linecap="round"/><path d="M68 102 L74 148" stroke="#5b4f45" stroke-width="10" stroke-linecap="round"/>
  <rect x="36" y="144" width="18" height="8" rx="4" fill="#fff"/><rect x="66" y="144" width="18" height="8" rx="4" fill="#fff"/>`;
}
function boss(col,frac,dead){
  const s=0.6+0.4*frac;const eye=dead?'<path d="M70 70 l14 14 M84 70 l-14 14 M116 70 l14 14 M130 70 l-14 14" stroke="#1b1712" stroke-width="5" stroke-linecap="round"/>':'<circle cx="78" cy="76" r="11" fill="#fff"/><circle cx="122" cy="76" r="11" fill="#fff"/><circle cx="80" cy="79" r="5" fill="#1b1712"/><circle cx="120" cy="79" r="5" fill="#1b1712"/><path d="M64 60 l24 8 M136 60 l-24 8" stroke="#1b1712" stroke-width="5" stroke-linecap="round"/>';
  return `<g transform="translate(100 178) scale(${s}) translate(-100 -178)" opacity="${dead?.55:1}">
  <rect x="18" y="120" width="164" height="50" rx="14" fill="#5a3b2a"/><rect x="10" y="104" width="30" height="66" rx="12" fill="#6e4733"/><rect x="160" y="104" width="30" height="66" rx="12" fill="#6e4733"/>
  <path d="M40 130 C30 60 60 22 100 22 C140 22 170 60 160 130 Z" fill="${col}"/>
  <path d="M60 34 l-8 -22 18 14 M140 34 l8 -22 -18 14" fill="${col}"/>
  ${eye}<path d="M78 108 q22 ${dead?-10:14} 44 0" stroke="#1b1712" stroke-width="5" fill="${dead?'none':'#1b1712'}" stroke-linecap="round"/>
  ${dead?'':'<path d="M86 110 l4 8 4-8 M106 110 l4 8 4-8" fill="#fff"/>'}
  <rect x="140" y="112" width="34" height="22" rx="4" fill="#1b1712" transform="rotate(-12 157 123)"/><circle cx="148" cy="122" r="2" fill="#e8432b"/></g>`;
}
function badgeSvg(i,on){const c=on?['#ffc83d','#e8432b','#fff'][i%3]:'#ffffff';return `<svg viewBox="0 0 52 52"><path d="M26 3 l6 8 10-2 1 10 8 6-6 8 2 10-10 1-6 8-8-6-8 6-6-8-10-1 2-10-6-8 8-6 1-10 10 2z" fill="${c}"/><circle cx="26" cy="26" r="11" fill="${on?'#1b1712':'rgba(0,0,0,.25)'}"/><text x="26" y="31" font-size="13" text-anchor="middle" fill="${on?c:'#fff'}" font-family="Archivo Black">${i+1}</text></svg>`}

/* ---------- render ---------- */
function render(){
  renderPlan();
  const lv=level(S.xp),t=title(lv.l),nt=nextTitle(lv.l),k=dkey();
  $('sLvl').textContent=lv.l;$('sXp').style.width=(lv.rest/lv.need*100)+'%';$('sXpTxt').textContent=lv.rest+' / '+lv.need+' XP';
  $('sCoins').textContent=S.coins;$('sStreak').textContent=streak();
  $('pName').textContent=S.name||'Spiller';$('pTitle').textContent=t[1]+' · nivå '+lv.l;
  $('pNext').textContent=nt?'Neste tittel: '+nt[1]+' på nivå '+nt[0]:'Du har den høyeste tittelen';
  $('pSvg').innerHTML=hero(lv.l);$('pSvg2').innerHTML=hero(lv.l);
  const B=bossOf(k),wm=weekMins(k),hp=Math.max(0,S.goal-wm),dead=hp===0;
  $('bWeek').textContent='Ukens boss · uke '+B.w;$('bName').textContent=dead?B.b[0]+' er slått!':B.b[0];
  $('bSvg').innerHTML=boss(B.b[1],hp/S.goal,dead);
  $('bHp').style.width=(hp/S.goal*100)+'%';
  $('bHpTxt').textContent=dead?'Beseiret med '+wm+' minutter':hp+' av '+S.goal+' HP igjen';
  $('bTip').textContent=dead?'+100 mynter og 200 XP er dine':'Hvert treningsminutt gir 1 i skade';
  // week bars
  const days=[];for(let i=6;i>=0;i--)days.push(addD(k,-i));const mx=Math.max(30,...days.map(minsOn));
  $('wk').innerHTML=days.map(d=>{const m=minsOn(d);return `<div class="${d===k?'today':''}" title="${m} min"><span>${m||''}</span><i style="height:${m/mx*60}%"></i><span>${['sø','ma','ti','on','to','fr','lø'][parseD(d).getDay()]}</span></div>`}).join('');
  // steps
  const nf=n=>n.toLocaleString('nb-NO');const sn=S.steps[k]||0;
  $('stNow').textContent=nf(sn);$('stBar').style.width=Math.min(100,sn/S.stepGoal*100)+'%';
  $('stTxt').textContent=sn>=S.stepGoal?`Dagsmålet på ${nf(S.stepGoal)} er nådd!`:`${nf(S.stepGoal-sn)} igjen til målet på ${nf(S.stepGoal)}`;
  if(!$('stDate').value)$('stDate').value=k;$('stDate').max=k;
  const smx=Math.max(S.stepGoal,...days.map(d=>S.steps[d]||0));
  $('stWeek').innerHTML=days.map(d=>{const n=S.steps[d]||0;return `<div class="${d===k?'today':''}"><span>${n?(n/1000).toFixed(1).replace('.',',')+'k':''}</span><i class="${n>=S.stepGoal?'ok':''}" style="height:${n/smx*75}%"></i><span>${['sø','ma','ti','on','to','fr','lø'][parseD(d).getDay()]}</span></div>`}).join('');
  // challenges
  const ch=todayChal(),dn=S.done[k]||[];
  $('cCount').textContent=dn.length+' av 3 klart';
  $('chal').innerHTML=ch.map(c=>{const ok=dn.includes(c[0]);return `<div class="chal${ok?' done':''}"><h3>${esc(ctext(c))}</h3>${DK(ctext(c))?`<button type="button" class="btn-ghost" data-demo="${esc(ctext(c))}" style="min-height:36px;padding:4px 12px">Se øvelsen</button>`:''}<div class="rw"><span>+${c[2]} XP</span><span>+${c[3]} mynter</span></div><button data-c="${c[0]}" class="${ok?'':'btn'}" ${ok?'aria-pressed="true"':''}>${ok?'Klart! Angre':'Fullført'}</button></div>`}).join('');
  // rewards
  $('rew').innerHTML=S.rewards.length?S.rewards.map(r=>`<div class="rrow"><div class="n">${esc(r.name)}<small>${r.cost} mynter${r.n?' · løst inn '+r.n+' gang'+(r.n>1?'er':''):''}</small></div><button data-r="${esc(r.id)}" ${S.coins<r.cost?'disabled':''}>${S.coins<r.cost?'Mangler '+(r.cost-S.coins):'Løs inn'}</button><button class="x" data-rx="${esc(r.id)}" aria-label="Fjern ${esc(r.name)}">×</button></div>`).join(''):'<p class="muted">Ingen belønninger ennå. Legg til noe du har lyst på.</p>';
  // badges
  const got=BADGES.filter(b=>S.badges[b[0]]).length;$('bdSub').textContent=got+' av '+BADGES.length+' låst opp';
  $('badges').innerHTML=BADGES.map((b,i)=>{const on=!!S.badges[b[0]];return `<div class="badge${on?'':' off'}">${badgeSvg(i,on)}<b>${b[1]}</b>${b[2]}</div>`}).join('');
  // log
  renderHist();
  $('sync').textContent='Lagret på denne telefonen';
  for(const id of['bStart','bLog'])$(id).disabled=!ready;
}

/* ---------- history ---------- */
let hWeeks=4,hType='';
function renderHist(){
  const k=dkey(),m0=monday(k);
  // ukeoversikt: siste 8 uker
  const wk=[];for(let i=7;i>=0;i--){const m=addD(m0,-7*i);let min=0,st=0,sd=0;for(let d=0;d<7;d++){const x=addD(m,d);min+=minsOn(x);if(S.steps[x]){st+=S.steps[x];sd++}}wk.push({m,min,st:sd?Math.round(st/sd):0,w:isoWeek(m).w,boss:!!S.bosses[isoWeek(m).key]})}
  const mx=Math.max(S.goal,...wk.map(w=>w.min));
  $('hWeeks').innerHTML=wk.map(w=>`<div class="hw${w.m===m0?' now':''}" title="Uke ${w.w}: ${w.min} min"><span class="hv">${w.min}</span><i style="height:${Math.max(2,Math.round(w.min/mx*100))}px" class="${w.min>=S.goal?'ok':''}"></i><span class="hl">${w.boss?'★ ':''}u${w.w}</span></div>`).join('')+`<div class="hgoal" style="bottom:${10+19+Math.round(S.goal/mx*100)}px"><span>mål ${S.goal}</span></div>`;
  // filter
  const types=[...new Set(S.log.map(e=>e.type))];
  if(hType&&!types.includes(hType))hType='';
  $('hFilter').innerHTML=types.length>1?['',...types].map(t=>`<button type="button" data-ht="${esc(t)}" aria-pressed="${t===hType}">${t?esc(t):'Alle'}</button>`).join(''):'';
  // økter gruppert per uke
  const list=S.log.filter(e=>!hType||e.type===hType).sort((a,b)=>b.d.localeCompare(a.d)||b.t-a.t);
  const groups=new Map();for(const e of list){const m=monday(e.d);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(e)}
  const keys=[...groups.keys()],shown=keys.slice(0,hWeeks);
  const fdate=d=>parseD(d).toLocaleDateString('nb-NO',{weekday:'short',day:'numeric',month:'short'});
  const int=e=>(e.lv||e.int)>=2?'knallhardt':(e.lv||e.int)>=1.5?'middels':'rolig';
  $('log').innerHTML=list.length?shown.map(m=>{const es=groups.get(m),w=isoWeek(m),tm=es.reduce((a,e)=>a+e.min,0),km=es.reduce((a,e)=>a+(e.km||0),0);
    return `<li class="wkh"><b>Uke ${w.w}${w.y!==isoWeek(k).y?' '+w.y:''}</b><span>${es.length} ${es.length===1?'økt':'økter'} · ${tm} min${km?' · '+fkm(Math.round(km*10)/10)+' km':''}${S.bosses[w.key]?' · boss slått ★':''}</span></li>`+
      es.map(e=>`<li><div class="what">${esc(e.type)}<small>${fdate(e.d)} · ${e.min} min${e.km?' · '+fkm(e.km)+' km':''} · ${int(e)}</small></div><span>+${e.xp} XP</span><button class="btn-ghost" data-del="${e.t}" aria-label="Slett">Slett</button></li>`).join('')}).join('')
    :`<li class="muted">${hType?'Ingen økter av denne typen.':'Ingen økter ennå. Start en økt eller logg noe du har gjort.'}</li>`;
  $('hMore').hidden=keys.length<=hWeeks;$('hMore').textContent=`Vis eldre (${keys.length-hWeeks} uker til)`;
  const tm=S.log.reduce((a,e)=>a+e.min,0),tk=Math.round(S.log.reduce((a,e)=>a+(e.km||0),0)*10)/10;
  const stv=Object.values(S.steps),stt=stv.reduce((a,n)=>a+n,0);
  $('tot').innerHTML=`<div><b>${Math.floor(tm/60)} t ${tm%60} m</b>trent totalt</div><div><b>${S.log.length}</b>økter</div><div><b>${fkm(tk)} km</b>tilbakelagt</div><div><b>${stt.toLocaleString('nb-NO')}</b>skritt totalt${stv.length?` · snitt ${Math.round(stt/stv.length).toLocaleString('nb-NO')} per dag`:''}</div><div><b>${S.best}</b>lengste rekke (dager)</div><div><b>${Object.keys(S.bosses).length}</b>bosser slått</div>`}
$('hMore').onclick=()=>{hWeeks+=4;renderHist()};
$('hFilter').onclick=e=>{const b=e.target.closest('[data-ht]');if(!b)return;hType=b.dataset.ht;hWeeks=4;renderHist()};

/* ---------- game logic ---------- */
function gain(xp,coins,msg){
  const before=level(S.xp).l;S.xp+=xp;S.coins+=coins;
  after(msg+` · +${xp} XP, +${coins} mynter`,before);
}
function after(msg,before){
  S.best=Math.max(S.best,streak());
  // streak bonuses
  const st=streak();for(const n of[3,7,14,30])if(st>=n&&!S.bonus['s'+n+'-'+dkey()]&&st===n){S.bonus['s'+n+'-'+dkey()]=1;S.coins+=n*5;msg+=` · ${n} dager på rad: +${n*5} mynter`}
  // boss
  const B=bossOf(dkey());if(weekMins(dkey())>=S.goal&&!S.bosses[B.key]){S.bosses[B.key]=Date.now();S.xp+=200;S.coins+=100;msg=B.b[0]+' er slått! +200 XP, +100 mynter';$('stage').classList.add('hit')}
  else if(msg.includes('min'))$('bSvg').classList.add('hit');
  setTimeout(()=>{$('bSvg').classList.remove('hit');$('stage').classList.remove('hit')},600);
  // badges
  const nb=[];for(const b of BADGES)if(!S.badges[b[0]]&&b[3](S)){S.badges[b[0]]=Date.now();nb.push(b[1])}
  if(nb.length)msg+=' · Nytt merke: '+nb.join(', ');
  save();render();toast(msg);
  const L=level(S.xp).l;if(L>before)levelUp(L);
}
function calc(min,int,km,kx){const xp=Math.round(min*3*int+km*(kx||0));const c=Math.max(1,Math.round(min*int/2+km*(kx||0)/10));return{xp,c}}
function addLog(type,min,int,d,km=0,kx=0,lv=null){
  min=Math.round(min);km=Math.round(km*10)/10;const{xp,c}=calc(min,int,km,kx);
  const ent={t:Date.now(),d,type,min,int,xp,c};if(km>0)ent.km=km;if(lv)ent.lv=lv;S.log.push(ent);if(S.log.length>800)S.log.splice(0,S.log.length-800);
  gain(xp,c,`${type} ${min} min`+(km>0?` · ${fkm(km)} km`:''));
}
let tt;function toast(m){const e=$('toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3800)}
function levelUp(L){const t=title(L);$('lvlN').textContent='Nivå '+L;$('lvlT').textContent=t[0]===L?'Ny tittel: '+t[1]:'Fortsett sånn!';$('lvl').classList.add('on');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let i=0;i<60;i++){const c=document.createElement('i');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=['#ffc83d','#fff','#2449ff','#1b1712'][i%4];c.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3500)}}
$('lvlOk').onclick=()=>$('lvl').classList.remove('on');

function ask(t,p){return new Promise(r=>{$('aT').textContent=t;$('aP').textContent=p;const d=$('dAsk');d.showModal();$('aYes').onclick=()=>{d.close();r(true)};$('aNo').onclick=()=>{d.close();r(false)}})}

document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b||!ready)return;
  if(b.dataset.c){const k=dkey();const c=CHAL.find(x=>x[0]===b.dataset.c);const a=S.done[k]||(S.done[k]=[]);const before=level(S.xp).l;
    if(a.includes(c[0])){a.splice(a.indexOf(c[0]),1);S.xp=Math.max(0,S.xp-c[2]);S.coins=Math.max(0,S.coins-c[3]);if(S.bonus['all-'+k]){delete S.bonus['all-'+k];S.coins=Math.max(0,S.coins-30)}save();render();toast('Utfordring angret')}
    else{a.push(c[0]);S.xp+=c[2];S.coins+=c[3];let m=`Utfordring klart · +${c[2]} XP, +${c[3]} mynter`;if(a.length===3&&!S.bonus['all-'+k]){S.bonus['all-'+k]=1;S.coins+=30;m+=' · Alle tre: +30 bonus'}after(m,before)}}
  if(b.dataset.r){const r=S.rewards.find(x=>x.id===b.dataset.r);if(!r||S.coins<r.cost)return;
    if(await ask('Løse inn?',`${r.name} for ${r.cost} mynter. Du har fortjent det.`)){S.coins-=r.cost;r.n++;S.redeemed++;after('Kos deg med '+r.name+'!',level(S.xp).l)}}
  if(b.dataset.rx){const r=S.rewards.find(x=>x.id===b.dataset.rx);if(r&&await ask('Fjerne belønning?',r.name)){S.rewards=S.rewards.filter(x=>x!==r);save();render()}}
  if(b.dataset.del){const ent=S.log.find(x=>String(x.t)===b.dataset.del);if(ent&&await ask('Slette økta?',`${ent.type}, ${ent.min} min. XP og mynter trekkes fra.`)){S.log=S.log.filter(x=>x!==ent);S.xp=Math.max(0,S.xp-ent.xp);S.coins=Math.max(0,S.coins-ent.c);save();render()}}
});
$('fRew').addEventListener('submit',e=>{e.preventDefault();const n=$('rName').value.trim(),c=Math.round(+$('rCost').value);if(!n||!(c>0)){toast('Skriv navn og pris');return}
  S.rewards.push({id:'r'+Date.now(),name:n,cost:c,n:0});$('rName').value='';$('rCost').value='';save();render()});

/* steps */
function setSteps(d,n){
  const before=level(S.xp).l,old=S.steps[d]||0;
  const dx=Math.floor(n/100)-Math.floor(old/100),dc=Math.floor(n/500)-Math.floor(old/500);
  if(n>0)S.steps[d]=n;else delete S.steps[d];
  S.xp=Math.max(0,S.xp+dx);S.coins=Math.max(0,S.coins+dc);
  let msg=`${n.toLocaleString('nb-NO')} skritt lagret`+(dx||dc?` · ${dx>=0?'+':''}${dx} XP, ${dc>=0?'+':''}${dc} mynter`:'');
  const g='sg-'+d;
  if(n>=S.stepGoal&&!S.bonus[g]){S.bonus[g]=1;S.coins+=15;msg+=' · Dagsmål nådd: +15 mynter'}
  else if(n<S.stepGoal&&S.bonus[g]){delete S.bonus[g];S.coins=Math.max(0,S.coins-15)}
  if(d===dkey()&&n>=10000&&todayChal().some(c=>c[0]==='steps')){const a=S.done[d]||(S.done[d]=[]);if(!a.includes('steps')){const c=CHAL.find(x=>x[0]==='steps');a.push('steps');S.xp+=c[2];S.coins+=c[3];msg+=' · Utfordringen «10 000 skritt» er klar';if(a.length===3&&!S.bonus['all-'+d]){S.bonus['all-'+d]=1;S.coins+=30}}}
  after(msg,before)}
$('stDate').addEventListener('input',()=>{const n=S.steps[$('stDate').value];$('stIn').value=n?String(n):''});
$('fSteps').addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const raw=$('stIn').value.replace(/\D/g,'');const n=Math.min(150000,+raw||0);
  if(!raw){toast('Skriv inn antall skritt');return}const d=$('stDate').value||dkey();if(d>dkey()){toast('Kan ikke logge skritt fram i tid');return}
  setSteps(d,n);$('stIn').value=''});

/* log dialog */
$('lType').innerHTML=TYPES.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('');
let lInt=1.5;
function segPick(box,btn){for(const x of box.querySelectorAll('button'))x.setAttribute('aria-pressed',x===btn)}
$('lInt').onclick=e=>{const b=e.target.closest('button');if(!b)return;lInt=+b.dataset.i;segPick($('lInt'),b);lPrev()};
const HINT={1:'Rolig: du kan prate i hele setninger (ca. 50–60 % av makspuls).',1.5:'Middels: andpusten, men klarer korte setninger (ca. 60–80 %).',2:'Knallhardt: du klarer bare noen få ord (over 80 %).'};
const fkm=k=>String(k).replace('.',',');
function lKm(){return Math.min(500,Math.max(0,+String($('lKm').value).replace(',','.')||0))}
function lPrev(){const m=Math.max(0,Math.round(+$('lMin').value||0));const ty=TYPES[$('lType').value];const i=lInt*ty[1]/1.2;
  $('lKmBox').hidden=!ty[2];const km=ty[2]?lKm():0;const r=calc(m,i,km,ty[2]);
  $('lHint').textContent=HINT[lInt];
  let t=`Gir ca. ${r.xp} XP, ${r.c} mynter og ${m} skade på bossen`;if(km>0)t+=` (${Math.round(km*ty[2])} XP er fra distansen)`;
  if(km>0&&m>0&&ty[2]){const sp=km/(m/60);t+=` · snittfart ${fkm(sp.toFixed(1))} km/t`}
  $('lPrev').textContent=t}
for(const id of['lMin','lType','lKm'])$(id).addEventListener('input',lPrev);
$('bLog').onclick=()=>{$('lKm').value='';$('lDate').value=dkey();$('lDate').max=dkey();lPrev();$('dLog').showModal()};
function openLog(type,min,km){$('lType').value=String(type);$('lMin').value=min;$('lKm').value=km>0?String(km).replace('.',','):'';$('lDate').value=dkey();$('lDate').max=dkey();lPrev();$('dLog').showModal();toast('Velg hvor hardt det var, og trykk Lagre')}
$('lCancel').onclick=()=>$('dLog').close();
$('fLog').addEventListener('submit',e=>{e.preventDefault();const m=+$('lMin').value;if(!(m>0)){toast('Skriv inn minutter');return}const ty=TYPES[$('lType').value];
  addLog(ty[0],Math.min(600,m),+(lInt*ty[1]/1.2).toFixed(2),$('lDate').value||dkey(),ty[2]?lKm():0,ty[2]||0,lInt);$('dLog').close()});

/* settings */
$('bSet').onclick=()=>{$('setName').value=S.name;$('setGoal').value=S.goal;$('setSteps').value=S.stepGoal;$('setGentle').checked=!!S.gentle;$('dSet').showModal()};
$('setCancel').onclick=()=>$('dSet').close();
$('fSet').addEventListener('submit',e=>{e.preventDefault();S.name=$('setName').value.trim().slice(0,30);S.goal=Math.min(1500,Math.max(30,Math.round(+$('setGoal').value||150)));S.stepGoal=Math.min(50000,Math.max(1000,Math.round(+$('setSteps').value||8000)));S.gentle=$('setGentle').checked;save();render();$('dSet').close()});

/* ---------- exercise demos (anim.js, local only) ---------- */
const DK=n=>window.FKDemo?FKDemo.keyFor(n):null;
function openDemo(name){const k=DK(name);if(!k)return;const i=FKDemo.info(k);$('dmT').textContent=i.name;$('dmCue').innerHTML=i.cues.map(x=>`<li>${esc(x)}</li>`).join('');FKDemo.play($('dmSvg'),k);$('dDemo').showModal()}
$('dmOk').onclick=()=>$('dDemo').close();
$('dDemo').addEventListener('close',()=>{if(window.FKDemo)FKDemo.stop($('dmSvg'))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-demo]');if(!b)return;e.preventDefault();openDemo(b.dataset.demo)});
const seeBtn=n=>DK(n)?`<button type="button" class="seebtn" data-demo="${esc(n)}" aria-label="Se hvordan: ${esc(n)}">Se</button>`:'';

/* interval session */
let sLen=10,sLvl=1;
function sExList(){const pool=(S.gentle?EXG:EX).filter(x=>x[1]<=sLvl);$('sExList').innerHTML=pool.filter(x=>DK(x[0])).map(x=>`<button type="button" data-demo="${esc(x[0])}">${esc(x[0])}</button>`).join('')}
function sPrev(){sExList();$('sPrev').textContent=`${sLen} runder · gir ca. ${Math.round(sLen*3*(1.4+sLvl*.3))} XP${S.gentle?' · skånsom, ingen hopp':''}`}
$('sLen').onclick=e=>{const b=e.target.closest('button');if(!b)return;sLen=+b.dataset.m;segPick($('sLen'),b);sPrev()};
$('sLevel').onclick=e=>{const b=e.target.closest('button');if(!b)return;sLvl=+b.dataset.l;segPick($('sLevel'),b);sPrev()};
$('bStart').onclick=()=>{sPrev();$('dSes').showModal()};
$('sCancel').onclick=()=>$('dSes').close();
let T=null,ac=null;
function beep(f=880,d=.12){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.15,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const C=2*Math.PI*86;$('tFg').style.strokeDasharray=C;
$('sGo').onclick=()=>{
  try{ac=ac||new AudioContext();ac.resume()}catch(e){}
  const pool=(S.gentle?EXG:EX).filter(x=>x[1]<=sLvl);const seed=Date.now();const list=[];for(let i=0;i<sLen;i++)list.push(pool[(seed+i*7)%pool.length][0]);
  const steps=[{p:'Gjør deg klar',ex:list[0],s:5,rest:1}];list.forEach((x,i)=>{steps.push({p:'Jobb!',ex:x,s:40,i});if(i<list.length-1)steps.push({p:'Pust ut',ex:'Neste: '+list[i+1],s:20,rest:1})});
  T={steps,idx:0,left:5,paused:false,list,worked:0};$('dSes').close();$('dTim').showModal();tick(true);
  T.iv=setInterval(()=>tick(false),1000)};
function tick(first){
  if(!T)return;if(!first&&!T.paused){T.left--;if(T.steps[T.idx].p==='Jobb!')T.worked++;if(T.left<=3&&T.left>0)beep(660)}
  if(T.left<=0){T.idx++;if(T.idx>=T.steps.length){finish(true);return}T.left=T.steps[T.idx].s;beep(T.steps[T.idx].rest?520:990,.3)}
  const st=T.steps[T.idx];{const nw=st.p==='Jobb!'?st:T.steps.slice(T.idx+1).find(x=>x.p==='Jobb!');const k=nw?DK(nw.ex):null;if(k!==T.dk){T.dk=k;const ok=k&&FKDemo.play($('tDemo'),k);$('tDemo').hidden=!ok;$('tDemo').closest('.timer').classList.toggle('hasdemo',!!ok)}}
  $('tPhase').textContent=st.p;$('tEx').textContent=st.ex;$('tNum').textContent=T.left;
  $('tRing').classList.toggle('rest',!!st.rest);$('tFg').style.strokeDashoffset=C*(1-T.left/st.s);
  const nx=T.steps.slice(T.idx+1).find(x=>x.p==='Jobb!');$('tNext').textContent=st.rest||!nx?'':'Neste: '+nx.ex;
  $('tRound').textContent=st.i!=null?`Runde ${st.i+1} av ${T.list.length}`:'';
  $('tPause').textContent=T.paused?'Fortsett':'Pause'}
function finish(done){clearInterval(T.iv);if(window.FKDemo)FKDemo.stop($('tDemo'));const w=T.worked;T=null;$('dTim').close();
  const min=Math.round(w/60*1.5);if(min>=1)addLog('Intervalløkt i Formkamp',min,1.4+sLvl*.3,dkey());else toast('Økta ble for kort til å telle')}
$('tPause').onclick=()=>{if(T){T.paused=!T.paused;tick(true)}};
$('tSkip').onclick=()=>{if(T){T.left=0;tick(true)}};
$('tStop').onclick=()=>{if(T)finish(false)};
$('dTim').addEventListener('cancel',e=>{e.preventDefault();if(T)finish(false)});

/* ---------- personal plan: imported by the user, stored only on this phone ---------- */
function normPlan(o){
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  const str=(v,n)=>typeof v==='string'?v.slice(0,n):'',arr=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
  const strs=(v,n,l)=>arr(v,n).map(x=>str(x,l)).filter(Boolean);
  const p={title:str(o.title,60)||'Min plan',since:/^\d{4}-\d{2}-\d{2}$/.test(o.since)&&o.since<=dkey()?o.since:dkey(),tip:str(o.tip,400),week:null,milestone:null,sections:[]};
  const w=arr(o.week,7);if(w.length===7)p.week=w.map(d=>({a:str(d&&d.a,80),t:str(d&&d.t,30)}));
  if(o.milestone&&typeof o.milestone==='object'){const d=Math.round(+o.milestone.days);if(d>=7&&d<=365)p.milestone={days:d,h:str(o.milestone.h,60),items:strs(o.milestone.items,10,200)}}
  for(const sec of arr(o.sections,12)){if(!sec||typeof sec!=='object')continue;const x={h:str(sec.h,60),blocks:[]};
    for(const b of arr(sec.blocks,30)){if(!b||typeof b!=='object')continue;const k=b.k;
      if(k==='p'||k==='note'){const t=str(b.s,600);if(t)x.blocks.push({k,s:t})}
      else if(k==='ul'||k==='ol'||k==='check'){const it=strs(b.items,60,200);if(it.length)x.blocks.push({k,g:str(b.g,60),items:it})}
      else if(k==='table'){const rows=arr(b.rows,30).map(r=>strs(r,4,200));x.blocks.push({k,head:strs(b.head,4,60),rows:rows.filter(r=>r.length)})}
      else if(k==='recipes'){const it=arr(b.items,12).filter(r=>r&&typeof r==='object').map(r=>({n:str(r.n,80),steps:strs(r.steps,10,300)})).filter(r=>r.n);if(it.length)x.blocks.push({k,items:it})}}
    if(x.h||x.blocks.length)p.sections.push(x)}
  return p.sections.length||p.week?p:null}
const rich=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const DOW=['Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag','Søndag'];
function renderPlan(){
  const P=S.plan;$('planEmpty').hidden=!!P;$('planBody').hidden=!P;$('planOff').hidden=!P;
  if(!P){$('planBody').innerHTML='';return}
  $('planTitle').textContent=P.title;
  const di=(new Date().getDay()+6)%7,days=Math.floor((parseD(dkey())-parseD(P.since))/864e5);let h='';
  if(P.week){const d=P.week[di];const str=/styrke/i.test(d.a);
    h+=`<div class="ptoday"><div class="muted">I dag, ${DOW[di].toLowerCase()}</div><h3>${esc(d.a)}</h3><div class="ptime">${esc(d.t)}</div>${P.tip?`<p>${rich(P.tip)}</p>`:''}
      <div class="row"><button type="button" class="btn-red" data-pa="tour">Start GPS-tur</button>${str?'<button type="button" class="btn" data-pa="str">Logg styrkeøkt</button>':'<button type="button" class="btn-ghost" data-pa="log">Logg økt</button>'}</div></div>`}
  const SHORT={'Styrkeøkt hjemme':'Styrke','Slik spiser du':'Kosthold','Frokost og lunsj':'Frokost og lunsj','5 middager':'Middager','Handleliste':'Handleliste'};
  const chips=(P.week?[['Ukeplan',0]]:[]).concat(P.sections.map((x,i)=>[SHORT[x.h]||(/^Husk/.test(x.h)?'Husk':x.h||'Mer'),i+(P.week?1:0)]));
  if(chips.length>1)h+=`<div class="pjump" aria-label="Hopp i planen">${chips.map(c=>`<button type="button" data-pj="${c[1]}">${esc(c[0])}</button>`).join('')}</div>`;
  if(P.milestone&&days>=P.milestone.days)h+=`<div class="pmile"><b>${esc(P.milestone.h||'Tid for å øke')}</b><ul>${P.milestone.items.map(x=>`<li>${rich(x)}</li>`).join('')}</ul></div>`;
  else if(P.milestone)h+=`<div class="muted" style="margin:10px 0 0">Dag ${days+1} av planen. Om ${P.milestone.days-days} dager er det tid for å øke.</div>`;
  if(P.week)h+=`<details class="pd"><summary>Ukeplan</summary><table class="pt"><tbody>${P.week.map((d,i)=>`<tr${i===di?' class="on"':''}><td>${DOW[i]}</td><td>${esc(d.a)}</td><td>${esc(d.t)}</td></tr>`).join('')}</tbody></table></details>`;
  P.sections.forEach((sec,si)=>{h+=`<details class="pd"><summary>${esc(sec.h||'Mer')}</summary>`;
    sec.blocks.forEach((b,bi)=>{
      if(b.k==='p')h+=`<p>${rich(b.s)}</p>`;else if(b.k==='note')h+=`<p class="pnote">${rich(b.s)}</p>`;
      else if(b.k==='ul'||b.k==='ol')h+=(b.g?`<h4>${esc(b.g)}</h4>`:'')+`<${b.k}>${b.items.map(x=>`<li>${rich(x)}${seeBtn(x)}</li>`).join('')}</${b.k}>`;
      else if(b.k==='check')h+=(b.g?`<h4>${esc(b.g)}</h4>`:'')+`<div class="pchk">${b.items.map((x,ii)=>{const id=`s${si}b${bi}i${ii}`;return `<label class="chk"><input type="checkbox" data-pc="${id}"${S.planChk[id]?' checked':''}><span>${rich(x)}</span></label>`}).join('')}</div>`;
      else if(b.k==='table')h+=`<table class="pt">${b.head.length?`<thead><tr>${b.head.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead>`:''}<tbody>${b.rows.map(r=>`<tr>${r.map(x=>`<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      else if(b.k==='recipes')h+=b.items.map(r=>`<details class="prec"><summary>${esc(r.n)}</summary><ol>${r.steps.map(x=>`<li>${rich(x)}</li>`).join('')}</ol></details>`).join('')});
    if(sec.blocks.some(b=>b.k==='check'))h+=`<button type="button" class="btn-ghost" data-pa="reset" data-s="${si}" style="margin-top:10px">Fjern alle haker</button>`;
    h+='</details>'});
  $('planBody').innerHTML=h}
$('planBody').addEventListener('change',e=>{const id=e.target.dataset&&e.target.dataset.pc;if(!id)return;if(e.target.checked)S.planChk[id]=1;else delete S.planChk[id];save()});
$('planBody').addEventListener('click',e=>{const j=e.target.closest('[data-pj]');if(j){const d=$('planBody').querySelectorAll('details.pd')[+j.dataset.pj];if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}return}
  const b=e.target.closest('[data-pa]');if(!b)return;const a=b.dataset.pa;
  if(a==='tour')$('bTour').click();else if(a==='str')openLog(3,20);else if(a==='log')openLog(1,30);
  else if(a==='reset'){const pre='s'+b.dataset.s+'b';for(const k of Object.keys(S.planChk))if(k.startsWith(pre))delete S.planChk[k];save();renderPlan();const d=$('planBody').querySelectorAll('details.pd')[+b.dataset.s+(S.plan.week?1:0)];if(d)d.open=true}});
function loadPlan(txt){let o;try{o=JSON.parse(String(txt).trim())}catch(e){toast('Fant ingen gyldig plan i teksten');return}
  if(!o||o.formkampPlan!==1){toast('Fant ingen gyldig plan i teksten');return}
  const p=normPlan(o);if(!p){toast('Planen er tom');return}
  const go=async()=>{if(S.plan&&!(await ask('Erstatte planen?','Den nye planen erstatter den du har nå.')))return;
    S.plan=p;S.planChk={};save();renderPlan();$('planIn').value='';toast('Planen er lagret på denne telefonen');$('plan').scrollIntoView({block:'start'})};go()}
$('planFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;if(f.size>200000){toast('Filen er for stor til å være en plan');return}const r=new FileReader();r.onload=()=>loadPlan(r.result);r.readAsText(f)});
$('planLoad').onclick=()=>loadPlan($('planIn').value);
$('planOff').onclick=async()=>{if(!(await ask('Fjerne planen?','Planen slettes fra denne telefonen. Treningsloggen og fremgangen din blir ikke rørt.')))return;S.plan=null;S.planChk={};save();renderPlan();toast('Planen er fjernet')};

/* ---------- jump menu ---------- */
$('jump').addEventListener('click',e=>{const b=e.target.closest('[data-j]');if(!b)return;const t=$(b.dataset.j);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})});
{const btns=[...$('jump').querySelectorAll('[data-j]')];let cur=null;
 const mark=()=>{const J=$('jump');document.body.classList.toggle('stuck',scrollY>0&&J.getBoundingClientRect().top<=(parseFloat(getComputedStyle(J).top)||0)+1);const y=110;let best=null;for(const b of btns){const t=$(b.dataset.j);if(!t||t.hidden)continue;if(t.getBoundingClientRect().top<=y)best=b}if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)best=btns[btns.length-1];best=best||btns[0];
   if(best!==cur){cur=best;for(const b of btns)b.setAttribute('aria-current',b===best);const w=$('jump').firstElementChild;const l=best.offsetLeft-16;if(l<w.scrollLeft||best.offsetLeft+best.offsetWidth>w.scrollLeft+w.clientWidth)w.scrollTo({left:Math.max(0,l),behavior:'smooth'})}};
 let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;mark()})},{passive:true});setTimeout(mark,200)}

/* ---------- backup ---------- */
$('bakCopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));toast('Fremgangen er kopiert. Lim den inn, og kopier noe annet etterpå så den ikke blir liggende på utklippstavlen.')}catch(e){$('bakIn').value=JSON.stringify(S);$('bakIn').select();toast('Kunne ikke kopiere. Teksten står i feltet, kopier den selv.')}};
$('bakLoad').onclick=async()=>{let o;try{o=JSON.parse($('bakIn').value.trim())}catch(e){toast('Teksten er ikke en gyldig sikkerhetskopi');return}
  if(!o||typeof o!=='object'||typeof o.xp!=='number'||!Array.isArray(o.log)){toast('Teksten er ikke en gyldig sikkerhetskopi');return}
  $('dSet').close();
  if(await ask('Erstatte fremgangen?',`Nivå ${level(o.xp).l}, ${o.coins||0} mynter og ${o.log.length} økter erstatter det som er lagret her nå.`)){S=norm(o);save();render();$('bakIn').value='';try{navigator.clipboard.writeText(' ').catch(()=>{})}catch(e){}toast('Fremgangen er hentet inn')}};
$('bakFile').onclick=()=>{const b=new Blob([JSON.stringify(S)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='formkamp-'+dkey()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};

/* ---------- GPS tour: positions stay in memory only, never stored or sent ---------- */
const TK='formkamp-tour';const MAXV={1:12,0:25,2:70,7:45};
let G=null,gWatch=null,gTick=null,gLast=null,gLock=null,gType=1;
function hav(a,b){const R=6371,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon);const h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
const fmt2=x=>x.toFixed(2).replace('.',',');
function gStore(){try{G?localStorage.setItem(TK,JSON.stringify({start:G.start,km:G.km,type:G.type})):localStorage.removeItem(TK)}catch(e){}}
function gDraw(){const run=!!G;$('gGo').textContent=run?'Stopp og logg':'Start';$('gGo').className=run?'btn':'btn-red';
  for(const b of $('gType').querySelectorAll('button')){b.setAttribute('aria-pressed',+b.dataset.t===(G?G.type:gType));b.disabled=run}
  const km=G?G.km:0,sec=G?Math.max(0,Math.round((Date.now()-G.start)/1000)):0;
  $('gKm').textContent=fmt2(km)+' km';$('gTime').textContent=Math.floor(sec/3600)?Math.floor(sec/3600)+':'+pad(Math.floor(sec%3600/60))+':'+pad(sec%60):Math.floor(sec/60)+':'+pad(sec%60);
  $('gPace').textContent=km>0.05&&sec>30?(km/(sec/3600)).toFixed(1).replace('.',',')+' km/t':'–';
  $('gState').textContent=run?'Tur pågår':'Klar for tur';$('gPocket').hidden=!run;
  if($('dPocket').open){$('pkKm').textContent=$('gKm').textContent;$('pkTime').textContent=$('gTime').textContent}}
/* lommemodus: svart skjerm, låses opp ved å holde inne i 2 sekunder */
const PK=2000;let pkT0=0,pkRaf=0;
function pkReset(){pkT0=0;cancelAnimationFrame(pkRaf);$('pkFg').style.strokeDashoffset=276.5;$('pkHint').textContent='Hold fingeren på skjermen i 2 sekunder for å låse opp'}
function pkOpen(){if(!G)return;pkReset();$('dPocket').showModal();gDraw()}
function pkStep(){if(!pkT0)return;const f=Math.min(1,(performance.now()-pkT0)/PK);$('pkFg').style.strokeDashoffset=276.5*(1-f);if(f>=1){pkReset();$('dPocket').close();return}pkRaf=requestAnimationFrame(pkStep)}
$('gPocket').onclick=pkOpen;
$('pkArea').addEventListener('pointerdown',e=>{e.preventDefault();pkT0=performance.now();$('pkHint').textContent='Hold …';pkRaf=requestAnimationFrame(pkStep)});
for(const ev of ['pointerup','pointercancel','pointerleave'])$('pkArea').addEventListener(ev,pkReset);
$('pkArea').addEventListener('contextmenu',e=>e.preventDefault());
$('dPocket').addEventListener('cancel',e=>e.preventDefault());
function gWake(){try{navigator.wakeLock?.request('screen').then(l=>gLock=l).catch(()=>{})}catch(e){}}
function gWatchStart(){if(!navigator.geolocation){$('gAcc').textContent='Denne enheten har ikke GPS i nettleseren.';return}
  gLast=null;
  gWatch=navigator.geolocation.watchPosition(p=>{if(!G)return;const c=p.coords,acc=c.accuracy;
    $('gAcc').textContent='GPS-nøyaktighet: ±'+Math.round(acc)+' m. Posisjonen lagres aldri.';
    if(acc>35)return;const pt={lat:c.latitude,lon:c.longitude,t:p.timestamp};
    if(!gLast){gLast=pt;return}
    const d=hav(gLast,pt),h=(pt.t-gLast.t)/3600000;
    if(d<Math.max(0.005,acc/1000*0.5))return;
    if(h>0&&d/h>MAXV[G.type]){gLast=pt;return}
    G.km+=d;gLast=pt;gStore();gDraw()},
  e=>{$('gAcc').textContent=e.code===1?'Du må gi Formkamp lov til å bruke posisjonen (Innstillinger → Personvern → Stedstjenester).':'Fant ikke GPS-signal ennå …'},
  {enableHighAccuracy:true,maximumAge:0,timeout:20000});
  clearInterval(gTick);gTick=setInterval(gDraw,1000);gWake()}
function gStop(){if($('dPocket').open)$('dPocket').close();if(gWatch!=null)navigator.geolocation.clearWatch(gWatch);gWatch=null;gLast=null;clearInterval(gTick);try{gLock?.release()}catch(e){}gLock=null}
$('bTour').onclick=()=>{gDraw();$('dTour').showModal()};
$('gType').onclick=e=>{const b=e.target.closest('button');if(!b||G)return;gType=+b.dataset.t;gDraw()};
$('gGo').onclick=()=>{
  if(!G){G={start:Date.now(),km:0,type:gType};gStore();gWatchStart();gDraw();return}
  const min=Math.round((Date.now()-G.start)/60000),km=Math.round(G.km*100)/100,type=G.type;
  gStop();G=null;gStore();$('dTour').close();
  if(min<1&&km<0.05){toast('Turen var for kort til å logges');return}
  openLog(type,Math.max(1,min),km)};
$('gCancel').onclick=async()=>{if(G){$('dTour').close();if(!(await ask('Avbryte turen?','Turen blir ikke logget.'))){$('dTour').showModal();return}gStop();G=null;gStore()}else $('dTour').close()};
$('dTour').addEventListener('cancel',e=>{e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(G&&document.visibilityState==='visible'){gLast=null;gWake()}});
function resumeTour(){let t=null;try{t=JSON.parse(localStorage.getItem(TK))}catch(e){}
  if(t&&t.start&&Date.now()-t.start<12*3600000){G={start:t.start,km:+t.km||0,type:+t.type||1};gWatchStart();gDraw();$('dTour').showModal();toast('Turen fortsetter')}else if(t){G=null;gStore()}}

$('bakWipe').onclick=async()=>{$('dSet').close();if(!(await ask('Slette alt?','All fremgang, alle økter, skritt, merker og belønninger slettes for godt.')))return;if(typeof G!=='undefined'&&G){gStop();G=null}try{localStorage.removeItem(LS);localStorage.removeItem('formkamp-tour')}catch(e){}S=fresh();render();toast('Alle data er slettet')};
/* ---------- storage ---------- */
function norm(o){const f=fresh();if(!o||typeof o!=='object'||Array.isArray(o))return f;
  const num=(v,lo,hi,def=0)=>{v=+v;return Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):def},str=(v,n)=>typeof v==='string'?v.slice(0,n):'',isD=k=>/^\d{4}-\d{2}-\d{2}$/.test(k),obj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
  const CIDS=new Set(CHAL.map(c=>c[0])),BIDS=new Set(BADGES.map(b=>b[0]));
  f.name=str(o.name,30);f.gentle=o.gentle===true;f.goal=Math.round(num(o.goal,30,1500,150));f.stepGoal=Math.round(num(o.stepGoal,1000,50000,8000));
  f.xp=Math.round(num(o.xp,0,1e8));f.coins=Math.round(num(o.coins,0,1e8));f.best=Math.round(num(o.best,0,1e5));f.redeemed=Math.round(num(o.redeemed,0,1e6));
  if(Array.isArray(o.log))f.log=o.log.slice(-800).filter(e=>e&&isD(e.d)).map(e=>{const x={t:Math.round(num(e.t,0,1e14)),d:e.d,type:str(e.type,40)||'Annet',min:Math.round(num(e.min,0,600)),int:num(e.int,0,3,1),xp:Math.round(num(e.xp,0,1e6)),c:Math.round(num(e.c,0,1e6))};if(+e.km>0)x.km=Math.round(num(e.km,0,500)*100)/100;if(+e.lv>0)x.lv=num(e.lv,1,2,1.5);return x});
  if(Array.isArray(o.rewards))f.rewards=o.rewards.slice(0,50).filter(r=>r&&str(r.name,60).trim()).map((r,i)=>({id:/^[\w-]{1,40}$/.test(r.id)?r.id:'r'+i+'x',name:str(r.name,60),cost:Math.round(num(r.cost,1,1e7,100)),n:Math.round(num(r.n,0,1e5))}));
  for(const[k,a]of Object.entries(obj(o.done)))if(isD(k)&&Array.isArray(a))f.done[k]=[...new Set(a.filter(x=>CIDS.has(x)))].slice(0,3);
  for(const[k,v]of Object.entries(obj(o.badges)))if(BIDS.has(k))f.badges[k]=num(v,1,1e14,1);
  for(const[k,v]of Object.entries(obj(o.bosses)))if(/^\d{4}-W\d{2}$/.test(k))f.bosses[k]=num(v,1,1e14,1);
  for(const k of Object.keys(obj(o.bonus)))if(/^[\w-]{1,40}$/.test(k))f.bonus[k]=1;
  f.plan=normPlan(o.plan);if(f.plan)for(const k of Object.keys(obj(o.planChk)))if(/^s\d{1,2}b\d{1,2}i\d{1,2}$/.test(k))f.planChk[k]=1;
  for(const[k,v]of Object.entries(obj(o.steps))){const n=Math.round(num(v,0,150000));if(isD(k)&&n>0)f.steps[k]=n}
  return f}
function readLocal(){try{const r=localStorage.getItem(LS);return r?JSON.parse(r):null}catch(e){return null}}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast('Kunne ikke lagre. Er lagringen full?')}}
function boot(){S=norm(readLocal());mode='lokal';ready=true;render();
  try{navigator.storage?.persist?.()}catch(e){}
  if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let done=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||done||(typeof G!=='undefined'&&G)||document.querySelector('dialog[open]'))return;done=true;location.reload()});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{try{r.update()}catch(e){}}).catch(()=>{})}
  resumeTour()}
boot();
$('scUrl')&&($('scUrl').textContent='');
function parseSteps(h){
  h=String(h||'').trim();
  if(/^[\d\s.,\u00a0\u202f]{1,12}$/.test(h)){const n=Math.round(+h.replace(/[\s\u00a0\u202f]/g,'').replace(/[.,]0+$/,'').replace(/\D/g,''));return n>0&&n<=150000?{n,d:dkey(),plain:true}:null}
  const i=h.indexOf('skritt');if(i<0)return null;h=h.slice(i+6);
  const m=/^(.+?)(?:d(\d{8}))?$/.exec(h);if(!m)return null;
  const n=Math.round(+m[1].replace(/[.,]0+$/,'').replace(/\D/g,''));if(!(n>0)||n>150000)return null;
  let d=dkey();if(m[2]){const k=m[2].slice(0,4)+'-'+m[2].slice(4,6)+'-'+m[2].slice(6);if(!isNaN(parseD(k))&&k<=dkey())d=k}
  return{n,d}}
// Distanse fra Helse: «4,32», «4,32 km», «4 320 m» eller «2,7 mi». Bare tall med 1–2 desimaler regnes som km.
function parseDist(t){const s=String(t||'').trim().toLowerCase().replace(/[\u00a0\u202f]/g,' ');
  const m=/^(\d[\d ]{0,6}(?:[.,]\d{1,4})?)\s*(km|kilometer|m|meter|mi|miles?)?$/.exec(s);if(!m)return null;
  const raw=m[1].replace(/ /g,'');if(!m[2]&&!/^\d{1,2}[.,]\d{1,2}$/.test(raw))return null;
  let v=+raw.replace(',','.');if(!Number.isFinite(v))return null;
  if(m[2]==='m'||m[2]==='meter')v/=1000;else if(m[2]&&m[2].startsWith('mi'))v*=1.609344;
  return v>0&&v<=100?Math.round(v*100)/100:null}
async function applyDist(km){const k=dkey();
  const logged=Math.round(S.log.filter(e=>e.d===k&&e.type==='Gåtur').reduce((a,e)=>a+(e.km||0),0)*100)/100;
  const rest=Math.round((km-logged)*100)/100;
  if(rest<0.05){toast(`Helse viser ${fmt2(km)} km i dag, og du har allerede logget ${fmt2(logged)} km gåtur`);return}
  if(!(await ask('Logge gåtur?',`Helse viser ${fmt2(km)} km gått i dag${logged?`, og ${fmt2(logged)} km er allerede logget`:''}. Vil du logge ${fmt2(rest)} km som gåtur? Sjekk minuttene før du lagrer.`)))return;
  openLog(1,Math.max(5,Math.round(rest*12/5)*5),rest)}
function applySteps(r){const go=()=>{if(!ready){setTimeout(go,400);return}
    $('skritt').scrollIntoView({block:'start'});$('stDate').value=r.d;
    const cur=S.steps[r.d]||0;
    if(r.n>cur)setSteps(r.d,r.n);else toast(r.n===cur?'Skrittene er allerede oppdatert':'Du har allerede '+cur.toLocaleString('nb-NO')+' skritt denne dagen')};go()}
$('stPaste').onclick=async()=>{let t='';try{t=await navigator.clipboard.readText()}catch(e){toast('Fikk ikke lese utklippstavlen. Trykk «Lim inn» når iPhonen spør.');return}
  const dkm=parseDist(t);if(dkm!=null){try{navigator.clipboard.writeText(' ').catch(()=>{})}catch(e){}applyDist(dkm);return}
  const r=parseSteps(t);if(!r){toast('Fant verken skritt eller distanse fra snarveien på utklippstavlen');return}try{navigator.clipboard.writeText(' ').catch(()=>{})}catch(e){}
  if(r.plain&&!(await ask('Lagre skritt?',`${r.n.toLocaleString('nb-NO')} skritt for i dag.`)))return;applySteps(r)};
function toSteps(){if(location.hash!=='#skritt')return;$('skritt').scrollIntoView({block:'start'});try{$('stIn').focus({preventScroll:true})}catch(e){}}
addEventListener('hashchange',toSteps);setTimeout(toSteps,300);
}
