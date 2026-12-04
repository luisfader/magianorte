/* Magia del Norte — portada: estrellas, idioma y catálogo de historias. */
{
  const NS = "http://www.w3.org/2000/svg";
  let lang = MN_idioma();
  let historias = [];

  // Estrellas del cielo (generadas una vez, con semilla fija para que no "salten")
  const cielo = document.getElementById("estrellas");
  if (cielo) {
    let s = 7;
    const azar = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 170; i++) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (azar() * 1600).toFixed(1));
      c.setAttribute("cy", (azar() * 620).toFixed(1));
      c.setAttribute("r", (azar() * 1.5 + 0.3).toFixed(2));
      c.setAttribute("fill", "#eaf1f8");
      c.setAttribute("opacity", (azar() * 0.6 + 0.3).toFixed(2));
      if (i % 5 === 0) {
        c.setAttribute("class", "titila");
        c.style.animationDelay = (azar() * 4).toFixed(2) + "s";
      }
      cielo.appendChild(c);
    }
  }

  // En pantallas estrechas el encuadre se desplaza hacia la cabaña
  const escena = document.getElementById("escena");
  const estrecho = matchMedia("(max-width: 600px)");
  const encuadre = () => escena && escena.setAttribute("viewBox", estrecho.matches ? "800 0 700 1000" : "0 0 1600 1000");
  estrecho.addEventListener ? estrecho.addEventListener("change", encuadre) : estrecho.addListener(encuadre);
  encuadre();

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
