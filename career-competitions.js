const competitionSelections=new WeakMap();
let competitionFlags;

function competitionFlag(country){
 if(!competitionFlags){
   const names=new Intl.DisplayNames("tr",{type:"region",fallback:"none"});
   const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
   const flag=code=>[...code].map(char=>String.fromCodePoint(0x1f1e6+char.charCodeAt(0)-65)).join("");
   const territory=tag=>"🏴"+[...tag].map(char=>String.fromCodePoint(char.charCodeAt(0)+0xe0000)).join("")+"\u{E007F}";
   competitionFlags=new Map();
   for(const first of letters)for(const second of letters){
     const code=first+second,name=names.of(code);
     if(name)competitionFlags.set(name,flag(code));
   }
   for(const [name,code] of [["ABD","US"],["Fildişi Sahili","CI"],["Yeşil Burun Adaları","CV"],["Kuzey İrlanda","GB"]]){
     competitionFlags.set(name,flag(code));
   }
   for(const [name,tag] of [["İngiltere","gbeng"],["İskoçya","gbsct"],["Galler","gbwls"]]){
     competitionFlags.set(name,territory(tag));
   }
 }
 return competitionFlags.get(country)||"🌐";
}

function leagueCompetitionTier(league){
 return league.tier??Math.max(1,(TIER_CHAINS[countryOfLeague(league.name)]?.indexOf(league.name)??0)+1);
}

function selectedSeasonCompetition(){
 const choice=competitionSelections.get(S);
 const leagues=divisionLeagues();
 if(choice){
   const {kind,name}=choice;
   const source=kind==="national"?S.nationalCup?.competitions:kind==="cup"?S.cups:leagues;
   const item=source?.find(candidate=>candidate.name===name);
   if(item)return {kind,item};
 }
 const league=leagues.find(item=>item.name===$("leagueView").value)||leagues.find(item=>item.name===S.home)||leagues[0];
 return {kind:"league",item:league};
}

function catalogCompetitions(filter){
 const sections=[];
 const add=(title,rows)=>{if(rows.length)sections.push({title,rows})};
 const cups=S.cups||[];
 const leagues=divisionLeagues(),domesticNames=new Set(leagues.map(l=>l.name));
 const showCups=filter==="all"||filter==="cup";
 if(showCups){
   add("Milli kupalar",(S.nationalCup?.competitions||[]).map(cup=>({kind:"national",name:cup.name,detail:"Milli takımlar"})));
 }
 const countries=new Map(),regions=new Map();
 for(const league of leagues){
   const country=league.country||countryOfLeague(league.name);
   if(!countries.has(country))countries.set(country,[]);
   countries.get(country).push(league);
 }
 for(const [country,leagues] of countries){
   const region=leagues[0].region||nationContinent(country);
   if(!regions.has(region))regions.set(region,[]);
   const rows=regions.get(region);
   if(filter!=="cup"){
     for(const league of leagues.sort((a,b)=>leagueCompetitionTier(a)-leagueCompetitionTier(b))){
       const tier=leagueCompetitionTier(league);
       rows.push({kind:filter==="youth"?"youth":"league",name:league.name,country,tier,
         label:filter==="youth"?league.name+" U21":league.name,
         detail:(tier===1?"1. kademe":tier+". kademe")+" · "+league.teams.length+" kulüp"});
     }
   }
   if(showCups){
     for(const cup of cups.filter(item=>item.league===country)){
       rows.push({kind:"cup",name:cup.name,country,tier:2,detail:"Ülke kupası"});
     }
   }
 }
 const continental=showCups?cups.filter(cup=>!domesticNames.has(cup.league)):[];
 const continentalRows=items=>items.map((cup,index)=>({kind:"cup",name:cup.name,tier:index+1,detail:"Kıtasal kulüp kupası"}));
 for(const [region,rows] of regions)add(region,[...continentalRows(continental.filter(cup=>cup.league===region)),...rows]);
 add("Diğer kulüp kupaları",continentalRows(continental.filter(cup=>!regions.has(cup.league))));
 return sections;
}

function renderCompetitionPicker(){
 const query=searchablePlayerName($("competitionSearch").value);
 const filter=$("competitionFilter").value;
 const {kind:currentKind,item:current}=selectedSeasonCompetition();
 const sections=catalogCompetitions(filter).map(section=>({...section,rows:section.rows.filter(row=>
   !query||searchablePlayerName([row.label||row.name,row.country,row.detail,section.title].filter(Boolean).join(" ")).includes(query)
 )})).filter(section=>section.rows.length);
 const total=sections.reduce((sum,section)=>sum+section.rows.length,0);
 $("competitionCount").textContent=total+" müsabaka";
 $("competitionList").innerHTML=sections.map(({title,rows})=>`<section class="competition-group">
   <h3>${escapeHTML(title)}</h3>
   <ul>${rows.map(({kind,name,country,tier,label,detail})=>{
     const selected=currentKind===kind&&current?.name===name;
     const symbol=kind==="league"||kind==="youth"?competitionFlag(country):'<span class="ui-icon">trophy</span>';
     return `<li><button type="button" class="competition-row" data-act="chooseCompetition" data-kind="${kind}" data-name="${escapePlain(name)}"${selected?' aria-current="true"':""} style="--level:${Math.min(4,(tier||1)-1)}">
       <span class="competition-emblem" aria-hidden="true">${symbol}</span>
       <span class="competition-label"><strong>${escapeHTML(label||name)}</strong><small>${escapeHTML(detail)}</small></span>
       <span class="competition-chevron" aria-hidden="true">›</span>
     </button></li>`;
   }).join("")}</ul>
 </section>`).join("")||'<p class="muted competition-empty">Aramana uygun lig veya kupa yok.</p>';
 $("competitionList").scrollTop=0;
}

