/* Multiplayer βόλτας: δωμάτιο με κωδικό πάνω σε Supabase Realtime (broadcast). Καμία εγγραφή στη βάση. */
(function(){
const COL=["#e5383b","#2a7de1","#f2b705","#2fae6a"],MAX=4,ABC="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const TRACKS=[[4,"🌲 Δάσος"],[5,"🏜️ Έρημος"],[6,"❄️ Χιόνι"],[3,"🏙️ Πόλη"],[9,"⛰️ Βουνό"],[200004,"⛰️ Κόκκινο ρέμα"],[200008,"⛰️ Αμμόλοφοι"],[200013,"⛰️ Χιονοδρομικό"],[200018,"⛰️ Λιμάνι"]];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const veh=v=>v&&typeof v.t==="string"&&/^[a-z0-9-]{2,24}$/.test(v.t)&&/^#[0-9a-f]{6}$/i.test(v.col)&&Array.isArray(v.a)?{t:v.t,col:v.col,a:v.a.filter(x=>typeof x==="string"&&/^[a-z0-9-]{1,24}$/.test(x)).slice(0,12),dr:drv(v.dr,v.col)}:null;
/* ο οδηγός κάθε παίκτη, για το βάθρο. Όποιος δεν έχει φτιάξει δικό του παίρνει έναν με στολή στο χρώμα του αμαξιού του */
const drv=(d,col)=>{const H=/^#[0-9a-f]{6}$/i,o={h:"short",hc:"#3b2f2f",sk:"#e8b78e",ey:"#4a2f1d",su:H.test(col)?col:"#d8323a",he:0,gl:0};if(!d||typeof d!=="object")return o;
  if(/^(short|long|curly|pony|spiky|bald)$/.test(d.h))o.h=d.h;["hc","sk","ey","su"].forEach(k=>{if(H.test(d[k]))o[k]=d[k]});["he","gl"].forEach(k=>{const n=d[k]|0;if(n>=0&&n<=9)o[k]=n});return o};
const fmt=t=>Math.floor(t/60)+":"+(t%60<10?"0":"")+(t%60).toFixed(1);
let R=null;
const css=`#mp{position:fixed;inset:0;z-index:99990;background:rgba(6,10,22,.96);color:#fff;overflow:auto;display:flex;justify-content:center;align-items:flex-start;padding:max(14px,env(safe-area-inset-top)) 14px 20px;font:600 15px system-ui,-apple-system,sans-serif}
#mp .mpw{width:min(440px,100%);text-align:center}#mp h2{margin:6px 0 12px;font-size:22px}
#mp button{font:800 16px system-ui,sans-serif;border:0;border-radius:14px;padding:13px 16px;margin:5px 0;width:100%;background:#1d2b4a;color:#fff}
#mp button.p{background:#ffc857;color:#1a1200}#mp button:disabled{opacity:.45}
#mp input{font:900 28px system-ui,sans-serif;letter-spacing:.25em;text-align:center;text-transform:uppercase;width:100%;box-sizing:border-box;border-radius:14px;border:2px solid #2a4163;background:#0f1b2d;color:#fff;padding:10px}
#mp .mpcode{font-size:46px;font-weight:900;letter-spacing:.22em;color:#ffc857;margin:2px 0}
#mp .mppl{display:flex;align-items:center;gap:10px;background:#12203a;border-radius:12px;padding:9px 12px;margin:5px 0;text-align:left}
#mp .mpdot,#mpb .mpdot{width:14px;height:14px;border-radius:50%;flex:none}
#mp .mptr{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}#mp .mptr button{width:auto;font-size:14px;padding:9px 11px;margin:0}#mp .mptr button.on{outline:3px solid #19e6c1}
#mp .mpdot,#mpb .mpdot,#mpres .mpdot{box-shadow:0 0 0 1.5px rgba(255,255,255,.75)}
#mp small{display:block;color:#9db0c9;font-weight:600;margin:8px 0}
#mpb{position:absolute;left:max(10px,env(safe-area-inset-left));top:38px;z-index:40;background:rgba(6,10,22,.6);border-radius:12px;padding:6px 10px;font:700 13px system-ui,sans-serif;color:#fff;pointer-events:none;min-width:110px}
#mpb div{display:flex;align-items:center;gap:6px;white-space:nowrap}#mpb .mpdot{width:10px;height:10px}
#mpres{margin:6px auto;max-width:420px}#mpres div{display:flex;gap:8px;align-items:center;justify-content:space-between;background:rgba(18,32,58,.92);border-radius:10px;padding:6px 12px;margin:3px 0;font:700 15px system-ui,sans-serif}#mpres .mpdot{width:12px;height:12px;border-radius:50%;display:inline-block;margin-right:6px}
#mpod{position:absolute;left:0;top:0;bottom:0;width:56%;pointer-events:none;animation:none!important}#mpod .g3c{position:absolute;inset:0;width:100%;height:100%}#mpod b{position:absolute;left:0;top:0;z-index:2;display:flex;flex-direction:column;align-items:center;font:800 13px/1.15 system-ui,sans-serif;color:#fff;text-shadow:0 1px 4px #000;max-width:24%}#mpod b i{font:900 20px/1 system-ui,sans-serif;color:#ffc857}#mpod b span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rideov.mp #rv-end{background:radial-gradient(120% 90% at 28% 38%,#2c3a78 0%,#141c3f 48%,#080c1c 100%);-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:0}
#rideov.held>:not(#rv-end):not(#rv-rot):not(style){display:none!important}
#rideov.mp #rv-end.pod{padding-left:56%;align-items:center}#rideov.mp #rv-end.pod:not(.gz) #rv-md{display:none}#rideov.mp #rv-end.pod #mpres{width:min(300px,100%)}#rideov.mp #rv-end.pod.gz{padding-left:20px}#rv-end.pod.gz #mpod{display:none}
#rideov.mp :is(#rv-ag,#rv-nt2,#rv-nt3,#rv-iw){display:none!important}#rideov.mp #rv-et{display:block!important;font-size:22px}#rideov.mp #rv-end :is(.rvcards,.rvthr,.rvchips){display:none!important}`;
/* βάθρο στον τερματισμό: ανεβαίνουν όσοι έχουν τερματίσει, με τη σειρά τους */
let POD=null;
function podium(){const end=document.getElementById("rv-end");if(!end||!R||!R.race||typeof G3==="undefined")return;const L=order().filter(p=>p.t!=null).slice(0,4),n=Math.min(4,Object.keys(R.race.P).length);
  const items=L.map(p=>({key:p.id,name:p.name,dr:(p.veh||{}).dr||drv(null,p.col)}));
  if(POD&&POD.end===end){POD.opt.pod=items;return}
  const h=document.createElement("div");h.id="mpod";h.innerHTML="<b></b><b></b><b></b><b></b>";end.appendChild(h);const lab=[...h.querySelectorAll("b")];end.classList.add("pod");
  const wide=n>3,opt={pod:items,podN:n,nofloor:1,still:1,portrait:1,yaw:Math.PI/2-.12,dist:(wide?4.95:4.2)*Math.max(1,(wide?1.22:1)*(h.clientHeight||300)/(h.clientWidth||360)),minD:3.5,maxD:9,onLab(P){lab.forEach((b,i)=>{const it=opt.pod[i],on=i<3?i<Math.max(n,1):wide;const tx=on?(i<3?i+1:"4")+(it?"|"+it.name:""):"";if(b._t!==tx){b._t=tx;b.innerHTML=on?`<i>${i+1}</i>${it?`<span>${esc(it.name)}</span>`:""}`:""}b.style.transform=`translate(${P[i][0].toFixed(1)}px,${P[i][1].toFixed(1)}px) translate(-50%,-50%)`})}};
  let m=null;try{m=G3.mount(h,{t:"rally",a:[]},"#d8323a","7",opt)}catch(e){}
  if(!m){h.remove();end.classList.remove("pod");return}m.st.tg=[0,1.02,wide?-.46:0];m.st.pitch=.1;POD={m,opt,end}}
function podEnd(){if(POD){try{POD.m.destroy()}catch(_){}POD=null}}
function sock(code,onMsg,onState){
  const topic="realtime:pimmp-"+code;let ws,ref=1,hb,dead=false,ok=false,tries=0;
  const raw=(t,ev,pl)=>{if(ws&&ws.readyState===1)ws.send(JSON.stringify({topic:t,event:ev,payload:pl,ref:String(++ref),join_ref:"1"}))};
  const open=()=>{ws=new WebSocket(R.url);
    ws.onopen=()=>raw(topic,"phx_join",{config:{broadcast:{self:false,ack:false},presence:{key:""},private:false}});
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(m.topic!==topic)return;
      if(m.event==="phx_reply"&&!ok&&m.payload){if(m.payload.status==="ok"){ok=true;tries=0;onState("ok")}else onState("err")}
      else if((m.event==="phx_error"||m.event==="phx_close")&&ok){try{ws.close()}catch(_){}}
      else if(m.event==="broadcast"&&m.payload)onMsg(m.payload.event,m.payload.payload||{})};
    ws.onclose=()=>{ok=false;if(dead)return;if(++tries>5)return onState("err");onState("wait");setTimeout(()=>{if(!dead)open()},1000*tries)};ws.onerror=()=>{}};
  open();hb=setInterval(()=>raw("phoenix","heartbeat",{}),25000);
  return{send:(ev,pl)=>{if(ok)raw(topic,"broadcast",{type:"broadcast",event:ev,payload:pl})},close:()=>{dead=true;clearInterval(hb);try{ws.close()}catch(_){}}}}
const el=()=>document.getElementById("mp");
function panel(h){let d=el();if(!d){d=document.createElement("div");d.id="mp";document.body.appendChild(d)}d.style.display="";delete d.dataset.k;d.innerHTML='<div class="mpw">'+h+'</div>';return d}
const q=s=>el().querySelector(s);
function menu(msg){
  panel(`<h2>👥 Κούρσα με φίλους</h2><button class="p" id="mpn">Φτιάξε δωμάτιο</button><small>ή γράψε τον κωδικό του φίλου σου</small><input id="mpc" maxlength="4" autocomplete="off" autocapitalize="characters"><button id="mpj">Μπες στο δωμάτιο</button><small style="color:#ff8a80">${msg?esc(msg):""}</small><button id="mpx">Κλείσιμο</button>`);
  q("#mpn").onclick=create;
  q("#mpj").onclick=()=>{const c=q("#mpc").value.trim().toUpperCase();if(c.length!==4)return menu("Ο κωδικός έχει 4 χαρακτήρες.");join(c,false)};
  q("#mpx").onclick=quit}
/* όριο δωματίων που παίζουν ταυτόχρονα (βάση: ride_flags.mp_max). Αν η βάση δεν απαντήσει, το δωμάτιο ανοίγει κανονικά */
const room=(c,act)=>{try{return R&&R.opts.rpc?R.opts.rpc("mp_room",{p_code:c,p_act:act}):Promise.resolve(null)}catch(_){return Promise.resolve(null)}};
async function create(){const r=R;let off=false;panel(`<h2>Ετοιμάζω το δωμάτιο…</h2><button id="mpx">Άκυρο</button>`);q("#mpx").onclick=()=>{off=true;menu()};
  for(let k=0;k<4;k++){const c=Array.from({length:4},()=>ABC[Math.floor(Math.random()*ABC.length)]).join(""),a=await Promise.race([room(c,"open"),new Promise(f=>setTimeout(()=>f(null),5000))]);
    if(off||R!==r){if(a&&a.ok)try{r.opts.rpc("mp_room",{p_code:c,p_act:"close"})}catch(_){}return}
    if(a&&a.why==="full")return menu("Είναι γεμάτοι οι χώροι αυτή τη στιγμή. Ξαναπροσπάθησε σε λίγο.");
    if(a&&a.why==="taken")continue;return join(c,true)}
  menu("Δεν άνοιξε δωμάτιο. Ξαναπροσπάθησε σε λίγο.")}
function quit(){if(!R)return;const r=R;leave();R=null;const d=el();if(d)d.remove()}
function leave(){if(!R||!R.sk)return;if(R.host&&(!R.race||Object.values(R.race.P).every(p=>p.id===R.id||p.gone||p.t!=null)))room(R.code,"close");R.sk.send("bye",{id:R.id});R.sk.close();clearInterval(R.iv);R.sk=null;R.race=null}
function join(code,host){
  Object.assign(R,{code,host,roster:host?[R.id]:[],seen:{},seed:R.seed||4,race:null,state:"wait",t0:Date.now()});R.seen[R.id]={name:R.name,veh:R.veh,at:Date.now()};
  panel(`<h2>Σύνδεση…</h2><button id="mpx">Άκυρο</button>`);q("#mpx").onclick=()=>{leave();menu()};
  R.sk=sock(code,recv,st=>{if(st==="ok"){R.state="ok";R.t0=Date.now();hello();lobby()}else if(st==="err"){leave();menu("Δεν έγινε σύνδεση. Δοκίμασε ξανά.")}});
  R.iv=setInterval(tickRoom,1500)}
function hello(){R.sk&&R.sk.send("hi",{id:R.id,name:R.name,veh:R.veh})}
function roster(){R.sk&&R.sk.send("roster",{list:R.roster.map(id=>[id,(R.seen[id]||{}).name||"?",(R.seen[id]||{}).veh]),seed:R.seed,busy:!!R.race})}
function tickRoom(){if(!R||!R.sk||R.state!=="ok")return;const now=Date.now();
  if((R.host||R.race)&&now-(R.pg||now-1e6)>20000){R.pg=now;room(R.code,"ping")}
  if(R.race){if(R.host)hostCheck();return}
  hello();
  if(R.host){R.seen[R.id].at=now;R.roster=R.roster.filter(id=>id===R.id||now-(R.seen[id]||{at:0}).at<7000);roster();lobby()}
  else if(!R.roster.includes(R.id)&&now-R.t0>7000){leave();menu(R.hostSeen?"Το δωμάτιο είναι γεμάτο.":"Δεν βρέθηκε δωμάτιο με αυτόν τον κωδικό.")}
  else if(R.hostSeen&&now-R.hostSeen>9000){leave();menu("Ο αρχηγός έφυγε από το δωμάτιο.")}}
function lobby(){if(!R||!R.sk||R.race)return;const inr=R.host||R.roster.includes(R.id);
  if(!inr){panel(`<h2>Ψάχνω το δωμάτιο ${esc(R.code)}…</h2><button id="mpx">Άκυρο</button>`);q("#mpx").onclick=()=>{leave();menu()};return}
  const list=R.roster.map((id,k)=>`<div class="mppl"><span class="mpdot" style="background:${((R.seen[id]||{}).veh||{}).col||COL[k]}"></span>${esc((R.seen[id]||{}).name||"?")}${id===R.id?" (εσύ)":""}${k===0?" 👑":""}</div>`).join("");
  const key=R.code+R.seed+R.roster.join()+list;if(el()&&el().dataset.k===key&&el().style.display!=="none")return;
  panel(`<small>Κωδικός δωματίου</small><div class="mpcode">${esc(R.code)}</div>${list}<small>${R.roster.length}/${MAX} παίκτες</small>`+
    (R.host?`<div class="mptr">${TRACKS.map(([s,n])=>`<button data-s="${s}" class="${s===R.seed?"on":""}">${n}</button>`).join("")}</div><button class="p" id="mpgo" ${R.roster.length<2?"disabled":""}>${R.roster.length<2?"Περίμενε να μπει κι άλλος":"🏁 Ξεκινάμε"}</button>`
      :`<small>Πίστα: ${(TRACKS.find(t=>t[0]===R.seed)||[0,"?"])[1]}<br>Περίμενε τον αρχηγό να ξεκινήσει.</small>`)+`<button id="mpx">Έξοδος</button>`);
  el().dataset.k=key;
  el().querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>{R.seed=+b.dataset.s;roster();lobby()});
  const go=q("#mpgo");if(go)go.onclick=()=>{const list=R.roster.map(id=>[id,R.seen[id].name,R.seen[id].veh]),m={list,seed:R.seed,n:Date.now()};R.sk.send("setup",m);startRace(m)};
  q("#mpx").onclick=quit}
