// Facility level is a permanent investment. Condition changes with use and maintenance.
function facilityCondition(manager,key){
 return manager.condition?.[key]??100;
}
function facilityFactor(manager,key){
 return .6+.4*facilityCondition(manager,key)/100;
}
function facilityRepairCost(manager,key){
 return Math.round((100-facilityCondition(manager,key))*(4500+manager[key]*2300));
}
function repairClubFacility(name,key){
 if(!FACILITIES.includes(key)||!CLUB_BY_NAME.has(name))return false;
 const state=S.clubAI[name],manager=state.manager,cost=facilityRepairCost(manager,key);
 if(!cost||!clubCanFund(name,cost,0)||boardRemaining(name,"facilities")<cost)return false;
 manager.condition??={};
 manager.condition[key]=100;
 state.cash-=cost;
 book(name,"facilities",cost);
 if(canManage(name))clubLog("Bakım",name,`${facilityLabel(key)} onarıldı · ${euro(cost)}.`);
 return true;
}
function maintainFacilities(){
 if(S.week%4!==0)return;
 for(const {name} of CLUBS){
   const manager=S.clubAI[name].manager;
   manager.condition??={};
   const owned=canManage(name);
   for(const key of FACILITIES){
     const previous=facilityCondition(manager,key);
     const draw=fixtureNoise(`wear|${calendarWeek()}|${name}|${key}`);
     const failure=previous<=55&&draw<.14;
     manager.condition[key]=Math.max(18,previous-(failure?12:3+Math.floor(draw*3)));
     if(owned&&previous>45&&manager.condition[key]<=45){
       S.inbox.unshift(`${name} · ${facilityLabel(key)} kritik durumda. Performans kaybı başladı.`);
     }
   }
   const worn=FACILITIES.reduce((a,b)=>facilityCondition(manager,a)<=facilityCondition(manager,b)?a:b);
   if((owned&&manager.autoFacilities&&facilityCondition(manager,worn)<=69)||
      (!owned&&facilityCondition(manager,worn)<=47&&clubAvailable(name).cash>1600000)){
     repairClubFacility(name,worn);
   }else if(owned&&manager.autoFacilities&&S.week%8===0&&clubAvailable(name).cash>=8000000){
     const lowest=FACILITIES.reduce((a,b)=>manager[a]<=manager[b]?a:b);
     investClubFunds(name,lowest);
   }
 }
}
function facilityRows(name){
 const m=S.clubAI[name].manager;
 return FACILITIES.map(key=>{
   const condition=facilityCondition(m,key),repair=facilityRepairCost(m,key);
   return `<div class="row"><div><div class="name">${facilityLabel(key)} · Seviye ${m[key]}</div>
   <div class="sub">Durum %${condition}${condition<=45?" · Kritik":""}</div></div>
   <div class="split">
   <button class="ghost" data-act="clubInvest" data-club="${escapePlain(name)}" data-key="${key}" ${m[key]>=5?"disabled":""}>${m[key]<5?"Yükselt · "+euro(m[key]*420000):"En yüksek seviye"}</button>
   <button class="ghost" data-act="facilityRepair" data-club="${escapePlain(name)}" data-key="${key}" ${!repair?"disabled":""}>${repair?"Onar · "+euro(repair):"Bakım tamam"}</button></div></div>`;
 }).join("");
}

