// Nastavení Supabase doplň podle README.md. Bez backendu je kalendář pouze v náhledovém režimu.
const SUPABASE_URL = "https://supabase.com/dashboard/project/qltyoqzbrmsvvfawebos";
const SUPABASE_ANON_KEY = "sb_publishable_kdP6hZ75rzVzm5GHbg7FqA_sH58Oxbs";
const YEAR = 2026;
const sbReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("DOPLN_");
const supabase = sbReady ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const calendar = document.getElementById("calendar");
const authModal = document.getElementById("authModal");
const couponModal = document.getElementById("couponModal");
let session = null, opened = new Set(), activeCoupon = null, toastTimer;

const icons = ["🎁","❄️","✨","🕯️","🎄","⭐","🧣","☕","🔔","🎀","🧤","🌟","🍪","🦌","🎅","🧦","🛷","🍫","🌲","💫","🎁","❄️","🕯️","🎄"];

function pragueNowParts(){
  const parts = new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Prague",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());
  return Object.fromEntries(parts.map(p=>[p.type,p.value]));
}
function isUnlocked(day){
  const p=pragueNowParts();
  if(Number(p.year)!==YEAR || Number(p.month)!==12) return Number(p.year)>YEAR || (Number(p.year)===YEAR && Number(p.month)>12);
  return Number(p.day)>day || (Number(p.day)===day && Number(p.hour)*60+Number(p.minute)>=5);
}
function availableCount(){
  let n=0; for(let d=1;d<=24;d++) if(isUnlocked(d)) n++; return n;
}
function render(){
  calendar.innerHTML="";
  const count=availableCount();
  for(let day=1;day<=24;day++){
    const canOpen=isUnlocked(day), wasOpened=opened.has(day);
    const btn=document.createElement("button");
    btn.className="door "+(wasOpened?"opened":canOpen?"available":"locked")+(day===count&&!wasOpened?" today":"");
    btn.disabled=!canOpen;
    btn.setAttribute("aria-label",`Okénko ${day}${wasOpened?", otevřeno":canOpen?", lze otevřít":", zamčeno"}`);
    btn.innerHTML=`<span class="number">${String(day).padStart(2,"0")}</span><span class="door-icon">${wasOpened?"✦":canOpen?icons[day-1]:"🔒"}</span><span class="door-state">${wasOpened?"OTEVŘENO":canOpen?"OTEVŘÍT":"ZAMČENO"}</span>`;
    btn.addEventListener("click",()=>openDoor(day));
    calendar.appendChild(btn);
  }
  document.getElementById("openedCount").textContent=`${opened.size} z 24 otevřeno`;
  document.getElementById("progressBar").style.width=`${opened.size/24*100}%`;
  const next=Array.from({length:24},(_,i)=>i+1).find(d=>!isUnlocked(d));
  document.getElementById("statusText").textContent=next?`Další okénko č. ${next} se otevře ${String(next).padStart(2,"0")}. 12. v 00:05`:"Všechna překvapení jsou odemčená. Krásné Vánoce!";
}
function showToast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function showModal(m){m.classList.remove("hidden")}
function hideModal(name){(name==="auth"?authModal:couponModal).classList.add("hidden")}
document.querySelectorAll("[data-close]").forEach(el=>el.addEventListener("click",()=>hideModal(el.dataset.close)));
document.getElementById("accountBtn").addEventListener("click",()=>session?signOut():showModal(authModal));

async function openDoor(day){
  if(!isUnlocked(day)){showToast("Tohle okénko se otevře až v 00:05.");return}
  if(!session){showModal(authModal);showToast("Nejdřív se přihlas e-mailem.");return}
  const btn=[...calendar.children][day-1]; if(btn) btn.disabled=true;
  try{
    // Rozhodující kontrolu času i oprávnění provádí databázová funkce na serveru.
    const {data,error}=await supabase.rpc("open_advent_door",{p_day:day});
    if(error) throw error;
    if(!data || !data.coupon) throw new Error("Server nevrátil kupón.");
    opened.add(day); activeCoupon=data.coupon; render(); showCoupon(day,data.coupon);
  }catch(e){showToast(e.message?.includes("Not authenticated")?"Přihlas se znovu.":(e.message||"Okénko se nepodařilo otevřít."));if(btn)btn.disabled=false}
}
function showCoupon(day,c){
  document.getElementById("couponDay").textContent=`OKÉNKO ${String(day).padStart(2,"0")}`;
  document.getElementById("couponEmoji").textContent=c.emoji||"🎁";
  document.getElementById("couponTitle").textContent=c.title;
  document.getElementById("couponDescription").textContent=c.description;
  const codeWrap=document.getElementById("couponCodeWrap");
  if(c.code){codeWrap.classList.remove("hidden");document.getElementById("couponCode").textContent=c.code}
  else codeWrap.classList.add("hidden");
  document.getElementById("couponTerms").textContent=c.terms||"Podmínky a dostupnost ověř na stránce obchodu.";
  document.getElementById("shopLink").href=c.url;
  document.getElementById("sourceNote").textContent=`Zdroj nabídky: ${c.source||"obchod"} · Platnost a podmínky se mohou změnit.`;
  showModal(couponModal);
}
document.getElementById("copyBtn").addEventListener("click",async()=>{if(!activeCoupon?.code)return;try{await navigator.clipboard.writeText(activeCoupon.code);showToast("Kód zkopírován.");}catch{showToast("Kód: "+activeCoupon.code)}});
document.getElementById("authForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!sbReady){document.getElementById("authMessage").textContent="Nejdřív doplň Supabase URL a anon key podle README.";return}
  const email=document.getElementById("email").value;
  const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+location.pathname}});
  document.getElementById("authMessage").textContent=error?error.message:"Odkaz jsme poslali na e-mail. Otevři ho na tomto zařízení.";
});
async function signOut(){await supabase.auth.signOut();session=null;opened.clear();document.getElementById("accountBtn").textContent="Přihlásit se";render();showToast("Odhlášeno.");}
async function loadOpened(){
  const {data,error}=await supabase.rpc("get_my_opened_doors");
  if(error){showToast("Nepodařilo se načíst otevřená okénka.");return}
  opened=new Set((data||[]).map(Number));render();
}
async function init(){
  if(!sbReady){render();document.getElementById("statusText").textContent="Náhled kalendáře · připoj Supabase pro ostrý provoz";return}
  const {data}=await supabase.auth.getSession();session=data.session;
  if(session){document.getElementById("accountBtn").textContent="Odhlásit se";await loadOpened()}
  supabase.auth.onAuthStateChange(async(_event,s)=>{session=s;if(s){document.getElementById("accountBtn").textContent="Odhlásit se";hideModal("auth");await loadOpened()}else{document.getElementById("accountBtn").textContent="Přihlásit se";opened.clear();render()}});
  render();
}
init();
setInterval(render,15000); // pouze vizuální aktualizace; serverová kontrola je autoritativní
