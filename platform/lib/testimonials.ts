export type Testimonial = {
  id: string;
  name: string;
  avatar?: string;
  rating: number;
  date: string;
  isoDate?: string;
  text: string;
  branch: "Tegal";
  source: "google";
  badge?: string;
  meta?: string;
};

export const GOOGLE_REVIEWS_URL =
  "https://www.google.com/search?q=lunar+eyewear+tegal+ulasan&cid=16283398015468883079";

/**
 * Verified customer reviews from Lunar Eyewear Tegal Google Business Profile.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    id: "lunar-tgl-1",
    name: "Shaniya Maulidy",
    rating: 5,
    date: "3 bulan lalu",
    text: "Recomended optik seKota Tegal yg worth the price, worth it to buy! Tempatnya kece, pilihan model frame kacamata & lensa yg up to date, sedia softlens & multipurpose water juga, ber-AC, ada musiknya, ruangannya terang, ada ruangan khusus jendela bulat yg buat cek rabun/cyl mata (gratis). Payment bisa QR, karyawannya ramah, aman, gratis parkir. Sukses selalu Lunar Eyewear.",
    branch: "Tegal",
    source: "google",
    badge: "Local Guide",
    meta: "Local Guide · 6 ulasan · 21 foto",
  },
  {
    id: "lunar-tgl-2",
    name: "Dian setia asih",
    rating: 5,
    date: "3 bulan lalu",
    text: "Tempatnya bagus banget, aesthetic! Pelayanannya juga bagus, ramah-ramah kakaknya. Pilihan frame kacamatanya juga lengkap. Best lah pokoknya.",
    branch: "Tegal",
    source: "google",
    meta: "1 ulasan · 5 foto",
  },
  {
    id: "lunar-tgl-3",
    name: "talitha",
    rating: 5,
    date: "sebulan lalu",
    text: "Pelayanannya ramah banget, pilihan framenya juga banyak poll. Karena waktu itu aku datangnya udah sore dan rumah lumayan jauh, akhirnya kacamatanya dikirim pakai ekspedisi. Packingnya aman dan barang sampai dengan baik.",
    branch: "Tegal",
    source: "google",
    meta: "2 ulasan · 3 foto",
  },
  {
    id: "lunar-tgl-4",
    name: "Galeri Arina 06",
    rating: 5,
    date: "5 bulan lalu",
    text: "Tempatnya nyaman, bersih dan framenya banyak banget pilihannya. Modis-modis banget, ngga nyesel beli frame di sini, pelayanannya juga oke.",
    branch: "Tegal",
    source: "google",
    meta: "1 ulasan · 4 foto",
  },
  {
    id: "lunar-tgl-5",
    name: "Aniq Fitriyah",
    rating: 5,
    date: "5 bulan lalu",
    text: "Pelayanannya bagus, ramah orangnya, tempatnya bersih rapi, harganya juga murah-murah, pilihan framenya lumayan banyak dengan warna yang manis-manis, dan bisa langsung jadi.",
    branch: "Tegal",
    source: "google",
    meta: "1 ulasan · 2 foto",
  },
  {
    id: "lunar-tgl-6",
    name: "Tasya Azzahra",
    rating: 5,
    date: "sebulan lalu",
    text: "Pelayanannya ramah, bebas milih-milih frame sesuka hati, tempatnya bersih nyaman banget, kualitas lensanya bagus.",
    branch: "Tegal",
    source: "google",
    meta: "1 ulasan · 2 foto",
  },
  {
    id: "lunar-tgl-7",
    name: "Elli Nur Meilani",
    rating: 5,
    date: "4 bulan lalu",
    text: "Rekomen banget! Kacamatanya lucu, modelnya cakep, dipakai juga nyaman. Pas banget lagi di muka, auto nambah pede. Worth it banget sih.",
    branch: "Tegal",
    source: "google",
    meta: "2 ulasan · 5 foto",
  },
];
