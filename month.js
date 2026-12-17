/* «Ο μήνας σου στη Φυσική»: καταγραφή ανά ημέρα (μόνο στη συσκευή) και κινούμενη κάρτα για story */
const MR_N=["Γενάρης","Φλεβάρης","Μάρτης","Απρίλης","Μάης","Ιούνης","Ιούλης","Αύγουστος","Σεπτέμβρης","Οκτώβρης","Νοέμβρης","Δεκέμβρης"],
 MR_U=["ΓΕΝΑΡΗΣ","ΦΛΕΒΑΡΗΣ","ΜΑΡΤΗΣ","ΑΠΡΙΛΗΣ","ΜΑΗΣ","ΙΟΥΝΗΣ","ΙΟΥΛΗΣ","ΑΥΓΟΥΣΤΟΣ","ΣΕΠΤΕΜΒΡΗΣ","ΟΚΤΩΒΡΗΣ","ΝΟΕΜΒΡΗΣ","ΔΕΚΕΜΒΡΗΣ"],MR_MIN=20;
const mrKey=ym=>"mon:"+P.code+":"+ym;
const mrGet=ym=>st.get(mrKey(ym),{d:{},run:0,best:0});
function mrRec(q,wrong){if(!P||!q)return;const day=ymd(),ym=day.slice(0,7),m=mrGet(ym),d=m.d[day]||(m.d[day]={n:0,ok:0,u:{}});
 let u=UM()[hq(q)]||(S&&S.lv&&S.lv.id);d.n++;if(!wrong)d.ok++;if(LEVELS.some(l=>l.id===u)){const e=d.u[u]||(d.u[u]=[0,0]);e[0]++;if(!wrong)e[1]++}
 m.run=wrong?0:m.run+1;m.best=Math.max(m.best,m.run);st.set(mrKey(ym),m)}
/* Δεκέμβρης 2026: τα τεστ πριν ξεκινήσει η καταγραφή έρχονται μία φορά από τον διακομιστή */
const mrSeedKey=ym=>"monseed:"+P.code+":"+ym,mrBusy={};
function mrSeed(ym){if(ym!=="2026-12"||!P||!navigator.onLine||st.get(mrSeedKey(ym),null))return Promise.resolve(false);const k=mrSeedKey(ym);
 return mrBusy[k]||(mrBusy[k]=lrpc("month_seed_get",{p_app:SHURL.split("/")[1],p_code:P.code,p_name:P.name,p_ym:ym}).then(r=>{if(r&&r.ok){st.set(k,r.data||{});return!!r.data}return false}).catch(()=>false))}
function mrSum(ym){const m=mrGet(ym),sd=st.get(mrSeedKey(ym),null)||{},days=new Set([...Object.keys(sd),...Object.keys(m.d)]);let n=0,ok=0;const per={};
 [...days].sort().forEach(k=>[sd[k],m.d[k]].forEach(d=>{if(!d)return;n+=d.n;ok+=d.ok;for(const u in d.u)if(LEVELS.some(l=>l.id===u))(per[u]=per[u]||[]).push(d.u[u])}));
 /* οι μέρες του τρέχοντος σερί μετράνε και για πριν αρχίσει η καταγραφή */
 const x=dget();if(x.last)for(let i=0;i<x.streak;i++){const s=new Date((dnum(x.last)-i)*864e5).toISOString().slice(0,10);if(s.slice(0,7)===ym)days.add(s)}
 let strong=null,up=null;
 for(const u in per){const a=per[u],tn=a.reduce((s,e)=>s+e[0],0),tk=a.reduce((s,e)=>s+e[1],0),title=LEVELS.find(l=>l.id===u).title;
  if(tn>=8){const p=Math.round(100*tk/tn);if(p>=50&&(!strong||p>strong.p))strong={p,title}}
  /* βελτίωση: οι πρώτες απαντήσεις του μήνα έναντι των τελευταίων */
  if(a.length>1){let f=[0,0],i=0;while(i<a.length-1&&f[0]<tn/2){f[0]+=a[i][0];f[1]+=a[i][1];i++}const l=[tn-f[0],tk-f[1]];
   if(f[0]>=8&&l[0]>=8){const g=Math.round(100*(l[1]/l[0]-f[1]/f[0]));if(g>=5&&(!up||g>up.g))up={g,title}}}}
 return{ym,n,ok,pct:n?Math.round(100*ok/n):0,days:[...days],best:m.best,strong,up}}
