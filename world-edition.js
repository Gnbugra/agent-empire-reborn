const FULL_SEASON_EDITION="2025-26";
const LEGACY_WORLD_EDITION="classic";
const LEGACY_TIER_CHAINS={...TIER_CHAINS};
let activeWorldEdition;
let editionRegions={};

function configureCareerWorld(edition){
 const season=edition===FULL_SEASON_EDITION;
 const selected=season?FULL_SEASON_EDITION:LEGACY_WORLD_EDITION;
 if(activeWorldEdition===selected)return;
 activeWorldEdition=selected;
 editionRegions=season?Object.fromEntries(SEASON_LEAGUES.map(l=>[l.country,l.region])):{};
 LEAGUES.splice(0,LEAGUES.length,...(season?SEASON_LEAGUES:BASE_LEAGUES));
 for(const map of [TIER_CHAINS, D2_COUNTRY, LOWER_DIVISIONS])for(const key of Object.keys(map))delete map[key];
 if(season){
   const divisions=new Map();
   for(const league of LEAGUES){
     if(league.country!==league.name)D2_COUNTRY[league.name]=league.country;
     if(league.linked){
       if(!divisions.has(league.country))divisions.set(league.country,[]);
       divisions.get(league.country).push(league);
     }
   }
   for(const [country,tiers] of divisions){
     const names=tiers.sort((a,b)=>a.tier-b.tier).map(l=>l.name);
     if(names.length>1&&names[0]===country)TIER_CHAINS[country]=names;
   }
 }else{
   Object.assign(TIER_CHAINS,LEGACY_TIER_CHAINS);
   for(const [country,chain] of Object.entries(TIER_CHAINS)){
     for(const league of chain.slice(1))D2_COUNTRY[league]=country;
   }
 }
 for(const [country,chain] of Object.entries(TIER_CHAINS))LOWER_DIVISIONS[country]=chain[1];
 CLUBS.splice(0,CLUBS.length,...LEAGUES.flatMap(league=>league.teams.map((name,index)=>({
   name,league:league.name,power:league.power,index,expanded:league.expanded
 }))));
 CLUB_BY_NAME.clear();CLUB_CODE.clear();
 CLUBS.forEach((club,index)=>{CLUB_BY_NAME.set(club.name,club);CLUB_CODE.set(club.name,index)});
 MARKET_COUNTRIES.clear();
 for(const region of MARKET_REGIONS){
   const markets=LEAGUES.filter(l=>!D2_COUNTRY[l.name]&&(editionRegions[l.name]||WORLD_MARKETS[l.name]||"Avrupa")===region).map(l=>l.name);
   if(markets.length)MARKET_COUNTRIES.set(region,markets);
 }
 invalidateDivisions();
 clubIndexes=null;
 const names=LEAGUES.map(l=>l.name);
 fillSelect($("leagueView"),names);
 fillSelect($("homeMarket"),names);
 fillSelect($("fLeague"),names,"Hepsi");
 fillSelect($("teamLeagueFilter"),names,"Hepsi");
 updateTeamOptions();
}
