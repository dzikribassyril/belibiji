export interface EducationArticle {
  id: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  summary: string;
  content: string;
  level: 'Pemula' | 'Menengah' | 'Mahir';
  readTime: string;
  imageUrl: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  publishedAt: string;
  views: number;
  likes: number;
  tags: string[];
  keyPoints: string[];
  steps?: {
    stepNumber: number;
    title: string;
    description: string;
  }[];
}

export const educationCategories = [
  { id: 'all', name: 'Semua Kategori', icon: '🌾' },
  { id: 'teknik-tanam', name: 'Teknik Tanam', icon: '🌱' },
  { id: 'hidroponik', name: 'Hidroponik', icon: '💧' },
  { id: 'pupuk-nutrisi', name: 'Pupuk & Kompos', icon: '🍂' },
  { id: 'hama-penyakit', name: 'Hama & Penyakit', icon: '🛡️' },
  { id: 'padi-palawija', name: 'Padi & Palawija', icon: '🌾' },
  { id: 'bisnis-tani', name: 'Bisnis & Pasar', icon: '📈' },
];

export const educationArticles: EducationArticle[] = [
  {
    id: "edu-1",
    slug: "panduan-semai-benih-unggul-daya-tumbuh-tinggi",
    title: "Panduan Lengkap Menyemai Benih Unggul Agar Daya Tumbuh 95%+",
    category: "Teknik Tanam",
    categorySlug: "teknik-tanam",
    summary: "Ketahui cara perlakuan awal benih, pemilihan media semai porous, dan pengaturan kelembapan optimal untuk mencegah benih busuk atau kutilang.",
    level: "Pemula",
    readTime: "5 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1592417817098-8f3d69106093?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Dr. Ir. Suryanto, M.P.",
      role: "Pakar Pemuliaan Benih BeliBiji",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "24 Sep 2026",
    views: 1420,
    likes: 128,
    tags: ["Benih", "Persemaian", "Daya Kecambah", "Organik"],
    keyPoints: [
      "Perendaman benih dengan air hangat suam kuku memecah dormansi biji.",
      "Gunakan media semai campuran cocopeat, kompos matang, dan arang sekam (1:1:1).",
      "Pencahayaan matahari pagi cukup penting agar bibit tidak mengalami etiolasi (kutilang).",
      "Penyiraman dengan sprayer halus menjaga benih tidak tergeser dari lubang tanam."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Seleksi Benih Tenggelam",
        description: "Rendam biji dalam air bersuhu 40-45°C selama 15-30 menit. Buang biji yang mengapung dan ambil yang tenggelam karena bernutrisi padat."
      },
      {
        stepNumber: 2,
        title: "Persiapan Media Semai Bersih",
        description: "Campurkan tanah gembur, arang sekam, dan kompos halus. Pastikan media lembap namun tidak becek."
      },
      {
        stepNumber: 3,
        title: "Penanaman di Tray Semai",
        description: "Buat lubang sedalam 0.5-1 cm. Letakkan 1-2 benih per lubang, tutup tipis dengan media."
      },
      {
        stepNumber: 4,
        title: "Perawatan Hingga 4 Daun Sejati",
        description: "Kenalkan sinar matahari bertahap sejak kecambah muncul, siram tipis pagi dan sore."
      }
    ],
    content: `Keberhasilan budidaya pertanian hingga panen 70% ditentukan oleh kualitas bibit pada fase persemaian. Benih yang berkecambah sehat, kokoh, dan berakar lebat akan lebih tahan terhadap serangan hama dan stres lingkungan di lahan utama.

### Mengapa Perlakuan Benih Sangat Penting?
Benih tanaman seringkali memiliki masa dormansi alami. Tanpa pemecahan dormansi yang tepat, benih bisa membusuk sebelum sempat berkecambah. Perendaman air hangat mengaktifkan enzim giberelin yang menstimulasi embrio untuk memecah kulit biji.

### Kunci Sukses Media Semai
Hindari tanah padat liat karena akan menghambat pernapasan akar halus bibit. Komposisi ideal adalah 1 bagian cocopeat (menjaga air), 1 bagian arang sekam (aerasi), dan 1 bagian kompos terfermentasi sempurna.`
  },
  {
    id: "edu-2",
    slug: "sistem-hidroponik-nft-dan-dft-untuk-pemula",
    title: "Mengenal Sistem Hidroponik NFT vs DFT untuk Sayuran Daun",
    category: "Hidroponik",
    categorySlug: "hidroponik",
    summary: "Bandingkan kelebihan dan kekurangan teknik Nutrient Film Technique (NFT) dan Deep Flow Technique (DFT) untuk selada, pakcoy, dan kailan.",
    level: "Menengah",
    readTime: "7 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Agus Pratama, S.P.",
      role: "Praktisi Urban Farming",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "22 Sep 2026",
    views: 2150,
    likes: 194,
    tags: ["Hidroponik", "NFT", "DFT", "Urban Farming", "Sayuran Daun"],
    keyPoints: [
      "NFT mengalirkan lapisan nutrisi sangat tipis (1-2 mm) sehingga pasokan oksigen akar maksimal.",
      "DFT menyisakan genangan nutrisi setinggi 2-4 cm di pipa, aman saat listrik padam.",
      "Kontrol ppm larutan AB Mix pada kisaran 800 - 1200 ppm tergantung fase tanaman.",
      "Jaga suhu air tandon di bawah 28°C untuk mencegah penyakit busuk akar (pythium)."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pemilihan Desain Talang & Pipa",
        description: "Gunakan talang trapesium food-grade untuk NFT, atau pipa PVC berpenampang datar dengan kemiringan 1-2%."
      },
      {
        stepNumber: 2,
        title: "Kalibrasi Pompa & Tandon Nutrisi",
        description: "Atur debit aliran air sekitar 1 - 2 liter per menit per baris pipa agar nutrisi merata."
      },
      {
        stepNumber: 3,
        title: "Pemberian Nutrisi AB Mix",
        description: "Larutkan pekatan A dan B secara terpisah, ukur EC meter berkisar 1.4 - 1.8 mS/cm."
      }
    ],
    content: `Pertanian perkotaan dan hidroponik semakin digemari karena hemat lahan, hemat air hingga 90%, dan menghasilkan sayuran bersih tanpa pestisida kimia berlebih.

Dua teknik paling populer untuk sayuran berumur genjah adalah NFT dan DFT. Jika di daerah Anda sering terjadi pemadaman listrik, DFT lebih disarankan karena memiliki cadangan nutrisi tergenang. Namun jika Anda mencari pertumbuhan paling cepat dengan aerasi akar maksimal, NFT adalah juaranya.`
  },
  {
    id: "edu-3",
    slug: "cara-membuat-pupuk-organik-cair-poc-dari-limbah-dapur",
    title: "Cara Mudah Membuat Pupuk Organik Cair (POC) Kaya Kalium & Nitrogen",
    category: "Pupuk & Kompos",
    categorySlug: "pupuk-nutrisi",
    summary: "Manfaatkan kulit pisang, cangkang telur, dan sisa sayuran menjadi pupuk cair super organik yang merangsang bunga dan buah lebat.",
    level: "Pemula",
    readTime: "4 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Siti Rahmawati",
      role: "Spesialis Pertanian Organik",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "19 Sep 2026",
    views: 3410,
    likes: 312,
    tags: ["POC", "Pupuk Alami", "Zero Waste", "Nutrisi Tanaman"],
    keyPoints: [
      "Kulit pisang sangat kaya Kalium (K) yang memperkuat batang dan membesarkan buah.",
      "Cangkang telur kaya Kalsium (Ca) mencegah blossom end rot pada tomat dan cabai.",
      "Gunakan bioaktivator seperti EM4 dan tetes tebu / gula merah untuk mempercepat fermentasi anaerob.",
      "Aplikasi semprot daun diencerkan dengan rasio 1:100 hingga 1:50."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pencacahan Bahan Organik",
        description: "Cacah halus kulit pisang, daun hijau, dan cuci cangkang telur hingga bersih dari putih telur."
      },
      {
        stepNumber: 2,
        title: "Pembuatan Larutan Dekomposer",
        description: "Campurkan 1 liter air cucian beras, 10 ml EM4, dan 1 sendok makan gula aren."
      },
      {
        stepNumber: 3,
        title: "Fermentasi Tertutup 14 Hari",
        description: "Masukkan seluruh bahan ke botol tertutup, pasang selang aerasi untuk membuang gas fermentasi."
      }
    ],
    content: `Biaya pupuk kimia yang terus fluktuatif mendorong para petani cerdas untuk mandiri pupuk. Pupuk Organik Cair (POC) hasil fermentasi bahan lokal terbukti menyuburkan tanah dengan mengaktifkan mikrobioma tanah yang bersimbiosis dengan perakaran tanaman.`
  },
  {
    id: "edu-4",
    slug: "manajemen-hama-terpadu-cabai-tanpa-pestisida-beracun",
    title: "Strategi Pengendalian Hama Kutu Kebul & Thrips pada Tanaman Cabai",
    category: "Hama & Penyakit",
    categorySlug: "hama-penyakit",
    summary: "Cegah penyakit daun keriting kuning (virus gemini) dengan teknik perangkap kuning, pestisida nabati mimba, dan tanaman border pelindung.",
    level: "Menengah",
    readTime: "6 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Bambang Wijaya, M.Si.",
      role: "Entomolog Pertanian",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "16 Sep 2026",
    views: 1890,
    likes: 165,
    tags: ["Cabai", "Hama Thrips", "Kutu Kebul", "Pestisida Nabati"],
    keyPoints: [
      "Kutu kebul dan thrips merupakan vektor utama penular virus gemini pada tanaman solanaceae.",
      "Perangkap likat kuning (yellow sticky trap) efektif memonitor dan menekan populasi serangga dewasa.",
      "Pestisida nabati ekstrak daun mimba dan bawang putih bekerja sebagai repellent alami.",
      "Tanam jagung atau tagetes (marigold) di sekeliling bedengan sebagai barier biologis."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pemasangan Yellow Trap",
        description: "Pasang perangkap warna kuning setinggi 20-30 cm di atas tajuk tanaman sedini mungkin."
      },
      {
        stepNumber: 2,
        title: "Penyemprotan Pagi / Sore Hari",
        description: "Aplikasi pestisida nabati di bawah permukaan daun tempat koloni kutu bersarang."
      },
      {
        stepNumber: 3,
        title: "Sanitasi Gulma Inang",
        description: "Bersihkan gulma babadotan dan ciplukan di sekitar kebun yang menjadi inang alternatif hama."
      }
    ],
    content: `Cabai adalah salah satu komoditas bernilai tinggi di Indonesia, namun memiliki tantangan besar terhadap serangan hama hisap. Pengendalian secara ramah lingkungan menjaga mutu buah cabai tetap aman dikonsumsi dan bebas residu kimia berbahaya.`
  },
  {
    id: "edu-5",
    slug: "teknik-budidaya-padi-salibu-hemat-bibit-dan-waktu",
    title: "Metode Padi Salibu: Panen Berkali-Kali dari Satu Kali Tanam Benih",
    category: "Padi & Palawija",
    categorySlug: "padi-palawija",
    summary: "Pelajari inovasi teknik salibu di mana batang sisa panen dipotong rata untuk menumbuhkan tunas anakan baru tanpa perlu olah tanah ulang.",
    level: "Mahir",
    readTime: "8 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Dr. Ir. Suryanto, M.P.",
      role: "Pakar Pemuliaan Benih BeliBiji",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "12 Sep 2026",
    views: 2980,
    likes: 275,
    tags: ["Padi", "Salibu", "Hemat Biaya", "Ketahanan Pangan"],
    keyPoints: [
      "Menghemat biaya benih dan pengolahan lahan hingga 50-60%.",
      "Waktu panen siklus berikutnya 15-20 hari lebih singkat dibandingkan tanam pindah.",
      "Pemotongan batang sisa panen harus menggunakan mesin potong tajam setinggi 3-5 cm dari tanah.",
      "Manajemen air macak-macak pada fase awal tunas baru salibu sangat krusial."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Panen Padi Utama Tepat Waktu",
        description: "Panen saat bulir matang optimal dan pastikan batang tanaman utama tidak terkoyak."
      },
      {
        stepNumber: 2,
        title: "Pemotongan Salibu (Hari 7-10 Setelah Panen)",
        description: "Potong jerami setinggi 3-5 cm dari permukaan tanah dengan pisau pemotong rumput sangat tajam."
      },
      {
        stepNumber: 3,
        title: "Aplikasi Pemupukan Awal & Air",
        description: "Berikan pupuk hayati dan jaga kondisi tanah tetap lembap macak-macak agar anakan tunas terstimulasi."
      }
    ],
    content: `Teknologi Padi Salibu menjadi salah satu terobosan terbaik dalam efisiensi produksi beras nasional. Petani tidak perlu lagi membeli bibit baru, membajak sawah, dan mencabut semaian bibit untuk musim tanam kedua.`
  },
  {
    id: "edu-6",
    slug: "menghitung-harga-pokok-produksi-hpp-hasil-tani",
    title: "Panduan Menghitung HPP & Strategi Pemasaran Langsung ke Konsumen",
    category: "Bisnis & Pasar",
    categorySlug: "bisnis-tani",
    summary: "Kalkulasi modal benih, pupuk, tenaga kerja, serta susut pascapanen agar petani mendapatkan margin keuntungan sehat dan berdaya tawar tinggi.",
    level: "Menengah",
    readTime: "5 mnt baca",
    imageUrl: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80",
    author: {
      name: "Indra Kusuma, M.B.A.",
      role: "Konsultan Agribisnis BeliBiji",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80"
    },
    publishedAt: "08 Sep 2026",
    views: 1640,
    likes: 142,
    tags: ["Bisnis Tani", "HPP", "Marketplace", "Margin Keuntungan"],
    keyPoints: [
      "Pisahkan biaya tetap (sewa lahan, alat tanam) dan biaya variabel (benih, pupuk, upah buruh).",
      "Faktorkan risiko penyusutan susut bobot panen 5-10% saat pengiriman.",
      "Manfaatkan platform online seperti BeliBiji untuk memotong rantai tengkulak yang panjang.",
      "Kemasan higienis dan labeling varietas benih dapat mendongkrak harga jual hingga 30%."
    ],
    steps: [
      {
        stepNumber: 1,
        title: "Pencatatan Rinci Arus Kas",
        description: "Catat setiap pengeluaran sekecil apapun sejak pembelian benih hingga kemasan panen."
      },
      {
        stepNumber: 2,
        title: "Penetapan Margin Wajar",
        description: "Tambahkan target profit 25-40% di atas HPP untuk cadangan modal musim berikutnya."
      },
      {
        stepNumber: 3,
        title: "Digital Marketing & Branding Produk",
        description: "Foto produk hasil panen berkualitas, cantumkan spesifikasi varietas dan metode tanam."
      }
    ],
    content: `Petani hebat bukan hanya mahir menanam di sawah, tetapi juga pandai mengelola hitungan bisnis. Dengan menghitung HPP secara presisi, petani dapat menentukan harga jual yang adil dan menguntungkan tanpa dipermainkan tengkulak.`
  }
];
