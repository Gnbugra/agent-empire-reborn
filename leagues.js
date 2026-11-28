// Real clubs sourced from federation lists and season archives. Keep club slots stable for saved player IDs.
const NEW_COUNTRIES = [
 ["Avrupa", "Belçika", 71, "RSC Anderlecht|Royal Antwerp|KAA Gent|Club Brugge|Standard Liège|OH Leuven|KRC Genk|KV Mechelen", "Racing White Daring Molenbeek|Lierse SK|KSC Lokeren|SK Beveren|RFC Liège|Lommel SK|Patro Eisden|KAS Eupen"],
 ["Avrupa", "Avusturya", 68, "Rapid Wien|Sturm Graz|LASK|Red Bull Salzburg|WSG Tirol|Grazer AK|SCR Altach|Wolfsberger AC", "First Vienna FC|Austria Klagenfurt|FC Liefering|SV Austria Salzburg|Admira Wacker|Kapfenberger SV|Schwarz-Weiß Bregenz|SKN St. Pölten"],
 ["Avrupa", "İsviçre", 68, "FC Zürich|Servette FC|FC Basel|BSC Young Boys|Lausanne-Sport|FC Lugano|FC Luzern|FC Sion", "FC Wil|Étoile Carouge|FC Aarau|FC Stade Nyonnais|Stade Lausanne Ouchy|AC Bellinzona|FC Vaduz|Neuchâtel Xamax"],
 ["Avrupa", "İskoçya", 70, "Celtic|Heart of Midlothian|Aberdeen FC|Dundee FC|Dundee United FC|Rangers FC|St Mirren|Kilmarnock", "Partick Thistle|Airdrieonians|Arbroath FC|Raith Rovers|St Johnstone|Ross County|Greenock Morton|Ayr United"],
 ["Avrupa", "Danimarka", 68, "FC København|AGF Aarhus|Odense BK|FC Nordsjælland|FC Midtjylland|Vejle BK|Randers FC|Viborg FF", "Hvidovre IF|AC Horsens|Kolding IF|Hobro IK|Esbjerg fB|HB Køge|Aalborg BK|B.93"],
 ["Avrupa", "İsveç", 67, "Djurgårdens IF|IFK Göteborg|Malmö FF|IK Sirius|AIK|Västerås SK|IF Elfsborg|Hammarby IF", "IK Brage|Helsingborgs IF|Landskrona BoIS|Sandvikens IF|Östersunds FK|GIF Sundsvall|Varbergs BoIS|Falkenbergs FF"],
 ["Avrupa", "Norveç", 66, "Vålerenga|SK Brann|Rosenborg BK|Viking FK|Tromsø IL|Strømsgodset|FK Bodø/Glimt|Molde FK", "Lyn Fotball|Åsane Fotball|Ranheim Fotball|Aalesunds FK|Kongsvinger IL|Mjøndalen IF|IK Start|Stabæk Fotball"],
 ["Avrupa", "Polonya", 68, "Legia Warszawa|Cracovia|Widzew Łódź|Jagiellonia Białystok|Lech Poznań|Lechia Gdańsk|Pogoń Szczecin|Motor Lublin", "Polonia Warszawa|Wisła Kraków|ŁKS Łódź|Chrobry Głogów|Śląsk Wrocław|Ruch Chorzów|Pogoń Siedlce|Górnik Łęczna"],
 ["Avrupa", "Çekya", 68, "Sparta Praha|SK Slavia Praha|Baník Ostrava|Viktoria Plzeň|Slovan Liberec|Sigma Olomouc|FC Zlín|FK Teplice", "Viktoria Žižkov|Zbrojovka Brno|SFC Opava|FC Silon Táborsko|SK Artis Brno|FK Ústí nad Labem|FC Vysočina Jihlava|FK Chrudim"],
 ["Avrupa", "Yunanistan", 69, "Panathinaikos|PAOK|AEK Athens|OFI Crete|AEL Larissa|Volos NFC|Panetolikos|Olympiacos", "Athens Kallithea FC|Iraklis Thessaloniki|Kalamata FC|Chania FC|Niki Volos|PAS Giannina|Kavala FC|Anagennisi Karditsa"],
 ["Avrupa", "Hırvatistan", 68, "Dinamo Zagreb|Hajduk Split|HNK Rijeka|NK Osijek|NK Lokomotiva Zagreb|NK Istra 1961|HNK Gorica|NK Varaždin", "NK Rudeš|NK Dugopolje|HNK Orijent|NK BSK Bijelo Brdo|NK Jarun|HNK Cibalia|NK Dubrava|NK Croatia Zmijavci"],
 ["Avrupa", "Sırbistan", 67, "FK Crvena zvezda|FK Vojvodina|FK Radnički Niš|FK Radnički 1923|FK Spartak Subotica|FK Čukarički|FK Mladost Lučani|FK Napredak Kruševac", "FK Voždovac|FK Kabel|FK Mačva Šabac|FK Loznica|FK OFK Vršac|FK Smederevo 1924|FK Borac 1926|FK Trayal Kruševac"],
 ["Güney Amerika", "Uruguay", 69, "Club Nacional de Football|Peñarol|Defensor Sporting|Cerro Largo FC|Deportivo Maldonado|Boston River|Liverpool Montevideo|Montevideo Wanderers FC", "Central Español|Albion FC|Uruguay Montevideo FC|Club Atlético Atenas|Club Atlético Rentistas|La Luz FC|Durazno FC|Tacuarembó FC"],
 ["Güney Amerika", "Kolombiya", 70, "Millonarios FC|Atlético Nacional|Deportivo Cali|Junior de Barranquilla|Independiente Santa Fe|Deportivo Pereira|Once Caldas|Deportes Tolima", "Bogotá FC|Leones FC|Boca Juniors de Cali|Barranquilla FC|Tigres FC|Orsomarso SC|Real Cundinamarca|Atlético Huila"],
 ["Güney Amerika", "Şili", 68, "Colo-Colo|Everton de Viña del Mar|Universidad de Chile|CD Cobresal|Huachipato|Deportes Iquique|Unión La Calera|Deportes La Serena", "Deportes Copiapó|Club de Deportes Santiago Wanderers|Deportes Concepción|San Marcos de Arica|Deportes Temuco|Cobreloa|Rangers de Talca|Deportes Antofagasta"],
 ["Güney Amerika", "Ekvador", 68, "LDU Quito|Barcelona SC|Deportivo Cuenca|Delfín SC|Mushuc Runa|Independiente del Valle|Orense SC|Libertad FC Loja", "Guayaquil City|9 de Octubre FC|Leones del Norte|San Antonio FC Ecuador|Chacaritas FC|Independiente Juniors|Atlético Vinotinto|Gualaceo SC"],
 ["Güney Amerika", "Peru", 65, "Universitario de Deportes|Atlético Grau|Cusco FC|Alianza Atlético|Alianza Lima|Sporting Cristal|Comerciantes Unidos|Sport Huancayo", "Universidad San Martín|FC San Marcos|Deportivo Coopsol|Unión Comercio|Deportivo Moquegua|ADA Jaén|Comerciantes FC|Deportivo Llacuabamba"],
 ["Güney Amerika", "Paraguay", 66, "Club Olimpia|Club Guaraní|Sportivo Luqueño|Sportivo San Lorenzo|Cerro Porteño|Club Nacional Paraguay|Club Libertad|Sportivo Ameliano", "Fernando de la Mora|Encarnación FC|12 de Junio de Villa Hayes|Independiente Campo Grande|Guaireña FC|Deportivo Capiatá|Resistencia SC|Club River Plate Asunción"],
 ["Kuzey Amerika", "ABD", 72, "Seattle Sounders FC|Portland Timbers|Chicago Fire FC|Colorado Rapids|Austin FC|Inter Miami CF|Atlanta United FC|New England Revolution", "Sacramento Republic FC|Orange County SC|Indy Eleven|Colorado Springs Switchbacks FC|San Antonio FC|Miami FC|Charleston Battery|Rhode Island FC"],
 ["Kuzey Amerika", "Meksika", 73, "CF Monterrey|CD Guadalajara|Club Puebla|Deportivo Toluca FC|Club Tijuana|Club León|Santos Laguna|Club América", "Atlante FC|CD Tapatío|Leones Negros UdeG|Mineros de Zacatecas|Dorados de Sinaloa|Club Atlético Morelia|Cancún FC|Venados FC"],
 ["Kuzey Amerika", "Kanada", 64, "Inter Toronto FC|Vancouver FC|Atlético Ottawa|Forge FC|Cavalry FC|FC Supra du Québec|Halifax Wanderers FC|Pacific FC", "Vaughan Azzurri|TSS Rovers FC|CS Saint-Laurent|Simcoe County Rovers FC|Calgary Foothills FC|Scrosoppi FC|FC London|AS Blainville"],
 ["Kuzey Amerika", "Kosta Rika", 64, "Deportivo Saprissa|LD Alajuelense|CS Herediano|CS Cartaginés|Municipal Liberia|Puntarenas FC|Santos de Guápiles|AD San Carlos"],
 ["Kuzey Amerika", "Honduras", 62, "CD Olimpia|Real España|Platense FC|Lobos UPNFM|CD Marathón|CD Victoria|CD Motagua|Juticalpa FC"],
 ["Asya", "Suudi Arabistan", 73, "Al Hilal|Al Ittihad Jeddah|Al Ettifaq|Al Ahli Jeddah|Al Qadsiah|Al Nassr|Damac FC|Al Taawoun", "Al Wehda|Jeddah Club|Al Adalah|Al Jabalain|Al Ula FC|Al Faisaly Harmah|Abha Club|Al Bukayriyah"],
 ["Asya", "Avustralya", 68, "Sydney FC|Melbourne Victory|Brisbane Roar|Perth Glory|Adelaide United|Western Sydney Wanderers|Central Coast Mariners|Newcastle Jets", "Sydney Olympic FC|South Melbourne FC|Preston Lions FC|Avondale FC|Marconi Stallions FC|Sydney United 58 FC|Wests APIA FC|Wollongong Wolves"],
 ["Asya", "Çin", 67, "Beijing Guoan|Shanghai Port|Shanghai Shenhua|Shenzhen Peng City|Chengdu Rongcheng|Wuhan Three Towns|Tianjin Jinmen Tiger|Zhejiang FC", "Shaanxi Union|Shanghai Jiading Huilong|Guangdong Guangzhou Power|Shenzhen Juniors|Chongqing Tonglianglong|Nantong Zhiyun|Shijiazhuang Gongfu|Suzhou Dongwu"],
 ["Asya", "Katar", 65, "Al Sadd|Al Duhail|Al Rayyan|Al Wakrah|Qatar SC|Al Gharafa|Umm Salal SC|Al Shamal"],
 ["Asya", "İran", 68, "Persepolis FC|Sepahan SC|Tractor SC|Fajr Sepasi|Esteghlal FC|Foolad FC|Malavan FC|Mes Rafsanjan", "Saipa FC|Mes Shahr-e Babak|Mes Sungun|Nassaji Mazandaran|Naft Gachsaran|Sanat Naft Abadan|Damash Gilan|Mes Kerman"],
 ["Afrika", "Güney Afrika", 67, "Kaizer Chiefs|Stellenbosch FC|AmaZulu FC|Mamelodi Sundowns|Marumo Gallants|Polokwane City|TS Galaxy|Richards Bay FC", "Cape Town City FC|Milford FC|Highbury FC|University of Pretoria FC|Hungry Lions FC|Baroka FC|Casric Stars|Upington City FC"],
 ["Afrika", "Tunus", 66, "Espérance de Tunis|CS Sfaxien|Étoile du Sahel|CA Bizertin|AS Gabès|US Monastir|JS Kairouanaise|Stade Tunisien", "CS Korba|Sfax Railways Sports|ES Hammam Sousse|CS Hammam-Lif|Stade Gabésien|SC Moknine|CS Chebba|AS Ariana"],
 ["Afrika", "Cezayir", 66, "MC Alger|MC Oran|CS Constantine|JS Kabylie|ES Sétif|ASO Chlef|Olympique Akbou|USM Alger", "USM Annaba|ASM Oran|MO Constantine|US Chaouia|USM El Harrach|CA Batna|MO Béjaïa|RC Kouba"],
 ["Afrika", "Nijerya", 67, "Ikorodu City FC|Kano Pillars|Rangers International FC|Enyimba FC|Bendel Insurance|Rivers United|Plateau United|Remo Stars", "Sporting Lagos|Inter Lagos FC|Kebbi United|Heartland FC|Doma United FC|Abia Comets|Akwa United|Crown FC"]
];
const WORLD_MARKETS = {
 Brezilya:"Güney Amerika", Arjantin:"Güney Amerika", Japonya:"Asya", "Güney Kore":"Asya",
 Fas:"Afrika", Mısır:"Afrika",
 ...Object.fromEntries(NEW_COUNTRIES.map(([region, name]) => [name, region]))
};
const WORLD_TIERS = Object.fromEntries(NEW_COUNTRIES.filter(row => row[4])
 .map(([, name]) => [name, [name, name + " 2. Lig"]]));
const WORLD_LEAGUES = NEW_COUNTRIES.flatMap(([region, name, power, first, second]) => {
 const primary = {name, power, region, teams:first.split("|"), expanded:true};
 return second ? [primary, {...primary, name:name + " 2. Lig", power:power - 8, teams:second.split("|")}] : [primary];
});
