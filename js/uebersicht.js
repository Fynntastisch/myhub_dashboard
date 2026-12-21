/* uebersicht.js – Übersichtsseite: Begrüßung, Aufgaben, Termine, Statistik, News, Gewohnheiten, Fokus-Timer, modulares Layout */
function tick(){const n=new Date(),h=n.getHours();
 $("clock").textContent=n.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
 $("date").textContent=n.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 $("greet").textContent=(h<11?"Guten Morgen":h<18?"Guten Tag":"Guten Abend")+(S.name?", "+S.name:"")+" ✦"}
setInterval(tick,1000);tick();

function progress(){const n=new Date(),y=n.getFullYear(),a=new Date(y,0,1),e=new Date(y+1,0,1);
 const p=(n-a)/(e-a),left=Math.ceil((e-n)/864e5);
 $("yr").style.strokeDashoffset=314*(1-p);$("yrt").textContent=Math.round(p*100)+"%";$("yrs").textContent="Noch "+left+" Tage in "+y;
 const d=(n.getDay()+6)%7,w=(d+(n.getHours()*60+n.getMinutes())/1440)/7;
 $("s4").textContent=Math.round(w*100)+"%";$("b4").style.width=w*100+"%";fest()}
/* Nächster Feiertag / nächstes Fest (Feiertage in NRW plus beliebte Feste) */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return new Date(y,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1)}
function holidays(y){const E=easter(y),o=n=>new Date(y,E.getMonth(),E.getDate()+n),D=(m,d)=>new Date(y,m-1,d);
 return[["🎆","Neujahr",D(1,1)],["🎭","Rosenmontag",o(-48)],["💝","Valentinstag",D(2,14)],["✝️","Karfreitag",o(-2)],["🐣","Ostersonntag",o(0)],["🐰","Ostermontag",o(1)],["🛠️","Tag der Arbeit",D(5,1)],["☁️","Christi Himmelfahrt",o(39)],["🕊️","Pfingstsonntag",o(49)],["🕊️","Pfingstmontag",o(50)],["⛪","Fronleichnam",o(60)],["🇩🇪","Tag der Deutschen Einheit",D(10,3)],["🎃","Halloween",D(10,31)],["🕯️","Allerheiligen",D(11,1)],["🎅","Nikolaus",D(12,6)],["🎄","Heiligabend",D(12,24)],["🎁","1. Weihnachtstag",D(12,25)],["🎁","2. Weihnachtstag",D(12,26)],["🥂","Silvester",D(12,31)]]}
function fest(){const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),y=n.getFullYear();
 const L=[...holidays(y),...holidays(y+1)].filter(x=>x[2]>=t).sort((a,b)=>a[2]-b[2]);if(!L.length)return;
 const dl=x=>Math.round((x[2]-t)/864e5),fd=x=>x[2].toLocaleDateString("de-DE",{weekday:"short",day:"2-digit",month:"2-digit"}),f=L[0],d=dl(f);
 $("fe").innerHTML=`<div class="big">${d===0?"Heute!":d===1?"Morgen":d}</div><small>${d>1?"Tage bis ":""}${f[0]} ${f[1]} · ${fd(f)}</small>`+L.slice(1,3).map(x=>`<div class="fe2"><span>${x[0]} ${x[1]}</span><span>in ${dl(x)} Tg.</span></div>`).join("")}
progress();setInterval(progress,60000);