async function mrScene(s){const F="system-ui,-apple-system,Segoe UI,Roboto,sans-serif",[Y,M]=s.ym.split("-").map(Number);
 const car=await shRig({co:null,dr:carDr(),yaw:SH_CY},540,480),cb=car?await shBox(car,SH_CY,.28):null;
 const txt=(t,size,col,wt)=>{const c=document.createElement("canvas"),x=c.getContext("2d");let z=size;do{x.font=(wt||800)+" "+z+"px "+F;z-=2}while(x.measureText(t).width>940&&z>20);const f=x.font;c.width=Math.ceil(x.measureText(t).width)+60;c.height=Math.ceil(z*1.7);x.font=f;x.textAlign="center";x.textBaseline="middle";x.fillStyle=col;x.shadowColor="rgba(0,0,0,.45)";x.shadowBlur=18;x.shadowOffsetY=6;x.fillText(t,c.width/2,c.height/2);return c};
 const nick=(pget().nick||"").trim();
 const L={t1:txt("PHYSICS IN MOTION · "+SHCLASS,38,"#8fe3ff"),a:txt("Ο "+MR_U[M-1]+" ΜΟΥ",104,"#ffffff",900),b:txt("ΣΤΗ ΦΥΣΙΚΗ",104,"#ffd86b",900),
  nq:txt("ερωτήσεις",44,"rgba(255,255,255,.8)",600),np:txt("σωστές",44,"rgba(255,255,255,.8)",600),
  d:txt("📅 "+s.days.length+(s.days.length===1?" μέρα":" μέρες")+" με Φυσική",50,"#ffffff",700),r:txt("🔥 "+s.best+" σωστές στη σειρά",50,"#ffffff",700),
  up:s.up?txt("📈 Ανέβηκα +"+s.up.g+"%",54,"#7ef0b4",900):null,us:s.up?txt(s.up.title,42,"#ffffff",600):null,
  st:s.strong?txt("💪 Το δυνατό μου: "+s.strong.p+"%",54,"#ffd86b",900):null,ss:s.strong?txt(s.strong.title,42,"#ffffff",600):null,
  who:nick?txt(nick,44,"rgba(255,255,255,.9)",600):null,q:txt("Ο δικός σου;",76,"#ffffff",900),u:txt(SHURL,36,"#8fe3ff",600)};
 const bg=document.createElement("canvas");bg.width=1080;bg.height=1920;{const x=bg.getContext("2d");let g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,"#0b1230");g.addColorStop(.5,"#3a1f7a");g.addColorStop(1,"#0b1230");x.fillStyle=g;x.fillRect(0,0,1080,1920);g=x.createRadialGradient(540,700,40,540,700,700);g.addColorStop(0,"rgba(79,195,247,.35)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,1080,1920)}
 const c=document.createElement("canvas");c.width=720;c.height=1280;const x=c.getContext("2d");
 const first=(new Date(Y,M-1,1).getDay()+6)%7,len=new Date(Y,M,0).getDate(),on=new Set(s.days.map(d=>+d.slice(8)));
 function draw(t){x.setTransform(2/3,0,0,2/3,0,0);x.globalAlpha=1;x.drawImage(bg,0,0);
  for(let k=0;k<60;k++){const px=(k*397)%1080+Math.sin(t*1.7+k)*24,py=(k*653+t*(90+(k%5)*30))%1980-30;x.globalAlpha=.55;x.fillStyle=["#ffd86b","#8fe3ff","#ffffff","#ff8fab"][k%4];x.beginPath();x.arc(px,py,3+k%4,0,7);x.fill()}x.globalAlpha=1;
  const put=(img,cx,cy,sc,al)=>{if(!img||al<=0||sc<=0)return;x.globalAlpha=Math.min(1,al);x.drawImage(img,cx-img.width*sc/2,cy-img.height*sc/2,img.width*sc,img.height*sc);x.globalAlpha=1};
  const num=(v,cx,cy,col)=>{x.font="900 150px "+F;x.textAlign="center";x.textBaseline="middle";x.fillStyle=col;x.fillText(v,cx,cy)};
  put(L.t1,540,100,1,shE(t/.4));put(L.a,540,200,shPop((t-.15)/.5),shE((t-.15)/.3));put(L.b,540,315,shPop((t-.35)/.5),shE((t-.35)/.3));
  const c1=shE((t-.8)/1.4);x.globalAlpha=shE((t-.8)/.3);num(Math.round(s.n*c1),300,500,"#ffffff");num(Math.round(s.pct*c1)+"%",780,500,"#7ef0b4");x.globalAlpha=1;
  put(L.nq,300,605,1,shE((t-1)/.4));put(L.np,780,605,1,shE((t-1)/.4));
  /* ημερολόγιο: οι μέρες με Φυσική ανάβουν μία μία */
  for(let d=1;d<=len;d++){const i=d-1+first,cx=540+(i%7-3)*86,cy=720+Math.floor(i/7)*66,p=shPop((t-1.8-d*.035)/.3),lit=on.has(d);if(p<=0)continue;
   x.beginPath();x.arc(cx,cy,26*p*(lit?1+.06*Math.sin(t*5+d):1),0,7);x.fillStyle=lit?"#ffb347":"rgba(255,255,255,.13)";x.fill();x.font="700 24px "+F;x.textAlign="center";x.textBaseline="middle";x.fillStyle=lit?"#2a1400":"rgba(255,255,255,.55)";x.fillText(d,cx,cy+1)}
  let y=1115;put(L.d,540,y,1,shE((t-3.2)/.4));y+=70;if(s.best>=3){put(L.r,540,y,1,shE((t-3.5)/.4));y+=78}
  const a=L.up||L.st,a2=L.up?L.us:L.ss;if(a){const p=shE((t-3.9)/.4);put(a,540,y+5,shPop((t-3.9)/.5),p);put(a2,540,y+64,1,p)}
  if(car&&cb){const k=Math.min(600/cb.w,250/cb.h),cw=cb.w*k,ch=cb.h*k,floor=1660,ox=carX(t-2.4);
   car.m.st.yaw=SH_CY+.2*Math.sin(t*1.1);car.m.st.idle=0;car.m.st.spin=t-2.4<SH_STOP?1:0;x.drawImage(car.m.cv,cb.x,cb.y,cb.w,cb.h,540+ox-cw/2,floor-ch,cw,ch)}
  put(L.who,540,1705,1,shE((t-5)/.4));put(L.q,540,nick?1785:1750,shPop((t-5.3)/.5),shE((t-5.3)/.3));put(L.u,540,1870,1,shE((t-5.6)/.4))}
 return{canvas:c,draw,destroy(){car&&car.end()}}}
async function mrShow(ym){await mrSeed(ym);let d=document.getElementById("shv");if(d&&d.shClose)d.shClose();const s=mrSum(ym),M=+ym.slice(5);
 d=document.createElement("div");d.id="shv";d.setAttribute("role","dialog");d.setAttribute("aria-label","Ο μήνας σου στη Φυσική");
 d.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(6,9,24,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center";
 let shut=false,sc=null,raf=0,url="";d.shClose=()=>{shut=true;cancelAnimationFrame(raf);sc&&sc.destroy();if(url)URL.revokeObjectURL(url);d.remove()};
 const few=s.n<MR_MIN;
 d.innerHTML=few?`<div style="color:#fff;font-size:44px">📅</div><h2 style="color:#fff">${MR_N[M-1]}: ${s.n}/${MR_MIN} ερωτήσεις</h2><p style="color:#cfd6ff">Λύσε ${MR_MIN-s.n} ακόμα για να βγει η κάρτα σου.</p><button class="ex" id="shx">Κλείσιμο</button>`
  :'<div id="shp" style="color:#fff">Φτιάχνω την κάρτα σου…</div><button class="btn primary" id="shs" disabled style="max-width:360px">🎬 Ετοιμάζω το βίντεο…</button><button class="ex" id="shx">Κλείσιμο</button>';
 document.body.appendChild(d);d.querySelector("#shx").onclick=d.shClose;if(few)return;
 try{sc=await mrScene(s);if(shut||!d.isConnected){sc.destroy();return}const c=sc.canvas,b=d.querySelector("#shs");c.style.cssText="display:block;height:min(70vh,calc((100vw - 32px)*16/9));aspect-ratio:9/16;border-radius:16px";c.setAttribute("aria-label","Η κάρτα του μήνα σου");d.querySelector("#shp").replaceChildren(c);
  const ready=(blob,ext)=>{if(shut)return;const file=new File([blob],"physics-in-motion-"+ym+"."+ext,{type:blob.type});url=URL.createObjectURL(blob);b.disabled=false;b.textContent="📤 Μοιράσου";
   b.onclick=async()=>{if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],text:"Ο μήνας μου στη Φυσική! https://"+SHURL});return}catch(e){if(e&&e.name==="AbortError")return}}const a=document.createElement("a");a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove()}};
  const loop=()=>{let t0=0;const f=now=>{if(shut)return;if(!d.isConnected)return d.shClose();if(!t0)t0=now;sc.draw((now-t0)/1000);/* παίζει μία φορά και μένει στην τελική κάρτα */raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
  const out=await shEncode(sc,()=>shut||!d.isConnected,p=>{b.textContent="🎬 Ετοιμάζω το βίντεο… "+Math.round(p*100)+"%"});
  if(shut)return;if(!d.isConnected)return d.shClose();if(out){ready(out,"mp4");loop();return}
  sc.draw(SH_DUR);c.toBlob(bl=>ready(bl,"png"),"image/png")}catch(e){console.warn(e);const p=d.querySelector("#shp");if(p)p.textContent="Δεν μπόρεσα να φτιάξω την κάρτα. Δοκίμασε ξανά."}}