function startRace(m){
  const P={};m.list.forEach(([id,name,v],k)=>P[id]={id,name,veh:veh(v),col:(veh(v)||{}).col||COL[k],k,ready:false,t:null,gone:false,pr:-1e9,at:Date.now(),x:null});
  R.race={P,n:m.n,go:false,t0:Date.now(),last:0};el().style.display="none";
  R.opts.start(m.seed,hooks())}
function hostCheck(){const r=R.race;if(!r||r.go)return;const ids=Object.keys(r.P),me=r.P[R.id];
  if(!me.ready)return;r.hostReady=r.hostReady||Date.now();
  if(ids.every(id=>r.P[id].ready||r.P[id].gone)||Date.now()-r.hostReady>20000){R.sk.send("go",{n:r.n});doGo()}}
function doGo(){const r=R&&R.race;if(!r||r.go)return;r.go=true;Object.values(r.P).forEach(p=>p.at=Date.now());r.onGo&&r.onGo()}
function recv(ev,m){if(!R||!R.sk)return;const now=Date.now(),r=R.race;
  if(ev==="hi"){R.seen[m.id]={name:String(m.name).slice(0,16),veh:veh(m.veh),at:now};if(R.host&&!R.race&&!R.roster.includes(m.id)&&R.roster.length<MAX){R.roster.push(m.id);roster();lobby()}}
  else if(ev==="roster"&&!R.host){R.hostSeen=now;R.roster=m.list.map(x=>x[0]);m.list.forEach(([id,name,v])=>R.seen[id]={name,veh:veh(v),at:now});R.seed=m.seed;lobby()}
  else if(ev==="setup"&&!R.host){R.hostSeen=now;if(m.list.some(x=>x[0]===R.id)&&!(r&&r.n===m.n))startRace(m)}
  else if(ev==="bye"){if(r&&r.P[m.id]){if(r.P[m.id].t==null)r.P[m.id].gone=true;results()}else if(R.host){R.roster=R.roster.filter(i=>i!==m.id);lobby()}else if(m.id===R.roster[0]){leave();menu("Ο αρχηγός έφυγε από το δωμάτιο.")}}
  else if(!r)return;
  else if(ev==="ready"&&r.P[m.id]){r.P[m.id].ready=true;if(R.host){if(r.go)R.sk.send("go",{n:r.n});else hostCheck()}}
  else if(ev==="go"&&m.n===r.n){R.hostSeen=now;doGo()}
  else if(ev==="p"&&r.P[m.id]){const p=r.P[m.id];p.live=true;if(p.x==null){p.sx=m.x;p.sz=m.z;p.sh=m.h}try{sample(r,p,m,now)}catch(_){}Object.assign(p,{x:m.x,y:m.y,j:Math.max(0,Math.min(12,+m.j||0)),z:m.z,h:m.h,vx:m.vx,vz:m.vz,pr:m.pr,at:now})}
  else if(ev==="fin"&&r.P[m.id]){r.P[m.id].t=+m.t;results()}}