// A counter offer keeps the original quote available until a competing agreement is signed.
function renewalAlternatives(p,offer){
 const wage=offer.wage,years=offer.years;
 const round=amount=>Math.max(500,Math.round(amount/100)*100);
 const packages=[
   {key:"salary",title:"Maaş ağırlıklı",wage:round(wage*1.065),years:Math.max(1,years-1),signing:0,bonus:0},
   {key:"security",title:"Uzun sözleşme",wage:round(wage*.975),years:Math.min(4,years+1),signing:0,bonus:0},
   {key:"signing",title:"İmza parası",wage:round(wage*.97),years,signing:Math.min(120000,Math.round(wage*4)),bonus:0},
   {key:"performance",title:"Maç primi",wage:round(wage*.975),years,signing:0,bonus:Math.min(120000,Math.round(wage*7))}
 ];
 return packages.filter(term=>!term.bonus||!p.performanceBonus||p.performanceBonus.paid);
}
function renewalTermsText(offer){
 return `${offer.years} yıl · ${euro(offer.wage)}/hafta`+
   (offer.signing?` · İmza ${euro(offer.signing)}`:"")+
   (offer.bonus?` · 10 maçta en az 60 dk primi ${euro(offer.bonus)}`:"");
}
function renewalCanFund(p,terms){
 return clubCanFund(p.club,(terms.signing||0)+(terms.bonus||0),Math.max(0,terms.wage-p.wage));
}
function renewalCounter(id,key){
 const p=WORLD_BY_ID.get(id),offer=p?.clubRenewal;
 if(!p?.client||!offer||offer.club!==p.club||offer.expiresAt<=calendarWeek()||offer.attempts>=2||
    S.offers.some(o=>o.playerId===id&&o.agreed))return;
 const terms=renewalAlternatives(p,offer).find(row=>row.key===key);
 if(!terms||offer.tried?.includes(key))return;
 if(!renewalCanFund(p,terms))return toast("Kulübün maaş veya prim bütçesi bu karşı teklife yetmiyor.");
 const state=S.clubAI[p.club];
 offer.attempts=(offer.attempts||0)+1;
 (offer.tried??=[]).push(key);
 const chance=Math.max(24,Math.min(94,57+(p.happiness-50)*.34+(getRelation(p.club)-50)*.22+
   lawyerBonus()+(key==="salary"?-12:4)+(state.approach==="Temkinli"?-9:0)));
 if(ri(1,100)<=chance){
   offer.counter={...terms,club:p.club};
   S.inbox.unshift(`${p.club}, ${p.name} için ${terms.title.toLocaleLowerCase("tr")} karşı teklifini kabul etti.`);
 }else{
   S.inbox.unshift(`${p.club}, ${p.name} için karşı teklifi geri çevirdi. İlk teklif geçerli.`);
 }
 mark(p);save();showPlayer(id);
}
function signRenewal(p,terms){
 const offer=p.clubRenewal;
 if(offer.club!==p.club||!renewalCanFund(p,terms))return toast("Kulübün yenileme için maaş veya prim bütçesi yetersiz.");
 if(S.offers.some(o=>o.playerId===p.id&&o.agreed))return toast("İmzalı transfer beklerken sözleşme yenilenemez.");
 if(terms.bonus&&p.performanceBonus&&!p.performanceBonus.paid)return toast("Açık performans primi devam ediyor.");
 const signing=terms.signing||0;
 S.clubAI[p.club].cash-=signing;book(p.club,"wages",signing);
 const commission=Math.round(Math.max(0,terms.wage-p.wage)*8*commissionRate(p)/7+signing*commissionRate(p)/100);
 p.wage=terms.wage;signClubYears(p,terms.years);
 if(terms.bonus)p.performanceBonus={club:p.club,amount:terms.bonus,apps:0,target:10,paid:false};
 if(p.demand?.type==="new_contract")p.demand=null;
 p.trust=Math.min(100,p.trust+5);S.rep=Math.min(100,S.rep+1);S.money+=commission;
 S.offers=S.offers.filter(o=>o.playerId!==p.id||o.kind==="loan");
 playerHistory(p).unshift({year:S.year,club:p.club,note:"Sözleşme yenilendi · "+renewalTermsText(terms)});
 mark(p);S.inbox.unshift(`${p.name} kulübüyle sözleşmesini yeniledi. Komisyon ${euro(commission)}.`);
 close();save();toast("Kulüp sözleşmesi yenilendi.");
}
function renewalCardOptions(p,offer){
 const pending=S.offers.some(o=>o.playerId===p.id&&o.agreed);
 if(pending)return '<div class="sub">İmzalı transfer beklerken yenileme kapalı.</div>';
 const counter=offer.counter;
 const choices=(offer.attempts||0)<2?renewalAlternatives(p,offer).filter(terms=>!offer.tried?.includes(terms.key)):[];
 return `<div class="sub">Kulübün ilk teklifi · ${renewalTermsText(offer)} · Son ${weekLabel(offer.expiresAt-1)}</div>
 <div class="split"><button class="gold" data-act="renewContract" data-id="${p.id}">İlk teklifi imzala</button>
 <button class="ghost" data-act="declineClubRenewal" data-id="${p.id}">Görüşmeyi kapat</button></div>
 ${counter?`<div class="sub">Kabul edilen karşı teklif · ${renewalTermsText(counter)}</div>
 <button class="gold" data-act="signRenewalCounter" data-id="${p.id}">Karşı teklifi imzala</button>`:""}
 ${choices.map(terms=>`<div class="row"><div class="sub">${terms.title} · ${renewalTermsText(terms)}</div>
 <button class="ghost" data-act="renewalCounter" data-id="${p.id}" data-key="${terms.key}">Karşı teklif</button></div>`).join("")}
 <div class="sub">${offer.attempts||0}/2 karşı teklif hakkı kullanıldı.</div>`;
}

