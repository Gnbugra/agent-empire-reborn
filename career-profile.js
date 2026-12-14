const PROFILE_TABS=[
 ["info","Bilgi","info"],["negotiation","Görüşme","work"],
 ["talk","Konuş","groups"],["season","Sezon","query_stats"]
];
const PROFILE_POSITIONS={
 GK:[1,3],LB:[2,1],CB:[2,3],RB:[2,5],DM:[3,3],DMC:[3,3],
 LM:[3,1],CM:[4,3],RM:[3,5],AM:[5,3],LW:[5,1],ST:[5,3],RW:[5,5]
};
let profileSelection=null;

function profilePitch(p){
 const positions=[...new Set([p.pos,alternatePosition(p)].filter(pos=>Object.hasOwn(PROFILE_POSITIONS,pos)))];
 if(!positions.length)return '<p class="sub">Mevki bilgisi yok.</p>';
 const markers=positions.map((pos,index)=>{
   const [col,row]=PROFILE_POSITIONS[pos];
   const offset=index>0&&positions[0]&&PROFILE_POSITIONS[positions[0]].join()===PROFILE_POSITIONS[pos].join();
   return `<span class="profile-marker ${index?"secondary":""} ${offset?"overlap":""}" style="grid-area:${row}/${col}">${escapeHTML(pos)}</span>`;
 }).join("");
 return `<div class="profile-pitch" role="img" aria-label="${escapePlain(positions.join(" / "))}"><span class="profile-pitch-lines" aria-hidden="true"></span>${markers}</div>`;
}

function profileMeter(label,value){
 const score=Number.isFinite(value)?Math.max(0,Math.min(100,Math.round(value))):null;
 const meter=score===null?"":`<meter min="0" max="100" value="${score}" aria-label="${label}"></meter>`;
 return `<div class="profile-metric"><span>${label}</span><strong>${score===null?"—":score+"%"}</strong>${meter}</div>`;
}

function playerProfileInfo(p){
 const club=playingClub(p),nation=p.realPlayer&&!p.nationality?"Belirtilmemiş":playerNation(p);
 const caps=S.nationalStats?.[p.id],condition=playerCondition(p);
 const weeks=contractRemaining(p);
 const agency=p.client?S.agency:p.rival||"Bağımsız";
 const known=p.client||p.scouted;
 const details=[
   ["Kulüp",escapeHTML(club)],
   ["Lig",CLUB_BY_NAME.has(club)?escapeHTML(divisionOfClub(club)?.name||p.league):"—"],
   ["Uyruk",escapeHTML(nation)+(caps?` · ${caps[0]} milli maç · ${caps[2]} gol`:"")],
   ["Yaş",p.age],
   ["Piyasa değeri",euro(p.value)],
   ["Maaş",known&&CLUB_BY_NAME.has(p.club)?`${euro(p.wage)} / hafta`:"—"],
   ["Kulüp sözleşmesi",weeks?weekLabel(contractEnd(p)):"—"],
   ["Temsil",escapeHTML(agency)]
 ];
 return `<div class="profile-overview">
   <div class="profile-identity">
     <span class="profile-initials" aria-hidden="true">${escapeHTML(playerInitials(p.name))}</span>
     ${profilePitch(p)}
     <span class="pill good">GEN ${p.ov}</span><span class="pill">POT ${known?p.pot:"—"}</span>
   </div>
   <div class="profile-metrics">
     ${profileMeter("Moral",p.happiness)}
     ${profileMeter("Güven",p.trust)}
     ${profileMeter("Kondisyon",100-condition.fatigue)}
     ${profileMeter("Form",condition.form)}
   </div>
 </div>
 <dl class="profile-facts">${details.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}</dl>
 ${S.rosterEdition?playerOriginCard(p):""}${playerMarketDetails(p)}
 ${retirementCard(p)}${injuryText(p)}`;
}

