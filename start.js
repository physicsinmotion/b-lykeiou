/* «Πού είσαι στην ύλη;»: ο χρήστης διαλέγει από ποιο κεφάλαιο ξεκινά. */
(function(){
const key=()=>"from:"+P.code;
window.fromIdx=function(){try{return Math.max(0,+st.get(key(),-1)||0)}catch(e){return 0}};
window.fromOpen=function(w){try{if(!P)return false;const i=WK().indexOf(w);return i>=0&&i<=fromIdx()}catch(e){return false}};
window.fromLabel=function(){try{const w=WK()[fromIdx()],l=LEVELS.find(x=>x.id===w);return fromIdx()?(l&&l.title||WORLDS[w].n):"Από την αρχή"}catch(e){return"Από την αρχή"}};
const css=`#frm{position:fixed;inset:0;z-index:9500;background:radial-gradient(120% 70% at 50% 0%,#33286a,#141130 55%,#0b0a1c);display:flex;flex-direction:column;color:#fff;padding:calc(14px + env(safe-area-inset-top)) 16px calc(14px + env(safe-area-inset-bottom));overflow-y:auto}
#frm h2{margin:10px 0 4px;font-size:27px;text-align:center}#frm .fs{text-align:center;color:#b9b4dd;margin:0 0 14px;font-size:15px}
#frm button.fo{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 10px;padding:14px 16px;border-radius:16px;border:1.5px solid #ffffff2e;background:#ffffff12;color:#fff;font-family:inherit;font-size:17px;font-weight:800;text-align:left}
#frm button.fo span{font-size:28px;flex:none}#frm button.fo small{display:block;font-weight:600;color:#b9b4dd;font-size:13px}
#frm button.fo.on{border-color:#ffc857;background:#ffc85720}#frm button.fo:disabled{opacity:.45}
#frm .fx{margin-top:auto;background:none;border:0;color:#a9a4cf;font:inherit;font-size:15px;padding:10px}`;
window.fromShow=function(first){
 if(!P||document.getElementById("frm"))return;
 if(!document.getElementById("frmcss")){const s=document.createElement("style");s.id="frmcss";s.textContent=css;document.head.appendChild(s)}
 const d=document.createElement("div");d.id="frm";document.body.appendChild(d);
 const cur=st.get(key(),-1);
 const ok=w=>{try{if(typeof rideOK==="function"&&WK().indexOf(w)>0&&!rideOK())return false;return typeof unitOpen!=="function"||unitOpen(w)}catch(e){return true}};
 const rows=WK().map((w,i)=>{const l=LEVELS.find(x=>x.id===w),t=(l&&l.title||WORLDS[w].n).split(" · "),on=i>0&&cur===i;
  return i===0?"":`<button class="fo${on?" on":""}" data-i="${i}" ${ok(w)?"":"disabled"}><span>${WORLDS[w].e}</span><div>${t[1]||t[0]}<small>${t[0]}${ok(w)?"":" · σύντομα"}</small></div></button>`}).join("");
 d.innerHTML=`<h2>Πού είσαι στην ύλη;</h2><p class="fs">Θα ξεκινήσεις από εκεί.</p><button class="fo${cur===0?" on":""}" data-i="0"><span>🏁</span><div>Από την αρχή<small>${(LEVELS.find(x=>x.id===WK()[0])||{}).title||""}</small></div></button>${rows}<button class="fx" type="button">${first?"Παράλειψη":"Κλείσε"}</button>`;
 const done=i=>{d.remove();if(i==null){if(first)home();return}
  st.set(key(),i);
  if(i>0&&worldOpen(WK()[i]))world(WK()[i]);else if(first)home()};
 d.querySelectorAll("button.fo").forEach(b=>b.onclick=()=>done(+b.dataset.i));
 d.querySelector(".fx").onclick=()=>{if(first&&cur<0)st.set(key(),0);done(null)};
};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#frmb");if(b){e.preventDefault();fromShow(false)}},true);
})();
