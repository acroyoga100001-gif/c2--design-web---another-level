import type { Metadata } from 'next';
import { EVENTS } from '@/constants';

export async function generateMetadata({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}): Promise<Metadata> {
  // Buscar evento en constantes (en producción esto vendría de una API/DB)
  const { id } = await params;
  const event = EVENTS.find(e => e.id === id);
  
  if (!event) {
    return {
      title: 'Event Not Found | Another Level',
      description: 'The event you\'re looking for doesn\'t exist.',
    };
  }

  return {
    title: `${event.title} | Another Level`,
    description: event.description || event.subtitle || `Join us for ${event.title} on ${event.date} in ${event.location}.`,
    openGraph: {
      title: `${event.title} | Another Level`,
      description: event.description || event.subtitle || `Join us for ${event.title}`,
      type: 'website',
      url: `https://anotherlevel.no/events/${event.id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${event.title} | Another Level`,
      description: event.description || event.subtitle || `Join us for ${event.title}`,
    },
  };
}

export default function EventLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
