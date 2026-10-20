import prisma from '../src/config/db.js';

const educationCategoriesData = [
  { id: 'benih-biji', slug: 'benih-biji', name: 'Cara Menanam Biji', icon: '🌱', label: 'Benih & Biji' },
  { id: 'suhu-kelembapan', slug: 'suhu-kelembapan', name: 'Suhu & Kelembapan Tanah', icon: '🌡️', label: 'Suhu & Tanah' },
  { id: 'sayuran-horti', slug: 'sayuran-horti', name: 'Sayuran & Hortikultura', icon: '🍅', label: 'Sayuran' },
  { id: 'padi-palawija', slug: 'padi-palawija', name: 'Padi & Palawija', icon: '🌽', label: 'Palawija' },
  { id: 'tanah-nutrisi', slug: 'tanah-nutrisi', name: 'Media Tanam & Nutrisi', icon: '🍂', label: 'Media Tanam' },
];

const educationArticlesData = [
  {
    id: "edu-1",
    slug: "panduan-menanam-biji-cabai-suhu-kelembapan-tanah",
    title: "Panduan Lengkap Menanam Biji Cabai: Pengaturan Suhu, Kelembapan Tanah & Media Semai",
    categorySlug: "benih-biji",
    summary: "Pelajari cara menyemai benih cabai rawit & keriting dengan daya tumbuh 95%+, pengaturan suhu hangat 25-32°C, dan kelembapan media tanam 65% tanpa resiko rebah semai.",
    readTime: "6 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80",
    authorName: "Dr. Ir. Suryanto, M.P.",
    authorRole: "Pakar Agronomi & Pemuliaan Benih",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-25T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Biji Cabai", "Kelembapan Tanah", "Suhu Semai", "Teknik Tanam", "Persemaian"],
    growthParameters: {
      seedType: "Cabai Rawit / Keriting (Capsicum spp.)",
      temperature: "25°C – 32°C (Optimal perkecambahan)",
      soilMoisture: "60% – 70% (Lembap berserat, bukan becek)",
      soilType: "Tanah gembur lempung berpasir + kompos matang",
      phLevel: "6.0 – 6.8 (Netral agak asam)",
      sunlight: "Matahari penuh 6–8 jam (beri paranet saat bibit muda)",
      germinationDays: "5 – 10 hari setelah semai",
      plantingDepth: "0.5 – 1.0 cm",
      wateringFrequency: "1–2 kali sehari dengan spray halus"
    },
    keyPoints: [
      "Suhu ideal perkecambahan benih cabai adalah 25°C – 32°C. Suhu di bawah 20°C memperlambat dormansi hingga 3 pekan.",
      "Kelembapan tanah harus dipertahankan pada 60–70% (kapasitas lapang). Tanah yang terlalu basah (becek) memicu cendawan Rhizoctonia solani penyebab penyakit busuk semai (damping-off).",
      "Perendaman benih dengan air hangat suam kuku (40–45°C) selama 30 menit mengaktifkan enzim amilase pemecah cadangan makanan biji.",
      "Media semai terbaik menggunakan formula 1:1:1 (tanah humus topsoil, arang sekam bakar, dan kompos matang/kascing terayak halus)."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Seleksi & Perendaman Benih",
        description: "Rendam biji cabai dalam larutan air hangat selama 30 menit. Biji yang mengapung dibuang karena kopong, sedangkan benih tenggelam ditiriskan untuk disemai."
      },
      {
        stepNumber: 2,
        title: "Formulasi Media Tanam Lembap Porous",
        description: "Campurkan 1 bagian tanah gembur, 1 bagian arang sekam, dan 1 bagian pupuk kompos matang. Basahi media hingga kelembapan mencapai sekitar 65% (bila dikepal tanah menyatu tapi tidak meneteskan air)."
      },
      {
        stepNumber: 3,
        title: "Penanaman Benih di Tray / Polybag Semai",
        description: "Buat lubang tanam sedalam 0.5 – 1 cm. Masukkan 1 benih per lubang, lalu tutup tipis dengan arang sekam atau kompos halus. Semprot lembut menggunakan hand-sprayer."
      },
      {
        stepNumber: 4,
        title: "Pengendalian Suhu & Kelembapan Fase Gelap",
        description: "Tutup tray semai dengan plastik hitam atau kain lembap selama 2–3 hari untuk menjaga kehangatan dan kelembapan mikro hingga biji mulai pecah tunas (sprouting)."
      },
      {
        stepNumber: 5,
        title: "Pemberian Sinar Matahari Bertahap",
        description: "Segera buka penutup saat kecambah putih muncul. Kenalkan pada sinar matahari pagi pukul 07.00 - 10.00 agar bibit tumbuh kokoh dan tidak kurus tinggi langsing (etiolasi)."
      }
    ],
    content: `Tanaman cabai (Capsicum spp.) merupakan salah satu komoditas hortikultura bernilai ekonomi tinggi di Indonesia. Namun, salah satu tantangan terbesar para pembudidaya bermula dari fase persemaian biji. Biji cabai memiliki kulit (testa) yang cukup liat dan mengandung penghambat tumbuh alami yang memerlukan kondisi kelembapan dan suhu spesifik agar dormansi dapat dipecahkan.

### 1. Pengaruh Suhu Terhadap Daya Kecambah Biji Cabai
Suhu media tanam dan udara lingkungan memegang peranan krusial dalam mengendalikan metabolisme embrio di dalam biji:
- **Di bawah 20°C**: Enzim metabolisme biji pasif. Benih membutuhkan waktu 18–25 hari untuk berkecambah, dengan risiko pembusukan benih yang sangat tinggi akibat serangan jamur patogen.
- **Suhu Optimal (25°C – 32°C)**: Aktivitas respirasi dan pembelahan sel embrio mencapai puncak. Biji cabai berkualitas unggul akan pecah kecambah dalam waktu 5 hingga 8 hari dengan persentase tumbuh di atas 90%.
- **Di atas 35°C**: Suhu yang terlampau panas menyebabkan denaturasi enzim serta dehidrasi embrio sebelum kecambah sempat menembus permukaan tanah.

### 2. Manajemen Kelembapan Tanah (Soil Moisture)
Kebutuhan air pada saat menanam biji cabai harus berada pada titik **kapasitas lapang (60% – 70%)**:
- **Gejala Terlalu Basah (>80%)**: Tanah menjadi kedap udara (anaerob). Akar awal (radikula) kehabisan oksigen dan mudah terinfeksi jamur *Pythium* dan *Rhizoctonia*, menyebabkan batang muda rebah dan mati seketika (*damping-off*).
- **Gejala Terlalu Kering (<50%)**: Kulit biji mengeras kembali dan embrio mati kehausan sebelum sempat menyerap air (imbibisi).
- **Tips Pengukuran**: Gunakan Soil Moisture Meter tusuk, atau tes manual dengan meremas segumpal tanah. Tanah yang ideal akan menggumpal lembut tanpa mengeluarkan tetesan air di sela-sela jari.

### 3. Pindah Tanam (Transplanting) ke Lahan Utama
Bibit cabai siap dipindahkan ke polybag besar atau bedengan terbuka setelah berusia 21–25 hari setelah semai, ditandai dengan munculnya 4–5 helai daun sejati yang hijau segar dan batang bawah yang kokoh berwarna kecokelatan.`
  },
  {
    id: "edu-2",
    slug: "cara-menanam-biji-tomat-suhu-dan-kelembapan-ideal",
    title: "Teknik Menanam Biji Tomat dari Awal: Kontrol Kelembapan, Suhu & Mencegah Busuk Ujung Buah",
    categorySlug: "sayuran-horti",
    summary: "Panduan komprehensif menanam benih tomat ceri dan tomat sayur. Mengetahui suhu malam sejuk, kelembapan 65-75%, serta pemenuhan nutrisi kalsium sejak persemaian.",
    readTime: "5 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1592417817098-8f3d69106093?auto=format&fit=crop&w=800&q=80",
    authorName: "Agus Pratama, S.P.",
    authorRole: "Praktisi Hortikultura Modern",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-23T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Biji Tomat", "Suhu Udara", "Kalsium", "Media Tanam", "Hortikultura"],
    growthParameters: {
      seedType: "Tomat Ceri & Tomat Buah (Solanum lycopersicum)",
      temperature: "20°C – 28°C (Siang 26°C, Malam 18–22°C)",
      soilMoisture: "65% – 75% konstan",
      soilType: "Tanah gembur kaya bahan organik, cocopeat, dan dolomit",
      phLevel: "6.0 – 7.0 (Sangat sensitif tanah asam)",
      sunlight: "6 – 8 jam sinar matahari penuh",
      germinationDays: "4 – 8 hari",
      plantingDepth: "0.5 cm (sangat dangkal)",
      wateringFrequency: "1 kali sehari di pagi hari"
    },
    keyPoints: [
      "Tomat menyukai perbedaan suhu siang dan malam (diurnal temperature) sekitar 6–8°C untuk pembungaan lebat.",
      "Kelembapan tanah yang fluktuatif ekstrem (dari sangat kering lalu tiba-tiba disiram banjir) menjadi pemicu utama buah tomat pecah (fruit cracking) dan busuk pantat buah.",
      "Kandungan kalsium (Ca) pada media semai dan tanah tanam sangat penting untuk pembentukan dinding sel perakaran yang kuat.",
      "Kedalaman penanaman biji tidak boleh melebihi 0.5 cm karena biji tomat berukuran relatif kecil."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pemeriksaan Kualitas Benih Tomat",
        description: "Pilih benih bersertifikat atau benih murni dengan kemurnian 98%+. Rendam dalam air biasa selama 15 menit untuk memisahkan benih yang bernas."
      },
      {
        stepNumber: 2,
        title: "Penyusunan Media Semai Tinggi Kalsium",
        description: "Gunakan media campuran tanah humus, cocopeat basah, dan sedikit bubuk kapur dolomit untuk memastikan pH berada di kisaran 6.5 dan pasokan kalsium cukup."
      },
      {
        stepNumber: 3,
        title: "Penaburan Benih & Penutupan Tipis",
        description: "Sebarkan benih dengan jarak 3x3 cm atau 1 butir per sel tray semai. Tutup dengan media halus setebal 3–5 mm saja."
      },
      {
        stepNumber: 4,
        title: "Penyiraman Kabut (Mist Spray)",
        description: "Siram perlahan menggunakan sprayer berkabut halus agar posisi biji tidak terbalik atau terhanyut ke dasar media."
      }
    ],
    content: `Tomat merupakan tanaman yang sangat responsif terhadap kondisi lingkungan mikro. Dari biji kecil berbulu halus, tanaman tomat mampu tumbuh cepat dan menghasilkan puluhan kilogram buah jika parameter tanah dan suhunya dipenuhi secara presisi.

### 1. Kebutuhan Suhu Lingkungan & Tanah
Tomat menyukai iklim hangat sedang. Suhu perkecambahan paling cepat dicapai pada rentang 22°C – 26°C:
- Jika suhu media tanam terlalu dingin (<15°C), perkecambahan akan tertunda hingga lebih dari 2 minggu.
- Jika suhu terlalu panas (>32°C) saat bibit baru mekar, daun kotiledon mudah layu karena laju transpirasi melampaui kemampuan serapan akar halus.

### 2. Keseimbangan Kelembapan Tanah (Soil Moisture)
Kunci sukses budidaya tomat adalah **kelembapan yang stabil pada 65% – 75%**:
- Jangan membiarkan media mengering total hingga berkerak, lalu menyiramnya secara berlebihan. Perubahan tekanan turgor yang drastis ini mengganggu penyerapan kalsium dan menyebabkan sel-sel tanaman rentan pecah.
- Sistem irigasi tetes (drip irrigation) atau penyiraman teratur di pagi hari sangat direkomendasikan agar permukaan daun tetap kering menjelang malam hari, mengurangi risiko penyakit hawar daun (*Phytophthora infestans*).`
  },
  {
    id: "edu-3",
    slug: "panduan-menanam-biji-jagung-manis-suhu-dan-drainase",
    title: "Budidaya Jagung Manis dari Biji: Kebutuhan Suhu Hangat, Kedalaman Tanam & Drainase Tanah",
    categorySlug: "padi-palawija",
    summary: "Langkah menanam biji jagung manis berbulir rapat: suhu ideal 26-34°C, kedalaman lubang tanam 3-5 cm, serta tips menjaga kelembapan 55-65% agar tongkol terisi penuh.",
    readTime: "7 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=80",
    authorName: "Dr. Ir. Suryanto, M.P.",
    authorRole: "Pakar Agronomi & Pemuliaan Benih",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-20T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Biji Jagung", "Palawija", "Suhu Hangat", "Drainase", "Kedalaman Tanam"],
    growthParameters: {
      seedType: "Jagung Manis / Hibrida (Zea mays L.)",
      temperature: "26°C – 34°C (Tanaman C4 fotosintesis tinggi)",
      soilMoisture: "50% – 65% (Toleran kering sedang, tidak tahan genangan)",
      soilType: "Lempung berpasir subur dengan solum tanah dalam",
      phLevel: "5.8 – 7.0",
      sunlight: "Sinar matahari penuh tanpa naungan (8+ jam/hari)",
      germinationDays: "4 – 6 hari",
      plantingDepth: "3.0 – 5.0 cm",
      wateringFrequency: "2–3 hari sekali (tergantung curah hujan)"
    },
    keyPoints: [
      "Jagung merupakan tanaman C4 yang sangat efisien memanfaatkan intensitas sinar matahari tinggi dan suhu hangat (26–34°C).",
      "Kedalaman tanam ideal adalah 3–5 cm. Tanam terlalu dangkal (<2 cm) membuat benih mudah dimakan burung atau rebah saat dewasa; tanam terlalu dalam (>7 cm) menghabiskan energi embrio sebelum menembus tanah.",
      "Sensitif terhadap genangan air (*waterlogging*). Genangan lebih dari 24 jam pada fase kecambah dapat mematikan perakaran.",
      "Jarak tanam optimal 70–75 cm antar baris dan 20–25 cm dalam barisan untuk pencahayaan maksimal."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pengolahan Tanah & Pembuatan Guludan",
        description: "Bajak atau cangkul tanah sedalam 20–30 cm agar gembur. Buat saluran drainase yang baik untuk mencegah genangan air saat hujan lebat."
      },
      {
        stepNumber: 2,
        title: "Perlakuan Benih (Seed Treatment)",
        description: "Gunakan benih yang sudah diberi perlakuan fungisida/insektisida hayati (biasanya berwarna merah muda atau hijau) untuk mencegah serangan lalat bibit (*Atherigona exigua*)."
      },
      {
        stepNumber: 3,
        title: "Penanaman Langsung (Tugal)",
        description: "Buat lubang sedalam 3–5 cm menggunakan tongkat tugal. Masukkan 1–2 butir benih per lubang, lalu tutup kembali dengan tanah gembur tanpa dipadatkan keras."
      },
      {
        stepNumber: 4,
        title: "Pengairan Awal & Pemeliharaan",
        description: "Siram tanah hingga lembap merata. Dalam 4–5 hari benih akan mulai berkecambah serentak menembus permukaan tanah."
      }
    ],
    content: `Jagung manis (*Zea mays saccharata*) menjadi favorit petani karena umur panennya yang relatif singkat (70–75 hari) dan serapan pasarnya yang sangat luas. Berbeda dengan tanaman sayur daun, biji jagung umumnya ditanam langsung ke lahan (*direct seeding*) tanpa melalui proses persemaian di tray.

### 1. Suhu Optimal Pertumbuhan Jagung
Sebagai tanaman tropis berjalur fotosintesis C4, jagung membutuhkan paparan sinar matahari penuh dan suhu hangat:
- **Suhu Tanah Minimal**: 16°C (di bawah ini perkecambahan melambat drastis).
- **Suhu Pertumbuhan Terbaik**: 26°C – 32°C. Pada rentang ini laju pembentukan daun dan penyerbukan malai (*tasseling*) berlangsung sempurna.

### 2. Bahaya Tanah Terlalu Lembap & Genangan Air
Meskipun jagung membutuhkan air dalam jumlah signifikan saat fase pembungaan dan pengisian biji, pada saat fase perkecambahan benih justru sangat rentan terhadap genangan:
- Kondisi tanah becek (kelembapan >85%) menyebabkan benih jagung terfermentasi oleh bakteri anaerob dan membusuk sebelum berkecambah.
- Pastikan bedengan memiliki tinggi minimal 20 cm dari dasar parit drainase agar kelembapan tanah terjaga di rentang ideal 50% – 65%.`
  },
  {
    id: "edu-4",
    slug: "cara-menanam-biji-pakcoy-selada-media-semai-anti-kutilang",
    title: "Menanam Biji Sayuran Daun (Pakcoy & Selada): Rahasia Media Semai Lembap & Anti Kutilang",
    categorySlug: "sayuran-horti",
    summary: "Panduan cepat menanam benih pakcoy dan selada: menjaga kelembapan 70-80%, suhu sejuk 18-26°C, dan teknik pencahayaan presisi agar bibit tidak kurus tinggi langsing.",
    readTime: "4 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&w=800&q=80",
    authorName: "Siti Rahmawati",
    authorRole: "Spesialis Urban Farming & Hidroponik",
    authorAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-19T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Pakcoy", "Selada", "Anti Kutilang", "Persemaian", "Kelembapan Tinggi"],
    growthParameters: {
      seedType: "Pakcoy, Caisim, Selada (Brassicaceae & Asteraceae)",
      temperature: "18°C – 26°C (Toleran hingga 28°C untuk varietas dataran rendah)",
      soilMoisture: "70% – 80% (Kelembapan tinggi konstan)",
      soilType: "Campuran cocopeat halus, arang sekam, atau media rockwool",
      phLevel: "6.0 – 7.0",
      sunlight: "Sinar matahari pagi 5–6 jam (dapat dinaungi paranet 30%)",
      germinationDays: "2 – 4 hari (sangat cepat)",
      plantingDepth: "0.2 – 0.5 cm (sangat dangkal)",
      wateringFrequency: "2 kali sehari menggunakan semprotan embun halus"
    },
    keyPoints: [
      "Biji sayuran daun berukuran sangat kecil sehingga cadangan energinya terbatas; kedalaman tanam tidak boleh lebih dari 0.5 cm.",
      "Kunci utama mencegah 'kutilang' (etiolasi) adalah menjemur bibit di sinar matahari pagi begitu benih mulai pecah putih (*sprout*).",
      "Media semai harus mampu mengikat air dengan baik (kelembapan 70–80%) namun tetap porous agar akar tidak busuk.",
      "Bisa dibudidayakan baik di tanah konvensional, polybag, maupun sistem hidroponik (wick/NFT/DFT)."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Persiapan Media Semai Porous & Lembap",
        description: "Basahi media semai (cocopeat + arang sekam dengan rasio 1:1) hingga basah lembap merata. Letakkan pada tray semai atau wadah berlubang bawah."
      },
      {
        stepNumber: 2,
        title: "Penempatan Benih Presisi",
        description: "Gunakan tusuk gigi yang dibasahi untuk mengambil 1 butir biji pakcoy/selada, masukkan ke lubang sedalam 2-3 mm saja. Jangan ditimbun tanah tebal."
      },
      {
        stepNumber: 3,
        title: "Pemeraman Gelap 24-48 Jam",
        description: "Simpan tray di tempat teduh bersuhu sejuk-hangat selama 24–48 jam hingga terlihat tunas putih mungil mencuat."
      },
      {
        stepNumber: 4,
        title: "Jemur Matahari Pagi Segera",
        description: "Begitu terlihat kecambah hijau pertama, langsung pindahkan tray ke area terbuka yang terpapar sinar matahari pagi pukul 07.00 - 11.00."
      }
    ],
    content: `Sayuran daun seperti pakcoy, caisim, kailan, dan selada keriting adalah pilihan terbaik untuk pemula yang ingin belajar menanam dari biji. Waktu panennya sangat cepat (hanya 30–40 hari setelah semai), sehingga hasil jerih payah berkebun dapat segera dinikmati.

### 1. Rahasia Mencegah Bibit "Kutilang" (Etiolasi)
Kegagalan nomor satu saat menyemai sayuran daun adalah fenomena **kutilang (kurus, tinggi, langsing)**:
- Ketika biji berkecambah di tempat yang gelap atau kurang cahaya, hormon auksin akan memicu pemanjangan batang secara liar demi mencari sumber cahaya.
- Batang yang terlalu panjang dan rapuh ini tidak akan mampu menopang bobot daun kelak, roboh tertimpa air siraman, dan mati.
- **Solusinya**: Cek persemaian setiap pagi. Begitu ujung tunas putih menembus permukaan, segera letakkan di tempat yang mendapatkan sinar matahari melimpah.`
  },
  {
    id: "edu-5",
    slug: "panduan-menanam-benih-padi-pengaturan-air-dan-suhu",
    title: "Budidaya Padi Unggul dari Benih: Pengaturan Suhu Peraman, Air Macak-Macak & Persemaian Kering",
    categorySlug: "padi-palawija",
    summary: "Pelajari tata cara menanam benih padi sawah (Ciherang, Inpari, Mekongga): teknik seleksi air garam, pemeraman hangat, dan manajemen kelembapan macak-macak.",
    readTime: "8 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80",
    authorName: "Dr. Ir. Suryanto, M.P.",
    authorRole: "Pakar Agronomi & Pemuliaan Benih",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-17T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Benih Padi", "Peraman", "Air Macak-Macak", "Suhu Tropis", "Swasembada"],
    growthParameters: {
      seedType: "Padi Sawah Varietas Unggul (Oryza sativa)",
      temperature: "24°C – 33°C (Suhu perkecambahan ideal 30°C)",
      soilMoisture: "80% – 95% (Fase semai macak-macak berair tipis)",
      soilType: "Lumpur sawah berlempung tinggi hara organik",
      phLevel: "5.5 – 6.5",
      sunlight: "Sinar matahari penuh tanpa halangan",
      germinationDays: "2 – 4 hari peraman",
      plantingDepth: "1.0 – 2.0 cm",
      wateringFrequency: "Kondisi air macak-macak (ketinggian 0.5–1 cm)"
    },
    keyPoints: [
      "Seleksi benih menggunakan larutan air garam (indikator telur terapung) memastikan hanya benih berbobot penuh yang ditanam.",
      "Peraman benih di tempat lembap dan hangat (28–32°C) selama 24–48 jam memicu kemunculan calon mata tunas serempak.",
      "Pada persemaian sistem kering atau tray dapog, jaga kelembapan tanah agar tidak mengeras dan menghambat pencabutan bibit.",
      "Pindah tanam muda (15–18 hari setelah sebar) memacu jumlah anakan produktif berlipat ganda."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Uji Benas dengan Larutan Garam",
        description: "Larutkan garam dapur hingga sebutir telur ayam mentah mengapung di permukaan. Masukkan benih padi, buang benih yang melayang, bilas bersih benih yang tenggelam."
      },
      {
        stepNumber: 2,
        title: "Perendaman Air Bersih 24 Jam",
        description: "Rendam benih dalam air mengalir atau air bersih selama 24 jam untuk melarutkan inhibitor dormansi pada kulit gabah."
      },
      {
        stepNumber: 3,
        title: "Pemeraman Hangat (Incubation)",
        description: "Tiriskan benih, bungkus dalam karung goni basah, letakkan di tempat hangat selama 24–48 jam hingga keluar titik kecambah putih sepanjang 1 mm."
      },
      {
        stepNumber: 4,
        title: "Penebaran di Bedengan Semai",
        description: "Tabur benih yang telah berkecambah secara merata di atas bedengan berlumpur halus dengan kondisi air macak-macak."
      }
    ],
    content: `Keberhasilan panen padi dengan produktivitas tinggi (7–9 ton/hektar) bermula dari ketelitian dalam memperlakukan benih gabah pada masa awal pembibitan. Kesalahan umum petani adalah menabur benih tanpa seleksi berat jenis dan tanpa kontrol suhu pemeraman yang tepat.

### 1. Suhu Optimal Selama Proses Pemeraman
Saat gabah dibungkus karung goni untuk diperam, terjadi respirasi aktif embrio yang melepaskan energi panas:
- Suhu di dalam tumpukan karung idealnya dijaga di kisaran **28°C – 32°C**.
- Jika suhu terlalu dingin (<22°C), waktu berkecambah molor hingga 4 hari dan tumbuh tidak serentak.
- Jika tumpukan karung terlalu tebal dan suhu melebihi 40°C, benih bisa 'terbakar' (rusak embrio). Balik tumpukan karung setiap 12 jam untuk meratakan sirkulasi udara dan panas.

### 2. Manajemen Air Macak-Macak di Persemaian
Pada fase semai 1–7 hari, bedengan persemaian tidak boleh digenangi air dalam:
- Genangan air tinggi (>5 cm) membatasi pasokan oksigen ke calon daun pertama, mengakibatkan bibit busuk atau rebah.
- Kondisi **macak-macak** (tanah becek dengan genangan tipis 0.5–1 cm) memberikan kelembapan optimal (85%–90%) sekaligus membiarkan pucuk tanaman bebas bernapas menyerap oksigen atmosfer.`
  },
  {
    id: "edu-6",
    slug: "cara-menanam-biji-semangka-melon-tanah-berpasir",
    title: "Menanam Biji Semangka & Melon: Syarat Suhu Panas, Tanah Berpasir & Pengendalian Kelembapan",
    categorySlug: "sayuran-horti",
    summary: "Tips sukses menanam benih semangka dan melon: kebutuhan suhu hangat 28-35°C, pemilihan tanah berpasir berdrainase cepat, serta teknik retak biji sebelum semai.",
    readTime: "6 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1589927986089-35812388d1f4?auto=format&fit=crop&w=800&q=80",
    authorName: "Bambang Wijaya, M.Si.",
    authorRole: "Praktisi Holtikultura Buah",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-14T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Biji Semangka", "Melon", "Tanah Berpasir", "Suhu Hangat", "Drainase"],
    growthParameters: {
      seedType: "Semangka & Melon (Cucurbitaceae)",
      temperature: "28°C – 35°C (Sangat menyukai suhu hangat dan terik)",
      soilMoisture: "55% – 65% (Sedang-kering, pantang genangan)",
      soilType: "Tanah lempung berpasir (alluvial / regosol) kaya bahan organik",
      phLevel: "6.0 – 6.8",
      sunlight: "Matahari penuh 8–10 jam per hari",
      germinationDays: "4 – 7 hari",
      plantingDepth: "1.5 – 2.0 cm",
      wateringFrequency: "1 kali sehari di pagi hari, hindari menyiram daun"
    },
    keyPoints: [
      "Biji semangka dan melon memiliki kulit luar tebal; teknik menggunting atau meretakkan sedikit ujung biji mempercepat imbibisi air.",
      "Membutuhkan suhu perkecambahan hangat (28–32°C). Hindari menyemai pada musim hujan lebat dengan cuaca dingin berkabut.",
      "Tanah berpasir sangat ideal karena memiliki daya rembes air cepat sehingga perakaran tidak rawan terserang jamur Fusarium.",
      "Gunakan mulsa plastik hitam perak (MPHP) di lahan untuk menghangatkan suhu tanah dan menjaga kelembapan stabil."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Peretakan Ujung Biji (Scarification)",
        description: "Gunakan gunting kuku untuk sedikit memotong atau meretakkan ujung runcing biji semangka/melon tanpa melukai embrio di dalamnya."
      },
      {
        stepNumber: 2,
        title: "Perendaman Hangat & Desinfeksi Alami",
        description: "Rendam biji dalam air hangat bersuhu 45°C yang diberi sedikit ekstrak bawang merah (sebagai zat pengatur tumbuh auksin alami) selama 2-4 jam."
      },
      {
        stepNumber: 3,
        title: "Pemeraman di Kain Lembap",
        description: "Bungkus biji dengan kain basah yang diperas, masukkan ke dalam wadah tertutup hangat selama 24–36 jam sampai ekor radikula keluar."
      },
      {
        stepNumber: 4,
        title: "Penanaman di Polybag Semai",
        description: "Tanam biji dengan posisi ujung radikula menghadap ke bawah sedalam 1.5 cm di polybag berisi tanah berpasir dan pupuk kandang matang."
      }
    ],
    content: `Semangka dan melon adalah tanaman merambat suku Cucurbitaceae yang berasal dari wilayah kering tropis-subtropis. Oleh sebab itu, adaptasi fisiologinya menuntut tanah berpori tinggi dengan pasokan sinar matahari penuh dan suhu hangat sepanjang fase vegetatif hingga pematangan buah.

### 1. Kunci Suhu & Sinar Matahari
Semangka dan melon adalah komoditas pencinta panas:
- Pada suhu di bawah 22°C, daya serap akar menurun drastis dan daun cenderung mengeriting kuning.
- Suhu harian optimal berkisar antara **28°C hingga 35°C** dengan intensitas cahaya minimal 8 jam sehari untuk memastikan kadar gula (*Brix*) buah tinggi dan manis renyah saat panen.

### 2. Bahaya Kelembapan Berlebih
Tanah yang terlalu becek (kelembapan di atas 70%) adalah musuh utama tanaman semangka dan melon:
- Cendawan mematikan seperti *Fusarium oxysporum* dan *Phytophthora* berkembang biak sangat pesat pada tanah basah bersuhu lembap.
- Gunakan bedengan tinggi (30–40 cm) dengan saluran pembuangan air yang lancar, serta tutupi permukaan bedengan dengan mulsa plastik hitam perak untuk memantulkan sinar matahari dan menghangatkan suhu perakaran.`
  },
  {
    id: "edu-7",
    slug: "panduan-sains-kelembapan-tanah-suhu-dan-ph-untuk-biji",
    title: "Sains Persemaian Biji: Mengukur & Mengendalikan Suhu, Kelembapan Tanah serta pH Ideal",
    categorySlug: "suhu-kelembapan",
    summary: "Pelajari prinsip ilmiah perkecambahan: cara membaca kelembapan tanah tanpa alat, pengaruh suhu terhadap enzim giberelin biji, dan cara menetralkan pH tanah masam.",
    readTime: "7 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80",
    authorName: "Dr. Ir. Suryanto, M.P.",
    authorRole: "Pakar Agronomi & Pemuliaan Benih",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    publishedAt: new Date("2026-09-10T00:00:00.000Z"),
    views: 0,
    likes: 0,
    tags: ["Kelembapan Tanah", "Suhu Tanah", "pH Tanah", "Sains Pertanian", "Dormansi Biji"],
    growthParameters: {
      seedType: "Prinsip Umum Semua Biji Tanaman",
      temperature: "20°C – 32°C (Mayoritas tanaman tropis)",
      soilMoisture: "60% – 70% (Kapasitas Lapang)",
      soilType: "Media porous dengan pori aerasi 30% dan retensi air 50%",
      phLevel: "6.0 – 6.8 (Rentang serapan hara paling efisien)",
      sunlight: "Sesuai fase (Fase imbibisi gelap, fase mekar terang)",
      germinationDays: "Variatif (2 – 14 hari tergantung spesies)",
      plantingDepth: "Aturan umum: 2–3x diameter ketebalan biji",
      wateringFrequency: "Kondisional berdasarkan kelembapan riil media"
    },
    keyPoints: [
      "Proses awal perkecambahan disebut imbibisi: biji menyerap air hingga beratnya bertambah 40–100% untuk mengaktifkan enzim metabolik.",
      "Tanpa oksigen yang cukup di dalam tanah, embrio biji mati lemas (*hypoxia*). Media tanam harus memiliki pori aerasi yang seimbang dengan retensi air.",
      "Suhu tanah memodulasi aktivitas hormon giberelin (pemacu tumbuh) dan asam absisat/ABA (penghambat tumbuh).",
      "pH tanah di bawah 5.5 mengikat fosfor dan melepaskan ion aluminium beracun yang merusak ujung akar pertama (*radikula*)."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Uji Kepalan Tangan untuk Kelembapan Tanah",
        description: "Ambil segumpal tanah dari kedalaman 5 cm, kepal kuat-kuat di telapak tangan. Jika meneteskan air, tanah terlalu basah (>80%). Jika hancur berhamburan saat dibuka, tanah terlalu kering (<40%). Jika membentuk gumpalan utuh yang tidak menetes dan mudah dihancurkan dengan sentuhan jari, tanah berada pada kapasitas lapang ideal (60–70%)."
      },
      {
        stepNumber: 2,
        title: "Pengukuran Suhu Tanah",
        description: "Gunakan termometer tanah berujung logam, tancapkan sedalam 5 cm pada pagi pukul 06.00 dan siang pukul 13.00 untuk mengetahui rentang suhu diurnal tanah Anda."
      },
      {
        stepNumber: 3,
        title: "Koreksi Keasaman Tanah dengan Kapur Pertanian (Dolomit)",
        description: "Jika pH tanah di bawah 6.0, taburkan kapur dolomit (CaMg(CO3)2) sebanyak 50–100 gram per meter persegi media tanam 2 minggu sebelum semai dilakukan."
      }
    ],
    content: `Perkecambahan (*germination*) adalah keajaiban biologi di mana embrio mungil yang sedang tidur di dalam selubung biji bangun dan mulai bertransformasi menjadi individu tanaman baru. Agar proses biokimia ini berjalan sukses, ada trinitas faktor lingkungan fisik yang mutlak harus dipenuhi: **Kelembapan Tanah, Suhu Lingkungan, dan pH Media Tanam**.

### 1. Dinamika Kelembapan Tanah & Aerasi
Banyak orang mengira semakin banyak air, semakin cepat biji tumbuh. Ini adalah kesalahpahaman fatal:
- Biji memerlukan **air untuk hidrasi sel** dan pemecahan cadangan pati menjadi glukosa oleh enzim alfa-amilase.
- Namun, proses tersebut membutuhkan konsumsi **oksigen (respirasi sel)** yang sangat intensif.
- Ketika tanah tergenang (*waterlogged*), pori-pori mikro tanah dipenuhi oleh molekul air dan mengusir udara keluar. Akibatnya, embrio biji mengalami asfiksia (mati lemas) dan menjadi makanan empuk bagi bakteri pembusuk.
- Formula media tanam ideal selalu menyertakan komponen aerasi (seperti arang sekam bakar atau perlite) yang menciptakan rongga udara bagi napas akar.

### 2. Hubungan Suhu dengan Hormon Tumbuhan
Suhu lingkungan bertindak sebagai saklar termal bagi enzim tanaman:
- **Asam Absisat (ABA)**: Hormon yang mempertahankan status tidur (dormansi) saat musim dingin atau kekeringan.
- **Asam Giberelat (GA)**: Hormon pemicu perkecambahan yang disintesis ketika suhu dan kelembapan berada pada titik optimal.
- Pada tanaman sayuran tropis seperti cabai, tomat, dan terong, suhu tanah di kisaran 25°C – 30°C merangsang pelepasan giberelin secara optimal untuk mendegradasi endosperma biji.

### 3. Pentingnya pH Tanah yang Seimbang
Kadar keasaman tanah (pH) secara langsung mempengaruhi ketersediaan unsur hara dan kesehatan selubung akar:
- Pada **pH masam (< 5.5)**, fosfat (P) yang vital bagi perkembangan energi sel akar terikat kuat oleh besi dan aluminium.
- Pada **pH terlalu basa (> 7.5)**, unsur mikro seperti besi (Fe), seng (Zn), dan mangan (Mn) menjadi tidak larut.
- Kisaran pH **6.0 hingga 6.8** adalah 'zona emas' bagi hampir semua jenis biji komoditas pertanian untuk menyerap nutrisi dengan efisiensi maksimal.`
  }
];

