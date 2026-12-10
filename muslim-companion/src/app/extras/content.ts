/** Articles are written in English and Bangla; other app languages show the English. */
export interface Text {
  en: string;
  bn: string;
}

export interface Article {
  title: Text;
  body: Text;
  /** Quran verse or hadith number. */
  source?: Text;
}

const q = (en: string, bn: string): Text => ({ en: `Quran ${en}`, bn: `কুরআন ${bn}` });
const BOOKS = {
  bukhari: ['Sahih al-Bukhari', 'সহীহ বুখারী'],
  muslim: ['Sahih Muslim', 'সহীহ মুসলিম'],
  dawud: ['Sunan Abu Dawud', 'সুনান আবু দাউদ'],
  tirmidhi: ["Jami' at-Tirmidhi", 'জামে তিরমিযী'],
};
const h = (book: keyof typeof BOOKS, n: number): Text => ({
  en: `${BOOKS[book][0]} ${n}`,
  bn: `${BOOKS[book][1]} ${String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d])}`,
});

export const ARTICLES: Record<string, { title: string; items: Article[] }> = {
  quran: {
    title: 'Lessons from the Quran',
    items: [
      {
        title: { en: 'With hardship comes ease', bn: 'কষ্টের সঙ্গেই স্বস্তি' },
        body: {
          en: 'Allah says twice, one verse after the other, that with hardship comes ease. Not only after it, but along with it. A believer in difficulty keeps hoping, keeps praying and keeps doing what they can, knowing the trial will not last.',
          bn: 'আল্লাহ পরপর দুই আয়াতে বলেছেন, কষ্টের সঙ্গেই স্বস্তি আছে। শুধু কষ্টের পরে নয়, সঙ্গেই। তাই বিপদে মুমিন আশা ছাড়ে না, সালাত ও দোয়ায় লেগে থাকে, সাধ্যমতো চেষ্টা করে এবং জানে এ পরীক্ষা চিরস্থায়ী নয়।',
        },
        source: q('94:5-6', '৯৪:৫-৬'),
      },
      {
        title: { en: 'Speak kindly to your parents', bn: 'মা-বাবার সঙ্গে নম্র কথা' },
        body: {
          en: 'Right after commanding that He alone be worshipped, Allah commands goodness to parents. When they grow old, we must not say even "uff" to them, but speak with respect and pray: "My Lord, have mercy on them as they raised me when I was small."',
          bn: 'একমাত্র আল্লাহর ইবাদতের নির্দেশের পরপরই মা-বাবার সঙ্গে সদাচরণের নির্দেশ এসেছে। তাঁরা বৃদ্ধ হলে তাঁদের “উফ” পর্যন্ত বলা যাবে না; সম্মানের সঙ্গে কথা বলতে হবে এবং দোয়া করতে হবে, “হে আমার রব, তাঁদের প্রতি দয়া করুন, যেমন তাঁরা শৈশবে আমাকে লালন-পালন করেছেন।”',
        },
        source: q('17:23-24', '১৭:২৩-২৪'),
      },
      {
        title: { en: 'Gratitude brings increase', bn: 'কৃতজ্ঞতায় নিয়ামত বাড়ে' },
        body: {
          en: 'Allah promises that if we are grateful, He will give us more. Gratitude is felt in the heart, spoken with the tongue and shown by using His gifts in ways that please Him.',
          bn: 'আল্লাহর ওয়াদা, কৃতজ্ঞ হলে তিনি আরও বাড়িয়ে দেবেন। কৃতজ্ঞতা অন্তরে অনুভব করা, মুখে প্রকাশ করা এবং তাঁর নিয়ামত তাঁর সন্তুষ্টির পথে ব্যবহার করা।',
        },
        source: q('14:7', '১৪:৭'),
      },
      {
        title: { en: 'Stay away from suspicion and backbiting', bn: 'কুধারণা ও গীবত থেকে দূরে থাকা' },
        body: {
          en: 'Allah tells believers to avoid much suspicion, not to spy on each other and not to backbite. He compares backbiting to eating the flesh of one\'s dead brother. Before speaking about someone who is not there, ask whether they would mind hearing it.',
          bn: 'আল্লাহ মুমিনদের অধিক ধারণা থেকে বাঁচতে, একে অন্যের দোষ না খুঁজতে এবং গীবত না করতে বলেছেন। গীবতকে তিনি মৃত ভাইয়ের গোশত খাওয়ার সঙ্গে তুলনা করেছেন। কারও অনুপস্থিতিতে কথা বলার আগে ভাবুন, শুনলে তিনি কষ্ট পাবেন কি না।',
        },
        source: q('49:12', '৪৯:১২'),
      },
    ],
  },
  diet: {
    title: 'Ramadan diet',
    items: [
      {
        title: { en: 'Do not skip Sehri', bn: 'সেহরি বাদ দেবেন না' },
        body: {
          en: 'The Prophet ﷺ said to eat Sehri, for there is blessing in it. Choose food that digests slowly: rice or bread with lentils, eggs, yogurt, oats and vegetables. Drink enough water, and go easy on salty food and tea, which make you thirsty.',
          bn: 'নবী ﷺ সেহরি খেতে বলেছেন, কারণ এতে বরকত আছে। ধীরে হজম হয় এমন খাবার বেছে নিন: ভাত বা রুটির সঙ্গে ডাল, ডিম, দই, ওটস ও সবজি। পর্যাপ্ত পানি পান করুন; বেশি লবণাক্ত খাবার ও চা তৃষ্ণা বাড়ায়, তাই কম খান।',
        },
        source: h('bukhari', 1923),
      },
      {
        title: { en: 'Break the fast with dates and water', bn: 'খেজুর ও পানি দিয়ে ইফতার' },
        body: {
          en: 'The Prophet ﷺ used to break his fast with fresh dates, or dry dates, or a few sips of water. Dates give quick energy. Start light, pray Maghrib, and then eat your meal.',
          bn: 'নবী ﷺ তাজা খেজুর, না পেলে শুকনা খেজুর, তাও না পেলে কয়েক ঢোক পানি দিয়ে ইফতার করতেন। খেজুর দ্রুত শক্তি জোগায়। হালকা ইফতার করে মাগরিব পড়ুন, তারপর খাবার খান।',
        },
        source: h('dawud', 2356),
      },
      {
        title: { en: 'Do not overeat', bn: 'অতিরিক্ত খাবেন না' },
        body: {
          en: 'The Prophet ﷺ taught that if one must fill the stomach, then a third for food, a third for drink and a third for breath. Keep fried and sugary food small, and spread your water between Iftar and Sehri.',
          bn: 'নবী ﷺ শিখিয়েছেন, পেট ভরতেই হলে এক-তৃতীয়াংশ খাবার, এক-তৃতীয়াংশ পানি ও এক-তৃতীয়াংশ শ্বাসের জন্য। ভাজাপোড়া ও মিষ্টি কম খান এবং ইফতার থেকে সেহরি পর্যন্ত অল্প অল্প করে পানি পান করুন।',
        },
        source: h('tirmidhi', 2380),
      },
      {
        title: { en: 'If you are ill, ask a doctor first', bn: 'অসুস্থ হলে আগে ডাক্তারের পরামর্শ' },
        body: {
          en: 'If you have diabetes, kidney or heart disease, take regular medicine, or are pregnant, talk to a doctor before fasting. Allah has allowed those who are ill to fast on other days.',
          bn: 'ডায়াবেটিস, কিডনি বা হৃদ্‌রোগ থাকলে, নিয়মিত ওষুধ খেলে বা গর্ভবতী হলে রোজার আগে ডাক্তারের পরামর্শ নিন। অসুস্থদের জন্য আল্লাহ অন্য দিনে রোজা রাখার সুযোগ দিয়েছেন।',
        },
        source: q('2:185', '২:১৮৫'),
      },
    ],
  },
  sunnah: {
    title: 'Sunnah deeds',
    items: [
      {
        title: { en: 'Dhikr after each prayer', bn: 'প্রতি সালাতের পর যিকির' },
        body: {
          en: 'Say SubhanAllah 33 times, Alhamdulillah 33 times and Allahu Akbar 33 times, then complete one hundred with: "La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli shay\'in qadir." Sins are forgiven even if they are like the foam of the sea.',
          bn: 'সুবহানাল্লাহ ৩৩ বার, আলহামদুলিল্লাহ ৩৩ বার, আল্লাহু আকবার ৩৩ বার, এরপর “লা ইলাহা ইল্লাল্লাহু ওয়াহদাহু লা শারীকা লাহু, লাহুল মুলকু ওয়া লাহুল হামদু ওয়া হুয়া ‘আলা কুল্লি শাইইন ক্বাদীর” বলে একশ পূর্ণ করুন। গুনাহ সমুদ্রের ফেনার মতো হলেও মাফ করা হয়।',
        },
        source: h('muslim', 597),
      },
      {
        title: { en: 'Twelve rak\'ahs of Sunnah a day', bn: 'দিনে বারো রাকাত সুন্নত' },
        body: {
          en: 'Whoever prays twelve voluntary rak\'ahs in a day and night, a house is built for them in Paradise. They are four before Dhuhr and two after it, two after Maghrib, two after Isha and two before Fajr (Tirmidhi 415).',
          bn: 'যে ব্যক্তি দিনে-রাতে বারো রাকাত নফল সালাত আদায় করে, তার জন্য জান্নাতে একটি ঘর তৈরি করা হয়। যোহরের আগে চার ও পরে দুই, মাগরিবের পরে দুই, এশার পরে দুই এবং ফজরের আগে দুই রাকাত (তিরমিযী ৪১৫)।',
        },
        source: h('muslim', 728),
      },
      {
        title: { en: 'Before sleeping', bn: 'ঘুমানোর আগে' },
        body: {
          en: 'Each night the Prophet ﷺ would cup his hands, recite al-Ikhlas, al-Falaq and an-Nas, blow into them and wipe over his body, starting with the head and face, three times. Reciting Ayatul Kursi at bedtime brings a protector from Allah until morning (Bukhari 2311).',
          bn: 'প্রতি রাতে নবী ﷺ দুই হাত একত্র করে সূরা ইখলাস, ফালাক ও নাস পড়ে ফুঁ দিতেন এবং মাথা ও মুখ থেকে শুরু করে শরীরে বুলিয়ে নিতেন, এভাবে তিনবার। ঘুমের আগে আয়াতুল কুরসি পড়লে সকাল পর্যন্ত আল্লাহর পক্ষ থেকে একজন রক্ষক থাকেন (বুখারী ২৩১১)।',
        },
        source: h('bukhari', 5017),
      },
      {
        title: { en: 'On Friday', bn: 'জুমার দিনে' },
        body: {
          en: 'Take a bath, wear clean clothes and perfume, go early and listen quietly to the khutbah. Send much durood on the Prophet ﷺ that day (Abu Dawud 1047).',
          bn: 'গোসল করুন, পরিষ্কার কাপড় পরুন, সুগন্ধি ব্যবহার করুন, আগে আগে মসজিদে যান এবং নীরবে খুতবা শুনুন। এ দিনে নবী ﷺ-এর ওপর বেশি বেশি দরূদ পড়ুন (আবু দাউদ ১০৪৭)।',
        },
        source: h('bukhari', 883),
      },
    ],
  },
  masail: {
    title: 'Questions and answers',
    items: [
      {
        title: { en: 'I ate by forgetting that I was fasting', bn: 'রোজার কথা ভুলে খেয়ে ফেলেছি' },
        body: {
          en: 'Your fast is still valid. Stop as soon as you remember, and complete the fast. The Prophet ﷺ said it was Allah who fed you and gave you drink.',
          bn: 'আপনার রোজা ভাঙেনি। মনে পড়ামাত্র খাওয়া বন্ধ করে রোজা পূর্ণ করুন। নবী ﷺ বলেছেন, আল্লাহই তাকে খাইয়েছেন ও পান করিয়েছেন।',
        },
        source: h('bukhari', 1933),
      },
      {
        title: { en: 'I slept through a prayer', bn: 'ঘুমের কারণে সালাত ছুটে গেছে' },
        body: {
          en: 'Pray it as soon as you wake up or remember; there is no other expiation. In the Hanafi school, wait if it is one of the three prohibited times.',
          bn: 'ঘুম থেকে উঠে বা মনে পড়ামাত্র আদায় করুন; এর অন্য কোনো কাফফারা নেই। হানাফি মাযহাবে তখন তিন নিষিদ্ধ সময়ের কোনোটি হলে তা শেষ হওয়া পর্যন্ত অপেক্ষা করুন।',
        },
        source: h('bukhari', 597),
      },
      {
        title: { en: 'I am unsure how many rak\'ahs I prayed', bn: 'কত রাকাত পড়েছি সন্দেহ হচ্ছে' },
        body: {
          en: 'The hadith teaches to drop the doubt, build on the number you are sure of, and do two prostrations of forgetfulness. The Hanafi school first goes by whichever number you think more likely, if you have a stronger feeling. Schools also differ on whether the prostrations come before or after the salam.',
          bn: 'হাদিসের শিক্ষা, সন্দেহ ছেড়ে যত রাকাত নিশ্চিত তার ওপর ভিত্তি করে সালাত শেষ করুন এবং দুটি সাহু সিজদা দিন। হানাফি মাযহাবে কোনো একটি সংখ্যার দিকে প্রবল ধারণা থাকলে সেটিই ধরা হয়। সাহু সিজদা সালামের আগে না পরে, এ নিয়েও মাযহাবভেদে পার্থক্য আছে।',
        },
        source: h('muslim', 571),
      },
      {
        title: { en: 'Shortening prayer on a journey', bn: 'সফরে সালাত কসর করা' },
        body: {
          en: 'On a journey, the four-rak\'ah obligatory prayers are prayed as two. Fajr and Maghrib are not shortened. The distance and the length of stay differ between schools: in the Hanafi school, about 78 km or more and a stay of less than 15 days.',
          bn: 'সফরে চার রাকাত ফরজ সালাত দুই রাকাত পড়া হয়। ফজর ও মাগরিব কসর হয় না। দূরত্ব ও অবস্থানের মেয়াদে মাযহাবভেদে পার্থক্য আছে: হানাফি মাযহাবে প্রায় ৭৮ কিমি বা বেশি দূরত্ব এবং ১৫ দিনের কম অবস্থান।',
        },
        source: h('muslim', 686),
      },
    ],
  },
  mistakes: {
    title: 'Common mistakes',
    items: [
      {
        title: { en: 'Rushing through ruku and sujud', bn: 'তাড়াহুড়া করে রুকু-সিজদা করা' },
        body: {
          en: 'The Prophet ﷺ told a man who prayed hastily to go back and pray again, as he had not prayed. Stay still in each position until your body is at rest.',
          bn: 'তাড়াহুড়া করে সালাত পড়া এক ব্যক্তিকে নবী ﷺ বলেছিলেন, ফিরে গিয়ে আবার পড়ো, তুমি সালাত পড়োনি। প্রতিটি রুকনে শরীর স্থির হওয়া পর্যন্ত থামুন।',
        },
        source: h('bukhari', 757),
      },
      {
        title: { en: 'Running to catch the congregation', bn: 'জামাত ধরতে দৌড়ানো' },
        body: {
          en: 'Walk calmly and with dignity. Pray what you catch with the imam and complete what you missed.',
          bn: 'শান্ত ও ধীরস্থিরভাবে হেঁটে যান। ইমামের সঙ্গে যতটুকু পান পড়ুন, যা ছুটে গেছে পূর্ণ করুন।',
        },
        source: h('bukhari', 636),
      },
      {
        title: { en: 'Moving before the imam', bn: 'ইমামের আগে রুকু-সিজদা করা' },
        body: {
          en: 'There is a stern warning for raising the head before the imam. Follow after each of his movements.',
          bn: 'ইমামের আগে মাথা তোলার ব্যাপারে কঠোর সতর্কতা এসেছে। ইমামের প্রতিটি কাজের পরে তাঁকে অনুসরণ করুন।',
        },
        source: h('bukhari', 691),
      },
      {
        title: { en: 'Walking in front of someone praying', bn: 'সালাতরত ব্যক্তির সামনে দিয়ে যাওয়া' },
        body: {
          en: 'If people knew how serious it is, they would rather stand waiting for forty. Wait, or go around.',
          bn: 'এর গুনাহ কত বড় জানলে মানুষ চল্লিশ পর্যন্ত দাঁড়িয়ে থাকাকেই উত্তম মনে করত। অপেক্ষা করুন বা অন্য পথে যান।',
        },
        source: h('bukhari', 510),
      },
      {
        title: { en: 'Leaving dry spots in wudu', bn: 'ওযুতে শুকনা জায়গা রাখা' },
        body: {
          en: 'The Prophet ﷺ warned those whose heels stayed dry in wudu. Wash the heels, elbows and between the toes with care.',
          bn: 'ওযুতে যাদের গোড়ালি শুকনা থাকে, নবী ﷺ তাদের সতর্ক করেছেন। গোড়ালি, কনুই ও আঙুলের ফাঁক যত্ন করে ধুয়ে নিন।',
        },
        source: h('bukhari', 165),
      },
    ],
  },
  selected: {
    title: 'Selected articles',
    items: [
      {
        title: { en: 'Actions are by intentions', bn: 'সব কাজ নিয়তের ওপর নির্ভরশীল' },
        body: {
          en: 'Everyone gets what they intended. An ordinary act, such as eating, working or sleeping, becomes worship when done to please Allah; and a great act done to be seen is lost. Before you begin, pause and ask: for whom?',
          bn: 'প্রত্যেকে তার নিয়ত অনুযায়ী ফল পাবে। খাওয়া, কাজ করা বা ঘুমানোর মতো সাধারণ কাজও আল্লাহর সন্তুষ্টির জন্য হলে ইবাদত হয়ে যায়; আর লোক দেখানো বড় কাজও বৃথা যায়। শুরুর আগে থেমে ভাবুন, কার জন্য করছি?',
        },
        source: h('bukhari', 1),
      },
      {
        title: { en: 'Good character weighs the most', bn: 'উত্তম চরিত্রই সবচেয়ে ভারী' },
        body: {
          en: 'Nothing is heavier on the scales than good character. Keep promises, control anger, forgive easily and be gentlest with your own family.',
          bn: 'মিজানের পাল্লায় উত্তম চরিত্রের চেয়ে ভারী কিছু নেই। কথা রাখুন, রাগ সামলান, সহজে ক্ষমা করুন এবং নিজের পরিবারের সঙ্গে সবচেয়ে কোমল হোন।',
        },
        source: h('dawud', 4799),
      },
      {
        title: { en: 'Charity without money', bn: 'টাকা ছাড়াই সদকা' },
        body: {
          en: 'Smiling at your brother is charity. So is guiding someone who is lost, and removing a stone, thorn or bone from the road. No one is too poor to give.',
          bn: 'ভাইয়ের সঙ্গে হাসিমুখে দেখা করা সদকা। পথহারাকে পথ দেখানো এবং রাস্তা থেকে পাথর, কাঁটা বা হাড় সরানোও সদকা। দান করতে পারে না এমন গরিব কেউ নেই।',
        },
        source: h('tirmidhi', 1956),
      },
    ],
  },
};

