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
    src: "/images/store/IMG_8804.webp",
    caption: "Inside Lunar",
    alt: "Lunar interior with illuminated eyewear displays and blue feature wall",
  },
  {
    src: "/images/store/IMG_1715.webp",
    caption: "Room for a new perspective",
    alt: "A wide view inside the Lunar Eyewear Tegal boutique",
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
