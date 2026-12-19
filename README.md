# MUTANT3S Fifth Protocol — web oficial

Proyecto Astro de [Mutantes en la Sombra](https://www.mutantesenlasombra.es/), desarrollado con Astro, Markdown y React para el asistente de personajes.

## Trabajar con el proyecto

Requiere una versión de Node compatible con Astro 5 y npm.

```bash
npm ci
npm run dev
```

Para generar los archivos estáticos que publica GitHub Pages:

```bash
npm run build
npm run preview
```

La carpeta de salida es `dist/`. El workflow existente en `.github/workflows/deploy.yml` compila y publica al recibir cambios en `main`.

## Editar contenidos

Los artículos están en `src/content/`, agrupados en `universo`, `historia`, `facciones`, `operaciones`, `sistema` y `recursos`.

Cada Markdown lleva un bloque YAML con `title`, una `description` propia y, opcionalmente, `order`, `audience` y `updated` (fecha ISO entre comillas). El cuerpo debe contener un único título de nivel 1. Los títulos H2/H3 generan el índice del artículo. Los enlaces internos usan rutas terminadas en barra.

Las entradas con `hidden: true` quedan fuera de menús, índices y sitemap, y reciben `noindex`. Se mantiene el recorrido de acceso existente al programa de reclutamiento. Este comportamiento es de presentación; no sustituye un sistema de autenticación.

## Fuentes editoriales

Actualización de contenidos: **19 de diciembre de 2026**.

- **MUTANT3S FIFTH PROTOCOL DIGITAL 1.0**: fuente del universo, la historia, las organizaciones, el Catálogo Charlie, el Archivo de Sombras y Legado.
- **Libro del Jugador revisado** de diciembre de 2026: referencia prioritaria para creación de personajes, sistema, ventajas, especializaciones y fractales.

Cada artículo incluye referencias a sus capítulos o páginas. Los PDF del manual y sus extracciones completas son material editorial de trabajo y no se incluyen en este repositorio.

El presente del básico es 2026. La ambientación general utiliza «actualidad» para evitar trasladar fechas propias de suplementos. Las entradas públicas sobre aventuras omiten sus revelaciones y desenlaces.

## Rutas conservadas

Las antiguas rutas `/historia/tunguska/` y `/operaciones/lluvia-negra/` llevan a `/historia/era-m/` y `/operaciones/legado/`. En el alojamiento estático se generan páginas HTML de redirección; no requieren reglas de un servidor propio.

## Generador y ficha

El generador reside en `src/components/wizard/`, sus datos en `src/data/` y sus validaciones en `src/hooks/wizard/`. La importación JSON solo incorpora campos conocidos y comprueba tipos y rangos.

La descarga pública `public/Ficha_Mutant3s_Editable.pdf` conserva dos páginas y campos rellenables. Fuerza y Voluntad tienen campos independientes; las opciones de fractales están normalizadas. La exportación del generador añade un resumen completo y una copia de los datos del personaje.

Verificación de reglas y formulario:

```bash
node scripts/check-wizard.mjs
```

Esta comprobación cubre los presupuestos por grado, las ventajas generales y de facción, Genio, fractales, importación de datos y exportación PDF.

## Imágenes y SEO

La portada utiliza `public/mutantes-en-la-sombra.webp` y el logotipo original. El PNG de origen se conserva para compatibilidad. `/sitemap.xml` y `/robots.txt` se generan desde las colecciones. Los títulos, descripciones, canonical y tarjetas sociales se definen en los layouts compartidos.
