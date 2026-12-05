/* Temas de lectura: día, noche, romántico, estricto y erótico.
   Sin elección guardada, sigue al sistema (día o noche). La elección se guarda en "mn_tema". */
{
  const raiz = document.documentElement;
  const TEMAS = [
    { id: "light",    icono: "☀", m1: "#eef2f6", m2: "#1f4f7a", meta: "#eef2f6" },
    { id: "dark",     icono: "☾", m1: "#0f141c", m2: "#8fc3ec", meta: "#0f141c" },
    { id: "romantic", icono: "♡", m1: "#f8eef0", m2: "#b0405f", meta: "#f8eef0" },
    { id: "strict",   icono: "■", m1: "#ffffff", m2: "#000000", meta: "#ffffff" },
    { id: "erotic",   icono: "♥", m1: "#13090c", m2: "#e2475f", meta: "#13090c" }
  ];
  const boton = document.getElementById("tema");
  if (boton) {
    // El menú se crea junto al botón
    const caja = document.createElement("div");
    caja.className = "temas";
    boton.replaceWith(caja);
    caja.appendChild(boton);
    const menu = document.createElement("div");
    menu.className = "temas-menu";
    menu.setAttribute("role", "menu");
    menu.hidden = true;
    caja.appendChild(menu);
    boton.setAttribute("aria-haspopup", "true");
    boton.setAttribute("aria-expanded", "false");

    const actual = () => raiz.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const textos = () => (window.MN_TEXTOS && MN_TEXTOS[raiz.lang]) || (window.MN_TEXTOS && MN_TEXTOS.es) || {};

    const pintar = () => {
      const a = actual(), t = textos();
      const tema = TEMAS.find((x) => x.id === a) || TEMAS[0];
      boton.textContent = tema.icono;
      boton.setAttribute("aria-label", (t.tema_titulo || "Tema") + ": " + (t["tema_" + a] || a));
      boton.title = t.tema_titulo || "Tema";
      const m = document.querySelector('meta[name="theme-color"]');
      if (m) m.content = tema.meta;
      menu.innerHTML = TEMAS.map((x) =>
        `<button role="menuitemradio" aria-checked="${x.id === a}" data-tema="${x.id}"><i style="--m1:${x.m1};--m2:${x.m2}"></i>${t["tema_" + x.id] || x.id}</button>`
      ).join("");
    };

    const abrir = (si) => { menu.hidden = !si; boton.setAttribute("aria-expanded", si ? "true" : "false"); };
    boton.addEventListener("click", (e) => { e.stopPropagation(); abrir(menu.hidden); });
    menu.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tema]");
      if (!b) return;
      raiz.dataset.theme = b.dataset.tema;
      try { localStorage.setItem("mn_tema", b.dataset.tema); } catch (err) {}
      pintar();
      abrir(false);
      boton.focus();
    });
    document.addEventListener("click", (e) => { if (!caja.contains(e.target)) abrir(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { abrir(false); boton.focus(); } });
    document.addEventListener("mn:idioma", pintar);
    pintar();
  }
}
