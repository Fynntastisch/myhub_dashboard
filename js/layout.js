/* layout.js – frei anpassbare Kacheln auf jeder Seite: verschieben, Größe ändern, ausblenden.
   Eine Kachel ist ein Element mit data-w="id" (optional data-t="Titel", data-c="Standardbreite 1-12") direkt in einem Raster
   mit data-lay="schlüssel". Das Layout wird pro Raster in S.layouts[schlüssel] gespeichert (Übersicht: S.layout, wie bisher). */
const Lay=(()=>{
const KEY0=(location.pathname.split("/").pop()||"index.html").replace(/\.html$/,"")||"index";
const SZ=[3,4,6,8,12],MINC=3,HMIN=90;
let grids=[];
const q=(r,s)=>[...r.querySelectorAll(s)];

/* Speicher: Übersicht nutzt weiter S.layout, alle anderen Raster S.layouts[key] */
function store(k){
 if(k==="index"){if(!Array.isArray(S.layout))S.layout=[];return S.layout}
 if(!S.layouts||typeof S.layouts!=="object"||Array.isArray(S.layouts))S.layouts={};
 if(!Array.isArray(S.layouts[k]))S.layouts[k]=[];return S.layouts[k]}
function put(k,a){if(k==="index")S.layout=a;else{store(k);S.layouts[k]=a}}
const tiles=gr=>q(gr.el,"[data-w]");
const defC=e=>{if(e.dataset.c)return +e.dataset.c;const m=/\bs(\d+)\b/.exec(e.className);return m?+m[1]:12};

/* Eintragsliste mit dem tatsächlichen Inhalt abgleichen: fehlende Kacheln ergänzen, unbekannte entfernen */
function norm(gr){
 const els=tiles(gr),ids=els.map(e=>e.dataset.w),seen=Object.create(null);
 /* bei dynamischen Rastern (data-dyn, z. B. Projektliste) bleiben Einträge noch nicht vorhandener Kacheln erhalten */
 const L=store(gr.key).filter(l=>l&&typeof l.id==="string"&&!seen[l.id]&&(seen[l.id]=1)&&(gr.dyn||ids.includes(l.id)));
 els.forEach(e=>{if(!seen[e.dataset.w]){seen[e.dataset.w]=1;L.push({id:e.dataset.w,c:defC(e),h:0,on:1})}});
 L.forEach(l=>{l.c=Math.min(12,Math.max(2,Math.round(+l.c)||6));l.h=+l.h>0?Math.round(+l.h):0;l.on=l.on?1:0});
 put(gr.key,L);return L}

/* Bedienelemente einer Kachel: Griff, Pfeile, Breite, Höhe, Ausblenden + Ecke zum Größe ändern */
const watched=new WeakSet();
const mo=new MutationObserver(ms=>ms.forEach(m=>{if(m.target.dataset&&m.target.dataset.w)ensure(m.target)}));
function ensure(t){
 t.classList.add("w");
 if(!watched.has(t)){watched.add(t);mo.observe(t,{childList:true})}
 if(!t.querySelector(":scope>.wt"))t.insertAdjacentHTML("afterbegin",'<div class="wt"><button class="gp" title="Gedrückt halten und ziehen: verschieben">⠿</button><button data-a="l" title="Eine Position nach vorne">‹</button><button data-a="r" title="Eine Position nach hinten">›</button><button data-a="s" title="Breite wechseln">↔</button><button data-a="h" class="ha" title="Höhe wieder automatisch">↕</button><button data-a="x" title="Ausblenden">×</button></div>');
 if(!t.querySelector(":scope>.rz"))t.insertAdjacentHTML("beforeend",'<span class="rz" title="Ziehen: Größe ändern · Doppelklick: Höhe automatisch"></span>')}

function apply(gr){
 const L=norm(gr),map={};tiles(gr).forEach(e=>map[e.dataset.w]=e);
 L.forEach((l,i)=>{const t=map[l.id];if(!t)return;ensure(t);
  t.style.setProperty("--c",l.c);t.style.order=i;t.style.display=l.on?"":"none";
  t.style.height=l.h?l.h+"px":"";t.classList.toggle("hfix",!!l.h)});
 const hid=L.filter(l=>!l.on&&map[l.id]);
 gr.ll.innerHTML=hid.map(l=>`<button class="btn" data-show="${esc(l.id)}">+ ${esc(map[l.id].dataset.t||l.id)}</button>`).join("")||'<span class="muted">Alle Kacheln sind sichtbar.</span>'}
const commit=gr=>{save();apply(gr)};

/* Verschieben per Zeigergerät (Maus, Touch, Stift) am Griff */
function startDrag(gr,t,e){
 const id=t.dataset.w,gh=document.createElement("div");
 gh.className="gh";gh.textContent=t.dataset.t||id;document.body.appendChild(gh);
 t.classList.add("drag");
 let tgt=null,before=true,px=e.clientX,py=e.clientY;
 const mark=()=>tiles(gr).forEach(x=>{x.classList.toggle("ov-b",x===tgt&&before);x.classList.toggle("ov-a",x===tgt&&!before)});
 const place=()=>{gh.style.left=px+14+"px";gh.style.top=py+14+"px";
  const hit=document.elementsFromPoint(px,py).map(x=>x.closest&&x.closest("[data-w]")).find(x=>x&&x!==t&&gr.el.contains(x));
  tgt=hit||null;
  if(hit){const r=hit.getBoundingClientRect(),wide=r.width>gr.el.clientWidth*.85;hit.toggleAttribute("data-vert",wide);before=wide?(py-r.top)<r.height/2:(px-r.left)<r.width/2}
  mark()};
 const mv=ev=>{px=ev.clientX;py=ev.clientY;place()};
 const iv=setInterval(()=>{if(py<70)scrollBy(0,-16);else if(py>innerHeight-70)scrollBy(0,16);else return;place()},30);
 const end=ev=>{
  clearInterval(iv);removeEventListener("pointermove",mv);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);
  gh.remove();t.classList.remove("drag");tiles(gr).forEach(x=>x.classList.remove("ov-b","ov-a"));
  if(ev.type==="pointerup"&&tgt){const L=norm(gr),i=L.findIndex(l=>l.id===id);
   if(i>=0){const it=L.splice(i,1)[0],j=L.findIndex(l=>l.id===tgt.dataset.w);if(j<0)L.push(it);else L.splice(before?j:j+1,0,it);commit(gr)}}};
 addEventListener("pointermove",mv);addEventListener("pointerup",end);addEventListener("pointercancel",end);place()}

/* Größe ändern an der Ecke: Breite rastet auf das 12er-Raster ein, Höhe ist frei (Doppelklick = automatisch) */
function startResize(gr,t,e){
 const l=norm(gr).find(x=>x.id===t.dataset.w);if(!l)return;
 const gap=parseFloat(getComputedStyle(gr.el).columnGap)||18,colW=(gr.el.clientWidth+gap)/12,r=t.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;
 let c=l.c,hh=l.h,setH=!!l.h;t.classList.add("rzing");
 const label=()=>{t.dataset.sz=(mob()?"":"Breite "+c+"/12")+(setH?(mob()?"":" · ")+"Höhe "+hh+" px":"")};
 const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;
  if(!mob()){c=Math.max(MINC,Math.min(12,Math.round((r.width+dx+gap)/colW)));t.style.setProperty("--c",c)}
  if(setH||Math.abs(dy)>8){setH=true;hh=Math.max(HMIN,Math.round(r.height+dy));t.style.height=hh+"px";t.classList.add("hfix")}
  label()};
 const end=ev=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",end);removeEventListener("pointercancel",end);
  t.classList.remove("rzing");delete t.dataset.sz;
  if(ev.type==="pointerup"){l.c=c;l.h=setH?hh:0;commit(gr)}else apply(gr)};
 addEventListener("pointermove",mv);addEventListener("pointerup",end);addEventListener("pointercancel",end);label()}

