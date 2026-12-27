/* core.js – gemeinsame Grundfunktionen: Daten, Speichern, Sidebar, Login, Cloud-Sync */
/* Diagnose: zeigt JavaScript-Fehler als rote Leiste am unteren Rand an */
window.addEventListener("error",e=>{const b=document.createElement("div");b.style.cssText="position:fixed;bottom:0;left:0;right:0;z-index:999;background:#7f1d1d;color:#fff;padding:8px 14px;font:12px monospace";b.textContent="Fehler: "+e.message+" ("+String(e.filename).split("/").pop()+":"+e.lineno+")";(document.body||document.documentElement).appendChild(b)});
/* Schutz gegen Einbetten in fremde Seiten (Clickjacking) */
try{if(window.top!==window.self)window.top.location=window.self.location}catch(e){document.documentElement.style.display="none"}
const $=id=>document.getElementById(id);
let S={name:"",cal:"",key:"",tasks:[],projects:[],events:[],notes:"",tt:{},layout:[],habits:[],focus:{d:"",n:0},hw:[],exams:[],grades:[],cards:[],ttTimes:[],blocks:[],reviews:{},marks:[],watch:[],log:[]};
try{S={...S,...JSON.parse(localStorage.getItem("hub")||"{}")}}catch(e){}
let sb=null,uid=null,cloudOn=false,pt,cloudTs=null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Links: nur http(s) erlauben (kein javascript: o. Ä.); für CSS url('…') zusätzlich Sonderzeichen kodieren */
const safeUrl=u=>{u=String(u||"").trim();return /^https?:\/\//i.test(u)?u:"#"};
const cssUrl=u=>{u=String(u||"").trim();return /^https:\/\//i.test(u)?u.replace(/['"()\\\s<>]/g,c=>"%"+c.charCodeAt(0).toString(16).padStart(2,"0")):""};
/* Ereignisse ohne onclick-Attribute (für eine strenge CSP): Elemente tragen data-click="funktion(arg, …)" bzw. data-change="…".
   Erlaubt sind nur Aufrufe eigener (nicht eingebauter) globaler Funktionen mit einfachen Argumenten. */
function evArg(a,el,e){a=a.trim();let m;
 if(/^-?\d+(\.\d+)?$/.test(a))return +a;
 if((m=a.match(/^'([^']*)'$/))||(m=a.match(/^"([^"]*)"$/)))return m[1];
 if(a==="true")return true;if(a==="false")return false;if(a==="null")return null;
 if(a==="this")return el;if(a==="event")return e;
 if(/^this\.(value|checked|textContent)$/.test(a))return el[a.slice(5)];
 throw new Error("Argument nicht erlaubt: "+a)}
function evRun(code,el,e){
 for(const st of code.split(";")){const s=st.trim();if(!s)continue;
  if(s==="event.stopPropagation()"){e.stopPropagation();continue}
  const m=s.match(/^([A-Za-z_$][\w$]*)\(([\s\S]*)\)$/);if(!m)throw new Error("Aktion nicht erlaubt: "+s);
  const f=window[m[1]];
  if(typeof f!=="function"||!Object.prototype.hasOwnProperty.call(window,m[1])||/\[native code\]/.test(Function.prototype.toString.call(f)))throw new Error("Funktion nicht erlaubt: "+m[1]);
  const args=[],re=/\s*('[^']*'|"[^"]*"|[^,]+?)\s*(?:,|$)/g;let x;
  if(m[2].trim())while((x=re.exec(m[2]))&&x[0]!==""){args.push(evArg(x[1],el,e));if(re.lastIndex>=m[2].length)break}
  f.apply(el,args)}}
document.addEventListener("click",e=>{let el=e.target.closest&&e.target.closest("[data-click]");
 while(el){try{evRun(el.dataset.click,el,e)}catch(x){console.error(x)}
  if(e.cancelBubble)break;el=el.parentElement&&el.parentElement.closest("[data-click]")}});
document.addEventListener("change",e=>{const el=e.target.closest&&e.target.closest("[data-change]");if(el)try{evRun(el.dataset.change,el,e)}catch(x){console.error(x)}});
/* Was in die Cloud und ins Backup geht: ohne den Google-API-Key (der bleibt nur auf diesem Gerät) */
const cloudData=()=>{const d={...S};delete d.key;return d};
/* Wasser: gespeichert in ml (h.wml); alte Werte in Gläsern (h.water) werden umgerechnet */
const WGL=()=>S.glassMl>0?S.glassMl:250,WGOAL=()=>S.waterGoal>0?S.waterGoal:2000,wml=h=>h.wml!=null?h.wml:(h.water||0)*WGL();
/* Gesundheit: Hat ein Tag Werte, zählt ein leerer Sport als 0 – sonst stimmt der Sport-Durchschnitt nicht. Ohne Werte wird der Tag nicht mitgezählt. */
const hfill=h=>{const has=["mood","energy","sleep","sport"].some(k=>h[k]>0)||wml(h)>0;
 if(has){if(h.sport==null)h.sport=0}else if(h.sport===0)delete h.sport;return h};
const fmtW=ml=>ml>=1000?(Math.round(ml/10)/100).toString().replace(".",",")+" l":Math.round(ml)+" ml";
const fmtG=ml=>{const g=Math.round(ml/WGL()*10)/10;return String(g).replace(".",",")+(g===1?" Glas":" Gläser")};
const DEFT=["08:00-08:45","08:45-09:30","09:50-10:35","10:35-11:20","11:40-12:25","12:25-13:10","13:30-14:15","14:15-15:00"];
const daysTo=d=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(d+"T00:00:00")-t)/864e5)};
const dl=n=>n===0?"heute":n===1?"morgen":n<0?"überfällig":"in "+n+" Tg.";
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const addD=(s,n)=>{const d=new Date(s+"T00:00:00");d.setDate(d.getDate()+n);return ymd(d)};
const addM=(s,n)=>{const d=new Date(s+"T00:00:00");d.setMonth(d.getMonth()+n);return ymd(d)};
const nextDue=t=>{const n=ymd(new Date()),b=t.d&&t.d>n?t.d:n;return t.rep==="d"?addD(b,1):t.rep==="w"?addD(b,7):addM(b,1)};
const logDone=t=>{(S.log=S.log||[]).push({t,d:ymd(new Date())});if(S.log.length>300)S.log.splice(0,S.log.length-300)};
const unlog=t=>{const l=S.log||[];for(let i=l.length-1;i>=0;i--)if(l[i].t===t){l.splice(i,1);break}};
const mob=()=>matchMedia("(max-width:900px)").matches;

