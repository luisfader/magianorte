# Magia del Norte

Editorial de relatos de **Luis Fader** · **Роберт Фадер** · **Roberto Fader** · **Robert Fader**.
Sitio estático (HTML + CSS + JS, sin compilación), listo para GitHub Pages.

Idiomas: español (`es`), ruso (`ru`), italiano (`it`), inglés (`en`) y serbio (`sr`).

El serbio de Magia del Norte va siempre en **alfabeto latino** (latinica). Es a propósito: Litfader (litmir) publica en serbio cirílico, y Magia del Norte, la editorial rival, en latino.

## Estructura

```
index.html            Portada: catálogo de libros, autor, editorial
lector.html           Lector de historias (lector.html?id=ID&lang=es)
css/estilo.css        Estilos comunes
js/i18n.js            Todos los textos de la interfaz en los 5 idiomas
js/sitio.js           Lógica de la portada
data/historias.json   Catálogo de historias
historias/ID/xx.md    Texto de cada historia, un archivo por idioma
favicon.svg           Estrella fugaz
```

## Catálogo

La portada muestra el catálogo de libros (como en litmir): tapa, título, autor, género, año, idiomas,
cantidad de capítulos, tiempo de lectura, anotación y botones «Leer» e «Índice». Tiene buscador por título.
Los libros se ordenan por año (los más nuevos primero) y después por título.

Géneros disponibles (clave → texto en `js/i18n.js`): `fantasia`, `aventura`, `cienciaficcion`, `novela`.
Para un género nuevo, añadir `g_clave` en los cinco idiomas.

## Cómo añadir un libro

1. Crear la carpeta `historias/el-faro/` con un archivo por idioma: `es.md`, `ru.md`, `it.md`, `en.md`, `sr.md`.
   Texto plano: párrafos separados por una línea en blanco, `## Título` para un subtítulo, `***` para un separador.
   Si el texto tiene varios `## Título`, el lector lo muestra como libro: una página de índice y un capítulo por página,
   con «Anterior / Índice / Siguiente» (también con las flechas del teclado) y marcador de «Seguir leyendo».
   Un `## Título` sin texto debajo es una parte (por ejemplo `## Primera parte: La estrella`) y agrupa los capítulos que siguen en el índice.
2. Añadir la ficha en `data/historias.json` (solo `id`, `titulo` e `idiomas` son obligatorios):

```json
[
  {
    "id": "el-faro",
    "tipo": "novela",
    "generos": ["fantasia", "aventura"],
    "anio": 1994,
    "idiomas": ["es", "ru", "it", "en", "sr"],
    "titulo": { "es": "El faro", "ru": "Маяк", "it": "Il faro", "en": "The Lighthouse", "sr": "Svetionik" },
    "anotacion": { "es": "Breve resumen del libro…", "ru": "…" },
    "portada": { "c1": "#2b2f6b", "c2": "#0b0f26" }
  }
]
```

`portada` son los dos colores del degradado de la tapa. La cantidad de capítulos y los minutos de lectura se calculan solos.

## Ver en local

El catálogo se carga con `fetch`, así que hace falta un servidor:

```
python3 -m http.server 8000
```
