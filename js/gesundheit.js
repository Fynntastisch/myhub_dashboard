/* gesundheit.js – Stimmung, Energie, Schlaf, Sport, Wasser, Tagebuch */
S.health=S.health||{};
let day=ymd(new Date());
const Q=["Wofür bist du heute dankbar?","Was war heute dein schönster Moment?","Was hat dich heute gestresst – und was hilft dagegen?","Was hast du heute Neues gelernt?","Worauf freust du dich morgen?","Was würdest du heute anders machen?","Wer hat dich heute zum Lachen gebracht oder dir geholfen?"];
const MO=["😞","🙁","😐","🙂","😄"];
const hv=d=>(S.health&&S.health[d])||{};
const hset=(k,v)=>{S.health=S.health||{};const h=(S.health[day]=S.health[day]||{});if(v===undefined||Number.isNaN(v))delete h[k];else h[k]=v;hfill(h);if(!Object.keys(h).length)delete S.health[day];save()};
window.hs=(k,v)=>{hset(k,hv(day)[k]===v?undefined:v);render()};

function render(){const h=hv(day),t=ymd(new Date());
 $("hdt").textContent=day===t?"Heute":new Date(day+"T00:00:00").toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"});
 $("hmo").innerHTML=MO.map((e,i)=>`<button class="${h.mood===i+1?"on":""}" data-click="hs('mood',${i+1})">${e}</button>`).join("");
 $("hen").innerHTML=[1,2,3,4,5].map(n=>`<button class="${h.energy===n?"on":""}" data-click="hs('energy',${n})">⚡${n}</button>`).join("");
 const sl=h.sleep!=null?Math.round(h.sleep*60):null;$("hsh").value=sl==null?"":Math.floor(sl/60);$("hsm").value=sl==null?"":sl%60;$("hsp").value=h.sport??"";
 const ml=wml(h),goal=WGOAL();$("hwb").style.width=Math.min(100,ml/goal*100)+"%";$("hwa").textContent=fmtW(ml);
 $("hwi2").textContent=`${fmtG(ml)} · Ziel ${fmtW(goal)} (${Math.round(ml/goal*100)} %)`;
 $("hwu").value=S.waterUnit||"gl";$("hwg").value=WGL();$("hwz").value=goal;
 $("hqq").textContent=Q[Math.floor(new Date(day+"T00:00:00")/864e5)%Q.length];
 $("hdi").value=h.diary||"";
 chart()}

