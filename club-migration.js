// v2.6.6 club names in the original order. Match by slot to retain club state and player IDs.
const LEGACY_CLUB_ROWS = [
 "Brüksel Athletic|Anvers Union|Gent Sporting|Brugge Olympic|Liège Albion|Leuven Rovers|Namur Stars|Mechelen City",
 "Brüksel Wanderers|Anvers Racing|Gent Rangers|Brugge Academia|Liège Aurora|Leuven Harbour|Namur Vanguard|Mechelen Sport",
 "Viyana Athletic|Graz Union|Linz Sporting|Salzburg Olympic|Innsbruck Albion|Klagenfurt Rovers|Bregenz Stars|Sankt Pölten City",
 "Viyana Wanderers|Graz Racing|Linz Rangers|Salzburg Academia|Innsbruck Aurora|Klagenfurt Harbour|Bregenz Vanguard|Sankt Pölten Sport",
 "Zürih Athletic|Cenevre Union|Basel Sporting|Bern Olympic|Lozan Albion|Lugano Rovers|Luzern Stars|Sion City",
 "Zürih Wanderers|Cenevre Racing|Basel Rangers|Bern Academia|Lozan Aurora|Lugano Harbour|Luzern Vanguard|Sion Sport",
 "Glasgow Athletic|Edinburgh Union|Aberdeen Sporting|Dundee Olympic|Perth Albion|Inverness Rovers|Paisley Stars|Stirling City",
 "Glasgow Wanderers|Edinburgh Racing|Aberdeen Rangers|Dundee Academia|Perth Aurora|Inverness Harbour|Paisley Vanguard|Stirling Sport",
 "Kopenhag Athletic|Aarhus Union|Odense Sporting|Aalborg Olympic|Esbjerg Albion|Vejle Rovers|Randers Stars|Viborg City",
 "Kopenhag Wanderers|Aarhus Racing|Odense Rangers|Aalborg Academia|Esbjerg Aurora|Vejle Harbour|Randers Vanguard|Viborg Sport",
 "Stockholm Athletic|Göteborg Union|Malmö Sporting|Uppsala Olympic|Örebro Albion|Västerås Rovers|Helsingborg Stars|Lund City",
 "Stockholm Wanderers|Göteborg Racing|Malmö Rangers|Uppsala Academia|Örebro Aurora|Västerås Harbour|Helsingborg Vanguard|Lund Sport",
 "Oslo Athletic|Bergen Union|Trondheim Sporting|Stavanger Olympic|Tromsø Albion|Drammen Rovers|Bodø Stars|Molde City",
 "Oslo Wanderers|Bergen Racing|Trondheim Rangers|Stavanger Academia|Tromsø Aurora|Drammen Harbour|Bodø Vanguard|Molde Sport",
 "Varşova Athletic|Kraków Union|Łódź Sporting|Wrocław Olympic|Poznań Albion|Gdańsk Rovers|Szczecin Stars|Lublin City",
 "Varşova Wanderers|Kraków Racing|Łódź Rangers|Wrocław Academia|Poznań Aurora|Gdańsk Harbour|Szczecin Vanguard|Lublin Sport",
 "Prag Athletic|Brno Union|Ostrava Sporting|Plzeň Olympic|Liberec Albion|Olomouc Rovers|Zlín Stars|Teplice City",
 "Prag Wanderers|Brno Racing|Ostrava Rangers|Plzeň Academia|Liberec Aurora|Olomouc Harbour|Zlín Vanguard|Teplice Sport",
 "Atina Athletic|Selanik Union|Patras Sporting|Heraklion Olympic|Larisa Albion|Volos Rovers|Kavala Stars|Rodos City",
 "Atina Wanderers|Selanik Racing|Patras Rangers|Heraklion Academia|Larisa Aurora|Volos Harbour|Kavala Vanguard|Rodos Sport",
 "Zagreb Athletic|Split Union|Rijeka Sporting|Osijek Olympic|Zadar Albion|Pula Rovers|Šibenik Stars|Varaždin City",
 "Zagreb Wanderers|Split Racing|Rijeka Rangers|Osijek Academia|Zadar Aurora|Pula Harbour|Šibenik Vanguard|Varaždin Sport",
 "Belgrad Athletic|Novi Sad Union|Niš Sporting|Kragujevac Olympic|Subotica Albion|Kraljevo Rovers|Čačak Stars|Kruševac City",
 "Belgrad Wanderers|Novi Sad Racing|Niš Rangers|Kragujevac Academia|Subotica Aurora|Kraljevo Harbour|Čačak Vanguard|Kruševac Sport",
 "Montevideo Athletic|Salto Union|Paysandú Sporting|Rivera Olympic|Maldonado Albion|Artigas Rovers|Durazno Stars|Tacuarembó City",
 "Montevideo Wanderers|Salto Racing|Paysandú Rangers|Rivera Academia|Maldonado Aurora|Artigas Harbour|Durazno Vanguard|Tacuarembó Sport",
 "Bogotá Athletic|Medellín Union|Cali Sporting|Barranquilla Olympic|Cartagena Albion|Pereira Rovers|Manizales Stars|Ibagué City",
 "Bogotá Wanderers|Medellín Racing|Cali Rangers|Barranquilla Academia|Cartagena Aurora|Pereira Harbour|Manizales Vanguard|Ibagué Sport",
 "Santiago Athletic|Valparaíso Union|Concepción Sporting|Antofagasta Olympic|Temuco Albion|Iquique Rovers|Talca Stars|La Serena City",
 "Santiago Wanderers|Valparaíso Racing|Concepción Rangers|Antofagasta Academia|Temuco Aurora|Iquique Harbour|Talca Vanguard|La Serena Sport",
 "Quito Athletic|Guayaquil Union|Cuenca Sporting|Manta Olympic|Ambato Albion|Loja Rovers|Machala Stars|Riobamba City",
 "Quito Wanderers|Guayaquil Racing|Cuenca Rangers|Manta Academia|Ambato Aurora|Loja Harbour|Machala Vanguard|Riobamba Sport",
 "Lima Athletic|Arequipa Union|Cusco Sporting|Trujillo Olympic|Piura Albion|Tacna Rovers|Iquitos Stars|Huancayo City",
 "Lima Wanderers|Arequipa Racing|Cusco Rangers|Trujillo Academia|Piura Aurora|Tacna Harbour|Iquitos Vanguard|Huancayo Sport",
 "Asunción Athletic|Encarnación Union|Luque Sporting|San Lorenzo Olympic|Villarrica Albion|Caaguazú Rovers|Pilar Stars|Concepción Paraguay City",
 "Asunción Wanderers|Encarnación Racing|Luque Rangers|San Lorenzo Academia|Villarrica Aurora|Caaguazú Harbour|Pilar Vanguard|Concepción Paraguay Sport",
 "Seattle Athletic|Portland Union|Chicago Sporting|Denver Olympic|Austin Albion|Miami Rovers|Atlanta Stars|Boston City",
 "Seattle Wanderers|Portland Racing|Chicago Rangers|Denver Academia|Austin Aurora|Miami Harbour|Atlanta Vanguard|Boston Sport",
 "Monterrey Athletic|Guadalajara Union|Puebla Sporting|Toluca Olympic|Tijuana Albion|León Rovers|Torreón Stars|Mérida City",
 "Monterrey Wanderers|Guadalajara Racing|Puebla Rangers|Toluca Academia|Tijuana Aurora|León Harbour|Torreón Vanguard|Mérida Sport",
 "Toronto Athletic|Vancouver Union|Montréal Sporting|Ottawa Olympic|Calgary Albion|Winnipeg Rovers|Halifax Stars|Québec City",
 "Toronto Wanderers|Vancouver Racing|Montréal Rangers|Ottawa Academia|Calgary Aurora|Winnipeg Harbour|Halifax Vanguard|Québec Sport",
 "San José Athletic|Alajuela Union|Heredia Sporting|Cartago Olympic|Liberia Albion|Puntarenas Rovers|Limón Stars|San Carlos City",
 "Tegucigalpa Athletic|San Pedro Sula Union|La Ceiba Sporting|Choluteca Olympic|Comayagua Albion|Tela Rovers|El Progreso Stars|Juticalpa City",
 "Riyad Athletic|Cidde Union|Dammam Sporting|Mekke Olympic|Medine Albion|Taif Rovers|Abha Stars|Büreyde City",
 "Riyad Wanderers|Cidde Racing|Dammam Rangers|Mekke Academia|Medine Aurora|Taif Harbour|Abha Vanguard|Büreyde Sport",
 "Sydney Athletic|Melbourne Union|Brisbane Sporting|Perth Avustralya Olympic|Adelaide Albion|Canberra Rovers|Hobart Stars|Wollongong City",
 "Sydney Wanderers|Melbourne Racing|Brisbane Rangers|Perth Avustralya Academia|Adelaide Aurora|Canberra Harbour|Hobart Vanguard|Wollongong Sport",
 "Pekin Athletic|Şanghay Union|Guangzhou Sporting|Shenzhen Olympic|Chengdu Albion|Wuhan Rovers|Tianjin Stars|Hangzhou City",
 "Pekin Wanderers|Şanghay Racing|Guangzhou Rangers|Shenzhen Academia|Chengdu Aurora|Wuhan Harbour|Tianjin Vanguard|Hangzhou Sport",
 "Doha Athletic|Lusail Union|Al Rayyan Sporting|Al Wakrah Olympic|Al Khor Albion|Dukhan Rovers|Umm Salal Stars|Mesaieed City",
 "Tahran Athletic|İsfahan Union|Tebriz Sporting|Şiraz Olympic|Meşhed Albion|Ahvaz Rovers|Reşt Stars|Kirman City",
 "Tahran Wanderers|İsfahan Racing|Tebriz Rangers|Şiraz Academia|Meşhed Aurora|Ahvaz Harbour|Reşt Vanguard|Kirman Sport",
 "Johannesburg Athletic|Cape Town Union|Durban Sporting|Pretoria Olympic|Bloemfontein Albion|Polokwane Rovers|Mbombela Stars|Kimberley City",
 "Johannesburg Wanderers|Cape Town Racing|Durban Rangers|Pretoria Academia|Bloemfontein Aurora|Polokwane Harbour|Mbombela Vanguard|Kimberley Sport",
 "Tunis Athletic|Sfax Union|Sousse Sporting|Bizerte Olympic|Gabès Albion|Monastir Rovers|Kairouan Stars|Nabeul City",
 "Tunis Wanderers|Sfax Racing|Sousse Rangers|Bizerte Academia|Gabès Aurora|Monastir Harbour|Kairouan Vanguard|Nabeul Sport",
 "Cezayir Athletic|Oran Union|Constantine Sporting|Annaba Olympic|Sétif Albion|Tlemcen Rovers|Béjaïa Stars|Blida City",
 "Cezayir Wanderers|Oran Racing|Constantine Rangers|Annaba Academia|Sétif Aurora|Tlemcen Harbour|Béjaïa Vanguard|Blida Sport",
 "Lagos Athletic|Abuja Union|Kano Sporting|Ibadan Olympic|Enugu Albion|Aba Rovers|Kaduna Stars|Benin City City",
 "Lagos Wanderers|Abuja Racing|Kano Rangers|Ibadan Academia|Enugu Aurora|Aba Harbour|Kaduna Vanguard|Benin City Sport"
];
const LEGACY_CLUB_NAMES = new Map(WORLD_LEAGUES.flatMap((league, index) =>
 LEGACY_CLUB_ROWS[index].split("|").map((former, slot) => [former, league.teams[slot]])));
