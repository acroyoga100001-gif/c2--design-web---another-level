# ✅ CHECKLIST DE ACCIÓN - OPTIMIZACIÓN NEXT.JS

## 🎯 PRIORIDAD ALTA (Hacer Primero)

### 1. Optimización de Imágenes
- [ ] Reemplazar `<img>` en `components/SmartImage.tsx` por `next/image`
- [ ] Reemplazar `<img>` en `components/AIWebImage.tsx` por `next/image`
- [ ] Reemplazar `<img>` en `components/Navbar.tsx` (logo) por `next/image`
- [ ] Reemplazar `<img>` en `components/Footer.tsx` (logo) por `next/image`
- [ ] Buscar y reemplazar todos los `<img>` restantes en el proyecto
- [ ] Agregar dimensiones apropiadas (width/height) a todas las imágenes
- [ ] Marcar imágenes hero/above-the-fold con `priority={true}`
- [ ] Verificar que todas las imágenes externas estén en `remotePatterns` de `next.config.js`

### 2. Navegación con Link
- [ ] Reemplazar `router.push()` en `components/Navbar.tsx` por `Link`
- [ ] Reemplazar `router.push()` en `views/HomePage.tsx` por `Link`
- [ ] Reemplazar `<a href="#">` en `components/Footer.tsx` por `Link`
- [ ] Buscar y reemplazar todos los `router.push()` restantes
- [ ] Verificar que todos los enlaces internos usen `Link`
- [ ] Mantener `router.push()` solo para navegación programática (después de acciones)

### 3. Eliminar Scripts Innecesarios
- [ ] Eliminar `<script src="https://cdn.tailwindcss.com"></script>` de `app/layout.tsx`
- [ ] Verificar que no haya otros scripts de CDN innecesarios
- [ ] Verificar que Tailwind funcione correctamente sin el CDN

### 4. Metadata en Páginas
- [ ] Agregar metadata a `app/(routes)/about/page.tsx`
- [ ] Agregar metadata a `app/(routes)/vision/page.tsx`
- [ ] Agregar metadata a `app/(routes)/contact/page.tsx`
- [ ] Agregar `generateMetadata` a `app/(routes)/events/[id]/page.tsx`
- [ ] Agregar metadata a `app/(routes)/events/connection-party/page.tsx`
- [ ] Agregar metadata a `app/(routes)/events/emotional-strength/page.tsx`
- [ ] Agregar metadata a `app/(routes)/admin/dashboard/page.tsx` (si es público)
- [ ] Incluir Open Graph y Twitter Cards en todas las metadata

---

## 🟡 PRIORIDAD MEDIA (Hacer Después)

### 5. Server Components
- [ ] Identificar componentes que no necesitan `'use client'`
- [ ] Convertir `app/page.tsx` a Server Component (si es posible)
- [ ] Convertir `app/(routes)/about/page.tsx` a Server Component
- [ ] Convertir `app/(routes)/vision/page.tsx` a Server Component
- [ ] Convertir `app/(routes)/contact/page.tsx` a Server Component
- [ ] Separar lógica de cliente en componentes específicos
- [ ] Verificar que los componentes funcionen correctamente

### 6. Loading y Error States
- [ ] Crear `app/(routes)/events/[id]/loading.tsx`
- [ ] Crear `app/(routes)/events/[id]/error.tsx`
- [ ] Crear `app/(routes)/events/[id]/not-found.tsx`
- [ ] Crear loading states para otras rutas dinámicas
- [ ] Crear error boundaries para rutas principales
- [ ] Agregar 404 personalizado en `app/not-found.tsx`

### 7. Optimización de Configuración
- [ ] Agregar `formats: ['image/avif', 'image/webp']` a `next.config.js`
- [ ] Agregar `compress: true` a `next.config.js`
- [ ] Agregar `swcMinify: true` a `next.config.js`
- [ ] Agregar headers de seguridad a `next.config.js`
- [ ] Agregar `optimizePackageImports` para lucide-react
- [ ] Verificar que el build funcione correctamente

### 8. Data Fetching
- [ ] Identificar datos que pueden ser pre-renderizados
- [ ] Implementar Server Components para data fetching inicial
- [ ] Agregar `revalidate` a fetch calls donde sea apropiado
- [ ] Considerar ISR para eventos dinámicos
- [ ] Migrar de localStorage a Supabase para producción

---

## 🟢 PRIORIDAD BAJA (Mejoras Incrementales)

### 9. SEO y Sitemap
- [ ] Crear `app/sitemap.ts`
- [ ] Crear `app/robots.ts`
- [ ] Verificar que sitemap incluya todas las páginas
- [ ] Agregar canonical URLs a metadata
- [ ] Verificar estructura de datos para rich snippets

### 10. Optimizaciones Adicionales
- [ ] Implementar Static Generation donde sea posible
- [ ] Agregar prefetching estratégico
- [ ] Optimizar bundle size (analizar con `@next/bundle-analyzer`)
- [ ] Agregar service worker para PWA (opcional)
- [ ] Implementar lazy loading para componentes pesados

---

## 🧪 VERIFICACIÓN FINAL

### Testing
- [ ] Ejecutar `npm run build` sin errores
- [ ] Ejecutar `npm run dev` y verificar todas las páginas
- [ ] Verificar que todas las imágenes se carguen correctamente
- [ ] Verificar que todos los enlaces funcionen
- [ ] Verificar metadata con herramientas de SEO
- [ ] Ejecutar Lighthouse y verificar mejoras
- [ ] Verificar en diferentes navegadores
- [ ] Verificar responsive design

### Performance
- [ ] Lighthouse Performance Score > 80
- [ ] First Contentful Paint < 1.8s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Time to Interactive < 3.8s
- [ ] Cumulative Layout Shift < 0.1
- [ ] Bundle size reducido

### SEO
- [ ] Todas las páginas tienen título único
- [ ] Todas las páginas tienen descripción
- [ ] Open Graph configurado
- [ ] Twitter Cards configurado
- [ ] Sitemap accesible
- [ ] Robots.txt configurado

---

## 📊 MÉTRICAS A TRACKING

Antes de empezar, documenta:
- [ ] Lighthouse Score actual
- [ ] Bundle size actual
- [ ] Tiempo de carga actual
- [ ] Core Web Vitals actuales

Después de optimizaciones:
- [ ] Lighthouse Score nuevo
- [ ] Bundle size nuevo
- [ ] Tiempo de carga nuevo
- [ ] Core Web Vitals nuevos

---

## 🚀 COMANDOS ÚTILES

```bash
# Build para producción
npm run build

# Analizar bundle
npm install @next/bundle-analyzer
ANALYZE=true npm run build

# Verificar tipos
npx tsc --noEmit

# Linter
npm run lint

# Verificar performance
npm run build && npm run start
# Luego ejecutar Lighthouse en Chrome DevTools
```

---

## 📝 NOTAS

- **No hacer todo de una vez:** Prioriza las mejoras críticas primero
- **Testing continuo:** Verifica después de cada cambio importante
- **Backup:** Considera hacer commit después de cada mejora importante
- **Documentación:** Actualiza README si es necesario

---

**Última actualización:** $(date)  
**Estado:** 🟡 En progreso







