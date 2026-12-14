const PLAYER_MARKET_EDITION="2026-11";
const MARKET_BALANCE_EDITION=1;
const CLUB_MARKET_BENCHMARKS=new Map();
const NAME_POOLS=[
 ["Türkiye","Ahmet Ali Arda Berk Burak Can Deniz Efe Ege Emir Emre Enes Hakan İlker Kağan Kaan Kerem Mert Onur Ozan Ömer Selim Uğur Utku Yağız Yiğit Yusuf","Acar Akın Aksoy Altın Arslan Aydın Ayhan Başaran Bayrak Bilgin Çakır Çelik Demir Deniz Doğan Erdem Erdoğan Göktaş Güneş Karaca Kara Kaya Keskin Kılıç Koç Kurt Özcan Öztürk Sarı Şahin Taş Tekin Yıldırım Yılmaz Yücel"],
 ["İngiltere|İskoçya|İrlanda|Kuzey İrlanda|Galler|ABD|Kanada|Avustralya|Yeni Zelanda|Bermuda|Bahamalar|Anguilla|Cayman Adaları|Belize","Aaron Adam Aidan Callum Charlie Cian Connor Daniel Dylan Elliot Ethan Finn Harry Hugh Jack James Jamie Joel Josh Liam Luke Mason Noah Oliver Owen Ryan Sam Sean Tom Tyler Will","Adams Allen Bennett Blake Brennan Brooks Brown Campbell Clark Collins Davies Doherty Doyle Evans Flynn Foster Fraser Grant Hall Hughes Kelly King Lewis Martin Miller Morgan Murphy Murray Quinn Reid Ross Scott Shaw Smith Taylor Walker White Wilson Wright"],
 ["Hollanda|Belçika|Aruba","Bram Daan Dirk Elias Florian Gijs Jasper Jens Jeroen Joep Lars Lucas Mats Milan Niels Pieter Ruben Sem Sven Thijs Tim Wout","Bakker Bos Brouwer de+Boer de+Groot de+Jong de+Vries Dekker Hendriks Hoekstra Jacobs Jansen Kok Kuipers Meijer Mulder Peters Smit van+Dijk van+Leeuwen van+Vliet Vermeer Visser Vos Willems"],
 ["Almanya|Avusturya|İsviçre","Adrian Anton David Elias Emil Erik Fabian Felix Finn Florian Jonas Julian Kai Leon Lukas Max Mika Moritz Nico Paul Simon Tobias","Bauer Beck Berger Braun Fischer Frank Hartmann Hoffmann Huber Kaiser Klein Koch König Krämer Kraus Krüger Lehmann Maier Meier Müller Neumann Richter Schmid Schmidt Schneider Schulz Schwarz Vogel Wagner Weber Wolf Zimmermann"],
 ["Fransa|Lüksemburg|Yeni Kaledonya","Adrien Alexandre Antoine Arthur Bastien Baptiste Clément Enzo Étienne Florian Gabriel Hugo Jules Léo Louis Lucas Mathieu Maxime Nicolas Nathan Romain Théo Thomas Victor","Bernard Bertrand Blanc Bonnet Chevalier Colin David Dubois Duval Fabre Fontaine Fournier Garnier Girard Laurent Leclerc Lefebvre Leroy Martin Mercier Moreau Noël Petit Richard Robert Robin Roux Simon Thomas"],
 ["İspanya|Andorra|Cebelitarık|Meksika|Arjantin|Uruguay|Kolombiya|Şili|Ekvador|Peru|Paraguay|Bolivya|Venezuela|Honduras|Kosta Rika|Guatemala|Dominika","Adrián Álvaro Andrés Antonio Carlos Cristian Daniel Diego Eduardo Fernando Gabriel Hugo Javier Jorge Juan Leonardo Luis Manuel Marcos Martín Mateo Nicolás Pablo Rafael Sergio Tomás","Aguilar Álvarez Arias Cabrera Campos Castro Cortés Díaz Domínguez Fernández Flores García Gil Gómez González Guerrero Gutiérrez Hernández Herrera Jiménez López Martín Martínez Medina Molina Morales Muñoz Navarro Ortega Pérez Ramírez Ramos Reyes Rodríguez Romero Ruiz Sánchez Silva Soto Torres Vargas Vega"],
 ["Brezilya|Portekiz","André Bruno Caio Daniel David Diogo Eduardo Enzo Felipe Gabriel Gonçalo Guilherme Henrique João Joaquim Leandro Lucas Luís Mateus Miguel Pedro Rafael Ricardo Rodrigo Tiago Vítor","Almeida Alves Araújo Barbosa Cardoso Carvalho Castro Costa da+Costa da+Silva de+Oliveira Dias Duarte Fernandes Ferreira Gomes Gonçalves Lima Lopes Machado Martins Melo Mendes Monteiro Moreira Nunes Oliveira Pereira Ribeiro Rocha Santos Silva Sousa Souza Teixeira Vieira"],
 ["İsrail","Amir Ariel Avi Bar Daniel David Eitan Elad Eli Gal Gil Ilan Itay Lior Maor Noam Omer Omri Ori Ron Shai Tal Yair Yoav","Avraham Azoulay Barak Ben+David Ben+Haim Biton Cohen Dahan David Ezra Golan Hadad Halevi Hazan Levi Mizrahi Naim Ohana Peretz Refael Shabat Shalev Tal Vaknin"],
 ["İtalya","Alessandro Andrea Antonio Carlo Daniele Davide Edoardo Elia Fabio Federico Filippo Francesco Gabriele Giacomo Giorgio Giovanni Leonardo Lorenzo Luca Marco Matteo Michele Nicolò Paolo Pietro Riccardo Simone Tommaso","Amato Barbieri Bassi Bianchi Bruno Caputo Caruso Colombo Conti De+Luca Esposito Ferrari Ferri Fontana Gallo Gatti Gentile Greco Lombardi Mancini Marino Moretti Neri Pagani Ricci Romano Rossi Russo Sala Serra Villa"],
 ["Norveç|İsveç|Danimarka","Anders Axel Elias Emil Erik Felix Gustav Isak Jakob Johan Jonas Karl Kasper Lars Leo Liam Linus Magnus Mathias Nils Oskar Peter Sander Simon Tobias Vilhelm","Andersson Berg Dahl Eriksson Hansen Holm Jensen Johansen Johansson Jørgensen Karlsson Kristensen Larsen Lind Lindberg Lund Madsen Nielsen Nilsen Olesen Olsen Persson Sandberg Solberg Svensson Sørensen"],
 ["İzlanda|Faroe Adaları","Ari Arnar Atli Baldur Bjarni Dagur Einar Elías Emil Gunnar Hákon Haukur Hilmar Jón Jóhann Kristján Ólafur Sigurður Stefán Viktor","Arnarsson Bjarnason Einarsson Gíslason Gunnarsson Guðmundsson Halldórsson Helgason Hjartarson Jakobsson Jónsson Karlsson Kristjánsson Magnússon Ólafsson Pétursson Sigurðsson Stefánsson Þórðarson"],
 ["Finlandiya","Aleksi Antti Eetu Eino Elias Emil Juho Jussi Kalle Lauri Leevi Leo Matias Mika Niklas Oskari Olli Otto Paavo Roope Sami Teemu Ville","Aalto Aaltonen Haapala Hämäläinen Heikkinen Hiltunen Järvinen Jokinen Kallio Karjalainen Korhonen Koskinen Laakso Lahtinen Lehtinen Lehto Mäkinen Niemi Ojala Peltonen Rantanen Salmi Virtanen"],
 ["Polonya","Adam Andrzej Bartosz Dawid Filip Grzegorz Jakub Jan Kacper Karol Krzysztof Łukasz Maciej Marcin Mateusz Michał Paweł Piotr Szymon Tomasz Wojciech","Adamczyk Czarnecki Dąbrowski Górski Kamiński Kaczmarek Kowalczyk Kowalski Kozłowski Król Lis Mazur Nowak Pawlak Piotrowski Szymański Tomaszewski Wójcik Wiśniewski Wróbel Zieliński"],
 ["Çekya|Slovakya","Adam Antonín David Filip Jakub Jan Jaroslav Juraj Lukáš Martin Matej Matěj Michal Ondřej Patrik Pavel Peter Petr Radek Šimon Tomáš Václav","Bartoš Černý Dvořák Fiala Hájek Horák Hrubý Kováč Král Kučera Marek Novák Pokorný Procházka Sedlák Svoboda Šimek Tichý Veselý Vlček"],
 ["Sırbistan|Hırvatistan|Bosna-Hersek|Slovenya","Aleksandar Ante Bojan Damir Danijel Domagoj Filip Ivan Jakov Luka Marko Matej Mateo Matija Milan Nikola Petar Stefan Stipe Tomislav Vedad","Babić Barišić Božić Đurić Horvat Ilić Jovanović Kovač Kovačević Marić Marković Milošević Nikolić Novak Perić Petrović Popović Radić Savić Stojanović Tomić Vidović"],
 ["Macaristan","Ádám András Bálint Balázs Bence Dániel Dávid Gábor Gergő István Krisztián Levente Márk Máté Milán Péter Tamás Viktor Zoltán","Balogh Barta Farkas Fehér Fekete Gál Horváth Juhász Kiss Kovács Lakatos Molnár Nagy Németh Papp Simon Szabó Szalai Szücs Tóth Varga"],
 ["Romanya","Adrian Alexandru Andrei Cătălin Cristian Dan Daniel Darius Dragoș Florin Ionuț Luca Marian Mihai Nicolae Radu Rareș Robert Sebastian Ștefan Tudor Vlad","Barbu Ciobanu Coman Constantin Costea Dima Dumitrescu Enache Florea Georgescu Ionescu Lupu Matei Mihai Munteanu Neagu Oprea Preda Radu Sandu Stan Stoica Tudor"],
 ["Belarus|Bulgaristan","Aleksandar Andrei Anton Artem Boris Denis Dimitar Georgi Ivan Kiril Maksim Martin Mihail Nikolai Pavel Ruslan Sergei Stefan Viktor","Aleksandrov Antonov Borisov Dimitrov Georgiev Hristov Ivanov Kolev Kovalev Markov Mikhailov Nikolov Petrov Popov Sokolov Stoyanov Tarasov Todorov Volkov Yordanov"],
 ["Yunanistan|Kıbrıs","Alexandros Andreas Christos Dimitris Elias Giannis Giorgos Ilias Ioannis Konstantinos Marios Michalis Nikos Panagiotis Pavlos Petros Spiros Stefanos Thanasis Vasilis","Alexiou Antoniou Christou Demetriou Georgiou Ioannou Karagiannis Katsaros Konstantinou Lazos Markou Nicolaou Oikonomou Panagiotou Pappas Papadakis Papadopoulos Rallis Vasileiou Zervas"],
 ["Arnavutluk|Kosova","Adrian Alban Altin Arben Ardian Ardit Arjan Arlind Artan Asdren Bleron Dardan Endrit Erion Florian Ilir Jetmir Kreshnik Luan Valon","Ahmeti Bajrami Berisha Dervishi Gashi Gjoka Hasani Hoxha Kelmendi Krasniqi Leka Marku Meta Muça Osmani Rama Rexhepi Shala Shehu Tafa"],
 ["Suudi Arabistan|Birleşik Arap Emirlikleri|Katar|Bahreyn|Kuveyt|Irak|Ürdün|Umman|Lübnan","Abdullah Ahmed Ali Ammar Anas Bader Fahad Hamad Hassan Hussein Ibrahim Khalid Mahmoud Majed Mohammed Nasser Omar Rami Saad Salem Sami Tareq Youssef Zaid","Al+Amiri Al+Balushi Al+Dosari Al+Ghamdi Al+Habsi Al+Haddad Al+Harbi Al+Hashemi Al+Hassan Al+Jabari Al+Jassim Al+Kaabi Al+Khaldi Al+Mansouri Al+Nasser Al+Qahtani Al+Rashid Al+Rashidi Al+Shammari Al+Tamimi Al+Zahrani"],
 ["Fas|Cezayir|Tunus|Mısır|Cibuti","Abdelkader Adel Ahmed Ali Amine Anis Aymen Bilal Hatem Ibrahim Karim Khaled Mahdi Mahmoud Mehdi Mounir Nabil Omar Rachid Sami Sofiane Walid Yassine Youssef","Abbas Amrani Bakkali Belhadj Belkacem Ben+Ali Ben+Ahmed Ben+Salah Benali Bensalem Boudiaf Bouzid Drissi El+Amrani El+Arabi El+Haddad Fathi Gharbi Hamdi Mansour Nasser Saidi Sassi Zahraoui"],
 ["İran","Ahmad Ali Amir Arash Arya Farhad Farid Hamid Hossein Javad Mahdi Masoud Milad Mohammad Mostafa Navid Nima Omid Payam Reza Saman Sina Vahid","Abbasi Ahmadi Akbari Alizadeh Azadi Ebrahimi Farahani Ghasemi Habibi Hashemi Heydari Hosseini Jalali Karimi Khani Mahmoudi Mohammadi Moradi Nazari Rahimi Rezaei Salehi Sharifi"],
 ["Fildişi Sahili|Benin|Burkina Faso","Alassane Amadou Ange Bakary Benjamin Emmanuel Ibrahim Ismaël Jean Jules Kader Koffi Mamadou Moussa Oumar Samuel Sékou Serge Yacouba Yaya","Bagayoko Bamba Bationo Boli Cissé Coulibaly Diabaté Diallo Diarra Fofana Hien Kamara Kaboré Koné Kouamé Koudou Kpan N'Guessan Ouattara Sanou Sangaré Soro Tapsoba Touré Traoré Zongo"],
 ["Güney Afrika|Botsvana|Esvatini","Andile Banele Bokang Bongani Gift Kabelo Kagiso Katlego Keagan Lebo Lindani Lwazi Mpho Neo Nkosinathi Nkululeko Sifiso Sipho Sibusiso Thabo Themba Tshepo","Baloyi Banda Dlamini Hadebe Khumalo Mabuza Maseko Mathonsi Mathe Mokoena Molefe Mthembu Mthethwa Ndlovu Ngcobo Nkosi Ntuli Phiri Sibanda Sithole Zulu"],
 ["Nijerya","Abdul Adebayo Alex Caleb Chibueze Chiedozie Chima Chinedu Chisom David Emmanuel Femi Isaac James Joshua Kelechi Kevin Michael Samuel Victor Yusuf","Adebanjo Adekunle Adeyemi Ajayi Amadi Balogun Eze Ezeugwu Ibe Ibrahim Idowu Nnamani Nwachukwu Nwosu Obi Ojo Okafor Okoli Okonkwo Oladipo Olawale Onyekachi Orji Udeh Uzochukwu"],
 ["Gana","Abdul Adjei Alfred Daniel Emmanuel Eric Francis Gideon Ibrahim Isaac Joseph Kofi Kojo Kwaku Kwame Kwadwo Kwesi Richmond Samuel Stephen Thomas","Ababio Abdulai Abubakar Addo Adjei Agyei Agyeman Akoto Amankwah Appiah Asante Badu Boateng Dapaah Donkor Gyasi Koomson Koranteng Mensah Ofori Osei Owusu Sarfo"],
 ["Senegal","Abdou Abdoulaye Aliou Amadou Babacar Boubacar Cheikh Demba Djibril Elimane Habib Ibrahima Idrissa Ismaïla Malick Mamadou Moussa Oumar Pape Samba Sékou","Bâ Baldé Cissé Diagne Diakhaté Diallo Dieng Dièye Diouf Diop Fadiga Fall Faye Gassama Gueye Kane Konté Mbaye Mendy Ndiaye Ndour Sarr Seck Sow Sy"],
 ["Kamerun|Gabon","Alain Alexandre Arnaud Benoît Christian David Éric Fabrice Frank Gaël Guy Hervé Jacques Jean Joël Jules Landry Lionel Marc Martin Paul Roger Samuel Stéphane Yannick","Abessolo Aboubakar Bassey Bikoko Biyogo Ekambi Ebongue Ekomé Engo Etame Ewane Fokou Mba Mbarga Mbina Mebenga Moukoko Mvondo N'Dong Nguema Nkoa Nkoulou Nsame Ondo Owono Tchinda"],
 ["Angola|Yeşil Burun Adaları","Adilson Afonso Agostinho Bruno Carlos Cláudio Dário David Diogo Edmilson Hélio Ivo João Joaquim José Luís Manuel Nelson Paulo Ricardo Tiago Wilson","Almeida Andrade António Baptista Cabral Cardoso Carvalho Costa Domingos Faria Fernandes Ferreira Gomes Lima Lopes Mateus Monteiro Neves Oliveira Pina Ribeiro Tavares Varela Vieira"],
 ["Burundi","Abdoul Alain Alexis Amissi Christian Claude Éric Fiston Gilbert Haruna Jules Keita Lambert Léon Mohammed Patrick Pierre Saidi Youssouf","Bigirimana Bizimana Buregeya Hakizimana Iradukunda Kanyamuneza Manirakoze Mbonimpa Munezero Nahimana Ndikumana Nduwimana Niyonkuru Nsabimana Ntibazonkiza Nshimirimana Rugamba Tuyisenge"],
 ["Etiyopya","Abebe Abel Abubeker Addis Alemayehu Aman Anwar Amanuel Bereket Dawit Demeke Eyob Fekadu Getaneh Henok Kaleb Mesfin Mohammed Samuel Sisay Tadesse Tesfaye Yared Yonas","Abebe Alemu Bekele Birhanu Bogale Dagne Debebe Desta Fikre Gebre Gebremariam Kebede Kiros Mekonnen Melesse Molla Samuel Tadesse Tamrat Tekle Tesfaye Tilahun Tsegaye Yilma"],
 ["Afganistan","Abdul Ahmad Ali Amir Arman Bilal Ehsan Farid Hamid Haroon Hashmat Javid Kabir Masih Milad Noor Omid Rahmat Rohullah Samir Wali Zahid","Ahmadi Akbari Amiri Atai Azizi Hakimi Hashimi Karimi Khalili Mohebbi Mohammadi Nabizada Nazari Noori Rahimi Rahmani Rasouli Saeedi Shahzada Sherzad Wahidi"],
 ["Bangladeş","Abir Adnan Arafat Arif Farhad Faisal Ibrahim Imran Mahbub Mehedi Moin Nahid Nasir Nayeem Rafi Rakib Riyad Rony Sajid Shakil Sohail Tanvir","Ahmed Ali Aziz Bhuiyan Chowdhury Hossain Islam Kabir Khan Mia Molla Morshed Nayeem Rahman Rana Roy Sarker Sikder Sultaan Uddin Zaman"],
 ["Butan","Chimi Dawa Dechen Jampel Jigme Kado Karma Kelzang Kinley Kuenzang Nawang Nima Pema Phurba Rinchen Sonam Tashi Tshering Tshewang Ugyen Utsang","Choden Dechen Dorji Drukpa Jamtsho Jamtshok Lhendup Namgay Norbu Penjor Phuntsho Rinchen Sangay Tenzin Thinley Tobgay Wangchuk Wangdi Wangyel Yangden"],
 ["Laos","Anousone Anousith Bounchan Chanthaphone Keo Khamla Khamman Khampheng Khamphou Khamvan Kittiphong Phathana Phayvanh Phonethip Sombat Somsack Somxay Soulisack Souvanh Viengkham Xayavong","Chanthavong Inthavong Khamvongsa Keoboualapha Khounvichit Lorvanlueangsak Phanthavong Phimmasone Phommasane Phongvichith Phothisane Sengchanh Siharath Sisavath Sivongxay Souksavath Thammavong Vannasouk Xayyasone"],
 ["Papua Yeni Gine|Solomon Adaları|Guam","Aaron Abel Andrew Atu Benjamin Bernard Charles Daniel David Edward George Gavin Ian James Jason Joel John Joseph Justin Kevin Michael Nelson Nicholas Paul Peter Robert Samuel Steven Thomas","Agu Albert Bani Bule Cruz Daro David Gara Gumini Ibrahim Joe Kila Kaona Kora Leka Lilo Marasaini Muta Nalo Rongo Sale Sani Sengi Talo Tangis Tasa Vagi Yaure"],
 ["Çin|Çin Makao ÖİB","Chao Chen Fan Fei Gang Hao Hong Jie Jun Lei Ming Peng Qi Rui Tao Wei Xiang Xin Yang Yi Yuan Zhe","Cai Cao Chen Cui Deng Gao Guo He Hu Huang Jiang Li Lin Liu Luo Ma Sun Tan Wang Wu Xu Yang Yu Zhang Zhao Zhou Zhu",true],
 ["Japonya","Akira Daichi Haruki Haruto Hayato Hiroki Hiroto Jun Kaito Kenta Koki Kota Naoki Ren Riku Ryo Ryota Satoshi Shota Sota Taichi Takuya Yuki Yuta","Abe Endo Fujita Hayashi Honda Inoue Ishikawa Ito Kato Kimura Kondo Kobayashi Matsuda Mori Nakamura Ogawa Saito Sato Suzuki Takahashi Tanaka Watanabe Yamada Yamamoto"],
 ["Güney Kore","Dae-hyun Dong-hyun Hyeon-woo Hyun-jun Jae-hyun Ji-hoon Ji-hwan Ji-hun Jin-woo Jong-min Jun-ho Jun-seo Min-ho Min-jae Min-jun Sang-hyeok Seong-jin Seung-ho Tae-hoon Woo-jin Yeong-jun","An Bae Cho Choi Han Hwang Jang Jeong Jeon Jung Kang Kim Kwon Lee Lim Moon Oh Park Seo Shin Song Yoon",true],
 ["Vietnam","Anh Duy Đức Hải Hiếu Hoàng Hùng Huy Khánh Long Minh Nam Nghĩa Phúc Quang Sơn Thành Tiến Trung Tuấn Việt Vinh","Bùi Cao Đặng Đinh Đỗ Hoàng Huỳnh Lê Nguyễn Phạm Phan Tô Trần Trương Vũ Võ",true],
 ["Tayland","Anan Anuwat Chaiwat Chanon Jakkrit Kittisak Krit Narin Narong Nattapong Pattarapol Phakin Pongsak Sarawut Siwakorn Somchai Supakorn Thanakorn Thiraphat","Boonsuk Chaiwong Intarasit Khamsuk Kongkaew Phanich Phosri Saengkaew Saelim Srisuk Srisuwan Sukprasert Thanasin Thongchai Wongsa Wongyai"],
 ["Endonezya|Malezya|Singapur","Aditya Ahmad Arif Bagas Bayu Dimas Fajar Farhan Fauzan Hadi Haris Irfan Iqbal Muhammad Rizki Syafiq Taufik Wahyu Yoga","Abdullah Akbar Hakim Hidayat Kurniawan Mahendra Nugraha Prakoso Pratama Rahman Ramadhan Saputra Setiawan Siregar Syah Wardana Wijaya"],
 ["Hindistan","Aakash Abhishek Aditya Aman Arjun Armaan Bikash Deepak Dev Gaurav Imran Karan Nikhil Pranav Raj Rahul Rohit Rohan Sandeep Vikram","Ahmad Banerjee Baruah Biswas Das Dutta Ghosh Gogoi Gupta Islam Jain Kumar Mehta Mondal Patel Prasad Rahman Roy Sen Sharma Singh Yadav"],
 ["Fiji|Samoa|Amerikan Samoası","Dan Mika Pita Iosefa Sione Tasi Timi Kalani Manase Malakai Matai Saki Taito Luke Noa Apisai Semi Savenaca Tomasi","Ala Faumuina Folau Galo Kelemete Latu Ma'afu Mata'afa Molia Moala Nacewa Naivalu Pa'ea Ratu Sa'u Taito Tavita Tufele"],
 ["Jamaika|Barbados|Trinidad ve Tobago|Antigua ve Barbuda","Aaron Andre Andrean Antonio Brandon Cameron Carlos Darnell Demario Ethan Jared Jermaine Joel Jordan Josiah Kane Leon Malik Nathan Omar Tariq Tyrese","Beckford Bell Blake Brown Burke Campbell Clarke Ferguson Francis Gordon Grant Green Henry James Joseph Lawrence Lewis Miller Morgan Richards Robinson Simpson Stewart Taylor Thomas Williams Wright"],
].map(([countries,first,last,familyFirst])=>({countries:countries.split("|"),first:first.split(" "),last:last.split(" "),familyFirst}));

