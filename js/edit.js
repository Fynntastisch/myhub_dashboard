/* edit.js – gemeinsamer Bearbeiten-Dialog für alle Einträge: editItem(titel, felder, daten, beiSpeichern) */
(()=>{
const box=document.createElement("div");box.className="modal";box.id="edm";
box.innerHTML='<div class="card mc"><h3 id="edt"></h3><div id="edf"></div><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:8px"><button class="btn" id="edc" style="background:rgba(255,255,255,.1);box-shadow:none">Abbrechen</button><button class="btn" id="eds">Speichern</button></div></div>';
document.body.appendChild(box);
let fields=[],cb=null;const g=id=>document.getElementById(id);
const close=()=>{box.style.display="none";cb=null};
const e2=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function submit(){const v={};
 for(const f of fields){const el=g("ef_"+f.k);let x=f.type==="check"?el.checked:el.value;
  if(f.type==="number"){x=String(x).replace(",",".").trim();x=x===""?NaN:parseFloat(x)}
  else if(typeof x==="string"&&f.type!=="textarea")x=x.trim();
  if(f.req&&(x===""||(typeof x==="number"&&isNaN(x)))){el.focus();el.style.borderColor="#f87171";return}
  v[f.k]=x}
 const f=cb;close();if(f)f(v)}
window.editItem=(title,fl,data,onSave)=>{fields=fl;cb=onSave;g("edt").textContent=title;
 g("edf").innerHTML=fl.map(f=>{const val=data[f.k]??"",id="ef_"+f.k,lab=`<label class="muted" style="font-size:.78rem;display:block;margin-bottom:4px">${e2(f.label)}</label>`;let el;
  if(f.type==="select")el=`<select id="${id}">${f.opts.map(o=>`<option value="${e2(o[0])}" ${String(o[0])===String(val)?"selected":""}>${e2(o[1])}</option>`).join("")}</select>`;
  else if(f.type==="textarea")el=`<textarea id="${id}" rows="4">${e2(val)}</textarea>`;
  else if(f.type==="check")el=`<input id="${id}" type="checkbox" ${val?"checked":""}>`;
  else el=`<input id="${id}" type="${f.type==="number"?"text":(f.type||"text")}" ${f.type==="number"?'inputmode="decimal"':""} value="${e2(f.type==="number"&&val!==""?String(val).replace(".",","):val)}">`;
  return `<div style="margin-bottom:2px">${lab}${el}</div>`}).join("");
 box.style.display="flex";const first=g("ef_"+fl[0].k);if(first){first.focus();if(first.select&&first.type!=="date"&&first.type!=="time")first.select()}};
g("eds").onclick=submit;g("edc").onclick=close;
box.onclick=e=>{if(e.target===box)close()};
box.addEventListener("keydown",e=>{if(e.key==="Escape")close();else if(e.key==="Enter"&&e.target.tagName==="INPUT"&&e.target.type!=="checkbox"){e.preventDefault();submit()}});
})();