function tasks(){
 const PRC=["#9ca3af","#facc15","#f87171"],t0=ymd(new Date());
 $("tl").innerHTML=S.tasks.map((t,i)=>({...t,i})).sort((a,b)=>(a.done-b.done)||((b.pr??1)-(a.pr??1))||((a.d||"9").localeCompare(b.d||"9"))).map(t=>`<li class="row ${t.done?"done":""}"><input type="checkbox" ${t.done?"checked":""} data-change="tg(${t.i})"><span>${esc(t.t)}</span><span style="flex:none;color:${PRC[t.pr??1]}" title="Priorität">●</span>${t.d?`<small class="muted" style="${t.d<t0&&!t.done?"color:#f87171":""}">${dl(daysTo(t.d))}</small>`:""}${t.rep?'<small title="wiederkehrend">🔁</small>':""}<button class="x" data-click="tfi(${t.i})" title="Anhänge (Screenshots, Dateien)">📎${t.files&&t.files.length?t.files.length:""}</button><button class="x e" data-click="te(${t.i})" title="Bearbeiten">✎</button><button class="x" data-click="td(${t.i})">×</button></li>`).join("")||'<p class="muted">Keine Aufgaben – genieß den Tag.</p>';
 const d=S.tasks.filter(t=>t.done).length,n=S.tasks.length;
 $("s1").textContent=d+"/"+n;$("b1").style.width=(n?d/n*100:0)+"%";$("s2").textContent=n-d;
 $("s3").textContent=S.projects.length;$("s3s").textContent=S.projects.filter(p=>{const t=p.tasks||[];return !t.length||t.some(x=>x.st!==2)}).length+" aktiv";ptasks()}
window.tg=i=>{const t=S.tasks[i];if(!t.done){logDone(t.t);if(t.rep)t.d=nextDue(t);else t.done=true}else{t.done=false;unlog(t.t)}save();tasks()};
window.te=i=>{const t=S.tasks[i];editItem("Aufgabe bearbeiten",[{k:"t",label:"Titel",req:1},{k:"pr",label:"Priorität",type:"select",opts:[[0,"Niedrig"],[1,"Mittel"],[2,"Hoch"]]},{k:"d",label:"Fällig am",type:"date"},{k:"rep",label:"Wiederholung",type:"select",opts:[["","einmalig"],["d","täglich"],["w","wöchentlich"],["m","monatlich"]]}],{t:t.t,pr:t.pr??1,d:t.d||"",rep:t.rep||""},v=>{Object.assign(t,{t:v.t,pr:+v.pr,d:v.d,rep:v.rep});save();tasks()})};
window.td=i=>{Files.purge(S.tasks[i]);S.tasks.splice(i,1);save();tasks()};
window.tfi=i=>{const t=S.tasks[i];if(t)Files.open(t,"Anhänge · "+t.t,tasks)};
$("tadd").onclick=()=>{const v=$("tin").value.trim();if(!v)return;S.tasks.push({t:v,done:false,pr:+$("tpr").value,d:$("tdd").value,rep:$("trp").value});$("tin").value=$("tdd").value="";$("trp").value="";save();tasks()};
$("tin").onkeydown=e=>{if(e.key==="Enter")$("tadd").click()};


function events(){
 const t=ymd(new Date());
 S.events.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));
 const row=e=>`<div class="ev"><b>${new Date(e.d).toLocaleDateString("de-DE",{day:"2-digit",month:"short"})} ${esc(e.t||"")}</b><span>${esc(e.title)}</span></div>`;
 window._loc=S.events.filter(e=>e.d>=t).slice(0,5).map(row).join("");renderEv()}
