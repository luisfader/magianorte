/* Magia del Norte — portada: idioma y catálogo de historias. */
{
  let lang = MN_idioma();
  let historias = [];

  // Cabecera sólida al bajar
  const cab = document.getElementById("cab");
  const alBajar = () => cab.classList.toggle("solida", scrollY > 40);
  addEventListener("scroll", alBajar, { passive: true });
  alBajar();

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
  const abiertos = new Set();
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

  function pintarCatalogo() {
    const t = MN_TEXTOS[lang];
    const ul = document.getElementById("libros");
    if (!ul) return;
    if (buscar) buscar.placeholder = t.cat_buscar;
    const lista = historias
      .filter((h) => !filtro || Object.values(h.titulo || {}).some((v) => String(v).toLowerCase().includes(filtro)))
      .sort((a, b) => (b.anio || 0) - (a.anio || 0) || enIdioma(a.titulo).localeCompare(enIdioma(b.titulo)));
    document.getElementById("cuenta").textContent = lista.length + " " + plural(lista.length, t);
    if (!lista.length) {
      ul.innerHTML = `<li class="vacio-cat">${esc(historias.length ? t.cat_vacio : t.vacio)}</li>`;
      return;
    }
    ul.innerHTML = lista.map((h) => {
      const l = idiomaDe(h);
      const titulo = enIdioma(h.titulo);
      const base = "lector.html?id=" + encodeURIComponent(h.id) + "&lang=" + l;
      const med = textos[h.id + "|" + l];
      const generos = (h.generos || []).map((g) => `<span class="etiqueta">${esc(t["g_" + g] || g)}</span>`).join("");
      const idiomas = (h.idiomas || []).map((x) => MN_NOMBRES[x] || x).join(", ");
      const anot = enIdioma(h.anotacion);
      const abierto = abiertos.has(h.id);
      const c = h.portada || {};
      return `<li class="ficha">
        <a class="tapa" href="${base}" style="--c1:${esc(c.c1 || "")};--c2:${esc(c.c2 || "")}" aria-label="${esc(titulo)}">
          ${c.imagen ? `<img src="${esc(c.imagen)}" alt="" width="1024" height="1536" style="position:absolute;inset:0;width:100%;height:100%;border-radius:inherit">` : `<span class="t-autor">${esc(t.autor_nombre)}</span>${estrellaTapa}<span class="t-titulo">${esc(titulo)}</span>`}
        </a>
        <div class="datos">
          <h3><a href="${base}">${esc(titulo)}</a></h3>
          <p class="por">${esc(t.autor_nombre)}</p>
          <dl>
            ${generos ? `<dt>${esc(t.cat_genero)}</dt><dd>${generos}</dd>` : ""}
            ${h.anio ? `<dt>${esc(t.cat_anio)}</dt><dd>${esc(h.anio)}</dd>` : ""}
            <dt>${esc(t.cat_idioma)}</dt><dd>${esc(idiomas)}</dd>
            ${med && med.caps > 1 ? `<dt>${esc(t.cat_caps)}</dt><dd>${med.caps} · ${med.min} ${esc(t.lec_min)}</dd>` : med ? `<dt></dt><dd>${med.min} ${esc(t.lec_min)}</dd>` : ""}
          </dl>
          ${anot ? `<p class="anotacion${abierto ? "" : " corta"}">${esc(anot)}</p>
          <button class="mas" data-id="${esc(h.id)}">${esc(abierto ? t.cat_menos : t.cat_mas)}</button>` : ""}
          <div class="acciones-libro">
            <a class="btn btn-luz" href="${base}&cap=1">${esc(t.leer)}</a>
            <a class="btn btn-borde" href="${base}">${esc(t.lec_indice)}</a>
          </div>
        </div>
      </li>`;
    }).join("");
    ul.querySelectorAll(".mas").forEach((b) => b.addEventListener("click", () => {
      abiertos.has(b.dataset.id) ? abiertos.delete(b.dataset.id) : abiertos.add(b.dataset.id);
      pintarCatalogo();
    }));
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
