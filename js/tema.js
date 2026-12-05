/* Modo claro / oscuro (como en LitFader). Sin elección guardada sigue al sistema. */
{
  const raiz = document.documentElement;
  const boton = document.getElementById("tema");
  const oscuro = () => raiz.dataset.theme ? raiz.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const pintar = () => {
    if (boton) boton.textContent = oscuro() ? "☀" : "☾";
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = oscuro() ? "#0f141c" : "#eef2f6";
  };
  if (boton) boton.addEventListener("click", () => {
    raiz.dataset.theme = oscuro() ? "light" : "dark";
    try { localStorage.setItem("mn_tema", raiz.dataset.theme); } catch (e) {}
    pintar();
  });
  pintar();
}
