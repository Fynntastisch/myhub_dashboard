/* kalender.js – Google Kalender (Einbettung) und eigene Termine */
function events(){
 S.events.sort((a,b)=>(a.d+a.t).localeCompare(b.d+b.t));
 $("evall").innerHTML=S.events.map((e,i)=>`<li class="row"><span>${new Date(e.d).toLocaleDateString("de-DE")} ${esc(e.t||"")} – ${esc(e.title)}</span><button class="x e" data-click="ee_(${i})" title="Bearbeiten">✎</button><button class="x" data-click="ed_(${i})">×</button></li>`).join("")}
window.ee_=i=>{const e=S.events[i];editItem("Termin bearbeiten",[{k:"d",label:"Datum",type:"date",req:1},{k:"t",label:"Uhrzeit (optional)",type:"time"},{k:"title",label:"Titel",req:1}],{d:e.d,t:e.t||"",title:e.title},v=>{Object.assign(e,v);save();events()})};
window.ed_=i=>{S.events.splice(i,1);save();events()};
$("eadd").onclick=()=>{if(!$("ed").value||!$("etit").value)return;S.events.push({d:$("ed").value,t:$("et").value,title:$("etit").value});$("etit").value="";save();events()};
function calFrame(){
 $("calbox").innerHTML=S.cal?`<iframe referrerpolicy="no-referrer" src="https://calendar.google.com/calendar/embed?src=${encodeURIComponent(S.cal)}&ctz=Europe%2FBerlin&mode=WEEK&showTitle=0&showPrint=0&hl=de&bgcolor=%23ffffff"></iframe>`:'<p class="muted">Trag unter „Einstellungen" deine Google Kalender-ID ein, dann erscheint er hier.</p>'}
onRender(()=>{events();calFrame()});
