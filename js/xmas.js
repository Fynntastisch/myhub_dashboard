/* xmas.js – Weihnachtsdeko: Schnee, Lichterkette, Pixel-Bäume, Schneemann mit Geschenk.
   Rein optisch (klickt nichts weg). Automatisch vom 1. Dezember bis 6. Januar an, sonst aus.
   Der Knopf ❄ unten rechts schaltet die Deko ein/aus (gilt nur für dieses Gerät, localStorage "xmas"). */
(()=>{
const KEY="xmas",NOW=new Date();
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const season=()=>NOW.getMonth()===11||(NOW.getMonth()===0&&NOW.getDate()<=6);
const pref=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
const isOn=()=>pref()==="1"||(pref()===null&&season());

/* ---------- Pixel-Grafiken (werden aus Zeichen-Rastern auf kleine Canvas gemalt) ---------- */
const grid=(w,h)=>Array.from({length:h},()=>Array(w).fill("."));
function sprite(rows,pal,scale){
 const h=rows.length,w=rows[0].length,c=document.createElement("canvas");c.width=w;c.height=h;
 const x=c.getContext("2d");if(x)rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,j,1,1)}}));
 c.style.width=w*scale+"px";c.style.height=h*scale+"px";return c}

/* Weihnachtsbaum: echte Pixel-Grafik (img/xmas-tree*.png), nur ganzzahlig vergrößert */
function pic(src,w,h,scale,cls){const i=new Image();i.src=src;i.width=w*scale;i.height=h*scale;i.alt="";i.draggable=false;if(cls)i.className=cls;return i}

const SNOW={w:"#f4f8ff",S:"#c4d4ec",R:"#e5484d",k:"#1b1530",O:"#ff9f43",C:"#2cb5c9",c:"#1f8fa0",T:"#7a4a28"};
function snowman(scale){
 const W=23,H=39,g=grid(W,H),put=(x,y,ch)=>{if(x>=0&&x<W&&y>=0&&y<H)g[y][x]=ch};
 const ball=(cx,cy,r)=>{for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){
  const dx=x-cx,dy=y-cy;if(dx*dx+dy*dy<=r*r)put(x,y,dx+dy>r*1.05?"S":"w")}};
 ball(11,31,7);ball(11,21,5.5);ball(11,11,4.3);
 [[6,20],[5,19],[4,18],[3,17],[2,16],[3,15],[1,17]].forEach(([x,y])=>{put(x,y,"T");put(22-x,y,"T")}); /* Arme */
 for(let y=2;y<=5;y++)for(let x=(y===2?9:y===3?8:7);x<=(y===2?13:y===3?14:15);x++)put(x,y,"R"); /* Mütze */
 for(let x=6;x<=16;x++)put(x,6,"w");
 [[13,0],[14,0],[13,1],[14,1]].forEach(([x,y])=>put(x,y,"w")); /* Bommel */
 put(9,10,"k");put(13,10,"k");put(11,12,"O");put(12,12,"O");put(13,12,"O"); /* Gesicht */
 for(let y=15;y<=16;y++)for(let x=7;x<=15;x++)put(x,y,(x+y)%4===0?"c":"C"); /* Schal */
 for(let y=17;y<=20;y++){put(14,y,"C");put(15,y,y%2?"c":"C")}
 put(11,20,"k");put(11,23,"k");
 return sprite(g.map(r=>r.join("")),SNOW,scale)}

function present(scale){
 return sprite(["..LL.LL..","...LLL...","QQQQLQQQQ","QQQQLQQQQ","PPPPLPPPP","PPPPLPPPP","PPPPLPPPP","PPPPLPPPP"],
  {L:"#5ee0ff",Q:"#8a3fe6",P:"#a45cff"},scale)}

/* ---------- Lichterkette (SVG, blinkt in drei Gruppen) ---------- */
const mix=(h,t,a)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v+(t-v)*a);
 return "#"+[n>>16,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,"0")).join("")};
