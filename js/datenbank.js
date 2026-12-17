/* datenbank.js – Übersicht über die Datenbank (Supabase-Tabelle user_data) und alle gespeicherten Daten */
const AREAS=[["tasks","✅","Aufgaben"],["projects","▣","Projekte"],["events","📅","Termine"],["pages","📄","Notizseiten"],["folders","📁","Notiz-Ordner"],["inbox","💡","Ideen-Inbox"],["hw","📚","Hausaufgaben"],["exams","📝","Klausuren"],["grades","🎓","Noten"],["cards","🃏","Karteikarten"],["tt","❖","Stundenplan"],["ttTimes","🕗","Stundenplan-Zeiten"],["blocks","⏱","Zeitblöcke"],["reviews","🗓","Wochenrückblicke"],["marks","🔗","Lesezeichen"],["watch","🎬","Watchlist"],["habits","🔁","Gewohnheiten"],["health","♥","Gesundheitstage"],["fin","€","Buchungen"],["goals","🎯","Sparziele"],["subs","↻","Abos"],["log","📋","Protokoll"]];
const KNOWN=AREAS.map(a=>a[0]);
let cloud={mode:"local"},sel="tasks";
const bytes=v=>v===undefined?0:new Blob([JSON.stringify(v)]).size;
const fmtB=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1).replace(".",",")+" KB":(n/1048576).toFixed(2).replace(".",",")+" MB";
const cnt=v=>Array.isArray(v)?v.length:v&&typeof v==="object"?Object.keys(v).length:(v===undefined||v===null||v==="")?0:1;
const eq=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
 const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>eq(a[k],b[k]))};