/* Seiten registrieren ihre Zeichenfunktion mit onRender(); renderAll() läuft beim Start und nach dem Cloud-Laden */
const renderers=[];
const onRender=f=>renderers.push(f);
function renderAll(){renderers.forEach(f=>{try{f()}catch(e){console.error(e)}})}

/* Speichern: lokal sofort, Cloud nach kurzer Pause */
const setSync=t=>{const e=$("sync");if(e)e.textContent=t};
const save=()=>{try{localStorage.setItem("hub",JSON.stringify(S))}catch(e){}push()};
function push(){if(!cloudOn)return;clearTimeout(pt);pt=setTimeout(()=>doPush(),1200)}
/* Vor dem Speichern prüfen, ob ein anderes Gerät inzwischen neuere Daten gespeichert hat (sonst würden sie überschrieben) */
async function doPush(force){setSync("Speichere …");
 try{
  if(!force&&cloudTs){const c=await sb.from("user_data").select("updated_at").eq("user_id",uid).maybeSingle();
   if(c.error)throw c.error;
   if(c.data&&c.data.updated_at&&new Date(c.data.updated_at).getTime()>new Date(cloudTs).getTime())return conflict()}
  const r=await sb.from("user_data").upsert({user_id:uid,data:cloudData(),updated_at:new Date().toISOString()}).select("updated_at");
  if(r.error)throw r.error;if(r.data&&r.data[0])cloudTs=r.data[0].updated_at;setSync("☁ Synchronisiert")}
 catch(e){setSync("⚠ Synchronisierung fehlgeschlagen")}}