function playerProfileNegotiation(p){
 if(p.retiredYear)return '<p class="muted">Oyuncu futbolu bıraktı. Kariyerini Sezon sekmesinden inceleyebilirsin.</p>';
 const id=p.id,known=p.client||p.scouted;
 let representative="";
 if(p.client){
   representative=`<div class="sub">Temsil ${p.agentContract||0} yıl · Komisyon %${commissionRate(p)}</div>
     ${isAcademyProspect(p)?"":`<button class="primary" data-act="forceOffer" data-id="${id}" ${availableForOffers(p)?"":"disabled"}>Kulüplere pazarla</button><button class="ghost" data-act="careerPlan" data-id="${id}">Kariyer planı</button>`}
     ${eligibleDevelopment(p)?`<button class="ghost" data-act="development" data-id="${id}">Gelişim planı</button>`:""}
     <button class="danger" data-act="releaseClient" data-id="${id}">Yolları ayır</button>`;
 }else{
   const cost=signCost(p);
   const agreement=p.rival
     ?`<button class="danger" data-act="poachPlayer" data-id="${id}">Rakipten kopar · ${euro(cost*2)}</button>`
     :`<button class="gold" data-act="signClient" data-id="${id}" ${clients().length>=cap()?"disabled":""}>Temsil anlaşması · ${euro(cost)} · Şans %${persuadeChance(p)}</button>`;
   representative=`<button class="ghost" data-act="scoutPlayer" data-id="${id}">Scout et · €15.000</button>${agreement}`;
   if(isAcademyProspect(p)&&S.academy.includes(id)){
     representative=`<button class="gold" data-act="signAcademy" data-id="${id}" ${clients().length>=cap()?"disabled":""}>Akademiden bağla · €30.000</button>`;
   }
 }
 return `<div class="card profile-actions"><h3>Ajans işlemleri</h3>${representative}</div>
   ${p.client?contractEditor(p)+contractCard(p):""}
   ${p.injury?`<button class="primary" data-act="healPlayer" data-id="${id}">Özel tedavi yaptır</button>`:""}
   ${internationalPlayerCard(p)}
   ${known&&!isAcademyProspect(p)?playerTransferAnalysis(p):""}`;
}

function playerProfileTalk(p){
 if(p.retiredYear)return '<p class="muted">Oyuncu futbolu bıraktı.</p>';
 return `<div class="card profile-actions"><h3>Oyuncuyla konuş</h3>
   <p class="muted">${escapeHTML(report(p))}</p>
   ${GOALS.map(goal=>`<button class="ghost" data-act="talk" data-id="${p.id}" data-type="${goal}" ${p.lastTalk===S.week||(goal===PLAYING_TIME&&p.client&&promiseActive(p))?"disabled":""}>${goal===PLAYING_TIME&&!p.client?"Forma şansını konuşalım":talkLabel(goal)}</button>`).join("")}
   ${p.lastTalk===S.week?'<p class="sub">Bu hafta konuştun.</p>':""}
 </div>${playingPromiseBlock(p)}${demandButtons(p)}`;
}

function profileSeasonRow(year,stats,snapshot){
 const [apps,minutes,goals,assists,rating]=stats;
 const average=apps?(rating/apps/10).toLocaleString("tr-TR",{minimumFractionDigits:1,maximumFractionDigits:1}):"—";
 return `<tr><th scope="row">${escapeHTML(year)}</th>
   <td>${typeof snapshot?.club==="string"?escapeHTML(snapshot.club):"—"}</td>
   <td>${Number.isFinite(snapshot?.overall)?snapshot.overall:"—"}</td>
   <td>${Number.isFinite(snapshot?.value)?euro(snapshot.value):"—"}</td>
   <td>${apps}</td><td>${minutes.toLocaleString("tr-TR")}</td><td>${goals}</td><td>${assists}</td><td>${average}</td></tr>`;
}

