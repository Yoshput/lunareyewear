export type BlogCategory =
  | "edukasi-mata"
  | "tips-pilih-frame"
  | "perawatan-softlens"
  | "tren-gaya"
  | "info-cabang-promo";

export type BlogPost = {
  slug: string;
  title: string;
  category: BlogCategory;
  excerpt: string;
  coverImage: string;
  videoUrl?: string;
  content: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  readingTime: number;
  relatedCabang?: string;
};

function calculateReadingTime(content: string): number {
  const words = content
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  return Math.max(1, Math.ceil(words / 200));
}

const rawArticles: Omit<BlogPost, "readingTime">[] = [
  {
    slug: "kacamata-baru-malah-pusing-penyebab-dan-solusi",
    title: "Beli Kacamata Baru Malah Pusing? Ini Penyebab Adaptasi Visual dan Solusinya",
    category: "edukasi-mata",
    excerpt:
      "Mengapa kacamata baru kadang terasa sedikit asing pada hari pertama? Simak penjelasan proses adaptasi visual dan kapan Anda perlu cek ulang di Lunar Eyewear Tegal.",
    coverImage: "/images/store/IMG_8804.webp",
    author: "Tim Lunar Eyewear",
    publishedAt: "2026-10-06T09:00:00Z",
    updatedAt: "2026-10-06T09:00:00Z",
    relatedCabang: "Tegal",
    content: `
      <p>Saat mengganti kacamata dengan resep baru atau bentuk bingkai yang berbeda, mata dan otak memerlukan waktu singkat untuk beradaptasi. Perubahan kekuatan lensa, sudut kemiringan frame, hingga jarak lensa ke kornea dapat membuat persepsi ruang terasa berbeda di 3 sampai 7 hari pertama.</p>
      <h2>Tips Adaptasi Kacamata Baru</h2>
      <ul>
        <li><strong>Pakai secara rutin sejak pagi:</strong> Hindari terlalu sering berganti-ganti antara kacamata lama dan baru agar otot fokus mata lebih cepat menyesuaikan diri.</li>
        <li><strong>Periksa kenyamanan nosepad dan gagang:</strong> Posisi frame yang melorot dapat menggeser titik pusat optik lensa.</li>
        <li><strong>Kembali untuk penyetelan ulang bila perlu:</strong> Jika rasa tidak nyaman menetap lebih dari satu minggu, silakan kunjungi Lunar Eyewear Tegal di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal untuk pengecekan ulang.</li>
      </ul>
    `,
  },
  {
    slug: "panduan-memilih-frame-sesuai-bentuk-wajah",
    title: "Panduan Memilih Frame Kacamata Sesuai Bentuk Wajah & Gaya Harian",
    category: "tips-pilih-frame",
    excerpt:
      "Bingung memilih antara frame oval, cat-eye, kotak, atau aviator? Gunakan panduan proporsi wajah ini lalu uji langsung lewat Virtual Try-On Lunar Eyewear.",
    coverImage: "/images/store/IMG_1715.webp",
    author: "Tim Lunar Eyewear",
    publishedAt: "2026-10-12T09:00:00Z",
    updatedAt: "2026-10-12T09:00:00Z",
    relatedCabang: "Tegal",
    content: `
      <p>Kunci memilih bingkai kacamata yang proporsional adalah menyeimbangkan kontur alami wajah dengan garis bingkai. Anda juga dapat memanfaatkan fitur <strong>Virtual Try-On</strong> Lunar Eyewear untuk melihat tampilan frame secara langsung sebelum berkunjung ke toko.</p>
      <h2>Rekomendasi Singkat Berdasarkan Bentuk Wajah</h2>
      <ul>
        <li><strong>Wajah Bulat:</strong> Frame kotak, semi-kotak, atau cat-eye membantu memberi definisi sudut dan kesan wajah lebih panjang.</li>
        <li><strong>Wajah Kotak:</strong> Siluet oval atau bundar dengan tepi lembut menyeimbangkan garis rahang yang tegas.</li>
        <li><strong>Wajah Oval:</strong> Fleksibel untuk hampir semua gaya, mulai dari titanium minimalis hingga acetate tegas.</li>
        <li><strong>Wajah Hati:</strong> Frame ringan berbingkai tipis atau aviator menyeimbangkan proporsi dahi dan dagu.</li>
      </ul>
    `,
  },
  {
    slug: "panduan-memilih-lensa-harian-lunar-eyewear",
    title: "Mengenal Pilihan Lensa Harian: Blueray, Photochromic, dan Bluechromic",
    category: "edukasi-mata",
    excerpt:
      "Sering bekerja di depan layar sekaligus beraktivitas di luar ruangan di Tegal? Kenali perbedaan lensa anti-radiasi, photochromic, dan bluechromic sebelum memesan.",
    coverImage: "/images/store/IMG_6139.webp",
    author: "Tim Lunar Eyewear",
    publishedAt: "2026-10-18T09:00:00Z",
    updatedAt: "2026-10-18T09:00:00Z",
    relatedCabang: "Tegal",
    content: `
      <p>Memilih jenis lensa yang tepat sama pentingnya dengan memilih bingkai. Aktivitas harian seperti menatap layar laptop berjam-jam atau berkendara di bawah terik matahari membutuhkan lapisan perlindungan lensa yang sesuai.</p>
      <ul>
        <li><strong>Lensa Blueray:</strong> Membantu menyaring sinar biru berenergi tinggi dari layar ponsel dan komputer.</li>
        <li><strong>Lensa Photochromic:</strong> Jernih di dalam ruangan dan menggelap otomatis saat terpapar sinar UV di luar ruangan.</li>
        <li><strong>Lensa Bluechromic:</strong> Menggabungkan kenyamanan perlindungan sinar biru dan adaptasi cahaya matahari dalam satu kacamata.</li>
      </ul>
      <p>Ingin konsultasi jenis lensa yang paling pas dengan resep Anda? Hubungi CS Lunar Eyewear Tegal di WhatsApp <strong>+62 852-5868-7315</strong>.</p>
    `,
  },
  {
    slug: "kunjungi-lunar-eyewear-tegal-langon-square",
    title: "Lunar Eyewear Tegal: Optik Aesthtetic & Termurah di Ruko Langon Square",
    category: "info-cabang-promo",
    excerpt:
      "Temukan lokasi toko resmi Lunar Eyewear di Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kota Tegal lengkap dengan layanan Virtual Try-On dan Photobooth.",
    coverImage: "/images/store/IMG_6140.webp",
    author: "Tim Lunar Eyewear",
    publishedAt: "2026-10-25T09:00:00Z",
    updatedAt: "2026-10-25T09:00:00Z",
    relatedCabang: "Tegal",
    content: `
      <p>Lunar Eyewear Tegal menghadirkan ruang optik yang bersih, modern, dan nyaman untuk memilih kacamata harian Anda, sesuai slogan kami: <strong>Optik Aesthtetic &amp; Termurah di Tegal</strong>.</p>
      <h2>Informasi Lokasi &amp; Kontak Resmi</h2>
      <ul>
        <li><strong>Alamat:</strong> Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125.</li>
        <li><strong>WhatsApp CS:</strong> +62 852-5868-7315 (konfirmasi jam operasional sebelum berkunjung).</li>
        <li><strong>Instagram:</strong> @lunareyewear.co</li>
      </ul>
      <p>Upgrade Mata Upgrade gaya - coba koleksi frame kami lewat fitur Virtual Try-On atau mampir langsung ke toko kami di Tegal.</p>
    `,
  },
];

export const BLOG_POSTS: BlogPost[] = rawArticles.map((article) => ({
  ...article,
  readingTime: calculateReadingTime(article.content),
}));