/* ποιον μήνα δείχνουμε: τις πρώτες 5 μέρες τον προηγούμενο, αν έχει αρκετά δεδομένα */
function mrWhich(){const n=new Date();if(n.getDate()<=5){const p=ymd(new Date(n.getFullYear(),n.getMonth()-1,1)).slice(0,7);if(mrSum(p).n>=MR_MIN)return p}return ymd(n).slice(0,7)}
function mrInject(){try{if(!P)return;mrSeed(ymd().slice(0,7)).then(got=>{if(got){const o=document.getElementById("mrb");o&&o.remove();mrInject()}});if(document.getElementById("mrb"))return;const prog_=$.querySelector('i[data-bar="pf"]'),daily=$.querySelector(".daily");let after=null;
  if(prog_)after=$.querySelector("h1");else if(daily){const day=new Date().getDate();if((day>=25||day<=5)&&mrSum(mrWhich()).n>=MR_MIN)after=daily}
  if(!after)return;const ym=mrWhich(),b=document.createElement("button");b.id="mrb";b.className="btn primary";b.style.margin="8px 0";b.textContent="📅 Ο "+MR_N[+ym.slice(5)-1]+" σου στη Φυσική";b.onclick=()=>mrShow(ym);after.after(b)}catch(e){console.warn(e)}}
{const _mist=mist;mist=function(q,add){try{mrRec(q,add)}catch(e){}return _mist.apply(this,arguments)}}
new MutationObserver(mrInject).observe($,{childList:true,subtree:true});mrInject();
