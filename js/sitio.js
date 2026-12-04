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

  // Lista de historias de cada colección
  function pintarCatalogo() {
    const t = MN_TEXTOS[lang];
    document.querySelectorAll(".libro").forEach((libro) => {
      const col = libro.dataset.col;
      const ul = libro.querySelector(".lista");
      const propias = historias.filter((h) => h.coleccion === col);
      libro.querySelectorAll(".pronto").forEach((p) => p.remove());
      if (!propias.length) {
        ul.innerHTML = "";
        const p = document.createElement("span");
        p.className = "pronto";
        p.textContent = t.pronto;
        libro.appendChild(p);
        return;
      }
      ul.innerHTML = propias
        .map((h) => `<li><a href="lector.html?id=${encodeURIComponent(h.id)}&lang=${lang}"><span>${esc(enIdioma(h.titulo))}</span><span class="anio">${esc(h.anio || "")}</span></a></li>`)
        .join("");
    });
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