const NAME_POOL_BY_COUNTRY=new Map(NAME_POOLS.flatMap(pool=>pool.countries.map(country=>[country,pool])));

function generatedPlayerName(league,id,taken){
 const country=league.country||countryOfLeague(league.name);
 const pool=NAME_POOL_BY_COUNTRY.get(country)||NAME_POOL_BY_COUNTRY.get("İngiltere");
 for(let attempt=0;;attempt++){
   const key=id+"|"+attempt;
   const first=pool.first[Math.floor(fixtureNoise("given|"+key)*pool.first.length)];
   const last=pool.last[Math.floor(fixtureNoise("family|"+key)*pool.last.length)].replaceAll("+"," ");
   const name=pool.familyFirst?last+" "+first:first+" "+last;
   if(!taken?.has(name)){taken?.add(name);return name}
 }
}
function playerMarketQuote(club,index){
 return typeof PLAYER_MARKET_SNAPSHOT==="undefined"?null:PLAYER_MARKET_SNAPSHOT.clubs[club]?.[index]||null;
}

function usesUpdatedMarket(player){
 return Boolean(S.localizedNames||player.realPlayer);
}
function roundMarketValue(value,round=Math.round){
 const unit=value>=1e6?50000:value>=100000?5000:1000;
 return round(value/unit)*unit;
}
function roundedTransferFee(player,fee){
 return usesUpdatedMarket(player)?roundMarketValue(fee):Math.round(fee/50000)*50000;
}
function marketProfileFactor({age,ov,pot,pos}){
 const ageFactor=age<=22?.66+(age-16)*.048:age<=28?1:Math.max(.16,1-(age-28)*.105);
 const ability=2**((ov-64)/11);
 const potential=1+Math.max(0,pot-ov)*Math.max(0,25-age)*.004;
 const position=({GK:.67,CB:.85,RB:.9,LB:.9,ST:1.12,RW:1.1,LW:1.1})[pos]||1;
 return ageFactor*ability*potential*position;
}

