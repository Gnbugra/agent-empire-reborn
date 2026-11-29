// Each snapshot stays pinned to its career so the same IDs are rebuilt on reload.
const CURRENT_ROSTER_EDITION="2026-11-29";
const ROSTER_POSITIONS={
 GK:["GK"],DF:["CB","RB","LB"],MF:["CM","DM","AM"],FW:["ST","RW","LW"]
};

function startingRosterAvailable(){
 return typeof REAL_ROSTER_SNAPSHOT!=="undefined"&&REAL_ROSTER_SNAPSHOT.date===CURRENT_ROSTER_EDITION;
}
function startingRoster(edition,club){
 if(edition!==CURRENT_ROSTER_EDITION||!startingRosterAvailable()||!Object.hasOwn(REAL_ROSTER_SNAPSHOT.clubs,club))return null;
 const [,players]=REAL_ROSTER_SNAPSHOT.clubs[club];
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
function rosterCoverageText(){
 const {playerCount,clubCount}=REAL_ROSTER_SNAPSHOT;
 const totalClubs=SEASON_LEAGUES.reduce((total,league)=>total+league.teams.length,0);
 return `29 Kasım 2026 kadro anlık görüntüsü · ${playerCount.toLocaleString("tr-TR")} gerçek oyuncu, ${clubCount.toLocaleString("tr-TR")}/${totalClubs.toLocaleString("tr-TR")} kulüp. Kaydı eksik kadrolarda simülasyon oyuncuları kullanılır.`;
}
function startingRosterCard(club,players){
 const source=Object.hasOwn(REAL_ROSTER_SNAPSHOT.clubs,club)&&REAL_ROSTER_SNAPSHOT.clubs[club][0];
 const realCount=players.filter(p=>p.realPlayer).length;
 if(!source)return `<div class="event info">Bu kulübün başlangıç kadrosu simülasyonla oluşturuldu. Güncel oyun kadrosu · ${realCount}/${players.length} gerçek oyuncu.</div>`;
 return `<div class="event info">Başlangıç kadrosu · <a href="${escapeHTML(source).replaceAll('"',"&quot;")}" target="_blank" rel="noopener noreferrer">29 Kasım 2026 kaynağı</a><br>Güncel oyun kadrosu · ${realCount}/${players.length} gerçek oyuncu.</div>`;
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
   if(reviewMarket&&apps>=5&&usesUpdatedMarket(p)){
     const rating=ratings/apps;
     if(rating>=73||rating<=61)changeMarketValue(p,rating>=73?1.035:.96);
   }
   if(happiness!==p.happiness||priorValue!==p.value){p.happiness=happiness;mark(p)}
 }
}
