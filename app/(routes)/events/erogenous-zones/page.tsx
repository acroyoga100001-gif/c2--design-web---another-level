import type { Metadata } from 'next';
import { ErogenousZonesPage } from '@/views/EventsPages';

export const metadata: Metadata = {
  title: 'Erogenous Zones & LBB Massage | Another Level',
  description: 'This practice does not include intercourse or genital exploration. As a facilitator or an explorer, this teacher training module hands you to brush to create your own masterpiece in erotic massage.',
  openGraph: {
    title: 'Erogenous Zones & LBB Massage | Another Level',
    description: 'Teacher training module for erotic massage and bodywork.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Erogenous Zones & LBB Massage | Another Level',
    description: 'Teacher training module for erotic massage and bodywork.',
  },
};

export default function ErogenousZones() {
  return <ErogenousZonesPage />;
}