function recordTrainingSession(player,plan,matches,injured,growth){
 if(!player.client)return;
 const at=calendarWeek();
 const history=plan.sessions??=[];
 if(history[0]?.at===at)return;
 history.unshift({at,focus:plan.focus,injured,minutes:matches.reduce((total,match)=>total+match.minutes,0),growth});
 plan.sessions=history.slice(0,16);
}
function trainingHistoryCard(player,limit=5){
 const plan=player.development;
 const history=plan?.sessions||[];
 const reports=plan?.reports||[];
 if(!history.length&&!reports.length)return '<div class="sub">Antrenman kaydı ilk haftadan sonra görünür.</div>';
 const sessions=history.slice(0,limit).map(row=>`<div class="sub">${weekLabel(row.at)} · ${TRAINING_FOCUS[row.focus]} ·
 ${row.injured?"Sakatlık nedeniyle katılmadı":"Katıldı"} · ${row.minutes} dk${row.growth?` · GEN +${row.growth}`:""}</div>`);
 if(sessions.length)return sessions.join("");
 return reports.slice(0,limit).map(row=>`<div class="sub">${weekLabel(row.at)} · Aylık rapor · ${TRAINING_FOCUS[row.focus]} ·
 ${row.weeks} hafta · GEN +${row.growth}</div>`).join("");
}
const trainingSelection=new Set();
function trainingSelectionStatus(){
 const count=clients().filter(p=>eligibleDevelopment(p)&&trainingSelection.has(p.id)).length;
 $("trainingSelected").textContent=count+" oyuncu seçildi";
 document.querySelector('[data-act="applyTrainingSelection"]').disabled=!count;
}
function applyTrainingSelection(){
 const focus=$("trainingFocusChoice").value;
 if(!Object.hasOwn(TRAINING_FOCUS,focus))return;
 const players=clients().filter(p=>eligibleDevelopment(p)&&trainingSelection.has(p.id));
 if(!players.length)return;
 for(const player of players){
   const plan=ensureDevelopment(player);
   plan.focus=focus;plan.manualUntil=calendarWeek()+4;
   mark(player);
 }
 trainingSelection.clear();
 save();toast(players.length+" oyuncunun antrenman odağı güncellendi.");
}
function renderTrainingCentre(){
 const root=$("trainingCentre");
 const by=$("trainingSort")?.value||"growth";
 const players=clients().filter(eligibleDevelopment).map(player=>{
   const plan=player.development;
   const growth=(plan?.reports||[]).filter(row=>calendarWeek()-row.at<12).reduce((total,row)=>total+row.growth,0);
   return {player,growth,last:plan?.sessions?.[0]?.at||plan?.reports?.[0]?.at||0};
 });
 const sort=by==="fatigue"?row=>row.player.fatigue||0:by==="recent"?row=>row.last:row=>row.growth;
 players.sort((a,b)=>sort(b)-sort(a)||a.player.name.localeCompare(b.player.name,"tr"));
 root.innerHTML=players.map(({player,growth})=>`<div class="row"><div>
 <label class="sub bulk-player"><input type="checkbox" data-training-id="${player.id}" ${trainingSelection.has(player.id)?"checked":""}>
 ${escapePlain(player.name)} · ${player.pos}</label><div class="sub">${TRAINING_FOCUS[player.development?.focus||"technical"]} · Son 12 hafta GEN +${growth} · Yorgunluk ${player.fatigue||0}</div>
 <details><summary>Antrenman geçmişi</summary>${trainingHistoryCard(player)}</details></div>
 <button class="ghost" data-act="development" data-id="${player.id}">Oyuncuyu seç</button></div>`).join("")||
 '<div class="sub">Gelişim planına uygun ajans oyuncusu yok.</div>';
 trainingSelectionStatus();
}
function careerOperationsAction(el){
 const {act,id,key,club}=el.dataset;
 if(act==="facilityRepair"){
   if(!canManage(club)||!repairClubFacility(club,key))toast("Bakım için kulüp bütçesi veya yetki yetersiz.");
   else{save();showManagement(club)}
 }else if(act==="applyTrainingSelection")applyTrainingSelection();
 else if(act==="renewalCounter")renewalCounter(Number(id),key);
 else if(act==="signRenewalCounter"){
   const p=WORLD_BY_ID.get(Number(id)),offer=p?.clubRenewal;
   if(p?.client&&offer?.counter&&offer.expiresAt>calendarWeek())signRenewal(p,offer.counter);
 }else return false;
 return true;
}
