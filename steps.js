/* «Τα πρώτα σου βήματα»: μικρή κάρτα στην αρχική για νέους μαθητές, +10 XP ανά βήμα. */
(function(){
const S5=[
 ["t","⚡","Κάνε το πρώτο τεστ",()=>!!st.get("ftd:"+P.code,0)||Object.keys(prog()).length>0,()=>firstTest()],
 ["g","🚗","Φτιάξε την ομάδα σου",()=>!!(pget().nick&&pget().dr),()=>garStart()],
 ["d","🔥","Ξεκίνα το Strike σου",()=>!!dget().last,()=>dailyRound()],
 ["q","🚩","Πέρνα ένα σημείο ελέγχου",()=>Object.values(st.get("quest:"+P.code,{})).some(c=>c&&c.s&&c.s[0]>=2),()=>quest()],
 ["f","🤝","Πρόσθεσε έναν φίλο",()=>{const d=frLoad();return!!(d&&d.friends&&d.friends.length)},()=>friendsScreen()]];
const css=`#fsc{margin:10px 0;padding:12px 14px;border-radius:18px;background:rgba(23,40,63,.8);border:1.5px solid #ffc85766;color:#fff}
#fsc .fh{display:flex;justify-content:space-between;font-weight:900;font-size:15px}#fsc .fh small{color:#ffc857;font-size:13px}
#fsc .fd{display:flex;gap:6px;margin:8px 0}#fsc .fd i{flex:1;height:34px;border-radius:10px;background:#ffffff14;display:grid;place-items:center;font-style:normal;font-size:17px;filter:grayscale(1);opacity:.5}
#fsc .fd i.ok{background:#2fae6a;filter:none;opacity:1}#fsc .fd i.nx{filter:none;opacity:1;box-shadow:inset 0 0 0 2px #ffc857}
#fsc button{width:100%;border:0;border-radius:12px;padding:11px;font-family:inherit;font-weight:900;font-size:15px;color:#1b1830;background:linear-gradient(90deg,#ffd24d,#ff8a3d)}
#fsc .fw{text-align:center;font-size:13px;color:#7fe3a5;margin-bottom:6px}`;
const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
let msg="";
function check(){
 try{if(!P||document.getElementById("gar")||document.getElementById("tour"))return;
  const grid=$.querySelector(".tgrid");if(!grid||!document.getElementById("mn")||document.getElementById("fsc"))return;
  const key="fs:"+P.code,o=st.get(key,null)||{on:totXP()<150};
  if(!o.on||o.end){st.set(key,o);return}
  let got=0;const done=S5.map(z=>{let v=!!o[z[0]];if(!v){try{v=z[3]()}catch(e){}if(v){o[z[0]]=1;got+=10}}return v});
  const n=done.filter(Boolean).length;if(n===S5.length)o.end=1;
  st.set(key,o);
  if(got){st.set("bonus:"+P.code,bonusXP()+got);msg=(n===S5.length?"🎉 Τα ολοκλήρωσες όλα! ":"✓ Μπράβο! ")+"+"+got+" XP";try{sfx.streak()}catch(e){}home();return}
  const i=done.indexOf(false),c=document.createElement("div");c.id="fsc";
  c.innerHTML=`<div class="fh">Τα πρώτα σου βήματα<small>${n}/${S5.length} · +10 XP</small></div><div class="fd">${S5.map((z,k)=>`<i class="${done[k]?"ok":k===i?"nx":""}" title="${z[2]}">${done[k]?"✓":z[1]}</i>`).join("")}</div>${msg?`<div class="fw">${msg}</div>`:""}${i>=0?`<button type="button">${S5[i][1]} ${S5[i][2]} ›</button>`:""}`;
  msg="";let an=$.querySelector(".hmm,#ft,.daily")||grid;while(an.parentNode&&an.parentNode!==$)an=an.parentNode;if(an.parentNode===$&&an.classList.contains("hmm"))an.after(c);else (an.parentNode===$?an:grid).before(c);
  const b=c.querySelector("button");if(b)b.onclick=S5[i][4];
 }catch(e){}}
let t=0;new MutationObserver(()=>{if(!t)t=setTimeout(()=>{t=0;check()},250)}).observe($,{childList:true,subtree:true});
})();
