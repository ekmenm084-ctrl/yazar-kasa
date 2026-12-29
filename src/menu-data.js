// AHLA Kasa - Kategoriler ve Menü Verileri (PDF'ten aktarılmıştır)

window.MENU_CATEGORIES = [
  { id: 'all', name: 'Tüm Kategoriler', icon: 'grid' },
  { id: 'ahla-special', name: 'Ahla Special', icon: 'sparkle' },
  { id: 'waffle', name: 'Waffle', icon: 'waffle' },
  { id: 'klasikler', name: 'Klasikler', icon: 'cake' },
  { id: 'espresso', name: 'Espresso', icon: 'coffee' },
  { id: 'sicak-icecekler', name: 'Sıcak İçecekler', icon: 'mug' },
  { id: 'soguk-icecekler', name: 'Soğuk İçecekler', icon: 'iced' },
  { id: 'milkshake', name: 'Milkshake', icon: 'shake' },
  { id: 'frozen', name: 'Frozen', icon: 'frozen' },
  { id: 'diger-icecekler', name: 'Diğer İçecekler', icon: 'drink' },
  { id: 'dondurmalar', name: 'Dondurmalar', icon: 'icecream' },
  { id: 'sandvicler', name: 'Sandviçler', icon: 'sandwich' },
  { id: 'ekstralar', name: 'Ekstralar', icon: 'plus' }
];

