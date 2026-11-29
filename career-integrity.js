const INTEGRITY_INTERVAL=4;
const stoppedCareers=new WeakSet();
const INTEGRITY_LABELS={
 core:"Kariyer tarihi veya ajans kasası",
 finance:"Haftalık gelir ve gider dengesi",
 identity:"Oyuncu kimliği ve kayıt eşleşmesi",
 player:"Oyuncu durumu ve maaşı",
 club:"Kulüp bütçesi ve maç kadrosu",
 match:"Maç sonucu ve sezon istatistikleri",
 rules:"Kural testleri"
};

function nonnegativeAmount(value){
 return Number.isFinite(value)&&value>=0;
}

function validTransferTerms(offer){
 return Boolean(offer&&nonnegativeAmount(offer.fee)&&nonnegativeAmount(offer.wage)&&
   nonnegativeAmount(offer.bonus??0)&&nonnegativeAmount(offer.wageShare??0)&&
   (offer.kind!=="loan"||(Number.isSafeInteger(offer.duration)&&offer.duration>0&&
     nonnegativeAmount(offer.wageShare))));
}

function validSeasonStat(row){
 if(!Array.isArray(row)||row.length!==STATS_FIELDS||
    !row.every(value=>Number.isSafeInteger(value)&&value>=0))return false;
 const [appearances,minutes,,,rating,cleanSheets]=row;
 return minutes<=appearances*90&&rating<=appearances*100&&cleanSheets<=appearances;
}

function validWeeklyFinance(row){
 return !row||(nonnegativeAmount(row.gross)&&nonnegativeAmount(row.costs)&&row.net===row.gross-row.costs);
}

function validAppearance(match){
 return Number.isInteger(match.minutes)&&match.minutes>0&&match.minutes<=90&&
   Number.isInteger(match.goals)&&match.goals>=0&&Number.isInteger(match.assists)&&match.assists>=0&&
   nonnegativeAmount(match.rating)&&match.rating<=10;
}

function integrityCoreOK(){
 return !stoppedCareers.has(S)&&Number.isSafeInteger(S.year)&&Number.isInteger(S.week)&&S.week>=1&&S.week<=52&&
   Number.isFinite(S.money)&&Number.isFinite(S.rep);
}

function stopUnsafeWeek(){
 stoppedCareers.add(S);
 renderIntegrityStatus();
 toast("Haftalık mali hesap tutarsız. Son sağlam kayıt korundu.");
 return false;
}

function guardTransferOffers(){
 const ordered=S.offers.filter(offer=>validTransferTerms(offer)&&Number.isSafeInteger(offer.id)&&
   (!offer.agreed||(Number.isSafeInteger(offer.scheduledAt)&&offer.scheduledAt>0)))
   .sort((a,b)=>Number(Boolean(b.agreed))-Number(Boolean(a.agreed))||
   (a.scheduledAt??0)-(b.scheduledAt??0)||a.id-b.id);
 const keep=new Set(),ids=new Set(),signedPlayers=new Set(),destinations=new Set();
 for(const offer of ordered){
   if(!CLUB_BY_NAME.has(offer.club)||!WORLD_BY_ID.has(offer.playerId))continue;
   const player=WORLD_BY_ID.get(offer.playerId);
   const destination=offer.playerId+"|"+offer.club;
   if(player.club===offer.club||ids.has(offer.id)||destinations.has(destination)||
      signedPlayers.has(offer.playerId))continue;
   ids.add(offer.id);
   destinations.add(destination);
   if(offer.agreed)signedPlayers.add(offer.playerId);
   keep.add(offer);
 }
 const retained=S.offers.filter(offer=>keep.delete(offer));
 const count=S.offers.length-retained.length;
 if(!count)return;
 S.offers=retained;
 S.integrityProtection={at:calendarWeek(),count};
 addNews("general",`Oyun denetimi ${count} geçersiz veya çakışan transfer teklifini işleme almadan kaldırdı.`);
}

function probeIntegrityRules(){
 const offer={fee:0,wage:1000,bonus:0};
 const finance={gross:800,costs:1000,net:-200};
 const match={minutes:90,goals:0,assists:1,rating:7.1};
 return [
   validTransferTerms(offer),
   !validTransferTerms({...offer,fee:-1}),
   !validTransferTerms({...offer,wage:Infinity}),
   !validTransferTerms({...offer,kind:"loan",duration:0,wageShare:0}),
   validSeasonStat([1,90,1,0,75,0]),
   !validSeasonStat([1,91,1,0,75,0]),
   validAppearance(match),
   !validAppearance({...match,rating:10.1}),
   validWeeklyFinance(finance),
   !validWeeklyFinance({...finance,net:200})
 ];
}