/* Raster einrichten */
function mount(el,key){
 if(!el)return null;if(el._lay){apply(el._lay);return el._lay}
 grids=grids.filter(g=>g.el.isConnected);
 const gr={el,key:key||el.dataset.lay||KEY0,dyn:el.hasAttribute("data-dyn")};el._lay=gr;el.classList.add("lg");
 const lib=document.createElement("div");lib.className="card lib";
 lib.innerHTML='<h3>Seite anpassen</h3><p class="muted">Verschieben: am Griff ⠿ ziehen (oder mit ‹ ›). Größe ändern: Ecke unten rechts ziehen, Doppelklick auf die Ecke setzt die Höhe zurück. Mit × wird eine Kachel ausgeblendet.</p><div class="ll"></div><button class="btn lrst">Layout zurücksetzen</button>';
 el.prepend(lib);gr.lib=lib;gr.ll=lib.querySelector(".ll");
 el.addEventListener("pointerdown",e=>{if(e.button>0||!document.body.classList.contains("edit"))return;
  const g=e.target.closest(".gp");if(g){e.preventDefault();return startDrag(gr,g.closest("[data-w]"),e)}
  const z=e.target.closest(".rz");if(z){e.preventDefault();startResize(gr,z.closest("[data-w]"),e)}});
 el.addEventListener("dblclick",e=>{const z=e.target.closest(".rz");if(!z)return;
  const l=norm(gr).find(x=>x.id===z.closest("[data-w]").dataset.w);if(l){l.h=0;commit(gr)}});
 el.addEventListener("click",e=>{
  const s=e.target.closest("[data-show]");
  if(s){const l=norm(gr).find(x=>x.id===s.dataset.show);if(l){l.on=1;commit(gr)}return}
  if(e.target.closest(".lrst")){put(gr.key,[]);commit(gr);return}
  const b=e.target.closest(".wt button[data-a]");if(!b)return;
  const L=norm(gr),have=new Set(tiles(gr).map(x=>x.dataset.w)),i=L.findIndex(l=>l.id===b.closest("[data-w]").dataset.w);if(i<0)return;const a=b.dataset.a;
  if(a==="x")L[i].on=0;
  else if(a==="s")L[i].c=SZ.find(v=>v>L[i].c)||SZ[0];
  else if(a==="h")L[i].h=0;
  else{const d=a==="l"?-1:1;let j=i+d;while(L[j]&&(!L[j].on||!have.has(L[j].id)))j+=d;if(L[j])[L[i],L[j]]=[L[j],L[i]]}
  commit(gr)});
 grids.push(gr);apply(gr);return gr}

/* „Anpassen“-Knopf in der Seitenkopfzeile */
function setEdit(on){document.body.classList.toggle("edit",on);q(document,".editb").forEach(b=>b.textContent=on?"✓ Fertig":"✎ Anpassen")}
function btn(top){
 if(!top||top.querySelector(".editb"))return;
 const b=document.createElement("button");b.className="btn editb";b.textContent=document.body.classList.contains("edit")?"✓ Fertig":"✎ Anpassen";
 b.onclick=()=>setEdit(!document.body.classList.contains("edit"));
 const rest=[...top.children].slice(1);
 if(rest.length){const w=document.createElement("div");w.className="tact";rest.forEach(k=>w.appendChild(k));w.appendChild(b);top.appendChild(w)}
 else top.appendChild(b)}

const drop=(key,id)=>put(key,store(key).filter(l=>l.id!==id));
const refresh=el=>{grids=grids.filter(g=>g.el.isConnected);grids.forEach(g=>{if(!el||g.el===el)apply(g)})};
q(document,"[data-lay]").forEach(el=>mount(el));
btn(document.querySelector("section.page .top"));
onRender(()=>refresh());
return{mount,refresh,btn,setEdit,drop}
})();
