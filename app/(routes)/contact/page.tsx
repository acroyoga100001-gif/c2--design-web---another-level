import type { Metadata } from 'next';
import EventPageWrapper from '@/components/EventPageWrapper';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'Contact Us | Another Level',
  description: 'Get in touch with Another Level. Reach out for event inquiries, workshop bookings, or general questions about our transformative experiences.',
  openGraph: {
    title: 'Contact Us | Another Level',
    description: 'Get in touch with Another Level for event inquiries, workshop bookings, or general questions.',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Contact Us | Another Level',
    description: 'Get in touch with Another Level for event inquiries, workshop bookings, or general questions.',
  },
};

export default function ContactPage() {
  return (
    <EventPageWrapper>
      <PageHeader 
        title="CONTACT" 
        subtitle="Get in touch" 
        imagePrompt="[WEB_IMG: HERO | Contact us, phone, laptop, coffee, bright airy office]" 
      />
    </EventPageWrapper>
  );
}









