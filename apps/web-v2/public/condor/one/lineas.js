/* Demostraciones de las páginas de línea: un paso activo a la vez. Avanzan solas hasta que alguien elige. */
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce), (max-width: 1000px)").matches; // en celular no avanza sola: la página saltaría
  document.querySelectorAll("[data-dm]").forEach((d) => {
    const B = [...d.querySelectorAll(".dm-l button")], v = d.querySelector(".dm-v"), P = [...v.querySelectorAll(".dm-p")];
    if (d.dataset.dm === "suma") {
      const n = v.querySelector(".sm-n b"), S = [...v.querySelectorAll(".sm-b i")], T = [...v.querySelectorAll("[data-r]")];
      B.forEach((b) => b.addEventListener("click", () => {
        b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
        const c = B.filter((x) => x.getAttribute("aria-pressed") === "true").length, r = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : 3;
        n.textContent = c; S.forEach((s, i) => s.classList.toggle("on", i < c)); T.forEach((t) => (t.hidden = +t.dataset.r !== r));
      }));
      return;
    }
    let on = 0, reloj = 0, elegido = false;
    const ir = (i) => { on = i; v.dataset.on = i; B.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); P.forEach((p, j) => p.classList.toggle("on", j === i)); v.querySelectorAll("[data-d]").forEach((e) => e.classList.toggle("ya", +e.dataset.d <= i)); };
    const parar = () => { clearInterval(reloj); reloj = 0; };
    B.forEach((b, i) => b.addEventListener("click", () => { elegido = true; parar(); ir(i); }));
    d.addEventListener("focusin", () => { elegido = true; parar(); });
    d.addEventListener("pointerenter", parar); d.addEventListener("pointerleave", () => andar());
    let visto = false; const andar = () => { if (visto && !elegido && !quieto && !reloj) reloj = setInterval(() => ir((on + 1) % B.length), 4600); };
    new IntersectionObserver(([e]) => { visto = e.isIntersecting; visto ? andar() : parar(); }, { threshold: .4 }).observe(v);
    ir(0);
  });
})();
/* Cóndor One: la foto fija acompaña a la etapa que se está leyendo. */
(() => {
  const V = [...document.querySelectorAll(".reco-v img")], L = [...document.querySelectorAll(".reco-l li")];
  if (!V.length) return;
  const ver = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const i = L.indexOf(e.target); V.forEach((v, j) => v.classList.toggle("on", j === i)); L.forEach((l, j) => l.classList.toggle("on", j === i)); }), { rootMargin: "-49% 0px -49% 0px" });
  L.forEach((l) => ver.observe(l));
})();
