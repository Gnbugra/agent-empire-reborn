// Board decisions, larger agencies, world editing and the built-in save service.
const CLUB_TERMS={director:14500,coach:12000,scout:8500,coordinator:10000};
const CLUB_GOALS={"top-half":"İlk yarı","top-four":"İlk 4",title:"Şampiyonluk"};
const CLUB_CAMPAIGN_FEE=90000;
const CLUB_ELECTION_WEEKS=4;
const CLOUD_SLOT_PATTERN=/^[a-f0-9]{20}\.[A-Za-z0-9_-]{32}$/;
let slotRevision=null,slotKey="",integratedCloudReady=false;
let bulkRosterPage=0;
const pickedClients=new Set();

function prepareManagement(){
 S.agencyGroups??={};S.delegatedWork??=[];S.nextGroupId??=1;S.editor??={clubs:{},leagues:{},regions:{}};
 for(const club of CLUBS){
   const m=S.clubAI[club.name].manager;
   m.staff??={};
   for(const [role,value] of Object.entries(m.staff)){
     if(value===true&&CLUB_TERMS[role]){
       m.staff[role]={until:calendarWeek()+52,wage:0,legacy:true};
     }
   }
 }
}
function boardPlan(club){
 const state=S.clubAI[club],m=state?.manager;
 if(!m)return null;
 if(m.board?.year===S.year)return m.board;
 const scale=m.target==="title"?.70:m.target==="top-four"?.62:.53;
 const cash=Math.max(0,state.cash-clubReserves(club).cash);
 m.board={year:S.year,transfers:Math.round(cash*scale),facilities:Math.round(cash*.25),wages:state.targetWages||state.wageLimit};
 return m.board;
}
function boardRemaining(club,account){
 if(!canManage(club))return Infinity;
 const state=S.clubAI[club],board=boardPlan(club);
 const pending=account==="purchases"?S.offers.filter(o=>o.agreed&&o.club===club).reduce((sum,o)=>sum+o.fee,0):0;
 return Math.max(0,account==="purchases"?board.transfers-state.books.purchases-pending:board.facilities-state.books.facilities);
}
function boardDecision(club,mode){
 if(!canManage(club))return;
 const state=S.clubAI[club],board=boardPlan(club);
 const amount=500000;
 if(mode==="facilities"&&boardRemaining(club,"purchases")>=amount){
   board.transfers-=amount;board.facilities+=amount;
 }else if(mode==="transfers"&&boardRemaining(club,"facilities")>=amount){
   board.facilities-=amount;board.transfers+=amount;
 }else return toast("Kurul bütçesinde aktarılabilir ödenek yetersiz.");
 save();showManagement(club);
}
function registerElection(club){
 const m=S.clubAI[club].manager;
 if(m.election||m.term>calendarWeek()||m.nextElection>calendarWeek()||!m.members||S.rep<55||getRelation(club)<65)return false;
 const at=calendarWeek()+CLUB_ELECTION_WEEKS;
 const names=["Deniz Aksoy","Mert Kaya","Ece Aslan","Emir Arslan","Lara Işık","Arda Demir"];
 const i=Math.floor(fixtureNoise(club+"|"+at)*names.length);
 const opponent=(label,offset)=>({name:names[(i+offset)%names.length],policy:label,
   support:54+Math.round(fixtureNoise(club+"|"+at+"|"+offset)*13)});
 m.election={at,pledge:"top-half",campaign:0,rivals:[opponent("Mali denge",0),opponent("Altyapı yatırımı",2)]};
 return true;
}
function electionAction(club,mode){
 const m=S.clubAI[club]?.manager,election=m?.election;
 if(!election||election.at<=calendarWeek())return;
 if(mode==="campaign"){
   if(election.campaign>=3||S.money<CLUB_CAMPAIGN_FEE)return;
   S.money-=CLUB_CAMPAIGN_FEE;election.campaign++;
 }else if(Object.hasOwn(CLUB_GOALS,mode))election.pledge=mode;
 else return;
 save();showManagement(club);
}
function settleElections(){
 for(const {name} of CLUBS){
   const m=S.clubAI[name].manager,e=m.election;
   if(!e||e.at>calendarWeek())continue;
   const plan=e.pledge==="title"?(S.clubAI[name].cash>10000000?5:-8):e.pledge==="top-four"?3:0;
   const score=23+S.rep*.23+getRelation(name)*.20+m.support*.13+e.campaign*5+plan;
   const all=[{name:S.manager,support:score,player:true},...e.rivals];
   let total=0;
   for(const item of all){
     item.score=Math.exp(item.support/12);
     total+=item.score;
   }
   const votes=all.sort((a,b)=>b.score-a.score).map(item=>({name:item.name,player:!!item.player,pct:Math.round(item.score/total*1000)/10}));
   m.lastElection={at:e.at,votes};
   m.election=null;m.nextElection=calendarWeek()+26;
   if(votes[0].player){
     m.term=calendarWeek()+ELECTION_TERM;m.target=e.pledge;m.support=Math.max(55,m.support);
     m.board=null;
     S.inbox.unshift(`${name} seçiminde %${votes[0].pct} oyla başkan seçildin.`);
   }else S.inbox.unshift(`${name} seçimini ${votes[0].name} %${votes[0].pct} oyla kazandı.`);
 }
}
function electionContent(club){
 const m=S.clubAI[club].manager,e=m.election,last=m.lastElection;
 return (e?`<div class="card"><div class="name">Başkanlık kampanyası · ${weekLabel(e.at)}</div>
 <div class="sub">${e.rivals.map(r=>`${r.name} · ${r.policy}`).join(" • ")}</div>
 <div class="split">${Object.entries(CLUB_GOALS).map(([mode,label])=>`<button class="${mode===e.pledge?"gold":"ghost"}" data-act="electionPlan" data-mode="${mode}" data-club="${club}">${label}</button>`).join("")}</div>
 <button class="ghost" data-act="electionPlan" data-mode="campaign" data-club="${club}" ${e.campaign>=3?"disabled":""}>Üye toplantısı · ${euro(CLUB_CAMPAIGN_FEE)} · ${e.campaign}/3</button></div>`:"")+
 (last?`<div class="sub">Son seçim · ${last.votes.map(v=>`${escapePlain(v.name)} %${v.pct}`).join(" · ")}</div>`:"");
}
function clubStaffPayroll(club){
 return Object.values(S.clubAI?.[club]?.manager?.staff||{}).reduce((sum,entry)=>sum+(entry?.wage||0),0);
}
function removeClubStaff(club,role,mode){
 const state=S.clubAI[club],term=state?.manager.staff[role];
 if(!canManage(club)||!term)return;
 if(mode==="renew"){
   const remaining=term.until-calendarWeek();
   if(remaining>12)return toast("Yenileme son 12 haftada açılır.");
   const wage=CLUB_TERMS[role];
   if(!clubCanFund(club,0,Math.max(0,wage-term.wage)))return toast("Maaş ödeneği yetersiz.");
   term.until=calendarWeek()+104;term.wage=wage;
 }else if(mode==="dismiss"){
   const severance=Math.min(12,Math.max(0,term.until-calendarWeek()))*(term.wage||0);
   if(!clubCanFund(club,severance,0)||boardRemaining(club,"facilities")<severance)return toast("Tazminat için bütçe yetersiz.");
   state.cash-=severance;book(club,"facilities",severance);
   delete state.manager.staff[role];
   if(role==="director")state.manager.delegation=null;
 }else return;
 save();showManagement(club);
}
function maintainClubStaff(){
 for(const {name} of CLUBS){
   const m=S.clubAI[name].manager;
   for(const [role,term] of Object.entries(m.staff)){
     if(!term?.until||term.until>calendarWeek())continue;
     delete m.staff[role];
     if(role==="director")m.delegation=null;
     if(canManage(name))S.inbox.unshift(`${name}: ${OCCUPATIONS[role]} sözleşmesi sona erdi.`);
   }
 }
}
function directorDecision(club,mode){
 const state=S.clubAI[club];
 if(!canManage(club)||!state.manager.staff.director)return;
 if(mode==="pause"){
   state.manager.delegation={mode:"pause"};
 }else if(Object.hasOwn(CLUB_STRATEGIES,mode)){
   state.manager.delegation={mode};state.strategy=mode;
 }else return;
 save();showManagement(club);
}
function boardAndStaffCard(club){
 const state=S.clubAI[club],m=state.manager,board=boardPlan(club);
 return `<div class="card"><div class="name">Yönetim kurulu bütçesi</div>
 <div class="sub">Transfer ${euro(boardRemaining(club,"purchases"))} / ${euro(board.transfers)} · Tesis ve personel ${euro(boardRemaining(club,"facilities"))} / ${euro(board.facilities)} · Haftalık maaş hedefi ${euro(board.wages)}</div>
 <div class="split"><button class="ghost" data-act="boardBudget" data-club="${club}" data-mode="facilities">€500.000 → tesis</button><button class="ghost" data-act="boardBudget" data-club="${club}" data-mode="transfers">€500.000 → transfer</button></div>
 <div class="name">Personel sözleşmeleri</div>
 ${Object.entries(m.staff).map(([role,term])=>`<div class="row"><div class="sub">${OCCUPATIONS[role]} · ${euro(term.wage)}/hafta · ${weekLabel(term.until)}</div>
 <div><button class="ghost" data-act="staffContract" data-club="${club}" data-key="${role}" data-mode="renew" ${term.until-calendarWeek()>12?"disabled":""}>Yenile</button>
 <button class="ghost" data-act="staffContract" data-club="${club}" data-key="${role}" data-mode="dismiss">Görevden al</button></div></div>`).join("")||'<div class="sub">Henüz personel sözleşmesi yok.</div>'}
 ${m.staff.director?`<div class="name">Sportif direktörün görevi</div><div class="split">${Object.entries(CLUB_STRATEGIES).map(([mode,strategy])=>`<button class="${m.delegation?.mode===mode?"gold":"ghost"}" data-act="directorTask" data-club="${club}" data-mode="${mode}">${strategy.label}</button>`).join("")}
 <button class="${m.delegation?.mode==="pause"?"gold":"ghost"}" data-act="directorTask" data-club="${club}" data-mode="pause">Otomatik alımı durdur</button></div>`:""}</div>`;
}
function renderBulkAgency(){
 const filter=$("bulkGroup"),name=$("bulkGroupName");
 if(!filter||!$("clients").classList.contains("active"))return;
 fillSelect(filter,Object.entries(S.agencyGroups),"Tüm oyuncular");
 const members=clients().filter(p=>!filter.value||String(p.agencyGroup||0)===filter.value).sort((a,b)=>a.name.localeCompare(b.name));
 const size=20;
 bulkRosterPage=Math.max(0,Math.min(bulkRosterPage,Math.ceil(members.length/size)-1));
 const batch=members.slice(bulkRosterPage*size,(bulkRosterPage+1)*size);
 $("bulkRoster").innerHTML=batch.map(p=>`<label class="row bulk-player"><span>${escapePlain(p.name)} · ${p.pos} · ${p.age} · ${escapePlain(S.agencyGroups[p.agencyGroup]||"Grupsuz")}</span>
 <input type="checkbox" data-bulk-id="${p.id}" ${pickedClients.has(p.id)?"checked":""}></label>`).join("")||'<div class="sub">Bu grupta oyuncu yok.</div>';
 fillSelect($("bulkDestination"),Object.entries(S.agencyGroups),"Grupsuz");
 const tasks=S.delegatedWork.map(task=>`<div class="sub">${task.kind==="training"?"Antrenman planı":"Toplu rapor"} · ${task.ids.length} oyuncu · ${weekLabel(task.at)}</div>`).join("");
 $("bulkStatus").innerHTML=`<div class="sub">${pickedClients.size} seçili · Sayfa ${bulkRosterPage+1}/${Math.max(1,Math.ceil(members.length/size))}</div>${tasks}`;
 name.maxLength=28;
}
function addAgencyGroup(){
 const name=cleanEditorName($("bulkGroupName").value,28);
 if(!name||Object.keys(S.agencyGroups).length>=16||Object.values(S.agencyGroups).includes(name))return toast("Yeni ve geçerli bir grup adı gir.");
 S.agencyGroups[S.nextGroupId++]=name;
 $("bulkGroupName").value="";
 save();
}
function bulkAgencyAction(mode){
 const players=clients().filter(p=>pickedClients.has(p.id));
 if(!players.length)return toast("Önce oyuncuları seç.");
 if(mode==="group"){
   const group=Number($("bulkDestination").value)||0;
   if(group&&!S.agencyGroups[group])return;
   for(const p of players){p.agencyGroup=group;mark(p)}
 }else if(mode==="training"||mode==="report"){
   if(mode==="training"&&!S.staff.coach||mode==="report"&&!S.staff.scout)return toast("Bu işlem için gelişim koçu veya Scout Şefi gerekir.");
   const focus=$("bulkFocus").value;
   if(mode==="training"&&!Object.hasOwn(TRAINING_FOCUS,focus))return;
   const eligible=mode==="training"?players.filter(eligibleDevelopment):players;
   const unit=mode==="training"?1800:2500,cost=unit*eligible.length;
   if(!eligible.length||S.money<cost||S.delegatedWork.length>=6)return toast("Görev kapasitesi, uygun oyuncu veya bütçe yetersiz.");
   S.money-=cost;
   S.delegatedWork.push({kind:mode,focus,ids:eligible.map(p=>p.id),at:calendarWeek()+1});
 }else return;
 pickedClients.clear();save();toast("Toplu işlem kaydedildi.");
}
function processAgencyWork(){
 const week=calendarWeek();
 for(const task of S.delegatedWork.filter(t=>t.at<=week)){
   const players=task.ids.map(id=>WORLD_BY_ID.get(id)).filter(p=>p?.client);
   for(const p of players){
     if(task.kind==="training"){const plan=ensureDevelopment(p);plan.focus=task.focus;plan.manualUntil=week+4}
     else p.scouted=true;
     mark(p);
   }
   if(task.kind==="report"){
     for(let i=0;i<players.length;i+=4)S.scoutReports.unshift({nation:"Ajans portföyü",pos:"",at:week,ids:players.slice(i,i+4).map(p=>p.id)});
   }
   S.inbox.unshift(`Ajans personeli ${players.length} oyuncu için ${task.kind==="training"?"antrenman planı":"Scout raporu"} hazırladı.`);
 }
 S.delegatedWork=S.delegatedWork.filter(task=>task.at>week);
 S.scoutReports=S.scoutReports.slice(0,15);
}
function editorClubLabel(club){return S.editor?.clubs?.[club]?.label||club}
function editWorld(type){
 const key=$(type==="club"?"editorClub":"editorLeague").value;
 if(type==="club"){
   if(!CLUB_BY_NAME.has(key))return;
   const label=cleanEditorName($("editorClubName").value,40);
   if(!label)return toast("Geçerli bir kulüp adı gir.");
   S.editor.clubs[key]={label};standingsCache=null;
 }else if(type==="league"){
   if(!divisionLeagues().some(l=>l.name===key))return;
   const reputation=Number($("editorReputation").value);
   if(!Number.isInteger(reputation)||reputation<35||reputation>98)return toast("Lig itibarı 35–98 olmalı.");
   S.leaguePrestige[key]=reputation;
   S.editor.leagues[key]=reputation;
 }else if(type==="region"){
   const nation=$("editorNation").value,region=$("editorRegion").value;
   if(!S.customNations.includes(nation)||!MARKET_REGIONS.includes(region))return;
   S.editor.regions[nation]=region;
 }else return;
 save();toast("Dünya verisi kaydedildi.");
}
async function checkIntegratedCloud(){
 const button=$("slotCreate");
 try{
   const response=await fetch("/api/cloud/status",{cache:"no-store",credentials:"same-origin",signal:AbortSignal.timeout(4000)});
   integratedCloudReady=response.ok&&(await response.json()).available===true;
 }catch(e){integratedCloudReady=false}
 button.disabled=!integratedCloudReady;
 $("slotDownload").disabled=!integratedCloudReady;
 $("slotUpload").disabled=!integratedCloudReady;
 $("slotStatus").textContent=integratedCloudReady?"Aynı cihaz koduyla kayıtlarını başka cihazdan açabilirsin.":"Bu yayın adresi kayıt sunucusuna bağlı değil. HTTPS dosya kaydı ve yerel yedek kullanılabilir.";
}
async function integratedCloud(mode){
 if(!integratedCloudReady||expansionBusy)return;
 const input=$("slotCode"),code=input.value.trim();
 if(mode!=="create"&&!CLOUD_SLOT_PATTERN.test(code))return toast("Geçerli bir cihaz kodu gir.");
 if(mode==="upload"&&S.phase!=="career")return;
 expansionBusy=true;
 const request=(path,options={})=>fetch(path,{credentials:"same-origin",redirect:"error",signal:AbortSignal.timeout(12000),...options});
 try{
   if(mode==="create"){
     const response=await request("/api/cloud/slots",{method:"POST"});
     if(!response.ok)throw Error("slot unavailable");
     const row=await response.json();
     input.value=row.code;slotRevision=response.headers.get("ETag");slotKey=row.code;
     $("slotStatus").textContent="Cihaz kodu oluşturuldu. Kaydı gönderip kodu diğer cihazda kullanabilirsin.";
     return;
   }
   const headers={Authorization:"Bearer "+code};
   if(mode==="download"){
     const response=await request("/api/cloud/save",{headers});
     if(response.status===404){
       slotRevision=response.headers.get("ETag");slotKey=code;
       return toast("Bu bulut yuvası boş.");
     }
     if(!response.ok)throw Error("fetch failed");
     const raw=await response.text();readCareer(raw);
     slotRevision=response.headers.get("ETag");slotKey=code;
     $("saveText").value=bytesToBase64(new TextEncoder().encode(expandAutosave(raw)));
     previewCareer("code");
     $("slotStatus").textContent="Uzak kayıt önizlemeye alındı.";
     return;
   }
   if(slotKey!==code||!slotRevision)return toast("Göndermeden önce bu cihaz kodundaki kaydı önizle.");
   headers["If-Match"]=slotRevision;headers["Content-Type"]="application/json";
   const response=await request("/api/cloud/save",{method:"PUT",headers,body:encodeAutosave(S)});
   if(response.status===409)return toast("Başka cihaz yeni kayıt yazdı. Güncel kaydı önizle.");
   if(!response.ok)throw Error("upload failed");
   slotRevision=response.headers.get("ETag");
   $("slotStatus").textContent="Bulut kaydı güncellendi.";
 }catch(e){toast("Bulut kaydı işlenemedi. Bağlantıyı ve cihaz kodunu kontrol et.")}
 finally{expansionBusy=false}
}
function pendingElections(){
 return CLUBS.filter(({name})=>S.clubAI[name].manager.election);
}
function homeElectionAlerts(){
 if(!$("home").classList.contains("active"))return;
 $("electionAlerts").innerHTML=pendingElections().map(({name})=>
   `<button class="ghost" data-act="openManagement" data-club="${name}">${escapePlain(editorClubLabel(name))} seçimi · ${weekLabel(S.clubAI[name].manager.election.at)}</button>`).join("");
}
function managementAction(el){
 const {act:action,club,key,mode}=el.dataset;
 switch(action){
   case "electionPlan":electionAction(club,mode);break;
   case "boardBudget":boardDecision(club,mode);break;
   case "staffContract":removeClubStaff(club,key,mode);break;
   case "directorTask":directorDecision(club,mode);break;
   case "agencyGroup":addAgencyGroup();break;
   case "bulkAction":bulkAgencyAction(mode);break;
   case "bulkPage":bulkRosterPage+=Number(mode);renderBulkAgency();break;
   case "bulkSelect":
     for(const input of $("bulkRoster").querySelectorAll("[data-bulk-id]")){
       if(mode==="clear")pickedClients.delete(Number(input.dataset.bulkId));
       else pickedClients.add(Number(input.dataset.bulkId));
     }
     renderBulkAgency();break;
   case "worldEditor":editWorld(mode);break;
   case "integratedCloud":integratedCloud(mode);break;
   case "slotVisibility":$("slotCode").type=$("slotCode").type==="password"?"text":"password";break;
   default:return false;
 }
 localizeInterface();return true;
}

