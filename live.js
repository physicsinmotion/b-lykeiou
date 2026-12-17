/* Live αγώνας: παύση του καθηγητή μετά από κάθε ερώτηση, για εξήγηση. */
(function(){
const css=`#rctl{margin:10px 0}#rctl .btn{text-align:center;width:100%;margin:0 0 8px;font-weight:900}#rctl label,.rauto{display:flex;gap:10px;align-items:center;justify-content:center;font-size:15px;margin:10px 0;cursor:pointer}#rctl input,.rauto input{-webkit-appearance:auto;appearance:auto;width:22px!important;height:22px;flex:none;margin:0;padding:0;background:none;border:0;box-shadow:none;accent-color:#ffc857}
#rqx{margin:8px 0;padding:14px;border-radius:16px;background:rgba(23,40,63,.85);border:1.5px solid #ffc857;font-size:19px;line-height:1.4}#rqx .fig{margin:10px 0 0}
#rnx.held{font-size:18px;font-weight:900;color:#ffc857}`;
const el=document.createElement("style");el.textContent=css;document.head.appendChild(el);
const want=()=>{try{return localStorage.getItem("hauto")==="1"}catch(e){return false}};
const setWant=v=>{try{localStorage.setItem("hauto",v?"1":"0")}catch(e){}};
const ctl=act=>lrpc("race_ctl",{p_secret:RC.secret,p_code:RC.code,p_act:act});
const _tick=rwtick;
rwtick=function(){_tick();try{sync()}catch(e){}};
function box(checked){const l=document.createElement("label");l.className="rauto";l.innerHTML=`<input type="checkbox" ${checked?"checked":""}> ⏸ Σταμάτα μετά από κάθε ερώτηση`;l.querySelector("input").onchange=e=>{setWant(e.target.checked);if(RC)ctl(e.target.checked?"hold_on":"hold_off")};return l}
function sync(){
 if(!RC||!RC.s)return;const s=RC.s,host=RC.role==="h";
 if(host&&s.status==="lobby"){const go=document.getElementById("hgo");if(go&&!document.querySelector(".rauto")){go.before(box(want()));if(want())ctl("hold_on")}return}
 if(s.status!=="running"||!s.closed)return;
 const nx=document.getElementById("rnx");if(!nx)return;
 const held=!!s.held;
 if(held&&!nx.classList.contains("held")){nx.classList.add("held");nx.innerHTML=host?"⏸ Παύση":"⏸ Ο καθηγητής εξηγεί… κοίτα μπροστά!"}
 if(!host)return;
 let c=document.getElementById("rctl");
 if(!c){c=document.createElement("div");c.id="rctl";c.innerHTML=`<button class="btn primary" type="button"></button>`;c.appendChild(box(!!s.hold));nx.after(c)}
 const b=c.querySelector("button"),mode=held?"next":"pause",last=s.q_index+1>=s.total;
 if(b.dataset.m!==mode){b.dataset.m=mode;b.disabled=false;b.textContent=held?(last?"🏆 Δείξε το βάθρο":"▶ Επόμενη ερώτηση"):"⏸ Παύση για εξήγηση";
  b.onclick=async()=>{b.disabled=true;const r=await ctl(b.dataset.m);if(!r||!r.ok){b.disabled=false}}}
 if(held&&!document.getElementById("rqx")){const q=RQM()[(s.qids||[])[s.q_index]];if(q){const d=document.createElement("div");d.id="rqx";d.innerHTML=`${qEm(q.q)}${q.svg?`<div class="fig">${q.svg}</div>`:""}`;const rw=document.getElementById("rw"),h=rw&&rw.querySelector(".rwh");if(h)h.after(d)}}
}
})();
