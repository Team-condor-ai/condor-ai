/* Barra única de condorai.cl: desplegable de Soluciones, menú del celular y línea de progreso. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  $$(".cb-desp").forEach((d) => {
    const b = $("button", d);
    const abrir = (v) => { d.classList.toggle("abierto", v); b.setAttribute("aria-expanded", v); };
    b.addEventListener("click", (e) => { e.stopPropagation(); abrir(!d.classList.contains("abierto")); });
    if (matchMedia("(hover: hover)").matches) {
      let t; d.addEventListener("mouseenter", () => { clearTimeout(t); abrir(true); });
      d.addEventListener("mouseleave", () => { t = setTimeout(() => abrir(false), 180); });
    }
    document.addEventListener("click", (e) => { if (!d.contains(e.target)) abrir(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") abrir(false); });
  });
  const barraEl = $(".cb-barra");
  const solida = () => barraEl?.classList.toggle("solida", scrollY > 40 || !!barraEl?.classList.contains("abierta") || !!$(".cb-desp.abierto"));
  addEventListener("scroll", solida, { passive: true }); solida();
  $$(".cb-desp").forEach((d) => new MutationObserver(solida).observe(d, { attributes: true, attributeFilter: ["class"] }));
  const burger = $(".cb-burger"), cajon = $("#cb-cajon");
  if (burger && cajon) {
    const poner = (v) => { cajon.classList.toggle("abierto", v); burger.setAttribute("aria-expanded", v); document.documentElement.style.overflow = v ? "hidden" : ""; barraEl?.classList.toggle("abierta", v); solida(); };
    burger.addEventListener("click", () => poner(!cajon.classList.contains("abierto")));
    cajon.addEventListener("click", (e) => { if (e.target.closest("a")) poner(false); });
  }
  const p = $("#cb-progreso");
  if (p) {
    const f = () => { const m = document.documentElement.scrollHeight - innerHeight; p.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; };
    addEventListener("scroll", f, { passive: true }); f();
  }
})();
