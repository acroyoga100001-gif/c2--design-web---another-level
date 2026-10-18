# Template Rápido para Nueva Página

Copia y pega estos templates para crear una nueva página rápidamente.

## 📄 page.tsx

```tsx
import { Metadata } from 'next';
import TuNuevaPaginaView from '@/views/TuNuevaPaginaView';

export const metadata: Metadata = {
  title: 'Título | Another Level',
  description: 'Descripción para SEO',
  openGraph: {
    title: 'Título | Another Level',
    description: 'Descripción',
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/tu-ruta`,
  },
};

export default function TuNuevaPagina() {
  return <TuNuevaPaginaView />;
}
```

## 🎨 View Component

```tsx
'use client';

import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import SmartText from '@/components/SmartText';

export default function TuNuevaPaginaView() {
  const { language } = useContext(AppContext);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-6">
          <SmartText id="titulo" defaultValue="Título" />
        </h1>
        <div className="prose max-w-none">
          <SmartText id="contenido" defaultValue="Contenido..." />
        </div>
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}
```

## 🔌 API Route Template

```tsx
import { NextRequest, NextResponse } from 'next/server';
import { logApiRequest, logApiError } from '@/lib/logger';
import { rateLimiter } from '@/utils/rateLimiter';

export async function GET(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const allowed = await rateLimiter.checkLimit(ip, '/api/tu-endpoint');
    if (!allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    logApiRequest('/api/tu-endpoint', 'GET');
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    logApiError('/api/tu-endpoint', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

## 📝 Comandos Rápidos

```bash
# Crear estructura
mkdir -p app/(routes)/tu-pagina
touch app/(routes)/tu-pagina/page.tsx
touch views/TuPaginaView.tsx

# Si necesitas API
mkdir -p app/api/tu-endpoint
touch app/api/tu-endpoint/route.ts
```

## ✅ Checklist Mínimo

- [ ] page.tsx creado con metadata
- [ ] View component creado
- [ ] Agregado a Navbar (si aplica)
- [ ] Probado en desarrollo
- [ ] Responsive verificado