function order(){return Object.values(R.race.P).sort((a,b)=>a.t!=null&&b.t!=null?a.t-b.t:a.t!=null?-1:b.t!=null?1:a.gone-b.gone||b.pr-a.pr||a.g-b.g)}
function results(){const b=document.getElementById("mpres");if(!b||!R||!R.race)return;const my=R.race.P[R.id];if(my.t!=null&&R.race.onPlace){R.race.onPlace(order().indexOf(my)+1,Object.keys(R.race.P).length);podium()}
  b.innerHTML=order().map((p,k)=>`<div><span><span class="mpdot" style="background:${p.col}"></span>${k+1}. ${esc(p.name)}</span><span>${p.t!=null?fmt(p.t):p.gone?"έφυγε":"τρέχει…"}</span></div>`).join("")}
/* Πρόβλεψη κίνησης αντιπάλου. Ανάμεσα σε δύο μηνύματα το όχημα συνεχίζει ΠΑΝΩ ΣΤΟΝ ΔΡΟΜΟ (μήκος u, απόσταση από τον άξονα l), όχι σε ευθεία.
   Κάθε νέο μήνυμα δεν το πηδάει στη σωστή θέση: η διαφορά σβήνει ομαλά σε ~0,4 s. Το ρολόι του αποστολέα αφαιρεί τα σκαμπανεβάσματα του δικτύου. */
