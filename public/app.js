const $=s=>document.querySelector(s);
const message=$("#vote-message");
function toast(text){const el=$("#toast");el.textContent=text;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2100);}
let stars=Number(localStorage.getItem("baby-adventure-stars")||0);
let collectedStars=[];
try{collectedStars=JSON.parse(localStorage.getItem("baby-adventure-collected")||"[]");}catch{}
$("#star-count").textContent=stars;
document.querySelectorAll(".collectible-star").forEach(star=>{
  if(collectedStars.includes(star.dataset.starId)){
    star.classList.add("collected");star.textContent="✧";star.disabled=true;
  }
  star.addEventListener("click",()=>{
    const id=star.dataset.starId;
    if(collectedStars.includes(id))return;
    collectedStars.push(id);localStorage.setItem("baby-adventure-collected",JSON.stringify(collectedStars));
    stars++;localStorage.setItem("baby-adventure-stars",String(stars));
    $("#star-count").textContent=stars;star.classList.add("collected");star.textContent="✧";star.disabled=true;
    toast("You found a hidden star! ⭐");
  });
});
function voterId(){let id=localStorage.getItem("baby-adventure-voter");if(!id){id=crypto.randomUUID()+crypto.randomUUID();localStorage.setItem("baby-adventure-voter",id);}return id;}
async function refresh(){
  try{const r=await fetch("/api/status");if(!r.ok)throw Error();const d=await r.json();
    $("#yescount").textContent=d.yes;$("#nocount").textContent=d.no;
    $("#total").textContent=d.total+" PLAYER"+(d.total===1?"":"S");
    $("#yesbar").style.width=(d.total?d.yes/d.total*100:0)+"%";
  }catch{message.textContent="Scoreboard temporarily unavailable. Try again shortly.";}
}
document.querySelectorAll(".vote-btn").forEach(button=>button.addEventListener("click",async()=>{
  document.querySelectorAll(".vote-btn").forEach(b=>b.disabled=true);
  try{
    const r=await fetch("/api/vote",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({choice:button.dataset.choice,voterId:voterId()})});
    const d=await r.json();if(!r.ok)throw Error(d.error||"Vote not recorded.");
    message.textContent="Prediction locked in! Thanks for joining the adventure.";
    await refresh();
  }catch(e){message.textContent=e.message;document.querySelectorAll(".vote-btn").forEach(b=>b.disabled=false);}
}));
refresh();setInterval(refresh,15000);
