import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Try-On Kacamata AR - Coba Kacamata Online Real-Time",
  description:
    "Pilih mode AR Try-On Kacamata atau AR Photobooth interaktif langsung dari kamera ponsel atau laptopmu di Lunar Eyewear Tegal.",
  alternates: {
    canonical: "https://lunareyewear.com/start",
  },
  openGraph: {
    title: "Try-On Kacamata AR | Lunar Eyewear",
    description:
      "Coba berbagai model kacamata trendi secara langsung di wajahmu dengan teknologi Augmented Reality real-time.",
    url: "https://lunareyewear.com/start",
    images: [
      {
        url: "/catalog-glasses.jpg",
        width: 1200,
        height: 630,
        alt: "Try On Kacamata AR Lunar Eyewear",
      },
    ],
  },
};

export default function StartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
