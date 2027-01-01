/* Μία πρόταση την πρώτη φορά που ανοίγει κάθε λειτουργία, και «?» για να ξαναφανεί. */
(function(){
const T={
 quest:["🗺️","Πέρνα τα σημεία ελέγχου και νίκησε τον αρχηγό. Κερδίζεις κάρτα και συνοδηγό."],
 world:["❤️","Το 1ο σημείο είναι χωρίς χρόνο και ζωές. Μετά μπαίνουν ζωές και χρόνος. Κάθε 4 σερί σωστές παίρνεις μία ζωή πίσω."],
 cards:["🃏","Εδώ μαζεύονται οι κάρτες από τους αρχηγούς. Πάτα μία για να τη διαβάσεις."],
 chal:["🏆","10 ίδιες ερωτήσεις για όλους κάθε μήνα. Μετράει η καλύτερη προσπάθειά σου."],
 lg:["💎","Όσα περισσότερα XP μαζέψεις μέσα στην εβδομάδα, τόσο ανεβαίνεις League."],
 med:["🏅","Κάθε μετάλλιο έχει χάλκινο, ασημένιο και χρυσό. Η μπάρα δείχνει πόσο σου λείπει."],
 fr:["🤝","Στείλε τον κωδικό φίλου σου. Αν παίζετε και οι δύο κάθε μέρα, χτίζετε κοινό Strike. Βλέπουν μόνο όνομα, όχημα, XP και Strike."],
 rd:["🏁","Κάθε βόλτα θέλει 1 ⛽. Γεμίζει με τον χρόνο ή με ένα μικρό τεστ."],
 pf:["📊","Βλέπεις πού είσαι δυνατός και τι χρειάζεται επανάληψη."],
 gar:["🚗","Με τα XP ξεκλειδώνουν νέα οχήματα, κράνη και αξεσουάρ."]};
const css=`#tip{position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:8000;display:flex;gap:12px;align-items:center;max-width:460px;margin:0 auto;padding:14px;border-radius:18px;background:#221d4a;border:1.5px solid #ffc857;box-shadow:0 14px 34px #000a;color:#fff;font-size:15px;line-height:1.35;animation:tipin .45s cubic-bezier(.2,1.4,.4,1) both}
#tip.in{position:static;max-width:none;margin:0 0 10px;padding:9px 10px;font-size:13.5px;box-shadow:none}#tip.in span{font-size:22px}#tip.in button{padding:8px 12px}
#tip span{font-size:28px}#tip p{margin:0;flex:1;color:#fff}#tip button{border:0;border-radius:12px;padding:10px 12px;font-family:inherit;font-weight:900;background:#ffc857;color:#1b1830}
.tipq{width:30px;height:30px;flex:none;border-radius:50%;border:1.5px solid #ffc85799;background:#0005;color:#ffc857;font-family:inherit;font-weight:900;font-size:16px;padding:0;margin-left:12px;vertical-align:middle;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
@keyframes tipin{from{transform:translateY(130%);opacity:0}to{transform:none;opacity:1}}`;
const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
const hide=()=>{const e=document.getElementById("tip");if(e)e.remove()};
let cur="",open="";
function show(k){hide();const d=document.createElement("div");d.id="tip";d.dataset.k=k;d.setAttribute("role","status");d.innerHTML=`<span>${T[k][0]}</span><p>${T[k][1]}</p><button type="button">Οκ</button>`;const gh=where()[1];if(gh){d.className="in";open=k;(gh.closest(".whero")||gh).after(d)}else document.body.appendChild(d);const g=document.querySelector(".gbar");if(!gh&&g&&g.offsetHeight)d.style.bottom=(window.innerHeight-g.getBoundingClientRect().top+10)+"px";d.querySelector("button").onclick=e=>{e.stopPropagation();open="";hide()};d.onclick=e=>e.stopPropagation();st.set("tip:"+P.code+":"+k,1)}
function where(){
 const pov=document.getElementById("pov");
 if(pov){const h=pov.querySelector("h2");return h&&/γκαράζ/i.test(h.textContent)?["gar",h]:["",null]}
 const h=$.querySelector("h1"),t=h?h.textContent:"",top=$.querySelector(".top");
 const k=$.querySelector(".whero")?"world":/^Αποστολή/.test(t)?"quest":/^Οι κάρτες μου/.test(t)?"cards":/^Challenge/.test(t)&&document.getElementById("bd")?"chal":/^Το League μου/.test(t)?"lg":/^Τα μετάλλιά μου/.test(t)?"med":/Φίλοι/.test(t)?"fr":/^Η πρόοδός μου/.test(t)?"pf":/Βόλτα/.test(t)&&$.querySelector(".rpg")?"rd":"";
 return[k,h&&k?h:null]}
function check(){
 try{if(!P||document.getElementById("gar")||document.getElementById("tour"))return;
  const [k,host]=where();
  if(k&&host)$.querySelectorAll("details.how").forEach(d=>d.remove());
  if(k&&host&&!host.querySelector(".tipq")){const b=document.createElement("button");b.type="button";b.className="tipq";b.textContent="?";b.setAttribute("aria-label","Τι είναι εδώ;");b.onclick=e=>{e.stopPropagation();if(document.getElementById("tip")){open="";hide()}else show(k)};
   host.appendChild(b)}
  if(k===cur){if(k&&open===k&&k!=="gar"&&!document.getElementById("tip"))show(k);return}cur=k;open="";hide();
  if(k&&!st.get("tip:"+P.code+":"+k,0))show(k);
 }catch(e){}}
let t=0;const later=()=>{if(!t)t=setTimeout(()=>{t=0;check()},250)};
new MutationObserver(later).observe($,{childList:true,subtree:true});
new MutationObserver(later).observe(document.body,{childList:true});
})();