async function conflict(){
 setSync("⚠ Konflikt");
 if(confirm("Auf einem anderen Gerät wurden neuere Daten gespeichert.\n\nOK = den neueren Cloud-Stand laden (deine letzten Änderungen hier gehen verloren)\nAbbrechen = deinen Stand hier trotzdem speichern (überschreibt die Cloud)")){
  const{data,error}=await sb.from("user_data").select("data,updated_at").eq("user_id",uid).maybeSingle();
  if(!error&&data&&data.data){S={...S,...data.data};cloudTs=data.updated_at;try{localStorage.setItem("hub",JSON.stringify(S))}catch(e){}renderAll();setSync("☁ Cloud-Stand geladen")}
  else setSync("⚠ Konflikt nicht gelöst")}
 else doPush(true)}

/* Sidebar */
function prof(){$("pname").textContent=S.name||"Dein Name";$("av").textContent=(S.name||"?").charAt(0).toUpperCase()}
onRender(prof);
$("prof").onclick=()=>{location.href="einstellungen.html"};
try{if(localStorage.getItem("mini")==="1"){document.body.classList.add("mini");$("tgl").textContent="⇥"}}catch(e){}
$("tgl").onclick=()=>{if(mob())return document.body.classList.remove("open");const m=document.body.classList.toggle("mini");$("tgl").textContent=m?"⇥":"⇤";try{localStorage.setItem("mini",m?"1":"0")}catch(e){}};
$("burger").onclick=()=>document.body.classList.add("open");
$("scrim").onclick=()=>document.body.classList.remove("open");

/* Login & Cloud (Supabase) */
async function startCloud(ses){uid=ses.user.id;
 const{data,error}=await sb.from("user_data").select("data,updated_at").eq("user_id",uid).maybeSingle();
 if(error){$("login").style.display="grid";$("lerr").textContent="Daten konnten nicht geladen werden: "+error.message;return false}
 const has=data&&data.data&&Object.keys(data.data).length;if(data&&data.updated_at)cloudTs=data.updated_at;
 if(has){S={...S,...data.data};try{localStorage.setItem("hub",JSON.stringify(S))}catch(e){}renderAll()}
 cloudOn=true;if(!has)push();
 $("login").style.display="none";const a=$("acc");if(a)a.style.display="block";setSync("☁ Synchronisiert");return true}
async function doLogin(){$("lerr").textContent="";$("lb").disabled=true;
 const{data,error}=await sb.auth.signInWithPassword({email:$("lm").value.trim(),password:$("lp").value});
 $("lb").disabled=false;if(error){$("lerr").textContent="Anmeldung fehlgeschlagen. E-Mail oder Passwort stimmt nicht.";return}
 $("lp").value="";await startCloud(data.session)}