function runCareerAudit(){
 const counts={};
 const flag=key=>{counts[key]=(counts[key]||0)+1};
 if(!integrityCoreOK())flag("core");
 if(stoppedCareers.has(S)||!validWeeklyFinance(S.weeklyFinance))flag("finance");
 if(WORLD_BY_ID.size!==WORLD.length)flag("identity");
 for(const player of WORLD){
   if(WORLD_BY_ID.get(player.id)!==player)flag("identity");
   if(!nonnegativeAmount(player.value)||!nonnegativeAmount(player.wage)||
      (player.injury!=null&&!nonnegativeAmount(player.injury))||
      (player.development?.loan&&(!CLUB_BY_NAME.has(player.development.loan.club)||
        !Number.isSafeInteger(player.development.loan.endsAt))))flag("player");
 }
 for(const club of CLUBS){
   const state=S.clubAI[club.name];
   if(!state||!Array.isArray(state.lineup)||!Array.isArray(state.bench)||
      !Number.isFinite(state.cash)||!nonnegativeAmount(state.wageLimit)){flag("club");continue}
   const names=[...state.lineup,...state.bench];
   if(new Set(names).size!==names.length||names.some(id=>!WORLD_BY_ID.has(id)))flag("club");
 }
 for(const [id,row] of Object.entries(S.seasonStats)){
   if(!WORLD_BY_ID.has(Number(id))||!validSeasonStat(row))flag("match");
 }
 for(const score of Object.values(S.clubResults?.scores||{})){
   if(!Array.isArray(score)||score.length!==2||!score.every(value=>Number.isSafeInteger(value)&&value>=0))flag("match");
 }
 const probes=probeIntegrityRules();
 for(const passed of probes)if(!passed)flag("rules");
 S.integrityReport={at:integrityCoreOK()?calendarWeek():null,counts,probes:probes.length};
}

function auditIfDue(){
 const last=S.integrityReport?.at;
 if(!Number.isSafeInteger(last)||calendarWeek()-last>=INTEGRITY_INTERVAL||last>calendarWeek())runCareerAudit();
}

function renderIntegrityStatus(){
 const report=S.integrityReport;
 const blocked=!integrityCoreOK();
 const prevented=[S.integrityProtection,S.integrityMatchProtection]
   .some(item=>item?.at===calendarWeek()&&item?.count>0);
 $("integrityStatus").textContent=blocked?"Kariyer durduruldu · Kayıt ve ayarlardan yedeği açabilirsin.":
   Object.values(report?.counts||{}).some(count=>count>0)?"İncelenmesi gereken kayıtlar var.":
   prevented?"Bu hafta geçersiz işlem engellendi.":
   report?"Son kontrolde sorun bulunmadı.":"İlk kontrol bekleniyor.";
}

function showIntegrityReport(){
 if(integrityCoreOK())guardTransferOffers();
 runCareerAudit();
 renderIntegrityStatus();
 const {at,counts,probes}=S.integrityReport;
 const issues=Object.entries(INTEGRITY_LABELS).filter(([key])=>counts[key])
   .map(([key,label])=>`<li>${label} · ${counts[key]}</li>`).join("");
 const protection=S.integrityProtection;
 const lastProtection=Number.isSafeInteger(protection?.at)&&Number.isSafeInteger(protection?.count);
 const matchProtection=S.integrityMatchProtection;
 const lastMatchProtection=Number.isSafeInteger(matchProtection?.at)&&Number.isSafeInteger(matchProtection?.count);
 modal(`<div class="card"><h3>Oyun denetimi</h3>
   <p class="muted">Kariyer açıldığında ve her ${INTEGRITY_INTERVAL} oyun haftasında çalışır. Transfer kontrolleri işlem sırasında da uygulanır.</p>
   <p>${at?weekLabel(at):"Kariyer tarihi geçersiz"} · ${probes-(counts.rules||0)}/${probes} kural testi geçti.</p>
   ${issues?`<ul>${issues}</ul>`:'<p class="muted">Oyuncular, kulüpler, maçlar ve finans kayıtları tutarlı.</p>'}
   ${lastProtection?`<p class="sub">Son önlem · ${weekLabel(protection.at)} · ${protection.count} teklif durduruldu.</p>`:""}
   ${lastMatchProtection?`<p class="sub">${weekLabel(matchProtection.at)} · ${matchProtection.count} geçersiz maç istatistiği kayda alınmadı.</p>`:""}
   ${issues?'<button type="button" class="ghost" data-tab="savegame">Kayıt ve ayarlar</button>':""}
 </div>`);
}
