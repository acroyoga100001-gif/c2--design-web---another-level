# Guía para Crear Nuevas Páginas

Esta guía te ayudará a crear nuevas páginas en el proyecto Another Level de manera rápida y siguiendo las mejores prácticas.

## 📋 Checklist Rápido

- [ ] Crear directorio en `app/(routes)/`
- [ ] Crear `page.tsx` con metadata
- [ ] Crear componente View en `views/` (si es necesario)
- [ ] Agregar a navegación (si aplica)
- [ ] Probar responsive design
- [ ] Verificar SEO metadata
- [ ] Probar chatbot context

## 🚀 Paso a Paso

### 1. Crear la Estructura de Archivos

```bash
# Crear el directorio de la página
mkdir -p app/(routes)/tu-nueva-pagina

# Crear los archivos necesarios
touch app/(routes)/tu-nueva-pagina/page.tsx
touch app/(routes)/tu-nueva-pagina/layout.tsx  # Opcional
touch app/(routes)/tu-nueva-pagina/loading.tsx  # Opcional
touch app/(routes)/tu-nueva-pagina/error.tsx    # Opcional
```

### 2. Template de `page.tsx`

```tsx
// app/(routes)/tu-nueva-pagina/page.tsx
import { Metadata } from 'next';
import TuNuevaPaginaView from '@/views/TuNuevaPaginaView';

export const metadata: Metadata = {
  title: 'Título de la Página | Another Level',
  description: 'Descripción para SEO y redes sociales',
  openGraph: {
    title: 'Título de la Página | Another Level',
    description: 'Descripción para compartir en redes sociales',
    type: 'website',
    url: `${process.env.NEXT_PUBLIC_SITE_URL}/tu-nueva-pagina`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TuNuevaPagina() {
  return <TuNuevaPaginaView />;
}
```

### 3. Template de View Component

```tsx
// views/TuNuevaPaginaView.tsx
'use client';

import { useContext } from 'react';
import { AppContext } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import SmartText from '@/components/SmartText';
import SmartImage from '@/components/SmartImage';

export default function TuNuevaPaginaView() {
  const { language, isAdmin } = useContext(AppContext);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            <SmartText 
              id="tu-pagina-titulo" 
              defaultValue="Título Principal"
            />
          </h1>
          
          <div className="prose max-w-none">
            <SmartText 
              id="tu-pagina-descripcion" 
              defaultValue="Descripción de la página..."
            />
          </div>
        </section>

        {/* Contenido Principal */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Tu contenido aquí */}
        </section>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
}
```

### 4. Agregar a la Navegación

Edita `components/Navbar.tsx` y agrega tu nueva página:

```tsx
// En el array NAV_ITEMS o similar
{
  label: 'Tu Nueva Página',
  href: '/tu-nueva-pagina',
  icon: IconName, // De lucide-react
}
```

### 5. Si Necesitas un Layout Específico

```tsx
// app/(routes)/tu-nueva-pagina/layout.tsx
import { ReactNode } from 'react';

export default function TuNuevaPaginaLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="tu-layout-especial">
      {children}
    </div>
  );
}
```

### 6. Loading State (Opcional)

```tsx
// app/(routes)/tu-nueva-pagina/loading.tsx
export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
    </div>
  );
}
```

### 7. Error Handling (Opcional)

```tsx
// app/(routes)/tu-nueva-pagina/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Algo salió mal</h2>
        <button
          onClick={reset}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}
```

## 🎨 Componentes Disponibles

### SmartText
Para texto editable con IA:
```tsx
<SmartText 
  id="unique-id" 
  defaultValue="Texto por defecto"
  className="text-lg"
/>
```

### SmartImage
Para imágenes con optimización:
```tsx
<SmartImage
  src="/path/to/image.jpg"
  alt="Descripción"
  width={800}
  height={600}
/>
```

### Chatbot
Se incluye automáticamente, pero puedes personalizar el contexto:
```tsx
<Chatbot context="Información específica de esta página" />
```

## 🔌 Si Necesitas una API Route

### Estructura
```bash
app/api/tu-endpoint/
└── route.ts
```

