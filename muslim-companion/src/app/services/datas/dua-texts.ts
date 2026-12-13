/**
 * How to pronounce each dua, and what it means, in the app's languages.
 *
 * Pronunciation is written in the reader's own script: Bangla, Devanagari (Hindi), Cyrillic
 * (Russian), Turkish spelling, Indonesian/Malay spelling, and a common Latin spelling for the
 * other Latin-script languages and Chinese (whose readers know pinyin letters). Arabic, Urdu and
 * Persian readers read the vowelled Arabic itself, so they get no pronunciation line.
 * Arabic readers also get no meaning: the dua is already in their language.
 */
export type PronScript = 'latin' | 'bn' | 'hi' | 'ru' | 'tr' | 'id';

export interface DuaText {
  pron: Record<PronScript, string>;
  /** By app language code; missing languages fall back to English. */
  meaning?: Record<string, string>;
}

const SCRIPT: Record<string, PronScript | null> = {
  bn: 'bn', hi: 'hi', ru: 'ru', tr: 'tr', id: 'id', ms: 'id', ar: null, ur: null, fa: null,
};

/** The pronunciation script for an app language, or null when the reader reads the Arabic itself. */
export function pronScript(lang: string): PronScript | null {
  return lang in SCRIPT ? SCRIPT[lang] : 'latin';
}

export function duaPronunciation(text: DuaText | undefined, lang: string): string {
  if (!text) {
    return '';
  }
  const script = lang in SCRIPT ? SCRIPT[lang] : 'latin';
  return script ? text.pron[script] : '';
}

export function duaMeaning(text: DuaText | undefined, lang: string, fallback = ''): string {
  if (lang === 'ar') {
    return '';
  }
  return text?.meaning?.[lang] || text?.meaning?.en || fallback;
}

