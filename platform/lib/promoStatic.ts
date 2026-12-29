export interface StaticPromoItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  description: string;
  category: "daily" | "weekly" | "monthly" | "special";
  status: "published";
  startAt: string;
  endAt: string;
  heroImageUrl: string;
  heroImageAlt: string;
  galleryImages: string[];
  detailLayout: "image-left";
  collageLayout: "grid-2";
  termsAndConditions: string;
  showOnHomepage: boolean;
  showInPopup: boolean;
  popupPriority: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  seoTitle?: string;
  seoDescription?: string;
}

export const STATIC_PROMOS: StaticPromoItem[] = [
  {
    id: "lunar-undian-akhir-tahun-2026",
    slug: "undian-akhir-tahun",
    title: "Undian Akhir Tahun Lunar",
    subtitle: "Kejutan Akhir Tahun · Periode 1 November - 31 Desember 2026",
    excerpt:
      "Kesempatan memenangkan blender, kipas angin, rice cooker, setrika, voucher kacamata Rp 250.000, serta 5 hadiah lensa senilai Rp 5.740.000.",
    description:
      "Ramaikan momen akhir tahun bersama Lunar Eyewear! Setiap transaksi yang memenuhi syarat selama periode 1 November - 31 Desember 2026 berkesempatan mengikuti Undian Akhir Tahun dengan hadiah elektronik rumah tangga, voucher kacamata Rp 250.000, hingga 5 hadiah lensa senilai total Rp 5.740.000.",
    category: "special",
    status: "published",
    startAt: "2026-11-01T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/undian-akhir-tahun.webp",
    heroImageAlt: "Poster Undian Akhir Tahun Lunar Eyewear",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Berlaku 1 November - 31 Desember 2026.\nSyarat dan ketentuan berlaku.\nGambar hadiah hanya untuk ilustrasi.\nHubungi CS Lunar Eyewear via WhatsApp untuk informasi kupon & mekanisme pengundian.",
    showOnHomepage: true,
    showInPopup: true,
    popupPriority: 100,
    sortOrder: 1,
    createdAt: "2026-11-01T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
  {
    id: "lunar-clearance-50-2026",
    slug: "clearance-sale-50",
    title: "Clearance Sale - Diskon 50% Frame",
    subtitle: "Diskon 50% Frame Pilihan + Diskon Pembelian Lensa",
    excerpt: "Berlaku 28 - 31 Desember 2026. Syarat dan ketentuan berlaku.",
    description:
      "Promo Clearance Sale spesial akhir tahun dari Lunar Eyewear! Nikmati potongan harga 50% untuk frame pilihan ditambah diskon spesial pembelian lensa selama periode 28 - 31 Desember 2026.",
    category: "daily",
    status: "published",
    startAt: "2026-12-28T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/clearance-sale-50.webp",
    heroImageAlt: "Poster Clearance Sale Diskon 50% Frame Lunar Eyewear",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Berlaku 28 - 31 Desember 2026.\nBerlaku untuk frame pilihan yang termasuk dalam program clearance.\nTambahan diskon pembelian lensa sesuai ketentuan toko.\nSyarat dan ketentuan berlaku.",
    showOnHomepage: true,
    showInPopup: false,
    popupPriority: 0,
    sortOrder: 2,
    createdAt: "2026-12-28T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
  {
    id: "lunar-mahasiswa-30-2026",
    slug: "promo-mahasiswa-pelajar-30",
    title: "Promo Spesial Mahasiswa & Pelajar",
    subtitle: "Diskon 30% · Potongan Hingga Label Harga Hijau Tua",
    excerpt: "Promo berlaku selama poster masih ada. Syarat dan ketentuan berlaku.",
    description:
      "Kabar baik untuk pelajar dan mahasiswa! Dapatkan diskon hingga 30% (label harga hijau tua) di Lunar Eyewear untuk tampil jernih dan stylish saat belajar maupun beraktivitas di kampus.",
    category: "special",
    status: "published",
    startAt: "2026-12-01T00:00:00+07:00",
    endAt: "2027-03-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/promo-mahasiswa-30.webp",
    heroImageAlt: "Poster Promo Spesial Mahasiswa dan Pelajar Diskon 30% Lunar Eyewear",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Khusus mahasiswa dan pelajar (tunjukkan kartu pelajar/KTM aktif bila diminta).\nPotongan hingga label harga hijau tua.\nBerlaku selama poster promo masih tersedia.\nSyarat dan ketentuan berlaku.",
    showOnHomepage: true,
    showInPopup: false,
    popupPriority: 0,
    sortOrder: 3,
    createdAt: "2026-12-01T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
  {
    id: "lunar-essential-visculo-2026",
    slug: "promo-essential-visculo-desember",
    title: "Potongan Harga Lensa Hingga Rp 800.000",
    subtitle: "Free Upgrade Lensa Photocromic & Bluecromic · Desember 2026",
    excerpt: "Promo lensa Essential & Visculo selama bulan Desember 2026.",
    description:
      "Upgrade kenyamanan penglihatanmu selama bulan Desember 2026 di Lunar Eyewear! Dapatkan potongan harga lensa hingga Rp 800.000 sekaligus Free Upgrade ke lensa Photocromic & Bluecromic untuk seri Essential dan Visculo.",
    category: "monthly",
    status: "published",
    startAt: "2026-12-01T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/promo-essential-visculo.webp",
    heroImageAlt: "Poster Promo Potongan Harga Lensa Hingga 800 Ribu Lunar Eyewear",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Berlaku selama bulan Desember 2026.\nPotongan hingga Rp 800.000 sesuai jenis dan ukuran lensa.\nFree Upgrade Lensa Photocromic & Bluecromic mengikuti syarat promo.\nHubungi CS Lunar Eyewear untuk cek estimasi harga sesuai resep mata.",
    showOnHomepage: true,
    showInPopup: false,
    popupPriority: 0,
    sortOrder: 4,
    createdAt: "2026-12-01T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
  {
    id: "lunar-hoya-visupro-rx3-2026",
    slug: "promo-hoya-visupro-rx3",
    title: "Promo Hoya VisuPro RX3 - Potongan Rp 1.000.000",
    subtitle: "Untuk Semua Lensa Progresif dan VisuPro Series RX3",
    excerpt: "Solusi nyaman mata cepat lelah & gadget di usia produktif.",
    description:
      "Mata cepat lelah dan layar gadget harus dijauhkan saat membaca? Manfaatkan spesial potongan harga Rp 1.000.000 untuk semua Lensa Progresif dan Hoya VisuPro Series RX3 di Lunar Eyewear selama Desember 2026.",
    category: "monthly",
    status: "published",
    startAt: "2026-12-01T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/promo-hoya-visupro-rx3.webp",
    heroImageAlt: "Poster Promo Lunar x Hoya VisuPro RX3 Potongan 1 Juta",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Berlaku untuk semua Lensa Progresif dan VisuPro Series RX3 dari Hoya.\nPotongan harga Rp 1.000.000 sesuai ketentuan program resmi.\nDisarankan melakukan pemeriksaan mata lengkap di Lunar Eyewear.\nSyarat dan ketentuan berlaku.",
    showOnHomepage: true,
    showInPopup: false,
    popupPriority: 0,
    sortOrder: 5,
    createdAt: "2026-12-01T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
  {
    id: "lunar-antifog-desember-2026",
    slug: "promo-antifog-desember",
    title: "Promo Antifog Desember",
    subtitle: "Bebas Embun & Tetap Jernih Sepanjang Hari",
    excerpt: "Penawaran spesial lensa antifog selama bulan Desember 2026.",
    description:
      "Lensa berembun saat hujan, makan panas, atau berpindah ruangan ber-AC? Dapatkan penawaran spesial lensa antifog selama bulan Desember 2026 di Lunar Eyewear. Chat CS kami untuk cek ketersediaan ukuran minus/silinder.",
    category: "monthly",
    status: "published",
    startAt: "2026-12-01T00:00:00+07:00",
    endAt: "2026-12-31T23:59:59+07:00",
    heroImageUrl: "/images/promos/promo-antifog-desember.mp4",
    heroImageAlt: "Video Promo Antifog Desember Lunar Eyewear",
    galleryImages: [],
    detailLayout: "image-left",
    collageLayout: "grid-2",
    termsAndConditions:
      "Berlaku selama bulan Desember 2026.\nKetersediaan ukuran lensa menyesuaikan stok.\nSyarat dan ketentuan berlaku.",
    showOnHomepage: true,
    showInPopup: false,
    popupPriority: 0,
    sortOrder: 6,
    createdAt: "2026-12-01T00:00:00+07:00",
    updatedAt: "2026-12-29T00:00:00+07:00",
    createdBy: "Lunar Eyewear",
  },
];

export function getStaticPromoBySlug(slug: string): StaticPromoItem | null {
  return STATIC_PROMOS.find((p) => p.slug === slug) || null;
}
