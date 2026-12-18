/* «Φτιάξε την ομάδα σου»: μικρή διαδραστική εισαγωγή μετά το 1ο τεστ. */
(function(){
const css=`#gar{position:fixed;inset:0;z-index:9000;background:radial-gradient(120% 70% at 50% 0%,#33286a,#141130 55%,#0b0a1c);display:flex;flex-direction:column;color:#fff;padding:calc(10px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));overflow:hidden}
#gar .gtop{display:flex;align-items:center;justify-content:space-between;min-height:34px}
#gar .gdots i{display:inline-block;width:24px;height:6px;border-radius:6px;background:#ffffff26;margin-right:6px;transition:background .3s}#gar .gdots i.on{background:#ffc857}
#gar .gsk{background:none;border:0;color:#a9a4cf;font:inherit;font-size:14px;padding:6px}
#gar h2{margin:8px 0 10px;font-size:26px;text-align:center}
#gar .pv{flex:none;height:min(30vh,270px);margin:0}
#gar .sw{width:34px;height:34px}#gar .csw{margin:6px 0 8px;gap:8px 4px}
#gar .gbody{flex:1;overflow-y:auto;padding:4px 2px}
#gar .gl{margin:8px 0 2px;font-size:13px;color:#b9b4dd;text-align:center;letter-spacing:.04em}
#gar .chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
#gar .gnum{display:flex;gap:14px;align-items:center;justify-content:center}
#gar .gnum button{width:48px;height:48px;border-radius:50%;border:1.5px solid #ffffff2e;background:#ffffff12;color:#fff;font-family:inherit;font-size:26px;font-weight:900}
#gar .gnum input{width:92px;text-align:center;font-size:34px;font-weight:900;border-radius:14px;border:2px solid #ffc857;background:#0006;color:#fff;padding:4px}
#gar .gin{width:100%;box-sizing:border-box;text-align:center;font:inherit;font-size:20px;border-radius:14px;border:1.5px solid #ffffff3a;background:#0006;color:#fff;padding:12px}
#gar .gco{display:flex;gap:12px;align-items:center;margin-top:12px;border:1.5px dashed #ffffff40;border-radius:16px;padding:10px 14px}
#gar .gco img{width:54px;height:54px;object-fit:contain;filter:brightness(0) invert(.35)}#gar .gco small{display:block;color:#b9b4dd}
#gar .gnx{width:100%;margin-top:10px;border:0;border-radius:16px;padding:16px;font-family:inherit;font-size:19px;font-weight:900;text-align:center;color:#1b1830;background:linear-gradient(90deg,#ffd24d,#ff8a3d)}
#gar.go .g3c{animation:garzoom 1.5s cubic-bezier(.6,0,.9,.4) .35s forwards}
#gar .gsm{position:absolute;left:22%;bottom:26%;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#fffc,#bbb6 55%,transparent 72%);opacity:0;z-index:2;pointer-events:none;animation:garsm .9s ease-out forwards}
@keyframes garsm{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:translate(-70px,-26px) scale(3.2)}}
#gar.go .gbody,#gar.go #gbk,#gar.go .gnx,#gar.go .gsk{opacity:0;transition:opacity .3s}
@keyframes garzoom{0%{transform:none}20%{transform:translateX(-18px) rotate(-2deg)}100%{transform:translateX(120%)}}`;
function garStart(){
 if(!P||document.getElementById("gar"))return;
 if(!document.getElementById("garcss")){const s=document.createElement("style");s.id="garcss";s.textContent=css;document.head.appendChild(s)}
 const d=document.createElement("div");d.id="gar";document.body.appendChild(d);
 const A=["Γρήγορο","Λαμπρό","Ατρόμητο","Κοσμικό","Φωτεινό","Ανήσυχο"],B=["Φωτόνιο","Ηλεκτρόνιο","Νετρόνιο","Πρωτόνιο","Κβάντο","Άτομο"];
 const rnd=()=>A[Math.random()*A.length|0]+" "+B[Math.random()*B.length|0]+" "+(10+Math.random()*90|0);
 let i=0,nick=pget().nick||rnd();
 const save=(k,v)=>{const q=pget();q[k]=v;st.set("prof:"+P.code,q)};
 const drv=(k,v)=>save("dr",{...DRD,...(pget().dr||{}),[k]:v});
 const flags=()=>{for(const k of ["ob2:","tour:","wel:"])st.set(k+P.code,1)};
 const close=()=>{flags();d.remove();if(typeof fromShow==="function"&&st.get("from:"+P.code,-1)<0)fromShow(true);else home();window.scrollTo(0,0)};
 const sw=(list,cur,attr)=>`<div class="csw">${list.map(c=>`<button class="sw${cur===c[0]?" on":""}" ${attr}="${c[0]}" style="--c:${c[1]}" aria-label="${c[2]||"χρώμα"}"></button>`).join("")}</div>`;
 const car=()=>{const h=d.querySelector(".pv");if(!h)return;h.classList.remove("on");h.innerHTML=CAR(carC(),1);g3Into(h)};
 const man=()=>{const h=d.querySelector(".pv");if(!h)return;h.classList.remove("on");h.innerHTML="";g3Drv(h)};
 function render(){
  const p=pget(),o={...DRD,...(p.dr||{})};
  const T=["Το αμάξι σου","Ο οδηγός σου","Το όνομα στους αγώνες","Έτοιμη η ομάδα!"][i];
  let body="";
  if(i===0)body=`<div class="gl">ΧΡΩΜΑ</div>${sw(COLS.map(c=>[c[0],c[1],c[3]]),p.col,"data-col")}<div class="gl">ΤΥΧΕΡΟΣ ΑΡΙΘΜΟΣ</div><div class="gnum"><button data-n="-1" aria-label="πιο κάτω">−</button><input id="gnum" inputmode="numeric" maxlength="2" value="${esc(carNum())}" aria-label="Τυχερός αριθμός"><button data-n="1" aria-label="πιο πάνω">+</button></div>`;
  else if(i===1)body=`<div class="gl">ΜΑΛΛΙΑ</div><div class="chips">${DRH.map(z=>`<button class="chip${o.h===z[0]?" on":""}" data-h="${z[0]}">${z[1]}</button>`).join("")}</div><div style="height:12px"></div>${sw(DRHC.map(c=>[c,c]),o.hc,"data-hc")}<div class="gl">ΔΕΡΜΑ</div>${sw(DRSK.map(c=>[c,c]),o.sk,"data-sk")}<div class="gl">ΣΤΟΛΗ</div>${sw(DRSU.filter(z=>!z[1]).map(z=>[z[0],z[0]]),o.su,"data-su")}<div class="gl">ΚΡΑΝΟΣ</div><div class="chips">${DRHE.filter(z=>!z[2]).map(z=>`<button class="chip${o.he===z[0]?" on":""}" data-he="${z[0]}">${z[1]}</button>`).join("")}</div>`;
  else if(i===2)body=`<div class="gl">ΨΕΥΔΩΝΥΜΟ · όχι το πραγματικό σου όνομα</div><input class="gin" id="gnick" maxlength="24" value="${esc(nick)}" autocomplete="off" spellcheck="false"><div class="chips" style="margin-top:12px"><button class="chip" id="gdice">🎲 Άλλο</button></div><p id="gerr" class="bad" style="text-align:center"></p>`;
  else{const k=Object.keys(COMP).find(k=>!COMP[k].gate&&COMP[k].card);body=`<div style="text-align:center;font-size:22px;font-weight:900;margin-top:6px">${esc(p.nick||nick)} · #${esc(carNum())}</div>${k?`<div class="gco">${coImg(k)}<div><b>🔒 Συνοδηγός</b><small>Νίκησε τον πρώτο αρχηγό στις Αποστολές</small></div></div>`:""}`}
  d.innerHTML=`<div class="gtop"><span class="gdots">${[0,1,2,3].map(k=>`<i${k<=i?' class="on"':""}></i>`).join("")}</span><button class="gsk" id="gsk">${i<3?"Αργότερα":""}</button></div><h2>${T}</h2><div class="pv pv3s"></div><div class="gbody">${body}</div><button class="gnx" id="gnx">${i<3?"Επόμενο ›":"🏁 Πάτα γκάζι"}</button>${i&&i<3?`<button class="gsk" id="gbk">‹ Πίσω</button>`:""}`;
  if(i===1)man();else car();
  bind();
 }
 function mark(sel,el){d.querySelectorAll(sel).forEach(x=>x.classList.toggle("on",x===el))}
 function bind(){
  const q=s=>d.querySelectorAll(s);
  d.querySelector("#gsk").onclick=()=>{if(i<3)close()};
  const bk=d.querySelector("#gbk");if(bk)bk.onclick=()=>{i--;render()};
  q("[data-col]").forEach(b=>b.onclick=()=>{save("col",b.dataset.col);mark("[data-col]",b);car()});
  const inp=d.querySelector("#gnum");
  if(inp){inp.oninput=()=>{const v=inp.value.replace(/\D/g,"").slice(0,2);inp.value=v;if(v!==""){save("num",v);car()}};
   q("[data-n]").forEach(b=>b.onclick=()=>{const v=String((+carNum()+ +b.dataset.n+100)%100);save("num",v);inp.value=v;car()})}
  for(const k of ["h","hc","sk","su","he"])q(`[data-${k}]`).forEach(b=>b.onclick=()=>{drv(k,k==="he"?+b.dataset[k]:b.dataset[k]);mark(`[data-${k}]`,b);man()});
  const ni=d.querySelector("#gnick");if(ni){ni.oninput=()=>{nick=ni.value};d.querySelector("#gdice").onclick=()=>{nick=ni.value=rnd()}}
  d.querySelector("#gnx").onclick=()=>{
   if(i===1&&!pget().dr)save("dr",{...DRD});
   if(i===2){const v=nick.replace(/\s+/g," ").trim(),e=d.querySelector("#gerr");if(v.length<3){e.textContent="Τουλάχιστον 3 χαρακτήρες.";return}if(badNick(v)){e.textContent="Διάλεξε ένα άλλο ψευδώνυμο, κατάλληλο για όλους.";return}nick=v.slice(0,24);save("nick",nick)}
   if(i<3){i++;render();return}
   if(d.classList.contains("go"))return;d.classList.add("go");const pv=d.querySelector(".pv");for(let n=0;n<14;n++){const m=document.createElement("i");m.className="gsm";m.style.animationDelay=n*.09+"s";m.style.marginLeft=(n%3*12)+"px";pv.appendChild(m)}try{sfx.rev();setTimeout(()=>sfx.rev(),450);buzz(60)}catch(e){}setTimeout(close,1900)};
 }
 render();
}
window.garStart=garStart;
const _ob=obStart;obStart=function(man){return man?_ob(man):garStart()};
})();