function openCompetitionPicker(){
 const dialog=$("competitionPicker");
 if(S?.phase!=="career"||dialog.open)return;
 $("competitionSearch").value="";
 $("competitionFilter").value="all";
 renderCompetitionPicker();
 dialog.showModal();
}

function chooseCompetition(control){
 const {kind,name}=control.dataset;
 const source=kind==="national"?S.nationalCup?.competitions:kind==="cup"?S.cups:divisionLeagues();
 if(!["league","cup","national","youth"].includes(kind)||!source?.some(item=>item.name===name))return;
 competitionSelections.set(S,{kind,name});
 $("competitionPicker").close();
 tab("season");
 $("competitionTitle").focus({preventScroll:true});
}

function renderCompetitionCup(cup,national){
 const grouped=cup.format==="continental"||cup.format==="national";
 const week=grouped?tournamentWeek(cup):national?null:cupWeek(cup);
 const pairs=cup.winner||cup.teams.length<2?[]:grouped?tournamentPairs(cup):cupPairs(cup).pairs;
 const stage=cup.phase==="groups"?"Grup aşaması":cup.phase==="final"?"Final":"Eleme";
 const history=cup.history.slice(-12).reverse();
 return `<div class="competition-summary">${cup.winner?`Şampiyon <strong>${escapeHTML(cup.winner)}</strong>`:
   `${stage}${week?` · ${week}. hafta`:""}`}${cup.host?` · Ev sahibi ${escapeHTML(cup.host)}`:""}</div>
   ${groupSummary(cup)}
   ${pairs.length?`<h4>Eşleşmeler</h4>${pairs.map(([home,away])=>`<div class="competition-fixture">${escapeHTML(home)} — ${escapeHTML(away)}</div>`).join("")}`:""}
   <h4>Son sonuçlar</h4>${history.length?history.map(f=>`<div class="competition-fixture"><span>${f.week}. hafta</span>
      <span>${escapeHTML(fixtureScore(f))}${f.homeGoals===f.awayGoals&&f.winner?` · Penaltılarla ${escapeHTML(f.winner)}`:""}</span></div>`).join(""):"<p class='sub'>Henüz sonuç kaydedilmedi.</p>"}`;
}

function renderYouthCompetition(league){
 const rows=youthTable(league);
 return `<h4>U21 puan durumu</h4><div class="league-scroll"><table aria-label="U21 puan durumu">
   <thead><tr><th scope="col">#</th><th scope="col">Kulüp</th><th scope="col">Maç</th><th scope="col">AV</th><th scope="col">Puan</th></tr></thead>
   <tbody>${rows.map((row,index)=>`<tr><td>${index+1}</td><th scope="row">${escapeHTML(row.club)}</th><td>${row.played}</td><td>${row.for-row.against}</td><td>${row.points}</td></tr>`).join("")}</tbody>
 </table></div>`;
}

function renderSeasonCompetition(){
 const {kind,item}=selectedSeasonCompetition();
 $("competitionTitle").textContent=item.name+(kind==="youth"?" U21":"");
 $("competitionContext").textContent=kind==="league"||kind==="youth"
   ?`${item.country||countryOfLeague(item.name)} · ${leagueCompetitionTier(item)}. kademe · ${item.teams.length} kulüp`
   :kind==="national"?"Milli kupa":item.league;
 $("leagueStandings").hidden=kind!=="league";
 $("competitionDetails").hidden=kind==="league";
 if(kind==="league"){
   $("leagueView").value=item.name;
   renderLeague();
 }else{
   $("competitionDetails").innerHTML=kind==="youth"?renderYouthCompetition(item):renderCompetitionCup(item,kind==="national");
 }
}

$("competitionSearch").addEventListener("input",renderCompetitionPicker);
$("competitionFilter").addEventListener("change",renderCompetitionPicker);
$("seasonArchive").addEventListener("toggle",()=>{
 if(S?.phase==="career"&&$("seasonArchive").open&&$("season").classList.contains("active"))renderCareerArchive();
});
$("competitionPicker").addEventListener("click",event=>{
 const dialog=event.currentTarget;
 if(event.target!==dialog)return;
 const rect=dialog.getBoundingClientRect();
 if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
});