function estimatePlayerValue(leaguePower,player,variance=1){
 const level=2**((leaguePower-68)/5.5);
 const years=.86+Math.min(5,player.contract)*.058;
 return Math.max(5000,roundMarketValue(650000*marketProfileFactor(player)*level*years*variance));
}

function openingMarketLimit(club,age){
 if(!CLUB_MARKET_BENCHMARKS.has(club)){
   const clubQuotes=typeof PLAYER_MARKET_SNAPSHOT==="undefined"?{}:PLAYER_MARKET_SNAPSHOT.clubs[club]||{};
   const quotes=Object.values(clubQuotes).map(row=>row[0]).filter(value=>value>0).sort((a,b)=>a-b);
   CLUB_MARKET_BENCHMARKS.set(club,quotes.length>=5?quotes[Math.floor(quotes.length*.75)]:null);
 }
 const benchmark=CLUB_MARKET_BENCHMARKS.get(club);
 const young=age<=22;
 if(benchmark===null)return young?12000000:25000000;
 return Math.max(500000,Math.min(young?18000000:65000000,benchmark*(young?.7:1.6)));
}

function marketReferenceValue(player){
 const base=WORLD_BASE_BY_ID.get(player.id);
 const power=league=>LEAGUES.find(entry=>entry.name===league)?.power??68;
 if(!base)return estimatePlayerValue(power(player.league),{...player,contract:3},.65);
 const leagueFactor=player.league===base.league?1:2**((power(player.league)-power(base.league))/30);
 return base.value*marketProfileFactor(player)/marketProfileFactor(base)*leagueFactor;
}

