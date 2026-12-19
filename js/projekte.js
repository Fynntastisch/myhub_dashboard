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
const badges=x=>`<span class="bg" style="--c:${PC[x.pr]}">${PR[x.pr]}</span>`+(x.d?`<span class="bg" style="${daysTo(x.d)<0&&x.st!==2?"--c:#f87171":""}">📅 ${new Date(x.d).toLocaleDateString("de-DE",{day:"2-digit",month:"2-digit"})}</span>`:"")+(x.l?`<span class="bg" style="--c:var(--p)">${esc(x.l)}</span>`:"")+(x.cl.length?`<span class="bg">☑ ${x.cl.filter(c=>c.done).length}/${x.cl.length}</span>`:"")+(x.files&&x.files.length?`<span class="bg">📎 ${x.files.length}</span>`:"");
const card=(x,i)=>`<div class="tk" draggable="true" data-i="${i}"><b>${esc(x.t)}</b>${badges(x)}</div>`;
const row=(x,i)=>`<li class="row tr ${x.st===2?"done":""}" data-i="${i}"><input type="checkbox" ${x.st===2?"checked":""} data-change="tdn(${i})"><span>${esc(x.t)}</span><div>${badges(x)}</div></li>`;
window.tdn=i=>{const x=P().tasks[i];x.st=x.st===2?0:2;save();detail()};

function detail(){
 const p=P(),t=(p.tasks=p.tasks||[]);t.forEach(x=>{x.cl=x.cl||[];x.pr=x.pr??1;x.st=x.st??0});
 const vw=mob()?"list":view; /* am Handy nur die Liste (das Board braucht Maus-Ziehen) */
 $("pwrap").style.display="none";$("pv").style.display="block";
 $("pv").innerHTML=`<div class="top"><div style="display:flex;gap:12px;align-items:center"><button class="btn" id="pb" style="background:none;border:1px solid var(--line);box-shadow:none">←</button><h1>${esc(p.n)}</h1><button class="x e" id="pen" title="Projekt bearbeiten">✎</button></div><div class="ntabs vt" style="margin:0"><button id="vb" class="${vw==="board"?"on":""}">Board</button><button id="vl" class="${vw==="list"?"on":""}">Liste</button></div></div>
 <div class="grid" id="pg2">
  <div class="card w" data-w="neu" data-t="Neue Aufgabe" data-c="12"><div class="add" style="margin:0"><input id="tn" placeholder="Neue Aufgabe …"><button class="btn" id="ta">Hinzufügen</button></div></div>
  ${vw==="board"?[0,1,2].map(s=>`<div class="kcol w" data-w="s${s}" data-t="${ST[s]}" data-c="4" data-s="${s}"><h3>${ST[s]} <span>${t.filter(x=>x.st===s).length}</span></h3>${t.map((x,i)=>x.st===s?card(x,i):"").join("")}</div>`).join(""):`<div id="plist" class="card w" data-w="liste" data-t="Aufgabenliste" data-c="12"><ul>${t.map(row).join("")||'<p class="muted">Noch keine Aufgaben.</p>'}</ul></div>`}
 </div>`;
 Lay.mount($("pg2"),"projekt-"+vw);Lay.btn($("pv").querySelector(".top"));
 const v=$("pv");
 $("pb").onclick=()=>{cur=-1;projects()};
 $("pen").onclick=()=>pe(cur);
 $("vb").onclick=()=>{view="board";detail()};$("vl").onclick=()=>{view="list";detail()};
 const addT=()=>{const s=$("tn").value.trim();if(!s)return;t.push({t:s,st:0,pr:1,d:"",l:"",n:"",cl:[]});save();detail()};
 $("ta").onclick=addT;$("tn").onkeydown=e=>{if(e.key==="Enter")addT()};
 v.querySelectorAll(".tk,.tr").forEach(el=>el.onclick=e=>{if(e.target.closest("input"))return;openT(+el.dataset.i)});
 v.querySelectorAll(".tk").forEach(el=>el.ondragstart=e=>e.dataTransfer.setData("text/plain",el.dataset.i));
 v.querySelectorAll(".kcol").forEach(c=>{c.ondragover=e=>{e.preventDefault();c.classList.add("over")};c.ondragleave=()=>c.classList.remove("over");
  c.ondrop=e=>{e.preventDefault();const i=+e.dataTransfer.getData("text/plain");if(t[i]){t[i].st=+c.dataset.s;save();detail()}}})}

/* Aufgaben-Fenster (alle Felder direkt bearbeitbar) */
function openT(i){tc=i;const x=P().tasks[i];$("mt").value=x.t;$("ms").value=x.st;$("mp").value=x.pr;$("md").value=x.d||"";$("ml").value=x.l||"";$("mn").value=x.n||"";cl();Files.mount($("mfi"),x);$("tm").style.display="flex"}
function cl(){const x=P().tasks[tc];$("mcl").innerHTML=x.cl.map((c,j)=>`<li class="row ${c.done?"done":""}"><input type="checkbox" ${c.done?"checked":""} data-change="cck(${j})"><span>${esc(c.t)}</span><button class="x e" data-click="cce(${j})" title="Bearbeiten">✎</button><button class="x" data-click="ccx(${j})">×</button></li>`).join("")}
window.cck=j=>{const c=P().tasks[tc].cl[j];c.done=!c.done;save();cl()};
window.cce=j=>{const c=P().tasks[tc].cl[j];editItem("Punkt bearbeiten",[{k:"t",label:"Text",req:1}],{t:c.t},v=>{c.t=v.t;save();cl()})};
window.ccx=j=>{P().tasks[tc].cl.splice(j,1);save();cl()};
$("mca").onclick=()=>{const v=$("mci").value.trim();if(!v)return;P().tasks[tc].cl.push({t:v,done:false});$("mci").value="";save();cl()};
$("mci").onkeydown=e=>{if(e.key==="Enter")$("mca").click()};
[["mt","t"],["ms","st",1],["mp","pr",1],["md","d"],["ml","l"],["mn","n"]].forEach(([id,k,num])=>$(id).addEventListener("input",()=>{if(tc<0)return;P().tasks[tc][k]=num?+$(id).value:$(id).value;save()}));
const closeT=()=>{$("tm").style.display="none";tc=-1;Files.release();detail()};
$("mok").onclick=closeT;
$("tm").onclick=e=>{if(e.target===$("tm"))closeT()};
$("mdel").onclick=()=>{Files.purge(P().tasks[tc]);P().tasks.splice(tc,1);save();closeT()};
try{const o=sessionStorage.getItem("openProj");if(o!==null){sessionStorage.removeItem("openProj");cur=+o}}catch(e){}
onRender(projects);