const CH={mood:"Stimmung & Energie",sleep:"Schlaf",sport:"Sport",water:"Wasser"};
const dm=d=>d.slice(8)+"."+d.slice(5,7)+".";
const blk=(t,svg,foot)=>`<div class="chb"><h3>${t}</h3>${svg}<p class="muted" style="margin-top:6px">${foot}</p></div>`;
const avg=a=>a.length?(a.reduce((s,x)=>s+x,0)/a.length).toFixed(1).replace(".",","):"–";
const ticks=days=>[0,Math.floor((days.length-1)/2),days.length-1].map(i=>`<text x="${(14+i*(292/Math.max(1,days.length-1))).toFixed(1)}" y="131" text-anchor="${i===0?"start":i===days.length-1?"end":"middle"}" font-size="9" fill="#8f86a6">${dm(days[i])}</text>`).join("");
function lineChart(days){const n=days.length,dx=292/Math.max(1,n-1);
 const line=(k,c)=>{const p=days.map((d,i)=>hv(d)[k]?[(14+i*dx).toFixed(1),116-(hv(d)[k]-1)*25]:null).filter(Boolean);
  return `<polyline fill="none" style="stroke:${c}" stroke-width="2.5" stroke-linejoin="round" points="${p.map(q=>q.join(",")).join(" ")}"/>`+(n<=14?p.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" style="fill:${c}"/>`).join(""):"")};
 const v=k=>days.map(d=>hv(d)[k]).filter(x=>x!=null);
 return blk("Stimmung &amp; Energie",`<svg viewBox="0 0 320 138" style="width:100%">${[1,2,3,4,5].map(x=>`<line x1="14" x2="306" y1="${116-(x-1)*25}" y2="${116-(x-1)*25}" stroke="rgba(255,255,255,.07)"/>`).join("")}${line("mood","var(--p)")}${line("energy","#e5e7eb")}${ticks(days)}</svg>`,`<span style="color:var(--p)">●</span> Stimmung Ø ${avg(v("mood"))} &nbsp; <span style="color:#e5e7eb">●</span> Energie Ø ${avg(v("energy"))}`)}
const hm=a=>{if(!a.length)return "–";const t=Math.round(a.reduce((s,x)=>s+x,0)/a.length*60);return Math.floor(t/60)+" Std. "+(t%60)+" Min."};
function bars(days,k,title,unit,color,goal,get){const v=days.map(d=>get?get(hv(d)):hv(d)[k]),vals=v.filter(x=>x!=null);
 const top=Math.max(goal||0,...vals,1)*1.1,n=days.length,w=292/n,bw=Math.max(2,w*.7),y=x=>116-x/top*100;
 const svg=`<svg viewBox="0 0 320 138" style="width:100%"><line x1="14" x2="306" y1="116" y2="116" stroke="rgba(255,255,255,.12)"/>${goal?`<line x1="14" x2="306" y1="${y(goal).toFixed(1)}" y2="${y(goal).toFixed(1)}" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/><text x="306" y="${(y(goal)-3).toFixed(1)}" text-anchor="end" font-size="8" fill="#8f86a6">Ziel ${String(goal).replace(".",",")}</text>`:""}${v.map((x,i)=>x?`<rect x="${(14+i*w+(w-bw)/2).toFixed(1)}" y="${y(x).toFixed(1)}" width="${bw.toFixed(1)}" height="${(116-y(x)).toFixed(1)}" rx="2" style="fill:${color}"/>`:"").join("")}${ticks(days)}</svg>`;
 return blk(title,svg,(k==="sleep"?`Ø ${hm(vals)}`:`Ø ${avg(vals)} ${unit}`)+(k==="sport"?` · gesamt ${vals.reduce((s,x)=>s+x,0)} Min.`:""))}
function chart(){const sel=S.hsel||Object.keys(CH),rg=S.hrg||14;
 $("hrg").innerHTML=[7,14,30].map(n=>`<button class="${rg===n?"on":""}" data-click="hrg(${n})">${n} Tage</button>`).join("");
 $("hsel").innerHTML=Object.keys(CH).map(k=>`<button class="${sel.includes(k)?"on":""}" data-click="hsl('${k}')">${CH[k]}</button>`).join("");
 const days=[...Array(rg)].map((_,i)=>addD(day,i-rg+1)),out=[];
 if(sel.includes("mood"))out.push(lineChart(days));
 if(sel.includes("sleep"))out.push(bars(days,"sleep","Schlaf","Std.","var(--p)",8));
 if(sel.includes("sport"))out.push(bars(days,"sport","Sport","Min. pro Tag","#4ade80",0));
 if(sel.includes("water"))out.push(bars(days,"water","Wasser","Liter pro Tag","#38bdf8",WGOAL()/1000,h=>{const m=wml(h);return m>0?m/1000:undefined}));
 $("hch").innerHTML=out.join("")||'<p class="muted">Wähle oben mindestens ein Diagramm aus.</p>'}
window.hrg=n=>{S.hrg=n;save();chart()};
window.hsl=k=>{let s=S.hsel||Object.keys(CH);s=s.includes(k)?s.filter(x=>x!==k):[...s,k];S.hsel=s;save();chart()};

/* Schlaf in Stunden und Minuten; gespeichert wird als Dezimalstunden (wie bisher) */
const sleepIn=()=>{const a=$("hsh").value,b=$("hsm").value;if(a===""&&b==="")return hset("sleep",undefined);
 const t=Math.min(24*60,Math.max(0,Math.round((+a||0)*60+(+b||0))));hset("sleep",t>0?t/60:undefined)};
$("hsh").oninput=$("hsm").oninput=()=>{sleepIn();chart()};
$("hsh").onchange=$("hsm").onchange=render;
$("hsp").oninput=()=>{hset("sport",$("hsp").value===""?undefined:+$("hsp").value);chart()};
$("hsp").onchange=render;
/* Wasser: Menge in Gläsern, Litern oder Millilitern hinzufügen / abziehen */
const wIn=()=>{const u=$("hwu").value;let a=parseFloat(String($("hwi").value).replace(",","."));if(!(a>0)){if(u!=="gl")return null;a=1}return Math.round(a*(u==="l"?1000:u==="ml"?1:WGL()))};
const wSet=n=>{S.health=S.health||{};const h=(S.health[day]=S.health[day]||{});delete h.water;if(n>0)h.wml=Math.round(n);else delete h.wml;hfill(h);if(!Object.keys(h).length)delete S.health[day];save();render()};
const wAdd=sg=>{const d=wIn();if(d==null)return;wSet(Math.max(0,wml(hv(day))+sg*d));$("hwi").value=""};
$("hwp").onclick=()=>wAdd(1);$("hwm").onclick=()=>wAdd(-1);$("hwr").onclick=()=>wSet(0);
$("hwi").onkeydown=e=>{if(e.key==="Enter")wAdd(1)};
$("hwu").onchange=()=>{S.waterUnit=$("hwu").value;save()};
$("hwg").onchange=()=>{S.glassMl=+$("hwg").value;save();render()};$("hwz").onchange=()=>{S.waterGoal=+$("hwz").value;save();render()};
$("hdi").oninput=()=>hset("diary",$("hdi").value||undefined);
$("hprev").onclick=()=>{day=addD(day,-1);render()};$("hnext").onclick=()=>{day=addD(day,1);render()};$("htoday").onclick=()=>{day=ymd(new Date());render()};
onRender(()=>{S.health=S.health||{};
 let ch=0;Object.keys(S.health).forEach(d=>{const h=S.health[d],b=JSON.stringify(h);
  /* Nullen aus früheren Versionen entfernen: nur Sport darf 0 sein (Stimmung, Energie, Schlaf, Wasser bleiben leer) */
  ["mood","energy","sleep"].forEach(k=>{if(h[k]===0)delete h[k]});if(h.wml===0)delete h.wml;
  hfill(h);if(!Object.keys(h).length)delete S.health[d];if(b!==JSON.stringify(S.health[d]||{}))ch=1});
 if(ch)save();render()});
