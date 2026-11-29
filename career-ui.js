let modalReturnFocus=null;
function compactCareerMoney(value){
 return (value<0?"−":"")+short(Math.abs(value));
}
function showCareerMenu(){
 const dialog=$("careerMenu");
 if(S.phase==="career"&&!dialog.open)dialog.showModal();
}
function closeCareerMenu(){
 const dialog=$("careerMenu");
 if(dialog.open)dialog.close();
}
function renderCareerNavigation(screen){
 const career=S?.phase==="career";
 $("screenHeading").hidden=!career||screen==="home";
 document.querySelectorAll("[data-tab][data-nav]").forEach(button=>{
   const active=button.dataset.tab===screen;
   button.classList.toggle("active",active);
   if(active)button.setAttribute("aria-current","page");else button.removeAttribute("aria-current");
 });
 const label=$("tabs").querySelector(`[data-tab="${screen}"] .nav-label`);
 $("screenTitle").textContent=label?.textContent||"";
}
function renderCareerChrome(career){
 document.body.classList.toggle("in-career",career);
 $("careerActions").hidden=!career;
 $("tabs").hidden=!career;
 $("bottomBar").hidden=!career;
 const screen=document.querySelector(".screen.active");
 if(screen)renderCareerNavigation(screen.id);
 if(!career)return;
 const net=netWeeklyIncome();
 $("netLine").textContent=(net>0?"+":"")+compactCareerMoney(net);
 $("netLine").classList.toggle("negative-total",net<0);
 $("headerReputation").textContent=String(S.rep);
 $("transferLine").textContent=transferWindowLabel();
 $("inboxDot").hidden=!S.inbox.length;
 $("homeNewsCount").textContent=String(S.inbox.length);
 $("homeOffersCount").textContent=S.offers.filter(offerOpen).length+" aktif teklif";
 $("homeRosterCount").textContent=clients().length+" / "+cap();
}
function careerUIAction(el){
 switch(el.dataset.act){
   case "openCareerMenu":showCareerMenu();return true;
   case "closeCareerMenu":closeCareerMenu();return true;
   default:return false;
 }
}
$("careerMenu").addEventListener("click",event=>{
 const dialog=event.currentTarget;
 if(event.target!==dialog)return;
 const rect=dialog.getBoundingClientRect();
 if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeCareerMenu();
});

document.addEventListener("keydown",event=>{
 const dialog=$("modal");
 if(!dialog.classList.contains("show"))return;
 if(event.key==="Escape"){event.preventDefault();close();return}
 if(event.key!=="Tab")return;
 const controls=[...$("sheet").querySelectorAll("button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary")].filter(el=>el.getClientRects().length);
 const first=controls[0],last=controls.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
});
