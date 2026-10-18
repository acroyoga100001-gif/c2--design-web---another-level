import type { Metadata } from 'next';
import { ConnectionPartyIIIPage } from '@/views/EventsPages';

export const metadata: Metadata = {
  title: 'Connection Party III | Another Level',
  description: 'Everyone is welcome to join our incredible free party full of energy and fun! Dance, move, and vibe with bachata, yoga, and acroyoga!',
  openGraph: {
    title: 'Connection Party III | Another Level',
    description: 'Everyone is welcome to join our incredible free party full of energy and fun!',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Connection Party III | Another Level',
    description: 'Everyone is welcome to join our incredible free party full of energy and fun!',
  },
};

export default function ConnectionPartyIII() {
  return <ConnectionPartyIIIPage />;
}








