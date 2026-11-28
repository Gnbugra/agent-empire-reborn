// Navigation and common actions are available in these interface languages.
const CORE_LABELS=["Ajans","Görevler","Sezon","Oyuncularım","Teklifler","Sponsor","Personel","Finans","Yatırım","Kayıtlar","İlişkiler","Akademi","Dünya","Takımlar","Yönetim","Kayıt","Kutu","Yeni kariyer","Haftayı ilerlet","Kapat","Kabul et","Reddet","Bulut kayıt"];
const INTERFACE_LOCALES={
 tr:["Türkçe",CORE_LABELS],
 en:["English","Agency|Objectives|Season|My players|Offers|Sponsors|Staff|Finance|Investments|Records|Relations|Academy|World|Clubs|Management|Save|Inbox|New career|Advance week|Close|Accept|Reject|Cloud save"],
 de:["Deutsch","Agentur|Ziele|Saison|Meine Spieler|Angebote|Sponsoren|Personal|Finanzen|Investitionen|Rekorde|Beziehungen|Akademie|Welt|Vereine|Verwaltung|Spielstand|Posteingang|Neue Karriere|Woche fortsetzen|Schließen|Annehmen|Ablehnen|Cloud-Spielstand"],
 es:["Español","Agencia|Objetivos|Temporada|Mis jugadores|Ofertas|Patrocinadores|Personal|Finanzas|Inversiones|Récords|Relaciones|Academia|Mundo|Clubes|Gestión|Partida|Bandeja de entrada|Nueva carrera|Avanzar semana|Cerrar|Aceptar|Rechazar|Guardado en la nube"],
 fr:["Français","Agence|Objectifs|Saison|Mes joueurs|Offres|Sponsors|Personnel|Finances|Investissements|Records|Relations|Académie|Monde|Clubs|Gestion|Sauvegarde|Messagerie|Nouvelle carrière|Avancer d’une semaine|Fermer|Accepter|Refuser|Sauvegarde en ligne"],
 it:["Italiano","Agenzia|Obiettivi|Stagione|I miei giocatori|Offerte|Sponsor|Personale|Finanze|Investimenti|Record|Relazioni|Accademia|Mondo|Club|Gestione|Salvataggio|Posta|Nuova carriera|Avanza di una settimana|Chiudi|Accetta|Rifiuta|Salvataggio cloud"],
 pt:["Português","Agência|Objetivos|Temporada|Meus jogadores|Ofertas|Patrocinadores|Equipa|Finanças|Investimentos|Recordes|Relações|Academia|Mundo|Clubes|Gestão|Jogo guardado|Caixa de entrada|Nova carreira|Avançar semana|Fechar|Aceitar|Recusar|Jogo guardado na nuvem"],
 nl:["Nederlands","Agentschap|Doelen|Seizoen|Mijn spelers|Aanbiedingen|Sponsors|Personeel|Financiën|Investeringen|Records|Relaties|Academie|Wereld|Clubs|Beheer|Opslag|Inbox|Nieuwe carrière|Volgende week|Sluiten|Accepteren|Weigeren|Cloudopslag"],
 ru:["Русский","Агентство|Цели|Сезон|Мои игроки|Предложения|Спонсоры|Персонал|Финансы|Инвестиции|Рекорды|Связи|Академия|Мир|Клубы|Управление|Сохранение|Входящие|Новая карьера|Следующая неделя|Закрыть|Принять|Отклонить|Облачное сохранение"],
 uk:["Українська","Агенція|Цілі|Сезон|Мої гравці|Пропозиції|Спонсори|Персонал|Фінанси|Інвестиції|Рекорди|Зв’язки|Академія|Світ|Клуби|Керування|Збереження|Вхідні|Нова кар’єра|Наступний тиждень|Закрити|Прийняти|Відхилити|Хмарне збереження"],
 pl:["Polski","Agencja|Cele|Sezon|Moi zawodnicy|Oferty|Sponsorzy|Personel|Finanse|Inwestycje|Rekordy|Relacje|Akademia|Świat|Kluby|Zarządzanie|Zapis|Skrzynka|Nowa kariera|Następny tydzień|Zamknij|Zaakceptuj|Odrzuć|Zapis w chmurze"],
 cs:["Čeština","Agentura|Cíle|Sezóna|Moji hráči|Nabídky|Sponzoři|Personál|Finance|Investice|Rekordy|Vztahy|Akademie|Svět|Kluby|Správa|Uložená hra|Doručené|Nová kariéra|Další týden|Zavřít|Přijmout|Odmítnout|Uložení v cloudu"],
 ro:["Română","Agenție|Obiective|Sezon|Jucătorii mei|Oferte|Sponsori|Personal|Finanțe|Investiții|Recorduri|Relații|Academie|Lume|Cluburi|Administrare|Salvare|Mesaje|Carieră nouă|Săptămâna următoare|Închide|Acceptă|Respinge|Salvare în cloud"],
 hu:["Magyar","Ügynökség|Célok|Szezon|Játékosaim|Ajánlatok|Szponzorok|Személyzet|Pénzügyek|Befektetések|Rekordok|Kapcsolatok|Akadémia|Világ|Klubok|Irányítás|Mentés|Beérkező üzenetek|Új karrier|Következő hét|Bezárás|Elfogadás|Elutasítás|Felhőmentés"],
 el:["Ελληνικά","Πρακτορείο|Στόχοι|Σεζόν|Οι παίκτες μου|Προσφορές|Χορηγοί|Προσωπικό|Οικονομικά|Επενδύσεις|Ρεκόρ|Σχέσεις|Ακαδημία|Κόσμος|Σύλλογοι|Διαχείριση|Αποθήκευση|Εισερχόμενα|Νέα καριέρα|Επόμενη εβδομάδα|Κλείσιμο|Αποδοχή|Απόρριψη|Αποθήκευση στο νέφος"],
 ar:["العربية","الوكالة|الأهداف|الموسم|لاعبوني|العروض|الرعاة|الموظفون|المالية|الاستثمارات|الأرقام القياسية|العلاقات|الأكاديمية|العالم|الأندية|الإدارة|الحفظ|الوارد|مسيرة جديدة|الأسبوع التالي|إغلاق|قبول|رفض|حفظ سحابي"],
 hi:["हिन्दी","एजेंसी|लक्ष्य|सीज़न|मेरे खिलाड़ी|प्रस्ताव|प्रायोजक|कर्मचारी|वित्त|निवेश|रिकॉर्ड|संबंध|अकादमी|दुनिया|क्लब|प्रबंधन|सेव|संदेश|नया करियर|अगला सप्ताह|बंद करें|स्वीकार करें|अस्वीकार करें|क्लाउड सेव"],
 id:["Bahasa Indonesia","Agensi|Tujuan|Musim|Pemain saya|Tawaran|Sponsor|Staf|Keuangan|Investasi|Rekor|Relasi|Akademi|Dunia|Klub|Manajemen|Simpanan|Kotak masuk|Karier baru|Minggu berikutnya|Tutup|Terima|Tolak|Simpanan awan"],
 ms:["Bahasa Melayu","Agensi|Matlamat|Musim|Pemain saya|Tawaran|Penaja|Kakitangan|Kewangan|Pelaburan|Rekod|Hubungan|Akademi|Dunia|Kelab|Pengurusan|Simpan|Peti masuk|Kerjaya baharu|Minggu berikutnya|Tutup|Terima|Tolak|Simpanan awan"],
 vi:["Tiếng Việt","Đại diện|Mục tiêu|Mùa giải|Cầu thủ của tôi|Đề nghị|Tài trợ|Nhân viên|Tài chính|Đầu tư|Kỷ lục|Quan hệ|Học viện|Thế giới|Câu lạc bộ|Quản lý|Lưu trò chơi|Hộp thư|Sự nghiệp mới|Tuần tiếp theo|Đóng|Chấp nhận|Từ chối|Lưu đám mây"],
 th:["ไทย","เอเจนซี|เป้าหมาย|ฤดูกาล|นักเตะของฉัน|ข้อเสนอ|ผู้สนับสนุน|เจ้าหน้าที่|การเงิน|การลงทุน|สถิติ|ความสัมพันธ์|อะคาเดมี|โลก|สโมสร|การจัดการ|บันทึก|กล่องข้อความ|เริ่มอาชีพใหม่|สัปดาห์ถัดไป|ปิด|ยอมรับ|ปฏิเสธ|บันทึกบนคลาวด์"],
 ja:["日本語","代理店|目標|シーズン|担当選手|オファー|スポンサー|スタッフ|財務|投資|記録|関係|アカデミー|世界|クラブ|運営|セーブ|受信箱|新しいキャリア|翌週へ|閉じる|受け入れる|断る|クラウドセーブ"],
 ko:["한국어","에이전시|목표|시즌|내 선수|제안|스폰서|직원|재정|투자|기록|관계|아카데미|세계|구단|운영|저장|받은 편지함|새 경력|다음 주|닫기|수락|거절|클라우드 저장"],
 zh:["简体中文","经纪公司|目标|赛季|我的球员|报价|赞助商|员工|财务|投资|纪录|关系|青训学院|世界|俱乐部|管理|存档|收件箱|新生涯|下一周|关闭|接受|拒绝|云存档"]
};
const CORE_TRANSLATIONS=Object.fromEntries(Object.entries(INTERFACE_LOCALES).map(([code,[,labels]])=>
 [code,Object.fromEntries(CORE_LABELS.map((key,index)=>[key,Array.isArray(labels)?labels[index]:labels.split("|")[index]]))]));