export const UMRAH: { title: Text; body: Text; arabic?: string }[] = [
  {
    title: { en: 'Prepare and enter ihram', bn: 'প্রস্তুতি ও ইহরাম' },
    body: {
      en: 'Before the miqat, bathe, and men put on the two unsewn white cloths; women wear normal modest clothes. Make the intention for Umrah and say the talbiyah. From now on avoid perfume, cutting hair or nails, hunting and intimacy.',
      bn: 'মীকাতের আগে গোসল করুন; পুরুষ সেলাইবিহীন দুটি সাদা কাপড় পরবেন, নারী স্বাভাবিক শালীন পোশাক পরবেন। উমরাহর নিয়ত করে তালবিয়া পড়ুন। এখন থেকে সুগন্ধি, চুল-নখ কাটা, শিকার ও দাম্পত্য সম্পর্ক নিষিদ্ধ।',
    },
    arabic: 'لَبَّيْكَ اللَّهُمَّ عُمْرَةً',
  },
  {
    title: { en: 'Recite the talbiyah on the way', bn: 'পথে তালবিয়া পড়া' },
    body: { en: 'Keep saying it until you begin tawaf.', bn: 'তাওয়াফ শুরু করা পর্যন্ত পড়তে থাকুন।' },
    arabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  },
  {
    title: { en: 'Tawaf: seven rounds of the Kaaba', bn: 'তাওয়াফ: কাবা সাত চক্কর' },
    body: {
      en: 'With wudu, start at the Black Stone with the Kaaba on your left, saying "Bismillahi Allahu Akbar" and pointing to it if you cannot reach it. Men uncover the right shoulder and walk briskly in the first three rounds. Between the Yemeni Corner and the Black Stone, say the dua below.',
      bn: 'ওযু অবস্থায় কাবা বামে রেখে হাজরে আসওয়াদ থেকে শুরু করুন; স্পর্শ করতে না পারলে ইশারা করে “বিসমিল্লাহি আল্লাহু আকবার” বলুন। পুরুষ ডান কাঁধ খোলা রাখবেন এবং প্রথম তিন চক্করে দ্রুত হাঁটবেন। রুকনে ইয়ামানি ও হাজরে আসওয়াদের মাঝে নিচের দোয়া পড়ুন।',
    },
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  },
  {
    title: { en: 'Two rak\'ahs at Maqam Ibrahim', bn: 'মাকামে ইবরাহীমে দুই রাকাত' },
    body: {
      en: 'Pray two rak\'ahs behind Maqam Ibrahim, or anywhere in the mosque if it is crowded. Then drink Zamzam water.',
      bn: 'মাকামে ইবরাহীমের পেছনে, ভিড় হলে মসজিদের যেকোনো জায়গায় দুই রাকাত সালাত পড়ুন। এরপর যমযমের পানি পান করুন।',
    },
  },
  {
    title: { en: 'Sa\'i: seven walks between Safa and Marwah', bn: 'সাঈ: সাফা-মারওয়া সাতবার' },
    body: {
      en: 'Start at Safa and end at Marwah; each one-way walk counts as one. Men jog between the green lights. Make any dua you like.',
      bn: 'সাফা থেকে শুরু করে মারওয়ায় শেষ করুন; একদিকে যাওয়া এক চক্কর। সবুজ বাতির মাঝে পুরুষ দ্রুত চলবেন। যেকোনো দোয়া করুন।',
    },
    arabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِنْ شَعَائِرِ اللَّهِ',
  },
  {
    title: { en: 'Shave or cut the hair', bn: 'চুল মুণ্ডানো বা ছোট করা' },
    body: {
      en: 'Men shave the head or shorten all the hair; women cut about a fingertip\'s length. Your Umrah is complete and ihram ends.',
      bn: 'পুরুষ মাথা মুণ্ডাবেন বা সব চুল ছোট করবেন; নারী আঙুলের ডগা পরিমাণ কাটবেন। উমরাহ সম্পন্ন, ইহরাম শেষ।',
    },
  },
];

