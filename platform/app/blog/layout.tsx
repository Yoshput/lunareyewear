import type { Metadata } from 'next';
import SiteFooter from '@/components/ui/SiteFooter';

export const metadata: Metadata = {
  title: 'Blog Kacamata dan Tips Kesehatan Mata',
  description: 'Panduan lengkap perawatan mata, biaya ganti lensa kacamata, cara merawat softlens untuk pemula, trik memilih frame sesuai bentuk wajah, dan rekomendasi kacamata minus dari tim ahli Lunar Eyewear.',
  keywords: [
    'blog kacamata',
    'biaya ganti lensa kacamata',
    'tips memilih frame kacamata',
    'cara merawat softlens',
    'kacamata minus tegal',
    'rekomendasi optik tegal',
    'perbedaan lensa blueray dan photochromic',
    'cara baca resep kacamata',
    'edukasi kesehatan mata',
  ],
  openGraph: {
    title: 'Blog Kacamata dan Tips Kesehatan Mata | Lunar Eyewear',
    description: 'Tips perawatan mata, cara pilih frame kacamata, tren frame 2026, dan edukasi softlens dari tim ahli Lunar Eyewear.',
    url: 'https://lunareyewear.com/blog',
    siteName: 'Lunar Eyewear',
    images: [
      {
        url: '/hero-bg.jpg',
        width: 1280,
        height: 853,
        alt: 'Blog Lunar Eyewear - Tips Kacamata dan Kesehatan Mata',
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
  alternates: { canonical: 'https://lunareyewear.com/blog' },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": "https://lunareyewear.com/blog#breadcrumb",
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
        name: "Blog Kacamata",
        item: "https://lunareyewear.com/blog",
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
