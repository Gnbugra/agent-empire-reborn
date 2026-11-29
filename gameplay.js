// Transfer preferences are derived from stable player identity and current career goals.
const CLUB_CODE = new Map(CLUBS.map((club, index) => [club.name, index]));
const MARKET_REGIONS = ["Avrupa", "Kuzey Amerika", "Güney Amerika", "Asya", "Afrika", "Okyanusya"];

const MARKET_COUNTRIES = new Map(MARKET_REGIONS.map(region => [region,LEAGUES.filter(l=>!D2_COUNTRY[l.name]&&(WORLD_MARKETS[l.name]||"Avrupa")===region).map(l=>l.name)]));
function transferPreference(player, destination) {
 const home = playerNation(player);
 if(!destination || !home) return {score:0,reason:""};
 const sameRegion = nationContinent(destination) === nationContinent(home);
 const settled = player.personality === "Sadık" || player.goal === "Memleket";
 if(destination === home) return {score:settled ? 15 : 7,reason:"Kendi ülkesinde oynamaya sıcak bakıyor."};
 if(sameRegion) return {score:settled ? 5 : 2,reason:"Tanıdığı futbol bölgesi."};
 if(player.goal === "Avrupa" && nationContinent(destination) === "Avrupa") return {score:6,reason:"Avrupa'ya taşınmaya açık."};
 if(settled) return {score:-15,reason:"Uzak bir ülkeye taşınmaya isteksiz."};
 if(player.personality === "Hırslı" || player.goal === "Büyük Kulüp") return {score:2,reason:"Kıtalar arası transfere açık."};
 return {score:-6,reason:"Uzak bir ülkeye uyum riski var."};
}

function transferDestination(player) {
 let teams = allTeams();
 if(usesUpdatedMarket(player)){
   const minimumFee=freeAgent(player)?0:Math.min(player.releaseClause||Infinity,roundedTransferFee(player,player.value*.76));
   teams=teams.filter(team=>team.name!==player.club&&team.budget>=minimumFee&&incomingNationAllowed(team.name,player));
   teams=teams.filter(team=>{
     const room=clubAvailable(team.name);
     return room.cash>=minimumFee&&room.wage>=player.wage*.93&&boardRemaining(team.name,"purchases")>=minimumFee;
   });
   if(!teams.length)return null;
 }
 const sampled = Array.from({length:12}, () => choice(teams)).filter(team => team.name !== player.club);
 const best = sampled.map(team => {
   const country = countryOfLeague(team.league);
   const role = squadRole(player,team.name).role;
   const score = transferPreference(player,country).score + Math.max(0,19-Math.abs(team.power-player.ov)) +
     (player.goal === PLAYING_TIME && role === "starter" ? 12 : 0) +
     (player.goal === "Avrupa" && nationContinent(country) === "Avrupa" ? 9 : 0) + ri(0,12);
   return {team,score};
 }).sort((a,b) => b.score-a.score)[0]?.team || teams.find(team => team.name !== player.club);
 return {club:best.name,league:best.league,leaguePower:best.power};
}

