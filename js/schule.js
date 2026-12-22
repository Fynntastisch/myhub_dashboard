/* schule.js – Stundenplan, Hausaufgaben, Klausuren, Noten, Karteikarten */
const DAYS=["Mo","Di","Mi","Do","Fr"];
const fmt1=x=>x.toFixed(2).replace(".",",");
const add=(id,fn)=>{$(id).onclick=fn};

/* Stundenplan */
/* Am Handy zeigt der Stundenplan einen Tag nach dem anderen (Tabs), am PC alle fünf Tage */
let ttd=Math.min(Math.max(new Date().getDay()-1,0),4);
const ttMob=()=>matchMedia("(max-width:700px)").matches;
function tt(){if(!S.ttTimes||!S.ttTimes.length)S.ttTimes=DEFT.slice();
 const mob=ttMob(),cols=mob?[ttd]:DAYS.map((_,c)=>c);
 $("ttd").innerHTML=mob?DAYS.map((d,i)=>`<button class="${i===ttd?"on":""}" data-click="ttday(${i})">${d}</button>`).join(""):"";
 $("tt").className=mob?"one":"";
 $("tt").innerHTML=(mob?"":"<tr><th></th>"+DAYS.map(d=>`<th>${d}</th>`).join("")+"</tr>")+S.ttTimes.map((t,r)=>`<tr><td><input data-t="${r}" value="${esc(t)}" ${mob?"":'style="width:125px"'}></td>`+cols.map(c=>`<td><input data-k="${r}-${c}" value="${esc(S.tt[r+"-"+c]||"")}"></td>`).join("")+"</tr>").join("")}
window.ttday=i=>{ttd=i;tt()};
matchMedia("(max-width:700px)").addEventListener("change",tt);
$("tt").oninput=e=>{const d=e.target.dataset;if(d.k!==undefined)S.tt[d.k]=e.target.value;else if(d.t!==undefined)S.ttTimes[d.t]=e.target.value;save()};
const mm=x=>String(Math.floor(x/60)).padStart(2,"0")+":"+String(x%60).padStart(2,"0");
add("rowadd",()=>{if(S.ttTimes.length>=14)return;const p=String(S.ttTimes[S.ttTimes.length-1]).match(/-\s*(\d+):(\d+)/);
 const st=p?+p[1]*60+ +p[2]:0;S.ttTimes.push(p?mm(st)+"-"+mm(st+45):"");save();tt()});
add("rowdel",()=>{const r=S.ttTimes.length-1;if(r<1)return;
 const full=DAYS.some((_,c)=>(S.tt[r+"-"+c]||"").trim());if(full&&!confirm("Die letzte Zeile enthält Einträge. Wirklich entfernen?"))return;
 DAYS.forEach((_,c)=>delete S.tt[r+"-"+c]);S.ttTimes.pop();save();tt()});

/* Hausaufgaben */
function hw(){const L=S.hw.map((h,i)=>({...h,i})).sort((a,b)=>(a.done-b.done)||(a.d||"9").localeCompare(b.d||"9"));
 $("hwl").innerHTML=L.map(h=>`<li class="row ${h.done?"done":""}"><input type="checkbox" ${h.done?"checked":""} data-change="hwt(${h.i})"><span><b>${esc(h.s)}</b> ${esc(h.t)}</span><small class="muted">${h.d?dl(daysTo(h.d)):""}</small><button class="x e" data-click="hwe(${h.i})" title="Bearbeiten">✎</button><button class="x" data-click="hwx(${h.i})">×</button></li>`).join("")||'<p class="muted">Keine Hausaufgaben 🎉</p>'}
window.hwt=i=>{S.hw[i].done=!S.hw[i].done;save();hw()};window.hwx=i=>{S.hw.splice(i,1);save();hw()};
window.hwe=i=>{const h=S.hw[i];editItem("Hausaufgabe bearbeiten",[{k:"s",label:"Fach"},{k:"t",label:"Aufgabe",req:1},{k:"d",label:"Fällig am",type:"date"}],{s:h.s||"",t:h.t,d:h.d||""},v=>{Object.assign(h,v);save();hw()})};
add("hwa",()=>{const t=$("hwt").value.trim();if(!t)return;S.hw.push({s:$("hws").value.trim(),t,d:$("hwd").value,done:false});$("hwt").value="";save();hw()});

/* Klausuren */
function ex(){const L=S.exams.map((e,i)=>({...e,i})).sort((a,b)=>a.d.localeCompare(b.d));
 $("exl").innerHTML=L.map(e=>{const n=daysTo(e.d);return `<div class="ev" style="${n<0?"opacity:.45":""}"><b>${new Date(e.d).toLocaleDateString("de-DE",{day:"2-digit",month:"short"})}</b><span style="flex:1">${esc(e.s)}${e.t?" – "+esc(e.t):""}</span><small class="muted">${n<0?"vorbei":dl(n)}</small><button class="x e" data-click="exe(${e.i})" title="Bearbeiten">✎</button><button class="x" data-click="exx(${e.i})">×</button></div>`}).join("")||'<p class="muted">Keine Klausuren eingetragen.</p>'}