function repriceFromProfile(player,previousReference,fee=0){
 const reference=marketReferenceValue(player);
 const signal=fee>0?Math.max(-.10,Math.min(.10,(fee/Math.max(1,player.value)-1)*.25)):0;
 if(reference!==previousReference||signal)changeMarketValue(player,reference/previousReference*(1+signal));
}

function restoreMarketBalance(){
 if(S.marketBalance===MARKET_BALANCE_EDITION)return;
 for(const player of WORLD){
   if(player.retiredYear){
     if(player.value!==0){player.value=0;mark(player)}
     continue;
   }
   if(!usesUpdatedMarket(player))continue;
   const base=WORLD_BASE_BY_ID.get(player.id);
   if(player.uncalibratedValue&&S.mods[player.id]?.value!=null){
     player.value*=base.value/player.uncalibratedValue;
   }
   const prior=player.value;
   if(!Number.isFinite(prior)||prior<=0||prior>marketValueCeiling(player)||!Number.isInteger(prior)){
     changeMarketValue(player,1);
   }
   if(prior!==player.value||player.uncalibratedValue)mark(player);
 }
 S.marketBalance=MARKET_BALANCE_EDITION;
}

function playerMarketDetails(player){
 if(!usesUpdatedMarket(player))return "";
 const quote=player.marketQuote;
 if(!quote)return '<div class="sub">Piyasa değeri oyun tahmini</div>';
 const [amount,date,sourceIndex]=quote;
 const [source,url]=PLAYER_MARKET_SNAPSHOT.sources[sourceIndex];
 return `<div class="sub">Başlangıç ${short(amount)} · ${date.split("-").reverse().join(".")} · <a href="${url}" target="_blank" rel="noopener noreferrer">${source}</a></div>`;
}

function restorePlayerMarket(){
 if(S.marketEdition||!S.rosterEdition)return;
 for(const p of WORLD){
   const stored=S.mods[p.id];
   if(!p.realPlayer||p.retiredYear||stored?.value==null)continue;
   const start=WORLD_BASE_BY_ID.get(p.id).value;
   p.value=Math.max(5000,roundMarketValue(start*stored.value/p.legacyValue));
   mark(p);
 }
 S.marketEdition=PLAYER_MARKET_EDITION;
}
