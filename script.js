const pages = ["home","buy","team","sell","mine"];
const toast = document.getElementById("toast");
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
function showPage(page){
  if(!pages.includes(page)) return;
  document.querySelectorAll(".page").forEach(el=>el.classList.toggle("active",el.id===`page-${page}`));
  document.querySelectorAll("[data-page]").forEach(el=>el.classList.toggle("active",el.dataset.page===page));
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.page)));
document.querySelectorAll("[data-go]").forEach(btn=>btn.addEventListener("click",()=>showPage(btn.dataset.go)));
document.getElementById("menuBtn").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("notificationBtn").addEventListener("click",()=>notify("You are all caught up."));
document.getElementById("supportBtn").addEventListener("click",()=>notify("Connect your customer support channel here."));
document.querySelectorAll(".choice-row").forEach(row=>row.querySelectorAll(".choice").forEach(btn=>btn.addEventListener("click",()=>{row.querySelectorAll(".choice").forEach(x=>x.classList.remove("active"));btn.classList.add("active")})));
document.getElementById("createBuy").addEventListener("click",()=>{
 const amount=Number(document.getElementById("buyAmount").value),network=document.querySelector("#page-buy .choice.active").dataset.network;
 const msg=document.getElementById("buyMessage");
 if(!amount||amount<10){msg.textContent="Enter an amount of at least 10 USDT.";return}
 msg.textContent=`Preview only: ${amount.toFixed(2)} USDT buy request on ${network}. Connect the backend to create a real order.`;
});
document.getElementById("createSell").addEventListener("click",()=>{
 const amount=Number(document.getElementById("sellAmount").value),address=document.getElementById("payoutAddress").value.trim(),network=document.querySelector("#page-sell .choice.active").dataset.network;
 const msg=document.getElementById("sellMessage");
 if(!amount||amount<=0){msg.textContent="Enter a valid amount.";return}
 if(address.length<12){msg.textContent="Enter a valid wallet address.";return}
 msg.textContent=`Preview only: ${amount.toFixed(2)} USDT sell request on ${network}. Connect the backend to submit it.`;
});
document.getElementById("copyReferral").addEventListener("click",async()=>{
 const value=document.getElementById("referralLink").value;
 try{await navigator.clipboard.writeText(value);notify("Referral text copied.")}catch(e){notify("Clipboard access is unavailable in this browser.")}
});