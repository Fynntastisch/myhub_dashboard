/* finanzen.js – Karte & digital, Bargeld und Gesamtübersicht. Der Bestand wird Monat für Monat weitergerechnet (Übertrag). */
S.fin=S.fin||[];S.goals=S.goals||[];S.subs=S.subs||[];S.finStart=S.finStart||{card:0,cash:0};S.finAnchor=S.finAnchor||{};
let tab="card",mo=ymd(new Date()).slice(0,7);
const NAME={card:"Karte & digital",cash:"Bargeld"},WS=["card","cash"];
const eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"});
const num=v=>parseFloat(String(v).replace(",","."));
const CO=["Essen","Freizeit","Mobilität","Shopping","Schule","Abos","Sonstiges"],CI=["Taschengeld","Gehalt","Geschenk","Sonstiges"];
const addMo=(m,n)=>{const d=new Date(m+"-01T00:00:00");d.setMonth(d.getMonth()+n);return ymd(d).slice(0,7)};
const mlab=m=>new Date(m+"-01T00:00:00").toLocaleDateString("de-DE",{month:"long",year:"numeric"});
const mshort=m=>new Date(m+"-01T00:00:00").toLocaleDateString("de-DE",{month:"short"});

/* Rechenkern: u = Umbuchung (zählt im Bestand, aber nicht als Einnahme/Ausgabe) */
const wl=x=>x.w||"card",net=x=>x.k==="in"?x.a:-x.a;
const ent=w=>S.fin.filter(x=>wl(x)===w);
const sumM=(arr,m,k)=>arr.filter(x=>x.d.startsWith(m)&&x.k===k&&!x.u).reduce((s,x)=>s+x.a,0);
const trf=(arr,m)=>arr.filter(x=>x.d.startsWith(m)&&x.u).reduce((s,x)=>s+net(x),0);
/* Bestand: Abgleich (Anker) = "so viel hatte ich an diesem Tag"; davor rückwärts, danach vorwärts gerechnet */
const anc=w=>(S.finAnchor||{})[w];
const after=(x,A)=>!A||x.d>A.d||(x.d===A.d&&(x.ts||0)>A.ts);
const balAt=(w,lim)=>{const A=anc(w),arr=ent(w),base=A?A.v:(S.finStart[w]||0);
 return base+arr.filter(x=>after(x,A)&&x.d<lim).reduce((s,x)=>s+net(x),0)-(A?arr.filter(x=>!after(x,A)&&x.d>=lim).reduce((s,x)=>s+net(x),0):0)};
const endBal=(w,m)=>balAt(w,addMo(m,1)+"-01");
const carry=(w,m)=>balAt(w,m+"-01");
const sgn=n=>(n>=0?"+":"−")+eur(Math.abs(n));

function cats(){$("fc").innerHTML=($("ft").value==="out"?CO:CI).map(c=>`<option>${c}</option>`).join("")}
$("ft").onchange=cats;

