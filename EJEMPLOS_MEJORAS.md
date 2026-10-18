# 🔧 EJEMPLOS DE CÓDIGO PARA MEJORAS

## 1. 🔴 REEMPLAZAR `<img>` POR `next/image`

### ❌ ANTES (components/SmartImage.tsx)
```tsx
return <img src={src} alt={alt} className={className} style={style} {...props} />;
```

### ✅ DESPUÉS
```tsx
import Image from 'next/image';

// Para imágenes normales
return (
  <Image 
    src={src} 
    alt={alt || 'Image'} 
    className={className}
    width={800}
    height={600}
    style={style}
    loading="lazy"
    {...props}
  />
);

// Para imágenes prioritarias (hero, above the fold)
return (
  <Image 
    src={src} 
    alt={alt || 'Image'} 
    className={className}
    width={1920}
    height={1080}
    priority
    style={style}
    {...props}
  />
);
```

### 📝 Para SmartImage.tsx completo:
```tsx
import React, { forwardRef } from 'react';
import Image from 'next/image';
import AIWebImage, { AIWebImageHandle } from './AIWebImage';

interface SmartImageProps extends React.ComponentProps<typeof Image> {
  src: string;
  type?: string; 
  onImageLoad?: (base64: string) => void;
  hideDefaultButton?: boolean;
  readOnly?: boolean;
}

const SmartImage = forwardRef<AIWebImageHandle, SmartImageProps>(
  ({ src, type = "CARD", className, alt, style, onImageLoad, hideDefaultButton, readOnly, ...props }, ref) => {
    const pattern = /^\[WEB_IMG:\s*(?:([A-Z]+)\s*\|\s*)?(.*?)\]$/i;
    const match = src.match(pattern);

    if (match) {
      const embeddedType = match[1];
      const description = match[2];
      const finalType = embeddedType || type;

      return (
        <AIWebImage 
          ref={ref}
          type={finalType} 
          description={description} 
          className={className} 
          alt={alt}
          style={style}
          onImageLoad={onImageLoad}
          hideDefaultButton={hideDefaultButton || readOnly}
        />
      );
    }

    // Determinar dimensiones según el tipo
    const getDimensions = () => {
      switch (type) {
        case 'HERO':
          return { width: 1920, height: 1080 };
        case 'CARD':
          return { width: 800, height: 600 };
        default:
          return { width: 800, height: 600 };
      }
    };

    const { width, height } = getDimensions();

    return (
      <Image 
        src={src} 
        alt={alt || 'Image'} 
        className={className}
        width={width}
        height={height}
        style={style}
        loading={type === 'HERO' ? undefined : 'lazy'}
        priority={type === 'HERO'}
        {...props}
      />
    );
  }
);

SmartImage.displayName = "SmartImage";

export default SmartImage;
```

---

## 2. 🔴 REEMPLAZAR `router.push()` POR `Link`

### ❌ ANTES (components/Navbar.tsx)
```tsx
const handleNavClick = (view: PageView, id?: string) => {
  if (view === 'home') {
    router.push('/');
  } else if (view === 'about') {
    router.push('/about');
  }
  // ...
};
```

### ✅ DESPUÉS
```tsx
import Link from 'next/link';

// En el render:
{dynamicNavItems.map((item) => (
  <div key={item.label} className="relative group/nav">
    {!item.subItems ? (
      <Link
        href={item.view === 'home' ? '/' : 
              item.view === 'dynamic-event' && item.eventId ? `/events/${item.eventId}` :
              item.view === 'connection-party' ? '/events/connection-party' :
              item.view === 'emotional-strength' ? '/events/emotional-strength' :
              `/${item.view}`}
        className={`flex items-center gap-1 text-sm font-heading font-medium tracking-wide transition-all duration-300 relative py-2 ${
          pathname === '/' && item.view === 'home' || 
          pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-'))
            ? 'text-brand-accent' 
            : 'text-brand-dark hover:text-brand-teal'
        }`}
      >
        {item.label}
        <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-accent transform scale-x-0 transition-transform duration-300 origin-left ${
          pathname === '/' && item.view === 'home' || 
          pathname.includes(item.view.toLowerCase().replace(/\s+/g, '-')) 
            ? 'scale-x-100' 
            : 'group-hover/nav:scale-x-100'
        }`}></span>
      </Link>
    ) : (
      // Dropdown menu
      <div>
        <button className="...">
          {item.label}
        </button>
        <div className="dropdown">
          {item.subItems.map((sub) => (
            <Link
              key={sub.label}
              href={`/services/${sub.view.replace('service-', '').replace(/-/g, '/')}`}
              className="..."
            >
              {sub.label}
            </Link>
          ))}
        </div>
      </div>
    )}
  </div>
))}
```

---

## 3. 🟡 ELIMINAR SCRIPT DE TAILWIND CDN

### ❌ ANTES (app/layout.tsx)
```tsx
<html lang="en" className={`${openSans.variable} ${playfair.variable}`}>
  <head>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    ...
  </body>