function renderEv(){$("evl").innerHTML=(window._g||"")+(window._loc||"")||'<p class="muted">Keine anstehenden Termine.</p>'}
async function gcal(){
 if(!S.cal||!S.key)return;
 try{const r=await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(S.cal)}/events?key=${encodeURIComponent(S.key||"")}&timeMin=${new Date().toISOString()}&singleEvents=true&orderBy=startTime&maxResults=5`);
  const j=await r.json();window._g=(j.items||[]).map(e=>{const s=e.start.dateTime||e.start.date;const d=new Date(s);
   return `<div class="ev"><b>${d.toLocaleDateString("de-DE",{day:"2-digit",month:"short"})} ${e.start.dateTime?d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):""}</b><span>${esc(e.summary||"")}</span></div>`}).join("");renderEv()}catch(e){}}

const FEEDS={Welt:"https://www.tagesschau.de/index~rss2.xml",Technik:"https://www.heise.de/rss/heise-atom.xml",
"Autos & Motorräder":"https://news.google.com/rss/search?q="+encodeURIComponent("Auto OR Motorrad")+"&hl=de&gl=DE&ceid=DE:de",
Gaming:"https://news.google.com/rss/search?q="+encodeURIComponent("Gaming OR Videospiele")+"&hl=de&gl=DE&ceid=DE:de",
"Aktien & Finanzen":"https://news.google.com/rss/search?q="+encodeURIComponent("Aktien OR Börse OR DAX OR Finanzen")+"&hl=de&gl=DE&ceid=DE:de"};
let ntab=Object.keys(FEEDS)[0];const ncache={};window.nts=t=>{ntab=t;news()};
const ago=d=>{const m=Math.max(0,(Date.now()-new Date(d.replace(" ","T")+"Z"))/6e4);return m<60?"vor "+Math.round(m)+" Min.":m<1440?"vor "+Math.round(m/60)+" Std.":"vor "+Math.round(m/1440)+" Tg."};
function ntabs(){$("ntabs").innerHTML=Object.keys(FEEDS).map(k=>`<button class="${k===ntab?"on":""}" data-click="nts(this.textContent)">${esc(k)}</button>`).join("")}
async function news(){ntabs();const box=$("news");
 try{if(!ncache[ntab]){box.textContent="Lade …";const r=await fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(FEEDS[ntab]));const j=await r.json();if(!j.items)throw 0;ncache[ntab]=j.items.slice(0,8)}
  box.innerHTML=ncache[ntab].map(i=>{let t=i.title,src=(i.author||"").trim();const k=t.lastIndexOf(" - ");if(k>0&&!src){src=t.slice(k+3);t=t.slice(0,k)}
   const img=i.thumbnail||(i.enclosure&&i.enclosure.link&&/\.(jpe?g|png|webp)/i.test(i.enclosure.link)?i.enclosure.link:"");
   return `<a class="nt" href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener noreferrer"><div class="im" ${img?`style="background-image:url('${esc(cssUrl(img))}')"`:""}></div><div class="tx"><b>${esc(t)}</b><small>${esc(src||ntab)} · ${ago(i.pubDate)}</small></div></a>`}).join("")}
 catch(e){box.textContent="Nachrichten konnten nicht geladen werden."}}

/* Layout (Verschieben, Größe, Ausblenden): siehe js/layout.js */

/* ---------- Gewohnheiten ---------- */
function habits(){const t=ymd(new Date()),days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return ymd(d)});
 $("hl").innerHTML=S.habits.map((h,i)=>{let st=0,d=new Date();if(!h.log[t])d.setDate(d.getDate()-1);while(h.log[ymd(d)]){st++;d.setDate(d.getDate()-1)}
  return `<li class="row"><span>${esc(h.n)}</span><div>${days.map(x=>`<i class="dot ${h.log[x]?"on":""} ${x===t?"t":""}" data-click="hg(${i},'${x}')"></i>`).join("")}</div><small class="muted" style="min-width:34px;text-align:right">🔥${st}</small><button class="x e" data-click="hr(${i})" title="Umbenennen">✎</button><button class="x" data-click="hd(${i})">×</button></li>`}).join("")||'<p class="muted">Lege deine erste Gewohnheit an.</p>'}
window.hg=(i,d)=>{const l=S.habits[i].log;l[d]?delete l[d]:l[d]=1;save();habits()};
window.hr=i=>{const h=S.habits[i];editItem("Gewohnheit umbenennen",[{k:"n",label:"Name",req:1}],{n:h.n},v=>{h.n=v.n;save();habits()})};
window.hd=i=>{S.habits.splice(i,1);save();habits()};
$("hadd").onclick=()=>{const v=$("hin").value.trim();if(!v)return;S.habits.push({n:v,log:{}});$("hin").value="";save();habits()};
$("hin").onkeydown=e=>{if(e.key==="Enter")$("hadd").click()};

/* ---------- Fokus-Timer ---------- */
let left=1500,tm=null;const fmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
function fc(){const t=ymd(new Date());if(S.focus.d!==t)S.focus={d:t,n:0};$("fc").textContent=S.focus.n+" Fokus-Runden heute"}
$("fs").onclick=()=>{if(tm){clearInterval(tm);tm=null;$("fs").textContent="Weiter";return}
 $("fs").textContent="Pause";tm=setInterval(()=>{left--;$("ft").textContent=fmt(left);
  if(left<=0){clearInterval(tm);tm=null;left=1500;fc();S.focus.n++;save();fc();$("ft").textContent="Fertig ✓";$("fs").textContent="Start"}},1000)};
$("fr").onclick=()=>{clearInterval(tm);tm=null;left=1500;$("ft").textContent="25:00";$("fs").textContent="Start"};

