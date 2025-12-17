import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Our Vision | Another Level',
  description: 'Discover our vision for creating spaces of radical transformation. We blend ancient wisdom with modern psychology to foster deep connection, emotional resilience, and shared joy.',
  openGraph: {
    title: 'Our Vision | Another Level',
    description: 'Discover our vision for creating spaces of radical transformation.',
    type: 'website',
    url: 'https://anotherlevel.no/vision',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Vision | Another Level',
    description: 'Discover our vision for creating spaces of radical transformation.',
  },
};

export default function VisionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
