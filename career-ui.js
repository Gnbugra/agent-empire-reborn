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
 $("newsHelp").hidden=screen!=="inbox";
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
 renderIntegrityStatus();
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
function clientRosterRow(p){
 const [matches,minutes,goals,assists,rating]=seasonStat(p.id);
 const average=matches?(rating/matches/10).toLocaleString("tr-TR",{minimumFractionDigits:1,maximumFractionDigits:1}):"—";
 const club=playingClub(p);
 const initials=playerInitials(p.name);
 const remaining=contractRemaining(p);
 return `<tr>
   <th scope="row"><button type="button" class="client-roster-player" data-act="player" data-id="${p.id}">
     <span class="client-roster-initials" aria-hidden="true">${escapeHTML(initials)}</span>
     <span class="client-roster-identity"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(club)} · ${escapeHTML(p.pos)}</small></span>
   </button></th>
   <td>${p.age}</td><td class="client-roster-stat">${p.ov}</td><td>${p.pot}</td><td class="client-roster-stat">${short(p.value)}</td>
   <td class="client-roster-divider">${matches}</td><td>${minutes.toLocaleString("tr-TR")}</td><td>${goals}</td><td>${assists}</td><td>${average}</td>
   <td>${Math.round(playerCondition(p).form)}</td><td>${p.happiness}</td>
   <td>${p.injury?`<span class="client-roster-injury">Sakat · ${p.injury} hf.</span>`:p.demand?"Talep var":"Hazır"}</td><td>${p.trust}</td>
   <td class="client-roster-divider">${euro(p.wage)}</td><td>${remaining?remaining+" hf.":"—"}</td>
   <td>${p.agentContract?p.agentContract+" yıl":"—"}</td><td>%${commissionRate(p)}</td>
 </tr>`;
}
function renderClientRoster(){
 const roster=clients().sort((a,b)=>b.value-a.value);
 $("clientBadge").textContent=`${roster.length} / ${cap()}`;
 $("clientMeta").textContent=roster.length
   ?`Ort. güven ${Math.round(avg(roster,"trust"))} · Ort. değer ${short(avg(roster,"value"))}`:"Ajans kapasitesi";
 $("clientRosterEmpty").hidden=Boolean(roster.length);
 $("clientRosterData").hidden=!roster.length;
 $("clientList").innerHTML=roster.map(clientRosterRow).join("");
}
function scrollClientColumns(id){
 const scroll=$("clientRosterScroll");
 const target=$(id).getBoundingClientRect();
 const firstColumn=scroll.querySelector("th").getBoundingClientRect();
 const rtl=getComputedStyle(scroll).direction==="rtl";
 scroll.scrollBy({left:rtl?target.right-firstColumn.left:target.left-firstColumn.right});
}
function careerUIAction(el){
 switch(el.dataset.act){
   case "openCareerMenu":showCareerMenu();return true;
   case "closeCareerMenu":closeCareerMenu();return true;
   case "clientColumns":scrollClientColumns(el.dataset.column);return true;
   case "newsHelp":showNewsHelp();return true;
   case "newsMore":showOlderNews();return true;
   case "confirmClearNews":confirmClearNews();return true;
   case "clearInbox":clearInbox();return true;
   case "integrityCheck":showIntegrityReport();return true;
   case "profileTab":selectPlayerProfileTab(el.dataset.key);return true;
   case "profileHelp":showPlayerProfileHelp();return true;
   case "profileReturn":if(profileSelection)showPlayer(profileSelection.id);return true;
   case "openCompetitionPicker":openCompetitionPicker();return true;
   case "closeCompetitionPicker":$("competitionPicker").close();return true;
   case "chooseCompetition":chooseCompetition(el);return true;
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
 if(!dialog.classList.contains("show")){
   if((event.key==="Enter"||event.key===" ")&&event.target.matches?.('[role="button"][data-act="player"]')){
     event.preventDefault();
     event.target.click();
   }
   return;
 }
 if(event.key==="Escape"){
   event.preventDefault();
   if(profileSelection&&!dialog.classList.contains("player-profile-modal"))showPlayer(profileSelection.id);
   else close();
   return;
 }
 if(event.key!=="Tab")return;
 const controls=[...$("sheet").querySelectorAll("button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[tabindex='0']")].filter(el=>el.getClientRects().length);
 const first=controls[0],last=controls.at(-1);
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
});
