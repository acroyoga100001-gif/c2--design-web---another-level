import type { Metadata } from 'next';
import { EmotionalStrengthPage } from '@/views/EventsPages';
import { EVENTS } from '@/constants';

const event = EVENTS.find(e => e.id === '2');

export const metadata: Metadata = {
  title: event ? `${event.title} | Another Level` : 'Emotional Strength | Another Level',
  description: event?.subtitle || event?.description || 'Join us for Emotional Strength - Designing Your Life\'s Joy. A transformative workshop for personal growth.',
  openGraph: {
    title: event ? `${event.title} | Another Level` : 'Emotional Strength | Another Level',
    description: event?.subtitle || 'Designing Your Life\'s Joy - Join us for a transformative workshop.',
    type: 'website',
    images: event?.imageUrl ? [
      {
        url: event.imageUrl,
        width: 1200,
        height: 630,
        alt: event.title,
      },
    ] : [],
  },
  twitter: {
    card: 'summary_large_image',
    title: event ? `${event.title} | Another Level` : 'Emotional Strength | Another Level',
    description: event?.subtitle || 'Designing Your Life\'s Joy - Join us for a transformative workshop.',
    images: event?.imageUrl ? [event.imageUrl] : [],
  },
};

export default function EmotionalStrength() {
  return <EmotionalStrengthPage />;
}

