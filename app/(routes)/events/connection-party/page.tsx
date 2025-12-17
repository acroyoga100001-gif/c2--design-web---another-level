import type { Metadata } from 'next';
import { ConnectionPartyIVPage } from '@/views/EventsPages';

export const metadata: Metadata = {
  title: 'Connection Party IV | Another Level',
  description: 'Cacao, Connection & Movement. Let\'s enjoy and feel warmer with connected hearts.',
  openGraph: {
    title: 'Connection Party IV | Another Level',
    description: 'Cacao, Connection & Movement. Let\'s enjoy and feel warmer with connected hearts.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Connection Party IV | Another Level',
    description: 'Cacao, Connection & Movement. Let\'s enjoy and feel warmer with connected hearts.',
  },
};

export default function ConnectionParty() {
  return <ConnectionPartyIVPage />;
}

