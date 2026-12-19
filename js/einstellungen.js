/* einstellungen.js – Name, Kalender, Wetter-Ort, Farbthema, Erinnerungen, Backup, Konto */
function themes(){$("thd").innerHTML=Object.keys(THEMES).map(k=>`<button style="background:${THEMES[k][0]};color:${THEMES[k][0]}" class="${(S.theme||"purple")===k?"on":""}" data-click="sth('${k}')" title="${k}"></button>`).join("")}
window.sth=k=>{S.theme=k;save();applyTheme();themes()};
function fill(){$("sn").value=S.name;$("sc").value=S.cal;$("sk").value=S.key;$("sw").value=S.city||"Hennef";$("snt").checked=!!S.notify;themes()}
onRender(fill);
$("ssave").onclick=()=>{S.name=$("sn").value.trim();S.cal=$("sc").value.trim();S.key=$("sk").value.trim();S.city=$("sw").value.trim()||"Hennef";save();prof();$("ssave").textContent="Gespeichert ✓";setTimeout(()=>$("ssave").textContent="Speichern",1500)};
$("snt").onchange=()=>{if(!$("snt").checked){S.notify=false;save();return}
 if(!("Notification" in window)){alert("Dieser Browser unterstützt keine Benachrichtigungen.");$("snt").checked=false;return}
 Notification.requestPermission().then(p=>{S.notify=p==="granted";$("snt").checked=S.notify;save()})};
$("exp").onclick=()=>{const b=new Blob([JSON.stringify(cloudData(),null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="myhub-backup-"+ymd(new Date())+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
/* Backup-Import: Datei prüfen und bereinigen, bevor sie in die Daten übernommen wird */
const BAD=new Set(["__proto__","constructor","prototype"]);
const LISTK=["tasks","projects","events","habits","hw","exams","grades","cards","ttTimes","blocks","marks","watch","log","pages","folders","inbox","fin","goals","subs","layout"];
const OBJK=["tt","reviews","health","focus","finStart","finAnchor","layouts","nav","gradeCfg","geo"];
const STRK=["name","cal","notes","theme","city","waterUnit"];
function clean(v,d){
 if(d>12)return undefined;
 if(typeof v==="string")return v.slice(0,200000);
 if(typeof v==="number")return Number.isFinite(v)?v:undefined;
 if(typeof v==="boolean"||v===null)return v;
 if(Array.isArray(v))return v.slice(0,20000).map(x=>clean(x,d+1)).filter(x=>x!==undefined);
 if(v&&typeof v==="object"){const o={};for(const k of Object.keys(v)){if(BAD.has(k))continue;const c=clean(v[k],d+1);if(c!==undefined)o[k]=c}return o}
 return undefined}
const okPath=p=>typeof p==="string"&&!p.includes("..")&&!!uid&&p.startsWith(uid+"/");
const fixFiles=t=>{if(t&&Array.isArray(t.files)){t.files=t.files.filter(f=>f&&okPath(f.p));if(!t.files.length)delete t.files}};
function sanitize(d){
 const o={};
 for(const k of Object.keys(d)){
  if(k==="key"||BAD.has(k))continue;
  const v=clean(d[k],0);if(v===undefined)continue;
  if(LISTK.includes(k)){if(!Array.isArray(v))continue}
  else if(OBJK.includes(k)){if(!v||typeof v!=="object"||Array.isArray(v))continue}
  else if(STRK.includes(k)){if(typeof v!=="string")continue}
  else if(k==="notify"){if(typeof v!=="boolean")continue}
  else if(k==="glassMl"||k==="waterGoal"){if(typeof v!=="number"||!(v>0&&v<20000))continue}
  o[k]=v}
 if(o.marks)o.marks=o.marks.filter(m=>m&&typeof m==="object"&&/^https?:\/\//i.test(String(m.u||"")));
 (o.tasks||[]).forEach(fixFiles);(o.projects||[]).forEach(p=>(p&&p.tasks||[]).forEach(fixFiles));
 return o}
$("imp").onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{if(f.size>5*1024*1024)throw 0;const d=JSON.parse(await f.text());if(!d||typeof d!=="object"||Array.isArray(d))throw 0;
  const c=sanitize(d),n=k=>Array.isArray(c[k])?c[k].length:0;
  if(!Object.keys(c).length)throw 0;
  if(!confirm(`Backup einspielen?\n\nEnthält: ${n("tasks")} Aufgaben, ${n("projects")} Projekte, ${n("events")} Termine, ${n("pages")} Notizen, ${n("grades")} Noten.\n\nDeine aktuellen Daten in diesen Bereichen werden ersetzt.`))return;
  S={...S,...c};save();renderAll();alert("Backup eingespielt.")}
 catch(x){alert("Die Datei ist kein gültiges Backup (oder zu groß: maximal 5 MB).")}e.target.value=""};
