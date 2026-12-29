import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Download Foto Photobooth",
  description:
    "Download hasil foto strip dan animasi GIF AR Photobooth Lunar Eyewear langsung ke galeri ponselmu. Simpan momen seru dan bagikan ke Instagram.",
  alternates: {
    canonical: "https://lunareyewear.com/download",
  },
  openGraph: {
    title: "Download Foto Photobooth | Lunar Eyewear",
    description:
      "Simpan dan bagikan foto strip AR Photobooth kamu dari Lunar Eyewear Tegal.",
    url: "https://lunareyewear.com/download",
    images: [
      {
        url: "/brand/lunar-logo.png",
        width: 800,
        height: 800,
        alt: "Download Foto Photobooth Lunar Eyewear",
      },
    ],
  },
};

export default function DownloadLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