/* gemeinsame Bausteine */
function catBars(arr,box){const by={};arr.filter(x=>x.d.startsWith(mo)&&x.k==="out"&&!x.u).forEach(x=>by[x.c]=(by[x.c]||0)+x.a);
 const mx=Math.max(1,...Object.values(by));
 box.innerHTML=Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="hb"><span>${esc(c)}</span><div class="bar"><i style="width:${v/mx*100}%"></i></div><b style="min-width:80px;text-align:right">${eur(v)}</b></div>`).join("")||'<p class="muted">Noch keine Ausgaben.</p>'}
function sixChart(arr,box){const ms=[...Array(6)].map((_,k)=>addMo(mo,k-5)),vals=ms.map(m=>[sumM(arr,m,"in"),sumM(arr,m,"out")]),top=Math.max(1,...vals.flat()),w=292/6;
 box.innerHTML=`<svg viewBox="0 0 320 140" style="width:100%">${ms.map((m,k)=>{const x=14+k*w,h1=vals[k][0]/top*95,h2=vals[k][1]/top*95;
  return `<rect x="${x+6}" y="${110-h1}" width="${w/2-7}" height="${h1}" rx="3" fill="#4ade80"/><rect x="${x+w/2}" y="${110-h2}" width="${w/2-7}" height="${h2}" rx="3" fill="#f87171"/><text x="${x+w/2}" y="128" text-anchor="middle" font-size="10" fill="#8f86a6">${mshort(m)}</text>`}).join("")}</svg><p class="muted"><span style="color:#4ade80">●</span> Einnahmen &nbsp; <span style="color:#f87171">●</span> Ausgaben</p>`}

/* Karte & Bargeld */
function acc(){const w=tab,arr=ent(w),i=sumM(arr,mo,"in"),o=sumM(arr,mo,"out"),t=trf(arr,mo),b=endBal(w,mo);
 $("fbh").textContent="Buchungen – "+NAME[w];
 $("fcar").textContent=eur(carry(w,mo));$("fi").textContent=eur(i);$("fo").textContent=eur(o);
 $("fb").textContent=eur(b);$("fb").className="big "+(b>=0?"pos":"neg");
 $("ftr").textContent=t?`Umbuchungen in diesem Monat: ${sgn(t)} (im Bestand enthalten)`:"";
 const A=anc(w);$("fas").textContent=A?`Letzter Abgleich: ${new Date(A.d+"T00:00:00").toLocaleDateString("de-DE")} – ${eur(A.v)}`:"Noch kein Abgleich: Der Bestand wird aus allen Buchungen berechnet."+(S.finStart[w]?` (Startbestand ${eur(S.finStart[w])})`:"");
 if(!$("fad").value)$("fad").value=ymd(new Date());
 const L=S.fin.map((x,n)=>({...x,n})).filter(x=>wl(x)===w&&x.d.startsWith(mo)).sort((a,b)=>b.d.localeCompare(a.d));
 $("fl").innerHTML=L.map(x=>`<div class="ev"><b style="min-width:55px">${new Date(x.d+"T00:00:00").toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</b><span style="flex:1">${x.u?"↔ ":""}${esc(x.c)}${x.t?" – "+esc(x.t):""}</span><span class="${x.k==="in"?"pos":"neg"}">${x.k==="in"?"+":"−"}${eur(x.a)}</span><button class="x e" data-click="fe(${x.n})" title="Bearbeiten">✎</button><button class="x" data-click="fx(${x.n})">×</button></div>`).join("")||'<p class="muted">Keine Buchungen in diesem Monat.</p>';
 catBars(arr,$("fcat"));sixChart(arr,$("fch"));goals();subs()}
window.fe=n=>{const x=S.fin[n];if(!x)return;
 if(x.u){editItem("Umbuchung bearbeiten",[{k:"a",label:"Betrag (€)",type:"number",req:1},{k:"d",label:"Datum",type:"date",req:1}],{a:x.a,d:x.d},v=>{if(!(v.a>0))return;S.fin.forEach(y=>{if(y.p===x.p){y.a=v.a;y.d=v.d}});save();render()});return}
 editItem("Buchung bearbeiten",[{k:"k",label:"Art",type:"select",opts:[["out","Ausgabe"],["in","Einnahme"]]},{k:"a",label:"Betrag (€)",type:"number",req:1},{k:"c",label:"Kategorie",type:"select",opts:[...new Set([x.c,...CO,...CI])].map(c=>[c,c])},{k:"d",label:"Datum",type:"date",req:1},{k:"t",label:"Notiz"}],{k:x.k,a:x.a,c:x.c,d:x.d,t:x.t||""},v=>{if(!(v.a>0))return;Object.assign(x,{k:v.k,a:v.a,c:v.c,d:v.d,t:v.t});save();render()})};
window.fx=n=>{const x=S.fin[n];if(!x)return;if(x.p)S.fin=S.fin.filter(y=>y.p!==x.p);else S.fin.splice(n,1);save();render()};
$("fadd").onclick=()=>{const a=num($("fa").value);if(!(a>0))return;S.fin.push({d:$("fd").value||ymd(new Date()),a,k:$("ft").value,c:$("fc").value,t:$("fn").value.trim(),w:tab,ts:Date.now()});$("fa").value=$("fn").value="";save();render()};
$("fab").onclick=()=>{const v=num($("fav").value);if(!isFinite(v))return;S.finAnchor=S.finAnchor||{};S.finAnchor[tab]={d:$("fad").value||ymd(new Date()),v,ts:Date.now()};$("fav").value="";save();render()};
$("far").onclick=()=>{if(!anc(tab)||!confirm("Abgleich entfernen? Der Bestand wird dann wieder aus allen Buchungen berechnet."))return;delete S.finAnchor[tab];save();render()};
$("fxb").onclick=()=>{const a=num($("fxa").value);if(!(a>0))return;const d=$("fxd").value||ymd(new Date()),p=Date.now().toString(36),c2h=$("fxs").value==="c2h",from=c2h?"card":"cash",to=c2h?"cash":"card";
 S.fin.push({d,a,k:"out",c:"Umbuchung",t:"→ "+NAME[to],w:from,u:1,p,ts:Date.now()},{d,a,k:"in",c:"Umbuchung",t:"← "+NAME[from],w:to,u:1,p,ts:Date.now()});$("fxa").value="";save();render()};

/* Sparziele und Abos (je Reiter getrennt) */
function goals(){$("gl").innerHTML=S.goals.map((g,ix)=>({...g,ix})).filter(g=>(g.w||"card")===tab).map(g=>{const p=Math.min(100,g.s/g.t*100);
 return `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(g.n)}</b><span class="muted">${eur(g.s)} / ${eur(g.t)}</span></div><div class="bar"><i style="width:${p}%"></i></div><div style="display:flex;justify-content:space-between;align-items:center"><span class="muted">${Math.round(p)} %</span><span><button class="btn" style="padding:3px 10px;font-size:.75rem" data-click="gp(${g.ix})">+ einzahlen</button> <button class="x e" data-click="ge(${g.ix})" title="Bearbeiten">✎</button><button class="x" data-click="gx(${g.ix})">×</button></span></div></div>`}).join("")||'<p class="muted">Noch keine Sparziele.</p>'}
window.gp=i=>{const v=num(prompt("Wie viel möchtest du einzahlen (€)?")||"");if(v>0){S.goals[i].s+=v;save();goals()}};
window.ge=i=>{const g=S.goals[i];editItem("Sparziel bearbeiten",[{k:"n",label:"Name",req:1},{k:"t",label:"Zielbetrag (€)",type:"number",req:1},{k:"s",label:"Bisher gespart (€)",type:"number"}],{n:g.n,t:g.t,s:g.s},v=>{if(!(v.t>0))return;Object.assign(g,{n:v.n,t:v.t,s:isNaN(v.s)?0:v.s});save();goals()})};
window.gx=i=>{S.goals.splice(i,1);save();goals()};
$("ga").onclick=()=>{const t=num($("gt").value),n=$("gn").value.trim();if(!n||!(t>0))return;S.goals.push({n,t,s:0,w:tab});$("gn").value=$("gt").value="";save();goals()};
function subs(){const L=S.subs.map((s,ix)=>({...s,ix})).filter(s=>(s.w||"card")===tab);
 $("sl").innerHTML=L.map(s=>`<div class="ev"><span style="flex:1">${esc(s.n)}</span><span class="muted">${eur(s.a)} ${s.i==="y"?"/ Jahr":"/ Monat"}</span><button class="x e" data-click="se(${s.ix})" title="Bearbeiten">✎</button><button class="x" data-click="sx(${s.ix})">×</button></div>`).join("")||'<p class="muted">Keine Abos eingetragen.</p>';
 const m=L.reduce((s,x)=>s+(x.i==="y"?x.a/12:x.a),0);
 $("ssum").innerHTML=L.length?`Zusammen: <b>${eur(m)}</b> pro Monat · <b>${eur(m*12)}</b> pro Jahr`:""}
window.se=i=>{const s=S.subs[i];editItem("Abo bearbeiten",[{k:"n",label:"Name",req:1},{k:"a",label:"Betrag (€)",type:"number",req:1},{k:"i",label:"Intervall",type:"select",opts:[["m","monatlich"],["y","jährlich"]]}],{n:s.n,a:s.a,i:s.i},v=>{if(!(v.a>0))return;Object.assign(s,{n:v.n,a:v.a,i:v.i});save();subs()})};
window.sx=i=>{S.subs.splice(i,1);save();subs()};
$("sadd").onclick=()=>{const a=num($("sa").value),n=$("sn").value.trim();if(!n||!(a>0))return;S.subs.push({n,a,i:$("si").value,w:tab});$("sn").value=$("sa").value="";save();subs()};

/* Gesamtübersicht */
function tot(){const c=WS.reduce((s,w)=>s+carry(w,mo),0),i=sumM(S.fin,mo,"in"),o=sumM(S.fin,mo,"out"),bal=WS.map(w=>endBal(w,mo)),b=bal[0]+bal[1];
 $("tcar").textContent=eur(c);$("ti").textContent=eur(i);$("to").textContent=eur(o);$("tb").textContent=eur(b);$("tb").className="big "+(b>=0?"pos":"neg");
 const pos=bal.reduce((s,x)=>s+Math.max(0,x),0)||1;
 $("tsp").innerHTML=WS.map((w,k)=>`<div style="margin-bottom:16px"><div class="hb" style="margin:0"><span>${NAME[w]}</span><div class="bar"><i style="width:${Math.max(0,bal[k])/pos*100}%"></i></div><b class="${bal[k]<0?"neg":""}" style="min-width:95px;text-align:right">${eur(bal[k])}</b></div><p class="muted" style="margin:3px 0 0">Übertrag ${eur(carry(w,mo))} · Einnahmen ${eur(sumM(ent(w),mo,"in"))} · Ausgaben ${eur(sumM(ent(w),mo,"out"))}</p></div>`).join("");
 catBars(S.fin,$("tcat"));sixChart(S.fin,$("tch"));
 const ms=[...Array(6)].map((_,k)=>addMo(mo,k-5)),ser=[["card",NAME.card,"var(--p)",m=>endBal("card",m)],["cash",NAME.cash,"#facc15",m=>endBal("cash",m)],["tot","Gesamt","#e5e7eb",m=>endBal("card",m)+endBal("cash",m)]],
  vals=ser.map(s=>ms.map(s[3])),all=vals.flat(),mn=Math.min(0,...all),mx=Math.max(1,...all),y=v=>110-(v-mn)/((mx-mn)||1)*95,dx=292/5;
 $("tbv").innerHTML=`<svg viewBox="0 0 320 140" style="width:100%">${mn<0?`<line x1="14" x2="306" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke="rgba(255,255,255,.25)" stroke-dasharray="4 4"/>`:""}${ser.map((s,k)=>{const p=vals[k].map((v,j)=>[(14+j*dx).toFixed(1),y(v).toFixed(1)]);return `<polyline fill="none" style="stroke:${s[2]}" stroke-width="2.5" stroke-linejoin="round" points="${p.map(q=>q.join(",")).join(" ")}"/>`+p.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3" style="fill:${s[2]}"/>`).join("")}).join("")}${ms.map((m,j)=>`<text x="${(14+j*dx).toFixed(1)}" y="130" text-anchor="middle" font-size="10" fill="#8f86a6">${mshort(m)}</text>`).join("")}</svg><p class="muted">${ser.map(s=>`<span style="color:${s[2]}">●</span> ${s[1]}`).join(" &nbsp; ")}</p>`}

/* Kopf, Reiter, Anzeige */
window.ftab=k=>{tab=k;if(k!=="tot")$("fxs").value=k==="cash"?"h2c":"c2h";render()};
function render(){$("fmt").textContent="Finanzen – "+mlab(mo);
 $("ftabs").innerHTML=[["card",NAME.card],["cash",NAME.cash],["tot","Gesamt"]].map(([k,n])=>`<button class="${tab===k?"on":""}" data-click="ftab('${k}')">${n}</button>`).join("");
 $("facc").style.display=tab==="tot"?"none":"";$("ftot").style.display=tab==="tot"?"":"none";
 tab==="tot"?tot():acc()}
$("fprev").onclick=()=>{mo=addMo(mo,-1);render()};$("fnext").onclick=()=>{mo=addMo(mo,1);render()};
cats();
onRender(()=>{S.fin=S.fin||[];S.goals=S.goals||[];S.subs=S.subs||[];S.finStart=S.finStart||{card:0,cash:0};S.finAnchor=S.finAnchor||{};render()});