</html>
```

### ✅ DESPUÉS
```tsx
<html lang="en" className={`${openSans.variable} ${playfair.variable}`}>
  <body>
    ...
  </body>
</html>
```

**Nota:** Next.js maneja automáticamente el `<head>`, no necesitas agregarlo manualmente.

---

## 4. 🟡 AGREGAR METADATA A PÁGINAS

### ✅ Página Estática (app/(routes)/about/page.tsx)
```tsx
import type { Metadata } from 'next';
import EventPageWrapper from '@/components/EventPageWrapper';
import PageHeader from '@/components/PageHeader';
import { EDUARDO_IMG } from '@/constants';

export const metadata: Metadata = {
  title: 'About Us | Another Level',
  description: 'Learn about our story and mission to create transformative events and connections.',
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
    description: 'Learn about our story and mission.',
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
```

### ✅ Página Dinámica (app/(routes)/events/[id]/page.tsx)
```tsx
import type { Metadata } from 'next';
import { useParams } from 'next/navigation';
import DynamicEventPage from '@/views/DynamicEventPage';
import { getEvent } from '@/utils/events'; // Asumiendo que existe esta función

export async function generateMetadata({ 
  params 
}: { 
  params: { id: string } 
}): Promise<Metadata> {
  const event = await getEvent(params.id);
  
  if (!event) {
    return {
      title: 'Event Not Found | Another Level',
    };
  }

  return {
    title: `${event.title} | Another Level`,
    description: event.description || `Join us for ${event.title}`,
    openGraph: {
      title: `${event.title} | Another Level`,
      description: event.description || `Join us for ${event.title}`,
      type: 'website',
      images: event.imageUrl ? [
        {
          url: event.imageUrl,
          width: 1200,
          height: 630,
          alt: event.title,
        },
      ] : [],
    },
  };
}

export default async function EventPage({ 
  params 
}: { 
  params: { id: string } 
}) {
  return <DynamicEventPage eventId={params.id} />;
}
```

---

## 5. 🟡 CONVERTIR A SERVER COMPONENTS

### ❌ ANTES (app/(routes)/about/page.tsx)
```tsx
'use client';

import EventPageWrapper from '@/components/EventPageWrapper';
import PageHeader from '@/components/PageHeader';
import { EDUARDO_IMG } from '@/constants';

export default function AboutPage() {
  return (
    <EventPageWrapper>
      <PageHeader title="ABOUT US" subtitle="Our Story" imagePrompt={EDUARDO_IMG} />
    </EventPageWrapper>
  );
}
```

### ✅ DESPUÉS
```tsx
// Eliminar 'use client' - ahora es Server Component
import type { Metadata } from 'next';
import EventPageWrapper from '@/components/EventPageWrapper';
import PageHeader from '@/components/PageHeader';
import { EDUARDO_IMG } from '@/constants';

export const metadata: Metadata = {
  title: 'About Us | Another Level',
  description: 'Learn about our story...',
};

export default function AboutPage() {
  return (
    <EventPageWrapper>
      <PageHeader title="ABOUT US" subtitle="Our Story" imagePrompt={EDUARDO_IMG} />
    </EventPageWrapper>
  );
}
```

**Nota:** Si `EventPageWrapper` o `PageHeader` requieren interactividad, mantenerlos como Client Components pero importarlos en el Server Component.

---

## 6. 🟡 AGREGAR LOADING Y ERROR STATES

### ✅ app/(routes)/events/[id]/loading.tsx
```tsx
export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent mx-auto mb-4"></div>
        <p className="text-brand-gray">Loading event...</p>
      </div>
    </div>
  );
}
```

### ✅ app/(routes)/events/[id]/error.tsx
```tsx
'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button'; // Asumiendo que existe

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h2 className="text-2xl font-heading text-brand-dark mb-4">
        Something went wrong!
      </h2>
      <p className="text-brand-gray mb-6 text-center">
        {error.message || 'An unexpected error occurred'}
      </p>
      <button
        onClick={reset}
        className="px-6 py-3 bg-brand-accent text-white rounded-lg hover:bg-brand-teal transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