const wr=a=>a-2*Math.PI*Math.round(a/(2*Math.PI));
function road(T,i){const N=T.pts.length;let a=Math.floor(i),f=i-a,b=a+1;if(T.mtn){a=Math.max(0,Math.min(N-1,a));b=Math.max(0,Math.min(N-1,b))}else{a=((a%N)+N)%N;b=((b%N)+N)%N}
  const L=(p,q)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],t=L(T.tan[a],T.tan[b]),n=L(T.nrm[a],T.nrm[b]);return{p:L(T.pts[a],T.pts[b]),t,n,k:((T.tan[b][0]-T.tan[a][0])*n[0]+(T.tan[b][1]-T.tan[a][1])*n[1])/T.SP}}
function sample(r,o,m,now){const T=r.T,ts=+m.ts||0;let at=now;
  if(ts){const d=now-ts;o.off=o.off==null?d:Math.min(d,o.off+4);at=Math.min(now,ts+o.off)}
  if(o.S&&at<=o.S.at)return;
  const q={at,x:m.x,z:m.z,h:m.h,vx:+m.vx||0,vz:+m.vz||0,a:0,on:false},P=o.S;q.v=Math.hypot(q.vx,q.vz);
  if(T){const N=T.pts.length,c=Math.round((r.i0||0)+(+m.pr||0));let bi=c,bd=1e18;for(let d=-40;d<=40;d++){const i=c+d;if(T.mtn&&(i<0||i>N-1))continue;const e=T.pts[((i%N)+N)%N],w=(e[0]-m.x)**2+(e[1]-m.z)**2;if(w<bd){bd=w;bi=i}}
    let g=road(T,bi),u=bi+((m.x-g.p[0])*g.t[0]+(m.z-g.p[1])*g.t[1])/T.SP;g=road(T,u);const l=(m.x-g.p[0])*g.n[0]+(m.z-g.p[1])*g.n[1],f=1-g.k*l;
    if(Math.abs(l)<(T.W||5.5)+4&&f>.45&&Math.hypot(m.x-g.p[0]-g.n[0]*l,m.z-g.p[1]-g.n[1]*l)<3){q.on=true;q.u=u;q.l=l;q.vu=(q.vx*g.t[0]+q.vz*g.t[1])/f;q.vl=q.vx*g.n[0]+q.vz*g.n[1];q.dh=wr(m.h-Math.atan2(g.t[0],g.t[1]))}}
  if(P){const dt=(at-P.at)/1000;if(dt>.05&&dt<1.2){q.a=Math.max(-14,Math.min(9,(q.v-P.v)/dt));q.w=Math.max(-2.5,Math.min(2.5,wr(m.h-P.h)/dt));if(q.on&&P.on)q.wd=Math.max(-1.5,Math.min(1.5,(q.dh-P.dh)/dt))}}
  const old=o.S?pose(r,o,now):null;o.S=q;const n=pred(r,q,now);o.e=old&&Math.hypot(old.x-n.x,old.z-n.z)<30?{x:old.x-n.x,z:old.z-n.z,h:wr(old.h-n.h),t:now}:null}
