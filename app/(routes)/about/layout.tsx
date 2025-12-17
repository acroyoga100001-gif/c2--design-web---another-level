import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | Another Level',
  description: 'Learn about our story and mission to create transformative events and connections. Discover the team behind Another Level and our commitment to radical transformation.',
  openGraph: {
    title: 'About Us | Another Level',
    description: 'Learn about our story and mission to create transformative events and connections.',
    type: 'website',
    url: 'https://anotherlevel.no/about',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Us | Another Level',
    description: 'Learn about our story and mission to create transformative events and connections.',
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