function garland(){
 const W=innerWidth,sp=W<700?34:46,n=Math.ceil(W/sp),COL=["#ffd34d","#5ee0ff","#ff5c64","#7dffa0","#b06bff","#ff9f43"];
 const BULB=[".kkk.",".CCC.","CWCCD","CWCCD","CCCCD",".CCD.","..D.."];
 let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="30" viewBox="0 0 ${W} 30" shape-rendering="crispEdges">`,wire="",bulbs="";
 for(let i=0;i<n;i++){
  const x0=i*sp;
  for(let px=x0;px<x0+sp;px+=2)wire+=`<rect x="${px}" y="${3+Math.round(5*Math.sin(Math.PI*(px-x0)/sp))}" width="2" height="2"/>`;
  const col=COL[i%COL.length],cx=x0+sp/2,top=10,pal={k:"#4b5563",C:col,W:mix(col,255,.6),D:mix(col,0,.3)};
  let b=`<circle cx="${cx}" cy="${top+9}" r="11" fill="${col}" opacity=".16" shape-rendering="auto"/>`;
  BULB.forEach((row,j)=>{for(let k=0;k<5;k++){const ch=row[k];if(ch!==".")b+=`<rect x="${Math.round(cx)-5+k*2}" y="${top+j*2}" width="2" height="2" fill="${pal[ch]}"/>`}});
  bulbs+=`<g class="tw${i%3}">${b}</g>`}
 return s+`<g fill="#7b8494">${wire}</g>${bulbs}</svg>`}

/* ---------- Schneeboden (unregelmäßig: Rauschen, Haufen und Mulden, immer gleiches Muster) ---------- */
const rnd=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function ground(c){
 const W=innerWidth,H=32,x=c.getContext("2d");c.width=W;c.height=H;if(!x)return;
 const n=Math.ceil(W/4)+1,R=rnd(2612),M=rnd(77),h=[];let v=8;
 for(let i=0;i<n;i++){v+=(R()-.5)*7;v=Math.max(4,Math.min(12,v));h.push(v+(R()-.5)*5)}
 const bump=(sign)=>{for(let p=15+M()*40;p<n;p+=35+M()*85){const a=sign*(6+M()*10),s=2+M()*7;
  for(let i=Math.max(0,Math.floor(p-s*3));i<Math.min(n,p+s*3);i++)h[i]+=a*Math.exp(-((i-p)**2)/(2*s*s))}};
 bump(1);bump(-.7);
 for(let i=0;i<n;i++){const hh=Math.max(4,Math.min(H,2*Math.round(h[i]/2)));
  x.fillStyle="#cfdcf0";x.fillRect(i*4,H-hh,4,hh);
  x.fillStyle="#e3ebf8";x.fillRect(i*4,H-hh,4,Math.max(0,hh-5));
  x.fillStyle="#f4f8ff";x.fillRect(i*4,H-hh,4,Math.min(hh,4))}}

/* ---------- Schneefall ---------- */
function snowfall(c){
 const x=c.getContext("2d");if(!x)return{stop(){},resize(){}};
 let W,H,fl=[],raf=0,last=0,alive=true;
 const mk=()=>{const r=Math.random(),s=2+(r*3|0);return{x:Math.random()*W,y:Math.random()*H,s,v:.3+(s-2)*.3+Math.random()*.2,a:.4+Math.random()*.5,ph:Math.random()*6.28,sw:.4+Math.random()*.8}};
 const draw=()=>{x.clearRect(0,0,W,H);fl.forEach(f=>{x.fillStyle=`rgba(255,255,255,${f.a})`;x.fillRect(Math.round(f.x),Math.round(f.y),f.s,f.s)})};
 const resize=()=>{W=c.width=innerWidth;H=c.height=innerHeight;const n=Math.min(120,Math.round(W/16));while(fl.length<n)fl.push(mk());fl.length=n;fl.forEach(f=>{if(f.x>W)f.x=Math.random()*W;if(f.y>H)f.y=Math.random()*H});draw()};
 const step=t=>{if(!alive)return;const dt=Math.min(40,t-(last||t))/16.7;last=t;
  fl.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin(f.ph+t/1400*f.sw)*.35*dt+.12*dt;
   if(f.y>H+4){f.y=-4;f.x=Math.random()*W}if(f.x>W+4)f.x=-4});
  draw();raf=requestAnimationFrame(step)};
 resize();if(!RM)raf=requestAnimationFrame(step);
 return{resize,stop(){alive=false;cancelAnimationFrame(raf)}}}

/* ---------- Aufbau / Abbau ---------- */
const CSS=`#xm{position:fixed;inset:0;pointer-events:none;z-index:45}
#xm .xg{position:absolute;left:0;top:0;line-height:0}
#xm canvas{position:absolute;left:0;top:0;image-rendering:pixelated}
#xm .xs{position:absolute;left:0;top:0}
#xm .xb{position:absolute;left:0;bottom:0;width:100%;height:32px;top:auto}
#xm .xc{position:absolute;inset:0;display:none}
#xm .xi{position:absolute;bottom:4px;display:flex;align-items:flex-end;gap:6px;transform:translateX(-50%);transition:opacity .25s}
#xm .xi.fade{opacity:.15}
#xm .xc canvas{position:static}
#xm .xc img{display:block;image-rendering:pixelated}
@media(min-width:1100px){#xm .xc{display:block}}
@keyframes xmtw{0%,100%{opacity:1}50%{opacity:.35}}
#xm .tw0{animation:xmtw 1.6s ease-in-out infinite}
#xm .tw1{animation:xmtw 2.1s ease-in-out .5s infinite}
#xm .tw2{animation:xmtw 1.3s ease-in-out .9s infinite}
@media(prefers-reduced-motion:reduce){#xm .tw0,#xm .tw1,#xm .tw2{animation:none}}
#xmt{position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:46;width:30px;height:30px;padding:0;border-radius:50%;border:1px solid var(--line,rgba(255,255,255,.15));background:rgba(0,0,0,.45);color:#fff;font-size:14px;cursor:pointer;opacity:.55;transition:opacity .2s}
#xmt:hover{opacity:1}#xmt.off{opacity:.3}
@media print{#xm,#xmt{display:none}}`;
const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

let root=null,snow=null,rz=null,mm=null,gEl=null,bEl=null;
function teardown(){
 if(snow)snow.stop();snow=null;
 if(rz)removeEventListener("resize",rz);rz=null;
 if(mm)removeEventListener("mousemove",mm);mm=null;
 if(root)root.remove();root=null}
function build(){
 root=document.createElement("div");root.id="xm";root.setAttribute("aria-hidden","true");
 gEl=document.createElement("div");gEl.className="xg";gEl.innerHTML=garland();
 const sc=document.createElement("canvas");sc.className="xs";
 bEl=document.createElement("canvas");bEl.className="xb";
 const cl=document.createElement("div");cl.className="xc";
/* Deko rechts am unteren Rand gruppiert */
 const item=(r,...els)=>{const d=document.createElement("div");d.className="xi";d.style.right=`${r}px`;d.append(...els);cl.append(d)};
 item(360,pic("img/xmas-tree.png?v=1",40,50,2));
 item(150,pic("img/xmas-tree-geschenke.png?v=1",54,57,3));
 item(20,snowman(3),present(3));
 root.append(sc,bEl,cl,gEl);document.body.appendChild(root);
 ground(bEl);snow=snowfall(sc);
 let t=0;rz=()=>{clearTimeout(t);t=setTimeout(()=>{gEl.innerHTML=garland();ground(bEl);if(snow)snow.resize()},150)};
 addEventListener("resize",rz);
 /* Deko blendet sich aus, wenn die Maus in ihre Nähe kommt – so verdeckt sie nie etwas */
 mm=e=>[...cl.children].forEach(i=>{const r=i.getBoundingClientRect();i.classList.toggle("fade",e.clientX>r.left-20&&e.clientY>r.top-20&&e.clientX<r.right+20)});
 addEventListener("mousemove",mm,{passive:true})}

/* ---------- Ein/Aus-Knopf mit Countdown ---------- */
const btn=document.createElement("button");btn.id="xmt";btn.type="button";btn.textContent="❄";
function countdown(){
 const t0=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate()),n=Math.round((new Date(NOW.getFullYear(),11,24)-t0)/864e5);
 if(NOW.getMonth()!==11&&n>40)return"";
 return n>1?` · noch ${n} Tage bis Heiligabend`:n===1?" · morgen ist Heiligabend":n===0?" · heute ist Heiligabend 🎄":NOW.getMonth()===11?" · frohe Weihnachten!":""}
function apply(){
 teardown();const on=isOn();if(on)build();
 btn.classList.toggle("off",!on);
 btn.title=(on?"Weihnachtsdeko ausschalten":"Weihnachtsdeko einschalten")+countdown()}
btn.onclick=()=>{try{localStorage.setItem(KEY,isOn()?"0":"1")}catch(e){}apply()};
document.body.appendChild(btn);apply();
})();
