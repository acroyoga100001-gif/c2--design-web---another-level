import type { Metadata } from 'next';
import { SixQualityFestivalPage } from '@/views/EventsPages';

export const metadata: Metadata = {
  title: '6Quality Festival | Another Level',
  description: 'This is not a festival for intercourse, but the course you\'ll take will make you embrace a beautiful and enriching sexuality.',
  openGraph: {
    title: '6Quality Festival | Another Level',
    description: 'This is not a festival for intercourse, but the course you\'ll take will make you embrace a beautiful and enriching sexuality.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '6Quality Festival | Another Level',
    description: 'This is not a festival for intercourse, but the course you\'ll take will make you embrace a beautiful and enriching sexuality.',
  },
};

export default function SixQualityFestival() {
  return <SixQualityFestivalPage />;
}