function transferMarketIndex() {
 const positions = new Map(EXT_POS.map(pos => [pos,new Map()]));
 for(const player of WORLD){
   if(player.retiredYear || player.academy || player.client) continue;
   const country = countryOfLeague(player.league);
   for(const pos of new Set([player.pos,alternatePosition(player)])){
     const groups = positions.get(pos);
     if(!groups) continue;
     if(!groups.has(country)) groups.set(country,[]);
     groups.get(country).push(player);
   }
 }
 return positions;
}
function marketCandidates(market,club,position,week) {
 const country = countryOfLeague(club.league);
 const region = nationContinent(country);
 const markets = (MARKET_COUNTRIES.get(region)||[]).filter(name=>name!==country);
 const extra = [...MARKET_COUNTRIES.keys()].filter(name=>name!==region);
 const rotate = (list,offset) => list?.length ? list[offset%list.length] : null;
 const offset = week+CLUB_CODE.get(club.name);
 const regions = rotate(extra,offset);
 const countries = [country,rotate(markets,offset),rotate(markets,offset+1),rotate(MARKET_COUNTRIES.get(regions),offset)];
 const byCountry = market.get(position);
 return [...new Set(countries)].flatMap(name => byCountry?.get(name)||[]);
}
function recruitmentScore(player,club,state) {
 const country = countryOfLeague(club.league);
 const adaptation = transferPreference(player,country).score;
 const ageMix = state.strategy === "development" && player.age<23 ? 4 : 0;
 const continuity = playerNation(player)===country ? 2 : 0;
 return player.ov+strategyFit(player,state)+adaptation*.55+ageMix+continuity;
}
function playerConsidersMove(player,offer) {
 const betterWage = (offer.wage/Math.max(500,player.wage)-1)*30;
 const roleValue = {starter:12,rotation:1,bench:-13}[offer.role]||0;
 const currentValue = seasonStat(player.id)[1]>=540 ? 5 : 0;
 const threshold = Math.max(.08,Math.min(.96,.65+(offer.fit+betterWage+roleValue-currentValue)/85));
 return fixtureNoise(`consent|${calendarWeek()}|${player.id}|${offer.club}`)<threshold;
}

function squadDynamics(club,squad) {
 const members = squad || roster(club);
 const week = calendarWeek();
 let familiarity=0, morale=0, form=0, fitness=0, newcomers=0;
 for(const p of members){
   const joined = p.development?.loan?.club===club ? p.development.loan.start : p.lastClubMove;
   const recent = joined && week-joined<10;
   if(recent) newcomers++;
   familiarity+=recent ? Math.max(18,35+(week-joined)*5) : 78;
   const condition=playerCondition(p);
   const stats=seasonStat(p.id);
   const minutes=stats[0]>0 ? stats[1]/stats[0] : 0;
   const missed = S.week>5 && !recent && minutes<35 && (p.goal===PLAYING_TIME || p.personality==="Sabırsız");
   morale+=Math.max(0,p.happiness-(missed?12:0));
   form+=condition.form;
   fitness+=condition.fit ? 100-condition.fatigue : 0;
 }
 const size=members.length||1;
 const cohesion=Math.round((familiarity*.7+morale*.3)/size);
 return {cohesion,newcomers,morale:Math.round(morale/size),form:Math.round(form/size),fitness:Math.round(fitness/size)};
}
function squadDynamicsCard(club) {
 const state=S.clubAI[club],players=roster(club);
 const lineup=state.lineup.map(id=>WORLD_BY_ID.get(id)).filter(p=>p&&playingClub(p)===club);
 const stats=squadDynamics(club,lineup.length?lineup:players);
 const concerns=players.filter(p=>p.client&&(p.happiness<55||p.goal===PLAYING_TIME&&matchRole(p)==="bench"));
 return `<div class="card"><div class="name">Kadro uyumu ve soyunma odası</div>
 <div class="sub">Uyum ${stats.cohesion}/100 · Form ${stats.form}/100 · Kondisyon ${stats.fitness}/100 · Moral ${stats.morale}/100</div>
 <div class="sub">${stats.newcomers} yeni oyuncu · Birlikte geçirilen haftalar maç uyumunu artırır.</div>
 ${concerns.slice(0,6).map(p=>`<div class="row"><div class="sub">${escapePlain(p.name)} · Moral ${p.happiness}/100 · ${ROLES[matchRole(p)]?.label||"Kadro"}</div><button class="ghost" data-act="player" data-id="${p.id}">Görüş</button></div>`).join("")}</div>`;
}