window.exx=i=>{S.exams.splice(i,1);save();ex()};
window.exe=i=>{const e=S.exams[i];editItem("Klausur bearbeiten",[{k:"s",label:"Fach",req:1},{k:"d",label:"Datum",type:"date",req:1},{k:"t",label:"Thema"}],{s:e.s,d:e.d,t:e.t||""},v=>{Object.assign(e,v);save();ex()})};
add("exa",()=>{if(!$("exs").value.trim()||!$("exd").value)return;S.exams.push({s:$("exs").value.trim(),d:$("exd").value,t:$("ext").value.trim()});$("ext").value="";save();ex()});

/* Noten: je Fach Arbeiten und mündliche Noten getrennt gemittelt, dann gewichtet; Gesamtdurchschnitt = Mittel aller Fachnoten */
const GW=[[50,"50 : 50"],[60,"60 : 40"],[70,"70 : 30"],[80,"80 : 20"],[40,"40 : 60"],[30,"30 : 70"],[33.33,"1 : 2"],[66.67,"2 : 1"]]; /* Anteil Arbeiten in % */
const gcfg=()=>{const c=S.gradeCfg=S.gradeCfg&&typeof S.gradeCfg==="object"?S.gradeCfg:{};if(!(c.a>0&&c.a<100))c.a=50;if(!c.subj||typeof c.subj!=="object")c.subj={};return c};
const avgW=a=>a.length?a.reduce((s,x)=>s+x.n*x.w,0)/a.reduce((s,x)=>s+x.w,0):null;
const gcol=n=>n<2.5?"#4ade80":n<4.5?"#fbbf24":"#f87171";
const fmtN=n=>String(n).replace(".",",");
/* Ein Fach kann auf mehrere Lehrer aufgeteilt sein: je Lehrer eigene Arbeiten/Mündlich-Noten und Gewichtung; Fach-Ø = Mittel der Lehrer-Durchschnitte */
const gkey=(f,l)=>l?f+"\u0001"+l:f;
function gr(){const c=gcfg(),g={},keys=[];
 S.grades.forEach((x,i)=>{const l=(x.l||"").trim();g[x.s]=g[x.s]||{};(g[x.s][l]=g[x.s][l]||[]).push({...x,i})});
 const fs=Object.keys(g).sort((a,b)=>a.localeCompare(b,"de")),avgs=[];let multi=false;
 const chip=x=>`<span class="gr" style="color:${gcol(x.n)}">${fmtN(x.n)}${x.w>1?"²":""}<button class="x e" data-click="gre(${x.i})" title="Bearbeiten">✎</button><button class="x" data-click="grx(${x.i})" title="Löschen">×</button></span>`;
 const line=(lab,arr,av)=>`<div class="gl"><span class="muted">${lab}</span><span>${arr.length?`<b>Ø ${fmt1(av)}</b> · ${arr.map(chip).join("")}`:'<span class="muted">–</span>'}</span></div>`;
 const stat=(f,l,L)=>{const A=L.filter(x=>x.t!=="m"),M=L.filter(x=>x.t==="m"),a=avgW(A),m=avgW(M),key=gkey(f,l),own=c.subj[key],p=own>0?own:c.a;
  return{l,A,M,a,m,own,key,avg:a!=null&&m!=null?(a*p+m*(100-p))/100:(a!=null?a:m)}};
 const sel=st=>`<select class="gws" data-k="${keys.push(st.key)-1}" title="Gewichtung Arbeiten : Mündlich${st.l?" für diesen Lehrer":" für dieses Fach"}"><option value="">Standard (${(GW.find(x=>x[0]===c.a)||[0,c.a+" %"])[1]})</option>${GW.map(x=>`<option value="${x[0]}" ${st.own===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select>`;
 $("grl").innerHTML=fs.map(f=>{
  const sts=Object.keys(g[f]).sort((a,b)=>a.localeCompare(b,"de")).map(l=>stat(f,l,g[f][l]));
  const avg=sts.reduce((s,x)=>s+x.avg,0)/sts.length;avgs.push(avg);
  if(sts.length===1){const st=sts[0];
   return `<div class="gsub"><div class="gsh"><b>${esc(f)}${st.l?` <small class="muted">· ${esc(st.l)}</small>`:""}</b>${sel(st)}<span class="gavg" style="color:${gcol(avg)}">Ø ${fmt1(avg)}</span></div>${line("Arbeiten",st.A,st.a)}${line("Mündlich",st.M,st.m)}</div>`}
  multi=true;
  return `<div class="gsub"><div class="gsh"><b>${esc(f)}</b><small class="muted">${sts.length} Lehrer</small><span class="gavg" style="color:${gcol(avg)}">Ø ${fmt1(avg)}</span></div>${sts.map(st=>`<div class="gtc"><div class="gsh"><span class="gtn">${st.l?"👤 "+esc(st.l):"Ohne Lehrer"}</span>${sel(st)}<span class="gavg sm" style="color:${gcol(st.avg)}">Ø ${fmt1(st.avg)}</span></div>${line("Arbeiten",st.A,st.a)}${line("Mündlich",st.M,st.m)}</div>`).join("")}</div>`}).join("")||'<p class="muted">Noch keine Noten.</p>';
 $("grl").dataset.f=JSON.stringify(keys);
 $("grdl").innerHTML=fs.map(f=>`<option value="${esc(f)}">`).join("");
 $("grg").innerHTML=GW.map(x=>`<option value="${x[0]}" ${x[0]===c.a?"selected":""}>${x[1]}</option>`).join("");
 const tot=avgs.length?avgs.reduce((s,x)=>s+x,0)/avgs.length:null;
 $("gro").innerHTML=tot==null?"":`<div class="gtot"><span class="muted">Gesamtdurchschnitt</span><b style="color:${gcol(tot)}">${fmt1(tot)}</b><small class="muted">Mittel aus ${avgs.length} ${avgs.length===1?"Fach":"Fächern"}${multi?" (bei mehreren Lehrern: Mittel der Lehrer)":""} · ² = doppelt gewertet</small></div>`;
 tl()}
/* Lehrer-Vorschläge passend zum eingegebenen Fach */
function tl(){const f=$("grs").value.trim(),t=[...new Set(S.grades.filter(x=>x.s===f&&x.l).map(x=>x.l))];$("grtl").innerHTML=t.map(x=>`<option value="${esc(x)}">`).join("")}
$("grs").addEventListener("input",tl);
$("grl").addEventListener("change",e=>{const s=e.target.closest(".gws");if(!s)return;
 const f=JSON.parse($("grl").dataset.f||"[]")[+s.dataset.k];if(f===undefined)return;
 const c=gcfg();if(s.value==="")delete c.subj[f];else c.subj[f]=+s.value;save();gr()});
$("grg").onchange=()=>{gcfg().a=+$("grg").value;save();gr()};
window.grx=i=>{S.grades.splice(i,1);save();gr()};
window.gre=i=>{const x=S.grades[i];editItem("Note bearbeiten",[{k:"s",label:"Fach",req:1},{k:"n",label:"Note (1–6)",type:"number",req:1},{k:"t",label:"Art",type:"select",opts:[["a","Arbeit (Klassenarbeit/Klausur)"],["m","Mündlich"]]},{k:"l",label:"Lehrer/in (optional)"},{k:"w",label:"Gewichtung",type:"select",opts:[[1,"einfach"],[2,"doppelt"]]}],{s:x.s,n:x.n,t:x.t==="m"?"m":"a",l:x.l||"",w:x.w},v=>{if(!(v.n>=1&&v.n<=6))return;Object.assign(x,{s:v.s,n:v.n,t:v.t,w:+v.w});const l=(v.l||"").trim();if(l)x.l=l;else delete x.l;save();gr()})};
add("gra",()=>{const n=parseFloat($("grn").value.replace(",","."));const f=$("grs").value.trim();if(!f||!(n>=1&&n<=6))return;const l=$("grq").value.trim(),o={s:f,n,t:$("grt").value,w:+$("grw").value};if(l)o.l=l;S.grades.push(o);$("grn").value="";save();gr()});

/* Karteikarten */
let kcur=-1,kshow=false;
function kc(){const c=S.cards;if(!c.length){$("kc").innerHTML='<p class="muted">Noch keine Karten – lege unten die erste an.</p>';return}
 if(kcur<0||kcur>=c.length)kcur=Math.floor(Math.random()*c.length);const k=c[kcur];
 $("kc").innerHTML=`<div class="kbox"><div class="big" style="font-size:1.15rem">${esc(k.q)}</div>${kshow?`<p style="color:var(--p);margin-top:10px">${esc(k.a)}</p>`:""}</div><div class="add" style="margin-bottom:14px"><button class="btn" id="ksh">${kshow?"Verbergen":"Antwort zeigen"}</button><button class="btn" id="knx">Nächste</button><button class="x e" id="ked" title="Karte bearbeiten">✎</button><button class="x" id="kdl" title="Karte löschen">🗑</button><small class="muted" style="align-self:center">${c.length} Karten</small></div>`;
 $("ksh").onclick=()=>{kshow=!kshow;kc()};
 $("knx").onclick=()=>{kshow=false;kcur=Math.floor(Math.random()*c.length);kc()};
 $("ked").onclick=()=>editItem("Karteikarte bearbeiten",[{k:"q",label:"Frage",type:"textarea",req:1},{k:"a",label:"Antwort",type:"textarea",req:1}],{q:k.q,a:k.a},v=>{k.q=v.q;k.a=v.a;save();kc()});
 $("kdl").onclick=()=>{S.cards.splice(kcur,1);kcur=-1;kshow=false;save();kc()}}
add("kadd",()=>{const q=$("kq").value.trim(),a=$("ka").value.trim();if(!q||!a)return;S.cards.push({q,a});$("kq").value=$("ka").value="";save();kc()});

onRender(()=>{tt();hw();ex();gr();kc()});