const quickSeedGuidesData = [
  {
    slug: "cabai",
    name: "Cabai Rawit & Keriting",
    latinName: "Capsicum frutescens / annuum",
    icon: "🌶️",
    tagline: "Sensitif suhu dingin dan kelembapan berlebih saat fase semai.",
    temperature: "25°C – 32°C",
    moisture: "60% – 70% (Kapasitas Lapang)",
    ph: "6.0 – 6.8",
    sunlight: "Matahari penuh (6–8 jam/hari)",
    depth: "0.5 – 1 cm",
    germination: "5 – 10 hari",
    soilDesc: "Tanah gembur kaya humus, arang sekam, pupuk kandang matang.",
    keyTip: "Rendam biji di air hangat suam-kuku (45°C) selama 30 menit sebelum semai untuk memecah dormansi kulit biji.",
    articleId: "edu-1"
  },
  {
    slug: "tomat",
    name: "Tomat Ceri & Sayur",
    latinName: "Solanum lycopersicum",
    icon: "🍅",
    tagline: "Butuh kelembapan stabil dan sirkulasi udara baik untuk mencegah jamur.",
    temperature: "20°C – 28°C",
    moisture: "65% – 75%",
    ph: "6.0 – 7.0",
    sunlight: "Matahari langsung (minimal 6 jam/hari)",
    depth: "0.5 cm",
    germination: "4 – 8 hari",
    soilDesc: "Campuran tanah porous, cocopeat, dan kompos halus kaya kalsium.",
    keyTip: "Kekurangan kalsium dan fluktuasi kelembapan tanah dapat memicu pembusukan ujung buah (blossom end rot).",
    articleId: "edu-2"
  },
  {
    slug: "jagung",
    name: "Jagung Manis & Pipil",
    latinName: "Zea mays",
    icon: "🌽",
    tagline: "Tumbuh prima pada suhu hangat tropis dan drainase tanah bebas genangan.",
    temperature: "26°C – 34°C",
    moisture: "50% – 65%",
    ph: "5.8 – 7.0",
    sunlight: "Matahari penuh tanpa naungan (8+ jam/hari)",
    depth: "3 – 5 cm",
    germination: "4 – 6 hari",
    soilDesc: "Tanah lempung berpasir subur, aerasi tinggi, bebas padas.",
    keyTip: "Jangan tanam terlalu dangkal agar perakaran jangkar kokoh menopang batang dan tidak mudah rebah saat berangin kencang.",
    articleId: "edu-3"
  },
  {
    slug: "pakcoy",
    name: "Pakcoy & Sayuran Daun",
    latinName: "Brassica rapa subsp. chinensis",
    icon: "🥬",
    tagline: "Perkecambahan kilat, membutuhkan kelembapan media tanam yang konsisten.",
    temperature: "18°C – 26°C",
    moisture: "70% – 80%",
    ph: "6.0 – 7.0",
    sunlight: "Matahari pagi 4–6 jam (dapat gunakan paranet 40%)",
    depth: "0.3 – 0.5 cm",
    germination: "2 – 4 hari",
    soilDesc: "Arang sekam, cocopeat, dan pupuk kascing lembut yang sangat gembur.",
    keyTip: "Segera kenalkan bibit ke sinar matahari setelah berkecambah (pecah benih) agar tidak kutilang (kurus, tinggi, langsing).",
    articleId: "edu-4"
  },
  {
    slug: "padi",
    name: "Padi Sawah & Gogo",
    latinName: "Oryza sativa",
    icon: "🌾",
    tagline: "Manajemen air macak-macak pada fase persemaian untuk memacu akar serabut.",
    temperature: "24°C – 33°C",
    moisture: "80% – 90% (Kondisi Macak-macak)",
    ph: "5.5 – 6.5",
    sunlight: "Matahari penuh sepanjang hari",
    depth: "1 – 2 cm",
    germination: "2 – 4 hari (pemeraman)",
    soilDesc: "Lumpur gembur bertekstur lempung subur dengan kandungan bahan organik tinggi.",
    keyTip: "Lakukan peraman benih basah dalam karung goni selama 24–48 jam hingga bintik calon akar muncul sebelum disebar di persemaian.",
    articleId: "edu-5"
  },
  {
    slug: "semangka",
    name: "Semangka & Melon",
    latinName: "Citrullus lanatus / Cucumis melo",
    icon: "🍉",
    tagline: "Menyukai lingkungan hangat kering; media tanam tidak boleh becek.",
    temperature: "28°C – 35°C",
    moisture: "55% – 65%",
    ph: "6.0 – 6.8",
    sunlight: "Matahari penuh sepanjang hari (8 jam+)",
    depth: "1.5 – 2 cm",
    germination: "4 – 7 hari",
    soilDesc: "Tanah alluvial berpasir dengan daya serap air cepat dan aerasi optimal.",
    keyTip: "Pecahkan sedikit ujung runcing biji (retakkan kulit) untuk mempercepat air masuk dan embrio berkecambah 2x lebih cepat.",
    articleId: "edu-6"
  }
];