onRender(()=>{
 tick();progress();tasks();events();gcal();habits();fc();school();due();today();weather();health()});
news();

/* ---------- Schule ---------- */
function school(){const n=new Date(),d=(n.getDay()+6)%7,m=n.getHours()*60+n.getMinutes();
 if(d>4){$("sc").innerHTML='<p class="muted">Wochenende – kein Unterricht 🎉</p>';return}
 const T=(S.ttTimes&&S.ttTimes.length?S.ttTimes:DEFT).map(t=>{const p=String(t).match(/(\d+):(\d+)\s*-\s*(\d+):(\d+)/);return p?[+p[1]*60+ +p[2],+p[3]*60+ +p[4],p[3]+":"+p[4],p[1]+":"+p[2]]:null});
 const sub=r=>(S.tt[r+"-"+d]||"").trim();let cur=-1,nxt=-1;
 for(let r=0;r<T.length;r++){if(!T[r]||!sub(r))continue;if(m>=T[r][0]&&m<T[r][1])cur=r;if(T[r][0]>m&&nxt<0)nxt=r}
 let o=cur>=0?`<div class="ev"><b>Jetzt</b><span>${esc(sub(cur))} bis ${T[cur][2]}</span></div>`:'<div class="ev"><b>Jetzt</b><span class="muted">Gerade kein Unterricht</span></div>';
 o+=nxt>=0?`<div class="ev"><b>Danach</b><span>${esc(sub(nxt))} um ${T[nxt][3]}</span></div>`:'<div class="ev"><b>Danach</b><span class="muted">Heute nichts mehr ✓</span></div>';
 $("sc").innerHTML=o}
setInterval(school,60000);
function due(){const hw=(S.hw||[]).filter(h=>!h.done).sort((a,b)=>(a.d||"9").localeCompare(b.d||"9")).slice(0,4);
 const ex=(S.exams||[]).filter(e=>daysTo(e.d)>=0).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,3);
 $("du").innerHTML=ex.map(e=>`<div class="ev"><b>Klausur</b><span>${esc(e.s)} – ${dl(daysTo(e.d))}</span></div>`).join("")+
  hw.map(h=>`<div class="ev"><b>Aufgabe</b><span>${esc(h.s)}: ${esc(h.t)}${h.d?" – "+dl(daysTo(h.d)):""}</span></div>`).join("")||'<p class="muted">Nichts Anstehendes 🎉</p>'}

/* ---------- Heute geplant (aus dem Planer) ---------- */
function today(){const t=ymd(new Date()),n=new Date(),now=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");
 const L=(S.blocks||[]).filter(b=>b.d===t).sort((a,b)=>a.s.localeCompare(b.s));
 $("pl2").innerHTML=L.map(b=>`<div class="ev" style="${b.s<=now&&now<b.e?"background:rgba(var(--pr),.15);border-radius:10px;padding-left:8px":""}${b.done?";opacity:.5":""}"><b>${b.s}–${b.e}</b><span>${esc(b.t)}</span></div>`).join("")||'<p class="muted">Heute noch nichts geplant – im Planer Zeitblöcke anlegen.</p>'}
setInterval(today,60000);