function pred(r,q,now){let g=Math.max(0,(now-q.at)/1000);g=g<.5?g:.5+.5*(1-Math.exp(-(g-.5)/.5));const v=Math.max(q.v,.01),g2=Math.min(g,.4);
  let k=g+(q.a*g2*(g-g2/2))/v;if(q.a<0&&v<-q.a*.4&&g>v/-q.a)k=v/(-2*q.a);k=Math.max(0,k);
  if(q.on&&r.T){const T=r.T,u=q.u+q.vu*k/T.SP,W=(T.W||5.5)+1,l0=q.l+q.vl*.25*(1-Math.exp(-g/.25)),l=Math.abs(q.l)>W?l0:Math.max(-W,Math.min(W,l0)),d=road(T,u);
    return{x:d.p[0]+d.n[0]*l,z:d.p[1]+d.n[1]*l,h:Math.atan2(d.t[0],d.t[1])+q.dh+(q.wd||0)*.15*(1-Math.exp(-g/.15))}}
  return{x:q.x+q.vx*k,z:q.z+q.vz*k,h:q.h+(q.w||0)*Math.min(g,.25)}}
function pose(r,o,now){const n=pred(r,o.S,now),e=o.e;if(e){const t=(now-e.t)/1000*8,f=(1+t)*Math.exp(-t);n.x+=e.x*f;n.z+=e.z*f;n.h+=e.h*f}return n}
/* όσα καλεί η βόλτα */
function hooks(){const me=()=>R&&R.race&&R.race.P[R.id];
  return{
    color:me().col,sd:Math.floor((+R.race.n||0)/7)%2147483646+1,
    /* εκκίνηση ανά δύο, σειρές κάθε ~11 m. Η σειρά κληρώνεται σε κάθε κούρσα, ίδια σε όλους (από τον κοινό αριθμό της κούρσας) */
    grid(s,T){const r=R&&R.race;if(!r)return;r.T=T;r.i0=s.idx-(s.prog||0);const L=Object.values(r.P).sort((a,b)=>a.k-b.k),n=L.length,q0=s.idx,g0=s.prog||0,row=Math.round(11/T.SP);
      let x=((+r.n||0)%2147483646)+1;const rn=()=>(x=x*48271%2147483647)/2147483647;rn();for(let i=n-1;i>0;i--){const j=Math.floor(rn()*(i+1));[L[i],L[j]]=[L[j],L[i]]}
      const at=g=>{const d=Math.min(q0,Math.floor(g/2)*row),i=q0-d,l=n===1?0:g%2?2.6:-2.6;return{i,pr:g0-d,x:T.pts[i][0]+T.nrm[i][0]*l,z:T.pts[i][1]+T.nrm[i][1]*l,h:Math.atan2(T.tan[i][0],T.tan[i][1])}};
      L.forEach((o,g)=>{const p=at(g);o.g=g;if(o.id===R.id){s.idx=s.lastIdx=p.i;s.prog=o.pr=p.pr;s.x=p.x;s.z=p.z;s.h=p.h;s._x=null}
        else if(!o.live){Object.assign(o,{x:p.x,z:p.z,h:p.h,y:0,j:0,vx:0,vz:0,pr:p.pr,sx:p.x,sz:p.z,sh:p.h,S:null,e:null,at:Date.now()});try{sample(r,o,{x:p.x,z:p.z,h:p.h,vx:0,vz:0,pr:p.pr},Date.now())}catch(_){}}});
      const a=at(0),b=at(n-1);return{x:(T.pts[a.i][0]+T.pts[b.i][0])/2,z:(T.pts[a.i][1]+T.pts[b.i][1])/2,h:a.h,i:Math.round((a.i+b.i)/2),len:(a.i-b.i)*T.SP}},
    ready(cb){const r=R.race;if(!r)return;r.onGo=cb;me().ready=true;
      const say=()=>{if(!R||R.race!==r||r.go){clearInterval(r.rv);return}R.sk.send("ready",{id:R.id});if(R.host)hostCheck()};say();r.rv=setInterval(say,1000);
      if(!R.host&&r.go)cb()},
    tick(s,running,y,dt,j,show){const r=R&&R.race;if(!r||!R.sk)return;const now=Date.now(),p=me();p.pr=s.prog;
      if(running&&now-r.last>=(Object.keys(r.P).length>2?300:200)){/* στέλνουμε μόνο όταν η πρόβλεψη που βλέπουν οι άλλοι έχει ξεφύγει (ή κάθε 0,6 s): λιγότερα μηνύματα, ίδια εικόνα */
        const o=r.me||(r.me={});let go=!o.S||now-r.last>=600||(j||0)>.3;if(!go){const q=pose(r,o,now);go=Math.hypot(q.x-s.x,q.z-s.z)>.7||Math.abs(wr(q.h-s.h))>.1}
        if(go){r.last=now;const f=v=>Math.round(v*100)/100,m={id:R.id,ts:now,x:f(s.x),y:f(y+(j||0)),j:f(j||0),z:f(s.z),h:f(s.h),vx:f(s.vx),vz:f(s.vz),pr:Math.round(s.prog)};R.sk.send("p",m);try{sample(r,o,m,now)}catch(_){}}}
      for(const o of Object.values(r.P)){if(o.id===R.id||!o.S)continue;const p=pose(r,o,now),h0=o.sh;o.sx=p.x;o.sz=p.z;o.sh=p.h;const w=dt>0&&h0!=null?wr(p.h-h0)/dt:0;o.st=(o.st||0)+(Math.max(-.45,Math.min(.45,w*2.6/Math.max(6,o.S.v)))-(o.st||0))*Math.min(1,dt*8)}
      let b=document.getElementById("mpb");const root=document.getElementById("rideov");if(!root)return;if(!b){b=document.createElement("div");b.id="mpb";root.appendChild(b)}
      b.style.display=running||show?"":"none";if(now-(r.ui||0)>400){r.ui=now;b.innerHTML=order().map((o,k)=>`<div><span class="mpdot" style="background:${o.col}"></span>${k+1}. ${esc(o.name)}${o.gone?" ✖":o.t!=null?" 🏁":""}</div>`).join("")}},
    cars(t){const r=R&&R.race;if(!r)return[];return Object.values(r.P).filter(o=>o.id!==R.id&&o.x!=null&&!o.gone).map(o=>({x:o.sx,y:o.y||0,j:o.sj=(o.sj||0)+((o.j||0)-(o.sj||0))*.2,pr:o.pr,z:o.sz,h:o.sh,veh:o.veh,col:o.veh?o.veh.col:o.col,ty:o.k,st:o.st||0,wa:t*Math.hypot(o.vx,o.vz)/.42}))},
    finish(t,cb){const r=R&&R.race;if(!r)return;t=Math.round(t*100)/100;me().t=t;r.onPlace=cb;R.sk.send("fin",{id:R.id,t:Math.round(t*100)/100});setTimeout(()=>R&&R.sk&&R.sk.send("fin",{id:R.id,t:Math.round(t*100)/100}),1200);results()},
    results,
    left(){podEnd();const r=R&&R.race;if(!r||!R.sk)return;clearInterval(r.rv);const done=me().t!=null;
      if(!done){leave();const d=el();if(d)d.remove();R=null;return}
      R.race=null;R.hostSeen=Date.now();R.t0=Date.now();R.roster.forEach(id=>R.seen[id]&&(R.seen[id].at=Date.now()));const d=el();if(d){d.style.display="";d.dataset.k=""}lobby()}
  }}
window.PIMMP={open(opts){if(!document.getElementById("mpcss")){const s=document.createElement("style");s.id="mpcss";s.textContent=css;document.head.appendChild(s)}
  leave();R={opts,veh:veh(opts.veh),name:String(opts.name||"Παίκτης").slice(0,16),url:opts.url,id:Math.random().toString(36).slice(2,9)};menu()},
  close:quit};
})();
