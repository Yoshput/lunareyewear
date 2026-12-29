import type { Metadata } from 'next';
import SiteFooter from '@/components/ui/SiteFooter';

export const metadata: Metadata = {
  title: 'Katalog Kacamata Minus dan Lensa - Frame Pria dan Wanita',
  description: 'Temukan koleksi frame kacamata modern: titanium ultra ringan, cat-eye wanita, acetate pria, Korean style di Lunar Eyewear Tegal.',
  keywords: [
    'katalog kacamata',
    'kacamata minus tegal',
    'frame kacamata wanita',
    'frame kacamata pria',
    'biaya ganti lensa kacamata',
    'ganti lensa kacamata',
    'kacamata titanium',
    'kacamata cat eye',
    'rekomendasi optik tegal',
    'toko kacamata terdekat',
    'kacamata anti radiasi',
    'kacamata minus murah',
    'lunar eyewear katalog',
  ],
  openGraph: {
    title: 'Katalog Kacamata Minus dan Lensa | Lunar Eyewear',
    description: 'Koleksi frame kacamata estetik, titanium, cat-eye dan softlens di Lunar Eyewear Tegal. Coba virtual AR langsung di wajahmu!',
    url: 'https://lunareyewear.com/katalog',
    siteName: 'Lunar Eyewear',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Katalog Frame Kacamata Lunar Eyewear' }],
    locale: 'id_ID',
    type: 'website',
  },
  alternates: { canonical: 'https://lunareyewear.com/katalog' },
};

export default function KatalogLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": "https://lunareyewear.com/katalog#breadcrumb",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: "https://lunareyewear.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Katalog Kacamata",
        item: "https://lunareyewear.com/katalog",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
      <SiteFooter />
    </>
  );
}