/** The Duas page's duas, keyed by their `name` in duas.ts. */
export const DUA_TEXTS: Record<string, DuaText> = {
  'When you wake up': {
    pron: {
      latin: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur",
      bn: 'আলহামদু লিল্লাহিল্লাযী আহইয়ানা বা\'দা মা আমাতানা ওয়া ইলাইহিন নুশূর',
      hi: 'अल्हम्दु लिल्लाहिल्लज़ी अह्याना बा\'द मा अमातना व इलैहिन नुशूर',
      ru: 'Аль-хамду ли-Лляхи-ллязи ахьяна ба\'да ма аматана ва иляйхи-н-нушур',
      tr: "Elhamdü lillâhillezî ahyânâ ba'de mâ emâtenâ ve ileyhin-nüşûr",
      id: "Alhamdu lillahil ladzi ahyana ba'da ma amatana wa ilaihin nusyur",
    },
    meaning: {
      en: 'All praise is for Allah, who gave us life after He had caused us to die, and to Him is the return.',
      bn: 'সকল প্রশংসা আল্লাহর, যিনি আমাদের মৃত্যুর (ঘুমের) পর জীবিত করেছেন, আর তাঁর কাছেই ফিরে যেতে হবে।',
      ur: 'تمام تعریف اللہ کے لیے ہے جس نے ہمیں موت (نیند) کے بعد زندگی دی، اور اسی کی طرف لوٹ کر جانا ہے۔',
      fa: 'ستایش از آن خدایی است که پس از آنکه ما را میراند (خواباند) زنده کرد، و بازگشت به سوی اوست.',
      hi: 'सारी तारीफ़ अल्लाह के लिए है जिसने हमें मौत (नींद) के बाद ज़िंदगी दी, और उसी की तरफ़ लौटना है।',
      id: 'Segala puji bagi Allah yang menghidupkan kami setelah mematikan kami (tidur), dan kepada-Nya kami kembali.',
      ms: 'Segala puji bagi Allah yang menghidupkan kami selepas mematikan kami (tidur), dan kepada-Nya kami kembali.',
      tr: 'Bizi öldürdükten (uyuttuktan) sonra dirilten Allah\'a hamd olsun; dönüş O\'nadır.',
      fr: 'Louange à Allah qui nous a rendu la vie après nous avoir fait mourir (le sommeil), et c\'est vers Lui le retour.',
      es: 'Alabado sea Allah, que nos dio la vida después de habernos hecho morir (el sueño), y a Él es el regreso.',
      pt: 'Louvado seja Allah, que nos deu a vida depois de nos ter feito morrer (o sono), e a Ele é o retorno.',
      de: 'Alles Lob gebührt Allah, der uns lebendig gemacht hat, nachdem Er uns sterben ließ (Schlaf), und zu Ihm ist die Rückkehr.',
      ru: 'Хвала Аллаху, Который оживил нас после того, как умертвил (сон), и к Нему возвращение.',
      zh: '一切赞颂全归安拉，祂在使我们死去（睡眠）之后又使我们复活，复活后要归于祂。',
      sw: 'Sifa zote njema ni za Allah aliyetuhuisha baada ya kutufisha (usingizi), na kwake ndiko marejeo.',
    },
  },
  'Before sleeping': {
    pron: {
      latin: 'Bismika Allahumma amutu wa ahya',
      bn: 'বিসমিকা আল্লাহুম্মা আমূতু ওয়া আহইয়া',
      hi: 'बिस्मिका अल्लाहुम्म अमूतु व अह्या',
      ru: 'Бисмика Аллахумма амуту ва ахья',
      tr: 'Bismike Allâhümme emûtü ve ahyâ',
      id: 'Bismika Allahumma amutu wa ahya',
    },
    meaning: {
      en: 'In Your name, O Allah, I die and I live.',
      bn: 'হে আল্লাহ, তোমার নামেই আমি মরি (ঘুমাই) এবং বাঁচি (জাগি)।',
      ur: 'اے اللہ! تیرے ہی نام سے میں مرتا (سوتا) ہوں اور جیتا (جاگتا) ہوں۔',
      fa: 'خدایا، به نام تو می‌میرم (می‌خوابم) و زنده می‌شوم (بیدار می‌شوم).',
      hi: 'ऐ अल्लाह! तेरे ही नाम से मैं मरता (सोता) हूँ और जीता (जागता) हूँ।',
      id: 'Dengan nama-Mu, ya Allah, aku mati dan aku hidup.',
      ms: 'Dengan nama-Mu, ya Allah, aku mati dan aku hidup.',
      tr: 'Allah\'ım, Senin adınla ölür (uyur) ve dirilirim (uyanırım).',
      fr: 'C\'est en Ton nom, ô Allah, que je meurs et que je vis.',
      es: 'En Tu nombre, oh Allah, muero y vivo.',
      pt: 'Em Teu nome, ó Allah, morro e vivo.',
      de: 'In Deinem Namen, o Allah, sterbe ich und lebe ich.',
      ru: 'С Твоим именем, о Аллах, я умираю и оживаю.',
      zh: '主啊！我以你的名义死去（入睡），以你的名义复活（醒来）。',
      sw: 'Kwa jina lako, ewe Allah, ninakufa na ninaishi.',
    },
  },
  'Before entering toilet': {
    pron: {
      latin: "Allahumma inni a'udhu bika minal-khubuthi wal-khaba'ith",
      bn: 'আল্লাহুম্মা ইন্নী আ\'ঊযু বিকা মিনাল খুবুসি ওয়াল খাবাইস',
      hi: 'अल्लाहुम्म इन्नी अऊज़ु बिका मिनल ख़ुबुसि वल ख़बाइस',
      ru: 'Аллахумма инни а\'узу бика миналь-хубуси валь-хабаис',
      tr: "Allâhümme innî e'ûzü bike mine'l-hubsi ve'l-habâis",
      id: "Allahumma inni a'udzu bika minal khubutsi wal khabaits",
    },
    meaning: {
      en: 'O Allah, I seek refuge in You from the male and female devils.',
      bn: 'হে আল্লাহ, আমি তোমার কাছে পুরুষ ও নারী শয়তান থেকে আশ্রয় চাই।',
      ur: 'اے اللہ! میں ناپاک جنوں اور ناپاک جنیوں سے تیری پناہ مانگتا ہوں۔',
      fa: 'خدایا، از شیاطین نر و ماده به تو پناه می‌برم.',
      hi: 'ऐ अल्लाह! मैं नापाक जिन्नों (नर और मादा शैतानों) से तेरी पनाह माँगता हूँ।',
      id: 'Ya Allah, aku berlindung kepada-Mu dari setan laki-laki dan setan perempuan.',
      ms: 'Ya Allah, aku berlindung kepada-Mu daripada syaitan lelaki dan syaitan perempuan.',
      tr: 'Allah\'ım, erkek ve dişi şeytanların şerrinden Sana sığınırım.',
      fr: 'Ô Allah, je cherche refuge auprès de Toi contre les démons mâles et femelles.',
      es: 'Oh Allah, me refugio en Ti de los demonios machos y hembras.',
      pt: 'Ó Allah, refugio-me em Ti dos demônios machos e fêmeas.',
      de: 'O Allah, ich suche Zuflucht bei Dir vor den männlichen und weiblichen Teufeln.',
      ru: 'О Аллах, прибегаю к Тебе от шайтанов мужского и женского пола.',
      zh: '主啊！我求你护佑我免遭雌雄恶魔的伤害。',
      sw: 'Ewe Allah, najikinga kwako kutokana na mashetani wa kiume na wa kike.',
    },
  },
  'When starting ablution': {
    pron: {
      latin: 'Bismillahir-rahmanir-rahim',
      bn: 'বিসমিল্লাহির রাহমানির রাহীম',
      hi: 'बिस्मिल्लाहिर रहमानिर रहीम',
      ru: 'Бисмилляхи-р-рахмани-р-рахим',
      tr: 'Bismillâhirrahmânirrahîm',
      id: 'Bismillahir rahmanir rahim',
    },
    meaning: {
      en: 'In the name of Allah, the Most Gracious, the Most Merciful.',
      bn: 'পরম করুণাময়, অতি দয়ালু আল্লাহর নামে।',
      ur: 'اللہ کے نام سے جو بڑا مہربان، نہایت رحم والا ہے۔',
      fa: 'به نام خداوند بخشنده‌ی مهربان.',
      hi: 'अल्लाह के नाम से जो बड़ा मेहरबान, निहायत रहम वाला है।',
      id: 'Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang.',
      ms: 'Dengan nama Allah Yang Maha Pemurah lagi Maha Penyayang.',
      tr: 'Rahmân ve Rahîm olan Allah\'ın adıyla.',
      fr: 'Au nom d\'Allah, le Tout Miséricordieux, le Très Miséricordieux.',
      es: 'En el nombre de Allah, el Compasivo, el Misericordioso.',
      pt: 'Em nome de Allah, o Clemente, o Misericordioso.',
      de: 'Im Namen Allahs, des Allerbarmers, des Barmherzigen.',
      ru: 'Во имя Аллаха, Милостивого, Милосердного.',
      zh: '奉至仁至慈的安拉之名。',
      sw: 'Kwa jina la Allah, Mwingi wa rehema, Mwenye kurehemu.',
    },
  },
  'After rainfall': {
    pron: {
      latin: 'Mutirna bi fadlillahi wa rahmatih',
      bn: 'মুতিরনা বিফাদলিল্লাহি ওয়া রাহমাতিহ',
      hi: 'मुतिरना बि फ़ज़्लिल्लाहि व रहमतिह',
      ru: 'Мутырна би фадлилляхи ва рахматих',
      tr: 'Mutırnâ bi fadlillâhi ve rahmetih',
      id: 'Muthirna bi fadhlillahi wa rahmatih',
    },
    meaning: {
      en: 'We have been given rain by the grace and mercy of Allah.',
      bn: 'আল্লাহর অনুগ্রহ ও রহমতে আমাদের ওপর বৃষ্টি বর্ষিত হয়েছে।',
      ur: 'اللہ کے فضل اور اس کی رحمت سے ہم پر بارش ہوئی۔',
      fa: 'به فضل و رحمت خدا بر ما باران بارید.',
      hi: 'अल्लाह के फ़ज़्ल और उसकी रहमत से हम पर बारिश हुई।',
      id: 'Kami diberi hujan karena karunia dan rahmat Allah.',
      ms: 'Kami diturunkan hujan dengan kurnia dan rahmat Allah.',
      tr: 'Allah\'ın lütfu ve rahmetiyle yağmura kavuştuk.',
      fr: 'Nous avons reçu la pluie par la grâce et la miséricorde d\'Allah.',
      es: 'Hemos recibido la lluvia por la gracia y la misericordia de Allah.',
      pt: 'Recebemos a chuva pela graça e misericórdia de Allah.',
      de: 'Uns wurde Regen gegeben durch die Huld und Barmherzigkeit Allahs.',
      ru: 'Нам ниспослан дождь по милости и милосердию Аллаха.',
      zh: '我们蒙安拉的恩惠和慈悯而得雨。',
      sw: 'Tumenyeshewa mvua kwa fadhila na rehema ya Allah.',
    },
  },
  'After Compulsory Prayer': {
    pron: {
      latin: "Astaghfirullah (3 times). Allahumma antas-salam wa minkas-salam, tabarakta ya dhal-jalali wal-ikram",
      bn: 'আস্তাগফিরুল্লাহ (৩ বার)। আল্লাহুম্মা আনতাস সালাম, ওয়া মিনকাস সালাম, তাবারাকতা ইয়া যাল জালালি ওয়াল ইকরাম',
      hi: 'अस्तग़फ़िरुल्लाह (३ बार)। अल्लाहुम्म अन्तस सलाम व मिन्कस सलाम, तबारक्ता या ज़ल जलालि वल इकराम',
      ru: 'Астагфируллах (3 раза). Аллахумма анта-с-салям ва минка-с-салям, табаракта йа за-ль-джаляли валь-икрам',
      tr: "Estağfirullâh (3 defa). Allâhümme ente's-selâmü ve minke's-selâm, tebârekte yâ ze'l-celâli ve'l-ikrâm",
      id: 'Astaghfirullah (3 kali). Allahumma antas salam wa minkas salam, tabarakta ya dzal jalali wal ikram',
    },
    meaning: {
      en: 'I ask Allah for forgiveness (three times). O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honour.',
      bn: 'আমি আল্লাহর কাছে ক্ষমা চাই (তিনবার)। হে আল্লাহ, তুমিই শান্তি, তোমার কাছ থেকেই শান্তি আসে। তুমি বরকতময়, হে মহিমা ও সম্মানের অধিকারী।',
      ur: 'میں اللہ سے بخشش مانگتا ہوں (تین بار)۔ اے اللہ! تو ہی سلامتی ہے اور تجھ ہی سے سلامتی ہے، تو بابرکت ہے اے جلال اور عزت والے۔',
      fa: 'از خدا آمرزش می‌خواهم (سه بار). خدایا، تو سلامی و سلامتی از توست؛ خجسته‌ای ای صاحب شکوه و بزرگواری.',
      hi: 'मैं अल्लाह से माफ़ी माँगता हूँ (तीन बार)। ऐ अल्लाह! तू ही सलामती है और तुझ ही से सलामती है, तू बरकत वाला है ऐ जलाल और इज़्ज़त वाले।',
      id: 'Aku memohon ampun kepada Allah (3 kali). Ya Allah, Engkaulah As-Salam dan dari-Mu keselamatan. Maha Berkah Engkau, wahai Pemilik keagungan dan kemuliaan.',
      ms: 'Aku memohon ampun kepada Allah (3 kali). Ya Allah, Engkaulah As-Salam dan daripada-Mu kesejahteraan. Maha Berkat Engkau, wahai Pemilik keagungan dan kemuliaan.',
      tr: 'Allah\'tan bağışlanma dilerim (3 defa). Allah\'ım, Sen Selâm\'sın, esenlik Sendendir. Ey celâl ve ikram sahibi, Sen ne yücesin.',
      fr: 'Je demande pardon à Allah (trois fois). Ô Allah, Tu es la Paix et de Toi vient la paix. Béni sois-Tu, ô Détenteur de la majesté et de la générosité.',
      es: 'Pido perdón a Allah (tres veces). Oh Allah, Tú eres la Paz y de Ti viene la paz. Bendito seas, oh Dueño de la majestad y la generosidad.',
      pt: 'Peço perdão a Allah (três vezes). Ó Allah, Tu és a Paz e de Ti vem a paz. Bendito sejas, ó Dono da majestade e da generosidade.',
      de: 'Ich bitte Allah um Vergebung (dreimal). O Allah, Du bist der Friede, und von Dir kommt der Friede. Gesegnet bist Du, o Besitzer von Majestät und Ehre.',
      ru: 'Прошу прощения у Аллаха (3 раза). О Аллах, Ты — Мир, и от Тебя мир. Благословен Ты, о Обладатель величия и почёта.',
      zh: '我向安拉求饶恕（三次）。主啊！你是平安的，平安来自于你。你是多福的，具有庄严和尊贵的主啊！',
      sw: 'Namwomba Allah msamaha (mara tatu). Ewe Allah, Wewe ndiye Amani na kwako hutoka amani. Umetukuka, ewe Mwenye utukufu na ukarimu.',
    },
  },
  'After finishing a meal': {
    pron: {
      latin: "Alhamdu lillahil-ladhi at'amana wa saqana wa ja'alana muslimin",
      bn: 'আলহামদু লিল্লাহিল্লাযী আত\'আমানা ওয়া সাকানা ওয়া জা\'আলানা মুসলিমীন',
      hi: 'अल्हम्दु लिल्लाहिल्लज़ी अत्अमना व सक़ाना व जअलना मुस्लिमीन',
      ru: 'Аль-хамду ли-Лляхи-ллязи ат\'амана ва сакана ва джа\'аляна муслимин',
      tr: "Elhamdü lillâhillezî et'amenâ ve sekânâ ve ce'alenâ müslimîn",
      id: "Alhamdu lillahil ladzi ath'amana wa saqana wa ja'alana muslimin",
    },
    meaning: {
      en: 'All praise is for Allah, who fed us, gave us drink and made us Muslims.',
      bn: 'সকল প্রশংসা আল্লাহর, যিনি আমাদের খাইয়েছেন, পান করিয়েছেন এবং মুসলিম বানিয়েছেন।',
      ur: 'تمام تعریف اللہ کے لیے ہے جس نے ہمیں کھلایا، پلایا اور مسلمان بنایا۔',
      fa: 'ستایش از آن خدایی است که به ما خوراند و نوشاند و ما را مسلمان قرار داد.',
      hi: 'सारी तारीफ़ अल्लाह के लिए है जिसने हमें खिलाया, पिलाया और मुसलमान बनाया।',
      id: 'Segala puji bagi Allah yang telah memberi kami makan dan minum serta menjadikan kami muslim.',
      ms: 'Segala puji bagi Allah yang telah memberi kami makan dan minum serta menjadikan kami muslim.',
      tr: 'Bizi yediren, içiren ve Müslüman kılan Allah\'a hamd olsun.',
      fr: 'Louange à Allah qui nous a nourris, abreuvés et faits musulmans.',
      es: 'Alabado sea Allah, que nos alimentó, nos dio de beber y nos hizo musulmanes.',
      pt: 'Louvado seja Allah, que nos alimentou, nos deu de beber e nos fez muçulmanos.',
      de: 'Alles Lob gebührt Allah, der uns gespeist, uns zu trinken gegeben und uns zu Muslimen gemacht hat.',
      ru: 'Хвала Аллаху, Который накормил нас, напоил и сделал мусульманами.',
      zh: '一切赞颂全归安拉，祂给我们食物和饮料，并使我们成为穆斯林。',
      sw: 'Sifa zote njema ni za Allah aliyetulisha, akatunywesha na akatufanya Waislamu.',
    },
  },
  'Dua e Qunoot': {
    pron: {
      latin: "Allahumma inna nasta'inuka wa nastaghfiruka wa nu'minu bika wa natawakkalu 'alayka wa nuthni 'alaykal-khayr, wa nashkuruka wa la nakfuruk, wa nakhla'u wa natruku man yafjuruk. Allahumma iyyaka na'budu wa laka nusalli wa nasjud, wa ilayka nas'a wa nahfid, wa narju rahmataka wa nakhsha 'adhabak, inna 'adhabaka bil-kuffari mulhiq",
      bn: 'আল্লাহুম্মা ইন্না নাসতাঈনুকা ওয়া নাসতাগফিরুকা ওয়া নু\'মিনু বিকা ওয়া নাতাওয়াক্কালু আলাইকা ওয়া নুসনী আলাইকাল খাইর, ওয়া নাশকুরুকা ওয়ালা নাকফুরুক, ওয়া নাখলাউ ওয়া নাতরুকু মাই ইয়াফজুরুক। আল্লাহুম্মা ইয়্যাকা না\'বুদু ওয়া লাকা নুসাল্লী ওয়া নাসজুদ, ওয়া ইলাইকা নাস\'আ ওয়া নাহফিদ, ওয়া নারজূ রাহমাতাকা ওয়া নাখশা আযাবাক, ইন্না আযাবাকা বিল কুফফারি মুলহিক',
      hi: 'अल्लाहुम्म इन्ना नस्तईनुका व नस्तग़फ़िरुका व नुअ्मिनु बिका व नतवक्कलु अलैका व नुस्नी अलैकल ख़ैर, व नश्कुरुका व ला नक्फ़ुरुक, व नख़्लउ व नत्रुकु मय्यफ़्जुरुक। अल्लाहुम्म इय्याका नअ्बुदु व लका नुसल्ली व नस्जुद, व इलैका नस्आ व नह्फ़िद, व नर्जू रह्मतका व नख़्शा अज़ाबक, इन्ना अज़ाबका बिल कुफ़्फ़ारि मुल्हिक़',
      ru: 'Аллахумма инна наста\'инука ва настагфирука ва ну\'мину бика ва натаваккалю \'аляйка ва нусни \'аляйка-ль-хайр, ва нашкурука ва ля накфурук, ва нахля\'у ва натруку ман йафджурук. Аллахумма иййака на\'буду ва ляка нусалли ва насджуд, ва иляйка нас\'а ва нахфид, ва нарджу рахматака ва нахша \'азабак, инна \'азабака би-ль-куффари мульхик',
      tr: "Allâhümme innâ neste'înüke ve nestağfirüke ve nü'minü bike ve netevekkelü aleyke ve nüsnî aleyke'l-hayr, ve neşkürüke ve lâ nekfürük, ve nahle'u ve netrükü men yefcürük. Allâhümme iyyâke na'büdü ve leke nüsallî ve nescüd, ve ileyke nes'â ve nahfid, ve nercû rahmeteke ve nahşâ azâbek, inne azâbeke bi'l-küffâri mülhık",
      id: "Allahumma inna nasta'inuka wa nastaghfiruka wa nu'minu bika wa natawakkalu 'alaika wa nutsni 'alaikal khair, wa nasykuruka wa la nakfuruk, wa nakhla'u wa natruku man yafjuruk. Allahumma iyyaka na'budu wa laka nushalli wa nasjud, wa ilaika nas'a wa nahfid, wa narju rahmataka wa nakhsya 'adzabak, inna 'adzabaka bil kuffari mulhiq",
    },
    meaning: {
      en: 'O Allah, we ask You for help and forgiveness, we believe in You, rely on You and praise You with all good. We thank You and are not ungrateful to You, and we cast off and leave whoever disobeys You. O Allah, You alone we worship; to You we pray and prostrate; to You we hasten and strive. We hope for Your mercy and fear Your punishment; surely Your punishment will reach the disbelievers.',
      bn: 'হে আল্লাহ, আমরা তোমার কাছে সাহায্য ও ক্ষমা চাই, তোমার প্রতি ঈমান আনি, তোমার ওপর ভরসা করি এবং সর্বোত্তম প্রশংসা করি। আমরা তোমার শোকর করি, অকৃতজ্ঞ হই না; যে তোমার অবাধ্য হয় তাকে আমরা পরিত্যাগ করি। হে আল্লাহ, আমরা শুধু তোমারই ইবাদত করি, তোমার জন্যই সালাত পড়ি ও সিজদা করি, তোমার দিকেই ছুটে যাই। আমরা তোমার রহমতের আশা করি এবং তোমার শাস্তিকে ভয় করি; নিশ্চয়ই তোমার শাস্তি কাফিরদের ওপর আপতিত হবে।',
      ur: 'اے اللہ! ہم تجھ سے مدد اور مغفرت مانگتے ہیں، تجھ پر ایمان لاتے ہیں، تجھ پر بھروسا کرتے ہیں اور تیری بہترین تعریف کرتے ہیں۔ ہم تیرا شکر کرتے ہیں، ناشکری نہیں کرتے، اور جو تیری نافرمانی کرے اسے چھوڑ دیتے ہیں۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں، تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، اور تیری ہی طرف دوڑتے ہیں۔ ہم تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں، بے شک تیرا عذاب کافروں کو پہنچنے والا ہے۔',
      fa: 'خدایا، از تو یاری و آمرزش می‌خواهیم، به تو ایمان داریم، بر تو توکل می‌کنیم و تو را به نیکی می‌ستاییم. سپاست می‌گوییم و ناسپاسی نمی‌کنیم، و هر که نافرمانی‌ات کند رها می‌کنیم. خدایا، تنها تو را می‌پرستیم، برای تو نماز می‌گزاریم و سجده می‌کنیم، و به سوی تو می‌شتابیم. به رحمتت امید داریم و از عذابت می‌ترسیم؛ همانا عذاب تو به کافران خواهد رسید.',
      hi: 'ऐ अल्लाह! हम तुझसे मदद और माफ़ी माँगते हैं, तुझ पर ईमान लाते हैं, तुझ पर भरोसा करते हैं और तेरी अच्छी तारीफ़ करते हैं। हम तेरा शुक्र करते हैं, नाशुक्री नहीं करते, और जो तेरी नाफ़रमानी करे उसे छोड़ देते हैं। ऐ अल्लाह! हम तेरी ही इबादत करते हैं, तेरे ही लिए नमाज़ पढ़ते और सज्दा करते हैं, और तेरी ही तरफ़ दौड़ते हैं। हम तेरी रहमत की उम्मीद रखते हैं और तेरे अज़ाब से डरते हैं, बेशक तेरा अज़ाब काफ़िरों को पहुँचने वाला है।',
      id: 'Ya Allah, kami memohon pertolongan dan ampunan-Mu, kami beriman kepada-Mu, bertawakal kepada-Mu dan memuji-Mu dengan segala kebaikan. Kami bersyukur kepada-Mu dan tidak mengingkari-Mu, dan kami meninggalkan orang yang durhaka kepada-Mu. Ya Allah, hanya kepada-Mu kami menyembah, untuk-Mu kami salat dan sujud, kepada-Mu kami bergegas. Kami mengharap rahmat-Mu dan takut akan azab-Mu; sungguh azab-Mu akan menimpa orang-orang kafir.',
      ms: 'Ya Allah, kami memohon pertolongan dan keampunan-Mu, kami beriman kepada-Mu, bertawakal kepada-Mu dan memuji-Mu dengan segala kebaikan. Kami bersyukur kepada-Mu dan tidak mengkufuri-Mu, dan kami meninggalkan sesiapa yang derhaka kepada-Mu. Ya Allah, hanya Engkau yang kami sembah, untuk-Mu kami solat dan sujud, kepada-Mu kami bersegera. Kami mengharapkan rahmat-Mu dan takut akan azab-Mu; sesungguhnya azab-Mu akan menimpa orang-orang kafir.',
      tr: 'Allah\'ım, Senden yardım ve bağışlanma dileriz, Sana inanır, Sana güvenir ve Seni hayırla överiz. Sana şükreder, nankörlük etmeyiz; Sana isyan edeni bırakır, terk ederiz. Allah\'ım, yalnız Sana kulluk eder, Senin için namaz kılar ve secde ederiz; Sana koşar, Sana yöneliriz. Rahmetini umar, azabından korkarız; şüphesiz Senin azabın kâfirlere ulaşacaktır.',
      fr: 'Ô Allah, nous implorons Ton aide et Ton pardon, nous croyons en Toi, nous nous en remettons à Toi et Te louons de tout bien. Nous Te remercions et ne sommes pas ingrats envers Toi, et nous rejetons et délaissons quiconque Te désobéit. Ô Allah, c\'est Toi seul que nous adorons, pour Toi que nous prions et nous prosternons, vers Toi que nous nous empressons. Nous espérons Ta miséricorde et craignons Ton châtiment ; Ton châtiment atteindra certes les mécréants.',
      es: 'Oh Allah, te pedimos ayuda y perdón, creemos en Ti, confiamos en Ti y te alabamos con todo bien. Te agradecemos y no somos ingratos contigo, y apartamos y dejamos a quien te desobedece. Oh Allah, solo a Ti adoramos, para Ti rezamos y nos postramos, hacia Ti nos apresuramos. Esperamos Tu misericordia y tememos Tu castigo; ciertamente Tu castigo alcanzará a los incrédulos.',
      pt: 'Ó Allah, pedimos Tua ajuda e Teu perdão, cremos em Ti, confiamos em Ti e Te louvamos com todo o bem. Agradecemos-Te e não somos ingratos a Ti, e afastamos e deixamos quem Te desobedece. Ó Allah, só a Ti adoramos, para Ti rezamos e nos prostramos, para Ti nos apressamos. Esperamos Tua misericórdia e tememos Teu castigo; certamente Teu castigo alcançará os descrentes.',
      de: 'O Allah, wir bitten Dich um Hilfe und Vergebung, wir glauben an Dich, vertrauen auf Dich und preisen Dich mit allem Guten. Wir danken Dir und sind Dir nicht undankbar, und wir sagen uns los von jedem, der Dir ungehorsam ist. O Allah, Dir allein dienen wir, für Dich beten wir und werfen uns nieder, zu Dir eilen wir. Wir hoffen auf Deine Barmherzigkeit und fürchten Deine Strafe; Deine Strafe wird gewiss die Ungläubigen treffen.',
      ru: 'О Аллах, мы просим Тебя о помощи и прощении, веруем в Тебя, уповаем на Тебя и восхваляем Тебя всяким благом. Мы благодарим Тебя и не отвергаем Тебя, и оставляем того, кто Тебя ослушается. О Аллах, Тебе одному мы поклоняемся, для Тебя молимся и совершаем земной поклон, к Тебе стремимся. Мы надеемся на Твою милость и страшимся Твоего наказания; воистину, Твоё наказание постигнет неверующих.',
      zh: '主啊！我们向你求助，求你饶恕，我们信仰你，托靠你，以一切美好赞颂你。我们感谢你，不辜负你，我们远离并抛弃违抗你的人。主啊！我们只崇拜你，为你礼拜和叩头，向你奔赴。我们希望你的慈悯，畏惧你的惩罚；你的惩罚必定降临于不信者。',
      sw: 'Ewe Allah, tunakuomba msaada na msamaha, tunakuamini, tunakutegemea na tunakusifu kwa kila jema. Tunakushukuru wala hatukukufurii, na tunamwacha anayekuasi. Ewe Allah, Wewe peke yako tunakuabudu, kwa ajili yako tunaswali na kusujudu, kwako tunakimbilia. Tunatarajia rehema yako na tunaogopa adhabu yako; hakika adhabu yako itawafikia makafiri.',
    },
  },
  'During a windstorm': {
    pron: {
      latin: "Allahumma inni as'aluka khayraha wa a'udhu bika min sharriha",
      bn: 'আল্লাহুম্মা ইন্নী আসআলুকা খাইরাহা ওয়া আ\'ঊযু বিকা মিন শাররিহা',
      hi: 'अल्लाहुम्म इन्नी अस्अलुका ख़ैरहा व अऊज़ु बिका मिन शर्रिहा',
      ru: 'Аллахумма инни ас\'алюка хайраха ва а\'узу бика мин шарриха',
      tr: "Allâhümme innî es'elüke hayrahâ ve e'ûzü bike min şerrihâ",
      id: "Allahumma inni as'aluka khairaha wa a'udzu bika min syarriha",
    },
    meaning: {
      en: 'O Allah, I ask You for its good and I seek refuge in You from its evil.',
      bn: 'হে আল্লাহ, আমি তোমার কাছে এর কল্যাণ চাই এবং এর অনিষ্ট থেকে তোমার কাছে আশ্রয় চাই।',
      ur: 'اے اللہ! میں تجھ سے اس کی بھلائی مانگتا ہوں اور اس کے شر سے تیری پناہ مانگتا ہوں۔',
      fa: 'خدایا، خیر آن را از تو می‌خواهم و از شرّ آن به تو پناه می‌برم.',
      hi: 'ऐ अल्लाह! मैं तुझसे इसकी भलाई माँगता हूँ और इसकी बुराई से तेरी पनाह माँगता हूँ।',
      id: 'Ya Allah, aku memohon kepada-Mu kebaikannya dan aku berlindung kepada-Mu dari keburukannya.',
      ms: 'Ya Allah, aku memohon kepada-Mu kebaikannya dan aku berlindung kepada-Mu daripada keburukannya.',
      tr: 'Allah\'ım, Senden onun hayrını isterim ve onun şerrinden Sana sığınırım.',
      fr: 'Ô Allah, je Te demande son bien et je cherche refuge auprès de Toi contre son mal.',
      es: 'Oh Allah, te pido su bien y me refugio en Ti de su mal.',
      pt: 'Ó Allah, peço-Te o seu bem e refugio-me em Ti do seu mal.',
      de: 'O Allah, ich bitte Dich um sein Gutes und suche Zuflucht bei Dir vor seinem Übel.',
      ru: 'О Аллах, прошу у Тебя его блага и прибегаю к Тебе от его зла.',
      zh: '主啊！我向你祈求它的好处，求你护佑我免遭它的伤害。',
      sw: 'Ewe Allah, nakuomba heri yake na najikinga kwako kutokana na shari yake.',
    },
  },
  'For a blissful Family': {
    pron: {
      latin: "Rabbana hab lana min azwajina wa dhurriyyatina qurrata a'yunin waj'alna lil-muttaqina imama",
      bn: 'রাব্বানা হাবলানা মিন আযওয়াজিনা ওয়া যুররিয়্যাতিনা কুররাতা আ\'ইউনিও ওয়াজ\'আলনা লিল মুত্তাকীনা ইমামা',
      hi: 'रब्बना हब लना मिन अज़्वाजिना व ज़ुर्रिय्यातिना क़ुर्रता अअ्युनिंव वज्अल्ना लिल मुत्तक़ीना इमामा',
      ru: 'Раббана хаб ляна мин азваджина ва зурриййатина куррата а\'йунин ва-дж\'альна лиль-муттакина имама',
      tr: "Rabbenâ heb lenâ min ezvâcinâ ve zürriyyâtinâ kurrete a'yünin vec'alnâ li'l-müttekîne imâmâ",
      id: "Rabbana hab lana min azwajina wa dzurriyyatina qurrata a'yunin waj'alna lil muttaqina imama",
    },
    meaning: {
      en: 'Our Lord, grant us from our spouses and children the comfort of our eyes, and make us leaders of the righteous.',
      bn: 'হে আমাদের রব, আমাদের স্ত্রী ও সন্তানদের আমাদের চোখের শীতলতা বানাও এবং আমাদের মুত্তাকীদের ইমাম বানাও।',
      ur: 'اے ہمارے رب! ہمیں ہماری بیویوں اور اولاد سے آنکھوں کی ٹھنڈک عطا فرما اور ہمیں پرہیزگاروں کا امام بنا۔',
      fa: 'پروردگارا، از همسران و فرزندانمان مایه‌ی روشنی چشم به ما ببخش و ما را پیشوای پرهیزگاران قرار ده.',
      hi: 'ऐ हमारे रब! हमें हमारी बीवियों और औलाद से आँखों की ठंडक दे और हमें परहेज़गारों का इमाम बना।',
      id: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan dan keturunan sebagai penyejuk mata, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
      ms: 'Wahai Tuhan kami, kurniakanlah kepada kami daripada pasangan dan zuriat kami penyejuk mata, dan jadikanlah kami pemimpin bagi orang yang bertakwa.',
      tr: 'Rabbimiz, bize eşlerimizden ve çocuklarımızdan göz aydınlığı bağışla ve bizi takva sahiplerine önder kıl.',
      fr: 'Notre Seigneur, accorde-nous, en nos épouses et nos descendants, la joie des yeux, et fais de nous un guide pour les pieux.',
      es: 'Señor nuestro, concédenos en nuestras esposas y descendencia la alegría de nuestros ojos, y haznos guías de los piadosos.',
      pt: 'Senhor nosso, concede-nos, em nossas esposas e descendentes, o alívio dos nossos olhos, e faz de nós guias dos piedosos.',
      de: 'Unser Herr, schenke uns an unseren Gattinnen und Nachkommen Augenweide und mache uns zu Vorbildern für die Gottesfürchtigen.',
      ru: 'Господь наш, даруй нам в наших супругах и потомстве отраду для глаз и сделай нас образцом для богобоязненных.',
      zh: '我们的主啊！求你使我们的妻子和子女成为我们的慰藉，求你使我们成为敬畏者的表率。',
      sw: 'Mola wetu, tupe katika wake zetu na kizazi chetu yaliyo burudisho la macho, na utufanye viongozi wa wachamungu.',
    },
  },
  'For a healthy life': {
    pron: {
      latin: "Allahumma 'afini fi badani, Allahumma 'afini fi sam'i, Allahumma 'afini fi basari, la ilaha illa ant. Allahumma inni a'udhu bika minal-kufri wal-faqr, wa a'udhu bika min 'adhabil-qabr, la ilaha illa ant",
      bn: 'আল্লাহুম্মা আফিনী ফী বাদানী, আল্লাহুম্মা আফিনী ফী সাম\'ঈ, আল্লাহুম্মা আফিনী ফী বাসারী, লা ইলাহা ইল্লা আনত। আল্লাহুম্মা ইন্নী আ\'ঊযু বিকা মিনাল কুফরি ওয়াল ফাকর, ওয়া আ\'ঊযু বিকা মিন আযাবিল কাবর, লা ইলাহা ইল্লা আনত',
      hi: 'अल्लाहुम्म आफ़िनी फ़ी बदनी, अल्लाहुम्म आफ़िनी फ़ी सम्ई, अल्लाहुम्म आफ़िनी फ़ी बसरी, ला इलाहा इल्ला अन्त। अल्लाहुम्म इन्नी अऊज़ु बिका मिनल कुफ़्रि वल फ़क़्र, व अऊज़ु बिका मिन अज़ाबिल क़ब्र, ला इलाहा इल्ला अन्त',
      ru: 'Аллахумма \'афини фи бадани, Аллахумма \'афини фи сам\'и, Аллахумма \'афини фи басари, ля иляха илля ант. Аллахумма инни а\'узу бика мина-ль-куфри валь-факр, ва а\'узу бика мин \'азаби-ль-кабр, ля иляха илля ант',
      tr: "Allâhümme âfinî fî bedenî, Allâhümme âfinî fî sem'î, Allâhümme âfinî fî basarî, lâ ilâhe illâ ent. Allâhümme innî e'ûzü bike mine'l-küfri ve'l-fakr, ve e'ûzü bike min azâbi'l-kabr, lâ ilâhe illâ ent",
      id: "Allahumma 'afini fi badani, Allahumma 'afini fi sam'i, Allahumma 'afini fi bashari, la ilaha illa ant. Allahumma inni a'udzu bika minal kufri wal faqr, wa a'udzu bika min 'adzabil qabr, la ilaha illa ant",
    },
    meaning: {
      en: 'O Allah, keep my body healthy. O Allah, keep my hearing healthy. O Allah, keep my sight healthy. There is no god but You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave. There is no god but You.',
      bn: 'হে আল্লাহ, আমার শরীরে সুস্থতা দাও। হে আল্লাহ, আমার শ্রবণশক্তিতে সুস্থতা দাও। হে আল্লাহ, আমার দৃষ্টিশক্তিতে সুস্থতা দাও। তুমি ছাড়া কোনো উপাস্য নেই। হে আল্লাহ, আমি কুফর ও দারিদ্র্য থেকে তোমার কাছে আশ্রয় চাই, এবং কবরের আযাব থেকে তোমার কাছে আশ্রয় চাই। তুমি ছাড়া কোনো উপাস্য নেই।',
      ur: 'اے اللہ! میرے بدن کو عافیت دے۔ اے اللہ! میری سماعت کو عافیت دے۔ اے اللہ! میری بینائی کو عافیت دے۔ تیرے سوا کوئی معبود نہیں۔ اے اللہ! میں کفر اور فقر سے تیری پناہ مانگتا ہوں، اور قبر کے عذاب سے تیری پناہ مانگتا ہوں۔ تیرے سوا کوئی معبود نہیں۔',
      fa: 'خدایا، به تنم عافیت ده. خدایا، به گوشم عافیت ده. خدایا، به چشمم عافیت ده. معبودی جز تو نیست. خدایا، از کفر و فقر به تو پناه می‌برم و از عذاب قبر به تو پناه می‌برم. معبودی جز تو نیست.',
      hi: 'ऐ अल्लाह! मेरे बदन को आफ़ियत दे। ऐ अल्लाह! मेरी सुनने की ताक़त को आफ़ियत दे। ऐ अल्लाह! मेरी नज़र को आफ़ियत दे। तेरे सिवा कोई माबूद नहीं। ऐ अल्लाह! मैं कुफ़्र और ग़रीबी से तेरी पनाह माँगता हूँ, और क़ब्र के अज़ाब से तेरी पनाह माँगता हूँ। तेरे सिवा कोई माबूद नहीं।',
      id: 'Ya Allah, sehatkanlah badanku. Ya Allah, sehatkanlah pendengaranku. Ya Allah, sehatkanlah penglihatanku. Tiada tuhan selain Engkau. Ya Allah, aku berlindung kepada-Mu dari kekufuran dan kefakiran, dan aku berlindung kepada-Mu dari azab kubur. Tiada tuhan selain Engkau.',
      ms: 'Ya Allah, sihatkanlah badanku. Ya Allah, sihatkanlah pendengaranku. Ya Allah, sihatkanlah penglihatanku. Tiada tuhan melainkan Engkau. Ya Allah, aku berlindung kepada-Mu daripada kekufuran dan kefakiran, dan aku berlindung kepada-Mu daripada azab kubur. Tiada tuhan melainkan Engkau.',
      tr: 'Allah\'ım, bedenime afiyet ver. Allah\'ım, kulağıma afiyet ver. Allah\'ım, gözüme afiyet ver. Senden başka ilah yoktur. Allah\'ım, küfürden ve fakirlikten Sana sığınırım, kabir azabından Sana sığınırım. Senden başka ilah yoktur.',
      fr: 'Ô Allah, préserve la santé de mon corps. Ô Allah, préserve mon ouïe. Ô Allah, préserve ma vue. Il n\'y a de dieu que Toi. Ô Allah, je cherche refuge auprès de Toi contre la mécréance et la pauvreté, et contre le châtiment de la tombe. Il n\'y a de dieu que Toi.',
      es: 'Oh Allah, dame salud en mi cuerpo. Oh Allah, dame salud en mi oído. Oh Allah, dame salud en mi vista. No hay dios sino Tú. Oh Allah, me refugio en Ti de la incredulidad y la pobreza, y me refugio en Ti del castigo de la tumba. No hay dios sino Tú.',
      pt: 'Ó Allah, dá saúde ao meu corpo. Ó Allah, dá saúde à minha audição. Ó Allah, dá saúde à minha visão. Não há deus senão Tu. Ó Allah, refugio-me em Ti da descrença e da pobreza, e refugio-me em Ti do castigo do túmulo. Não há deus senão Tu.',
      de: 'O Allah, schenke meinem Körper Wohlergehen. O Allah, schenke meinem Gehör Wohlergehen. O Allah, schenke meinem Augenlicht Wohlergehen. Es gibt keinen Gott außer Dir. O Allah, ich suche Zuflucht bei Dir vor Unglauben und Armut, und ich suche Zuflucht bei Dir vor der Strafe des Grabes. Es gibt keinen Gott außer Dir.',
      ru: 'О Аллах, даруй здоровье моему телу. О Аллах, даруй здоровье моему слуху. О Аллах, даруй здоровье моему зрению. Нет божества, кроме Тебя. О Аллах, прибегаю к Тебе от неверия и бедности и прибегаю к Тебе от наказания в могиле. Нет божества, кроме Тебя.',
      zh: '主啊！求你使我的身体健康。主啊！求你使我的听觉健康。主啊！求你使我的视觉健康。除你外绝无应受崇拜者。主啊！我求你护佑我免遭不信和贫穷，求你护佑我免遭坟墓的惩罚。除你外绝无应受崇拜者。',
      sw: 'Ewe Allah, nipe afya katika mwili wangu. Ewe Allah, nipe afya katika usikivu wangu. Ewe Allah, nipe afya katika macho yangu. Hapana mungu ila Wewe. Ewe Allah, najikinga kwako kutokana na ukafiri na umasikini, na najikinga kwako kutokana na adhabu ya kaburi. Hapana mungu ila Wewe.',
    },
  },
  'For accomodation': {
    pron: {
      latin: 'Rabbi anzilni munzalan mubarakan wa anta khayrul-munzilin',
      bn: 'রাব্বি আনযিলনী মুনযালাম মুবারাকাও ওয়া আনতা খাইরুল মুনযিলীন',
      hi: 'रब्बि अन्ज़िल्नी मुन्ज़लम मुबारकंव व अन्ता ख़ैरुल मुन्ज़िलीन',
      ru: 'Рабби анзильни мунзалян мубаракян ва анта хайру-ль-мунзилин',
      tr: 'Rabbi enzilnî münzelen mübâreken ve ente hayru\'l-münzilîn',
      id: 'Rabbi anzilni munzalan mubarakan wa anta khairul munzilin',
    },
    meaning: {
      en: 'My Lord, let me land at a blessed landing place, for You are the best to accommodate.',
      bn: 'হে আমার রব, আমাকে বরকতময় স্থানে অবতরণ করাও, তুমিই শ্রেষ্ঠ অবতরণকারী।',
      ur: 'اے میرے رب! مجھے بابرکت جگہ اتار، اور تو سب سے بہتر اتارنے والا ہے۔',
      fa: 'پروردگارا، مرا در جایگاهی پربرکت فرود آور، و تو بهترین فرودآورندگانی.',
      hi: 'ऐ मेरे रब! मुझे बरकत वाली जगह उतार, और तू सबसे बेहतर उतारने वाला है।',
      id: 'Ya Tuhanku, tempatkanlah aku pada tempat yang diberkahi, dan Engkaulah sebaik-baik pemberi tempat.',
      ms: 'Wahai Tuhanku, tempatkanlah aku di tempat yang diberkati, dan Engkaulah sebaik-baik pemberi tempat.',
      tr: 'Rabbim, beni bereketli bir yere indir; Sen konuk edenlerin en hayırlısısın.',
      fr: 'Mon Seigneur, fais-moi descendre en un lieu béni, car Tu es le meilleur de ceux qui accueillent.',
      es: 'Señor mío, hazme descender en un lugar bendito, pues Tú eres el mejor en dar alojamiento.',
      pt: 'Senhor meu, faz-me descer num lugar abençoado, pois Tu és o melhor dos que acolhem.',
      de: 'Mein Herr, lass mich an einem gesegneten Ort absteigen, denn Du bist der Beste, der absteigen lässt.',
      ru: 'Господи, помести меня в благословенном месте, ведь Ты — лучший из дающих приют.',
      zh: '我的主啊！求你使我在吉祥的地方下榻，你是最善于安置的。',
      sw: 'Mola wangu, nishushe mahali penye baraka, nawe ndiye bora wa wanaoshusha.',
    },
  },
};