### Template de API Route
```tsx
// app/api/tu-endpoint/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { validateRequest } from '@/lib/validation';
import { logApiRequest, logApiError } from '@/lib/logger';
import { rateLimiter } from '@/utils/rateLimiter';

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const allowed = await rateLimiter.checkLimit(ip, '/api/tu-endpoint');
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    logApiRequest('/api/tu-endpoint', 'GET');

    // Tu lógica aquí
    const data = { message: 'Success' };

    return NextResponse.json(data);
  } catch (error: any) {
    logApiError('/api/tu-endpoint', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    const allowed = await rateLimiter.checkLimit(ip, '/api/tu-endpoint');
    if (!allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    logApiRequest('/api/tu-endpoint', 'POST');

    const body = await request.json();
    
    // Validación (crear schema en lib/validation.ts)
    // const validation = validateRequest(tuSchema, body);
    
    // Tu lógica aquí

    return NextResponse.json({ success: true });
  } catch (error: any) {
    logApiError('/api/tu-endpoint', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## 📝 Agregar Validación

Si tu API necesita validación, agrega el schema en `lib/validation.ts`:

```tsx
// lib/validation.ts
import { z } from 'zod';

export const tuEndpointSchema = z.object({
  campo1: z.string().min(1),
  campo2: z.number().optional(),
});

// Luego úsalo en tu API route
const validation = validateRequest(tuEndpointSchema, body);
if (!validation.success) {
  return NextResponse.json(
    { error: validation.error },
    { status: 400 }
  );
}
```

## 🗄️ Si Necesitas Nuevas Tablas en Supabase

1. Crea un nuevo archivo de migración:
```bash
touch supabase/migrations/004_tu_nueva_tabla.sql
```

2. Template de migración:
```sql
-- supabase/migrations/004_tu_nueva_tabla.sql

-- Crear tabla
CREATE TABLE IF NOT EXISTS tu_tabla (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_tu_tabla_nombre ON tu_tabla(nombre);

-- RLS (Row Level Security)
ALTER TABLE tu_tabla ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Allow public read access" ON tu_tabla
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated insert" ON tu_tabla
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

3. Ejecuta la migración en Supabase SQL Editor

## 🎯 Ejemplo Completo: Página de Talleres

### 1. Estructura de Archivos
```
app/(routes)/talleres/
├── page.tsx
└── [id]/
    ├── page.tsx
    ├── loading.tsx
    └── error.tsx
```

### 2. Página Principal
```tsx
// app/(routes)/talleres/page.tsx
import { Metadata } from 'next';
import TalleresView from '@/views/TalleresView';

export const metadata: Metadata = {
  title: 'Talleres | Another Level',
  description: 'Descubre nuestros talleres transformadores',
};

export default function TalleresPage() {
  return <TalleresView />;
}
```

### 3. Página Dinámica
```tsx
// app/(routes)/talleres/[id]/page.tsx
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TallerDetalleView from '@/views/TallerDetalleView';
import { getEvent } from '@/utils/events';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const event = await getEvent(params.id);
  
  if (!event) {
    return {
      title: 'Taller no encontrado | Another Level',
    };
  }

  return {
    title: `${event.title} | Another Level`,
    description: event.description || 'Taller transformador',
  };
}

export default async function TallerPage({ params }: { params: { id: string } }) {
  const event = await getEvent(params.id);
  
  if (!event) {
    notFound();
  }

  return <TallerDetalleView event={event} />;
}
```

## ✅ Checklist Final

Antes de considerar la página completa:

- [ ] La página carga sin errores
- [ ] Responsive en móvil, tablet y desktop
- [ ] Metadata SEO correcta
- [ ] Imágenes optimizadas
- [ ] Navegación funciona
- [ ] Chatbot tiene contexto apropiado
- [ ] Si hay formularios, validación funciona
- [ ] Si hay APIs, manejo de errores implementado
- [ ] Loading states implementados
- [ ] Error boundaries configurados
- [ ] Pruebas en diferentes navegadores
- [ ] Accesibilidad básica verificada

## 🆘 Recursos Útiles

- **Componentes disponibles**: Revisa `components/` para ver qué ya existe
- **Utils disponibles**: Revisa `utils/` para funciones reutilizables
- **Tipos**: Revisa `types.ts` para interfaces existentes
- **Constantes**: Revisa `constants.ts` para valores compartidos

## 📚 Próximos Pasos

1. Crea tu página siguiendo estos templates
2. Prueba en desarrollo (`npm run dev`)
3. Verifica SEO con herramientas como Lighthouse
4. Haz commit y push
5. ¡Listo! 🎉

---

**¿Preguntas?** Revisa el README.md principal o contacta al equipo de desarrollo.