```

### ✅ app/(routes)/events/[id]/not-found.tsx
```tsx
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h2 className="text-4xl font-heading text-brand-dark mb-4">
        Event Not Found
      </h2>
      <p className="text-brand-gray mb-6 text-center">
        The event you're looking for doesn't exist or has been removed.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-brand-accent text-white rounded-lg hover:bg-brand-teal transition-colors"
      >
        Return Home
      </Link>
    </div>
  );
}
```

---

## 7. 🟡 OPTIMIZAR next.config.js

### ✅ next.config.js Mejorado
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Optimizaciones de imágenes
  images: {
    domains: ['anotherlevel.no'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
  },
  
  // Compresión
  compress: true,
  
  // Minificación con SWC
  swcMinify: true,
  
  // Headers de seguridad y performance
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
        ],
      },
    ];
  },
  
  // Webpack alias
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, '.'),
    };
    return config;
  },
  
  // Experimental features (Next.js 15)
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

module.exports = nextConfig;
```

---

## 8. 🟢 AGREGAR SITEMAP Y ROBOTS.TXT

### ✅ app/sitemap.ts
```tsx
import { MetadataRoute } from 'next';
import { getAllEvents } from '@/utils/events'; // Asumiendo que existe

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://anotherlevel.no';
  
  // Páginas estáticas
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/vision`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  // Páginas dinámicas de eventos
  const events = await getAllEvents();
  const eventPages: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${baseUrl}/events/${event.id}`,
    lastModified: new Date(event.updatedAt || Date.now()),
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...staticPages, ...eventPages];
}
```

### ✅ app/robots.ts
```tsx
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
    ],
    sitemap: 'https://anotherlevel.no/sitemap.xml',
  };
}
```

---

## 9. 🟡 DATA FETCHING OPTIMIZADO

### ✅ Server Component con Fetch
```tsx
// app/(routes)/events/[id]/page.tsx
import { notFound } from 'next/navigation';
import DynamicEventPage from '@/views/DynamicEventPage';

async function getEvent(id: string) {
  // En producción, esto podría ser una llamada a Supabase
  const res = await fetch(`https://api.anotherlevel.no/events/${id}`, {
    next: { revalidate: 3600 } // Revalidar cada hora (ISR)
  });
  
  if (!res.ok) {
    return null;
  }
  
  return res.json();
}

export default async function EventPage({ 
  params 
}: { 
  params: { id: string } 
}) {
  const event = await getEvent(params.id);
  
  if (!event) {
    notFound();
  }
  
  return <DynamicEventPage eventId={params.id} event={event} />;
}
```

---

## 📝 NOTAS IMPORTANTES

1. **Migración Gradual:** No es necesario hacer todos los cambios de una vez. Prioriza las mejoras críticas primero.

2. **Testing:** Después de cada cambio, verifica:
   - Build: `npm run build`
   - Desarrollo: `npm run dev`
   - Lighthouse: Ejecuta auditoría de performance

3. **Compatibilidad:** Algunos componentes pueden requerir ajustes adicionales después de cambiar a Server Components.

4. **TypeScript:** Asegúrate de que todos los tipos estén correctos después de los cambios.







