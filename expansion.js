// Shared world and management extensions for Agent Empire Reborn.
const TIER_CHAINS={
 ...WORLD_TIERS,
 "Türkiye":["Türkiye","Türkiye 2. Lig","Türkiye 3. Kademe"],
 "İngiltere":["İngiltere","İngiltere 2. Lig","İngiltere 3. Kademe"],
 "İspanya":["İspanya","İspanya 2. Lig"],"İtalya":["İtalya","İtalya 2. Lig"],
 "Almanya":["Almanya","Almanya 2. Lig"],"Fransa":["Fransa","Fransa 2. Lig"],
 "Portekiz":["Portekiz","Portekiz 2. Lig"],"Hollanda":["Hollanda","Hollanda 2. Lig"]
};
const LOWER_DIVISIONS=Object.fromEntries(Object.entries(TIER_CHAINS).map(([country,tiers])=>[country,tiers[1]]));
const D2_COUNTRY=Object.fromEntries(Object.entries(TIER_CHAINS).flatMap(([country,tiers])=>tiers.slice(1).map(tier=>[tier,country])));
const FORMATIONS={
 "4-3-3":["GK","RB","CB","CB","LB","DM","CM","AM","RW","ST","LW"],
 "4-4-2":["GK","RB","CB","CB","LB","RM","CM","CM","LM","ST","ST"],
 "3-5-2":["GK","CB","CB","CB","RM","DM","CM","AM","LM","ST","ST"],
 "4-2-3-1":["GK","RB","CB","CB","LB","DMC","DMC","AM","RW","LW","ST"]
};
const EXTRA_POS={RM:["RW","CM"],LM:["LW","CM"],DMC:["DM","CM"],LW:["LM","RW"],RW:["RM","LW"],DM:["DMC","CM"],CM:["DM","AM"],CB:["DM","RB"],RB:["CB","RM"],LB:["CB","LM"],AM:["CM","ST"],ST:["AM","LW"]};
const EXT_POS=[...POS,"RM","LM","DMC"];
const OWNER_COST={director:220000,coach:180000,scout:140000,coordinator:190000};
const OCCUPATIONS={director:"Sportif direktör",coach:"Antrenör",scout:"Kulüp scout'u",coordinator:"Tesis koordinatörü"};
const EXPANSION_KEY="AER_LOCALE";
const ELECTION_TERM=104;
let simRunning=false;
let expansionBusy=false;
let leagueMembershipCache=null;
let preferenceLocale="tr";
try{
 const saved=localStorage.getItem(EXPANSION_KEY);
 if(Object.hasOwn(INTERFACE_LOCALES,saved))preferenceLocale=saved;
}catch(e){}
function countryOfLeague(name){return D2_COUNTRY[name]||name}
function playerNation(p){
 return p.nationality||countryOfLeague(WORLD_BASE_BY_ID.get(p.id)?.league||p.league);
}
function alternatePosition(p){
 if(p.secondary)return p.secondary;
 const alternatives=EXTRA_POS[p.pos]||[];
 return alternatives.length?alternatives[p.id%alternatives.length]:"";
}
function divisionLeagues(){
 const source=S?.divisions;
 if(leagueMembershipCache?.source===source&&leagueMembershipCache)return leagueMembershipCache.leagues;
 const leagues=LEAGUES.map(l=>({...l,teams:source?.[l.name]||l.teams}));
 leagueMembershipCache={source,leagues,byClub:new Map(leagues.flatMap(l=>l.teams.map(club=>[club,l])))};
 return leagues;
}
function divisionOfClub(name){
 divisionLeagues();
 return leagueMembershipCache.byClub.get(name);
}
function currentClubInfo(club){
 const league=divisionOfClub(club.name);
 return league?{...club,league:league.name,power:S.leaguePrestige?.[league.name]||league.power}:club;
}
function invalidateDivisions(){leagueMembershipCache=null;leagueSchedules.clear();standingsCache=null}
function advanceDivisions(entry){
 const groups=Object.fromEntries(divisionLeagues().map(l=>[l.name,[...l.teams]]));
 for(const [country,tiers] of Object.entries(TIER_CHAINS)){
   for(let index=0;index<tiers.length-1;index++){
     const upper=tiers[index],lower=tiers[index+1];
     const topTable=entry.leagues.find(l=>l.name===upper)?.table;
     const bottomTable=entry.leagues.find(l=>l.name===lower)?.table;
     if(!topTable||!bottomTable)continue;
     const down=topTable.slice(-2).map(r=>r.club),up=bottomTable.slice(0,2).map(r=>r.club);
     groups[upper]=groups[upper].filter(c=>!down.includes(c)).concat(up);
     groups[lower]=groups[lower].filter(c=>!up.includes(c)).concat(down);
     S.inbox.unshift(`${country} · ${index+1}/${index+2}. kademeler: ${up.join(", ")} yükseldi, ${down.join(", ")} düştü.`);
     for(const club of up)S.clubAI[club].cash+=900000;
     for(const club of down)S.clubAI[club].cash+=300000;
   }
 }
 S.divisions=groups;invalidateDivisions();
 syncDivisionPlayers();
}
function syncDivisionPlayers(){
 for(const p of WORLD){
   const league=divisionOfClub(p.club)?.name;
   const loan=p.development?.loan;
   const loanLeague=loan&&divisionOfClub(loan.club)?.name;
   if(league&&p.league!==league){p.league=league;mark(p)}
   if(loanLeague&&loan.league!==loanLeague){loan.league=loanLeague;mark(p)}
 }
 for(const o of S.offers){
   const league=divisionOfClub(o.club);
   if(league){o.league=league.name;o.leaguePower=league.power}
 }
}
function initExpansion(){
 invalidateDivisions();
 syncDivisionPlayers();
 S.leaguePrestige??={};
 for(const league of LEAGUES)S.leaguePrestige[league.name]??=league.power;
 S.scoutAssignments??=[];S.scoutReports??=[];
 S.customNations??=[];S.federations??={};S.nationalHistory??=[];S.nationalStats??={};
 S.youthScores??={};S.youthYear??=S.year;
 S.agencyAutomation??={training:false,scout:false};
 S.sponsorContracts??={};S.nationalSettings??={};
 S.matchesPredicted??=0;
 for(const club of CLUBS){
   const state=S.clubAI[club.name];
   state.manager??={formation:"4-3-3",target:"top-half",stadium:1,training:1,analysis:1,commercial:1,medical:1,members:0,support:55,staff:{},term:0};
   state.books??={broadcast:0,sponsor:0,gate:0,prize:0,sales:0,wages:0,purchases:0,facilities:0};
 }
 prepareManagement();
 if(!S.nationalCup||S.nationalCup.year!==S.year)initNationalSeason();
}
function clubShape(name){return FORMATIONS[S.clubAI[name]?.manager?.formation]||FORMATIONS["4-3-3"]}
function positionPenalty(p,required){
 if(p.pos===required)return 0;
 return alternatePosition(p)===required?2:positionalPenalty(p.pos,required);
}
function formationRoleMatches(p,pos){return p.pos===pos||alternatePosition(p)===pos}
function book(club,account,amount){
 const books=S.clubAI[club]?.books;
 if(books)books[account]=(books[account]||0)+amount;
}
function financeYearArchive(entry){
 entry.clubFinance={};
 const ranks=new Map(entry.leagues.flatMap(league=>league.table.map((row,rank)=>[row.club,{league,rank}])));
 for(const club of CLUBS){
   const state=S.clubAI[club.name];
   const {league,rank} = ranks.get(club.name)||{rank:-1};
   entry.clubFinance[club.name]={...state.books,cash:state.cash,debt:state.debt,wage:clubPayroll(club.name),value:clubShareValue(club.name)*100};
   state.books={broadcast:0,sponsor:0,gate:0,prize:0,sales:0,wages:0,purchases:0,facilities:0};
   if(canManage(club.name)&&rank>=0){
     const target=state.manager.target,ok=target==="title"?rank===0:target==="top-four"?rank<4:rank<Math.ceil(league.table.length/2);
     state.manager.support=Math.max(0,Math.min(100,state.manager.support+(ok?14:-18)));
     if(state.manager.support<30&&stockPercent(club.name)<51){
       state.manager.term=0;S.inbox.unshift(`${club.name} yönetiminde sportif hedef kaçtı ve başkanlık görevin sona erdi.`);
     }
   }
 }
 // Store salaries as base-36 pairs. Career data remains small over repeated seasons.
 entry.salaryData=WORLD.filter(p=>!p.retiredYear&&CLUB_BY_NAME.has(p.club)).map(p=>p.id.toString(36)+":"+p.wage.toString(36)).join(",");
 for(const league of entry.leagues){
   const baseline=LEAGUES.find(l=>l.name===league.name)?.power||65;
   const old=S.leaguePrestige[league.name]||baseline;
   const trophies=entry.cups.filter(([name,club])=>name.includes("Kıtalar")||name==="Avrupa Kupası"||name==="Güney Amerika Kulüp Kupası")
     .filter(([,club])=>league.table.some(r=>r.club===club)).length;
   const average=league.table.slice(0,4).reduce((sum,r)=>sum+roster(r.club).slice().sort((a,b)=>b.ov-a.ov).slice(0,11).reduce((n,p)=>n+p.ov,0)/11,0)/4;
   S.leaguePrestige[league.name]=Math.max(baseline-6,Math.min(baseline+8,Math.round(old*.8+(average||baseline)*.2+trophies)));
 }
}
function salaryHistory(p){
 const key=","+p.id.toString(36)+":";
 return S.seasonArchive.flatMap(entry=>{
   if(!entry.salaryData)return [];
   const data=","+entry.salaryData;
   const index=data.indexOf(key);
   if(index<0)return [];
   return [`<div class="sub">${entry.year} · ${euro(parseInt(data.slice(index+key.length),36))}/hafta</div>`];
 }).slice(0,10).join("");
}
function clubShareValue(name){
 const state=S.clubAI[name],assets=(state.manager?.stadium||1)*1200000+(state.manager?.training||1)*850000;
 const rosterValue=roster(name,true).reduce((sum,p)=>sum+p.value,0);
 return Math.max(30000,Math.round((state.cash*.4+assets+rosterValue*.11-state.debt)/100));
}
function tradeClubShares(name,amount){
 const state=S.clubAI[name];
 if(!state||![-10,-1,1,10].includes(amount))return;
 const holdings=stockPercent(name),next=holdings+amount;
 if(next<0||next>100)return toast("İşlem için hisse adedi uygun değil.");
 const price=clubShareValue(name)*Math.abs(amount),money=amount>0?-price:Math.floor(price*.96);
 if(S.money+money<0)return toast("Hisse için ajans kasası yetersiz.");
 S.money+=money;S.clubStocks[name]=next;
 if(!next)delete S.clubStocks[name];
 S.inbox.unshift(`${name} · %${Math.abs(amount)} hisse ${amount>0?"alındı":"satıldı"} · ${euro(Math.abs(money))}.`);
 save();showManagement(name);
}
function canManage(name){
 const state=S.clubAI[name];
 return Boolean(state&&(stockPercent(name)>=51||state.manager?.term>calendarWeek()));
}
function governance(name,mode){
 const club=S.clubAI[name],m=club?.manager;
 if(!m)return;
 if(mode==="member"){
   if(m.members||S.money<25000)return;
   S.money-=25000;m.members=1;m.support=Math.max(m.support,55);
 }else if(mode==="election"){
   if(!registerElection(name))return toast("Adaylık için üyelik, 55 itibar, 65 kulüp ilişkisi ve açık seçim dönemi gerekir.");
   S.inbox.unshift(`${name}: başkanlık adaylığın kaydedildi. Oylama dört hafta sonra.`);
 }else return;
 save();showManagement(name);
}
function setClubPolicy(name,key,value){
 if(!canManage(name))return;
 const state=S.clubAI[name],m=state.manager;
 if(key==="formation"&&Object.hasOwn(FORMATIONS,value))m.formation=value;
 else if(key==="target"&&["title","top-four","top-half"].includes(value))m.target=value;
 else if(key==="strategy"&&Object.hasOwn(CLUB_STRATEGIES,value))state.strategy=value;
 else if(key==="facilities"&&m.staff.coordinator)m.autoFacilities=!m.autoFacilities;
 else return;
 save();showManagement(name);
}
const FACILITIES=["stadium","training","analysis","commercial","medical"];
function investClubFunds(name,key){
 if(!canManage(name))return false;
 const state=S.clubAI[name],m=state.manager,isStaff=Object.hasOwn(OWNER_COST,key);
 if(isStaff&&m.staff[key]||!isStaff&&(!FACILITIES.includes(key)||m[key]>=5))return false;
 const cost=isStaff?OWNER_COST[key]:m[key]*420000;
 if(!clubCanFund(name,cost,isStaff?CLUB_TERMS[key]:0)||boardRemaining(name,"facilities")<cost)return false;
 if(isStaff)m.staff[key]={wage:CLUB_TERMS[key],until:calendarWeek()+104};
 else {
   m[key]++;
   (m.condition??={})[key]=Math.min(100,facilityCondition(m,key)+15);
 }
 state.cash-=cost;book(name,"facilities",cost);
 clubLog("Yönetim",name,`${OCCUPATIONS[key]||facilityLabel(key)} yatırımı · ${euro(cost)}.`);
 return true;
}
function clubInvestment(name,key){
 if(!investClubFunds(name,key))return toast("Yatırım koşulları karşılanmadı.");
 save();showManagement(name);
}
function clubRecruitment(name){
 const club=currentClubInfo(CLUB_BY_NAME.get(name)),state=S.clubAI[name];
 const positions=new Set(clubNeedDetails(name).slice(0,state.manager.staff.scout?4:2).map(n=>n.pos));
 return WORLD.filter(p=>!p.retiredYear&&!p.academy&&!p.development?.loan&&p.club!==name&&
   (canTransfer()||freeAgent(p))&&positions.has(p.pos)&&p.age<=32&&p.ov>=club.power-13)
   .map(p=>({p,score:recruitmentScore(p,club,state)})).sort((a,b)=>b.score-a.score).slice(0,35).map(row=>row.p)
   .filter(p=>affordableClubOffer(p,aiTransferTerms(p,club,clubNeedDetails(name).find(n=>n.pos===p.pos)))).slice(0,6);
}
function directRecruit(name,id){
 const p=WORLD_BY_ID.get(id),club=CLUB_BY_NAME.get(name);
 if(!p||!club||!canManage(name)||p.retiredYear||p.academy||p.development?.loan||p.club===name||
    (!canTransfer()&&!freeAgent(p)))return;
 const needs=clubNeedDetails(name);
 const offer=aiTransferTerms(p,currentClubInfo(club),needs.find(n=>n.pos===p.pos)||needs[0]);
 if(p.client){
   if(!addOffer(offer))return toast("Kulüp bütçesi veya teklif sınırı aşılıyor.");
   S.inbox.unshift(`${name} yönetiminden ${p.name} için ajansa teklif geldi.`);
 }else{
   const source=S.clubAI[p.club];
   const surplus=!source||p.clubListed||roster(p.club).filter(q=>q.pos===p.pos&&q.ov>=p.ov-5).length>=3;
   if(!surplus&&!(p.releaseClause&&offer.fee>=p.releaseClause))return toast("Satıcı kulüp oyuncuyu bırakmak istemiyor.");
   if(!playerConsidersMove(p,offer))return toast("Oyuncu maaş, rol veya ülke şartları nedeniyle teklifi reddetti.");
   if(!moveBetweenClubs(p,offer))return toast("Kulüp bütçesi veya yabancı sınırı uygun değil.");
 }
 save();showManagement(name);
}
function facilityLabel(key){
 return {stadium:"Stadyum",training:"Antrenman merkezi",analysis:"Analiz merkezi",commercial:"Ticari merkez",medical:"Sağlık merkezi"}[key];
}
function directClubListing(name,id){
 const p=WORLD_BY_ID.get(id);
 if(!canManage(name)||!p||p.club!==name||!p.contract||p.development?.loan)return;
 p.clubListed=!p.clubListed;mark(p);save();showManagement(name);
}
function clubSponsor(name,mode){
 if(!canManage(name))return;
 if(S.sponsorContracts[name]?.until>calendarWeek())return toast("Mevcut kulüp sponsorluğu devam ediyor.");
 const offer=clubSponsorOffers(name).find(candidate=>candidate.mode===mode);
 if(!offer)return;
 S.sponsorContracts[name]={...offer,until:calendarWeek()+offer.term};
 save();showManagement(name);
}
function clubSponsorIncome(name){const contract=S.sponsorContracts[name];return contract?.until>calendarWeek()?contract.weekly:0}
function clubSponsorWin(name){const contract=S.sponsorContracts[name];return contract?.until>calendarWeek()?contract.win:0}
function showManagement(name){
 const state=S.clubAI[name];
 if(!state)return;
 const m=state.manager,rights=canManage(name),choice=(key,options,value)=>options.map(([id,label])=>
   `<button class="${id===value?"gold":"ghost"}" data-act="clubPolicy" data-club="${name}" data-key="${key}" data-mode="${id}">${label}</button>`).join("");
 const archive=S.seasonArchive.find(s=>s.clubFinance?.[name]),finance=archive?.clubFinance[name];
 const income=finance?finance.broadcast+finance.sponsor+finance.gate+finance.prize+finance.sales:0;
 const costs=finance?finance.wages+finance.purchases+finance.facilities:0;
 const sponsorship=S.sponsorContracts[name];
 modal(`<div class="card"><div class="name">${escapePlain(name)} · Kulüp yönetimi</div>
 <div class="sub">Pay %${stockPercent(name)} · %1 bedeli ${euro(clubShareValue(name))} · Kulüp kasası ${euro(state.cash)} · Destek ${m.support}/100</div>
 <div class="split">${[1,10,-1,-10].map(amount=>`<button class="ghost" data-act="tradeShares" data-club="${name}" data-amount="${amount}">${amount>0?"Al":"Sat"} %${Math.abs(amount)}</button>`).join("")}</div>
 <div class="sub">Çoğunluk hissesi veya seçimle yönetim yetkisi kazanılır.</div>
 ${m.members?`<button class="gold" data-act="clubGovernance" data-mode="election" data-club="${name}" ${m.election?"disabled":""}>Başkanlık seçimine gir</button>`:`<button class="ghost" data-act="clubGovernance" data-mode="member" data-club="${name}">Üye ol · €25.000</button>`}
 ${m.term>calendarWeek()?`<div class="sub">Seçim dönemi sonu ${weekLabel(m.term)}</div>`:""}
 </div>${electionContent(name)}${rights?`${boardAndStaffCard(name)}<div class="card"><div class="name">Sportif kararlar</div>
 <div class="split">${choice("target",[["title","Şampiyonluk"],["top-four","İlk 4"],["top-half","İlk yarı"]],m.target)}</div>
 <div class="split">${choice("formation",Object.keys(FORMATIONS).map(key=>[key,key]),m.formation)}</div>
 <div class="split">${choice("strategy",Object.entries(CLUB_STRATEGIES).map(([k,v])=>[k,v.label]),state.strategy)}</div>
 <div class="sub">Direktör transfer ağını güçlendirir. Tesis, sağlık ve analiz yatırımları maç hazırlığını etkiler.</div>
 ${Object.entries(OWNER_COST).map(([key,cost])=>`<button class="ghost" data-act="clubInvest" data-club="${name}" data-key="${key}" ${m.staff[key]?"disabled":""}>${OCCUPATIONS[key]} · ${m.staff[key]?"Atandı":euro(cost)}</button>`).join("")}
 ${m.staff.coordinator?`<button class="ghost" data-act="clubPolicy" data-key="facilities" data-club="${name}">Otomatik tesis · ${m.autoFacilities?"Açık":"Kapalı"}</button>`:""}
 </div><div class="card"><div class="name">Tesis bakımı</div>
 ${facilityRows(name)}</div>
 <div class="card"><div class="name">Kulüp sponsorluğu</div>
 ${clubSponsorCard(name,sponsorship)}</div>
 <div class="card"><div class="name">Transfer hedefleri</div>${clubRecruitment(name).map(p=>`<div class="row"><div class="sub">${p.name} · ${p.pos} · ${p.club} · GEN ${p.ov}</div><button class="ghost" data-act="directRecruit" data-club="${name}" data-id="${p.id}">Teklif ver</button></div>`).join("")||'<div class="sub">Bütçeye ve ihtiyaca uygun aday yok.</div>'}</div>
 <div class="card"><div class="name">Satış listesi</div>${roster(name,true).filter(p=>p.contract&&!p.development?.loan).sort((a,b)=>Number(Boolean(b.clubListed))-Number(Boolean(a.clubListed))||b.value-a.value).slice(0,12).map(p=>`<div class="row"><div class="sub">${p.name} · ${p.pos}</div><button class="ghost" data-act="listClubPlayer" data-club="${name}" data-id="${p.id}">${p.clubListed?"Listeden çek":"Satışa çıkar"}</button></div>`).join("")}</div>`:""}
 ${finance?`<div class="card"><div class="name">${archive.year} kâr / zarar</div><div class="sub">Gelir ${euro(income)} · Gider ${euro(costs)} · Net ${euro(income-costs)} · Kapanış kasası ${euro(finance.cash)}</div>
 <div class="sub">Yayın ${euro(finance.broadcast)} · Sponsor ${euro(finance.sponsor)} · Gişe ${euro(finance.gate)} · Prim ${euro(finance.prize)} · Transfer satışı ${euro(finance.sales)}</div>
 <div class="sub">Maaş ${euro(finance.wages)} · Bonservis ${euro(finance.purchases)} · Yatırım ${euro(finance.facilities)}</div></div>`:""}
 <button class="ghost" data-act="close">Kapat</button>`);
}
function sellerShare(p,o,seller){
 const prior=p.sellOn,cut=prior&&prior.club!==p.club&&prior.club!==o.club&&S.clubAI[prior.club]?
   Math.min(o.fee,Math.round(o.fee*prior.rate/100)):0;
 if(cut){
   S.clubAI[prior.club].cash+=cut;book(prior.club,"sales",cut);
   clubLog("Transfer payı",prior.club,`${p.name} sonraki satış payı · ${euro(cut)}.`,p.club);
 }
 if(seller){seller.cash+=o.fee-cut;book(p.club,"sales",o.fee-cut)}
 book(o.club,"purchases",o.fee);
 const rate=o.sellOn||0;
 p.sellOn=rate&&seller?{club:p.club,rate}:null;
 p.releaseClause=o.releaseClause||0;
 p.clubListed=false;
}
function sponsorCounter(id,mode){
 const s=S.sponsors.find(s=>s.id===id);
 const player=WORLD_BY_ID.get(s?.playerId);
 if(!s||!player?.client||!canSignSponsor(s)||s.counter||!["upfront","steady","performance"].includes(mode))return;
 if(ri(1,100)>Math.min(94,55+commercialBonus()+companyLevel("media")*3+player.fame*.25)){
   S.sponsors=S.sponsors.filter(row=>row!==s);save();return toast("Sponsor karşı teklifi geri çevirdi.");
 }
 s.counter=mode;
 if(mode==="upfront"){s.bonus=Math.round(s.bonus*1.22);s.weekly=Math.round(s.weekly*.85);s.weeks=Math.max(6,s.weeks-2)}
 if(mode==="steady"){s.bonus=Math.round(s.bonus*.68);s.weekly=Math.round(s.weekly*1.16);s.weeks+=5}
 if(mode==="performance"){s.bonus=Math.round(s.bonus*.65);s.target=6;s.performance=Math.round(s.bonus*.85);s.apps=0}
 save();toast("Sponsor karşı teklifi kabul etti.");
}
function sponsorPerformance(p,match){
 if(match.minutes<60||match.youth)return;
 for(const deal of S.sponsors){
   if(deal.playerId!==p.id||!deal.active||!deal.target||deal.performancePaid)continue;
   deal.apps=(deal.apps||0)+1;
   if(deal.apps<deal.target)continue;
   deal.performancePaid=true;
   S.money+=deal.performance;
   addNews("bonus",`${p.name} sponsor performans primi: ${euro(deal.performance)}.`,p);
 }
}

