# Magia del Norte

Editorial de relatos de **Luis Fader** · **Роберт Фадер** · **Roberto Fader** · **Robert Fader**.
Sitio estático (HTML + CSS + JS, sin compilación), listo para GitHub Pages.

Idiomas: español (`es`), ruso (`ru`), italiano (`it`), inglés (`en`) y serbio (`sr`).

El serbio de Magia del Norte va siempre en **alfabeto latino** (latinica). Es a propósito: Litfader (litmir) publica en serbio cirílico, y Magia del Norte, la editorial rival, en latino.

## Estructura

```
index.html            Portada: colecciones, autor, editorial
lector.html           Lector de historias (lector.html?id=ID&lang=es)
css/estilo.css        Estilos comunes
js/i18n.js            Todos los textos de la interfaz en los 5 idiomas
js/sitio.js           Lógica de la portada
data/historias.json   Catálogo de historias
historias/ID/xx.md    Texto de cada historia, un archivo por idioma
favicon.svg           Estrella fugaz
```

## Colecciones

| clave          | es                    | ru                   | it                  | en                  | sr                   |
|----------------|-----------------------|----------------------|---------------------|---------------------|----------------------|
| `infancia`     | Cuadernos de infancia | Детские тетради      | Quaderni d'infanzia | Childhood Notebooks | Sveske iz detinjstva |
| `adolescencia` | Años de tinta         | Годы чернил          | Anni d'inchiostro   | Years of Ink        | Godine mastila       |
| `paralelas`    | Orillas paralelas     | Параллельные берега  | Sponde parallele    | Parallel Shores     | Paralelne obale      |

## Cómo añadir una historia

1. Crear la carpeta `historias/el-faro/` con un archivo por idioma: `es.md`, `ru.md`, `it.md`, `en.md`, `sr.md`.
   Texto plano: párrafos separados por una línea en blanco, `## Título` para un subtítulo, `***` para un separador.
   Si el texto tiene varios `## Título`, el lector lo muestra como libro: una página de índice y un capítulo por página,
   con «Anterior / Índice / Siguiente» (también con las flechas del teclado) y marcador de «Seguir leyendo».
   Un `## Título` sin texto debajo es una parte (por ejemplo `## Primera parte: La estrella`) y agrupa los capítulos que siguen en el índice.
2. Añadir la ficha en `data/historias.json`:

```json
[
  {
    "id": "el-faro",
    "coleccion": "infancia",
    "anio": 1994,
    "idiomas": ["es", "ru", "it", "en", "sr"],
    "titulo": {
      "es": "El faro",
      "ru": "Маяк",
      "it": "Il faro",
      "en": "The Lighthouse",
      "sr": "Svetionik"
    }
  }
]
```

La historia aparece sola en su colección; en cada colección vacía se muestra «Próximamente».

## Ver en local

El catálogo se carga con `fetch`, así que hace falta un servidor:

```
python3 -m http.server 8000
```
