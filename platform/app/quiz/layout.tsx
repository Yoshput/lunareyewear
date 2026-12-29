import type { Metadata } from 'next';
import SiteFooter from '@/components/ui/SiteFooter';

export const metadata: Metadata = {
  title: 'Quiz dan Skrining Penglihatan Interaktif',
  description: 'Ikuti kuis edukasi kesehatan mata, tes skrining visual minus dan silinder (kipas astigmatisme dan duochrome), serta temukan karakter frame kacamata impianmu.',
  keywords: ['quiz lunar eyewear', 'tes silinder online', 'tes minus mata', 'skrining penglihatan mandiri', 'kuis frame kacamata', 'kuis kesehatan mata'],
  openGraph: {
    title: 'Quiz dan Skrining Penglihatan Interaktif | Lunar Eyewear',
    description: 'Asah wawasan dan periksa indikasi penglihatanmu lewat tes visual interaktif serta temukan frame kacamata yang cocok.',
    url: 'https://lunareyewear.com/quiz',
    siteName: 'Lunar Eyewear',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Quiz dan Skrining Penglihatan Lunar Eyewear' }],
    locale: 'id_ID',
    type: 'website',
  },
  alternates: { canonical: 'https://lunareyewear.com/quiz' },
};

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
    </>
  );
}