function nations(){
 return [...new Set([...LEAGUES.filter(l=>!D2_COUNTRY[l.name]).map(l=>l.name),...(S.customNations||[])])];
}
function nationContinent(nation){
 return S?.editor?.regions?.[nation]||editionRegions[nation]||WORLD_MARKETS[nation]||"Avrupa";
}
function federation(name){
 return S.federations[name]??={rep:65,budget:2800000,quota:28,hosting:0,coach:false};
}
function initNationalSeason(){
 const names=nations(),world=(S.year%4===2);
 S.nationalCup={year:S.year,format:"groups",competitions:prepareNationalGroups(names,world)};
 for(const name of names)federation(name);
}
const NATIONAL_WEEKS=[38,41,44,47,49,50];
function nationalSquad(nation,group){
 const shape=FORMATIONS["4-3-3"],pool=[...group].filter(p=>!p.injury&&!p.retiredYear);
 const state=federation(nation);
 const score=(p,pos)=>p.ov-positionPenalty(p,pos)+(seasonStat(p.id)[0]?Math.min(7,seasonStat(p.id)[0]/5):0)+(p.age<=22&&state.coach?2:0);
 return shape.flatMap(pos=>{
   if(!pool.length)return [];
   let index=0;
   for(let i=1;i<pool.length;i++)if(score(pool[i],pos)>score(pool[index],pos))index=i;
   return pool.splice(index,1);
 });
}
function chooseNationalHost(cup){
 const candidates=cup.teams.filter(n=>federation(n).hosting&&federation(n).budget>=500000);
 if(!candidates.length)return;
 candidates.sort((a,b)=>federation(b).rep-federation(a).rep);
 const name=candidates[0];
 const state=federation(name);
 state.budget-=500000;state.hosting=0;cup.host=name;
 S.inbox.unshift(`${name}, ${cup.name} ev sahipliğini kazandı.`);
}
function nationalWeek(){
 if(S.nationalCup?.format==="groups"){playManagedNationalWeek();return}
 if(S.week===36){
   for(const name of nations())federation(name).budget+=220000+federation(name).rep*2100;
   for(const cup of S.nationalCup.competitions)chooseNationalHost(cup);
 }
 if(!NATIONAL_WEEKS.includes(S.week))return;
 const groups=new Map(nations().map(n=>[n,[]]));
 for(const p of WORLD)if(!p.retiredYear&&(!p.realPlayer||p.nationality))groups.get(playerNation(p))?.push(p);
 for(const cup of S.nationalCup.competitions){
   const offset=cup.teams.length<=2&&cup.round===0?2:0;
   if(cup.winner||cup.teams.length<2||NATIONAL_WEEKS[cup.round+offset]!==S.week)continue;
   const {pairs,byes}=cupPairs(cup),winners=[];
   for(const [home,away] of pairs){
     const h=nationalSquad(home,groups.get(home)||[]),a=nationalSquad(away,groups.get(away)||[]);
     const key=`${S.year}|${cup.name}|${home}|${away}`,score=players=>players.reduce((n,p)=>n+p.ov,0)/11;
     const edge=Math.max(-1,Math.min(1,(score(h)-score(a))/20));
     const hg=fixtureGoals(1.5+edge+(cup.host===home?.25:0),key+"-h"),ag=fixtureGoals(1.4-edge+(cup.host===away?.25:0),key+"-a");
     const winner=hg===ag?(fixtureNoise(key+"-penalties")<.5?home:away):hg>ag?home:away;
     cup.history.push({home,away,homeGoals:hg,awayGoals:ag,winner,week:S.week});
     winners.push(winner);
     for(const [team,goals] of [[h,hg],[a,ag]]){
       for(const p of team){
         if(p.client&&!S.nationalStats[p.id])addNews("honours",`${p.name} ilk kez ${playerNation(p)} milli kadrosuna çağrıldı.`,p);
         const row=S.nationalStats[p.id]??=[0,0,0];row[0]++;row[1]+=90;
         if(p.client){
           p.fatigue=Math.min(100,(p.fatigue||0)+6);
           if(p.goal==="Milli Takım")p.trust=Math.min(100,p.trust+3);
           mark(p);
         }
       }
       for(let i=0;i<goals;i++){
         const scorer=deterministicPick(team.map(p=>({id:p.id,weight:["ST","RW","LW","AM"].includes(p.pos)?6:1})),key+"-g-"+i+"-"+team[0]?.id);
         if(scorer)S.nationalStats[scorer.id][2]++;
       }
     }
   }
   cup.teams=[...byes,...winners];cup.round++;
   if(cup.teams.length===1){
     cup.winner=cup.teams[0];
     const state=federation(cup.winner);
     state.rep=Math.min(100,state.rep+3);state.budget+=650000;
   }
 }
}
function federationDecision(nation,mode){
 if(!nations().includes(nation))return;
 const state=federation(nation);
 if(mode==="election"){
   if(S.rep<68||(!CLUBS.some(c=>canManage(c.name))&&S.rep<85))return toast("Federasyon seçimi için 68 itibar ve kulüp yönetim deneyimi gerekli.");
   S.federationOffice={nation,until:calendarWeek()+208};
 }else{
   if(S.federationOffice?.nation!==nation||S.federationOffice.until<=calendarWeek())return;
   if(mode==="host"){
     if(S.week>=35||state.budget<500000)return toast("Ev sahipliği başvuruları 35. haftada kapanır.");
     state.hosting=1;
   }else if(mode==="coach"){
     if(state.coach||state.budget<450000)return;
     state.budget-=450000;state.coach=true;
   }else if(/^quota-(8|12|16|28)$/.test(mode)){
     state.quota=Number(mode.slice(6));
   }else return;
 }
 save();renderExpansion();
}
function incomingNationAllowed(club,p){
 const country=countryOfLeague(divisionOfClub(club)?.name);
 const quota=S.federations?.[country]?.quota??28;
 if(playerNation(p)===country||quota===28)return true;
 return roster(club,true).filter(q=>q.id!==p.id&&playerNation(q)!==country).length<quota;
}
function recordYouthLeagues(){
 if(S.youthYear!==S.year){S.youthYear=S.year;S.youthScores={}}
 for(const league of divisionLeagues()){
   if(S.week-2>=leagueRounds(league).length)continue;
   const quality=club=>roster(club,true).filter(p=>p.age<=21).sort((a,b)=>b.ov-a.ov).slice(0,11).reduce((n,p)=>n+p.ov,0)/11;
   for(const fixture of roundFixtures(league,S.year,S.week,true)){
     const edge=Math.max(-.8,Math.min(.8,(quality(fixture.home)-quality(fixture.away))/25));
     S.youthScores[fixture.id]=[fixtureGoals(1.65+edge,fixture.id+"-home"),fixtureGoals(1.3-edge,fixture.id+"-away")];
   }
 }
}
function youthTable(league){
 const rows=league.teams.map(club=>({club,points:0,played:0,for:0,against:0}));
 for(let week=2;week<=Math.min(S.week,leagueRounds(league).length+1);week++){
   for(const f of roundFixtures(league,S.year,week,true)){
     if(!S.youthScores[f.id])continue;
     for(const [club,gf,ga] of [[f.home,f.homeGoals,f.awayGoals],[f.away,f.awayGoals,f.homeGoals]]){
       const row=rows.find(r=>r.club===club);
       row.played++;row.for+=gf;row.against+=ga;row.points+=gf>ga?3:gf===ga?1:0;
     }
   }
 }
 return rows.sort((a,b)=>b.points-a.points||(b.for-b.against)-(a.for-a.against)||a.club.localeCompare(b.club));
}
function addScoutAssignment(){
 const nation=$("scoutNation").value,pos=$("scoutPosition").value;
 if(!nations().includes(nation)||!(pos===""||EXT_POS.includes(pos)))return;
 const capacity=S.staff.scout?Math.min(12,4+Math.floor(cap()/30)):2,price=S.staff.scout?24000:32000;
 if(S.scoutAssignments.length>=capacity||S.money<price)return toast("Scout bütçesi veya görev kapasitesi yetersiz.");
 if(S.scoutAssignments.some(job=>job.nation===nation&&job.pos===pos))return toast("Bölge ve mevki için görev açık.");
 S.money-=price;S.scoutAssignments.push({nation,pos,due:calendarWeek()+3});
 save();toast("Scout bölgeye atandı.");
}
function processScoutAssignments(){
 const now=calendarWeek();
 for(const job of S.scoutAssignments.filter(row=>row.due<=now)){
   const matches=WORLD.filter(p=>!p.client&&!p.retiredYear&&p.age<=23&&playerNation(p)===job.nation&&(!job.pos||formationRoleMatches(p,job.pos)))
     .sort((a,b)=>b.pot+b.ov*.38-a.pot-a.ov*.38).slice(0,4);
   for(const p of matches){p.scouted=true;mark(p)}
   S.scoutReports.unshift({nation:job.nation,pos:job.pos,at:now,ids:matches.map(p=>p.id)});
   addNews("academy",`Scout raporu: ${job.nation} · ${job.pos||"tüm mevkiler"} · ${matches.length} genç aday.`);
   if(S.agencyAutomation.scout&&S.staff.scout&&S.money>=24000){job.due=now+4;S.money-=24000}
 }
 S.scoutAssignments=S.scoutAssignments.filter(job=>job.due>now);
 S.scoutReports=S.scoutReports.slice(0,15);
}
function planAutomaticTraining(){
 if(!S.agencyAutomation.training)return;
 for(const p of clients().filter(eligibleDevelopment)){
   const plan=ensureDevelopment(p);
   if(plan.manualUntil>calendarWeek())continue;
   plan.focus=p.injury||(p.fatigue||0)>52?"fitness":plan.loan?"match":"technical";
 }
}
function toggleAutomation(key){
 if(!["training","scout"].includes(key))return;
 if(key==="scout"&&!S.staff.scout)return toast("Otomatik Scout için Scout Şefi gerekir.");
 S.agencyAutomation[key]=!S.agencyAutomation[key];save();
}
function agendaRequiresDecision(){
 const now=calendarWeek();
 return S.offers.some(o=>!o.agreed&&o.expiresAt-now<=1)||clients().some(p=>
   p.demand||(p.clubRenewal?.expiresAt>now&&p.clubRenewal.expiresAt-now<=2)||
   (promiseActive(p)&&p.playingPromise.deadline-now<=2))||Boolean(S.worldEvent)||
   pendingElections().some(({name})=>S.clubAI[name].manager.election.at-now<=1);
}
async function fastWeeks(){
 if(simRunning)return;
 if(agendaRequiresDecision())return toast("Önce ajans gündemindeki bekleyen kararları değerlendir.");
 simRunning=true;
 document.querySelector('[data-act="nextWeek"]').disabled=true;
 try{
   let passed=0;
   for(;passed<4;passed++){
     if(!nextWeek())return;
     if(agendaRequiresDecision()){passed++;break}
     await new Promise(resolve=>setTimeout(resolve,0));
   }
   toast(`${passed} hafta ilerletildi${agendaRequiresDecision()?" · Karar bekleniyor":""}.`);
 }finally{simRunning=false;document.querySelector('[data-act="nextWeek"]').disabled=false}
}
function makePrediction(mode){
 if(!["home","draw","away"].includes(mode)||S.prediction?.at===calendarWeek()+1)return;
 const league=divisionLeagues().find(l=>l.name===S.home)||divisionLeagues()[0];
 const fixture=roundFixtures(league,S.year,S.week+1)[0];
 if(!fixture)return toast("Gelecek hafta tahmine açık maç yok.");
 S.prediction={id:fixture.id,league:league.name,at:calendarWeek()+1,mode};save();
}
function worldEvents(){
 if(S.prediction&&S.prediction.at<=calendarWeek()){
   const pick=S.prediction;
   const f=roundFixtures(divisionLeagues().find(l=>l.name===pick.league),S.year,S.week).find(row=>row.id===pick.id);
   const result=f&&(f.homeGoals===f.awayGoals?"draw":f.homeGoals>f.awayGoals?"home":"away");
   if(result===pick.mode){S.matchesPredicted++;S.rep=Math.min(100,S.rep+1)}
   S.inbox.unshift(result===pick.mode?"Maç tahmini tuttu. İtibar +1.":"Maç tahmini tutmadı.");
   S.prediction=null;
 }
 if(!S.worldEvent&&S.week%11===0)S.worldEvent={at:calendarWeek(),type:S.week%2?"workshop":"exhibition"};
}
function resolveWorldEvent(mode){
 if(!S.worldEvent||!["accept","skip"].includes(mode))return;
 if(mode==="accept"){
   if(S.money<28000)return toast("Etkinlik bütçesi yetersiz.");
   S.money-=28000;S.rep=Math.min(100,S.rep+2);
   S.inbox.unshift("Açık futbol etkinliği düzenlendi. İtibar +2.");
 }
 S.worldEvent=null;save();
}
function cleanEditorName(value,max){
 const name=value.trim();
 return name.length<=max&&/^[\p{L}\p{N} .’'_-]+$/u.test(name)?name:"";
}
function editNation(){
 const name=cleanEditorName($("customNation").value,36);
 if(!name||["__proto__","constructor","prototype"].includes(name)||nations().some(n=>n.toLocaleLowerCase("tr")===name.toLocaleLowerCase("tr"))||S.customNations.length>=16)return toast("Geçerli ve kullanılmayan bir ülke adı gerekli.");
 S.customNations.push(name);federation(name);$("customNation").value="";save();
}
function openPlayerEditor(id){
 const p=WORLD_BY_ID.get(id);
 if(!p||p.retiredYear)return;
 modal(`<div class="card"><div class="name">Oyuncu editörü</div>
 <label for="editName">Ad</label><input id="editName" type="text" maxlength="48">
 <label for="editNation">Vatandaşlık</label><select id="editNation">${nations().map(n=>`<option>${escapePlain(n)}</option>`).join("")}</select>
 <label for="editPrimary">Birinci mevki</label><select id="editPrimary">${EXT_POS.map(pos=>`<option>${pos}</option>`).join("")}</select>
 <label for="editSecondary">İkinci mevki</label><select id="editSecondary"><option value="">Varsayılan</option>${EXT_POS.map(pos=>`<option>${pos}</option>`).join("")}</select>
 <label for="editSkill">Genel güç</label><input id="editSkill" type="number" min="35" max="98">
 <label for="editPotential">Potansiyel</label><input id="editPotential" type="number" min="35" max="98">
 </div><button class="gold" data-act="savePlayerEditor" data-id="${id}">Değişiklikleri kaydet</button><button class="ghost" data-act="close">Kapat</button>`);
 $("editName").value=p.name;$("editNation").value=playerNation(p);$("editPrimary").value=p.pos;$("editSecondary").value=p.secondary||"";$("editSkill").value=p.ov;$("editPotential").value=p.pot;
}
function escapePlain(value){
 return String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
}
function savePlayerEditor(id){
 const p=WORLD_BY_ID.get(id),name=cleanEditorName($("editName").value,48),nation=$("editNation").value;
 const primary=$("editPrimary").value,secondary=$("editSecondary").value,skill=Number($("editSkill").value),pot=Number($("editPotential").value);
 if(!p||!name||!nations().includes(nation)||!EXT_POS.includes(primary)||(secondary&&(!EXT_POS.includes(secondary)||secondary===primary))||!Number.isInteger(skill)||skill<35||skill>98||!Number.isInteger(pot)||pot<skill||pot>98)return toast("Geçerli oyuncu verisi gir.");
 const previousReference=marketReferenceValue(p);
 p.name=name;p.nationality=nation;p.pos=primary;p.secondary=secondary;p.ov=skill;p.pot=pot;p.edited=true;
 repriceFromProfile(p,previousReference);
 mark(p);save();showPlayer(id);
}
async function cloudSave(mode){
 if(expansionBusy)return;
 const urlText=$("cloudUrl").value.trim();
 let url;
 try{url=new URL(urlText)}catch(e){return toast("Geçerli bir HTTPS kayıt adresi gir.")}
 if(url.protocol!=="https:"||url.username||url.password)return toast("HTTPS kayıt adresi gerekli; parolayı URL’ye yazma.");
 if(mode==="upload"&&S.phase!=="career")return;
 if(mode==="upload"&&!integrityCoreOK())return toast("Kayıt durduruldu. Önce son sağlam kariyeri aç.");
 const token=$("cloudToken").value.trim();
 const headers=token?{Authorization:"Bearer "+token}:{};
 expansionBusy=true;
 try{
   if(mode==="upload")headers["Content-Type"]="application/json";
   const response=await fetch(url,{method:mode==="upload"?"PUT":"GET",headers,
     body:mode==="upload"?encodeAutosave(S,true):undefined,credentials:"omit",redirect:"error",signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error("Cloud request failed");
   if(mode==="download"){
     const body=await response.text();
     if(body.length>AUTOSAVE_MAX_BYTES*2)throw Error("Cloud save too large");
     readCareer(body);
     $("saveText").value=bytesToBase64(new TextEncoder().encode(body));
     previewCareer("code");
   }else toast("Bulut kaydı gönderildi.");
 }catch(e){toast("Bulut kaydına erişilemedi. Adresi, erişim anahtarını ve sunucu izinlerini kontrol et.")}
 finally{expansionBusy=false}
}

function fillSelect(node,values,placeholder){
 if(!node)return;
 const selected=node.value;
 const all=placeholder==null?values:[["",placeholder],...values];
 const next=all.map(item=>Array.isArray(item)?item:[item,item]);
 if(node.options.length===next.length&&next.every(([value],index)=>node.options[index].value===value))return;
 node.replaceChildren(...next.map(([value,label])=>new Option(label,value)));
 if(next.some(([value])=>value===selected))node.value=selected;
}
function renderExpansion(){
 renderBulkAgency();homeElectionAlerts();
 const nationList=nations();
 fillSelect($("federationNation"),nationList);
 fillSelect($("scoutNation"),nationList);
 fillSelect($("scoutPosition"),EXT_POS,"Bütün mevkiler");
 if($("scout").classList.contains("active")){
   $("regionalReports").innerHTML=S.scoutAssignments.map(job=>`<div class="event">${escapePlain(job.nation)} · ${job.pos||"Tümü"} · ${weekLabel(job.due)}</div>`).join("")+
   S.scoutReports.slice(0,6).map(report=>`<details><summary>${escapePlain(report.nation)} · ${report.pos||"Tümü"} · ${weekLabel(report.at)}</summary>
    ${report.ids.map(id=>WORLD_BY_ID.get(id)).filter(Boolean).map(playerRow).join("")||'<div class="sub">Uygun aday bulunmadı.</div>'}</details>`).join("");
 }
 for(const key of ["training","scout"]){
   const button=document.querySelector(`[data-act="autoToggle"][data-key="${key}"]`);
   button.setAttribute("aria-pressed",String(S.agencyAutomation[key]));
   button.textContent=(key==="scout"?"Otomatik Scout":"Otomatik antrenman")+" · "+(S.agencyAutomation[key]?"Açık":"Kapalı");
 }
 const alert=$("worldEventAlert");
 alert.hidden=!S.worldEvent;
 if(!$("expansion").classList.contains("active"))return;
 fillSelect($("youthView"),divisionLeagues().map(l=>l.name));
 fillSelect($("editorLeague"),divisionLeagues().map(l=>l.name));
 fillSelect($("editorNation"),S.customNations);
 const division=divisionLeagues().find(l=>l.name===$("youthView").value)||divisionLeagues()[0];
 $("youthPanel").innerHTML=youthTable(division).map((row,index)=>`<div class="sub">${index+1}. ${row.club} · ${row.played} maç · ${row.points} puan · ${row.for-row.against} AV</div>`).join("");
 $("prestigePanel").innerHTML=divisionLeagues().map(league=>{
   const country=countryOfLeague(league.name);
   const chain=TIER_CHAINS[country];
   const tier=league.tier??(chain?chain.indexOf(league.name)+1:0);
   return `<div class="sub">${escapePlain(league.name)} · İtibar ${S.leaguePrestige[league.name]} · Kıta katsayısı ${coefficient(country).toFixed(2)}${tier?" · "+tier+". kademe":""}</div>`;
 }).join("");
 const name=$("federationNation").value||nationList[0],state=federation(name);
 const office=S.federationOffice?.nation===name&&S.federationOffice.until>calendarWeek();
 $("federationPanel").innerHTML=`<div class="sub">${escapePlain(name)} · İtibar ${state.rep} · Bütçe ${euro(state.budget)} · Yabancı sınırı ${state.quota===28?"Serbest":state.quota}</div>
 ${office?`<div class="sub">Başkanlık sonu ${weekLabel(S.federationOffice.until)}</div>
 <button class="ghost" data-act="federationDecision" data-mode="coach" ${state.coach?"disabled":""}>Milli antrenör altyapısı</button>
 <button class="ghost" data-act="federationDecision" data-mode="host" ${state.hosting?"disabled":""}>Turnuva ev sahipliğine başvur</button>
 <div class="split">${[8,12,16,28].map(n=>`<button class="ghost" data-act="federationDecision" data-mode="quota-${n}">${n===28?"Sınırı kaldır":n+" yabancı"}</button>`).join("")}</div>`:
 '<button class="gold" data-act="federationDecision" data-mode="election">Federasyon başkanlığına aday ol</button>'}`;
 $("nationalPanel").innerHTML=S.nationalCup.competitions.map(cup=>`<details open><summary>${cup.name}${cup.winner?" · Şampiyon "+escapePlain(cup.winner):""}</summary>
 ${cup.host?`<div class="sub">Ev sahibi ${escapePlain(cup.host)}</div>`:""}
 ${cup.format==="national"?`<div class="sub">${cup.winner?"Tamamlandı":cup.phase==="qualify"?"Eleme":cup.phase==="groups"?"Grup aşaması":"Eleme turları"}${cup.winner?"":" · "+tournamentWeek(cup)+". hafta"}</div>${groupSummary(cup)}`:""}
 ${cup.history.slice(-8).reverse().map(f=>`<div class="sub">${escapePlain(f.home)} ${f.homeGoals}–${f.awayGoals} ${escapePlain(f.away)}${f.homeGoals===f.awayGoals&&f.winner?" · Penaltılarla "+escapePlain(f.winner):""}</div>`).join("")||'<div class="sub">Milli maç programı yukarıda.</div>'}</details>`).join("")+
 S.nationalHistory.slice(0,5).map(row=>`<div class="sub">${row.year} · ${row.name} · ${escapePlain(row.winner)}</div>`).join("");
 const market=divisionLeagues().find(l=>l.name===S.home)||divisionLeagues()[0],game=roundFixtures(market,S.year,S.week+1)[0];
 $("eventPanel").innerHTML=(S.worldEvent?`<div class="event">Ajans etkinliği · €28.000 karşılığında açık futbol etkinliği ve +2 itibar.</div>
 <div class="split"><button class="gold" data-act="worldEvent" data-mode="accept">Düzenle</button><button class="ghost" data-act="worldEvent" data-mode="skip">Geç</button></div>`:"")+
 (game?`<div class="sub">Ücretsiz maç tahmini · ${game.home} — ${game.away} · Doğru sayısı ${S.matchesPredicted}</div>
 <div class="split">${[["home","Ev sahibi"],["draw","Beraberlik"],["away","Deplasman"]].map(([mode,label])=>`<button class="ghost" data-act="prediction" data-mode="${mode}" ${S.prediction?.at===calendarWeek()+1?"disabled":""}>${label}</button>`).join("")}</div>`:"<div class='sub'>Bu hafta tahmine açık maç yok.</div>");
}
function internationalPlayerCard(p){
 const row=S.nationalStats?.[p.id]||[0,0,0],history=p.scouted||p.client?salaryHistory(p):"";
 return `<div class="event info"><b>Vatandaşlık</b> · ${escapePlain(p.realPlayer&&!p.nationality?"Belirtilmemiş":playerNation(p))} · ${p.pos}${alternatePosition(p)?" / "+alternatePosition(p):""}
 <div class="sub">Milli takım · ${row[0]} maç · ${row[1]} dk · ${row[2]} gol</div>
 ${p.releaseClause?`<div class="sub">Serbest kalma bedeli ${euro(p.releaseClause)}</div>`:""}
 ${p.sellOn?`<div class="sub">Sonraki satış payı %${p.sellOn.rate} · ${p.sellOn.club}</div>`:""}
 ${history?`<details><summary>Yıllık maaş geçmişi</summary>${history}</details>`:""}
 ${retirementCard(p)}
 ${p.retiredYear?"":`<button class="ghost" data-act="editPlayer" data-id="${p.id}">Oyuncu editörü</button>`}</div>`;
}
const EN_LABELS={
 "Menü":"Menu","Hızlı erişim":"Quick access","Haberler":"News","Haftalık net":"Weekly net","Kasa":"Cash",
 "Ligler":"Leagues","Ligler ve kupalar":"Leagues and cups","Kulüpler":"Clubs","Yatırımlar":"Investments",
 "Kayıt ve ayarlar":"Saves and settings","Kayıtlar ve ödüller":"Records and awards","Ajans gündemi ve otomasyon":"Agency agenda and automation",
 "Ajansını kur":"Set up your agency","Gelir ve giderler":"Income and expenses","Hisseler ve şirketler":"Shares and companies",
 "Oyuncu keşfet":"Find players","Oyuncu menajerliği":"Football agency",
 "Ajans":"Agency","Görevler":"Objectives","Sezon":"Season","Oyuncularım":"My players","Teklifler":"Offers","Personel":"Staff",
 "Finans":"Finance","Yatırım":"Investments","Kayıtlar":"Records","İlişkiler":"Relations","Akademi":"Academy","Dünya":"World",
 "Takımlar":"Clubs","Kayıt":"Save","Kutu":"Inbox","Yönetim":"Management","Yeni kariyer":"New career","Haftayı ilerlet":"Advance week",
 "Hızlı ilerlet":"Fast forward","Kapat":"Close","Kabul et":"Accept","Reddet":"Reject","Oyuncu":"Player","Lig":"League","Kupa":"Cup",
 "Yıl":"Year","Ad":"Name","Vatandaşlık":"Nationality","İkinci mevki":"Secondary position","Genel güç":"Overall rating",
 "Ajans gündemi":"Agency agenda","Sözleşmeler":"Contracts","Vaatler":"Promises","Son Scout raporları":"Latest scouting reports",
 "Sonraki hafta":"Next week","Gelecek hafta":"Next week","Bu haftanın sonuçları":"This week’s results",
 "Yerel ve milli turnuvalar":"Domestic and international tournaments","Kupalar":"Cups","Sezon arşivi":"Season archive",
 "Lig fikstürü ve puan durumu":"League fixtures and table","Lig itibarı":"League reputation","Kulüp yönetimi":"Club management",
 "Scout ağı":"Scouting network","Milli takımlar ve federasyon":"National teams and federation","Ülke editörü":"Country editor",
 "U21 ligleri":"U21 leagues","Otomasyon":"Automation","Etkinlikler ve tahmin":"Events and predictions",
 "Bölgeye Scout ata · 3 hafta":"Assign scout · 3 weeks","Maç önizlemelerini hazırla":"Prepare match previews",
 "Ara":"Search","Kayıt yönetimi":"Save management","Kaydı dışa aktar":"Export save","Kayıt kodunu önizle":"Preview save code",
 "Yedeği önizle":"Preview backup","Önizlenen kaydı yükle":"Load previewed save","Bulut kayıt":"Cloud save",
 "Buluta gönder":"Upload","Buluttan önizle":"Preview cloud save","Kayıt kodu veya yedek aç":"Open save code or backup",
 "Başlangıca dön":"Back to start","Değişiklikleri kaydet":"Save changes","Oyuncu editörü":"Player editor",
 "Yeni ülke ekle":"Add country","Federasyon başkanlığına aday ol":"Run for federation president",
 "Gelişim planı":"Development plan","Kulüplere pazarla":"Market player","Oyuncuyla konuş":"Talk to player",
 "Pazarlık yap":"Negotiate","Teklifleri kontrol et":"Check offers","Yenilemeyi kabul et":"Accept renewal",
 "İlk 11":"Starting XI","Yedek":"Bench","Rotasyon":"Rotation","İlk yarı":"Top half","Şampiyonluk":"Title",
 "Al":"Buy","Sat":"Sell","Düzenle":"Organize","Geç":"Skip","Hepsi":"All","Varsayılan":"Default"
};
function localizeInterface(){
 document.documentElement.lang=preferenceLocale;
 document.documentElement.dir=preferenceLocale==="ar"?"rtl":"ltr";
 if(preferenceLocale==="tr")return;
 const core=CORE_TRANSLATIONS[preferenceLocale],extended=preferenceLocale==="en"?EN_LABELS:{};
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
   if(node.parentElement?.closest("script,textarea,input"))continue;
   const key=node.textContent.trim();
   const label=Object.hasOwn(core,key)?core[key]:Object.hasOwn(extended,key)?extended[key]:null;
   if(label&&label!==key)node.textContent=node.textContent.replace(key,label);
 }
}
function setInterfaceLocale(){
 const next=$("localeChoice").value;
 if(!Object.hasOwn(INTERFACE_LOCALES,next))return;
 if(next===preferenceLocale)return;
 try{localStorage.setItem(EXPANSION_KEY,next);location.reload()}catch(e){toast("Dil ayarı kaydedilemedi.")}
}
function expansionAction(el){
 const {act:action,club,mode,key,amount}=el.dataset,id=Number(el.dataset.id);
 switch(action){
   case "openManagement":showManagement(club);break;
   case "tradeShares":tradeClubShares(club,Number(amount));break;
   case "clubGovernance":governance(club,mode);break;
   case "clubPolicy":setClubPolicy(club,key,mode);break;
   case "clubInvest":clubInvestment(club,key);break;
   case "clubSponsor":clubSponsor(club,mode);break;
   case "listClubPlayer":directClubListing(club,id);break;
   case "directRecruit":directRecruit(club,id);break;
   case "sponsorCounter":sponsorCounter(id,mode);break;
   case "newScoutJob":addScoutAssignment();break;
   case "autoToggle":toggleAutomation(key);break;
   case "fastWeeks":fastWeeks();break;
   case "federationDecision":federationDecision($("federationNation").value,mode);break;
   case "prediction":makePrediction(mode);break;
   case "worldEvent":resolveWorldEvent(mode);break;
   case "editNation":editNation();break;
   case "editPlayer":openPlayerEditor(id);break;
   case "savePlayerEditor":savePlayerEditor(id);break;
   case "cloudSave":cloudSave(mode);break;
   default:return false;
 }
 localizeInterface();return true;
}