function retirementOutlook(player) {
 const league=divisionOfClub(player.club)?.name||player.league;
 const country=countryOfLeague(league);
 const tier=(TIER_CHAINS[country]?.indexOf(league)??-1)+1 || 1;
 const level=S.leaguePrestige?.[league]||LEAGUES.find(l=>l.name===league)?.power||65;
 const baseline=player.pos==="GK"?39:37;
 const shelfLife=Math.min(2,tier-1)+(level>=76?-1:0);
 const veteranMinutes=player.retiredYear?0:lastSeasonMinutes(player);
 const status=freeAgent(player)?-2:veteranMinutes>=900?1:0;
 const age=Math.max(34,Math.min(42,baseline+shelfLife+status));
 return {age,reason:freeAgent(player)?"Kulüpsüzlük":tier>1?"Alt kademede kariyer":veteranMinutes>=900?"Düzenli forma ve ileri yaş":"Yaş ve lig seviyesi"};
}
function lastSeasonMinutes(player) {
 const current=seasonStat(player.id)[1];
 if(S.week>1||!S.seasonArchive?.length) return current||0;
 return seasonArchiveStats(S.seasonArchive[0]).get(player.id)?.[1]||0;
}
function retirementCard(player) {
 if(player.retiredYear&&player.retirementAge)
   return `<div class="sub">Emeklilik · ${player.retirementAge} yaş · ${escapePlain(player.retirementReason)}</div>`;
 if(player.retiredYear||player.age<32) return "";
 const outlook=retirementOutlook(player);
 return `<div class="sub">Kariyer sonu tahmini · ${outlook.age} yaş · ${outlook.reason}</div>`;
}

