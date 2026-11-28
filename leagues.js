// Fictional clubs based in real cities. Append these divisions to preserve existing player IDs.
const NEW_COUNTRIES = [
 ["Avrupa", "Belçika", 71, "Brüksel|Anvers|Gent|Brugge|Liège|Leuven|Namur|Mechelen"],
 ["Avrupa", "Avusturya", 68, "Viyana|Graz|Linz|Salzburg|Innsbruck|Klagenfurt|Bregenz|Sankt Pölten"],
 ["Avrupa", "İsviçre", 68, "Zürih|Cenevre|Basel|Bern|Lozan|Lugano|Luzern|Sion"],
 ["Avrupa", "İskoçya", 70, "Glasgow|Edinburgh|Aberdeen|Dundee|Perth|Inverness|Paisley|Stirling"],
 ["Avrupa", "Danimarka", 68, "Kopenhag|Aarhus|Odense|Aalborg|Esbjerg|Vejle|Randers|Viborg"],
 ["Avrupa", "İsveç", 67, "Stockholm|Göteborg|Malmö|Uppsala|Örebro|Västerås|Helsingborg|Lund"],
 ["Avrupa", "Norveç", 66, "Oslo|Bergen|Trondheim|Stavanger|Tromsø|Drammen|Bodø|Molde"],
 ["Avrupa", "Polonya", 68, "Varşova|Kraków|Łódź|Wrocław|Poznań|Gdańsk|Szczecin|Lublin"],
 ["Avrupa", "Çekya", 68, "Prag|Brno|Ostrava|Plzeň|Liberec|Olomouc|Zlín|Teplice"],
 ["Avrupa", "Yunanistan", 69, "Atina|Selanik|Patras|Heraklion|Larisa|Volos|Kavala|Rodos"],
 ["Avrupa", "Hırvatistan", 68, "Zagreb|Split|Rijeka|Osijek|Zadar|Pula|Šibenik|Varaždin"],
 ["Avrupa", "Sırbistan", 67, "Belgrad|Novi Sad|Niš|Kragujevac|Subotica|Kraljevo|Čačak|Kruševac"],
 ["Güney Amerika", "Uruguay", 69, "Montevideo|Salto|Paysandú|Rivera|Maldonado|Artigas|Durazno|Tacuarembó"],
 ["Güney Amerika", "Kolombiya", 70, "Bogotá|Medellín|Cali|Barranquilla|Cartagena|Pereira|Manizales|Ibagué"],
 ["Güney Amerika", "Şili", 68, "Santiago|Valparaíso|Concepción|Antofagasta|Temuco|Iquique|Talca|La Serena"],
 ["Güney Amerika", "Ekvador", 68, "Quito|Guayaquil|Cuenca|Manta|Ambato|Loja|Machala|Riobamba"],
 ["Güney Amerika", "Peru", 65, "Lima|Arequipa|Cusco|Trujillo|Piura|Tacna|Iquitos|Huancayo"],
 ["Güney Amerika", "Paraguay", 66, "Asunción|Encarnación|Luque|San Lorenzo|Villarrica|Caaguazú|Pilar|Concepción"],
 ["Kuzey Amerika", "ABD", 72, "Seattle|Portland|Chicago|Denver|Austin|Miami|Atlanta|Boston"],
 ["Kuzey Amerika", "Meksika", 73, "Monterrey|Guadalajara|Puebla|Toluca|Tijuana|León|Torreón|Mérida"],
 ["Kuzey Amerika", "Kanada", 64, "Toronto|Vancouver|Montréal|Ottawa|Calgary|Winnipeg|Halifax|Québec"],
 ["Kuzey Amerika", "Kosta Rika", 64, "San José|Alajuela|Heredia|Cartago|Liberia|Puntarenas|Limón|San Carlos", 1],
 ["Kuzey Amerika", "Honduras", 62, "Tegucigalpa|San Pedro Sula|La Ceiba|Choluteca|Comayagua|Tela|El Progreso|Juticalpa", 1],
 ["Asya", "Suudi Arabistan", 73, "Riyad|Cidde|Dammam|Mekke|Medine|Taif|Abha|Büreyde"],
 ["Asya", "Avustralya", 68, "Sydney|Melbourne|Brisbane|Perth|Adelaide|Canberra|Hobart|Wollongong"],
 ["Asya", "Çin", 67, "Pekin|Şanghay|Guangzhou|Shenzhen|Chengdu|Wuhan|Tianjin|Hangzhou"],
 ["Asya", "Katar", 65, "Doha|Lusail|Al Rayyan|Al Wakrah|Al Khor|Dukhan|Umm Salal|Mesaieed", 1],
 ["Asya", "İran", 68, "Tahran|İsfahan|Tebriz|Şiraz|Meşhed|Ahvaz|Reşt|Kirman"],
 ["Afrika", "Güney Afrika", 67, "Johannesburg|Cape Town|Durban|Pretoria|Bloemfontein|Polokwane|Mbombela|Kimberley"],
 ["Afrika", "Tunus", 66, "Tunis|Sfax|Sousse|Bizerte|Gabès|Monastir|Kairouan|Nabeul"],
 ["Afrika", "Cezayir", 66, "Cezayir|Oran|Constantine|Annaba|Sétif|Tlemcen|Béjaïa|Blida"],
 ["Afrika", "Nijerya", 67, "Lagos|Abuja|Kano|Ibadan|Enugu|Aba|Kaduna|Benin City"]
];
const WORLD_MARKETS = {
 Brezilya:"Güney Amerika", Arjantin:"Güney Amerika", Japonya:"Asya", "Güney Kore":"Asya",
 Fas:"Afrika", Mısır:"Afrika",
 ...Object.fromEntries(NEW_COUNTRIES.map(([region, name]) => [name, region]))
};
const WORLD_TIERS = Object.fromEntries(NEW_COUNTRIES.filter(row => !row[4])
 .map(([, name]) => [name, [name, name + " 2. Lig"]]));
const WORLD_LEAGUES = NEW_COUNTRIES.flatMap(([region, name, power, places, single]) => {
 const cities = places.split("|");
 const upperNames = ["Athletic", "Union", "Sporting", "Olympic", "Albion", "Rovers", "Stars", "City"];
 const lowerNames = ["Wanderers", "Racing", "Rangers", "Academia", "Aurora", "Harbour", "Vanguard", "Sport"];
 const prefix = name === "Paraguay" ? ["Concepción"] : name === "Avustralya" ? ["Perth"] : [];
 const names = suffixes => cities.map((city, index) => (prefix.includes(city) ? city + " " + name : city) + " " + suffixes[index]);
 const upper = {name, power, region, teams:names(upperNames), expanded:true};
 return single ? [upper] : [upper, {...upper, name:name + " 2. Lig", power:power - 8, teams:names(lowerNames)}];
});