const fdt=d=>new Date(d).toLocaleString("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
const rowH=(l,v)=>`<div class="dbr"><span>${l}</span><b>${v}</b></div>`;
const dot=c=>`<i class="dst" style="background:${c}"></i>`;
const host=()=>{try{return new URL(SUPA_URL).host}catch(e){return "–"}};

async function load(){
 cloud={mode:cloudOn?"cloud":"local"};
 if(cloudOn&&sb&&uid){const t0=performance.now();
  try{const{data,error}=await sb.from("user_data").select("data,updated_at").eq("user_id",uid).maybeSingle();
   cloud.ms=Math.round(performance.now()-t0);if(error)throw error;cloud.ok=true;cloud.row=data;
   try{const u=await sb.auth.getUser();cloud.email=(u.data&&u.data.user&&u.data.user.email)||""}catch(e){}}
  catch(e){cloud.ok=false;cloud.err=e.message||String(e)}}
 draw()}

function draw(){
 const L=JSON.parse(JSON.stringify(cloudData())),total=bytes(L),keys=Object.keys(L);
 /* Verbindung */
 let st;
 if(cloud.mode!=="cloud")st=dot("#fbbf24")+"Nur lokal (nicht angemeldet)";
 else if(cloud.ok===false)st=dot("#f87171")+"Fehler";
 else st=dot("#4ade80")+"Verbunden";
 $("dbst").innerHTML=rowH("Status",st)+rowH("Projekt",host())+rowH("Tabelle","user_data")+rowH("Konto",esc(cloud.email||"–"))+rowH("Antwortzeit",cloud.ms!=null?cloud.ms+" ms":"–")+(cloud.err?`<p class="muted" style="margin-top:8px;color:#f87171">${esc(cloud.err)}</p>`:"");
 $("dbsub").textContent=cloud.mode==="cloud"?"Supabase · "+host()+" · Tabelle user_data":"Lokaler Modus · Daten nur in diesem Browser";
 /* Synchronisation */
 const C=cloud.row&&cloud.row.data;let sy="";
 if(cloud.mode!=="cloud")sy='<p class="muted">Ohne Anmeldung werden die Daten nur im Browser gespeichert (localStorage).</p>';
 else if(cloud.ok&&C){const same=eq(L,C),diff=[...new Set([...Object.keys(L),...Object.keys(C)])].filter(k=>!eq(L[k],C[k]));
  sy=rowH("Stand",same?dot("#4ade80")+"Lokal = Cloud":dot("#fbbf24")+"Unterschiede")+rowH("Cloud zuletzt",cloud.row.updated_at?fdt(cloud.row.updated_at):"–")+rowH("Größe Cloud",fmtB(bytes(C)))+rowH("Größe lokal",fmtB(total))+
   (same?"":`<p class="muted" style="margin-top:8px">Unterschiede in: ${diff.map(k=>"<code>"+esc(k)+"</code>").join(", ")}</p>`)+
   `<div class="add" style="margin:12px 0 0"><button class="btn" id="dbup">⬆ Lokal → Cloud</button><button class="btn" id="dbdn" style="background:rgba(255,255,255,.1);box-shadow:none">⬇ Cloud → Lokal</button></div><p class="muted" id="dbmsg" style="margin-top:8px"></p>`}
 else if(cloud.ok)sy='<p class="muted">In der Cloud ist noch kein Stand gespeichert.</p><div class="add" style="margin:12px 0 0"><button class="btn" id="dbup">⬆ Lokal → Cloud</button></div><p class="muted" id="dbmsg" style="margin-top:8px"></p>';
 else sy='<p class="muted">Cloud-Stand konnte nicht gelesen werden.</p>';
 $("dbsy").innerHTML=sy;
 /* Datenbereiche */
 const rows=AREAS.map(([k,ic,t])=>({k,ic,t,n:cnt(L[k]),b:bytes(L[k]),x:k==="projects"?" (+ "+(L.projects||[]).reduce((s,p)=>s+((p&&p.tasks)||[]).length,0)+" Aufgaben)":""}));
 const oth=keys.filter(k=>!KNOWN.includes(k));rows.push({k:"",ic:"⚙",t:"Einstellungen & Layout",n:oth.length,b:oth.reduce((s,k)=>s+bytes(L[k]),0),x:""});
 const mx=Math.max(1,...rows.map(r=>r.b));
 $("dbtb").innerHTML=rows.map(r=>`<tr ${r.k?`data-k="${r.k}"`:""} ${r.k===sel?'style="background:rgba(var(--pr),.12)"':""}><td>${r.ic} ${r.t}</td><td class="n">${r.n}${r.x}</td><td class="n">${fmtB(r.b)}</td><td><div class="dbb"><i style="width:${Math.max(r.b?3:0,r.b/mx*100)}%"></i></div></td></tr>`).join("");
 /* Speicher */
 const top=[...rows].sort((a,b)=>b.b-a.b)[0],entries=rows.reduce((s,r)=>s+(r.k?r.n:0),0);
 $("dbsp").innerHTML=rowH("Gesamtgröße",fmtB(total))+rowH("Einträge",entries)+rowH("Bereiche",keys.length)+(top&&top.b?rowH("Größter Bereich",esc(top.t)+" · "+fmtB(top.b)):"")+`<div class="dbb" style="margin-top:12px"><i style="width:${Math.max(1,total/(500*1048576)*100)}%"></i></div><p class="muted" style="margin-top:6px">${(total/(500*1048576)*100).toFixed(3).replace(".",",")} % des kostenlosen Supabase-Speichers (500 MB)</p>`;
 /* Aktivität */
 const lg=(L.log||[]).slice(-12).reverse();
 $("dbac").innerHTML=lg.length?lg.map(x=>`<div class="dbr"><span>✓ ${esc(x.t)}</span><b style="font-weight:400;color:var(--mut)">${esc(String(x.d||"").slice(8)+"."+String(x.d||"").slice(5,7)+".")}</b></div>`).join(""):'<p class="muted">Noch keine erledigten Aufgaben im Protokoll.</p>';
 /* Rohdaten */
 const so=$("dbsel");so.innerHTML=keys.sort().map(k=>`<option value="${esc(k)}" ${k===sel?"selected":""}>${esc(k)}</option>`).join("");
 raw(L)}
function raw(L){L=L||JSON.parse(JSON.stringify(cloudData()));if(!(sel in L))sel=Object.keys(L)[0];
 let v=L[sel];if(sel==="key"&&v)v="••••••••";
 const t=JSON.stringify(v,null,2)||"";
 $("dbrm").textContent=`${sel} · ${Array.isArray(L[sel])?"Liste":typeof L[sel]==="object"&&L[sel]?"Objekt":typeof L[sel]} · ${cnt(L[sel])} ${cnt(L[sel])===1?"Eintrag":"Einträge"} · ${fmtB(bytes(L[sel]))}`;
 $("dbpre").textContent=t.length>30000?t.slice(0,30000)+"\n… (gekürzt, "+t.length+" Zeichen)":t}

$("dbref").onclick=load;
$("dbsel").onchange=()=>{sel=$("dbsel").value;draw()};
$("dbcp").onclick=async()=>{try{await navigator.clipboard.writeText($("dbpre").textContent);$("dbcp").textContent="Kopiert ✓";setTimeout(()=>$("dbcp").textContent="Kopieren",1500)}catch(e){}};
$("dbtb").onclick=e=>{const r=e.target.closest("tr[data-k]");if(r){sel=r.dataset.k;draw()}};
document.addEventListener("click",async e=>{
 const msg=t=>{const m=$("dbmsg");if(m)m.textContent=t};
 if(e.target.closest("#dbup")){msg("Speichere …");
  const r=await sb.from("user_data").upsert({user_id:uid,data:cloudData(),updated_at:new Date().toISOString()}).select("updated_at");
  if(r.error)return msg("Fehler: "+r.error.message);if(r.data&&r.data[0])cloudTs=r.data[0].updated_at;await load();msg("Gespeichert ✓")}
 if(e.target.closest("#dbdn")){if(!cloud.row||!cloud.row.data)return;
  if(!confirm("Den lokalen Stand mit dem Cloud-Stand überschreiben? Lokale Änderungen, die nicht in der Cloud sind, gehen verloren."))return;
  S={...S,...cloud.row.data};cloudTs=cloud.row.updated_at||cloudTs;try{localStorage.setItem("hub",JSON.stringify(S))}catch(x){}renderAll();msg("Aus der Cloud geladen ✓")}});
onRender(load);
/* Die Cloud-Verbindung steht erst kurz nach dem ersten Rendern: einmal nachladen */
{let n=0;const iv=setInterval(()=>{if(cloudOn){clearInterval(iv);load()}else if(++n>40)clearInterval(iv)},250)}
