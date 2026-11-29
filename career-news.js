const NEWS_CATEGORIES={
 transfer:{label:"Transfer",icon:"work"},
 bonus:{label:"Bonus ve sponsor",icon:"account_balance_wallet"},
 contract:{label:"Sözleşme",icon:"calendar_month"},
 academy:{label:"Scout ve akademi",icon:"search"},
 honours:{label:"Milli takım ve ödül",icon:"trophy"},
 career:{label:"Kariyer",icon:"groups"},
 general:{label:"Ajans",icon:"inbox"}
};
const NEWS_PAGE_SIZE=48;
let newsLimit=NEWS_PAGE_SIZE;

function addNews(category,message,player){
 const entry={category,text:message,at:calendarWeek(S.year,Math.min(S.week,52))};
 if(player)entry.playerId=player.id;
 S.inbox.unshift(entry);
}

function validNewsEntry(entry){
 return typeof entry==="string"||Boolean(entry&&typeof entry.text==="string"&&
   typeof entry.category==="string"&&Object.hasOwn(NEWS_CATEGORIES,entry.category)&&
   Number.isSafeInteger(entry.at)&&entry.at>0&&
   (entry.playerId===undefined||(Number.isSafeInteger(entry.playerId)&&entry.playerId>0)));
}

function newsText(entry){
 return typeof entry==="string"?entry:entry.text;
}

function serializeCareer(career){
 if(career.phase!=="career")return JSON.stringify(career);
 const entries=career.inbox.flatMap((entry,index)=>typeof entry==="string"?[]:[{index,...entry}]);
 const newsDetails=entries.length?{version:career.version,entries}:undefined;
 return JSON.stringify({...career,inbox:career.inbox.map(newsText),newsDetails});
}

function restoreNews(career){
 const details=career.newsDetails;
 if(details?.version===career.version&&Array.isArray(details?.entries)){
   for(const entry of details.entries){
     if(typeof entry==="object"&&validNewsEntry(entry)&&Number.isInteger(entry.index)&&entry.index>=0&&
        career.inbox[entry.index]===entry.text){
       const {index,...news}=entry;
       career.inbox[index]=news;
     }
   }
 }
 delete career.newsDetails;
}

function newsCategory(entry){
 if(typeof entry!=="string")return entry.category;
 if(/mill[iî] (takım|kadrosu|kupa)|sezonun oyuncusu|şampiyon|gol kralı/i.test(entry))return "honours";
 if(/akademi|altyapı|scout|gelişim raporu|genç aday/i.test(entry))return "academy";
 if(/sponsor|bonus|performans primi/i.test(entry))return "bonus";
 if(/transfer|kirala|ön anlaşma|komisyon:/i.test(entry))return "transfer";
 if(/sözleşme|serbest kaldı|talepte bulundu/i.test(entry))return "contract";
 if(/futbolu bıraktı|emekli oldu|sakatlandı|rakip ajans/i.test(entry))return "career";
 return "general";
}

function playerInitials(name){
 return name.trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join("").toLocaleUpperCase("tr-TR");
}

function newsRow(entry,category){
 const player=WORLD_BY_ID.get(entry.playerId);
 const {label,icon}=NEWS_CATEGORIES[category];
 const mark=player
   ?`<span class="news-symbol news-initials" aria-hidden="true">${escapeHTML(playerInitials(player.name))}</span>`
   :`<span class="news-symbol ui-icon" aria-hidden="true">${icon}</span>`;
 const date=typeof entry==="string"?"":` · ${weekLabel(entry.at)}`;
 const details=`${mark}<span class="news-content"><small>${label}${date}</small><span>${escapeHTML(newsText(entry))}</span></span>`;
 const body=player
   ?`<button class="news-row news-link" type="button" data-act="player" data-id="${player.id}">${details}<span class="news-chevron" aria-hidden="true">›</span></button>`
   :`<div class="news-row">${details}</div>`;
 return `<li class="news-item news-${category}" tabindex="-1">${body}</li>`;
}

function renderNews(){
 const category=$("newsFilter").value;
 const matches=S.inbox.map(entry=>({entry,category:newsCategory(entry)}))
   .filter(item=>category==="all"||item.category===category);
 const list=$("inboxList"),empty=$("newsEmpty");
 list.innerHTML=matches.slice(0,newsLimit).map(item=>newsRow(item.entry,item.category)).join("");
 $("newsCount").textContent=`${matches.length.toLocaleString("tr-TR")} haber`;
 $("newsMore").hidden=matches.length<=newsLimit;
 empty.hidden=Boolean(matches.length);
 empty.textContent=S.inbox.length?"Bu kategoride haber yok.":"Henüz haber yok. Ajansında yaşanan gelişmeler burada görünecek.";
}

function showOlderNews(){
 const next=$("inboxList").childElementCount;
 newsLimit+=NEWS_PAGE_SIZE;
 renderNews();
 $("inboxList").children[next]?.focus();
}

function showNewsHelp(){
 modal(`<div class="card"><h3>Haberler</h3>
   <p class="muted">En yeni haberler en üstte. Kategori seçerek transferleri, bonusları, sözleşmeleri, Scout raporlarını veya ödülleri bulabilirsin.</p>
   <p class="muted">Ok işareti olan bir habere dokunduğunda oyuncunun profili açılır.</p>
   ${S.inbox.length?'<button class="ghost" type="button" data-act="confirmClearNews">Haber geçmişini temizle</button>':""}
 </div>`);
}

function confirmClearNews(){
 modal(`<div class="card"><h3>Haber geçmişi silinsin mi?</h3>
   <p class="muted">Ajansın, oyuncuların ve kayıtlı kariyerin korunur.</p>
   <button class="danger" type="button" data-act="clearInbox">Tüm haberleri sil</button>
   <button class="ghost" type="button" data-act="newsHelp">Vazgeç</button>
 </div>`);
}

$("newsFilter").replaceChildren(new Option("Tümü","all"),...Object.entries(NEWS_CATEGORIES)
 .map(([value,{label}])=>new Option(label,value)));
$("newsFilter").addEventListener("change",()=>{
 newsLimit=NEWS_PAGE_SIZE;
 renderNews();
});