window.DEFAULT_MENU_ITEMS = [
  // ================= AHLA SPECIAL =================
  {
    id: 'ahla',
    name: 'Ahla',
    price: 396,
    categories: ['ahla-special'],
    desc: 'Çilek, fransız çıtır bisküvisi, Belçika çikolatası, krem şanti',
    kcal: '≈ 780 kcal',
    img: 'assets/menu/ahla.jpg'
  },
  {
    id: 'ahla-sebastian',
    name: 'Ahla Sebastian',
    price: 418,
    categories: ['ahla-special'],
    desc: 'Çilek, İtalyan pasta kreması, Belçika çikolatası, Antep fıstığı',
    kcal: '≈ 820 kcal',
    img: 'assets/menu/ahla-sebastian.jpg'
  },
  {
    id: 'name',
    name: 'Name',
    price: 396,
    categories: ['ahla-special'],
    desc: 'Çilek, İtalyan pasta kreması ve Antep fıstığı',
    kcal: '≈ 610 kcal',
    img: 'assets/menu/name.jpg'
  },
  {
    id: 'destan',
    name: 'Destan',
    price: 396,
    categories: ['ahla-special'],
    desc: 'Çilek, muz, Ahla özel keki, Belçika çikolatası',
    kcal: '≈ 850 kcal',
    img: 'assets/menu/destan.jpg'
  },
  {
    id: 'parodi',
    name: 'Parodi',
    price: 396,
    categories: ['ahla-special'],
    desc: 'Tabak kornet, çilek, muz ve dondurma',
    kcal: '≈ 620 kcal',
    img: 'assets/menu/parodi.jpg'
  },
  {
    id: 'masal',
    name: 'Masal',
    price: 358,
    categories: ['ahla-special'],
    desc: 'Brownie kek, dondurma ve Antep fıstığı',
    kcal: '≈ 650 kcal',
    img: 'assets/menu/masal.jpg'
  },
  {
    id: 'oyku',
    name: 'Öykü',
    price: 418,
    categories: ['ahla-special', 'waffle'],
    desc: 'Waffle hamuru, çilek, pudra şekeri ve dondurma',
    kcal: '≈ 720 kcal',
    img: 'assets/menu/oyku.jpg'
  },
  {
    id: 'belcika-waffle',
    name: 'Belçika Waffle',
    price: 418,
    categories: ['ahla-special', 'waffle'],
    desc: 'İtalyan kreması, çilek, Belçika çikolatası ve fıstık',
    kcal: '≈ 790 kcal',
    img: 'assets/menu/belcika-waffle.jpg'
  },
  {
    id: 'cicek-waffle',
    name: 'Çiçek Waffle',
    price: 418,
    categories: ['ahla-special', 'waffle'],
    desc: 'Çiçek waffle, çilek, muz ve Belçika çikolatası',
    kcal: '≈ 780 kcal',
    img: 'assets/menu/cicek-waffle.jpg'
  },
  {
    id: 'banana',
    name: 'Banana',
    price: 418,
    categories: ['ahla-special'],
    desc: 'Muz, dondurma, çikolata ve oreo',
    kcal: '≈ 690 kcal',
    img: 'assets/menu/banana.jpg'
  },

  // ================= WAFFLE (ek ürün) =================
  {
    id: 'ahla-kulah',
    name: 'Ahla Külah',
    price: 290,
    categories: ['waffle'],
    desc: 'Çıtır waffle külahta taze çilek, muz, Belçika çikolatası parçaları, bisküvi kırıntısı ve bol çikolata sosu.',
    kcal: '≈ 650–750 kcal',
    img: 'assets/menu/ahla-kulah.jpg'
  },

  // ================= KLASİKLER =================
  {
    id: 'magnolia',
    name: 'Magnolia',
    price: 380,
    categories: ['klasikler'],
    desc: 'İtalyan pasta kreması, çilek ve lotus bisküvisi',
    kcal: '≈ 520 kcal',
    img: 'assets/menu/magnolia.jpg'
  },
  {
    id: 'fondu',
    name: 'Fondü',
    price: 418,
    categories: ['klasikler'],
    desc: 'Çilek, muz, marshmallow ve Ahla özel keki',
    kcal: '≈ 760 kcal',
    img: 'assets/menu/fondu.jpg'
  },
  {
    id: 'brownie',
    name: 'Brownie',
    price: 363,
    categories: ['klasikler'],
    desc: 'Çilek, muz, marshmallow ve Ahla özel keki',
    kcal: '≈ 650 kcal',
    img: 'assets/menu/brownie.jpg'
  },
  {
    id: 'krep',
    name: 'Krep',
    price: 407,
    categories: ['klasikler'],
    desc: 'İtalyan pasta kreması, çilek, muz ve Belçika çikolatası',
    kcal: '≈ 730 kcal',
    img: 'assets/menu/krep.jpg'
  },
  {
    id: 'pankek',
    name: 'Pankek',
    price: 418,
    categories: ['klasikler'],
    desc: '12 mini pankek, çilek, muz ve Belçika çikolatası',
    kcal: '≈ 780 kcal',
    img: 'assets/menu/pankek.jpg'
  },
  {
    id: 'tartolet',
    name: 'Tartolet',
    price: 193,
    categories: ['klasikler'],
    desc: 'Çıtır tart tabanı ve günlük pastacı kreması.',
    kcal: '≈ 330 kcal',
    img: 'assets/menu/tartolet.jpg'
  },
  {
    id: 'mini-tartolet',
    name: 'Mini Tartolet',
    price: 88,
    categories: ['klasikler'],
    desc: 'Tek lokmalık çıtır tart tabanı ve pastacı kreması.',
    kcal: '≈ 150 kcal',
    img: 'assets/menu/mini-tartolet.jpg'
  },
  {
    id: 'kruvasan',
    name: 'Kruvasan',
    price: 297,
    priceRange: '297 – 418 ₺',
    variants: [
      { label: 'Sade', price: 297 },
      { label: 'Meyveli & Çikolatalı', price: 418 }
    ],
    categories: ['klasikler'],
    desc: 'Sade veya meyveli, çikolatalı',
    kcal: '≈ 320–650 kcal',
    img: 'assets/menu/kruvasan.jpg'
  },
  {
    id: 'paris-brest-sade',
    name: 'Paris Brest Sade',
    price: 330,
    categories: ['klasikler'],
    desc: 'Çıtır choux hamuru ve pralin aromalı pastacı kreması.',
    kcal: '≈ 540 kcal',
    img: 'assets/menu/paris-brest-sade.jpg'
  },
  {
    id: 'paris-brest-cikolatali',
    name: 'Paris Brest Çikolatalı',
    price: 374,
    categories: ['klasikler'],
    desc: 'Çıtır choux hamuru, pastacı kreması ve Belçika çikolatası.',
    kcal: '≈ 650 kcal',
    img: 'assets/menu/paris-brest-cikolatali.jpg'
  },
  {
    id: 'profiterol',
    name: 'Profiterol',
    price: 385,
    categories: ['klasikler'],
    desc: 'Mini choux topları, pastacı kreması ve Belçika çikolata sosu.',
    kcal: '≈ 620 kcal',
    img: 'assets/menu/profiterol.jpg'
  },

  // ================= ESPRESSO =================
  {
    id: 'americano',
    name: 'Americano',
    price: 171,
    categories: ['espresso'],
    desc: 'Taze espresso bazlı klasik kahve',
    kcal: '≈ 10 kcal',
    img: 'assets/menu/americano.jpg'
  },
  {
    id: 'latte',
    name: 'Latte',
    price: 187,
    categories: ['espresso'],
    desc: 'Espresso ve kadifemsi süt',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/latte.jpg'
  },
  {
    id: 'karamel-latte',
    name: 'Karamel Latte',
    price: 220,
    categories: ['espresso'],
    desc: 'Karamel notalı latte',
    kcal: '≈ 280 kcal',
    img: 'assets/menu/karamel-latte.jpg'
  },
  {
    id: 'belgian-chocolate-mocha',
    name: 'Belgian Chocolate Mocha',
    price: 248,
    categories: ['espresso'],
    desc: 'Espresso, süt ve Belçika çikolatası.',
    kcal: '≈ 340 kcal',
    img: 'assets/menu/belgian-chocolate-mocha.jpg'
  },
  {
    id: 'belgian-white-chocolate-mocha',
    name: 'Belgian White Chocolate Mocha',
    price: 248,
    categories: ['espresso'],
    desc: 'Espresso, süt ve Belçika beyaz çikolatası.',
    kcal: '≈ 360 kcal',
    img: 'assets/menu/belgian-white-chocolate-mocha.jpg'
  },
  {
    id: 'cappuccino',
    name: 'Cappuccino',
    price: 187,
    categories: ['espresso'],
    desc: 'Yoğun espresso ve süt köpüğü',
    kcal: '≈ 140 kcal',
    img: 'assets/menu/cappuccino.jpg'
  },
  {
    id: 'cortado',
    name: 'Cortado',
    price: 160,
    categories: ['espresso'],
    desc: 'Eşit dengede espresso ve az miktarda kadifemsi süt.',
    kcal: '≈ 90 kcal',
    img: 'assets/menu/cortado.jpg'
  },
  {
    id: 'affogato',
    name: 'Affogato',
    price: 215,
    categories: ['espresso'],
    desc: 'Vanilyalı dondurma üzerine taze espresso.',
    kcal: '≈ 230 kcal',
    img: 'assets/menu/affogato.jpg'
  },
  {
    id: 'espresso',
    name: 'Espresso',
    price: 132,
    categories: ['espresso'],
    desc: 'Yoğun, dengeli espresso',
    kcal: '≈ 5 kcal',
    img: 'assets/menu/espresso.jpg'
  },
  {
    id: 'espresso-x2',
    name: 'Espresso x2',
    price: 160,
    categories: ['espresso'],
    desc: 'İki shot yoğun ve dengeli espresso.',
    kcal: '≈ 10 kcal',
    img: 'assets/menu/espresso-x2.jpg'
  },

  // ================= SICAK İÇECEKLER =================
  {
    id: 'filtre-kahve',
    name: 'Filtre Kahve',
    price: 171,
    categories: ['sicak-icecekler'],
    desc: 'Günün taze filtre kahvesi',
    kcal: '≈ 5 kcal',
    img: 'assets/menu/filtre-kahve.jpg'
  },
  {
    id: 'salep',
    name: 'Salep',
    price: 209,
    categories: ['sicak-icecekler'],
    desc: 'Tarçın ile servis edilir',
    kcal: '≈ 280 kcal',
    img: 'assets/menu/salep.jpg'
  },
  {
    id: 'sicak-cikolata',
    name: 'Sıcak Çikolata',
    price: 248,
    categories: ['sicak-icecekler'],
    desc: 'Belçika çikolatalı sıcak içecek',
    kcal: '≈ 390 kcal',
    img: 'assets/menu/sicak-cikolata.jpg'
  },
  {
    id: 'turk-kahvesi',
    name: 'Türk Kahvesi',
    price: 138,
    categories: ['sicak-icecekler'],
    desc: 'Geleneksel sunum',
    kcal: '≈ 10 kcal',
    img: 'assets/menu/turk-kahvesi.jpg'
  },
  {
    id: 'turk-kahvesi-x2',
    name: 'Türk Kahvesi x2',
    price: 171,
    categories: ['sicak-icecekler'],
    desc: 'Çift porsiyon geleneksel Türk kahvesi.',
    kcal: '≈ 20 kcal',
    img: 'assets/menu/turk-kahvesi-x2.jpg'
  },
  {
    id: 'cay',
    name: 'Çay',
    price: 66,
    categories: ['sicak-icecekler'],
    desc: 'Taze demlenmiş çay',
    kcal: '≈ 2 kcal',
    img: 'assets/menu/cay.jpg'
  },
  {
    id: 'kupa-cay',
    name: 'Kupa Çay',
    price: 94,
    categories: ['sicak-icecekler'],
    desc: 'Büyük kupada taze demlenmiş Türk çayı.',
    kcal: '≈ 3 kcal',
    img: 'assets/menu/kupa-cay.jpg'
  },
  {
    id: 'bitki-caylari',
    name: 'Bitki Çayları',
    price: 242,
    categories: ['sicak-icecekler'],
    desc: 'Seçime göre özenle demlenen aromatik bitki çayı.',
    kcal: '≈ 2 kcal',
    img: 'assets/menu/bitki-caylari.jpg'
  },

  // ================= SOĞUK İÇECEKLER =================
  {
    id: 'ice-americano',
    name: 'Ice Americano',
    price: 171,
    categories: ['soguk-icecekler'],
    desc: 'Taze espresso, soğuk su ve buz.',
    kcal: '≈ 10 kcal',
    img: 'assets/menu/ice-americano.jpg'
  },
  {
    id: 'ice-latte',
    name: 'Ice Latte',
    price: 187,
    categories: ['soguk-icecekler'],
    desc: 'Taze espresso, soğuk süt ve buz.',
    kcal: '≈ 170 kcal',
    img: 'assets/menu/ice-latte.jpg'
  },
  {
    id: 'ice-karamel-latte',
    name: 'Ice Karamel Latte',
    price: 220,
    categories: ['soguk-icecekler'],
    desc: 'Taze espresso, soğuk süt, karamel ve buz.',
    kcal: '≈ 260 kcal',
    img: 'assets/menu/ice-karamel-latte.jpg'
  },
  {
    id: 'ice-belgian-chocolate-mocha',
    name: 'Ice Belgian Chocolate Mocha',
    price: 248,
    categories: ['soguk-icecekler'],
    desc: 'Espresso, soğuk süt, Belçika çikolatası ve buz.',
    kcal: '≈ 330 kcal',
    img: 'assets/menu/ice-belgian-chocolate-mocha.jpg'
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew',
    price: 182,
    categories: ['soguk-icecekler'],
    desc: 'Uzun süre soğuk demlenmiş dengeli kahve ve buz.',
    kcal: '≈ 15 kcal',
    img: 'assets/menu/cold-brew.jpg'
  },
  {
    id: 'ice-pink-rose',
    name: 'Ice Pink Rose',
    price: 242,
    categories: ['soguk-icecekler'],
    desc: 'Meyvemsi ve çiçeksi aromalarla hazırlanan ferah Ahla imza içeceği.',
    kcal: '≈ 210 kcal',
    img: 'assets/menu/ice-pink-rose.jpg'
  },
  {
    id: 'ice-of-the-sea',
    name: 'Ice of the Sea',
    price: 242,
    categories: ['soguk-icecekler'],
    desc: 'Meyvemsi aromalar ve buzla hazırlanan ferah Ahla imza içeceği.',
    kcal: '≈ 200 kcal',
    img: 'assets/menu/ice-of-the-sea.jpg'
  },
  {
    id: 'ice-poseidon',
    name: 'Ice Poseidon',
    price: 242,
    categories: ['soguk-icecekler'],
    desc: 'Aromatik tatlar ve buzla hazırlanan ferah Ahla imza içeceği.',
    kcal: '≈ 210 kcal',
    img: 'assets/menu/ice-poseidon.jpg'
  },
  {
    id: 'tropic-glow',
    name: 'Tropic Glow',
    price: 242,
    categories: ['soguk-icecekler'],
    desc: 'Tropik meyve aromaları ve buzla hazırlanan canlı bir içecek.',
    kcal: '≈ 230 kcal',
    img: 'assets/menu/tropic-glow.jpg'
  },
  {
    id: 'riva',
    name: 'Riva',
    price: 242,
    categories: ['soguk-icecekler'],
    desc: 'Meyvemsi aromalar ve buzla hazırlanan ferah Ahla imza içeceği.',
    kcal: '≈ 220 kcal',
    img: 'assets/menu/riva.jpg'
  },

  // ================= MİLKSHAKE =================
  {
    id: 'milkshake-orman-meyveli',
    name: 'Milkshake Orman Meyveli',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve orman meyveleri aromasıyla hazırlanan kremamsı milkshake.',
    kcal: '≈ 520 kcal',
    img: 'assets/menu/milkshake-orman-meyveli.jpg'
  },
  {
    id: 'milkshake-cilek',
    name: 'Milkshake Çilek',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve çilek aromasıyla hazırlanan kremamsı milkshake.',
    kcal: '≈ 500 kcal',
    img: 'assets/menu/milkshake-cilek.jpg'
  },
  {
    id: 'milkshake-cikolatali',
    name: 'Milkshake Çikolatalı',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve çikolata ile hazırlanan kremamsı milkshake.',
    kcal: '≈ 560 kcal',
    img: 'assets/menu/milkshake-cikolatali.jpg'
  },
  {
    id: 'milkshake-muzlu',
    name: 'Milkshake Muzlu',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve muz aromasıyla hazırlanan kremamsı milkshake.',
    kcal: '≈ 520 kcal',
    img: 'assets/menu/milkshake-muzlu.jpg'
  },
  {
    id: 'milkshake-biskuvi-karamelli',
    name: 'Milkshake Bisküvi Karamelli',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma, bisküvi ve karamel ile hazırlanan milkshake.',
    kcal: '≈ 610 kcal',
    img: 'assets/menu/milkshake-biskuvi-karamelli.jpg'
  },
  {
    id: 'milkshake-italyan',
    name: 'Milkshake İtalyan',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve İtalyan esintili aroma ile hazırlanan milkshake.',
    kcal: '≈ 560 kcal',
    img: 'assets/menu/milkshake-italyan.jpg'
  },
  {
    id: 'milkshake-oreolu',
    name: 'Milkshake Oreolu',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve Oreo parçalarıyla hazırlanan milkshake.',
    kcal: '≈ 620 kcal',
    img: 'assets/menu/milkshake-oreolu.jpg'
  },
  {
    id: 'milkshake-vanilya',
    name: 'Milkshake Vanilya',
    price: 248,
    categories: ['milkshake'],
    desc: 'Süt, dondurma ve vanilya aromasıyla hazırlanan kremamsı milkshake.',
    kcal: '≈ 480 kcal',
    img: 'assets/menu/milkshake-vanilya.jpg'
  },

  // ================= FROZEN =================
  {
    id: 'frozen-cilek',
    name: 'Frozen Çilek',
    price: 237,
    categories: ['frozen'],
    desc: 'Çilek aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 220 kcal',
    img: 'assets/menu/frozen-cilek.jpg'
  },
  {
    id: 'frozen-kavun',
    name: 'Frozen Kavun',
    price: 237,
    categories: ['frozen'],
    desc: 'Kavun aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 210 kcal',
    img: 'assets/menu/frozen-kavun.jpg'
  },
  {
    id: 'frozen-karpuz',
    name: 'Frozen Karpuz',
    price: 237,
    categories: ['frozen'],
    desc: 'Karpuz aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 220 kcal',
    img: 'assets/menu/frozen-karpuz.jpg'
  },
  {
    id: 'frozen-limon',
    name: 'Frozen Limon',
    price: 237,
    categories: ['frozen'],
    desc: 'Limon aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/frozen-limon.jpg'
  },
  {
    id: 'frozen-seftali',
    name: 'Frozen Şeftali',
    price: 237,
    categories: ['frozen'],
    desc: 'Şeftali aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 220 kcal',
    img: 'assets/menu/frozen-seftali.jpg'
  },
  {
    id: 'frozen-mango',
    name: 'Frozen Mango',
    price: 237,
    categories: ['frozen'],
    desc: 'Mango aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 230 kcal',
    img: 'assets/menu/frozen-mango.jpg'
  },
  {
    id: 'frozen-orman-meyveli',
    name: 'Frozen Orman Meyveli',
    price: 237,
    categories: ['frozen'],
    desc: 'Orman meyveleri aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 230 kcal',
    img: 'assets/menu/frozen-orman-meyveli.jpg'
  },
  {
    id: 'frozen-yaban-mersinli',
    name: 'Frozen Yaban Mersinli',
    price: 237,
    categories: ['frozen'],
    desc: 'Yaban mersini aroması ve buzla hazırlanan ferah frozen içecek.',
    kcal: '≈ 220 kcal',
    img: 'assets/menu/frozen-yaban-mersinli.jpg'
  },

  // ================= DİĞER İÇECEKLER =================
  {
    id: 'churchill',
    name: 'Churchill',
    price: 160,
    categories: ['diger-icecekler'],
    desc: 'Taze limon suyu, soda ve tuzla hazırlanan ferah içecek.',
    kcal: '≈ 25 kcal',
    img: 'assets/menu/churchill.jpg'
  },
  {
    id: 'ahla-lime',
    name: 'Ahla Lime',
    price: 215,
    categories: ['diger-icecekler'],
    desc: 'Lime aroması, soda ve buzla hazırlanan Ahla imza içeceği.',
    kcal: '≈ 110 kcal',
    img: 'assets/menu/ahla-lime.jpg'
  },
  {
    id: 'limonata',
    name: 'Limonata',
    price: 204,
    categories: ['diger-icecekler'],
    desc: 'Ev yapımı limonata',
    kcal: '≈ 160 kcal',
    img: 'assets/menu/limonata.jpg'
  },
  {
    id: 'cilekli-limonata',
    name: 'Çilekli Limonata',
    price: 226,
    categories: ['diger-icecekler'],
    desc: 'Ev yapımı limonata ve çilek aroması.',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/cilekli-limonata.jpg'
  },
  {
    id: 'ice-tea',
    name: 'Ice Tea',
    price: 116,
    categories: ['diger-icecekler'],
    desc: 'Şeftali veya limon aromalı soğuk çay; buzla servis edilir.',
    kcal: '≈ 110 kcal',
    img: 'assets/menu/ice-tea.jpg'
  },
  {
    id: 'kola',
    name: 'Kola',
    price: 116,
    categories: ['diger-icecekler'],
    desc: 'Soğuk servis edilen gazlı içecek.',
    kcal: '≈ 140 kcal',
    img: 'assets/menu/kola.jpg'
  },
  {
    id: 'fanta',
    name: 'Fanta',
    price: 116,
    categories: ['diger-icecekler'],
    desc: 'Portakal aromalı gazlı içecek; soğuk servis edilir.',
    kcal: '≈ 150 kcal',
    img: 'assets/menu/fanta.jpg'
  },
  {
    id: 'meyveli-soda',
    name: 'Meyveli Soda',
    price: 105,
    categories: ['diger-icecekler'],
    desc: 'Meyve aromalı soda; soğuk servis edilir.',
    kcal: '≈ 90 kcal',
    img: 'assets/menu/meyveli-soda.jpg'
  },
  {
    id: 'red-bull',
    name: 'Red Bull',
    price: 160,
    categories: ['diger-icecekler'],
    desc: 'Kafeinli enerji içeceği; soğuk servis edilir.',
    kcal: '≈ 115 kcal',
    img: 'assets/menu/red-bull.jpg'
  },
  {
    id: 'su',
    name: 'Su',
    price: 66,
    categories: ['diger-icecekler'],
    desc: 'Doğal içme suyu.',
    kcal: '≈ 0 kcal',
    img: 'assets/menu/su.jpg'
  },

  // ================= DONDURMALAR =================
  {
    id: 'dondurma-cikolata',
    name: 'Çikolata Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/dondurma-cikolata.jpg'
  },
  {
    id: 'dondurma-vanilya',
    name: 'Vanilya Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 170 kcal',
    img: 'assets/menu/dondurma-vanilya.jpg'
  },
  {
    id: 'dondurma-limon',
    name: 'Limon Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 150 kcal',
    img: 'assets/menu/dondurma-limon.jpg'
  },
  {
    id: 'dondurma-mango',
    name: 'Mango Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 160 kcal',
    img: 'assets/menu/dondurma-mango.jpg'
  },
  {
    id: 'dondurma-oreo',
    name: 'Oreo Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 200 kcal',
    img: 'assets/menu/dondurma-oreo.jpg'
  },
  {
    id: 'dondurma-belcika-biskuvili-karamel',
    name: 'Belçika Bisküvili Karamel',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 210 kcal',
    img: 'assets/menu/dondurma-belcika-biskuvili-karamel.jpg'
  },
  {
    id: 'dondurma-antep-fistigi',
    name: 'Antep Fıstığı Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 200 kcal',
    img: 'assets/menu/dondurma-antep-fistigi.jpg'
  },
  {
    id: 'dondurma-cilek',
    name: 'Çilek Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 160 kcal',
    img: 'assets/menu/dondurma-cilek.jpg'
  },
  {
    id: 'dondurma-italyan-mavi-karamel',
    name: 'İtalyan Mavi Karamel',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/dondurma-italyan-mavi-karamel.jpg'
  },
  {
    id: 'dondurma-bubble-gum',
    name: 'Bubble Gum Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 180 kcal',
    img: 'assets/menu/dondurma-bubble-gum.jpg'
  },
  {
    id: 'dondurma-patisserie',
    name: 'Patisserie Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 190 kcal',
    img: 'assets/menu/dondurma-patisserie.jpg'
  },
  {
    id: 'dondurma-bal-badem',
    name: 'Bal Badem Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 200 kcal',
    img: 'assets/menu/dondurma-bal-badem.jpg'
  },
  {
    id: 'dondurma-muz',
    name: 'Muz Dondurma',
    price: 88,
    categories: ['dondurmalar'],
    desc: 'Bir top',
    kcal: '≈ 170 kcal',
    img: 'assets/menu/dondurma-muz.jpg'
  },

  // ================= SANDVİÇLER =================
  {
    id: 'fume-sandvic',
    name: 'Füme Sandviç',
    price: 248,
    categories: ['sandvicler'],
    desc: 'Füme lezzet, peynir ve taze yeşilliklerle hazırlanan sandviç.',
    kcal: '≈ 520 kcal',
    img: 'assets/menu/fume-sandvic.jpg'
  },
  {
    id: 'klasik-sandvic',
    name: 'Klasik Sandviç',
    price: 220,
    categories: ['sandvicler'],
    desc: 'Peynir, domates ve taze yeşilliklerle hazırlanan klasik sandviç.',
    kcal: '≈ 480 kcal',
    img: 'assets/menu/klasik-sandvic.jpg'
  },
  {
    id: 'ezine-peynirli-sandvic',
    name: 'Ezine Peynirli Sandviç',
    price: 237,
    categories: ['sandvicler'],
    desc: 'Ezine peyniri, domates ve taze yeşilliklerle hazırlanan sandviç.',
    kcal: '≈ 450 kcal',
    img: 'assets/menu/ezine-peynirli-sandvic.jpg'
  },
  {
    id: 'kruvasan-sandvic',
    name: 'Kruvasan Sandviç',
    price: 248,
    categories: ['sandvicler'],
    desc: 'Tereyağlı kruvasanda peynir ve taze yeşillikler.',
    kcal: '≈ 540 kcal',
    img: 'assets/menu/kruvasan-sandvic.jpg'
  },

  // ================= EKSTRALAR =================
  {
    id: 'ekstra-shot',
    name: 'Ekstra Shot',
    price: 55,
    categories: ['ekstralar'],
    desc: 'İçeceğinize eklenen bir shot espresso.',
    kcal: '≈ 5 kcal',
    img: 'assets/menu/ekstra-shot.jpg'
  },
  {
    id: 'ekstra-surup',
    name: 'Ekstra Şurup',
    price: 55,
    categories: ['ekstralar'],
    desc: 'İçeceğinize eklenen bir porsiyon aromalı şurup.',
    kcal: '≈ 80 kcal',
    img: 'assets/menu/ekstra-surup.jpg'
  },
  {
    id: 'ekstra-sos',
    name: 'Ekstra Sos',
    price: 55,
    categories: ['ekstralar'],
    desc: 'Tatlı veya içeceğinize eklenen bir porsiyon sos.',
    kcal: '≈ 90 kcal',
    img: 'assets/menu/ekstra-sos.jpg'
  },
  {
    id: 'bitkisel-sut',
    name: 'Bitkisel Süt',
    price: 55,
    categories: ['ekstralar'],
    desc: 'İçeceğiniz için süt yerine bitkisel alternatif.',
    kcal: '≈ 70 kcal',
    img: 'assets/menu/bitkisel-sut.jpg'
  }
];
