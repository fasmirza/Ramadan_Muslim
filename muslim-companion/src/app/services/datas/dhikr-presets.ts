import type { DuaText } from './dua-texts';

/** The Tasbih page's built-in dhikrs. Users add their own next to these (services/tasbih.service.ts). */
export interface DhikrPreset extends DuaText {
  id: string;
  arabic: string;
  target: number;
  /** Colour of its card and ring. */
  color: string;
}

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: 'subhan', arabic: 'سُبْحَانَ اللَّهِ', target: 33, color: '#1f9d8b',
    pron: { latin: 'SubhanAllah', bn: 'সুবহানাল্লাহ', hi: 'सुब्हानल्लाह', ru: 'Субханаллах', tr: 'Sübhânallâh', id: 'Subhanallah' },
    meaning: {
      en: 'Glory be to Allah', bn: 'আল্লাহ পবিত্র', ur: 'اللہ پاک ہے', fa: 'پاک و منزه است خدا', hi: 'अल्लाह पाक है',
      id: 'Maha Suci Allah', ms: 'Maha Suci Allah', tr: 'Allah\'ı tüm noksanlıklardan tenzih ederim', fr: 'Gloire à Allah',
      es: 'Glorificado sea Allah', pt: 'Glorificado seja Allah', de: 'Gepriesen sei Allah', ru: 'Пречист Аллах', zh: '赞主清净', sw: 'Ametakasika Allah',
    },
  },
  {
    id: 'hamd', arabic: 'الْحَمْدُ لِلَّهِ', target: 33, color: '#3b7dd8',
    pron: { latin: 'Alhamdulillah', bn: 'আলহামদুলিল্লাহ', hi: 'अल्हम्दुलिल्लाह', ru: 'Альхамдулиллах', tr: 'Elhamdülillâh', id: 'Alhamdulillah' },
    meaning: {
      en: 'All praise is for Allah', bn: 'সকল প্রশংসা আল্লাহর', ur: 'سب تعریف اللہ کے لیے ہے', fa: 'ستایش از آن خداست', hi: 'सारी तारीफ़ अल्लाह के लिए है',
      id: 'Segala puji bagi Allah', ms: 'Segala puji bagi Allah', tr: 'Hamd Allah\'adır', fr: 'Louange à Allah',
      es: 'Alabado sea Allah', pt: 'Louvado seja Allah', de: 'Alles Lob gebührt Allah', ru: 'Хвала Аллаху', zh: '一切赞颂全归安拉', sw: 'Sifa zote njema ni za Allah',
    },
  },
  {
    id: 'akbar', arabic: 'اللَّهُ أَكْبَرُ', target: 34, color: '#e07a2f',
    pron: { latin: 'Allahu Akbar', bn: 'আল্লাহু আকবার', hi: 'अल्लाहु अकबर', ru: 'Аллаху Акбар', tr: 'Allâhü Ekber', id: 'Allahu Akbar' },
    meaning: {
      en: 'Allah is the Greatest', bn: 'আল্লাহ সবচেয়ে মহান', ur: 'اللہ سب سے بڑا ہے', fa: 'خدا بزرگ‌تر است', hi: 'अल्लाह सबसे बड़ा है',
      id: 'Allah Maha Besar', ms: 'Allah Maha Besar', tr: 'Allah en büyüktür', fr: 'Allah est le plus Grand',
      es: 'Allah es el más Grande', pt: 'Allah é o Maior', de: 'Allah ist am größten', ru: 'Аллах Велик', zh: '安拉至大', sw: 'Allah ni Mkubwa',
    },
  },
  {
    id: 'tahlil', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', target: 100, color: '#8e5bd6',
    pron: { latin: 'La ilaha illallah', bn: 'লা ইলাহা ইল্লাল্লাহ', hi: 'ला इलाहा इल्लल्लाह', ru: 'Ля иляха илляЛлах', tr: 'Lâ ilâhe illallâh', id: 'La ilaha illallah' },
    meaning: {
      en: 'There is no god but Allah', bn: 'আল্লাহ ছাড়া কোনো উপাস্য নেই', ur: 'اللہ کے سوا کوئی معبود نہیں', fa: 'معبودی جز خدا نیست', hi: 'अल्लाह के सिवा कोई माबूद नहीं',
      id: 'Tiada tuhan selain Allah', ms: 'Tiada tuhan melainkan Allah', tr: 'Allah\'tan başka ilah yoktur', fr: 'Il n\'y a de dieu qu\'Allah',
      es: 'No hay dios sino Allah', pt: 'Não há deus senão Allah', de: 'Es gibt keinen Gott außer Allah', ru: 'Нет божества, кроме Аллаха', zh: '万物非主，唯有安拉', sw: 'Hapana mungu ila Allah',
    },
  },
  {
    id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ', target: 100, color: '#d6517a',
    pron: { latin: 'Astaghfirullah', bn: 'আস্তাগফিরুল্লাহ', hi: 'अस्तग़फ़िरुल्लाह', ru: 'Астагфируллах', tr: 'Estağfirullâh', id: 'Astaghfirullah' },
    meaning: {
      en: 'I seek Allah\'s forgiveness', bn: 'আমি আল্লাহর কাছে ক্ষমা চাই', ur: 'میں اللہ سے بخشش مانگتا ہوں', fa: 'از خدا آمرزش می‌خواهم', hi: 'मैं अल्लाह से माफ़ी माँगता हूँ',
      id: 'Aku memohon ampun kepada Allah', ms: 'Aku memohon ampun kepada Allah', tr: 'Allah\'tan bağışlanma dilerim', fr: 'Je demande pardon à Allah',
      es: 'Pido perdón a Allah', pt: 'Peço perdão a Allah', de: 'Ich bitte Allah um Vergebung', ru: 'Прошу прощения у Аллаха', zh: '我向安拉求饶恕', sw: 'Namwomba Allah msamaha',
    },
  },
  {
    id: 'durood', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', target: 100, color: '#2f9e4f',
    pron: { latin: "Allahumma salli 'ala Muhammad", bn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদ', hi: 'अल्लाहुम्म सल्लि अला मुहम्मद', ru: 'Аллахумма салли \'аля Мухаммад', tr: 'Allâhümme salli alâ Muhammed', id: "Allahumma shalli 'ala Muhammad" },
    meaning: {
      en: 'O Allah, send blessings upon Muhammad', bn: 'হে আল্লাহ, মুহাম্মাদের ওপর রহমত বর্ষণ করো', ur: 'اے اللہ! محمد پر رحمت نازل فرما', fa: 'خدایا، بر محمد درود فرست', hi: 'ऐ अल्लाह! मुहम्मद पर रहमत नाज़िल फ़रमा',
      id: 'Ya Allah, limpahkanlah selawat kepada Muhammad', ms: 'Ya Allah, limpahkanlah selawat ke atas Muhammad', tr: 'Allah\'ım, Muhammed\'e salât eyle', fr: 'Ô Allah, prie sur Muhammad',
      es: 'Oh Allah, bendice a Muhammad', pt: 'Ó Allah, abençoa Muhammad', de: 'O Allah, segne Muhammad', ru: 'О Аллах, благослови Мухаммада', zh: '主啊！求你赐福穆罕默德', sw: 'Ewe Allah, mswalie Muhammad',
    },
  },
  {
    id: 'yunus', arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', target: 100, color: '#1d7fa6',
    pron: {
      latin: 'La ilaha illa anta subhanaka inni kuntu minaz-zalimin', bn: 'লা ইলাহা ইল্লা আনতা সুবহানাকা ইন্নী কুনতু মিনায যোয়ালিমীন',
      hi: 'ला इलाहा इल्ला अन्ता सुब्हानका इन्नी कुन्तु मिनज़ ज़ालिमीन', ru: 'Ля иляха илля анта субханака инни кунту мина-з-залимин',
      tr: "Lâ ilâhe illâ ente sübhâneke innî küntü mine'z-zâlimîn", id: 'La ilaha illa anta subhanaka inni kuntu minazh zhalimin',
    },
    meaning: {
      en: 'There is no god but You; glory be to You. I was among the wrongdoers. (Dua of Yunus, Quran 21:87)',
      bn: 'তুমি ছাড়া কোনো উপাস্য নেই; তুমি পবিত্র। নিশ্চয়ই আমি জালিমদের অন্তর্ভুক্ত ছিলাম। (দোয়া ইউনুস, কুরআন ২১:৮৭)',
      ur: 'تیرے سوا کوئی معبود نہیں، تو پاک ہے، بے شک میں ظالموں میں سے تھا۔ (دعائے یونس، قرآن 21:87)',
      fa: 'معبودی جز تو نیست، پاکی تو را؛ به راستی من از ستمکاران بودم. (دعای یونس، قرآن ۲۱:۸۷)',
      hi: 'तेरे सिवा कोई माबूद नहीं, तू पाक है, बेशक मैं ज़ालिमों में से था। (दुआ-ए-यूनुस, क़ुरआन 21:87)',
      id: 'Tiada tuhan selain Engkau, Maha Suci Engkau; sungguh aku termasuk orang yang zalim. (Doa Nabi Yunus, QS 21:87)',
      ms: 'Tiada tuhan melainkan Engkau, Maha Suci Engkau; sesungguhnya aku termasuk orang yang zalim. (Doa Nabi Yunus, Al-Quran 21:87)',
      tr: 'Senden başka ilah yoktur, Seni tenzih ederim; ben gerçekten zalimlerden oldum. (Yunus duası, Kur\'an 21:87)',
      fr: 'Il n\'y a de dieu que Toi, gloire à Toi ; j\'ai été parmi les injustes. (Invocation de Yunus, Coran 21:87)',
      es: 'No hay dios sino Tú, glorificado seas; yo fui de los injustos. (Dua de Yunus, Corán 21:87)',
      pt: 'Não há deus senão Tu, glorificado sejas; eu fui dos injustos. (Dua de Yunus, Alcorão 21:87)',
      de: 'Es gibt keinen Gott außer Dir, gepriesen seist Du; ich war einer der Ungerechten. (Bittgebet Yunus, Koran 21:87)',
      ru: 'Нет божества, кроме Тебя, Пречист Ты; поистине, я был из несправедливых. (Дуа Юнуса, Коран 21:87)',
      zh: '除你外绝无应受崇拜者，赞你超绝，我确是不义者。（尤努斯的祈祷，古兰经 21:87）',
      sw: 'Hapana mungu ila Wewe, umetakasika; hakika nilikuwa miongoni mwa madhalimu. (Dua ya Yunus, Quran 21:87)',
    },
  },
  {
    id: 'bihamdihi', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100, color: '#c2992b',
    pron: { latin: 'SubhanAllahi wa bihamdihi', bn: 'সুবহানাল্লাহি ওয়া বিহামদিহি', hi: 'सुब्हानल्लाहि व बिहम्दिही', ru: 'Субханаллахи ва бихамдихи', tr: 'Sübhânallâhi ve bihamdihî', id: 'Subhanallahi wa bihamdihi' },
    meaning: {
      en: 'Glory and praise be to Allah', bn: 'আল্লাহ পবিত্র এবং সকল প্রশংসা তাঁর', ur: 'اللہ پاک ہے اپنی تعریف کے ساتھ', fa: 'پاک است خدا و ستایش او را', hi: 'अल्लाह पाक है अपनी तारीफ़ के साथ',
      id: 'Maha Suci Allah dan segala puji bagi-Nya', ms: 'Maha Suci Allah dan segala puji bagi-Nya', tr: 'Allah\'ı hamd ile tesbih ederim', fr: 'Gloire et louange à Allah',
      es: 'Glorificado y alabado sea Allah', pt: 'Glorificado e louvado seja Allah', de: 'Gepriesen sei Allah und Ihm gebührt das Lob', ru: 'Пречист Аллах и хвала Ему', zh: '赞主清净，赞美归主', sw: 'Ametakasika Allah na sifa njema ni zake',
    },
  },
  {
    id: 'hawqala', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', target: 100, color: '#5a6ad0',
    pron: { latin: 'La hawla wa la quwwata illa billah', bn: 'লা হাওলা ওয়ালা কুওয়াতা ইল্লা বিল্লাহ', hi: 'ला हौला व ला क़ुव्वता इल्ला बिल्लाह', ru: 'Ля хауля ва ля куввата илля биллях', tr: 'Lâ havle ve lâ kuvvete illâ billâh', id: 'La haula wa la quwwata illa billah' },
    meaning: {
      en: 'There is no power nor strength except with Allah', bn: 'আল্লাহর সাহায্য ছাড়া কোনো শক্তি ও সামর্থ্য নেই', ur: 'اللہ کے بغیر نہ کوئی طاقت ہے نہ قوت', fa: 'هیچ نیرو و توانی جز به یاری خدا نیست', hi: 'अल्लाह के बिना न कोई ताक़त है न क़ुव्वत',
      id: 'Tiada daya dan kekuatan kecuali dengan Allah', ms: 'Tiada daya dan kekuatan melainkan dengan Allah', tr: 'Güç ve kuvvet ancak Allah\'tandır', fr: 'Il n\'y a de force ni de puissance qu\'en Allah',
      es: 'No hay poder ni fuerza sino en Allah', pt: 'Não há poder nem força senão em Allah', de: 'Es gibt keine Macht und keine Kraft außer bei Allah', ru: 'Нет мощи и силы, кроме как у Аллаха', zh: '无法无力，唯靠安拉', sw: 'Hakuna uwezo wala nguvu ila kwa Allah',
    },
  },
];

/** Colours offered for a dhikr the user creates, in turn. */
export const DHIKR_COLORS = ['#1f9d8b', '#3b7dd8', '#e07a2f', '#8e5bd6', '#d6517a', '#2f9e4f', '#1d7fa6', '#c2992b', '#5a6ad0', '#c4455a'];