const SPONSOR_TYPES = {
 kit:{label:"Giyim", brands:["Nike","Puma","New Balance"], weeks:20, weekly:1.05, bonus:3, fame:2},
 media:{label:"Medya", brands:["EA Sports","Samsung","PlayStation"], weeks:12, weekly:.8, bonus:6, fame:4},
 beverage:{label:"İçecek", brands:["Red Bull","Pepsi","Coca-Cola"], weeks:24, weekly:1.18, bonus:1, fame:1}
};
function sponsorOpportunities(player) {
 const held=S.sponsors.filter(deal=>deal.playerId===player.id);
 if(held.filter(deal=>deal.active).length>=2) return [];
 return Object.entries(SPONSOR_TYPES).filter(([key])=>!held.some(deal=>deal.category===key));
}
function sponsorDeal(player, category, type) {
 const weekly=Math.max(500,Math.round((player.fame*player.wage*.0035+ri(1000,4500))*type.weekly*(1+companyLevel("agencywear")*.05)/500)*500);
 let id=Date.now()+ri(1,99999);
 while(S.sponsors.some(deal=>deal.id===id)) id++;
 return {id,playerId:player.id,brand:choice(type.brands),category,weekly,bonus:Math.round(weekly*type.bonus),
   weeks:type.weeks,active:false,offerWeeks:4};
}
function sponsorRows() {
 const grouped=new Map();
 for(const deal of S.sponsors){
   if(!grouped.has(deal.playerId)) grouped.set(deal.playerId,[]);
   grouped.get(deal.playerId).push(deal);
 }
 return [...grouped].map(([id,deals])=>{
   const name=escapePlain(WORLD_BY_ID.get(id)?.name||"Oyuncu");
   const rows=deals.sort((a,b)=>Number(b.active)-Number(a.active)).map(deal=>{
     const type=SPONSOR_TYPES[deal.category];
     const terms=`Haftalık ${euro(deal.weekly)} · ${deal.weeks} hafta · Peşin ${euro(deal.bonus)}`;
     const details=deal.target?` · ${deal.target} maçta 60 dk primi ${euro(deal.performance)}`:"";
     const status=deal.active?"Aktif":`Teklif · ${deal.offerWeeks} hafta kaldı`;
     const sign=!deal.active&&canSignSponsor(deal) ? `<button class="primary" data-act="acceptSponsor" data-id="${deal.id}">İmzala</button>`:"";
     const counter=canSignSponsor(deal)&&!deal.counter ? `<div class="split">${[["upfront","Peşin artır"],["steady","Haftalığı artır"],["performance","Performans primi"]].map(([mode,label])=>
       `<button class="ghost" data-act="sponsorCounter" data-id="${deal.id}" data-mode="${mode}">${label}</button>`).join("")}</div>`:"";
     return `<div class="event"><div class="row"><div class="name">${escapePlain(deal.brand)} · ${type?.label||"Genel anlaşma"}</div><span class="pill ${deal.active?"good":"warn"}">${status}</span></div>
     <div class="sub">${terms}${details}</div><div class="sub">Garanti toplam ${euro(deal.bonus+deal.weeks*deal.weekly)}${type?` · Şöhret +${type.fame}`:""}</div>
     ${sign}${counter}${deal.active?"":`<button class="ghost" data-act="rejectSponsor" data-id="${deal.id}">Reddet</button>`}</div>`;
   }).join("");
   return `<div class="card"><div class="name">${name} · ${deals.filter(deal=>deal.active).length}/2 aktif</div>${rows}</div>`;
 }).join("")||'<div class="event">Aktif anlaşma veya teklif yok.</div>';
}
function canSignSponsor(deal) {
 if(deal.active || !(deal.offerWeeks>0) || !WORLD_BY_ID.get(deal.playerId)?.client) return false;
 const active=S.sponsors.filter(other=>other.playerId===deal.playerId&&other.active);
 return active.length<2&&!active.some(other=>other.category===deal.category);
}
function clubSponsorOffers(name) {
 const manager=S.clubAI[name].manager,level=manager.commercial;
 const venue=facilityFactor(manager,"commercial");
 const rotation=Math.floor(calendarWeek()/4)+CLUB_CODE.get(name);
 const brands=["Tribün Medya","Köşe Finans","Saha Lojistik","Kale Enerji","Pas Teknoloji"];
 const candidates={
   fixed:{name:"Sabit gelir",weekly:16000+level*8500,win:0,gate:0,term:52},
   performance:{name:"Galibiyet primi",weekly:12000+level*3800,win:30000+level*11000,gate:0,term:39},
   attendance:{name:"Gişe payı",weekly:9000+level*3400,win:0,gate:.24+level*.035,term:26}
 };
 return Object.entries(candidates).map(([mode,terms],index)=>({mode,brand:brands[(rotation+index)%brands.length],...terms,weekly:Math.round(terms.weekly*venue),win:Math.round(terms.win*venue)}));
}
function clubSponsorCard(name,active) {
 if(active?.until>calendarWeek()) return `<div class="sub">${escapePlain(active.brand||"Mevcut sözleşme")} · ${euro(active.weekly)}/hafta · Galibiyet ${euro(active.win)}${active.gate?` · Gişe %${Math.round(active.gate*100)}`:""} · Bitiş ${weekLabel(active.until)}</div>`;
 return clubSponsorOffers(name).map(offer=>`<div class="row"><div><div class="name">${offer.brand} · ${offer.name}</div>
 <div class="sub">${offer.term} hafta · ${euro(offer.weekly)}/hafta${offer.win?` · Galibiyet ${euro(offer.win)}`:""}${offer.gate?` · Gişe %${Math.round(offer.gate*100)}`:""}</div></div>
 <button class="ghost" data-act="clubSponsor" data-mode="${offer.mode}" data-club="${name}">İmzala</button></div>`).join("");
}
function expansionDomesticCups() {
 if(S.week>=CUP_WEEKS[0]) return [];
 const known=new Set(S.cups.map(cup=>cup.name));
 return NEW_COUNTRIES.filter(([,name])=>!known.has(name+" Kupası")).map(([,name])=>({
   name:name+" Kupası",league:name,teams:divisionLeagues().filter(league=>countryOfLeague(league.name)===name).flatMap(league=>league.teams),
   round:0,history:[],winner:null
 }));
}
