/*
 * Animated splash: five good deeds rise as lanterns, light a ring around the mosque and turn the
 * night into dawn, then a Quran verse about good deeds (a different one on each launch).
 * Plain JS so it runs before Angular loads. CSS is in index.html.
 * The app calls appSplash.ready(); the splash leaves once that and the animation are both done.
 * A tap skips the animation. appSplash.done resolves when it has gone.
 */
(function () {
  var SHOW_MS = 6000;
  var root = document.getElementById('splash');

  // Arabic text and reference; translations are in TEXT[lang].verses, in this order.
  var VERSES = [
    ['فَاسْتَبِقُوا الْخَيْرَاتِ', '2:148'],
    ['إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ', '11:114'],
    ['فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُ', '99:7']
  ];
  // deeds: prayer, Quran (also used in the verse reference), dhikr, charity, kindness.
  var TEXT = {
    en: { deeds: ['Prayer', 'Quran', 'Dhikr', 'Charity', 'Kindness'], verses: ['So race to do good deeds.', 'Good deeds wipe away bad deeds.', 'Whoever does an atom’s weight of good will see it.'] },
    bn: { deeds: ['নামাজ', 'কুরআন', 'যিকির', 'সদকা', 'দয়া'], verses: ['তোমরা সৎকাজে প্রতিযোগিতা করো।', 'নিশ্চয়ই সৎকাজ অসৎকাজকে মিটিয়ে দেয়।', 'যে অণু পরিমাণ সৎকাজ করবে, সে তা দেখতে পাবে।'] },
    ar: { deeds: ['الصلاة', 'القرآن', 'الذكر', 'الصدقة', 'الإحسان'], verses: ['', '', ''] },
    ur: { deeds: ['نماز', 'قرآن', 'ذکر', 'صدقہ', 'مہربانی'], verses: ['پس نیکیوں میں ایک دوسرے سے آگے بڑھو۔', 'بے شک نیکیاں برائیوں کو مٹا دیتی ہیں۔', 'جو ذرہ برابر نیکی کرے گا وہ اسے دیکھ لے گا۔'] },
    fa: { deeds: ['نماز', 'قرآن', 'ذکر', 'صدقه', 'مهربانی'], verses: ['پس در نیکی‌ها از یکدیگر پیشی بگیرید.', 'بی‌گمان نیکی‌ها بدی‌ها را از میان می‌برند.', 'هر کس به اندازهٔ ذره‌ای نیکی کند، آن را می‌بیند.'] },
    hi: { deeds: ['नमाज़', 'क़ुरआन', 'ज़िक्र', 'सदक़ा', 'दया'], verses: ['तो नेकियों में एक-दूसरे से आगे बढ़ो।', 'बेशक नेकियाँ बुराइयों को मिटा देती हैं।', 'जो कण भर भी नेकी करेगा, वह उसे देख लेगा।'] },
    id: { deeds: ['Salat', 'Quran', 'Zikir', 'Sedekah', 'Kebaikan'], verses: ['Maka berlomba-lombalah dalam kebaikan.', 'Sesungguhnya perbuatan baik menghapus perbuatan buruk.', 'Siapa berbuat kebaikan seberat zarah, dia akan melihatnya.'] },
    ms: { deeds: ['Solat', 'Quran', 'Zikir', 'Sedekah', 'Ihsan'], verses: ['Maka berlumba-lumbalah membuat kebaikan.', 'Sesungguhnya amal baik menghapuskan kejahatan.', 'Sesiapa berbuat kebaikan seberat zarah, dia akan melihatnya.'] },
    tr: { deeds: ['Namaz', 'Kur’an', 'Zikir', 'Sadaka', 'İyilik'], verses: ['Öyleyse hayırlarda yarışın.', 'Şüphesiz iyilikler kötülükleri giderir.', 'Kim zerre kadar iyilik yaparsa onu görür.'] },
    fr: { deeds: ['Prière', 'Coran', 'Dhikr', 'Aumône', 'Bonté'], verses: ['Rivalisez donc dans les bonnes œuvres.', 'Les bonnes œuvres effacent les mauvaises.', 'Quiconque fait un bien du poids d’un atome le verra.'] },
    es: { deeds: ['Oración', 'Corán', 'Dhikr', 'Caridad', 'Bondad'], verses: ['Competid, pues, en buenas obras.', 'Las buenas obras borran las malas.', 'Quien haga el peso de un átomo de bien, lo verá.'] },
    pt: { deeds: ['Oração', 'Alcorão', 'Dhikr', 'Caridade', 'Bondade'], verses: ['Competi, pois, nas boas ações.', 'As boas ações apagam as más.', 'Quem fizer o bem do peso de um átomo o verá.'] },
    de: { deeds: ['Gebet', 'Koran', 'Dhikr', 'Spende', 'Güte'], verses: ['So wetteifert um die guten Taten.', 'Die guten Taten tilgen die schlechten.', 'Wer Gutes vom Gewicht eines Stäubchens tut, wird es sehen.'] },
    ru: { deeds: ['Намаз', 'Коран', 'Зикр', 'Садака', 'Доброта'], verses: ['Стремитесь же опередить друг друга в добрых делах.', 'Воистину, добрые дела стирают дурные.', 'Кто сделал добро весом с пылинку, увидит его.'] },
    zh: { deeds: ['礼拜', '古兰经', '赞念', '施舍', '行善'], verses: ['你们当争先行善。', '善行必能消除恶行。', '行一个小蚂蚁重的善事者，将见其善报。'] },
    sw: { deeds: ['Swala', 'Qur’ani', 'Dhikri', 'Sadaka', 'Wema'], verses: ['Basi shindaneni kufanya mema.', 'Hakika mema huondoa maovu.', 'Atakayetenda wema wa uzito wa chembe atauona.'] }
  };
  var ICONS = [
    '<path d="M4 21v-8a8 8 0 0 1 16 0v8zM12 5V2M9 21v-5a3 3 0 0 1 6 0v5"/>',
    '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
    '<circle cx="12" cy="10" r="7" stroke-dasharray=".1 3.6" stroke-width="3.4"/><path d="M12 17v5"/>',
    '<path d="M12 20C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 20z"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.500 3 4 3s3-1 4-3M9 9v.5M15 9v.5"/>'
  ];

  var resolveDone;
  var done = new Promise(function (r) { resolveDone = r; });
  var isReady = false, played = false, gone = false;

  function leave() {
    if (gone || !isReady || !played) { return; }
    gone = true;
    root.classList.add('out');
    setTimeout(function () { root.remove(); resolveDone(); }, 520);
  }

  window.appSplash = {
    ready: function () { isReady = true; leave(); },
    done: done
  };

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  // A fifth of the ring, leaving a gap between neighbours.
  function arc(i) {
    function at(deg) {
      var a = (deg - 90) * Math.PI / 180;
      return (144 + 116 * Math.cos(a)).toFixed(1) + ' ' + (144 + 116 * Math.sin(a)).toFixed(1);
    }
    return 'M' + at(i * 72 + 5) + 'A116 116 0 0 1 ' + at(i * 72 + 67);
  }

  function build() {
    // The chosen language, else the phone's, else English (as in services/lang.service.ts).
    var device = (navigator.language || '').toLowerCase().split(/[-_]/)[0];
    if (device === 'in') device = 'id';
    var lang = TEXT[stored('language')] ? stored('language') : TEXT[device] ? device : 'en';
    var t = TEXT[lang];
    var n = (parseInt(stored('splashVerse'), 10) || 0) % VERSES.length;
    try { localStorage.setItem('splashVerse', String(n + 1)); } catch (e) { /* storage off */ }
    var rtl = lang === 'ar' || lang === 'ur' || lang === 'fa';
    root.dir = rtl ? 'rtl' : 'ltr';

    var stars = '';
    for (var s = 0; s < 34; s++) {
      var size = 1 + (s % 3) * .7;
      stars += '<i style="left:' + (s * 61.8) % 100 + '%;top:' + (s * 37.3) % 58 + '%;width:' + size + 'px;height:' + size +
        'px;animation-delay:-' + (s * .7) % 5 + 's"></i>';
    }
    var tracks = '', lit = '', deeds = '';
    for (var i = 0; i < 5; i++) {
      tracks += '<path d="' + arc(i) + '" stroke="rgba(247,242,231,.16)"/>';
      lit += '<path class="lit" pathLength="100" style="--i:' + i + '" d="' + arc(i) + '"/>';
      deeds += '<div class="sp-deed" style="--i:' + i + '"><b><svg viewBox="0 0 24 24">' + ICONS[i] + '</svg></b>' + t.deeds[i] + '</div>';
    }
    var core = root.querySelector('.sp-core');
    core.insertAdjacentHTML('beforebegin', '<div class="sp-layer sp-night"></div><div class="sp-layer sp-stars">' + stars +
      '</div><div class="sp-layer sp-dawn"></div><div class="sp-skyline"><svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice">' +
      '<path fill="#0a2130" d="M0 120V92H34V78Q50 56 66 78V92H92V34L96 22L100 34V92H128V80Q134 70 140 80V74Q168 24 200 24Q232 24 260 74V80Q266 70 272 80V92H300V34L304 22L308 34V92H334V78Q350 56 366 78V92H400V120ZM198.500 26V10H201.500V26Z"/></svg></div>');
    core.insertAdjacentHTML('afterbegin', '<div class="sp-halo"></div><div class="sp-ring"><svg viewBox="0 0 288 288">' + tracks + lit + '</svg></div>');
    root.insertAdjacentHTML('beforeend', '<div class="sp-deeds">' + deeds + '</div><div class="sp-verse"><div class="sp-ar" dir="rtl" lang="ar">' +
      VERSES[n][0] + '</div><div class="sp-tr">' + t.verses[n] + '</div><div class="sp-ref">' + t.deeds[1] + ' <bdi>' + VERSES[n][1] + '</bdi></div></div>');
  }

  function hideNativeSplash() {
    // Android draws no web frames until its splash is hidden, so this can't wait for one.
    try {
      if (window.Capacitor && window.Capacitor.nativePromise) {
        window.Capacitor.nativePromise('SplashScreen', 'hide', {}).catch(function () {});
      }
    } catch (e) { /* the app hides it too */ }
  }

  function start() {
    // Two frames on: the first one is on screen, so MainActivity can take its cover away.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        window.splashDrawn = true;
        setTimeout(function () {
          root.classList.add('go');
          setTimeout(function () { played = true; leave(); }, SHOW_MS);
        }, 600);
      });
    });
  }

  root.addEventListener('click', function () { played = true; leave(); });
  build();
  hideNativeSplash();
  requestAnimationFrame(function () { requestAnimationFrame(start); });
})();
