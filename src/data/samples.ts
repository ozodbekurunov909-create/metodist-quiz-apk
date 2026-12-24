import type { SampleDocument } from '../types/quiz';

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  {
    id: 'cell-respiration',
    title: {
      uz: 'Hujayra nafas olishi va ATF sintezi',
      tg: 'Нафаскашии ҳуҷайра ва синтези АТФ',
      ru: 'Клеточное дыхание и синтез АТФ',
      en: 'Cellular Respiration & ATP Synthesis',
    },
    subtitle: {
      uz: 'Biologiya konspekti · 3 sahifa',
      tg: 'Конспекти биология · 3 саҳифа',
      ru: 'Конспект по биологии · 3 стр.',
      en: 'Biology handout · 3 pages',
    },
    sourceLabel: 'biologiya_nafas_olish.pdf',
    sourceText: `[Sahifa 1]
Hujayra nafas olishi — organik moddalarning (asosan glyukozaning) bosqichma-bosqich parchalanib, hujayra uchun universal energiya manbai bo‘lgan ATF (adenozintrifosfat) molekulalarining hosil bo‘lish jarayonidir. Bu jarayon aerob (kislorodli) va anaerob (kislorodsiz) yo‘llar bilan amalga oshishi mumkin.
Glikoliz — hujayra nafas olishining birinchi bosqichi bo‘lib, sitoplazmada kechadi va kislorodni talab qilmaydi. Bitta glyukoza molekulasi (6 uglerodli) ikkita piruvat molekulasiga (3 uglerodli) parchalanadi. Natijada sof foyda sifatida 2 ta ATF va 2 ta NADH molekulasi hosil bo‘ladi.

[Sahifa 2]
Krebs sikli (limon kislota sikli) mitoxondriya matriksida sodir bo‘ladi. Piruvat avval asetil-KoA ga aylanadi va siklga kiradi. Bir molekula glyukozadan hosil bo‘lgan ikkita asetil-KoA to‘liq oksidlanganda 4 ta CO2 ajralib chiqadi, 2 ta ATF (yoki GTF), 6 ta NADH va 2 ta FADH2 hosil bo‘ladi.
Krebs siklining asosiy vazifasi bevosita ko‘p ATF ishlab chiqarish emas, balki elektron tashuvchi koenzimlarni (NADH va FADH2) yig‘ib berishdir. Kislorod yetishmagan sharoitda sut kislotali yoki spirtli bijg‘ish yuz beradi, bu esa faqat glikoliz darajasidagi 2 ta ATF bilan cheklanadi.

[Sahifa 3]
Oksidlovchi fosforillanish mitoxondriyaning ichki membranasidagi kristlarda joylashgan elektron transport zanjirida kechadi. NADH va FADH2 dan uzatilgan elektronlar energiyasi protonlarni (H+) membranalararo bo‘shliqqa haydashga sarflanadi va elektrokimyoviy gradient yaratadi.
Kislorod elektron transport zanjirida oxirgi elektron akseptori vazifasini bajaradi va protonlar bilan qo‘shilib suv (H2O) hosil qiladi. ATF-sintaza fermenti orqali protonlar matriksga qaytganda bitta glyukoza molekulasidan jami 30–32 ta ATF sintezlanadi. Shu sababli aerob nafas olish anaerob bijg‘ishga qaraganda ancha samarali hisoblanadi.`,
    quiz: {
      questions: [
        {
          id: 'q_1',
          type: 'mcq',
          topic: 'Glikoliz',
          difficulty: 'easy',
          question:
            'Glikoliz bosqichi hujayraning qaysi qismida kechadi va unda bitta glyukoza molekulasidan sof foyda sifatida nechta ATF hosil bo‘ladi?',
          options: [
            { id: 'A', text: 'Mitoxondriya matriksida, 6 ta ATF' },
            { id: 'B', text: 'Sitoplazmada, 2 ta ATF' },
            { id: 'C', text: 'Ichki membrana kristlarida, 30–32 ta ATF' },
            { id: 'D', text: 'Sitoplazmada, 4 ta ATF va 4 ta CO2' },
          ],
          correct_option_id: 'B',
          explanation:
            'Matnga ko‘ra, glikoliz sitoplazmada kislorodsiz kechadi va bitta glyukoza molekulasidan sof 2 ta ATF hamda 2 ta NADH hosil bo‘ladi. Mitoxondriya matriksida Krebs sikli kechadi, kristlarda esa 30–32 ta ATF beruvchi oksidlovchi fosforillanish sodir bo‘ladi.',
          source_chunk:
            'Glikoliz — hujayra nafas olishining birinchi bosqichi bo‘lib, sitoplazmada kechadi va kislorodni talab qilmaydi... Natijada sof foyda sifatida 2 ta ATF va 2 ta NADH molekulasi hosil bo‘ladi.',
          page_or_slide: 1,
        },
        {
          id: 'q_2',
          type: 'open_qa',
          topic: 'Krebs sikli',
          difficulty: 'medium',
          question:
            'Nima uchun Krebs siklining asosiy ahamiyati bevosita ko‘p miqdorda ATF ishlab chiqarishda emas, balki keyingi bosqichga tayyorgarlikda ko‘rinadi?',
          key_points: [
            'Krebs sikli bir glyukozadan atigi 2 ta ATF (yoki GTF) beradi.',
            'Asosiy mahsulotlari sifatida elektron tashuvchi NADH (6 ta) va FADH2 (2 ta) yig‘iladi.',
            'Ushbu koenzimlar keyingi bosqich — oksidlovchi fosforillanishga elektron yetkazib beradi.',
            'Bevosita jarayon mitoxondriya matriksida asetil-KoA ning to‘liq oksidlanishi orqali kechadi.',
          ],
          source_chunk:
            'Krebs siklining asosiy vazifasi bevosita ko‘p ATF ishlab chiqarish emas, balki elektron tashuvchi koenzimlarni (NADH va FADH2) yig‘ib berishdir.',
          page_or_slide: 2,
        },
        {
          id: 'q_3',
          type: 'mcq',
          topic: 'Oksidlovchi fosforillanish',
          difficulty: 'hard',
          question:
            'Elektron transport zanjirida kislorodning aniq vazifasi nimadan iborat?',
          options: [
            { id: 'A', text: 'Glyukozani ikkita piruvat molekulasiga parchalash' },
            { id: 'B', text: 'Protonlarni membranalararo bo‘shliqqa faol haydash' },
            { id: 'C', text: 'Oxirgi elektron akseptori bo‘lib, protonlar bilan suv (H2O) hosil qilish' },
            { id: 'D', text: 'Piruvatni asetil-KoA ga aylantirib, CO2 ajratish' },
          ],
          correct_option_id: 'C',
          explanation:
            'Kislorod elektron transport zanjirida oxirgi elektron akseptori rolini bajaradi va protonlar bilan birikib suv (H2O) hosil qiladi. A variant glikolizga, D variant Krebs sikli kirish bosqichiga tegishli, protonlarni haydash esa elektronlar energiyasi hisobiga bajariladi.',
          source_chunk:
            'Kislorod elektron transport zanjirida oxirgi elektron akseptori vazifasini bajaradi va protonlar bilan qo‘shilib suv (H2O) hosil qiladi.',
          page_or_slide: 3,
        },
        {
          id: 'q_4',
          type: 'open_qa',
          topic: 'Aerob va anaerob samaradorlik',
          difficulty: 'medium',
          question:
            'Aerob nafas olish nima sababdan kislorodsiz bijg‘ishga nisbatan energiya jihatdan ancha samaraliroq?',
          key_points: [
            'Kislorod yetishmaganda bijg‘ish faqat glikoliz bosqichidagi 2 ta ATF bilan cheklanadi.',
            'Aerob sharoitda elektron transport zanjiri proton gradientini hosil qiladi.',
            'ATF-sintaza fermenti orqali jami 30–32 ta ATF sintezlanadi.',
            'Kislorod elektronlarning oxirgi akseptori bo‘lib, zanjirning uzluksiz ishlashini ta’minlaydi.',
          ],
          source_chunk:
            'ATF-sintaza fermenti orqali protonlar matriksga qaytganda bitta glyukoza molekulasidan jami 30–32 ta ATF sintezlanadi. Shu sababli aerob nafas olish anaerob bijg‘ishga qaraganda ancha samarali hisoblanadi.',
          page_or_slide: 3,
        },
        {
          id: 'q_5',
          type: 'mcq',
          topic: 'Glikoliz',
          difficulty: 'medium',
          question:
            'Agar muhitda kislorod mutlaqo bo‘lmasa, qaysi bosqichning o‘zi hujayraga minimal energiya berishda davom etishi mumkin?',
          options: [
            { id: 'A', text: 'Elektron transport zanjiri' },
            { id: 'B', text: 'Glikoliz va bijg‘ish' },
            { id: 'C', text: 'Asetil-KoA ning to‘liq oksidlanishi' },
            { id: 'D', text: 'ATF-sintaza orqali proton oqimi' },
          ],
          correct_option_id: 'B',
          explanation:
            'Matnda kislorodsiz sharoitda sut kislotali yoki spirtli bijg‘ish yuz berib, energiya faqat glikoliz darajasidagi 2 ta ATF bilan cheklanishi qayd etilgan. Qolgan uchala variant kislorodli aerob bosqichlarga xos.',
          source_chunk:
            'Kislorod yetishmagan sharoitda sut kislotali yoki spirtli bijg‘ish yuz beradi, bu esa faqat glikoliz darajasidagi 2 ta ATF bilan cheklanadi.',
          page_or_slide: 2,
        },
        {
          id: 'q_6',
          type: 'open_qa',
          topic: 'Energiya gradienti',
          difficulty: 'hard',
          question:
            'Mitoxondriya ichki membranasida ATF-sintaza ishlashi uchun zarur bo‘lgan elektrokimyoviy gradient qanday hosil bo‘ladi?',
          key_points: [
            'NADH va FADH2 koenzimlari elektronlarni transport zanjiriga uzatadi.',
            'Elektronlarning energiyasi protonlarni (H+) membranalararo bo‘shliqqa haydashga sarflanadi.',
            'Natijada ichki membrana ikki tomonida elektrokimyoviy proton gradienti yuzaga keladi.',
            'Protonlar ATF-sintaza orqali matriksga qaytganda ATF sintezlanadi.',
          ],
          source_chunk:
            'NADH va FADH2 dan uzatilgan elektronlar energiyasi protonlarni (H+) membranalararo bo‘shliqqa haydashga sarflanadi va elektrokimyoviy gradient yaratadi.',
          page_or_slide: 3,
        },
      ],
    },
  },
  {
    id: 'legal-himoya',
    title: {
      uz: 'Odam savdosiga qarshi kurashish qonunchiligi',
      tg: 'Қонунгузории муқовимат ба савдои одамон',
      ru: 'Законодательство о противодействии торговле людьми',
      en: 'Anti-Trafficking Legal Framework',
    },
    subtitle: {
      uz: 'Huquqiy ma’lumotnoma · 2 sahifa',
      tg: 'Маълумотномаи ҳуқуқӣ · 2 саҳифа',
      ru: 'Правовая справка · 2 стр.',
      en: 'Legal brief · 2 pages',
    },
    sourceLabel: 'huquqiy_asos_tj.docx',
    sourceText: `[Sahifa 1]
Tojikiston Respublikasining «Дар бораи муқовимат ба савдои одамон ва расонидани кӯмак ба қурбониёни савдои одамон» Qonuni (2014-yil 26-iyul, №1096) odam savdosiga qarshi kurashishning huquqiy va tashkiliy asoslarini belgilaydi. Qonun uch asosiy yo‘nalishni qamrab oladi: jinoyatning oldini olish, aybdorlarni javobgarlikka tortish va jabrlanuvchilarni himoya qilish hamda reabilitatsiya etish.
Tojikiston Respublikasi Jinoyat kodeksining 130¹-moddasida odam savdosi uchun jinoiy javobgarlik nazarda tutilgan. Ushbu modda shaxsni majburiy mehnat, shahvoniy ekspluatatsiya, qullikka o‘xshash holatlar yoki inson a’zolarini olish maqsadida yollash, tashish, topshirish, yashirish yoki qabul qilish harakatlarini jinoyat sifatida baholaydi.

[Sahifa 2]
Qonunchilik va maxfiylik qoidalariga muvofiq, jabrlanuvchining shaxsiy ma’lumotlarini, ismi-sharifini yoki yuzi ochiq ko‘rinadigan tasvir va videolarni uning roziligisiz va vakolatli organ ruxsatisiz oshkor qilish qat’iy taqiqlanadi. Bunday ma’lumotlar faqat vakolatli davlat idoralari va mas’ul xodimlar tomonidan tasdiqlangan rasmiy hujjat asosida e’lon qilinadi.
Aholiga rasmiy huquqiy axborot berishda har bir xabarda aniq sana va rasmiy manba (qonun, kodeks moddasi yoki vakolatli idora hujjati) ko‘rsatilishi shart. Manbasiz va tasdiqlanmagan xabarlarni tarqatish hamda jabrlanuvchini ayblash yoki kamsitish mutlaqo mumkin emas.`,
    quiz: {
      questions: [
        {
          id: 'q_1',
          type: 'mcq',
          topic: 'Asosiy qonun',
          difficulty: 'easy',
          question:
            '2014-yil 26-iyuldagi №1096-sonli Qonunda odam savdosiga qarshi kurashishning qaysi uch asosiy yo‘nalishi belgilangan?',
          options: [
            { id: 'A', text: 'Faqat jazo berish, chegara nazorati va axborot cheklash' },
            { id: 'B', text: 'Oldini olish, javobgarlikka tortish va jabrlanuvchilarni himoya/reabilitatsiya qilish' },
            { id: 'C', text: 'Migratsiya ruxsatnomasi, jarima va ommaviy tekshiruv' },
            { id: 'D', text: 'Soliq nazorati, tibbiy ko‘rik va sud jarayonini yopish' },
          ],
          correct_option_id: 'B',
          explanation:
            'Qonun matnida uch asosiy yo‘nalish sifatida jinoyatning oldini olish, aybdorlarni javobgarlikka tortish va jabrlanuvchilarni himoya qilish hamda reabilitatsiya etish aniq ko‘rsatilgan.',
          source_chunk:
            'Qonun uch asosiy yo‘nalishni qamrab oladi: jinoyatning oldini olish, aybdorlarni javobgarlikka tortish va jabrlanuvchilarni himoya qilish hamda reabilitatsiya etish.',
          page_or_slide: 1,
        },
        {
          id: 'q_2',
          type: 'open_qa',
          topic: 'Maxfiylik va axborot xavfsizligi',
          difficulty: 'medium',
          question:
            'Jabrlanuvchining shaxsiy ma’lumotlarini himoya qilish va rasmiy axborot e’lon qilish bo‘yicha qanday majburiy talablar o‘rnatilgan?',
          key_points: [
            'Ismi-sharif, shaxsiy ma’lumot va yuzi ochiq tasvir/videolarni oshkor qilish qat’iy taqiqlanadi.',
            'Axborot faqat vakolatli idora va mas’ul xodimlar tomonidan tasdiqlangan hujjat asosida beriladi.',
            'Har bir xabarda aniq sana va rasmiy manba ko‘rsatilishi shart.',
            'Jabrlanuvchini ayblash, kamsitish yoki tasdiqlanmagan xabar tarqatish taqiqlanadi.',
          ],
          source_chunk:
            'jabrlanuvchining shaxsiy ma’lumotlarini, ismi-sharifini yoki yuzi ochiq ko‘rinadigan tasvir va videolarni uning roziligisiz va vakolatli organ ruxsatisiz oshkor qilish qat’iy taqiqlanadi.',
          page_or_slide: 2,
        },
        {
          id: 'q_3',
          type: 'mcq',
          topic: 'Jinoyat kodeksi 130¹-modda',
          difficulty: 'medium',
          question:
            'Tojikiston Respublikasi Jinoyat kodeksining qaysi moddasi odam savdosi uchun jinoiy javobgarlikni belgilaydi?',
          options: [
            { id: 'A', text: '130¹-modda' },
            { id: 'B', text: '1096-modda' },
            { id: 'C', text: '26-modda' },
            { id: 'D', text: '115-modda' },
          ],
          correct_option_id: 'A',
          explanation:
            'Manbaga ko‘ra, Jinoyat kodeksining 130¹-moddasida odam savdosi uchun jinoiy javobgarlik nazarda tutilgan. 1096 — bu 2014-yil 26-iyuldagi Qonunning raqami.',
          source_chunk:
            'Tojikiston Respublikasi Jinoyat kodeksining 130¹-moddasida odam savdosi uchun jinoiy javobgarlik nazarda tutilgan.',
          page_or_slide: 1,
        },
        {
          id: 'q_4',
          type: 'open_qa',
          topic: 'Rasmiy manba talabi',
          difficulty: 'easy',
          question:
            'Nima uchun aholiga huquqiy axborot tarqatishda sana va rasmiy manbani ko‘rsatish shart hisoblanadi?',
          key_points: [
            'Har bir xabar aniq sana va rasmiy hujjatga (qonun, kodeks moddasi, vakolatli idora) tayanishi lozim.',
            'Bu manbasiz va tasdiqlanmagan xabarlar tarqalishining oldini oladi.',
            'Rasmiy ma’lumot faqat vakolatli idoralar tomonidan tasdiqlanadi.',
          ],
          source_chunk:
            'Aholiga rasmiy huquqiy axborot berishda har bir xabarda aniq sana va rasmiy manba (qonun, kodeks moddasi yoki vakolatli idora hujjati) ko‘rsatilishi shart.',
          page_or_slide: 2,
        },
      ],
    },
  },
  {
    id: 'http-slides',
    title: {
      uz: 'HTTP protokoli va REST arxitekturasi',
      tg: 'Протоколи HTTP ва меъмории REST',
      ru: 'Протокол HTTP и архитектура REST',
      en: 'HTTP Protocol & REST Architecture',
    },
    subtitle: {
      uz: 'Ma’ruza slaydlari · 4 slayd',
      tg: 'Слайдҳои лексия · 4 слайд',
      ru: 'Слайды лекции · 4 слайда',
      en: 'Lecture slides · 4 slides',
    },
    sourceLabel: 'web_http_rest.pptx',
    sourceText: `[Slayd 1]
HTTP (HyperText Transfer Protocol) — klient (brauzer yoki ilova) va server o‘rtasida ma’lumot almashish uchun mo‘ljallangan holatsiz (stateless) protokol. Holatsiz degani — server har bir so‘rovni oldingi so‘rovlarga bog‘liq bo‘lmagan holda mustaqil qayta ishlaydi.

[Slayd 2]
Asosiy HTTP metodlari: GET resursni o‘qish uchun ishlatiladi va xavfsiz (safe) hamda idempotent hisoblanadi. POST yangi resurs yaratadi va idempotent emas. PUT mavjud resursni to‘liq almashtiradi va idempotent. DELETE resursni o‘chirish uchun xizmat qiladi.

[Slayd 3]
Holat kodlari (Status Codes): 2xx — muvaffaqiyatli (200 OK, 201 Created). 3xx — yo‘naltirish (301, 304 Not Modified). 4xx — klient xatosi (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found). 5xx — server xatosi (500 Internal Server Error, 503 Service Unavailable).

[Slayd 4]
Keshlash (Caching) tarmoq yuklamasini kamaytiradi. Server ETag yoki Cache-Control sarlavhalarini yuboradi. Agar klientdagi kesh eskirgan bo‘lmasa, server butun ma’lumot o‘rniga 304 Not Modified javobini qaytaradi.`,
    quiz: {
      questions: [
        {
          id: 'q_1',
          type: 'mcq',
          topic: 'HTTP holatsizligi',
          difficulty: 'easy',
          question: 'HTTP protokolining "stateless" (holatsiz) ekanligi nimani anglatadi?',
          options: [
            { id: 'A', text: 'Server hech qanday ma’lumotni diskda saqlamaydi' },
            { id: 'B', text: 'Har bir so‘rov oldingi so‘rovlardan mustaqil qayta ishlanadi' },
            { id: 'C', text: 'Faqat GET so‘rovlari qabul qilinadi' },
            { id: 'D', text: 'Brauzer kesh sarlavhalarini e’tiborsiz qoldiradi' },
          ],
          correct_option_id: 'B',
          explanation:
            'Matnga ko‘ra, holatsiz (stateless) deganda server har bir so‘rovni oldingi so‘rovlarga bog‘liq bo‘lmagan holda mustaqil qayta ishlashi tushuniladi.',
          source_chunk:
            'Holatsiz degani — server har bir so‘rovni oldingi so‘rovlarga bog‘liq bo‘lmagan holda mustaqil qayta ishlaydi.',
          page_or_slide: 1,
        },
        {
          id: 'q_2',
          type: 'mcq',
          topic: 'HTTP metodlari',
          difficulty: 'medium',
          question: 'Qaysi HTTP metodi yangi resurs yaratish uchun ishlatiladi va idempotent emas?',
          options: [
            { id: 'A', text: 'GET' },
            { id: 'B', text: 'PUT' },
            { id: 'C', text: 'POST' },
            { id: 'D', text: 'DELETE' },
          ],
          correct_option_id: 'C',
          explanation:
            'POST metodi yangi resurs yaratadi va idempotent emas. GET xavfsiz va idempotent, PUT ham mavjud resursni almashtiruvchi idempotent metoddir.',
          source_chunk: 'POST yangi resurs yaratadi va idempotent emas.',
          page_or_slide: 2,
        },
        {
          id: 'q_3',
          type: 'open_qa',
          topic: 'Keshlash',
          difficulty: 'medium',
          question:
            'ETag va Cache-Control sarlavhalari tarmoq yuklamasini kamaytirishda qanday rol o‘ynaydi?',
          key_points: [
            'Server javobga ETag yoki Cache-Control sarlavhalarini qo‘shadi.',
            'Klient mavjud nusxaning yangiligini ushbu sarlavhalar orqali tekshiradi.',
            'Agar kesh eskirgan bo‘lmasa, server to‘liq ma’lumot o‘rniga 304 Not Modified qaytaradi.',
          ],
          source_chunk:
            'Agar klientdagi kesh eskirgan bo‘lmasa, server butun ma’lumot o‘rniga 304 Not Modified javobini qaytaradi.',
          page_or_slide: 4,
        },
        {
          id: 'q_4',
          type: 'mcq',
          topic: 'Holat kodlari',
          difficulty: 'easy',
          question: 'Klient ruxsat (autentifikatsiya) bilan bog‘liq xatoga yo‘l qo‘yganda qaysi guruh kodlari qaytadi?',
          options: [
            { id: 'A', text: '2xx (200, 201)' },
            { id: 'B', text: '3xx (301, 304)' },
            { id: 'C', text: '4xx (401, 403)' },
            { id: 'D', text: '5xx (500, 503)' },
          ],
          correct_option_id: 'C',
          explanation:
            '4xx guruhi klient xatolarini bildiradi: 400 Bad Request, 401 Unauthorized, 403 Forbidden va 404 Not Found.',
          source_chunk:
            '4xx — klient xatosi (400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found).',
          page_or_slide: 3,
        },
      ],
    },
  },
];
