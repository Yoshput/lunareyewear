export const business = {
  name: "LUNAR EYEWEAR TEGAL",
  sinceId: "Sejak Februari 2025",
  sinceEn: "Since February 2025",
  address:
    "Jl. Werkudoro Ruko Langon Square No.2, Slerok, Kec. Tegal Tim., Kota Tegal, Jawa Tengah 52125",
  coordinates: "-6.8861174,109.1449208",
  plusCode: "447V+HX Slerok, Kota Tegal, Jawa Tengah",
  phone: "+62 852-5868-7315",
  maps: "https://www.google.com/maps?cid=16283398015468883079",
  directions:
    "https://www.google.com/maps/dir/?api=1&destination=-6.8861174%2C109.1449208",
  tamanPociMaps:
    "https://www.google.com/maps/search/?api=1&query=Taman+Poci+Kota+Tegal",
  tuguPociSlawiMaps:
    "https://www.google.com/maps/search/?api=1&query=Tugu+Poci+Slawi+Tegal",
};
export function whatsappUrl(message: string) {
  return `https://wa.me/6285258687315?text=${encodeURIComponent(message)}`;
}
export const storePhotos = [
  {
    src: "/images/atelier/store-wide.webp",
    caption: "Galeri utama Lunar",
    alt: "Tampilan lebar interior galeri Lunar Eyewear dengan meja island dan neon biru",
  },
  {
    src: "/images/atelier/store-island.webp",
    caption: "Meja island & cermin signature",
    alt: "Meja display island putih dengan cermin setengah bulan khas Lunar Eyewear",
  },
  {
    src: "/images/atelier/store-neon.webp",
    caption: "Signature neon Lunar Eyewear",
    alt: "Logo neon Lunar Eyewear pada dinding beton bernuansa biru langit",
  },
  {
    src: "/images/atelier/store-service.webp",
    caption: "Area layanan & konsultasi",
    alt: "Meja customer services dan kasir Lunar Eyewear yang terang dan ramah",
  },
  {
    src: "/images/store/IMG_6139.webp",
    caption: "Find our storefront",
    alt: "The front of Lunar Eyewear at Ruko Langon Square",
  },
  {
    src: "/images/store/IMG_6140.webp",
    caption: "Your way into Lunar",
    alt: "Lunar signage and entrance on Jalan Werkudoro",
  },
];
