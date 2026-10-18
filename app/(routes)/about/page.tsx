import type { Metadata } from 'next';
import EventPageWrapper from '@/components/EventPageWrapper';
import PageHeader from '@/components/PageHeader';
import { EDUARDO_IMG } from '@/constants';

export const metadata: Metadata = {
  title: 'About Us | Another Level',
  description: 'Learn about our story and mission to create transformative events and connections. Discover the team behind Another Level.',
  openGraph: {
    title: 'About Us | Another Level',
    description: 'Learn about our story and mission to create transformative events and connections.',
    type: 'website',
    images: [
      {
        url: EDUARDO_IMG,
        width: 1200,
        height: 630,
        alt: 'Another Level Team',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Another Level',
    description: 'Learn about our story and mission to create transformative events and connections.',
    images: [EDUARDO_IMG],
  },
};

export default function AboutPage() {
  return (
    <EventPageWrapper>
      <PageHeader title="ABOUT US" subtitle="Our Story" imagePrompt={EDUARDO_IMG} />
    </EventPageWrapper>
  );
}









