/* files.js – Anhänge (Screenshots, Dateien) für Aufgaben. Gespeichert im privaten Supabase-Bucket "attachments" (sql/storage.sql),
   in der Aufgabe steht nur die Liste task.files = [{id, n: Name, s: Größe, t: Typ, p: Pfad}]. */
const Files=(()=>{
const B="attachments",MAX=10*1024*1024,cache=Object.create(null);
let active=null;
const can=()=>!!(typeof cloudOn!=="undefined"&&cloudOn&&typeof sb!=="undefined"&&sb&&typeof uid!=="undefined"&&uid);
/* nur Pfade im eigenen Ordner zulassen (Schutz vor manipulierten Backups) */
const okp=f=>f&&typeof f.p==="string"&&!f.p.includes("..")&&(!uid||f.p.startsWith(uid+"/"));
const icon=t=>/^image\//.test(t)?"🖼":/pdf/.test(t)?"📕":/zip|rar|7z|tar/.test(t)?"🗜":/word|document/.test(t)?"📝":/sheet|excel|csv/.test(t)?"📊":/video\//.test(t)?"🎞":/audio\//.test(t)?"🎵":"📄";
const fsz=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1).replace(".",",")+" MB";
const errT=e=>/mime|not supported|not allowed/i.test(e.message||"")?"Dieser Dateityp ist nicht erlaubt (erlaubt: Bilder, PDF, Office-Dateien, Text, CSV, ZIP).":/bucket not found/i.test(e.message||"")?"Der Datei-Speicher ist noch nicht eingerichtet: sql/storage.sql im Supabase SQL-Editor ausführen.":(e.message||String(e));

async function urls(list){
 const now=Date.now(),need=list.filter(f=>!cache[f.p]||cache[f.p].e<now);
 if(!need.length||!can())return;
 try{const{data}=await sb.storage.from(B).createSignedUrls(need.map(f=>f.p),3600);
  (data||[]).forEach(d=>{if(d&&d.signedUrl&&d.path)cache[d.path]={u:d.signedUrl,e:now+3300e3}})}catch(e){}}

async function draw(st){
 const{owner,el}=st,L=(owner.files||[]).filter(okp);
 await urls(L);if(!el.isConnected)return;
 const ok=can();
 el.innerHTML=`<div class="fl">${L.map(f=>{const u=cache[f.p]&&cache[f.p].u,img=/^image\//.test(f.t)&&u;
  return `<div class="fi">${img?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer"><img src="${esc(u)}" alt=""></a>`:`<a class="fc" ${u?`href="${esc(u)}" target="_blank" rel="noopener noreferrer"`:""}>${icon(f.t)}</a>`}<div class="fn"><span title="${esc(f.n)}">${esc(f.n)}</span><small class="muted">${fsz(f.s)}</small></div><button class="x" data-rm="${esc(f.id)}" title="Entfernen">×</button></div>`}).join("")}</div>`+
 `<div class="fa">${ok?`<button class="btn" data-pick>＋ Datei / Screenshot</button><input type="file" multiple hidden><small class="muted">Datei hierher ziehen oder Screenshot mit Strg+V einfügen (max. 10 MB)</small>`:'<small class="muted">Zum Hochladen von Dateien bitte anmelden – Anhänge werden in der Cloud gespeichert.</small>'}</div><div class="fm"></div>`}

const msg=(st,t,ok)=>{const m=st.el.querySelector(".fm");if(m){m.textContent=t;m.className="fm"+(ok?" ok":"")}};
function nameOf(f){const n=f.name||"";if(!n||/^image\.(png|jpe?g|gif|webp)$/i.test(n)){const d=new Date(),p=x=>String(x).padStart(2,"0"),ext=(f.type.split("/")[1]||"png").replace("jpeg","jpg");
 return `Screenshot ${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}.${p(d.getSeconds())}.${ext}`}return n}
async function add(st,list){
 if(!can())return msg(st,"Zum Hochladen bitte anmelden.");
 for(const f of list){
  if(f.size>MAX){msg(st,`„${f.name}“ ist größer als 10 MB.`);continue}
  const name=nameOf(f);msg(st,"Lade hoch: "+name+" …",1);
  try{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6),safe=name.replace(/[^\w.\-]+/g,"_").slice(-80),p=`${uid}/${id}-${safe}`;
   const{error}=await sb.storage.from(B).upload(p,f,{contentType:f.type||undefined,upsert:false});if(error)throw error;
   (st.owner.files=st.owner.files||[]).push({id,n:name,s:f.size,t:f.type||"",p});save();st.change();await draw(st)}
  catch(e){msg(st,errT(e));return}}}
async function rem(st,id){
 const f=(st.owner.files||[]).find(x=>x.id===id);if(!f)return;
 try{if(can())await sb.storage.from(B).remove([f.p])}catch(e){}
 st.owner.files=st.owner.files.filter(x=>x.id!==id);if(!st.owner.files.length)delete st.owner.files;save();st.change();draw(st)}

function mount(el,owner,change){
 const st={owner,el,change:change||(()=>{})};active=st;el._fz=st;el.classList.add("fz");
 if(!el._fzb){el._fzb=1;
  el.addEventListener("click",e=>{const s=el._fz;
   if(e.target.closest("[data-pick]")){const i=el.querySelector('input[type=file]');if(i)i.click();return}
   const r=e.target.closest("[data-rm]");if(r)rem(s,r.dataset.rm)});
  el.addEventListener("change",e=>{if(e.target.matches('input[type=file]')){add(el._fz,[...e.target.files]);e.target.value=""}});
  el.addEventListener("dragover",e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files")){e.preventDefault();el.classList.add("drop")}});
  el.addEventListener("dragleave",e=>{if(!el.contains(e.relatedTarget))el.classList.remove("drop")});
  el.addEventListener("drop",e=>{if(!(e.dataTransfer&&e.dataTransfer.files.length))return;e.preventDefault();el.classList.remove("drop");add(el._fz,[...e.dataTransfer.files])})}
 draw(st)}
document.addEventListener("paste",e=>{
 const st=active;if(!st||!st.el.isConnected||st.el.offsetParent===null)return;
 const fs=[...((e.clipboardData&&e.clipboardData.files)||[])];if(!fs.length)return;e.preventDefault();add(st,fs)});

/* Dateien einer oder mehrerer Aufgaben aus dem Speicher löschen (beim Löschen der Aufgabe) */
function purge(...owners){const p=owners.flatMap(o=>(o&&o.files||[]).map(f=>f.p));if(p.length&&can())sb.storage.from(B).remove(p).catch(()=>{})}

/* Eigenes Fenster (für die Aufgaben auf der Übersicht) */
let modal=null;
function open(owner,title,change){
 if(!modal){modal=document.createElement("div");modal.className="modal";modal.id="fmod";
  modal.innerHTML='<div class="card mc"><h3 id="fmt"></h3><div id="fmb"></div><div style="text-align:right;margin-top:14px"><button class="btn" id="fmx">Fertig</button></div></div>';
  document.body.appendChild(modal);
  const close=()=>{modal.style.display="none";active=null;const f=modal._cb;modal._cb=null;if(f)f()};
  modal.querySelector("#fmx").onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&modal.style.display==="flex")close()})}
 modal._cb=change;modal.querySelector("#fmt").textContent=title;modal.style.display="flex";
 mount(modal.querySelector("#fmb"),owner,()=>{})}
const release=()=>{active=null};
return{mount,open,purge,release}
})();
