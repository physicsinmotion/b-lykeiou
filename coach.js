/* v264+: πιο στοχευμένος βοηθός και καθαρότερη «Η πρόοδός μου». */
(function(){
const stat=()=>st.get("stat:"+P.code,{});
const pctU=e=>Math.round(e.e*100);
const weak=()=>{const s=stat();return LEVELS.filter(l=>unitOpen(l.id)&&s[l.id]&&s[l.id].n>=3&&s[l.id].e<.8).sort((a,b)=>s[a.id].e-s[b.id].e)[0]||null};
const playU=l=>{if(typeof SUBM!=="undefined"&&SUBM[l.id])return SUBM[l.id]();if(typeof SUBS!=="undefined"&&SUBS[l.id])return kinMenu(l.id);start(l,null)};
const short=t=>String(t).replace(/^Κεφ\.\s*\d+\s*·\s*/,"");

/* ---- Βοηθός ---- */
mascotPick=function(newb,nx){
 const x=dget(),t=x.last===ymd(),al=dailyAlive(x),due=dueCount(),mc=mlist().length,w=weak();
 if(!pget().dr)return{m:"Γεια! Φτιάξε πρώτα την ομάδα σου.",btn:"🚗 Πάμε",act:"gar",key:""};
 if(newb)return{m:"Πάτα «Ξεκίνα» για το πρώτο σου τεστ.",btn:"",act:"",key:""};
 let hid=false;const C=[];
 if(!t&&al>0)C.push({k:"st",m:`Strike ${al} ${al===1?"μέρας":"ημερών"}. Ένας γύρος και το κρατάς.`,btn:"▶ Ημερήσιος",act:"dr"});
 if(due>0)C.push({k:"due",m:`${due} ${due===1?"ερώτηση περιμένει":"ερωτήσεις περιμένουν"} επανάληψη.`,btn:"🔁 Επανάληψη",act:"dr"});
 if(mc>0)C.push({k:"ms",m:`${mc} ${mc===1?"λάθος":"λάθη"} στη λίστα. Τα διορθώνουμε;`,btn:"🎯 Πάμε",act:"ms"});
 if(w)C.push({k:"wk",m:`Θέλει δουλειά: ${short(w.title)} (${pctU(stat()[w.id])}%).`,btn:"💪 Εξάσκηση",act:"weak"});
 if(chOpen()&&chRec(chM()).tries===0)C.push({k:"ch",m:"Δεν έπαιξες ακόμα το Challenge του μήνα.",btn:"🏆 Challenge",act:"ch"});
 if(typeof mrShow==="function"&&new Date().getDate()>=25&&mrSum(chM()).n>=MR_MIN)C.push({k:"mr",m:"Η κάρτα του μήνα σου είναι έτοιμη!",btn:"📸 Δες τη",act:"mr"});
 if(nx>=0)C.push({k:"nx",m:`Επόμενο: ${short(LEVELS[nx].title)}.`,btn:"▶ Πάμε",act:"go"});
 for(const c of C){if(mdisOn(c.k))return{m:c.m,btn:c.btn,act:c.act,key:c.k};hid=true}
 return{m:hid?"Οκ, όχι άλλα για σήμερα.":"Όλα καθαρά! 💪",btn:"",act:"",key:""};
};
document.addEventListener("click",e=>{const b=e.target&&e.target.closest&&e.target.closest("#cmg");if(!b)return;const a=b.dataset.a;
 const f=a==="gar"?()=>garStart():a==="weak"?()=>{const w=weak();if(w)playU(w)}:a==="mr"?()=>mrShow(chM()):null;
 if(f){e.stopImmediatePropagation();e.preventDefault();f()}},true);

/* ---- Η πρόοδός μου ---- */
const css=`.pgsum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 10px}.pgsum div{background:rgba(23,40,63,.8);border-radius:16px;padding:12px 4px;text-align:center}.pgsum b{display:block;font-size:26px;color:#ffc857}.pgsum small{color:var(--mute);font-size:12px}
.pgw{background:rgba(23,40,63,.8);border-radius:16px;padding:12px 12px 8px;margin-bottom:10px}.pgw h4{margin:0 0 8px;font-size:13px;color:var(--mute);display:flex;justify-content:space-between}
.pgb{display:grid;grid-template-columns:repeat(7,1fr);gap:8px;height:86px;align-items:end;text-align:center}.pgb div{display:flex;flex-direction:column;justify-content:flex-end;height:100%}.pgb i{display:block;border-radius:6px;background:#ffffff1f;min-height:4px}.pgb i.on{background:linear-gradient(#ffd24d,#ff8a3d)}.pgb small{font-size:11px;color:var(--mute);margin-top:4px}
.pgf{border:1.5px solid #ffc857;border-radius:16px;padding:12px;margin-bottom:10px;background:rgba(23,40,63,.8)}.pgf small{color:var(--mute)}.pgf b{display:block;font-size:17px;margin:2px 0 8px}.pgf button{margin:0;width:100%;text-align:center}
.pgu{padding:8px 2px}.pgu div:first-child{display:flex;justify-content:space-between;gap:8px;font-size:14px;margin-bottom:5px}.pgu .pbar{margin:0}
.pgn{color:var(--mute);font-size:13px;margin:8px 0}`;
const el=document.createElement("style");el.textContent=css;document.head.appendChild(el);
function days7(){const out=[],N=["Κυ","Δε","Τρ","Τε","Πε","Πα","Σα"],today=dnum(ymd());
 for(let i=6;i>=0;i--){const d=new Date((today-i)*864e5),k=d.toISOString().slice(0,10),ym=k.slice(0,7);let n=0,ok=0;
  [(mrGet(ym).d||{})[k],(st.get(mrSeedKey(ym),null)||{})[k]].forEach(z=>{if(z){n+=z.n;ok+=z.ok}});out.push({n,ok,l:N[d.getUTCDay()]})}
 return out}
function render(){
 const s=stat(),m=mget(),now=Date.now(),wk=days7(),n=wk.reduce((a,d)=>a+d.n,0),ok=wk.reduce((a,d)=>a+d.ok,0),max=Math.max(1,...wk.map(d=>d.n));
 const w=weak(),due=dueCount();
 const played=LEVELS.filter(l=>s[l.id]),rest=LEVELS.filter(l=>!s[l.id]&&unitOpen(l.id));
 const bar=e=>e>=80?"#3ecf8e":e>=60?"#ffc857":"#ff7a6b";
 const focus=w?`<div class="pgf"><small>🎯 Δούλεψε αυτό τώρα</small><b>${esc(short(w.title))} · ${pctU(s[w.id])}%</b><button class="btn primary" id="pgp">Εξάσκηση ›</button></div>`
  :due?`<div class="pgf"><small>🔁 Επανάληψη</small><b>${due} ${due===1?"ερώτηση":"ερωτήσεις"} σήμερα</b><button class="btn primary" id="pgr">Πάμε ›</button></div>`
  :played.length?(played.every(l=>s[l.id].e>=.8)?`<p class="good" style="text-align:center">Καμία αδύναμη ενότητα. Μπράβο! 💪</p>`:""):`<div class="pgf"><small>Ξεκίνα</small><b>Παίξε ένα τεστ για να δεις την πρόοδό σου</b></div>`;
 $.innerHTML=`<i data-bar="pf" style="display:none"></i><div class="top"><button class="ex" id="bk">‹ Αρχική</button><span class="xp">📊</span></div><h1>Η πρόοδός μου</h1>
 <div class="pgsum"><div><b>${n}</b><small>ερωτήσεις · 7 μέρες</small></div><div><b>${n?Math.round(100*ok/n)+"%":"–"}</b><small>σωστές</small></div><div><b>${dailyAlive(dget())}</b><small>Strike 🔥</small></div></div>
 <div class="pgw"><h4><span>Η εβδομάδα σου</span><span>ερωτήσεις ανά ημέρα</span></h4><div class="pgb">${wk.map(d=>`<div title="${d.n}"><i class="${d.n?"on":""}" style="height:${d.n?Math.max(10,Math.round(100*d.n/max*.75)):4}%"></i><small>${d.l}</small></div>`).join("")}</div></div>
 ${focus}${strikeBtn()}
 ${played.length?`<h3 class="ph">Ενότητες</h3>`:""}${played.map(l=>{const e=pctU(s[l.id]),q=l.qs.filter(q=>{const y=m[hq(q)];return y&&y.d<=now}).length;return`<div class="pgu"><div><span>${esc(short(l.title))}${q?` <small style="color:var(--mute)">· 🔁 ${q}</small>`:""}</span><b style="color:${bar(e)}">${e}%</b></div><div class="pbar"><i style="width:${e}%;background:${bar(e)}"></i></div></div>`}).join("")}
 ${rest.length?`<p class="pgn">Δεν έπαιξες ακόμα: ${rest.map(l=>esc(short(l.title))).join(", ")}</p>`:""}
 <details class="how"><summary>ⓘ Πώς δουλεύει</summary><p>Το ποσοστό κάθε ενότητας δείχνει πόσο σταθερά απαντάς σωστά τον τελευταίο καιρό. 🔁 = ερωτήσεις που ήρθε η ώρα να ξαναδείς.</p></details>`;
 $$("bk").onclick=home;if($$("pgp"))$$("pgp").onclick=()=>playU(w);if($$("pgr"))$$("pgr").onclick=()=>dailyRound();
}
progressScreen=function(){setBg("kin");render();window.scrollTo(0,0);try{mrSeed(chM()).then(ch=>{if(ch&&$.querySelector(".pgsum"))render()})}catch(e){}};
})();
