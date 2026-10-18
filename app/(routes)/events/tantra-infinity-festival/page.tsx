import type { Metadata } from 'next';
import { TantraInfinityFestivalPage } from '@/views/EventsPages';

export const metadata: Metadata = {
  title: 'Tantra Infinity Festival | Another Level',
  description: 'A portal to your most authentic essence. This time, we\'ll have outdoors activities together. Let\'s make it unforgettable.',
  openGraph: {
    title: 'Tantra Infinity Festival | Another Level',
    description: 'A portal to your most authentic essence. This time, we\'ll have outdoors activities together.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tantra Infinity Festival | Another Level',
    description: 'A portal to your most authentic essence.',
  },
};

export default function TantraInfinityFestival() {
  return <TantraInfinityFestivalPage />;
}








