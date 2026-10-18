import type { Metadata } from 'next';
import Vision from '@/components/Vision';

export const metadata: Metadata = {
  title: 'Our Vision | Another Level',
  description: 'Discover our vision for creating transformative experiences and building authentic connections through events, workshops, and wellness services.',
  openGraph: {
    title: 'Our Vision | Another Level',
    description: 'Discover our vision for creating transformative experiences and building authentic connections.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Our Vision | Another Level',
    description: 'Discover our vision for creating transformative experiences and building authentic connections.',
  },
};

export default function VisionPage() {
  return <Vision />;
}









