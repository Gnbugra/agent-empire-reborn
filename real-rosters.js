// Each snapshot stays pinned to its career so the same IDs are rebuilt on reload.
const CURRENT_ROSTER_EDITION="2026-11-29";
const ROSTER_EXTENSION_EDITION="2026-11-expanded-1";
const FIRST_EXTENDED_PLAYER_ID=150001;
const ROSTER_POSITIONS={
 GK:["GK"],DF:["CB","RB","LB"],MF:["CM","DM","AM"],FW:["ST","RW","LW"]
};

function startingRosterAvailable(){
 return typeof REAL_ROSTER_SNAPSHOT!=="undefined"&&REAL_ROSTER_SNAPSHOT.date===CURRENT_ROSTER_EDITION;
}
function rosterExtensionAvailable(){
 return typeof REAL_ROSTER_EXTENSION!=="undefined"&&REAL_ROSTER_EXTENSION.edition===ROSTER_EXTENSION_EDITION;
}
function rosterEntry(snapshot,club){
 return Object.hasOwn(snapshot.clubs,club)?snapshot.clubs[club]:null;
}
function extendedRosterEntry(edition,club){
 return edition===ROSTER_EXTENSION_EDITION&&rosterExtensionAvailable()?rosterEntry(REAL_ROSTER_EXTENSION,club):null;
}
function startingRoster(edition,club){
 if(edition!==CURRENT_ROSTER_EDITION||!startingRosterAvailable())return null;
 const entry=rosterEntry(REAL_ROSTER_SNAPSHOT,club);
 return entry?rosterProfiles(entry[1]):null;
}
function rosterProfiles(players){
 const positionCounts={};
 return players.map(([name,group,age,nationality])=>{
   const alternatives=ROSTER_POSITIONS[group];
   const groupIndex=positionCounts[group]||0;
   positionCounts[group]=groupIndex+1;
   const pos=alternatives?.[groupIndex%alternatives.length]||null;
   return {name,pos,age,nationality:nationality||"",estimatedPosition:group!=="GK"};
 });
}
function playerOrigin(p){
 return p.realPlayer?"Gerçek oyuncu":p.academy?"Akademi oyuncusu":"Simülasyon oyuncusu";
}
function playerOriginCard(p){
 if(!p.realPlayer)return `<div class="sub">${playerOrigin(p)}</div>`;
 const details=[
   p.nationality&&escapeHTML(p.nationality),
   p.estimatedAge&&"Yaş tahmini",
   p.estimatedPosition&&"Ayrıntılı mevki oyun tahmini"
 ].filter(Boolean);
 return `<div class="sub">Gerçek oyuncu${details.length?" • "+details.join(" • "):""}</div>`;
}
function rosterCoverageText(edition){
 const extension=edition===ROSTER_EXTENSION_EDITION&&rosterExtensionAvailable()?REAL_ROSTER_EXTENSION:null;
 const playerCount=REAL_ROSTER_SNAPSHOT.playerCount+(extension?.playerCount||0);
 const clubCount=REAL_ROSTER_SNAPSHOT.clubCount+(extension?.newClubCount||0);
 const totalClubs=SEASON_LEAGUES.reduce((total,league)=>total+league.teams.length,0);
 return `29 Kasım 2026 · ${playerCount.toLocaleString("tr-TR")} gerçek oyuncu, ${clubCount.toLocaleString("tr-TR")}/${totalClubs.toLocaleString("tr-TR")} kulüp. Eksik kayıtlarda simülasyon oyuncuları kullanılır.`;
}
function leagueRosterCoverage(league){
 const clubs=league.teams.filter(club=>rosterEntry(REAL_ROSTER_SNAPSHOT,club)||extendedRosterEntry(S.rosterExtension,club)).length;
 return `<div class="sub">Başlangıçta gerçek oyuncu kaydı olan kulüpler · ${clubs}/${league.teams.length}</div>`;
}
function startingRosterCard(club,players){
 const original=rosterEntry(REAL_ROSTER_SNAPSHOT,club);
 const addition=extendedRosterEntry(S.rosterExtension,club);
 const realCount=players.filter(p=>p.realPlayer).length;
 const link=([url],label)=>`<a href="${escapePlain(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
 const links=[original&&link(original,"Kadro kaynağı"),addition&&link(addition,original?"Ek oyuncu kaynağı":"Kadro kaynağı")].filter(Boolean);
 const registration=links.length?"Başlangıç kadrosu · "+links.join(" · "):"Bu kulübün başlangıç kadrosu simülasyonla oluşturuldu.";
 return `<div class="event info">${registration}<br>Güncel oyun kadrosu · ${realCount}/${players.length} gerçek oyuncu.</div>`;
}

// Run after all fixtures so injured players miss the entire week, including cup games.
function updateSeniorCondition(){
 const week=calendarWeek(),checkMinutes=S.week%4===0,reviewMarket=S.week%8===0;
 for(const p of WORLD){
   if(p.client||p.retiredYear)continue;
   if(p.injury>0){
     p.injury--;
     mark(p);
     continue;
   }
   const minutes=MATCH_LOAD.get(p.id)||0;
   if(minutes){
     const risk=.006+Math.min(minutes,180)*.000055+Math.max(0,p.age-29)*.0007;
     if(fixtureNoise(`senior-injury|${p.id}|${week}`)<risk){
       p.injury=1+Math.floor(fixtureNoise(`senior-recovery|${p.id}|${week}`)*5);
       p.happiness=Math.max(0,p.happiness-5);
       mark(p);
       continue;
     }
   }
   if(!checkMinutes||!CLUB_BY_NAME.has(playingClub(p)))continue;
   const [apps,totalMinutes,,,ratings]=seasonStat(p.id);
   const change=minutes>=60&&apps&&ratings/apps>=68?2:
     p.goal===PLAYING_TIME&&totalMinutes/Math.max(1,S.week-1)<32?-3:
     minutes&&apps&&ratings/apps<59?-2:0;
   const happiness=Math.max(0,Math.min(100,p.happiness+change));
   const priorValue=p.value;
   if(reviewMarket&&minutes>=45&&apps>=5&&usesUpdatedMarket(p)){
     const rating=ratings/apps;
     if(rating>=73||rating<=61)changeMarketValue(p,rating>=73?1.035:.96);
   }
   if(happiness!==p.happiness||priorValue!==p.value){p.happiness=happiness;mark(p)}
 }
}