export async function seedEducation() {
  console.log('🌱 Memulai proses seeding data edukasi BeliBiji...');

  // 1. Seed Categories
  const categoryMap = new Map();
  for (const cat of educationCategoriesData) {
    const upsertedCat = await prisma.educationCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        label: cat.label,
        icon: cat.icon
      },
      create: {
        slug: cat.slug,
        name: cat.name,
        label: cat.label,
        icon: cat.icon
      }
    });
    categoryMap.set(cat.slug, upsertedCat.categoryId);
    console.log(`  ✓ Kategori '${cat.name}' siap.`);
  }

  // 2. Seed Articles & Related Data
  for (const art of educationArticlesData) {
    const categoryId = categoryMap.get(art.categorySlug);
    if (!categoryId) {
      console.warn(`  ⚠️ Kategori ${art.categorySlug} tidak ditemukan untuk artikel ${art.title}`);
      continue;
    }

    // Upsert Article
    const upsertedArticle = await prisma.educationArticle.upsert({
      where: { slug: art.slug },
      update: {
        title: art.title,
        summary: art.summary,
        content: art.content,
        readTime: art.readTime,
        imageUrl: art.imageUrl,
        publishedAt: art.publishedAt,
        tags: art.tags,
        keyPoints: art.keyPoints,
        categoryId: categoryId,
        authorName: art.authorName,
        authorRole: art.authorRole,
        authorAvatar: art.authorAvatar
      },
      create: {
        articleId: art.id,
        slug: art.slug,
        title: art.title,
        summary: art.summary,
        content: art.content,
        readTime: art.readTime,
        imageUrl: art.imageUrl,
        publishedAt: art.publishedAt,
        tags: art.tags,
        keyPoints: art.keyPoints,
        categoryId: categoryId,
        authorName: art.authorName,
        authorRole: art.authorRole,
        authorAvatar: art.authorAvatar
      }
    });

    // Growth Parameters
    if (art.growthParameters) {
      await prisma.articleGrowthParameter.upsert({
        where: { articleId: upsertedArticle.articleId },
        update: {
          seedType: art.growthParameters.seedType,
          temperature: art.growthParameters.temperature,
          soilMoisture: art.growthParameters.soilMoisture,
          soilType: art.growthParameters.soilType,
          phLevel: art.growthParameters.phLevel,
          sunlight: art.growthParameters.sunlight,
          germinationDays: art.growthParameters.germinationDays,
          plantingDepth: art.growthParameters.plantingDepth,
          wateringFrequency: art.growthParameters.wateringFrequency
        },
        create: {
          articleId: upsertedArticle.articleId,
          seedType: art.growthParameters.seedType,
          temperature: art.growthParameters.temperature,
          soilMoisture: art.growthParameters.soilMoisture,
          soilType: art.growthParameters.soilType,
          phLevel: art.growthParameters.phLevel,
          sunlight: art.growthParameters.sunlight,
          germinationDays: art.growthParameters.germinationDays,
          plantingDepth: art.growthParameters.plantingDepth,
          wateringFrequency: art.growthParameters.wateringFrequency
        }
      });
    }

    // Steps
    if (art.steps && art.steps.length > 0) {
      for (const step of art.steps) {
        await prisma.articleStep.upsert({
          where: {
            articleId_stepNumber: {
              articleId: upsertedArticle.articleId,
              stepNumber: step.stepNumber
            }
          },
          update: {
            title: step.title,
            description: step.description
          },
          create: {
            articleId: upsertedArticle.articleId,
            stepNumber: step.stepNumber,
            title: step.title,
            description: step.description
          }
        });
      }
    }

    console.log(`  ✓ Artikel '${art.title.slice(0, 40)}...' siap.`);
  }

  // 3. Seed Quick Seed Guides
  for (const guide of quickSeedGuidesData) {
    // Find matching articleId if exists
    let targetArticleId = null;
    if (guide.articleId) {
      const art = await prisma.educationArticle.findFirst({
        where: { articleId: guide.articleId }
      });
      if (art) {
        targetArticleId = art.articleId;
      }
    }

    await prisma.quickSeedGuide.upsert({
      where: { slug: guide.slug },
      update: {
        name: guide.name,
        latinName: guide.latinName,
        icon: guide.icon,
        tagline: guide.tagline,
        temperature: guide.temperature,
        moisture: guide.moisture,
        ph: guide.ph,
        sunlight: guide.sunlight,
        depth: guide.depth,
        germination: guide.germination,
        soilDesc: guide.soilDesc,
        keyTip: guide.keyTip,
        articleId: targetArticleId
      },
      create: {
        slug: guide.slug,
        name: guide.name,
        latinName: guide.latinName,
        icon: guide.icon,
        tagline: guide.tagline,
        temperature: guide.temperature,
        moisture: guide.moisture,
        ph: guide.ph,
        sunlight: guide.sunlight,
        depth: guide.depth,
        germination: guide.germination,
        soilDesc: guide.soilDesc,
        keyTip: guide.keyTip,
        articleId: targetArticleId
      }
    });

    console.log(`  ✓ Quick Guide '${guide.name}' siap.`);
  }

  console.log('✨ Seeding data edukasi selesai dengan sukses!');
}

// Allow standalone execution: node prisma/seed-education.js
if (process.argv[1]?.endsWith('seed-education.js')) {
  seedEducation()
    .catch((err) => {
      console.error('❌ Gagal menjalankan seeder edukasi:', err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