/* ---------- Wetter (Open-Meteo, ohne Schlüssel) ---------- */
const WC={0:["☀️","Klar"],1:["🌤️","Überwiegend klar"],2:["⛅","Teils bewölkt"],3:["☁️","Bedeckt"],45:["🌫️","Nebel"],51:["🌦️","Nieselregen"],61:["🌧️","Regen"],71:["🌨️","Schnee"],80:["🌦️","Schauer"],95:["⛈️","Gewitter"]};
const wic=c=>WC[c]||(c>=95?WC[95]:c>=80?WC[80]:c>=71?WC[71]:c>=61?WC[61]:c>=51?WC[51]:c>=45?WC[45]:WC[3]);
async function weather(){const city=(S.city||"Hennef").trim(),box=$("wx");
 try{let g=S.geo;if(!g||g.city!==city){const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(city)+"&count=1&language=de");const j=await r.json();if(!j.results)throw 0;g={city,lat:j.results[0].latitude,lon:j.results[0].longitude,name:j.results[0].name};S.geo=g;save()}
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g.lat}&longitude=${g.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`);
  const j=await r.json(),c=j.current,d=j.daily;
  box.innerHTML=`<div class="wx"><div style="font-size:2.8rem">${wic(c.weather_code)[0]}</div><div><div class="big" style="font-size:2rem">${Math.round(c.temperature_2m)}°</div><div class="muted">${wic(c.weather_code)[1]} · ${esc(g.name||city)} · Wind ${Math.round(c.wind_speed_10m)} km/h</div></div></div><div class="wxd">${d.time.map((t,i)=>`<div><b>${i?new Date(t+"T00:00:00").toLocaleDateString("de-DE",{weekday:"short"}):"Heute"}</b><div style="font-size:1.3rem">${wic(d.weather_code[i])[0]}</div>${Math.round(d.temperature_2m_max[i])}° / ${Math.round(d.temperature_2m_min[i])}°<div class="muted">💧${d.precipitation_probability_max[i]??0}%</div></div>`).join("")}</div>`}
 catch(e){box.innerHTML='<p class="muted">Wetter konnte nicht geladen werden. Ort in den Einstellungen prüfen.</p>'}}
setInterval(weather,1800000);

/* ---------- Projektaufgaben in der Aufgabenliste (fällig in 7 Tagen oder überfällig) ---------- */
function ptasks(){const lim=addD(ymd(new Date()),7),t0=ymd(new Date()),L=[],PRC=["#9ca3af","#facc15","#f87171"];
 (S.projects||[]).forEach((p,pi)=>(p.tasks||[]).forEach((x,ti)=>{if(x.st!==2&&x.d&&x.d<=lim)L.push({p:p.n,x,pi,ti})}));
 L.sort((a,b)=>a.x.d.localeCompare(b.x.d));
 $("tpj").innerHTML=L.length?'<h3 style="margin:18px 0 4px">Aus Projekten</h3><ul>'+L.slice(0,6).map(o=>`<li class="row"><input type="checkbox" data-change="ptg(${o.pi},${o.ti})"><span>${esc(o.x.t)} <small class="muted">· ${esc(o.p)}</small></span><span style="flex:none;color:${PRC[o.x.pr??1]}" title="Priorität">●</span><small class="muted" style="${o.x.d<t0?"color:#f87171":""}">${dl(daysTo(o.x.d))}</small></li>`).join("")+'</ul>':""}
window.ptg=(pi,ti)=>{const x=S.projects[pi].tasks[ti];if(x.st===2){x.st=0;unlog(x.t)}else{x.st=2;logDone(x.t)}save();tasks()};

/* ---------- Gesundheit heute (Stimmung und Wasser) ---------- */
const hday=()=>((S.health||{})[ymd(new Date())])||{};
function health(){const h=hday();
 $("hw2").innerHTML=`<div class="emo" style="margin-bottom:14px">${["😞","🙁","😐","🙂","😄"].map((e,i)=>`<button class="${h.mood===i+1?"on":""}" data-click="hmo(${i+1})">${e}</button>`).join("")}</div><div class="hb" style="margin:0"><span style="width:auto">💧</span><div class="bar"><i style="width:${Math.min(100,wml(h)/WGOAL()*100)}%"></i></div><button class="btn" style="padding:3px 11px" data-click="hwa2(-1)">−</button><b style="min-width:64px;text-align:center">${fmtW(wml(h))}</b><button class="btn" style="padding:3px 11px" data-click="hwa2(1)">+</button></div><p class="muted" style="margin-top:8px">Ziel: ${fmtW(WGOAL())} · ± = 1 Glas (${WGL()} ml)</p>`}
function hup(k,v){const t=ymd(new Date());S.health=S.health||{};const h=(S.health[t]=S.health[t]||{});if(v===undefined)delete h[k];else h[k]=v;hfill(h);if(!Object.keys(h).length)delete S.health[t];save();health()}
window.hmo=v=>hup("mood",hday().mood===v?undefined:v);
window.hwa2=d=>{const t=ymd(new Date());S.health=S.health||{};const h=(S.health[t]=S.health[t]||{});const n=Math.max(0,wml(h)+d*WGL());delete h.water;if(n>0)h.wml=n;else delete h.wml;hfill(h);if(!Object.keys(h).length)delete S.health[t];save();health()};
