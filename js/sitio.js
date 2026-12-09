/* Magia del Norte — portada: idioma y catálogo de historias. */
{
  let lang = MN_idioma();
  let historias = [];

  // Botones de idioma (cabecera y sección editorial)
  document.querySelectorAll("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      lang = b.dataset.lang;
      MN_aplicar(lang);
    })
  );

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const enIdioma = (obj) => (obj && (obj[lang] || obj.es || Object.values(obj)[0])) || "";

  // ---------- Catálogo de libros ----------
  const textos = {}; // id|idioma → { caps, min }
  let filtro = "";
  const buscar = document.getElementById("buscar");
  if (buscar) buscar.addEventListener("input", () => { filtro = buscar.value.trim().toLowerCase(); pintarCatalogo(); });

  // Idioma en que se muestra un libro: el actual si existe, si no el primero disponible.
  const idiomaDe = (h) => ((h.idiomas || []).includes(lang) ? lang : (h.idiomas || ["es"])[0]);

  // 1 libro / 2 libros / 5 libros (ruso y serbio tienen tres formas)
  function plural(n, t) {
    if (lang === "ru" || lang === "sr") {
      const d = n % 10, c = n % 100;
      if (d === 1 && c !== 11) return t.cat_libro1;
      if (d >= 2 && d <= 4 && (c < 12 || c > 14)) return t.cat_libro2;
      return t.cat_libro5;
    }
    return n === 1 ? t.cat_libro1 : t.cat_libro2;
  }

  // Capítulos = títulos "## " que tienen texto debajo (los vacíos son partes).
  function medir(txt) {
    const bloques = txt.replace(/\r/g, "").split(/\n(?=## )/).filter((b) => b.startsWith("## "));
    const caps = bloques.filter((b) => b.indexOf("\n") > 0 && b.slice(b.indexOf("\n")).trim()).length;
    return { caps, min: Math.max(1, Math.round(txt.split(/\s+/).length / 200)) };
  }

  function cargarTexto(h) {
    const l = idiomaDe(h), clave = h.id + "|" + l;
    if (clave in textos) return;
    textos[clave] = null;
    fetch("historias/" + encodeURIComponent(h.id) + "/" + l + ".md", { cache: "no-cache" })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((txt) => { textos[clave] = medir(txt); pintarCatalogo(); })
      .catch(() => {});
  }

  const estrellaTapa = '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#estrella"/></svg>';

  // Portada de un libro: la imagen si existe; si no, una portada generada con sus colores.
  function portada(h, titulo, t) {
    const c = h.portada || {};
    if (c.imagen) return `<div class="cover"><img src="${esc(c.imagen)}" alt="${esc(titulo)}" width="1024" height="1536" loading="lazy"></div>`;
    return `<div class="cover gen" style="--c1:${esc(c.c1 || "")};--c2:${esc(c.c2 || "")}"><span class="ca">${esc(t.autor_nombre)}</span>${estrellaTapa}<span class="ct">${esc(titulo)}</span></div>`;
  }

  function pintarCatalogo() {
    const t = MN_TEXTOS[lang];
    const ul = document.getElementById("libros");
    if (!ul) return;
    if (buscar) buscar.placeholder = t.cat_buscar;
    // Solo los libros que existen en el idioma elegido.
    const todos = historias.filter((h) => (h.idiomas || ["es"]).includes(lang))
      .sort((a, b) => (b.anio || 0) - (a.anio || 0) || enIdioma(a.titulo).localeCompare(enIdioma(b.titulo)));
    const lista = todos.filter((h) => !filtro || Object.values(h.titulo || {}).some((v) => String(v).toLowerCase().includes(filtro)));
    document.getElementById("cuenta").textContent = lista.length + " " + plural(lista.length, t);

    // Novedad destacada (como la «recomendación del día» de LitFader)
    const nov = document.getElementById("novedad");
    const n0 = todos[0];
    if (nov) nov.innerHTML = n0 && !filtro ? (() => {
      const l = idiomaDe(n0), titulo = enIdioma(n0.titulo), anot = enIdioma(n0.anotacion);
      return `<a class="rec" href="lector.html?id=${encodeURIComponent(n0.id)}&lang=${l}">
        ${portada(n0, titulo, t)}
        <div><span class="rec-k">✦ ${esc(t.cat_nuevo)} · ${esc(t.autor_nombre)}</span>
          <h3>${esc(titulo)}</h3>${anot ? `<p>${esc(anot)}</p>` : ""}<span class="rec-go">${esc(t.leer)} →</span></div></a>`;
    })() : "";

    if (!lista.length) {
      ul.innerHTML = `<li class="vacio-cat">${esc(todos.length ? t.cat_vacio : t.vacio)}</li>`;
      return;
    }
    ul.innerHTML = lista.map((h) => {
      const l = idiomaDe(h);
      const titulo = enIdioma(h.titulo);
      const med = textos[h.id + "|" + l];
      const meta = (h.generos || []).map((g) => t["g_" + g] || g);
      if (h.anio) meta.push(h.anio);
      if (med && med.caps > 1) meta.push(med.caps + " " + ((med.caps % 10 >= 2 && med.caps % 10 <= 4 && (med.caps % 100 < 12 || med.caps % 100 > 14) && t.lec_caps_few) || t.lec_caps));
      else if (med) meta.push(med.min + " " + t.lec_min);
      const chips = (h.idiomas || []).map((x) => `<span class="chip">${esc(x)}</span>`).join("");
      return `<li><a class="card" href="lector.html?id=${encodeURIComponent(h.id)}&lang=${l}">
        ${portada(h, titulo, t)}
        <h3>${esc(titulo)}</h3>
        <span class="meta">${esc(meta.join(" · "))}</span>
        <span class="chips">${chips}</span>
      </a></li>`;
    }).join("");
    lista.forEach(cargarTexto);
  }

  function pintarAutor() {
    document.querySelectorAll(".nombres li").forEach((li) => li.classList.toggle("actual", li.dataset.n === lang));
  }

  document.addEventListener("mn:idioma", (e) => {
    lang = e.detail;
    pintarCatalogo();
    pintarAutor();
  });

  const anio = document.getElementById("anio");
  if (anio) anio.textContent = new Date().getFullYear();

  MN_aplicar(lang);

  fetch("data/historias.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : []))
    .then((d) => { historias = Array.isArray(d) ? d : []; pintarCatalogo(); })
    .catch(() => pintarCatalogo());
}
