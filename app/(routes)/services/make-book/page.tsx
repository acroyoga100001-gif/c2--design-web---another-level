import type { Metadata } from 'next';
import { MakeBookPage } from '@/views/ServicesPages';
import { SERVICE_DETAILS } from '@/constants';

export const metadata: Metadata = {
  title: `${SERVICE_DETAILS.makeBook.title} | Another Level`,
  description: SERVICE_DETAILS.makeBook.description,
  openGraph: {
    title: `${SERVICE_DETAILS.makeBook.title} | Another Level`,
    description: SERVICE_DETAILS.makeBook.description,
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: `${SERVICE_DETAILS.makeBook.title} | Another Level`,
    description: SERVICE_DETAILS.makeBook.description,
  },
};

export default function MakeBookServicePage() {
  return <MakeBookPage />;
}