const CLUB_PHASE_WEEKS={qualify:7,groups:[11,18,26],quarter:32,semi:39,final:46};
const NATIONAL_PHASE_WEEKS={qualify:34,groups:[38,41,44],quarter:46,semi:48,final:51};
function tournamentTeamCount(size){
 if(size>=12)return 12;
 if(size>=8)return 8;
 if(size>=4)return 4;
 return 2;
}
function plannedTournament(name,league,participants,kind){
 const teams=[...new Set(participants)],target=tournamentTeamCount(teams.length);
 const roundCount=Math.max(0,Math.ceil(Math.log2(teams.length/target)));
 const lastQualifier=kind==="national"?NATIONAL_PHASE_WEEKS.qualify:CLUB_PHASE_WEEKS.qualify;
 const cup={name,league,format:kind,teams,seed:[],qualifiers:[],phase:"qualify",round:0,history:[],groups:[],host:null,winner:null,
   target,qualifyingAt:lastQualifier-Math.max(0,roundCount-1)*2};
 arrangeQualifiers(cup,teams);
 return cup;
}
function arrangeQualifiers(cup,teams){
 if(teams.length<=cup.target){seedCupGroups(cup,teams);return}
 const matches=Math.min(teams.length-cup.target,Math.floor(teams.length/2));
 cup.seed=teams.slice(0,-matches*2);
 cup.qualifiers=teams.slice(-matches*2);
 cup.teams=teams;
}
function seedCupGroups(cup,entrants){
 cup.teams=entrants;
 const count=entrants.length>=12?4:entrants.length>=8?2:entrants.length>=4?1:0;
 if(!count){
   cup.groups=[];cup.phase="final";cup.round=0;return;
 }
 const groups=Array.from({length:count},()=>[]);
 entrants.forEach((team,index)=>groups[index%count].push(team));
 cup.groups=groups;cup.phase="groups";cup.round=0;
}
function groupRound(group,round){
 const list=[...group];
 if(list.length%2)list.push(null);
 if(round>=list.length-1)return [];
 for(let i=0;i<round;i++)list.splice(1,0,list.pop());
 const pairs=[];
 for(let i=0;i<list.length/2;i++){
   const away=list[list.length-1-i],home=list[i];
   if(home&&away)pairs.push(round%2?[away,home]:[home,away]);
 }
 return pairs;
}
function tournamentPairs(cup){
 if(cup.phase==="groups")return cup.groups.flatMap(group=>groupRound(group,cup.round));
 const pool=cup.phase==="qualify"?cup.qualifiers:cup.teams;
 return pool.slice(0,Math.floor(pool.length/2)).map((name,index)=>[name,pool[pool.length-1-index]]);
}
function tournamentWeek(cup){
 const weeks=cup.format==="national"?NATIONAL_PHASE_WEEKS:CLUB_PHASE_WEEKS;
 return cup.phase==="qualify"&&cup.qualifyingAt!==undefined?cup.qualifyingAt:cup.phase==="groups"?weeks.groups[cup.round]:weeks[cup.phase];
}
function tournamentGroupTable(cup,group){
 const table=new Map(group.map(team=>[team,{team,p:0,pts:0,for:0,against:0}]));
 for(const fixture of cup.history.filter(f=>f.phase==="groups"&&table.has(f.home)&&table.has(f.away))){
   for(const [side,gf,ga] of [[fixture.home,fixture.homeGoals,fixture.awayGoals],[fixture.away,fixture.awayGoals,fixture.homeGoals]]){
     const row=table.get(side);
     row.p++;row.pts+=gf>ga?3:gf===ga?1:0;row.for+=gf;row.against+=ga;
   }
 }
 return [...table.values()].sort((a,b)=>b.pts-a.pts||(b.for-b.against)-(a.for-a.against)||b.for-a.for||a.team.localeCompare(b.team));
}
function advanceTournament(cup,winners){
 if(cup.phase==="qualify"){
   const teams=[...cup.seed,...winners];
   if(cup.target){cup.qualifyingAt+=2;arrangeQualifiers(cup,teams)}
   else seedCupGroups(cup,teams);
   return;
 }
 if(cup.phase==="groups"){
   if(++cup.round<3)return;
   const tables=cup.groups.map(group=>tournamentGroupTable(cup,group));
   cup.teams=[...tables.map(t=>t[0].team),...tables.map(t=>t[1].team).reverse()];
   cup.phase=cup.teams.length>=8?"quarter":cup.teams.length>=4?"semi":"final";
   cup.round=0;return;
 }
 cup.teams=winners;
 if(winners.length===1){cup.winner=winners[0];cup.phase="complete";return}
 cup.phase=winners.length===2?"final":"semi";
}
function groupSummary(cup){
 if(!cup?.groups?.length)return "";
 return cup.groups.map((group,index)=>`<details><summary>Grup ${String.fromCharCode(65+index)}</summary>${tournamentGroupTable(cup,group).map(row=>
   `<div class="sub">${escapePlain(editorClubLabel(row.team))} · ${row.p} maç · ${row.pts} puan · ${row.for-row.against} AV</div>`).join("")}</details>`).join("");
}
function coefficient(name){return S.continentRatings?.[name]??Math.max(20,(LEAGUES.find(l=>l.name===name)?.power||65)-40)}
function recordClubCoefficient(fixture,winner){
 const get=name=>countryOfLeague(divisionOfClub(name)?.name);
 const values=S.continentRatings??={};
 for(const name of [fixture.home,fixture.away]){
   const country=get(name);
   if(!country)continue;
   const raw=fixture.phase==="groups"?(fixture.homeGoals===fixture.awayGoals?.25:winner===name?.5:.10):winner===name?.65:.10;
   values[country]=Math.min(100,Math.round((coefficient(country)+raw)*100)/100);
 }
}
function regionalClubCups(previous){
 const ranks=Object.fromEntries((previous?.leagues||[]).map(l=>[l.name,l.table.map(row=>row.club)]));
 const cups=[];
 for(const [area,nations] of MARKET_COUNTRIES){
   const order=[...nations].sort((a,b)=>coefficient(b)-coefficient(a)||a.localeCompare(b));
   const primary=[],secondary=[],development=[];
   for(const [index,name] of order.entries()){
     const league=divisionLeagues().find(l=>l.name===name);
     const position=ranks[name]||league.teams;
     const slots=index<Math.ceil(order.length/4)?3:2;
     const next=slots+2+(index===0?1:0);
     primary.push(...position.slice(0,slots));
     secondary.push(...position.slice(slots,next));
     development.push(...position.slice(next,next+2));
   }
   cups.push(plannedTournament(area==="Avrupa"?"Avrupa Kupası":area+" Kulüp Kupası",area,primary,"continental"));
   cups.push(plannedTournament(area+" Mücadele Kupası",area,secondary,"continental"));
   if(["Asya","Kuzey Amerika","Güney Amerika"].includes(area))
     cups.push(plannedTournament(area+" Gelişim Kupası",area,development,"continental"));
 }
 return cups;
}
function prepareNationalGroups(names,world){
 const groups=world?[["Dünya Kupası",names]]:
   MARKET_REGIONS.map(area=>[area+" Milli Kupası",names.filter(n=>nationContinent(n)===area)]);
 return groups.filter(([,teams])=>teams.length>1).map(([name,teams])=>plannedTournament(name,"Milli",
   [...teams].sort((a,b)=>federation(b).rep-federation(a).rep||a.localeCompare(b)),"national"));
}
function playManagedNationalWeek(){
 const cups=S.nationalCup?.competitions||[];
 if(S.week===35){
   for(const name of nations())federation(name).budget+=220000+federation(name).rep*2100;
   for(const cup of cups)chooseNationalHost(cup);
 }
 const active=cups.filter(cup=>!cup.winner&&tournamentWeek(cup)===S.week);
 if(!active.length)return;
 const groups=new Map(nations().map(name=>[name,[]]));
 for(const p of WORLD)if(!p.retiredYear)groups.get(playerNation(p))?.push(p);
 for(const cup of active){
   const winners=[];
   for(const [home,away] of tournamentPairs(cup)){
     const h=nationalSquad(home,groups.get(home)||[]),a=nationalSquad(away,groups.get(away)||[]);
     const key=`${S.year}|${S.week}|${cup.name}|${home}|${away}`;
     const score=players=>players.reduce((sum,p)=>sum+p.ov,0)/11;
     const edge=Math.max(-1,Math.min(1,(score(h)-score(a))/22));
     const hg=h.length?fixtureGoals(1.5+edge+(cup.host===home?.25:0),key+"-h"):0;
     const ag=a.length?fixtureGoals(1.4-edge+(cup.host===away?.25:0),key+"-a"):0;
     const winner=hg===ag?(h.length!==a.length?(h.length>a.length?home:away):fixtureNoise(key+"-penalties")<.5?home:away):hg>ag?home:away;
     cup.history.push({home,away,homeGoals:hg,awayGoals:ag,winner:cup.phase==="groups"&&hg===ag?null:winner,phase:cup.phase,week:S.week});
     winners.push(winner);
     for(const [team,goals] of [[h,hg],[a,ag]]){
       for(const p of team){
         if(p.client&&!S.nationalStats[p.id])S.inbox.unshift(`${p.name} ilk kez ${playerNation(p)} milli kadrosuna çağrıldı.`);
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
   advanceTournament(cup,winners);
   if(cup.winner){
     const state=federation(cup.winner);
     state.rep=Math.min(100,state.rep+3);state.budget+=650000;
   }
 }
}
