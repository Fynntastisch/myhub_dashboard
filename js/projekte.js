/* projekte.js – Projektübersicht mit Aufgaben (Board und Liste) */
let cur=-1,view="board",tc=-1;
const ST=["Zu erledigen","In Arbeit","Erledigt"],PR=["Niedrig","Mittel","Hoch"],PC=["#9ca3af","#facc15","#f87171"];
const P=()=>S.projects[cur];
const pct=p=>{const t=p.tasks||[];return t.length?Math.round(t.filter(x=>x.st===2).length/t.length*100):(p.p||0)};

function projects(){
 if(cur>=0&&S.projects[cur]){detail();return}
 cur=-1;$("pwrap").style.display="";$("pv").style.display="none";
 let nid=0;S.projects.forEach(p=>{if(!p.id){p.id="p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);nid=1}});if(nid)save();
 $("pl").innerHTML=S.projects.map((p,i)=>{const t=p.tasks||[],d=t.filter(x=>x.st===2).length;
  return `<div class="card pj w" data-w="${esc(p.id)}" data-t="${esc(p.n)}" data-c="4" style="cursor:pointer" data-click="poc(${i})"><h2>${esc(p.n)}</h2><p>${esc(p.d||"")}</p><div class="bar"><i style="width:${pct(p)}%"></i></div><div style="display:flex;justify-content:space-between;align-items:center"><span class="muted">${t.length?d+"/"+t.length+" Aufgaben":"Noch keine Aufgaben"} · ${pct(p)}%</span><span><button class="x e" data-click="event.stopPropagation();pe(${i})" title="Bearbeiten">✎</button><button class="x" data-click="event.stopPropagation();pdl(${i})">×</button></span></div></div>`}).join("")||'<p class="muted">Noch keine Projekte.</p>';
 Lay.refresh()}
window.po=i=>{cur=i;projects()};window.poc=i=>{if(!document.body.classList.contains("edit"))po(i)};
window.pe=i=>{const p=S.projects[i];editItem("Projekt bearbeiten",[{k:"n",label:"Projektname",req:1},{k:"d",label:"Beschreibung",type:"textarea"}],{n:p.n,d:p.d||""},v=>{p.n=v.n;p.d=v.d;save();projects()})};
window.pdl=i=>{if(!confirm("Projekt samt Aufgaben löschen?"))return;const id=S.projects[i].id;Files.purge(...(S.projects[i].tasks||[]));S.projects.splice(i,1);if(id)Lay.drop("projekte",id);save();projects()};
$("padd").onclick=()=>{const n=$("pn").value.trim();if(!n)return;S.projects.push({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,d:$("pd").value,p:0,tasks:[]});$("pn").value=$("pd").value="";save();projects()};

/* Aufgaben-Darstellung */
const badges=x=>`<span class="bg" style="--c:${PC[x.pr]}">${PR[x.pr]}</span>`+(x.d?`<span class="bg" style="${daysTo(x.d)<0&&x.st!==2?"--c:#f87171":""}">📅 ${new Date(x.d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</span>`:"")+(x.l?`<span class="bg" style="--c:var(--p)">${esc(x.l)}</span>`:"")+(x.sub&&x.sub.length?`<span class="bg">⤷ ${x.sub.filter(c=>c.done).length}/${x.sub.length}</span>`:"")+(x.cl.length?`<span class="bg">☑ ${x.cl.filter(c=>c.done).length}/${x.cl.length}</span>`:"")+(x.files&&x.files.length?`<span class="bg">📎 ${x.files.length}</span>`:"");
const card=(x,i)=>`<div class="tk" draggable="true" data-i="${i}"><b>${esc(x.t)}</b>${badges(x)}</div>`;
const row=(x,i)=>`<li class="row tr ${x.st===2?"done":""}" data-i="${i}"><input type="checkbox" ${x.st===2?"checked":""} data-change="tdn(${i})"><span>${esc(x.t)}</span><div>${badges(x)}</div></li>`;
window.tdn=i=>{const x=P().tasks[i];x.st=x.st===2?0:2;save();detail()};

function detail(){
 const p=P(),t=(p.tasks=p.tasks||[]);t.forEach(x=>{x.cl=x.cl||[];x.sub=x.sub||[];x.pr=x.pr??1;x.st=x.st??0});
 const vw=mob()?"list":view; /* am Handy nur die Liste (das Board braucht Maus-Ziehen) */
 $("pwrap").style.display="none";$("pv").style.display="block";
 $("pv").innerHTML=`<div class="top"><div style="display:flex;gap:12px;align-items:center"><button class="btn" id="pb" style="background:none;border:1px solid var(--line);box-shadow:none">←</button><h1>${esc(p.n)}</h1><button class="x e" id="pen" title="Projekt bearbeiten">✎</button></div><div class="ntabs vt" style="margin:0"><button id="vb" class="${vw==="board"?"on":""}">Board</button><button id="vl" class="${vw==="list"?"on":""}">Liste</button></div></div>
 <div class="grid" id="pg2">
  <div class="card w" data-w="neu" data-t="Neue Aufgabe" data-c="12"><div class="add" style="margin:0"><input id="tn" placeholder="Neue Aufgabe …"><button class="btn" id="ta">Hinzufügen</button></div></div>
  ${vw==="board"?[0,1,2].map(s=>`<div class="kcol w" data-w="s${s}" data-t="${ST[s]}" data-c="4" data-s="${s}"><h3>${ST[s]} <span>${t.filter(x=>x.st===s).length}</span><button class="x e" style="float:right;padding:0" data-click="tnew(${s})" title="Aufgabe hinzufügen">＋</button></h3>${t.map((x,i)=>x.st===s?card(x,i):"").join("")}</div>`).join(""):`<div id="plist" class="card w" data-w="liste" data-t="Aufgabenliste" data-c="12"><ul>${t.map(row).join("")||'<p class="muted">Noch keine Aufgaben.</p>'}</ul></div>`}
 </div>`;
 Lay.mount($("pg2"),"projekt-"+vw);Lay.btn($("pv").querySelector(".top"));
 const v=$("pv");
 $("pb").onclick=()=>{cur=-1;projects()};
 $("pen").onclick=()=>pe(cur);
 $("vb").onclick=()=>{view="board";detail()};$("vl").onclick=()=>{view="list";detail()};
 $("ta").onclick=()=>newT(0,$("tn").value.trim());$("tn").onkeydown=e=>{if(e.key==="Enter")newT(0,$("tn").value.trim())};
 v.querySelectorAll(".tk,.tr").forEach(el=>el.onclick=e=>{if(e.target.closest("input"))return;openT(+el.dataset.i)});
 v.querySelectorAll(".tk").forEach(el=>el.ondragstart=e=>e.dataTransfer.setData("text/plain",el.dataset.i));
 v.querySelectorAll(".kcol").forEach(c=>{c.ondragover=e=>{e.preventDefault();c.classList.add("over")};c.ondragleave=()=>c.classList.remove("over");
  c.ondrop=e=>{e.preventDefault();const i=+e.dataTransfer.getData("text/plain");if(t[i]){t[i].st=+c.dataset.s;save();detail()}}})}

/* Aufgaben-Fenster (alle Felder direkt bearbeitbar) */
let fresh=false,draft=null;
/* Neue Aufgaben sind zuerst nur ein Entwurf und kommen erst in die Liste, wenn Titel, Datum und Label ausgefüllt sind */
const T=()=>draft||P().tasks[tc];
function newT(st,title){draft={t:title||"",st:+st||0,pr:1,d:"",l:"",n:"",cl:[],sub:[]};$("tn").value="";openT(P().tasks.length,true)}
window.tnew=st=>newT(st,"");
function openT(i,isNew){tc=i;fresh=!!isNew;const x=isNew?draft:P().tasks[i];x.sub=x.sub||[];clearErr();$("tm").querySelector("h3").textContent=isNew?"Neue Aufgabe":"Aufgabe";$("mdel").textContent=isNew?"✕ Verwerfen":"🗑 Löschen";$("msi").value="";$("mt").value=x.t;$("ms").value=x.st;$("mp").value=x.pr;$("md").value=x.d||"";$("ml").value=x.l||"";$("mn").value=x.n||"";cl();subL();Files.mount($("mfi"),x);$("tm").style.display="flex";(isNew&&!x.t?$("mt"):isNew?$("msi"):$("mt")).focus()}
function cl(){const x=T();$("mcl").innerHTML=x.cl.map((c,j)=>`<li class="row ${c.done?"done":""}"><input type="checkbox" ${c.done?"checked":""} data-change="cck(${j})"><span>${esc(c.t)}</span><button class="x e" data-click="cce(${j})" title="Bearbeiten">✎</button><button class="x" data-click="ccx(${j})">×</button></li>`).join("")}
window.cck=j=>{const c=T().cl[j];c.done=!c.done;save();cl()};
window.cce=j=>{const c=T().cl[j];editItem("Punkt bearbeiten",[{k:"t",label:"Text",req:1}],{t:c.t},v=>{c.t=v.t;save();cl()})};
window.ccx=j=>{T().cl.splice(j,1);save();cl()};
/* Unteraufgaben */
const subOf=()=>{const x=T();return x.sub=x.sub||[]};
function subL(){const s=subOf(),d=s.filter(c=>c.done).length;
 $("msc").textContent=s.length?d+"/"+s.length:"";
 $("msb").style.display=s.length?"":"none";$("msb").firstChild.style.width=(s.length?Math.round(d/s.length*100):0)+"%";
 $("msl").innerHTML=s.map((c,j)=>`<li class="row ${c.done?"done":""}"><input type="checkbox" ${c.done?"checked":""} data-change="sck(${j})"><span data-click="sce(${j})" style="cursor:pointer">${esc(c.t)}</span>${c.d?`<small class="muted" style="${daysTo(c.d)<0&&!c.done?"color:#f87171":""}">📅 ${new Date(c.d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</small>`:""}<small style="color:${PC[c.pr??1]}" title="Priorität">●</small><button class="x e" data-click="sce(${j})" title="Bearbeiten">✎</button><button class="x" data-click="scx(${j})">×</button></li>`).join("")}
window.sck=j=>{const c=subOf()[j];c.done=!c.done;save();subL()};
window.sce=j=>{const c=subOf()[j];editItem("Unteraufgabe bearbeiten",[{k:"t",label:"Titel",req:1},{k:"pr",label:"Priorität",type:"select",opts:[[0,"Niedrig"],[1,"Mittel"],[2,"Hoch"]]},{k:"d",label:"Fällig am",type:"date"}],{t:c.t,pr:c.pr??1,d:c.d||""},v=>{c.t=v.t;c.pr=+v.pr;c.d=v.d;save();subL()})};
window.scx=j=>{subOf().splice(j,1);save();subL()};
const addS=()=>{const v=$("msi").value.trim();if(!v||tc<0)return;subOf().push({t:v,done:false,pr:1,d:""});$("msi").value="";save();subL()};
$("msa").onclick=addS;$("msi").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();addS()}};
$("mca").onclick=()=>{const v=$("mci").value.trim();if(!v)return;T().cl.push({t:v,done:false});$("mci").value="";save();cl()};
$("mci").onkeydown=e=>{if(e.key==="Enter")$("mca").click()};
[["mt","t"],["ms","st",1],["mp","pr",1],["md","d"],["ml","l"],["mn","n"]].forEach(([id,k,num])=>$(id).addEventListener("input",()=>{if(tc<0)return;T()[k]=num?+$(id).value:$(id).value;if(REQ.some(r=>r[0]===id)){$(id).classList.remove("inv");$(REQ.find(r=>r[0]===id)[2]).textContent=""}if(!draft)save()}));
/* Pflichtfelder bei neuen Aufgaben: Titel, Datum, Label (rot umrandet + kleine Fehlermeldung) */
const REQ=[["mt","t","et","Bitte einen Titel eingeben."],["md","d","ed","Bitte ein Datum auswählen."],["ml","l","el","Bitte ein Label eingeben."]];
const clearErr=()=>REQ.forEach(([id,,e])=>{$(id).classList.remove("inv");$(e).textContent=""});
function validT(){let first=null;
 REQ.forEach(([id,k,e,msg])=>{const bad=!String(T()[k]||"").trim();$(id).classList.toggle("inv",bad);$(e).textContent=bad?msg:"";if(bad&&!first)first=$(id)});
 if(first)first.focus();return !first}
const emptyT=x=>!x.t.trim()&&!x.n&&!x.l&&!x.d&&!(x.cl||[]).length&&!(x.sub||[]).length&&!(x.files||[]).length;
const shut=()=>{$("tm").style.display="none";tc=-1;draft=null;fresh=false;Files.release();detail()};
/* Fertig: neue Aufgabe wird nur angelegt, wenn alle Pflichtfelder gefüllt sind; bei bestehenden Aufgaben bekommt ein leerer Titel einen Platzhalter */
const closeT=()=>{
 if(fresh){if(!validT())return;draft.t=draft.t.trim();draft.l=draft.l.trim();P().tasks.push(draft);save();shut();return}
 const x=tc>=0&&P()?P().tasks[tc]:null;
 if(x&&!x.t.trim())x.t="Unbenannte Aufgabe";
 if(x)save();
 shut()};
/* Esc, Klick daneben und „Verwerfen“: eine neue Aufgabe wird nicht angelegt */
const dropT=()=>{if(!fresh){closeT();return}
 if(!emptyT(draft)&&!confirm("Neue Aufgabe verwerfen? Sie wurde noch nicht angelegt."))return;
 Files.purge(draft);shut()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("tm").style.display==="flex"&&$("edm").style.display!=="flex")dropT()});
$("mok").onclick=closeT;
$("tm").onclick=e=>{if(e.target===$("tm"))dropT()};
$("mdel").onclick=()=>{if(fresh){dropT();return}const x=P().tasks[tc];if(!x)return;if((x.sub||[]).length&&!confirm("Aufgabe samt Unteraufgaben löschen?"))return;Files.purge(x);P().tasks.splice(tc,1);tc=-1;save();shut()};
try{const o=sessionStorage.getItem("openProj");if(o!==null){sessionStorage.removeItem("openProj");cur=+o}}catch(e){}
onRender(projects);