// The legacy labels contain letters, spaces, and hyphens, with no regex metacharacters.
const LEGACY_CLUB_TEXT = new RegExp([...LEGACY_CLUB_NAMES.keys()].join("|"),"g");
const CLUB_TEXT_FIELDS = new Set(["detail","inbox","message","news","note","reason","score","tip"]);
function renamedClubReference(value) {
 return LEGACY_CLUB_NAMES.get(value) || (value.includes("|")
   ? value.split("|").map(part => LEGACY_CLUB_NAMES.get(part) || part).join("|")
   : value);
}
function migrateClubReferences(value, field) {
 if(typeof value === "string"){
   if(field === "name" || field === "manager" || field === "agency")return value;
   if(CLUB_TEXT_FIELDS.has(field))return value.replace(LEGACY_CLUB_TEXT, name => LEGACY_CLUB_NAMES.get(name));
   return renamedClubReference(value);
 }
 if(Array.isArray(value)){
   for(let index=0;index<value.length;index++) value[index]=migrateClubReferences(value[index],field);
 }else if(value&&typeof value==="object"){
   for(const key of Object.keys(value)){
     const replacement=renamedClubReference(key);
     const child=migrateClubReferences(value[key],key);
     if(replacement!==key)delete value[key];
     value[replacement]=child;
   }
 }
 return value;
}
function migrateRealClubs(career) {
 if(career.editor) delete career.editor.clubs;
 if(career.realClubNames) return;
 if(career.version==="2.6.6" || Object.keys(career.clubAI||{}).some(name=>LEGACY_CLUB_NAMES.has(name))){
   migrateClubReferences(career);
 }
 career.realClubNames=true;
}
