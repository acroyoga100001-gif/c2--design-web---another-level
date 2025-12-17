import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | Another Level',
  description: 'Get in touch with Another Level. We\'re here to answer your questions about our transformative events, workshops, and services. Connect with us today.',
  openGraph: {
    title: 'Contact Us | Another Level',
    description: 'Get in touch with Another Level. We\'re here to answer your questions.',
    type: 'website',
    url: 'https://anotherlevel.no/contact',
  },
  twitter: {
    card: 'summary',
    title: 'Contact Us | Another Level',
    description: 'Get in touch with Another Level.',
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
