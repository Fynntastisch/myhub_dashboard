/* nav.js – Seitenleiste frei einrichten: eigene Kategorien, Seiten ein-/ausblenden, alles per Ziehen anordnen.
   Gespeichert in S.nav = {cats:[{id,n,items:[Seiten-IDs]}], off:[Seiten-IDs]} (wird wie alles andere synchronisiert).
   Der Editor steht in den Einstellungen (Element #navedit). */
(()=>{
const PAGES=[
 {id:"index",f:"index.html",i:"◈",t:"Übersicht"},{id:"projekte",f:"projekte.html",i:"▣",t:"Projekte"},
 {id:"kalender",f:"kalender.html",i:"▦",t:"Kalender"},{id:"notizen",f:"notizen.html",i:"✎",t:"Notizen"},
 {id:"schule",f:"schule.html",i:"❖",t:"Schule"},{id:"planer",f:"planer.html",i:"◷",t:"Planer"},
 {id:"sammlung",f:"sammlung.html",i:"★",t:"Sammlung"},{id:"gesundheit",f:"gesundheit.html",i:"♥",t:"Gesundheit"},
 {id:"finanzen",f:"finanzen.html",i:"€",t:"Finanzen"},{id:"datenbank",f:"datenbank.html",i:"⛁",t:"Datenbank"},{id:"einstellungen",f:"einstellungen.html",i:"⚙",t:"Einstellungen"}];
const PG=Object.create(null);PAGES.forEach(p=>PG[p.id]=p);
const CUR=(location.pathname.split("/").pop()||"index.html");

/* Daten abgleichen: jede Seite steht genau einmal (in einer Kategorie oder bei „Nicht angezeigt“) */
function norm(){
 let N=S.nav;
 if(!N||typeof N!=="object"||!Array.isArray(N.cats))N=S.nav={cats:[{id:"main",n:"Hauptmenü",items:PAGES.filter(p=>p.id!=="einstellungen").map(p=>p.id)},{id:"more",n:"Weiteres",items:["einstellungen"]}],off:[]};
 if(!Array.isArray(N.off))N.off=[];
 const seen=Object.create(null);
 N.cats=N.cats.filter(c=>c&&typeof c.id==="string"&&c.id!=="pool");
 N.cats.forEach(c=>{c.n=String(c.n||"");c.items=(Array.isArray(c.items)?c.items:[]).filter(id=>PG[id]&&!seen[id]&&(seen[id]=1))});
 N.off=N.off.filter(id=>PG[id]&&id!=="einstellungen"&&!seen[id]&&(seen[id]=1));
 if(!N.cats.length)N.cats.push({id:"main",n:"",items:[]});
 PAGES.forEach(p=>{if(!seen[p.id])N.cats[0].items.push(p.id)}); /* neue Seiten landen in der ersten Kategorie */
 return N}

function renderNav(){
 const nav=document.querySelector("nav"),a=$("sbtn2");if(!nav||!a)return;
 nav.querySelectorAll(".nlabel,a.ni").forEach(e=>e.remove());
 const N=norm();let h="";
 N.cats.forEach(c=>{const v=c.items;if(!v.length)return;
  if(c.n)h+=`<div class="nlabel">${esc(c.n)}</div>`;
  v.forEach(id=>{const p=PG[id];h+=`<a class="ni${p.f===CUR?" on":""}" href="${p.f}" title="${p.t}"><i>${p.i}</i><span>${p.t}</span></a>`})});
 a.insertAdjacentHTML("afterend",h)}

/* ---------- Editor ---------- */
const box=$("navedit");
const row=id=>{const p=PG[id];return `<div class="np" data-p="${id}"><span class="ng" title="Ziehen zum Verschieben">⠿</span><i>${p.i}</i><span class="npt">${p.t}</span></div>`};
function editor(){
 if(!box)return;const N=norm();
 box.innerHTML=`<div class="ne">${N.cats.map(c=>`<div class="nc" data-c="${esc(c.id)}"><div class="nch"><span class="ng" title="Kategorie verschieben">⠿</span><input class="ncn" value="${esc(c.n)}" placeholder="Ohne Titel (keine Überschrift)" maxlength="30">${N.cats.length>1?'<button class="x" data-del title="Kategorie löschen">×</button>':""}</div><div class="nci">${c.items.map(row).join("")||'<small class="muted">Leer – Seiten hierher ziehen</small>'}</div></div>`).join("")}
 <div class="nc pool" data-c="pool"><div class="nch"><b>Nicht in der Seitenleiste</b></div><div class="nci">${N.off.map(row).join("")||'<small class="muted">Seiten hierher ziehen, um sie auszublenden</small>'}</div></div></div>
 <div class="add"><button class="btn" id="nadd">+ Kategorie</button><button class="btn" id="nrst" style="background:rgba(255,255,255,.1);box-shadow:none">Zurücksetzen</button></div>`}
const done=()=>{save();renderNav();editor()};

function drag(e,el,kind){
 e.preventDefault();
 const gh=document.createElement("div");gh.className="gh";
 gh.textContent=kind==="row"?el.querySelector(".npt").textContent:(el.querySelector(".ncn").value||"Kategorie");
 document.body.appendChild(gh);el.classList.add("drag");
 let px=e.clientX,py=e.clientY,tgt=null;
 const clear=()=>box.querySelectorAll(".ov-b,.ov-a,.ov-in").forEach(x=>x.classList.remove("ov-b","ov-a","ov-in"));
 const place=()=>{
  gh.style.left=px+14+"px";gh.style.top=py+14+"px";clear();tgt=null;
  const els=document.elementsFromPoint(px,py),near=s=>els.map(x=>x.closest&&x.closest(s)).find(x=>x&&x!==el&&box.contains(x));
  if(kind==="row"){
   const r=near(".np");
   if(r){const b=r.getBoundingClientRect();tgt={t:"row",el:r,before:py<b.top+b.height/2};r.classList.add(tgt.before?"ov-b":"ov-a")}
   else{const c=near(".nc");if(c){tgt={t:"box",el:c};c.classList.add("ov-in")}}
  }else{
   const c=near(".nc:not(.pool)");
   if(c){const b=c.getBoundingClientRect();tgt={t:"cat",el:c,before:py<b.top+b.height/2};c.classList.add(tgt.before?"ov-b":"ov-a")}}};
 const mv=ev=>{px=ev.clientX;py=ev.clientY;place()};
 const iv=setInterval(()=>{if(py<70)scrollBy(0,-16);else if(py>innerHeight-70)scrollBy(0,16);else return;place()},30);
 const end=ev=>{
  clearInterval(iv);removeEventListener("pointermove",mv);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);
  gh.remove();el.classList.remove("drag");clear();
  if(ev.type!=="pointerup"||!tgt)return;
  const N=norm();
  if(kind==="row"){
   const id=el.dataset.p,cid=tgt.t==="row"?tgt.el.closest(".nc").dataset.c:tgt.el.dataset.c;
   if(cid==="pool"&&id==="einstellungen")return; /* Einstellungen bleiben immer erreichbar */
   N.cats.forEach(c=>c.items=c.items.filter(x=>x!==id));N.off=N.off.filter(x=>x!==id);
   const list=cid==="pool"?N.off:(N.cats.find(c=>c.id===cid)||{}).items;if(!list)return;
   const i=tgt.t==="row"?list.indexOf(tgt.el.dataset.p)+(tgt.before?0:1):list.length;
   list.splice(Math.max(0,i),0,id);
  }else{
   const cid=el.dataset.c,k=N.cats.findIndex(c=>c.id===cid),it=N.cats.splice(k,1)[0],j=N.cats.findIndex(c=>c.id===tgt.el.dataset.c);
   N.cats.splice(j<0?N.cats.length:j+(tgt.before?0:1),0,it)}
  done()};
 addEventListener("pointermove",mv);addEventListener("pointerup",end);addEventListener("pointercancel",end);place()}

if(box){
 box.addEventListener("pointerdown",e=>{if(e.button>0)return;const g=e.target.closest(".ng");if(!g)return;
  const r=g.closest(".np");if(r)return drag(e,r,"row");
  const c=g.closest(".nc");if(c&&!c.classList.contains("pool"))drag(e,c,"cat")});
 box.addEventListener("change",e=>{const i=e.target.closest(".ncn");if(!i)return;
  const c=norm().cats.find(x=>x.id===i.closest(".nc").dataset.c);if(c){c.n=i.value.trim();save();renderNav()}});
 box.addEventListener("click",e=>{
  const d=e.target.closest("[data-del]");
  if(d){const N=norm(),k=N.cats.findIndex(c=>c.id===d.closest(".nc").dataset.c);if(k<0||N.cats.length<2)return;
   const c=N.cats.splice(k,1)[0];N.cats[Math.max(0,k-1)].items.push(...c.items);done();return}
  if(e.target.closest("#nadd")){const N=norm();N.cats.push({id:"c"+Date.now().toString(36),n:"Neue Kategorie",items:[]});done();
   const ins=box.querySelectorAll(".ncn");const l=ins[ins.length-1];if(l){l.focus();l.select()}return}
  if(e.target.closest("#nrst")){S.nav=null;done()}})}

renderNav();editor();
onRender(()=>{renderNav();editor()});
})();
