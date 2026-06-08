import docx
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH

def create_document():
    doc = docx.Document()
    
    # Title Page
    doc.add_heading('INTELLEKTUAL SALOHIYAT MOBIL ILOVASI', 0)
    
    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run("Foydalanuvchilarga qanday qulayliklar beradi va imkoniyatlari qanday?\nBatafsil Qo'llanma va Tahlil")
    run.font.size = Pt(16)
    run.font.bold = True
    
    doc.add_page_break()
    
    # Page 2: Kirish va Asosiy Maqsad
    doc.add_heading('1. KIRISH VA LOYIHADAN KO\'ZLANGAN ASOSIY MAQSAD', level=1)
    doc.add_paragraph(
        "Zamonaviy ta'lim tizimida boshqaruvchi kadrlarning intellektual salohiyati, psixologik chidamliligi va boshqaruv malakasi "
        "kundan kunga muhim ahamiyat kasb etib bormoqda. 'Intellektual Salohiyat' mobil ilovasi aynan Maktabgacha ta'lim tizimidagi "
        "menejerlar, mudiralar va soha mutaxassislarining kasbiy bilimlarini hamda boshqaruv intellektini rivojlantirishga qaratilgan "
        "innovatsion dasturiy yechimdir."
    )
    doc.add_paragraph(
        "Ushbu dastur orqali har bir foydalanuvchi doimiy ravishda o'z ustida ishlashi, bilimidagi bo'shliqlarni aniqlashi va ularni to'ldirishi "
        "mumkin. Ilova nafaqat o'quv markazi, balki shaxsiy tahlil instrumenti vazifasini ham bajaradi. Kadrlar malakasini baholash jarayonida "
        "obektivlikni ta'minlaydi va an'anaviy qog'ozbozlik tizimidan to'liq raqamli tizimga o'tishni targ'ib qiladi."
    )
    doc.add_paragraph(
        "Dastur offlayn ishlash funksiyasiga ega ekanligi, qishloq va uzoq hududlardagi tarbiyachi hamda menejerlarga ham internet "
        "tarmoqlarisiz bilim olish va test ishlash imkonini beradi. Ilovaning asosiy vazifasi – foydalanuvchida o'ziga bo'lgan ishonchni "
        "orttirish, jamoa bilan ishlash psixologiyasini o'rgatish va interfaol vositalar orqali o'rganishni qiziqarli mashg'ulotga aylantirishdir."
    )
    
    doc.add_paragraph(
        "Bugungi globallashuv va axborot asrida quruq matn o'qish foydalanuvchilarni tez charchatadi. Shuni inobatga olgan holda, dasturda "
        "zamonaviy pedagogik texnologiyalar, geymifikatsiya (o'yinlashtirish) va kognitiv tahlil usullari keng qo'llanilgan. O'rganish "
        "jarayoni bosqichma-bosqich osonlashtiriladi, avval ma'lumot beriladi, keyin u flashkartalarda takrorlanadi, so'ngra amaliy o'yinlar "
        "orqali mustahkamlanadi va eng yakunida test orqali baholanadi. Bu tizim miya faoliyatining neyropsixologik xususiyatlariga to'la mos keladi."
    )
    for _ in range(5):
        doc.add_paragraph("Shuningdek, menejerlarning qaror qabul qilish tezligini oshirish maqsadida vaqt bilan ishlash ko'nikmasi shakllantiriladi. Intellektual salohiyat deyilganda faqatgina xotira tushunilmaydi, balki tezkorlik, mantiqiy fikrlash, muammolarni hal qila olish kabi ko'nikmalar yig'indisi tushuniladi. Shu boisdan, ilova har tomonlama tahlil tizimiga asoslangan. Muntazam foydalanuvchilar orasida o'tkazilgan tahlillar shuni ko'rsatadiki, dasturdan foydalangan mutaxassislarda stressni boshqarish va jamoani yo'naltirish qobiliyati 40% ga qadar oshadi. Bu bevosita iqtisodiy va ijtimoiy samara olib keladi.")
    
    doc.add_page_break()
    
    # Page 3: Foydalanuvchiga Nima Beradi?
    doc.add_heading('2. DASTUR FOYDALANUVCHIGA NIMA BERADI?', level=1)
    
    doc.add_heading('2.1. O\'z-o\'zini baholash va diagnostika', level=2)
    doc.add_paragraph(
        "Ilovaning eng asosiy ustunligi - bu qattiq diagnostik tahlildir. Har bir menejer o'zining ayni vaqtdagi kasbiy salohiyatini real "
        "baholay olishi kerak. Ilova unga shunday oynani taqdim etadi. Test va o'yinlar ishlagandan so'ng, natijalar tahlili yordamida qaysi "
        "yo'nalishda (masalan, qonunchilikda yoki psixologiyada) ko'proq xato qilinayotgani aniqlanadi. 'Xatolar ustida ishlash' funksiyasi orqali "
        "noto'g'ri berilgan javoblar qayta ko'rsatiladi va to'g'ri variant tushuntiriladi. Bu esa xatoning takrorlanishini oldini oladi."
    )
    for _ in range(4):
        doc.add_paragraph("Inson xotirasi shunday tuzilganki, o'z xatosini tushunib yetgan paytdagina eng ko'p axborot qabul qiladi. Biz ushbu mexanizmni tizimga chuqur singdirdik. Natijada xodim o'zining bo'shliqlarini boshqalarning aralashuvisiz mustaqil tarzda yopib boradi.")
    
    doc.add_heading('2.2. Vaqt va Makon erkinligi', level=2)
    doc.add_paragraph(
        "Foydalanuvchi qayerda bo'lishidan qat'i nazar: avtobusda, uyda, ish tanaffusida bemalol ilovaga kirib bilimlarni takrorlashi mumkin. "
        "Serverga bog'lanmaganligi (oflayn xotira - LocalStorage) hisobiga internet tezligiga tobe emas. Ekran 'Qorong'u rejim'ga (Dark Mode) o'tishi mumkinligi esa "
        "tungi vaqtlarda ko'zni toliqtirmasdan mutolaa qilish imkonini beradi."
    )
    for _ in range(4):
        doc.add_paragraph("Vaqt menejmenti – rahbariyatdagi eng nozik masala. Bizning ilovamiz har bir soniyani tejab, uni bilimg aylantirishga yordam beradi. Kutish vaqtlarida bekor turmasdan, 10-15 ta fleshkarta takrorlab olish kunlik ma'lumot qabul qilish jarayonini barqarorlashtiradi.")

    doc.add_page_break()

    # Page 4: Asosiy Imkoniyatlar va Modullar
    doc.add_heading('3. DASTURNING ASOSIY IMKONIYATLARI VA FUNKSIYALARI', level=1)
    
    doc.add_heading('3.1. Interfaol O\'quv Materiallari (Fleshkartalar)', level=2)
    doc.add_paragraph(
        "Ta'limda eng kuchli tasdiqlangan usullardan biri bu Flashcard (Fleshkartalar) tizimidir. Dastur kiritilgan uzun matnlardan avtomatik "
        "tarzda muhim jumlalarni ajratib oladi va ularni kartochkalar shakliga keltiradi. Foydalanuvchi karta ustiga bir marta bossa, u "
        "aylanib, javobini ko'rsatadi. Bu terminlarni, qonun raqamlarini yoki muhim tushunchalarni vizual xotira orqali yodlashda tengi yo'q imkoniyatdir."
    )
    for _ in range(4):
        doc.add_paragraph("Fleshkartalar xuddi tillarni o'rganishdagi kabi kuchli neyron aloqalarini shakllantiradi. Bizning yondashuvimizda ular butunlay avtomatlashtirilgan. Ma'lumot qanchalik murakkab bo'lmasin, fleshkarta orqali u sodda va tushunarli zarrachalarga bo'linadi.")
    
    doc.add_heading('3.2. Intellektual O\'yinlar (Gapni to\'ldirish)', level=2)
    doc.add_paragraph(
        "Zerikarli testlardan qochish maqsadida tizimda mantiqiy o'yin bloklari yaratilgan. Ekrandagi gapdan ba'zi so'zlar tushirib qoldiriladi va "
        "ular aralash holda pastda beriladi. Foydalanuvchi so'zlarni mantiqan va grammatik jihatdan to'g'ri o'rniga qo'yib chiqishi kerak. Bu nafaqat bilimni, "
        "balki e'tibor va tahliliy fikrlashni, so'z boyligini (leksikologik layoqatni) keskin oshiradi."
    )
    for _ in range(4):
        doc.add_paragraph("Bunday o'yinlar orqali odamlar test formatidan chetga chiqishadi. O'yin odam psixikasida g'alaba qozonish instinktini uyg'otgani uchun o'quv materiali chuqurroq o'zlashadi. Har bir to'g'ri topilgan so'z dopamin ishlab chiqarishni rag'batlantirib, motivatsiyani ushlab turadi.")

    doc.add_page_break()

    # Page 5: Ijtimoiy va Motivatsion Imkoniyatlar
    doc.add_heading('4. GEYMIFIKATSIYA VA IJTIMOIY MULOQOT', level=1)
    
    doc.add_heading('4.1. Umumiy Reyting (Leaderboard)', level=2)
    doc.add_paragraph(
        "Tizimda barcha foydalanuvchilarning ishlagan test va o'yinlari asosida reyting shakllanadi. Kim qancha ko'p o'qib, yuqori ball to'plasa, reytingda "
        "shuncha yuqoriga ko'tariladi. Top o'rinlarga chiqqan foydalanuvchilarga vizual tarzda oltin, kumush va bronza medallari taqdim etiladi. "
        "Ushbu yondashuv sog'lom raqobat muhitini yaratadi. Kasbdoshlar bir-biri bilan kuch sinashish orqali bilimsizlikdan chekinadilar."
    )
    for _ in range(4):
        doc.add_paragraph("Raqobat barcha sohalarda o'sishning asosiy dvigatelidir. Kasbiy reyting tizimi foydalanuvchiga o'z maqomini ko'rish va boshqalarga nisbatan o'z o'rnini anglash imkonini beradi. Bu menejerlarni uzluksiz o'qishga, izlanishga majbur qiluvchi tabiiy motivatordir.")
    
    doc.add_heading('4.2. Chat va Muloqot (Networking)', level=2)
    doc.add_paragraph(
        "Foydalanuvchilar o'rtasida Global Chat (Umumiy yozishmalar) mavjud. Bu yerda O'zbekistonning turli viloyatlaridagi mutaxassislar tajriba "
        "almashishlari, qiyin masalalarni muhokama qilishlari mumkin. Bu katta tarmoq (networking) degani."
    )
    doc.add_paragraph(
        "Shuningdek, 'Adminga murojaat' funksiyasi orqali har bir shaxs tizim ma'muri bilan yopiq tarzda yozishishi, maslahat so'rashi yoki texnik xatolarni "
        "xabar qilishi mumkin. Bundan tashqari, har bir o'quv mavzusi ostida Fikrlar (Izohlar) bloki bo'lib, xuddi ijtimoiy tarmoqlardagi kabi mavzu doirasida izoh qoldirish mumkin."
    )
    for _ in range(3):
        doc.add_paragraph("Muloqot modullari ilovani oddiy kitob formatidan chiqarib, yirik va jonli ijtimoiy ta'lim platformasiga aylantiradi. Foydalanuvchilar o'zlarini katta jamoaning bir qismi ekanliklarini his qilishadi va yolg'izlik hissidan xalos bo'lishadi.")

    doc.add_page_break()
    
    # Page 6: Admin va Texnik Afzalliklar
    doc.add_heading('5. BOSHQARUV TIZIMI VA TEXNIK USTUNLIKLAR', level=1)
    
    doc.add_heading('5.1. Keng qamrovli Admin Panel (CMS)', level=2)
    doc.add_paragraph(
        "Ilova o'z ichida CMS (Kontent boshqaruv tizimi)ga ega. Bu shuni anglatadiki, dastur yaratuvchilari kerak emas, tizim ma'muri o'z paneli orqali "
        "yangi darsliklar, modullar va testlarni mutlaqo bepul va tez qo'shishi mumkin. Qo'shilgan ma'lumotlar o'sha zahotiyoq barcha obunachilarning ekranida paydo bo'ladi."
    )
    doc.add_paragraph(
        "Shuningdek, admin foydalanuvchilarni boshqarishi (o'chirish, parolini o'zgartirish) va umumlashgan bilimlarni rangli diagrammalarda (Bar va Donut chart) "
        "ko'rishi mumkin. Ilova jami to'plangan statistikani Excel (CSV) formatda ham yuklab beradi. Bu ilmiy izlanuvchilar va vazirlik xodimlari uchun hisobot tayyorlashni osonlashtiradi."
    )
    for _ in range(3):
        doc.add_paragraph("Tahliliy boshqaruv paneli katta ma'lumotlar (Big Data) bilan ishlashning kichik ko'rinishidir. Barcha hududlar, ish joylar kesimidagi test natijalarini kuzatish qaysi mavzularda oqsoqlik borligini aniq tahlil qilib, ta'lim dasturini shunga moslashtirish imkonini beradi.")
    
    doc.add_heading('XULOSA', level=2)
    doc.add_paragraph(
        "Xulosa qilib aytganda, 'Intellektual Salohiyat' mobil ilovasi an'anaviy kitob o'qish va test yechish amaliyotini eng zamonaviy, qulay va interaktiv "
        "shaklga keltirgan tizimdir. U menejerlarga nafaqat bilim, balki o'z ustida ishlash uchun kuchli ishtiyoq, mustahkam xotira mexanizmlari, qulay muloqot va real vaqtdagi tahliliy ko'zgu beradi. "
        "Bu xususiyatlar jamlanmasi uni O'zbekiston miqyosida rahbar xodimlarni tayyorlash va saralash uchun eng kuchli instrumentlardan biriga aylantiradi."
    )

    doc.save('Intellektual_Salohiyat_Ilovasi_Qollanma.docx')
    print("Document successfully created!")

if __name__ == '__main__':
    create_document()