$("lb").onclick=doLogin;$("lp").onkeydown=e=>{if(e.key==="Enter")doLogin()};
const lo=$("lo");if(lo)lo.onclick=async()=>{clearTimeout(pt);cloudOn=false;
 try{await Promise.race([sb.auth.signOut(),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 try{Object.keys(localStorage).filter(k=>k==="hub"||(k.startsWith("sb-")&&k.includes("auth"))).forEach(k=>localStorage.removeItem(k))}catch(e){}
 location.replace("index.html")};
async function initAuth(){
 if(SUPA_URL.startsWith("DEINE"))return; /* lokaler Modus ohne Login */
 /* Login-Fenster nur zeigen, wenn keine gespeicherte Anmeldung vorhanden ist – so gibt es kein Aufblitzen beim Seitenwechsel */
 let has=false;try{has=Object.keys(localStorage).some(k=>k.startsWith("sb-")&&k.includes("auth-token"))}catch(e){}
 if(!has)$("login").style.display="grid";
 if(!window.supabase){$("login").style.display="grid";$("lerr").textContent="Supabase-Bibliothek konnte nicht geladen werden.";return}
 sb=window.supabase.createClient(SUPA_URL,SUPA_KEY);
 const{data}=await sb.auth.getSession();
 if(data.session)await startCloud(data.session);else $("login").style.display="grid"}

/* Farbthema */
const THEMES={purple:["#a45cff","#6d28d9","164,92,255","109,40,217"],blue:["#4d9bff","#1d4ed8","77,155,255","29,78,216"],green:["#34d399","#047857","52,211,153","4,120,87"],pink:["#f472b6","#be185d","244,114,182","190,24,93"],orange:["#fb923c","#c2410c","251,146,60","194,65,12"]};
function applyTheme(){const t=THEMES[S.theme]||THEMES.purple,r=document.documentElement.style;r.setProperty("--p",t[0]);r.setProperty("--p2",t[1]);r.setProperty("--pr",t[2]);r.setProperty("--pr2",t[3])}
applyTheme();onRender(applyTheme);

/* Erinnerungen (nur solange die Seite geöffnet ist) */
function remind(){if(!S.notify||!("Notification" in window)||Notification.permission!=="granted")return;
 const n=new Date(),t=ymd(n),hm=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");
 let f=[];try{f=JSON.parse(sessionStorage.getItem("fired")||"[]")}catch(e){}
 const it=[...(S.blocks||[]).filter(b=>b.d===t&&!b.done).map(b=>({k:"b"+b.id,t:b.s,x:"⏱ "+b.t})),...(S.events||[]).filter(e=>e.d===t&&e.t).map(e=>({k:"e"+e.d+e.t+e.title,t:e.t,x:"📅 "+e.title}))];
 it.filter(x=>x.t===hm&&!f.includes(x.k)).forEach(x=>{try{new Notification("MyHub",{body:x.x,icon:"img/icon-192.png"})}catch(e){}f.push(x.k)});
 try{sessionStorage.setItem("fired",JSON.stringify(f))}catch(e){}}
setInterval(remind,20000);

/* Fokus-Timer: Der Endzeitpunkt liegt in localStorage, dadurch läuft der Timer beim Seitenwechsel und im Hintergrund-Tab weiter */
const FKK="hubfocus",FK0=document.title;
const fkGet=()=>{try{return JSON.parse(localStorage.getItem(FKK)||"{}")}catch(e){return{}}};
const fkSet=o=>{try{localStorage.setItem(FKK,JSON.stringify(o))}catch(e){}};
const fkDur=(st=fkGet())=>st.dur>0?st.dur:1500;
const fkLeft=(st=fkGet())=>st.end?Math.max(0,Math.ceil((st.end-Date.now())/1000)):(st.left!=null?st.left:fkDur(st));
const fkFmt=s=>String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
function fkStart(){const st=fkGet();fkSet({dur:fkDur(st),end:Date.now()+fkLeft(st)*1000});fkTick()}
function fkPause(){const st=fkGet();fkSet({dur:fkDur(st),left:fkLeft(st)});fkTick()}
function fkReset(){fkSet({dur:fkDur()});fkTick()}
function fkSetDur(m){m=Math.min(240,Math.max(1,Math.round(m)||25));fkSet({dur:m*60});fkTick()}
function fkTick(){let st=fkGet();
 if(st.end&&st.end<=Date.now()){ /* Runde fertig: zählt auf jeder Seite, auch wenn der Tab im Hintergrund war */
  fkSet({dur:fkDur(st),fin:1});st={dur:fkDur(st),fin:1};
  const t=ymd(new Date());if(S.focus.d!==t)S.focus={d:t,n:0};S.focus.n++;save();
  if(S.notify&&"Notification" in window&&Notification.permission==="granted"){try{new Notification("MyHub",{body:"🎯 Fokus-Runde geschafft!",icon:"img/icon-192.png"})}catch(e){}}}
 const run=!!st.end,paused=!run&&st.left!=null;
 document.title=run?"⏱ "+fkFmt(fkLeft(st))+" · "+FK0:FK0;
 const pill=$("fpill");if(pill){pill.hidden=!(run||paused);pill.textContent=(run?"⏱ ":"⏸ ")+fkFmt(fkLeft(st))}
 if(typeof focusUI==="function")focusUI()}
(()=>{const top=document.querySelector(".top");if(top&&!$("ft")){const a=document.createElement("a");a.id="fpill";a.className="fpill";a.href="index.html";a.hidden=true;a.title="Fokus-Timer";top.appendChild(a)}})();
setInterval(fkTick,1000);fkTick();
document.addEventListener("visibilitychange",fkTick);
window.addEventListener("storage",e=>{if(e.key===FKK)fkTick()});

/* App-Installation / Offline-Stand */
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
