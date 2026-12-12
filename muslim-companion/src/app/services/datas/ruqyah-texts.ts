import type { DuaText } from './dua-texts';

/**
 * The Ruqyah page's Quran passages, in the order of RUQYAH_PARTS: title, pronunciation and
 * meaning in the app's languages. The meanings are plain renderings of the sense, not quotes
 * of any published translation. Bangla and English meanings still come from ruqyah.json.
 */
export interface RuqyahText extends DuaText {
  title: Record<string, string>;
}

export const RUQYAH_TEXTS: RuqyahText[] = [
  {
    title: {
      en: 'Surah al-Fatihah', bn: 'সূরা ফাতিহা', ar: 'سورة الفاتحة', ur: 'سورۃ الفاتحہ', fa: 'سوره فاتحه', hi: 'सूरह अल-फ़ातिहा',
      id: 'Surah Al-Fatihah', ms: 'Surah Al-Fatihah', tr: 'Fâtiha Suresi', fr: 'Sourate Al-Fatiha', es: 'Sura Al-Fatiha',
      pt: 'Surata Al-Fatiha', de: 'Sure Al-Fatiha', ru: 'Сура аль-Фатиха', zh: '开端章', sw: 'Sura Al-Fatiha',
    },
    pron: {
      latin: "Bismillahir-rahmanir-rahim. Alhamdu lillahi rabbil-'alamin. Ar-rahmanir-rahim. Maliki yawmid-din. Iyyaka na'budu wa iyyaka nasta'in. Ihdinas-siratal-mustaqim. Siratal-ladhina an'amta 'alayhim, ghayril-maghdubi 'alayhim wa lad-dallin.",
      bn: 'বিসমিল্লাহির রাহমানির রাহীম। আলহামদু লিল্লাহি রাব্বিল আলামীন। আর-রাহমানির রাহীম। মালিকি ইয়াওমিদ্দীন। ইয়্যাকা না\'বুদু ওয়া ইয়্যাকা নাসতাঈন। ইহদিনাস সিরাতাল মুসতাকীম। সিরাতাল্লাযীনা আন\'আমতা আলাইহিম, গাইরিল মাগদূবি আলাইহিম ওয়ালাদ দোয়াল্লীন।',
      hi: 'बिस्मिल्लाहिर रहमानिर रहीम। अल्हम्दु लिल्लाहि रब्बिल आलमीन। अर-रहमानिर रहीम। मालिकि यौमिद दीन। इय्याका नअ्बुदु व इय्याका नस्तईन। इह्दिनस सिरातल मुस्तक़ीम। सिरातल्लज़ीना अन्अम्ता अलैहिम, ग़ैरिल मग़ज़ूबि अलैहिम व लज़्ज़ाल्लीन।',
      ru: 'Бисмилляхи-р-рахмани-р-рахим. Аль-хамду ли-Лляхи рабби-ль-\'алямин. Ар-рахмани-р-рахим. Малики йауми-д-дин. Иййака на\'буду ва иййака наста\'ин. Ихдина-с-сырата-ль-мустакым. Сырата-ллязина ан\'амта \'аляйхим, гайри-ль-магдуби \'аляйхим ва ля-д-даллин.',
      tr: "Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbi'l-âlemîn. Errahmânirrahîm. Mâliki yevmi'd-dîn. İyyâke na'büdü ve iyyâke neste'în. İhdine's-sırâta'l-müstakîm. Sırâtallezîne en'amte aleyhim ğayri'l-mağdûbi aleyhim ve le'd-dâllîn.",
      id: "Bismillahir rahmanir rahim. Alhamdu lillahi rabbil 'alamin. Ar-rahmanir rahim. Maliki yaumid din. Iyyaka na'budu wa iyyaka nasta'in. Ihdinash shirathal mustaqim. Shirathal ladzina an'amta 'alaihim ghairil maghdhubi 'alaihim wa ladh dhallin.",
    },
    meaning: {
      ur: 'اللہ کے نام سے جو بڑا مہربان، نہایت رحم والا ہے۔ سب تعریف اللہ کے لیے ہے جو تمام جہانوں کا رب ہے۔ بڑا مہربان، نہایت رحم والا۔ بدلے کے دن کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں۔ ہمیں سیدھا راستہ دکھا، ان لوگوں کا راستہ جن پر تو نے انعام کیا، نہ ان کا جن پر غضب ہوا اور نہ گمراہوں کا۔',
      fa: 'به نام خداوند بخشنده‌ی مهربان. ستایش از آن خدا، پروردگار جهانیان است. بخشنده‌ی مهربان. فرمانروای روز جزا. تنها تو را می‌پرستیم و تنها از تو یاری می‌جوییم. ما را به راه راست هدایت کن؛ راه کسانی که به آنان نعمت دادی، نه راه خشم‌گرفتگان و نه گمراهان.',
      hi: 'अल्लाह के नाम से जो बड़ा मेहरबान, निहायत रहम वाला है। सारी तारीफ़ अल्लाह के लिए है जो सारे जहानों का रब है। बड़ा मेहरबान, निहायत रहम वाला। बदले के दिन का मालिक। हम तेरी ही इबादत करते हैं और तुझ ही से मदद माँगते हैं। हमें सीधा रास्ता दिखा, उन लोगों का रास्ता जिन पर तूने इनाम किया, न उनका जिन पर ग़ज़ब हुआ और न गुमराहों का।',
      id: 'Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah, Tuhan seluruh alam. Yang Maha Pengasih lagi Maha Penyayang. Pemilik hari pembalasan. Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami memohon pertolongan. Tunjukilah kami jalan yang lurus, jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat.',
      ms: 'Dengan nama Allah Yang Maha Pemurah lagi Maha Penyayang. Segala puji bagi Allah, Tuhan sekalian alam. Yang Maha Pemurah lagi Maha Penyayang. Yang menguasai hari pembalasan. Hanya Engkau yang kami sembah dan hanya kepada Engkau kami memohon pertolongan. Tunjukilah kami jalan yang lurus, jalan orang yang Engkau kurniakan nikmat, bukan jalan orang yang dimurkai dan bukan jalan orang yang sesat.',
      tr: 'Rahmân ve Rahîm olan Allah\'ın adıyla. Hamd, âlemlerin Rabbi Allah\'adır. O Rahmân\'dır, Rahîm\'dir. Din gününün sahibidir. Yalnız Sana kulluk eder, yalnız Senden yardım dileriz. Bizi doğru yola ilet; nimet verdiklerinin yoluna, gazaba uğrayanların ve sapıtanların yoluna değil.',
      fr: 'Au nom d\'Allah, le Tout Miséricordieux, le Très Miséricordieux. Louange à Allah, Seigneur des mondes, le Tout Miséricordieux, le Très Miséricordieux, Maître du Jour de la rétribution. C\'est Toi seul que nous adorons et Toi seul dont nous implorons l\'aide. Guide-nous sur le droit chemin, le chemin de ceux que Tu as comblés, non de ceux qui ont encouru Ta colère, ni des égarés.',
      es: 'En el nombre de Allah, el Compasivo, el Misericordioso. Alabado sea Allah, Señor de los mundos, el Compasivo, el Misericordioso, Soberano del Día del Juicio. Solo a Ti adoramos y solo a Ti pedimos ayuda. Guíanos por el camino recto, el camino de aquellos a quienes has favorecido, no el de los que han incurrido en Tu ira ni el de los extraviados.',
      pt: 'Em nome de Allah, o Clemente, o Misericordioso. Louvado seja Allah, Senhor dos mundos, o Clemente, o Misericordioso, Soberano do Dia do Juízo. Só a Ti adoramos e só a Ti pedimos ajuda. Guia-nos pelo caminho reto, o caminho dos que agraciaste, não o dos que incorreram em Tua ira nem o dos desviados.',
      de: 'Im Namen Allahs, des Allerbarmers, des Barmherzigen. Alles Lob gebührt Allah, dem Herrn der Welten, dem Allerbarmer, dem Barmherzigen, dem Herrscher am Tag des Gerichts. Dir allein dienen wir, und Dich allein bitten wir um Hilfe. Führe uns den geraden Weg, den Weg derer, denen Du Gnade erwiesen hast, nicht derer, die Deinen Zorn erregt haben, und nicht der Irregehenden.',
      ru: 'Во имя Аллаха, Милостивого, Милосердного. Хвала Аллаху, Господу миров, Милостивому, Милосердному, Владыке Дня воздаяния. Тебе одному мы поклоняемся и Тебя одного молим о помощи. Веди нас прямым путём, путём тех, кого Ты облагодетельствовал, не тех, на кого пал гнев, и не заблудших.',
      zh: '奉至仁至慈的安拉之名。一切赞颂全归安拉，众世界的主，至仁至慈的主，报应日的主。我们只崇拜你，只求你佑助。求你引导我们走正路，你所恩宠者的路，不是受谴怒者的路，也不是迷误者的路。',
      sw: 'Kwa jina la Allah, Mwingi wa rehema, Mwenye kurehemu. Sifa zote njema ni za Allah, Mola wa walimwengu wote, Mwingi wa rehema, Mwenye kurehemu, Mfalme wa Siku ya Malipo. Wewe peke yako tunakuabudu na Wewe peke yako tunakuomba msaada. Tuongoze njia iliyonyooka, njia ya uliowaneemesha, si ya waliokasirikiwa wala ya waliopotea.',
    },
  },
  {
    title: {
      en: 'Ayatul Kursi', bn: 'আয়াতুল কুরসি', ar: 'آية الكرسي', ur: 'آیت الکرسی', fa: 'آیت‌الکرسی', hi: 'आयतुल कुर्सी',
      id: 'Ayat Kursi', ms: 'Ayat Kursi', tr: 'Âyetü\'l-Kürsî', fr: 'Ayat al-Kursi', es: 'Ayat al-Kursi',
      pt: 'Ayat al-Kursi', de: 'Thronvers (Ayat al-Kursi)', ru: 'Аят аль-Курси', zh: '宝座经', sw: 'Ayat al-Kursi',
    },
    pron: {
      latin: "Allahu la ilaha illa huwal-hayyul-qayyum. La ta'khudhuhu sinatun wa la nawm. Lahu ma fis-samawati wa ma fil-ard. Man dhal-ladhi yashfa'u 'indahu illa bi-idhnih. Ya'lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi shay'im-min 'ilmihi illa bima sha'. Wasi'a kursiyyuhus-samawati wal-ard, wa la ya'uduhu hifzuhuma, wa huwal-'aliyyul-'azim.",
      bn: 'আল্লাহু লা ইলাহা ইল্লা হুওয়াল হাইয়ুল কাইয়ূম। লা তা\'খুযুহূ সিনাতুও ওয়ালা নাউম। লাহূ মা ফিস সামাওয়াতি ওয়ামা ফিল আরদ। মান যাল্লাযী ইয়াশফাউ ইনদাহূ ইল্লা বিইযনিহ। ইয়া\'লামু মা বাইনা আইদীহিম ওয়ামা খালফাহুম, ওয়ালা ইউহীতূনা বিশাইইম মিন ইলমিহী ইল্লা বিমা শা-আ। ওয়াসিআ কুরসিইয়ুহুস সামাওয়াতি ওয়াল আরদ, ওয়ালা ইয়াউদুহূ হিফযুহুমা, ওয়া হুওয়াল আলিইয়ুল আযীম।',
      hi: 'अल्लाहु ला इलाहा इल्ला हुवल हय्युल क़य्यूम। ला तअ्ख़ुज़ुहू सिनतुंव व ला नौम। लहू मा फ़िस समावाति व मा फ़िल अर्ज़। मन ज़ल्लज़ी यश्फ़उ इन्दहू इल्ला बि इज़्निह। यअ्लमु मा बैना ऐदीहिम व मा ख़ल्फ़हुम, व ला युहीतूना बि शैइम मिन इल्मिही इल्ला बिमा शा। वसिअ कुर्सिय्युहुस समावाति वल अर्ज़, व ला यऊदुहू हिफ़्ज़ुहुमा, व हुवल अलिय्युल अज़ीम।',
      ru: 'Аллаху ля иляха илля хува-ль-хаййу-ль-кайюм. Ля та\'хузуху синатун ва ля наум. Ляху ма фи-с-самавати ва ма фи-ль-ард. Ман за-ллязи йашфа\'у \'индаху илля би-изних. Йа\'ляму ма байна айдихим ва ма хальфахум, ва ля йухытуна би шай\'им-мин \'ильмихи илля бима ша. Васи\'а курсиййуху-с-самавати валь-ард, ва ля йа\'удуху хифзухума, ва хува-ль-\'алиййу-ль-\'азым.',
      tr: "Allâhü lâ ilâhe illâ hüve'l-hayyü'l-kayyûm. Lâ te'huzühû sinetün ve lâ nevm. Lehû mâ fi's-semâvâti ve mâ fi'l-ard. Men ze'llezî yeşfe'u indehû illâ bi-iznih. Ya'lemü mâ beyne eydîhim ve mâ halfehüm, ve lâ yühîtûne bi şey'in min ilmihî illâ bimâ şâ'. Vesi'a kürsiyyühü's-semâvâti ve'l-ard, ve lâ yeûdühû hıfzuhümâ, ve hüve'l-aliyyü'l-azîm.",
      id: "Allahu la ilaha illa huwal hayyul qayyum. La ta'khudzuhu sinatun wa la naum. Lahu ma fis samawati wa ma fil ardh. Man dzal ladzi yasyfa'u 'indahu illa bi idznih. Ya'lamu ma baina aidihim wa ma khalfahum, wa la yuhithuna bi syai'im min 'ilmihi illa bima sya'. Wasi'a kursiyyuhus samawati wal ardh, wa la ya'uduhu hifzhuhuma, wa huwal 'aliyyul 'azhim.",
    },
    meaning: {
      ur: 'اللہ، اس کے سوا کوئی معبود نہیں، وہ زندہ ہے، سب کو تھامنے والا۔ نہ اسے اونگھ آتی ہے نہ نیند۔ آسمانوں اور زمین میں جو کچھ ہے سب اسی کا ہے۔ کون ہے جو اس کی اجازت کے بغیر اس کے پاس سفارش کرے؟ وہ جانتا ہے جو ان کے آگے ہے اور جو ان کے پیچھے ہے، اور وہ اس کے علم میں سے کسی چیز کا احاطہ نہیں کر سکتے سوائے اس کے جو وہ چاہے۔ اس کی کرسی آسمانوں اور زمین پر چھائی ہوئی ہے، اور ان کی حفاظت اسے تھکاتی نہیں، اور وہ بلند، عظمت والا ہے۔',
      fa: 'خداست که معبودی جز او نیست، زنده و پاینده. نه خوابی سبک او را فرا می‌گیرد و نه خوابی گران. آنچه در آسمان‌ها و زمین است از آن اوست. کیست که جز به اذن او نزدش شفاعت کند؟ آنچه پیش رو و پشت سر آنان است می‌داند، و آنان به چیزی از دانش او احاطه نمی‌یابند جز به آنچه بخواهد. کرسی او آسمان‌ها و زمین را فرا گرفته و نگهداری آن دو بر او دشوار نیست، و او بلندمرتبه‌ی بزرگ است.',
      hi: 'अल्लाह, उसके सिवा कोई माबूद नहीं, वह ज़िंदा है, सबको थामने वाला। न उसे ऊँघ आती है न नींद। आसमानों और ज़मीन में जो कुछ है सब उसी का है। कौन है जो उसकी इजाज़त के बिना उसके पास सिफ़ारिश करे? वह जानता है जो उनके आगे है और जो उनके पीछे है, और वे उसके इल्म में से किसी चीज़ को घेर नहीं सकते सिवाय उसके जो वह चाहे। उसकी कुर्सी आसमानों और ज़मीन पर फैली है, और उनकी हिफ़ाज़त उसे थकाती नहीं, और वह बुलंद, अज़मत वाला है।',
      id: 'Allah, tidak ada tuhan selain Dia, Yang Maha Hidup, Yang terus-menerus mengurus makhluk-Nya. Dia tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan di bumi. Siapakah yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya? Dia mengetahui apa yang di hadapan dan di belakang mereka, dan mereka tidak mengetahui sesuatu pun dari ilmu-Nya kecuali apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi, dan Dia tidak merasa berat memelihara keduanya. Dia Maha Tinggi lagi Maha Agung.',
      ms: 'Allah, tiada tuhan melainkan Dia, Yang Hidup Kekal, Yang terus-menerus mentadbir makhluk-Nya. Dia tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan di bumi. Siapakah yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya? Dia mengetahui apa yang di hadapan dan di belakang mereka, dan mereka tidak meliputi sesuatu pun daripada ilmu-Nya melainkan apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi, dan tidak berat bagi-Nya memelihara keduanya. Dia Maha Tinggi lagi Maha Agung.',
      tr: 'Allah, O\'ndan başka ilah yoktur; diridir, her şeyi ayakta tutandır. O\'nu ne uyuklama ne de uyku tutar. Göklerde ve yerde ne varsa O\'nundur. İzni olmadan O\'nun katında kim şefaat edebilir? Önlerindekini ve arkalarındakini bilir; O\'nun dilediği dışında ilminden hiçbir şeyi kavrayamazlar. Kürsüsü gökleri ve yeri kaplamıştır; onları korumak O\'na ağır gelmez. O yücedir, büyüktür.',
      fr: 'Allah ! Il n\'y a de dieu que Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent. À Lui appartient ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il sait ce qui est devant eux et ce qui est derrière eux, et ils n\'embrassent de Sa science que ce qu\'Il veut. Son Trône s\'étend sur les cieux et la terre, dont la garde ne Lui coûte aucune peine. Il est le Très-Haut, l\'Immense.',
      es: '¡Allah! No hay dios sino Él, el Viviente, el Sustentador. Ni la somnolencia ni el sueño Le alcanzan. Suyo es cuanto hay en los cielos y en la tierra. ¿Quién puede interceder ante Él sin Su permiso? Conoce lo que está delante de ellos y lo que está detrás, y no abarcan nada de Su conocimiento salvo lo que Él quiere. Su Trono abarca los cielos y la tierra, y custodiarlos no Le cansa. Él es el Altísimo, el Inmenso.',
      pt: 'Allah! Não há deus senão Ele, o Vivo, o Subsistente. Nem a sonolência nem o sono O alcançam. A Ele pertence o que há nos céus e na terra. Quem pode interceder junto a Ele sem Sua permissão? Ele sabe o que está diante deles e o que está atrás, e nada abrangem do Seu conhecimento senão o que Ele quer. Seu Trono abrange os céus e a terra, e guardá-los não O cansa. Ele é o Altíssimo, o Magnífico.',
      de: 'Allah – es gibt keinen Gott außer Ihm, dem Lebendigen, dem Beständigen. Weder Schlummer noch Schlaf überkommen Ihn. Ihm gehört, was in den Himmeln und auf der Erde ist. Wer könnte bei Ihm Fürsprache einlegen, außer mit Seiner Erlaubnis? Er weiß, was vor ihnen und was hinter ihnen liegt, und sie umfassen nichts von Seinem Wissen, außer was Er will. Sein Thron umfasst die Himmel und die Erde, und ihre Bewahrung fällt Ihm nicht schwer. Er ist der Erhabene, der Gewaltige.',
      ru: 'Аллах — нет божества, кроме Него, Живого, Вседержителя. Не овладевают Им ни дремота, ни сон. Ему принадлежит то, что на небесах, и то, что на земле. Кто заступится перед Ним без Его дозволения? Он знает, что было до них и что будет после них, а они постигают из Его знания лишь то, что Он пожелает. Его Престол объемлет небеса и землю, и не тяготит Его оберегание их. Он — Возвышенный, Великий.',
      zh: '安拉，除祂外绝无应受崇拜者，祂是永生的，是维护万物的。瞌睡和睡眠都不能侵犯祂。天地万物都是祂的。不经祂的许可，谁能在祂那里说情呢？祂知道他们面前和身后的事，除祂所意欲的外，他们不能窥测祂的知识。祂的宝座容纳天地，维护天地不使祂疲倦。祂是至高的，是至大的。',
      sw: 'Allah, hapana mungu ila Yeye, Aliye hai, Msimamizi wa kila kitu. Hashikwi na usingizi mwepesi wala usingizi mzito. Ni vyake vilivyomo mbinguni na ardhini. Ni nani atakayeombea mbele yake bila idhini yake? Anajua yaliyo mbele yao na yaliyo nyuma yao, wala hawaujui chochote katika ujuzi wake ila kwa alitakalo. Kursi yake imeenea mbingu na ardhi, wala kuvihifadhi hakumchoshi. Naye ndiye Aliye juu, Mkuu.',
    },
  },
  {
    title: {
      en: 'Last two verses of al-Baqarah', bn: 'সূরা বাকারার শেষ দুই আয়াত', ar: 'خواتيم سورة البقرة', ur: 'سورۃ البقرہ کی آخری دو آیات',
      fa: 'دو آیه‌ی پایانی سوره بقره', hi: 'सूरह अल-बक़रह की आख़िरी दो आयतें', id: 'Dua ayat terakhir Surah Al-Baqarah',
      ms: 'Dua ayat terakhir Surah Al-Baqarah', tr: 'Bakara Suresi\'nin son iki ayeti', fr: 'Les deux derniers versets d\'Al-Baqara',
      es: 'Las dos últimas aleyas de Al-Baqara', pt: 'Os dois últimos versículos de Al-Baqara', de: 'Die letzten zwei Verse von Al-Baqara',
      ru: 'Два последних аята суры аль-Бакара', zh: '黄牛章最后两节', sw: 'Aya mbili za mwisho za Al-Baqara',
    },
    pron: {
      latin: "Amanar-rasulu bima unzila ilayhi mir-rabbihi wal-mu'minun. Kullun amana billahi wa mala'ikatihi wa kutubihi wa rusulih. La nufarriqu bayna ahadim-mir-rusulih. Wa qalu sami'na wa ata'na, ghufranaka rabbana wa ilaykal-masir. La yukallifullahu nafsan illa wus'aha. Laha ma kasabat wa 'alayha maktasabat. Rabbana la tu'akhidhna in nasina aw akhta'na. Rabbana wa la tahmil 'alayna isran kama hamaltahu 'alal-ladhina min qablina. Rabbana wa la tuhammilna ma la taqata lana bih. Wa'fu 'anna, waghfir lana, warhamna. Anta mawlana fansurna 'alal-qawmil-kafirin.",
      bn: 'আমানার রাসূলু বিমা উনযিলা ইলাইহি মির রাব্বিহী ওয়াল মু\'মিনূন। কুল্লুন আমানা বিল্লাহি ওয়া মালাইকাতিহী ওয়া কুতুবিহী ওয়া রুসুলিহ। লা নুফাররিকু বাইনা আহাদিম মির রুসুলিহ। ওয়া কালূ সামি\'না ওয়া আতা\'না, গুফরানাকা রাব্বানা ওয়া ইলাইকাল মাসীর। লা ইউকাল্লিফুল্লাহু নাফসান ইল্লা উস\'আহা। লাহা মা কাসাবাত ওয়া আলাইহা মাকতাসাবাত। রাব্বানা লা তুআখিযনা ইন নাসীনা আও আখতা\'না। রাব্বানা ওয়ালা তাহমিল আলাইনা ইসরান কামা হামালতাহূ আলাল্লাযীনা মিন কাবলিনা। রাব্বানা ওয়ালা তুহাম্মিলনা মা লা তাকাতা লানা বিহ। ওয়া\'ফু আন্না, ওয়াগফির লানা, ওয়ারহামনা। আনতা মাওলানা ফানসুরনা আলাল কাওমিল কাফিরীন।',
      hi: 'आमनर रसूलु बिमा उन्ज़िला इलैहि मिर रब्बिही वल मुअ्मिनून। कुल्लुन आमना बिल्लाहि व मलाइकतिही व कुतुबिही व रुसुलिह। ला नुफ़र्रिक़ु बैना अहदिम मिर रुसुलिह। व क़ालू समिअ्ना व अतअ्ना, ग़ुफ़रानका रब्बना व इलैकल मसीर। ला युकल्लिफ़ुल्लाहु नफ़्सन इल्ला वुस्अहा। लहा मा कसबत व अलैहा मक्तसबत। रब्बना ला तुआख़िज़्ना इन नसीना औ अख़्तअ्ना। रब्बना व ला तह्मिल अलैना इस्रन कमा हमल्तहू अलल्लज़ीना मिन क़ब्लिना। रब्बना व ला तुहम्मिल्ना मा ला ताक़ता लना बिह। वअ्फ़ु अन्ना, वग़्फ़िर लना, वर्हम्ना। अन्ता मौलाना फ़न्सुर्ना अलल क़ौमिल काफ़िरीन।',
      ru: 'Амана-р-расулю бима унзиля иляйхи ми-р-раббихи валь-му\'минун. Куллюн амана билляхи ва маляикатихи ва кутубихи ва русулих. Ля нуфарриху байна ахадим-ми-р-русулих. Ва калю сами\'на ва ата\'на, гуфранака раббана ва иляйка-ль-масыр. Ля йукаллифу-Ллаху нафсан илля вус\'аха. Ляха ма касабат ва \'аляйха-ктасабат. Раббана ля ту\'ахызна ин насина ау ахта\'на. Раббана ва ля тахмиль \'аляйна исран кама хамальтаху \'аля-ллязина мин кабина. Раббана ва ля тухаммильна ма ля таката ляна бих. Ва\'фу \'анна, ва-гфир ляна, ва-рхамна. Анта мауляна фа-нсурна \'аля-ль-кауми-ль-кафирин.',
      tr: "Âmene'r-resûlü bimâ ünzile ileyhi min rabbihî ve'l-mü'minûn. Küllün âmene billâhi ve melâiketihî ve kütübihî ve rusülih. Lâ nüferriku beyne ehadin min rusülih. Ve kâlû semi'nâ ve eta'nâ, ğufrâneke rabbenâ ve ileyke'l-masîr. Lâ yükellifullâhü nefsen illâ vüs'ahâ. Lehâ mâ kesebet ve aleyhâ mektesebet. Rabbenâ lâ tüâhiznâ in nesînâ ev ahta'nâ. Rabbenâ ve lâ tahmil aleynâ ısran kemâ hameltehû ale'llezîne min kablinâ. Rabbenâ ve lâ tühammilnâ mâ lâ tâkate lenâ bih. Va'fu annâ, vağfir lenâ, verhamnâ. Ente mevlânâ fensurnâ ale'l-kavmi'l-kâfirîn.",
      id: "Amanar rasulu bima unzila ilaihi mir rabbihi wal mu'minun. Kullun amana billahi wa mala'ikatihi wa kutubihi wa rusulih. La nufarriqu baina ahadim mir rusulih. Wa qalu sami'na wa atha'na, ghufranaka rabbana wa ilaikal mashir. La yukallifullahu nafsan illa wus'aha. Laha ma kasabat wa 'alaiha maktasabat. Rabbana la tu'akhidzna in nasina au akhtha'na. Rabbana wa la tahmil 'alaina ishran kama hamaltahu 'alal ladzina min qablina. Rabbana wa la tuhammilna ma la thaqata lana bih. Wa'fu 'anna, waghfir lana, warhamna. Anta maulana fanshurna 'alal qaumil kafirin.",
    },
    meaning: {
      ur: 'رسول اس پر ایمان لایا جو اس کے رب کی طرف سے اس پر اتارا گیا، اور مومن بھی۔ سب اللہ، اس کے فرشتوں، اس کی کتابوں اور اس کے رسولوں پر ایمان لائے؛ ہم اس کے رسولوں میں سے کسی میں فرق نہیں کرتے۔ اور انہوں نے کہا: ہم نے سنا اور مانا، اے ہمارے رب! تیری بخشش چاہتے ہیں اور تیری ہی طرف لوٹنا ہے۔ اللہ کسی جان پر اس کی طاقت سے زیادہ بوجھ نہیں ڈالتا؛ جو اس نے کمایا اسی کے لیے ہے اور جو برائی کی اسی پر ہے۔ اے ہمارے رب! اگر ہم بھول جائیں یا غلطی کریں تو ہماری پکڑ نہ کر۔ اے ہمارے رب! ہم پر ایسا بوجھ نہ ڈال جیسا ہم سے پہلے لوگوں پر ڈالا۔ اے ہمارے رب! ہم پر وہ بوجھ نہ ڈال جس کی ہم میں طاقت نہیں۔ ہمیں معاف کر، ہمیں بخش دے اور ہم پر رحم کر۔ تو ہمارا مولیٰ ہے، پس کافر قوم کے مقابلے میں ہماری مدد کر۔',
      fa: 'پیامبر به آنچه از سوی پروردگارش بر او نازل شده ایمان آورده است، و مؤمنان نیز. همه به خدا و فرشتگان و کتاب‌ها و پیامبرانش ایمان آورده‌اند؛ میان هیچ‌یک از پیامبرانش جدایی نمی‌افکنیم. و گفتند: شنیدیم و اطاعت کردیم؛ پروردگارا، آمرزشت را می‌خواهیم و بازگشت به سوی توست. خدا هیچ کس را جز به اندازه‌ی توانش تکلیف نمی‌کند؛ آنچه نیکی کرده به سود او و آنچه بدی کرده به زیان اوست. پروردگارا، اگر فراموش یا خطا کردیم ما را مؤاخذه مکن. پروردگارا، بار گرانی بر ما مگذار چنان‌که بر پیشینیان ما نهادی. پروردگارا، آنچه طاقتش را نداریم بر ما تحمیل مکن. از ما درگذر، ما را بیامرز و بر ما رحم کن. تو سرور مایی؛ پس ما را بر گروه کافران پیروز گردان.',
      hi: 'रसूल उस पर ईमान लाया जो उसके रब की तरफ़ से उस पर उतारा गया, और मोमिन भी। सब अल्लाह, उसके फ़रिश्तों, उसकी किताबों और उसके रसूलों पर ईमान लाए; हम उसके रसूलों में से किसी में फ़र्क़ नहीं करते। और उन्होंने कहा: हमने सुना और माना, ऐ हमारे रब! तेरी माफ़ी चाहते हैं और तेरी ही तरफ़ लौटना है। अल्लाह किसी जान पर उसकी ताक़त से ज़्यादा बोझ नहीं डालता; जो उसने कमाया उसी के लिए है और जो बुराई की उसी पर है। ऐ हमारे रब! अगर हम भूल जाएँ या ग़लती करें तो हमारी पकड़ न कर। ऐ हमारे रब! हम पर ऐसा बोझ न डाल जैसा हमसे पहले लोगों पर डाला। ऐ हमारे रब! हम पर वह बोझ न डाल जिसकी हममें ताक़त नहीं। हमें माफ़ कर, हमें बख़्श दे और हम पर रहम कर। तू हमारा मौला है, तो काफ़िर क़ौम के मुक़ाबले में हमारी मदद कर।',
      id: 'Rasul beriman kepada apa yang diturunkan kepadanya dari Tuhannya, demikian pula orang-orang mukmin. Semuanya beriman kepada Allah, malaikat-malaikat-Nya, kitab-kitab-Nya dan rasul-rasul-Nya; kami tidak membeda-bedakan seorang pun dari rasul-rasul-Nya. Mereka berkata: kami dengar dan kami taat; ampunilah kami, ya Tuhan kami, dan kepada-Mu tempat kembali. Allah tidak membebani seseorang melainkan sesuai kesanggupannya; baginya pahala kebaikan yang dikerjakannya dan atasnya dosa keburukan yang diperbuatnya. Ya Tuhan kami, janganlah Engkau hukum kami jika kami lupa atau tersalah. Ya Tuhan kami, janganlah Engkau bebankan kepada kami beban berat sebagaimana Engkau bebankan kepada orang-orang sebelum kami. Ya Tuhan kami, janganlah Engkau pikulkan kepada kami apa yang tidak sanggup kami pikul. Maafkanlah kami, ampunilah kami dan rahmatilah kami. Engkaulah pelindung kami, maka tolonglah kami menghadapi orang-orang kafir.',
      ms: 'Rasul beriman kepada apa yang diturunkan kepadanya daripada Tuhannya, dan demikian juga orang mukmin. Semuanya beriman kepada Allah, malaikat-malaikat-Nya, kitab-kitab-Nya dan rasul-rasul-Nya; kami tidak membezakan antara seorang pun daripada rasul-rasul-Nya. Mereka berkata: kami dengar dan kami taat; ampunkanlah kami, wahai Tuhan kami, dan kepada-Mu tempat kembali. Allah tidak membebani seseorang melainkan sekadar kemampuannya; baginya pahala kebaikan yang diusahakannya dan atasnya dosa kejahatan yang dilakukannya. Wahai Tuhan kami, janganlah Engkau menghukum kami jika kami lupa atau tersalah. Wahai Tuhan kami, janganlah Engkau bebankan kepada kami beban berat sebagaimana Engkau bebankan kepada orang sebelum kami. Wahai Tuhan kami, janganlah Engkau pikulkan kepada kami apa yang tidak terdaya kami pikul. Maafkanlah kami, ampunkanlah kami dan rahmatilah kami. Engkaulah penolong kami, maka tolonglah kami menghadapi kaum yang kafir.',
      tr: 'Peygamber, Rabbinden kendisine indirilene iman etti, müminler de. Hepsi Allah\'a, meleklerine, kitaplarına ve peygamberlerine iman etti; O\'nun peygamberlerinden hiçbirini diğerinden ayırt etmeyiz. Dediler ki: İşittik ve itaat ettik; Rabbimiz, bağışlamanı dileriz, dönüş Sanadır. Allah hiç kimseye gücünün yettiğinden fazlasını yüklemez; kazandığı iyilik onun lehine, işlediği kötülük onun aleyhinedir. Rabbimiz, unutursak ya da yanılırsak bizi sorumlu tutma. Rabbimiz, bizden öncekilere yüklediğin gibi bize ağır yük yükleme. Rabbimiz, gücümüzün yetmediği şeyi bize taşıtma. Bizi affet, bizi bağışla, bize merhamet et. Sen bizim Mevlâmızsın; kâfirler topluluğuna karşı bize yardım et.',
      fr: 'Le Messager a cru en ce qui lui a été descendu de son Seigneur, ainsi que les croyants. Tous ont cru en Allah, en Ses anges, en Ses livres et en Ses messagers ; nous ne faisons de distinction entre aucun de Ses messagers. Et ils ont dit : nous avons entendu et obéi ; Ton pardon, notre Seigneur, et vers Toi est le retour. Allah n\'impose à aucune âme une charge supérieure à sa capacité ; à elle le bien qu\'elle a acquis, contre elle le mal qu\'elle a commis. Notre Seigneur, ne nous châtie pas si nous oublions ou commettons une erreur. Notre Seigneur, ne nous charge pas d\'un fardeau comme Tu en as chargé ceux d\'avant nous. Notre Seigneur, ne nous impose pas ce que nous ne pouvons supporter. Efface nos fautes, pardonne-nous et fais-nous miséricorde. Tu es notre Maître ; donne-nous la victoire sur les mécréants.',
      es: 'El Mensajero cree en lo que le ha sido revelado por su Señor, y también los creyentes. Todos creen en Allah, en Sus ángeles, en Sus libros y en Sus mensajeros; no hacemos distinción entre ninguno de Sus mensajeros. Y dicen: oímos y obedecemos; Tu perdón, Señor nuestro, y a Ti es el regreso. Allah no impone a nadie más de lo que puede soportar; a su favor el bien que hizo y en su contra el mal que cometió. Señor nuestro, no nos castigues si olvidamos o erramos. Señor nuestro, no nos impongas una carga como la que impusiste a los que nos precedieron. Señor nuestro, no nos cargues con lo que no podemos soportar. Perdónanos, absuélvenos y ten misericordia de nosotros. Tú eres nuestro Protector; danos la victoria sobre los incrédulos.',
      pt: 'O Mensageiro crê no que lhe foi revelado por seu Senhor, e também os crentes. Todos creem em Allah, em Seus anjos, em Seus livros e em Seus mensageiros; não fazemos distinção entre nenhum de Seus mensageiros. E dizem: ouvimos e obedecemos; Teu perdão, Senhor nosso, e a Ti é o retorno. Allah não impõe a ninguém mais do que pode suportar; a seu favor o bem que fez e contra si o mal que cometeu. Senhor nosso, não nos castigues se esquecermos ou errarmos. Senhor nosso, não nos imponhas um fardo como o que impuseste aos que vieram antes de nós. Senhor nosso, não nos sobrecarregues com o que não podemos suportar. Perdoa-nos, absolve-nos e tem misericórdia de nós. Tu és nosso Protetor; dá-nos a vitória sobre os descrentes.',
      de: 'Der Gesandte glaubt an das, was ihm von seinem Herrn herabgesandt wurde, und ebenso die Gläubigen. Alle glauben an Allah, Seine Engel, Seine Bücher und Seine Gesandten; wir machen keinen Unterschied zwischen einem Seiner Gesandten. Und sie sagen: Wir hören und gehorchen; Deine Vergebung, unser Herr, und zu Dir ist die Rückkehr. Allah erlegt keiner Seele mehr auf, als sie vermag; ihr kommt zugute, was sie verdient hat, und gegen sie zählt, was sie verschuldet hat. Unser Herr, belange uns nicht, wenn wir vergessen oder einen Fehler begehen. Unser Herr, lege uns keine Last auf, wie Du sie denen vor uns auferlegt hast. Unser Herr, bürde uns nichts auf, wozu wir keine Kraft haben. Verzeih uns, vergib uns und erbarme Dich unser. Du bist unser Schutzherr; so hilf uns gegen das ungläubige Volk.',
      ru: 'Посланник уверовал в то, что ниспослано ему от Господа, и верующие тоже. Все они уверовали в Аллаха, Его ангелов, Его Писания и Его посланников; мы не делаем различий между Его посланниками. Они сказали: мы слышали и повинуемся; Твоего прощения, Господь наш, и к Тебе возвращение. Аллах не возлагает на душу сверх её возможностей; ей — то, что она приобрела, и против неё — то, что она совершила. Господь наш, не взыщи с нас, если мы забыли или ошиблись. Господь наш, не возлагай на нас бремени, какое Ты возложил на тех, кто был до нас. Господь наш, не обременяй нас тем, что нам не под силу. Извини нас, прости нас и помилуй нас. Ты — наш Покровитель, помоги же нам одолеть неверующих.',
      zh: '使者确信从他的主降示给他的经典，信士们也确信。他们都确信安拉、祂的天使、祂的经典和祂的使者；我们对祂的任何使者都不加以区别。他们说：我们已听从了，我们的主啊！求你赦宥我们，你是最后的归宿。安拉只依各人的能力而加以责成；各人的善功得善报，各人的罪恶受恶报。我们的主啊！如果我们遗忘或错误，求你不要惩罚我们。我们的主啊！求你不要使我们负担像你使前人所负担的重担。我们的主啊！求你不要使我们负担我们所不能胜任的。求你恕饶我们，赦宥我们，怜悯我们。你是我们的保佑者，求你援助我们对抗不信的民众。',
      sw: 'Mtume ameyaamini yaliyoteremshwa kwake kutoka kwa Mola wake, na waumini pia. Wote wamemwamini Allah, Malaika wake, Vitabu vyake na Mitume wake; hatutofautishi kati ya yeyote katika Mitume wake. Na wakasema: tumesikia na tumetii; tunakuomba msamaha, Mola wetu, na kwako ndiko marejeo. Allah hamkalifishi mtu ila kwa kadiri ya uwezo wake; atapata mema aliyoyachuma na atabeba maovu aliyoyafanya. Mola wetu, usituadhibu tukisahau au tukikosea. Mola wetu, usitutwike mzigo mzito kama uliowatwika waliokuwa kabla yetu. Mola wetu, usitubebeshe tusiyoyaweza. Utusamehe, utughufirie na uturehemu. Wewe ndiye Mlinzi wetu, basi tunusuru dhidi ya watu makafiri.',
    },
  },
  {
    title: {
      en: 'Surah al-Ikhlas', bn: 'সূরা ইখলাস', ar: 'سورة الإخلاص', ur: 'سورۃ الاخلاص', fa: 'سوره اخلاص', hi: 'सूरह अल-इख़्लास',
      id: 'Surah Al-Ikhlas', ms: 'Surah Al-Ikhlas', tr: 'İhlâs Suresi', fr: 'Sourate Al-Ikhlas', es: 'Sura Al-Ijlas',
      pt: 'Surata Al-Ikhlas', de: 'Sure Al-Ichlas', ru: 'Сура аль-Ихлас', zh: '忠诚章', sw: 'Sura Al-Ikhlas',
    },
    pron: {
      latin: 'Qul huwallahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakul-lahu kufuwan ahad.',
      bn: 'কুল হুওয়াল্লাহু আহাদ। আল্লাহুস সামাদ। লাম ইয়ালিদ ওয়ালাম ইউলাদ। ওয়ালাম ইয়াকুল্লাহূ কুফুওয়ান আহাদ।',
      hi: 'क़ुल हुवल्लाहु अहद। अल्लाहुस समद। लम यलिद व लम यूलद। व लम यकुल्लहू कुफ़ुवन अहद।',
      ru: 'Куль хуа-Ллаху ахад. Аллаху-с-самад. Лям йалид ва лям йуляд. Ва лям йакулляху куфуван ахад.',
      tr: 'Kul hüvallâhü ehad. Allâhü\'s-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
      id: 'Qul huwallahu ahad. Allahush shamad. Lam yalid wa lam yulad. Wa lam yakul lahu kufuwan ahad.',
    },
    meaning: {
      ur: 'کہو: وہ اللہ ایک ہے۔ اللہ بے نیاز ہے۔ نہ اس کی کوئی اولاد ہے اور نہ وہ کسی کی اولاد ہے۔ اور کوئی اس کا ہمسر نہیں۔',
      fa: 'بگو: او خدای یگانه است. خدای بی‌نیاز. نه زاده و نه زاده شده. و هیچ کس همتای او نیست.',
      hi: 'कहो: वह अल्लाह एक है। अल्लाह बेनियाज़ है। न उसकी कोई औलाद है और न वह किसी की औलाद है। और कोई उसके बराबर नहीं।',
      id: 'Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak diperanakkan. Dan tidak ada sesuatu pun yang setara dengan-Nya.',
      ms: 'Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung segala makhluk. Dia tidak beranak dan tidak diperanakkan. Dan tiada sesuatu pun yang setara dengan-Nya.',
      tr: 'De ki: O Allah birdir. Allah sameddir (her şey O\'na muhtaçtır). Doğurmamış ve doğurulmamıştır. Hiçbir şey O\'na denk değildir.',
      fr: 'Dis : Il est Allah, l\'Unique. Allah, le Seul à être imploré. Il n\'a jamais engendré et n\'a pas été engendré. Et nul n\'est égal à Lui.',
      es: 'Di: Él es Allah, Uno. Allah, el Eterno de quien todos dependen. No engendró ni fue engendrado. Y nadie es igual a Él.',
      pt: 'Dize: Ele é Allah, o Único. Allah, o Eterno de quem todos dependem. Não gerou nem foi gerado. E ninguém é igual a Ele.',
      de: 'Sag: Er ist Allah, der Eine. Allah, der Unabhängige, auf den alle angewiesen sind. Er hat nicht gezeugt und ist nicht gezeugt worden. Und niemand ist Ihm gleich.',
      ru: 'Скажи: Он — Аллах Единый. Аллах Самодостаточный. Не родил и не был рождён. И нет никого, равного Ему.',
      zh: '你说：祂是安拉，是独一的主。安拉是万物所仰赖的。祂没有生产，也没有被生产。没有任何物可以做祂的匹敌。',
      sw: 'Sema: Yeye ni Allah, Mmoja. Allah ndiye Mkusudiwa kwa haja zote. Hakuzaa wala hakuzaliwa. Wala hana anayefanana naye hata mmoja.',
    },
  },
  {
    title: {
      en: 'Surah al-Falaq', bn: 'সূরা ফালাক', ar: 'سورة الفلق', ur: 'سورۃ الفلق', fa: 'سوره فلق', hi: 'सूरह अल-फ़लक़',
      id: 'Surah Al-Falaq', ms: 'Surah Al-Falaq', tr: 'Felak Suresi', fr: 'Sourate Al-Falaq', es: 'Sura Al-Falaq',
      pt: 'Surata Al-Falaq', de: 'Sure Al-Falaq', ru: 'Сура аль-Фалак', zh: '曙光章', sw: 'Sura Al-Falaq',
    },
    pron: {
      latin: "Qul a'udhu bi rabbil-falaq. Min sharri ma khalaq. Wa min sharri ghasiqin idha waqab. Wa min sharrin-naffathati fil-'uqad. Wa min sharri hasidin idha hasad.",
      bn: 'কুল আ\'ঊযু বিরাব্বিল ফালাক। মিন শাররি মা খালাক। ওয়া মিন শাররি গাসিকিন ইযা ওয়াকাব। ওয়া মিন শাররিন নাফফাসাতি ফিল উকাদ। ওয়া মিন শাররি হাসিদিন ইযা হাসাদ।',
      hi: 'क़ुल अऊज़ु बि रब्बिल फ़लक़। मिन शर्रि मा ख़लक़। व मिन शर्रि ग़ासिक़िन इज़ा वक़ब। व मिन शर्रिन नफ़्फ़ासाति फ़िल उक़द। व मिन शर्रि हासिदिन इज़ा हसद।',
      ru: 'Куль а\'узу би рабби-ль-фалях. Мин шарри ма халях. Ва мин шарри гасикын иза вакаб. Ва мин шарри-н-наффасати фи-ль-\'укад. Ва мин шарри хасидин иза хасад.',
      tr: "Kul e'ûzü bi rabbi'l-felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerri'n-neffâsâti fi'l-ukad. Ve min şerri hâsidin izâ hased.",
      id: "Qul a'udzu bi rabbil falaq. Min syarri ma khalaq. Wa min syarri ghasiqin idza waqab. Wa min syarrin naffatsati fil 'uqad. Wa min syarri hasidin idza hasad.",
    },
    meaning: {
      ur: 'کہو: میں صبح کے رب کی پناہ مانگتا ہوں، ہر اس چیز کے شر سے جو اس نے پیدا کی، اور اندھیری رات کے شر سے جب وہ چھا جائے، اور گرہوں میں پھونکنے والیوں کے شر سے، اور حسد کرنے والے کے شر سے جب وہ حسد کرے۔',
      fa: 'بگو: به پروردگار سپیده‌دم پناه می‌برم، از شرّ آنچه آفریده، و از شرّ تاریکی شب چون فرا رسد، و از شرّ دمندگان در گره‌ها، و از شرّ حسود چون حسد ورزد.',
      hi: 'कहो: मैं सुबह के रब की पनाह माँगता हूँ, हर उस चीज़ की बुराई से जो उसने पैदा की, और अँधेरी रात की बुराई से जब वह छा जाए, और गिरहों में फूँकने वालियों की बुराई से, और हसद करने वाले की बुराई से जब वह हसद करे।',
      id: 'Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk yang Dia ciptakan, dari kejahatan malam apabila telah gelap gulita, dari kejahatan perempuan-perempuan penyihir yang meniup pada buhul-buhul, dan dari kejahatan orang yang dengki apabila dia dengki.',
      ms: 'Katakanlah: Aku berlindung kepada Tuhan yang menguasai subuh, daripada kejahatan makhluk yang Dia ciptakan, daripada kejahatan malam apabila ia gelap gelita, daripada kejahatan penyihir yang menghembus pada simpulan-simpulan, dan daripada kejahatan orang yang dengki apabila dia dengki.',
      tr: 'De ki: Sabahın Rabbine sığınırım; yarattığı şeylerin şerrinden, karanlığı çöktüğü zaman gecenin şerrinden, düğümlere üfleyenlerin şerrinden ve haset ettiği zaman hasetçinin şerrinden.',
      fr: 'Dis : Je cherche refuge auprès du Seigneur de l\'aube, contre le mal de ce qu\'Il a créé, contre le mal de l\'obscurité quand elle s\'étend, contre le mal de celles qui soufflent sur les nœuds, et contre le mal de l\'envieux quand il envie.',
      es: 'Di: Me refugio en el Señor del alba, del mal de lo que ha creado, del mal de la oscuridad cuando se extiende, del mal de las que soplan sobre los nudos, y del mal del envidioso cuando envidia.',
      pt: 'Dize: Refugio-me no Senhor da alvorada, do mal daquilo que Ele criou, do mal da escuridão quando se estende, do mal das que sopram nos nós, e do mal do invejoso quando inveja.',
      de: 'Sag: Ich nehme Zuflucht beim Herrn des Tagesanbruchs vor dem Übel dessen, was Er erschaffen hat, vor dem Übel der Finsternis, wenn sie hereinbricht, vor dem Übel der Knotenanbläserinnen und vor dem Übel eines Neiders, wenn er neidet.',
      ru: 'Скажи: Прибегаю к Господу рассвета от зла того, что Он сотворил, от зла мрака, когда он наступает, от зла дующих на узлы и от зла завистника, когда он завидует.',
      zh: '你说：我求庇于曙光的主，免遭祂所创造的万物之害，免遭黑夜笼罩时之害，免遭吹打结的妇人之害，免遭嫉妒者嫉妒时之害。',
      sw: 'Sema: Najikinga kwa Mola wa mapambazuko, kutokana na shari ya alichokiumba, na shari ya giza linapoingia, na shari ya wanaopuliza mafundoni, na shari ya hasidi anapohusudu.',
    },
  },
  {
    title: {
      en: 'Surah an-Nas', bn: 'সূরা নাস', ar: 'سورة الناس', ur: 'سورۃ الناس', fa: 'سوره ناس', hi: 'सूरह अन-नास',
      id: 'Surah An-Nas', ms: 'Surah An-Nas', tr: 'Nâs Suresi', fr: 'Sourate An-Nas', es: 'Sura An-Nas',
      pt: 'Surata An-Nas', de: 'Sure An-Nas', ru: 'Сура ан-Нас', zh: '世人章', sw: 'Sura An-Nas',
    },
    pron: {
      latin: "Qul a'udhu bi rabbin-nas. Malikin-nas. Ilahin-nas. Min sharril-waswasil-khannas. Alladhi yuwaswisu fi sudurin-nas. Minal-jinnati wan-nas.",
      bn: 'কুল আ\'ঊযু বিরাব্বিন নাস। মালিকিন নাস। ইলাহিন নাস। মিন শাররিল ওয়াসওয়াসিল খান্নাস। আল্লাযী ইউওয়াসউইসু ফী সুদূরিন নাস। মিনাল জিন্নাতি ওয়ান নাস।',
      hi: 'क़ुल अऊज़ु बि रब्बिन नास। मलिकिन नास। इलाहिन नास। मिन शर्रिल वस्वासिल ख़न्नास। अल्लज़ी युवस्विसु फ़ी सुदूरिन नास। मिनल जिन्नति वन नास।',
      ru: 'Куль а\'узу би рабби-н-нас. Малики-н-нас. Иляхи-н-нас. Мин шарри-ль-васваси-ль-ханнас. Аллязи йувасвису фи судури-н-нас. Мина-ль-джиннати ва-н-нас.',
      tr: "Kul e'ûzü bi rabbi'n-nâs. Meliki'n-nâs. İlâhi'n-nâs. Min şerri'l-vesvâsi'l-hannâs. Ellezî yüvesvisü fî sudûri'n-nâs. Mine'l-cinneti ve'n-nâs.",
      id: "Qul a'udzu bi rabbin nas. Malikin nas. Ilahin nas. Min syarril waswasil khannas. Alladzi yuwaswisu fi shudurin nas. Minal jinnati wan nas.",
    },
    meaning: {
      ur: 'کہو: میں لوگوں کے رب کی پناہ مانگتا ہوں، لوگوں کے بادشاہ کی، لوگوں کے معبود کی، وسوسہ ڈال کر پیچھے ہٹ جانے والے کے شر سے، جو لوگوں کے دلوں میں وسوسے ڈالتا ہے، جنوں میں سے ہو یا انسانوں میں سے۔',
      fa: 'بگو: به پروردگار مردم پناه می‌برم، فرمانروای مردم، معبود مردم، از شرّ وسوسه‌گر پنهان‌شونده، که در سینه‌های مردم وسوسه می‌کند، از جنّیان و آدمیان.',
      hi: 'कहो: मैं लोगों के रब की पनाह माँगता हूँ, लोगों के बादशाह की, लोगों के माबूद की, वसवसा डालकर पीछे हट जाने वाले की बुराई से, जो लोगों के दिलों में वसवसे डालता है, जिन्नों में से हो या इंसानों में से।',
      id: 'Katakanlah: Aku berlindung kepada Tuhan manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, dari golongan jin dan manusia.',
      ms: 'Katakanlah: Aku berlindung kepada Tuhan manusia, Raja manusia, Sembahan manusia, daripada kejahatan pembisik yang bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, daripada golongan jin dan manusia.',
      tr: 'De ki: İnsanların Rabbine, insanların Melikine, insanların İlahına sığınırım; sinsi vesvesecinin şerrinden, o ki insanların göğüslerine vesvese verir, cinlerden ve insanlardan.',
      fr: 'Dis : Je cherche refuge auprès du Seigneur des hommes, le Roi des hommes, le Dieu des hommes, contre le mal du tentateur furtif, qui souffle le mal dans les poitrines des hommes, qu\'il soit djinn ou humain.',
      es: 'Di: Me refugio en el Señor de los hombres, el Rey de los hombres, el Dios de los hombres, del mal del susurrador que se esconde, que susurra en los pechos de los hombres, sea de los genios o de los hombres.',
      pt: 'Dize: Refugio-me no Senhor dos homens, o Rei dos homens, o Deus dos homens, do mal do sussurrador que se esconde, que sussurra nos peitos dos homens, seja dos gênios ou dos homens.',
      de: 'Sag: Ich nehme Zuflucht beim Herrn der Menschen, dem König der Menschen, dem Gott der Menschen, vor dem Übel des Einflüsterers, der sich zurückzieht, der in die Brust der Menschen einflüstert, von den Dschinn und den Menschen.',
      ru: 'Скажи: Прибегаю к Господу людей, Царю людей, Богу людей, от зла искусителя исчезающего, который нашёптывает в груди людей, из джиннов и людей.',
      zh: '你说：我求庇于世人的主，世人的君王，世人的神明，免遭那退缩的教唆者的伤害，他在世人的胸中教唆，无论是精灵还是人类。',
      sw: 'Sema: Najikinga kwa Mola wa watu, Mfalme wa watu, Mungu wa watu, kutokana na shari ya mnong\'onezaji anayejificha, anayenong\'oneza katika vifua vya watu, miongoni mwa majini na watu.',
    },
  },
];

// The Arabic of al-Ikhlas, al-Falaq and an-Nas (from ruqyah.json) starts with the Bismillah, so
// their pronunciation does too: the first sentence of al-Fatihah's, in each script.
for (const part of RUQYAH_TEXTS.slice(3)) {
  for (const script of Object.keys(part.pron) as (keyof DuaText['pron'])[]) {
    const bismillah = RUQYAH_TEXTS[0].pron[script].split(/(?<=[.।])\s/)[0];
    part.pron[script] = `${bismillah} ${part.pron[script]}`;
  }
}