/** Protection duas from hadith, shown after the Quran verses on the Ruqyah page. */
export const RUQYAH_DUAS: { arabic: string; meaning: Text; source: Text }[] = [
  {
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    meaning: {
      en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
      bn: 'আল্লাহর পরিপূর্ণ কালিমাসমূহের মাধ্যমে তাঁর সৃষ্টির অনিষ্ট থেকে আশ্রয় চাই।',
    },
    source: h('muslim', 2708),
  },
  {
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    meaning: {
      en: 'In the name of Allah, with whose name nothing on earth or in heaven can harm; He is the All-Hearing, the All-Knowing. (Three times, morning and evening.)',
      bn: 'আল্লাহর নামে, যাঁর নামের সঙ্গে আসমান ও জমিনের কিছুই ক্ষতি করতে পারে না; তিনি সর্বশ্রোতা, সর্বজ্ঞ। (সকাল-সন্ধ্যা তিনবার)',
    },
    source: h('dawud', 5088),
  },
  {
    arabic: 'اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَاسَ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    meaning: {
      en: 'O Allah, Lord of mankind, remove the harm and heal; You are the Healer. There is no healing but Yours, a healing that leaves no illness. (For the sick.)',
      bn: 'হে আল্লাহ, মানুষের রব, কষ্ট দূর করুন, আরোগ্য দিন; আপনিই আরোগ্যদাতা। আপনার আরোগ্য ছাড়া আরোগ্য নেই, এমন আরোগ্য যা কোনো রোগ রাখে না। (অসুস্থের জন্য)',
    },
    source: h('bukhari', 5743),
  },
];