function playerProfileSeason(p){
 const current=p.retiredYear?null:{club:playingClub(p),overall:p.ov,value:p.value};
 const rows=[profileSeasonRow(S.year,seasonStat(p.id),current)];
 for(const entry of S.seasonArchive){
   const stats=seasonArchiveStats(entry).get(p.id),snapshot=entry.playerProfiles?.[p.id];
   if(stats||snapshot)rows.push(profileSeasonRow(entry.year,stats||[0,0,0,0,0,0],snapshot));
 }
 const totals=playerStats(p),preview=p.retiredYear?null:makeMatchPreview(p);
 const next=preview
   ?`<div class="event preview"><b>Gelecek maç</b> · ${escapeHTML(playingClub(p))} — ${escapeHTML(preview.opponent)}
       ${preview.youth?"(genç takım)":""} · İyi performans ihtimali %${preview.winChance}. ${escapeHTML(preview.tip)}</div>`
   :p.retiredYear?"":'<div class="event preview">Gelecek hafta fikstürde maç yok.</div>';
 return `<section aria-labelledby="profile-season-title">
   <h3 id="profile-season-title">Sezon istatistikleri</h3>
   <p class="sub">Diğer sütunlar için tabloyu yana kaydır.</p>
   <div class="profile-table-scroll" role="region" aria-label="Sezon tablosu" tabindex="0">
     <table class="profile-table" aria-labelledby="profile-season-title">
       <thead><tr>${["Yıl","Kulüp","GEN","Değer","Maç","Dakika","Gol","Asist","Ort. puan"].map(label=>`<th scope="col">${label}</th>`).join("")}</tr></thead>
       <tbody>${rows.join("")}</tbody>
     </table>
   </div>
   <p class="profile-totals"><b>Kariyer toplamı</b> · ${totals.apps} maç · ${totals.goals} gol · ${totals.assists} asist${p.pos==="GK"?` · ${totals.clean} gol yemeden`:""}</p>
 </section>
 ${next}${p.client?playerRecentForm(p):""}
 <div class="card"><h3>Kariyer geçmişi</h3>
   ${playerHistory(p).map(h=>`<div class="event">${escapeHTML(h.year)} · ${escapeHTML(h.club)} · ${escapeHTML(h.note)}</div>`).join("")}
 </div>`;
}

const PROFILE_PANELS={info:playerProfileInfo,negotiation:playerProfileNegotiation,talk:playerProfileTalk,season:playerProfileSeason};

function showPlayer(id,section){
 const p=WORLD_BY_ID.get(Number(id));
 if(!p)return;
 const active=Object.hasOwn(PROFILE_PANELS,section)?section:profileSelection?.id===p.id?profileSelection.section:"info";
 profileSelection={id:p.id,section:active};
 modal(`<div class="profile-heading">
   <button class="ghost profile-back" type="button" data-act="close" aria-label="Oyuncu profilini kapat"><span class="ui-icon" aria-hidden="true">arrow_forward</span></button>
   <div><h2>${escapeHTML(p.name)}</h2><p class="sub">${escapeHTML(playingClub(p))} · ${escapeHTML(p.pos)}</p></div>
   <button class="ghost" type="button" data-act="profileHelp" aria-label="Profil yardımı">?</button>
 </div>
 <div id="profileContent" class="profile-content" tabindex="0" aria-label="Oyuncu ayrıntıları">${PROFILE_PANELS[active](p)}</div>
 <nav class="profile-nav" aria-label="Oyuncu profili bölümleri">
   ${PROFILE_TABS.map(([key,label,icon])=>`<button type="button" data-act="profileTab" data-key="${key}" aria-controls="profileContent" aria-current="${key===active?"true":"false"}">${key==="info"?'<span class="profile-info-icon" aria-hidden="true">i</span>':`<span class="ui-icon" aria-hidden="true">${icon}</span>`}${label}</button>`).join("")}
 </nav>`,p.name);
}

function selectPlayerProfileTab(section){
 if(!profileSelection||!Object.hasOwn(PROFILE_PANELS,section))return;
 const player=WORLD_BY_ID.get(profileSelection.id);
 if(!player)return;
 profileSelection.section=section;
 const content=$("profileContent");
 content.innerHTML=PROFILE_PANELS[section](player);
 content.scrollTop=0;
 $("sheet").querySelectorAll('[data-act="profileTab"]').forEach(button=>{
   button.setAttribute("aria-current",String(button.dataset.key===section));
 });
}

function showPlayerProfileHelp(){
 if(!profileSelection)return;
 modal(`<div class="card"><h3>Oyuncu profili</h3>
   <p class="muted">Bilgi bölümünde oyuncunun mevkileri ve durumu görünür. Görüşme bölümünden oyuncuyu gözlemleyebilir, temsil edebilir ve sözleşmelerini yönetebilirsin.</p>
   <p class="muted">Konuş bölümünde talepler ve vaatler yer alır. Sezon tablosunu yana kaydırarak istatistikleri karşılaştırabilirsin.</p>
   <p class="sub">Kondisyon, maç yorgunluğuna göre hesaplanır. Form, oyuncunun güncel maç durumunu gösterir.</p>
   <button class="ghost" type="button" data-act="profileReturn">Profile dön</button>
 </div>`);
}
