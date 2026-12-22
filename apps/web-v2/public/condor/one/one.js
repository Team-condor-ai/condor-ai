/* Cóndor One · comportamiento del sitio nuevo (portada y Soluciones).
   Sin dependencias propias: usa GSAP + ScrollTrigger si están cargados; si no, todo queda a la vista. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conGsap = typeof gsap !== "undefined" && !reducido;
  if (!conGsap) document.body.classList.add("est");

  /* ── barra: Soluciones desplegable + menú del celular ── */
  $$(".desp").forEach((d) => {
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
  const burger = $(".burger"), cajon = $("#cajon");
  if (burger && cajon) burger.addEventListener("click", () => {
    const v = !cajon.classList.contains("abierto");
    cajon.classList.toggle("abierto", v); burger.setAttribute("aria-expanded", v);
    document.documentElement.style.overflow = v ? "hidden" : "";
  });

  /* ── celular con reels ── */
  const ICO = {
    cam: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="4"/><circle cx="12" cy="13" r="3.4"/><path d="M8 6l1.2-2h5.6L16 6"/></svg>',
    cor: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    com: '<svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
    env: '<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
  };
  const slide = (r, conVideo) => {
    const media = r.t === "vid" && conVideo
      ? `<video src="${r.src}" poster="${r.poster}" muted loop playsinline preload="none"></video>`
      : `<img src="${r.poster || r.src}" alt="" loading="lazy">`;
    return `<div class="reel">${media}<div class="ui-top"><span>Reels</span>${ICO.cam}</div><div class="ui-der">${ICO.cor}${ICO.com}${ICO.env}</div><div class="ui-bajo"><i><img src="/condor/marca/condor-isotipo.svg" alt=""></i>${r.cuenta}<em>Seguir</em></div></div>`;
  };
  $$("[data-reels]").forEach((cont) => {
    let lista; try { lista = JSON.parse(cont.dataset.reels); } catch { return; }
    const n = lista.length;
    cont.innerHTML = `<div class="pista">${lista.map((r) => slide(r, true)).join("")}${slide(lista[0], false)}</div><div class="puntos">${lista.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</div>`;
    const pista = $(".pista", cont), pts = $$(".puntos b", cont), reels = $$(".reel", cont), vids = $$("video", cont);
    let i = 0, visible = false;
    const ver = () => vids.forEach((v) => { if (visible && !cont.dataset.pausa && v.closest(".reel") === reels[i]) { v.preload = "auto"; v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); });
    const ir = () => {
      i++;
      const fin = () => { if (i === n) { i = 0; pista.style.transition = "none"; pista.style.transform = "translateY(0)"; } };
      pista.style.transition = "transform .95s cubic-bezier(.65,0,.35,1)";
      pista.style.transform = `translateY(${-i * 100 / (n + 1)}%)`;
      setTimeout(fin, 980);
      pts.forEach((p, k) => p.classList.toggle("on", k === i % n));
      setTimeout(ver, 450);
    };
    const dur = () => (lista[i % n].t === "vid" ? 6500 : 2800);
    const ciclo = () => setTimeout(() => { if (visible && !document.hidden && !cont.dataset.pausa) ir(); ciclo(); }, dur());
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; ver(); }).observe(cont);
    if (!reducido) ciclo();
    cont._pausar = (v) => { cont.dataset.pausa = v ? "1" : ""; ver(); };
  });

  /* ── navegador que muestra sitios reales (se recorren hacia abajo) ── */
  $$(".web[data-rota]").forEach((w) => {
    const ims = $$(".vista img", w), dots = $$(".dots b", w), url = $(".cromo em", w), vista = $(".vista", w);
    if (ims.length < 2 || reducido) return;
    let k = 0, visible = false;
    const bajar = (img) => {
      if (!img.classList.contains("largo")) return;
      const d = img.offsetHeight - vista.offsetHeight;
      img.style.transform = `translateY(${-Math.max(0, Math.min(d, img.offsetHeight * 0.45))}px)`;
    };
    const mostrar = (j) => {
      const prev = ims[k];
      prev.classList.remove("on"); dots[k]?.classList.remove("on");
      setTimeout(() => { prev.style.transition = "opacity .6s"; prev.style.transform = ""; requestAnimationFrame(() => (prev.style.transition = "")); }, 650);
      k = j; ims[k].classList.add("on"); dots[k]?.classList.add("on");
      if (url) url.textContent = ims[k].dataset.url || "";
      setTimeout(() => bajar(ims[k]), 120);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(w);
    setTimeout(() => bajar(ims[0]), 600);
    setInterval(() => { if (visible && !document.hidden) mostrar((k + 1) % ims.length); }, 4600);
  });

  /* ── marcos con capturas que rotan (ARM, Track) ── */
  $$("[data-marco]").forEach((m) => {
    const ims = $$("img", m), dots = $$(`[data-dots="${m.dataset.marco}"] b`);
    if (ims.length < 2 || reducido) return;
    let k = 0, visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(m);
    setInterval(() => {
      if (!visible || document.hidden) return;
      ims[k].classList.remove("on"); dots[k]?.classList.remove("on");
      k = (k + 1) % ims.length; ims[k].classList.add("on"); dots[k]?.classList.add("on");
    }, 4200);
  });

  /* ── cintas: se duplican para que el loop no tenga corte ── */
  $$(".cinta").forEach((c) => { c.innerHTML += c.innerHTML.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ').replace(/alt="[^"]*"/g, 'alt=""'); });

  /* ── frase que se enciende ── */
  const fr = $("#frase");
  if (fr) fr.innerHTML = fr.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(" ");

  if (!conGsap) {
    $$(".ap").forEach((e) => { e.style.opacity = 1; e.style.transform = "none"; });
    $$("#frase span").forEach((s) => (s.style.color = "#fff"));
    $$(".paso").forEach((p) => p.classList.add("on"));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if ($("#progreso")) gsap.to("#progreso", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
  if ($(".hero h1 .l")) {
    gsap.from(".hero h1 .l > span", { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.14, delay: 0.1 });
    gsap.from(".hero .lockup,.hero .bajada,.hero .acciones,.hero .vals,.hero .modulos,.desliza", { opacity: 0, y: 22, duration: 1.1, ease: "expo.out", stagger: 0.1, delay: 0.45 });
  }
  if ($(".s-hero")) {
    gsap.from(".s-hero .s-marca,.s-hero h1,.s-hero .bajada,.s-hero .acciones,.s-hero .vals", { opacity: 0, y: 26, duration: 1.1, ease: "expo.out", stagger: 0.09 });
    gsap.from(".s-vis > *", { opacity: 0, y: 50, scale: 0.96, duration: 1.3, ease: "expo.out", stagger: 0.12, delay: 0.2 });
  }
  $$(".ap").forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
  if (fr) gsap.to("#frase span", { color: "#fff", stagger: 0.14, ease: "none", scrollTrigger: { trigger: ".pregunta", start: "top 55%", end: "center 40%", scrub: true } });
  if ($("#islas")) ScrollTrigger.create({ trigger: "#islas", start: "top 70%", once: true, onEnter: () => {
    gsap.from(".corte", { scale: 0, duration: 0.6, ease: "back.out(2.4)", stagger: 0.2, delay: 0.7 });
    gsap.fromTo(".isla", { x: 0 }, { x: 5, duration: 0.07, repeat: 5, yoyo: true, delay: 1.3, stagger: 0.12 });
  } });
  $$(".lado").forEach((l) => gsap.from($$("li", l), { opacity: 0, x: l.classList.contains("trad") ? -40 : 40, duration: 0.8, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: l, start: "top 75%" } }));
  const pasos = $$(".paso");
  if ($("#linea-c")) gsap.to("#linea-c", { scaleX: 1, ease: "none", scrollTrigger: { trigger: "#pasos", start: "top 70%", end: "bottom 55%", scrub: 0.5, onUpdate: (s) => pasos.forEach((p, i) => p.classList.toggle("on", s.progress >= i / 3 - 0.02)) } });
  if ($(".ico-fondo")) gsap.fromTo(".ico-fondo", { rotate: -12, scale: 0.85 }, { rotate: 0, scale: 1, ease: "none", scrollTrigger: { trigger: ".cierre", start: "top bottom", end: "bottom bottom", scrub: true } });
  $$(".sol-grid .sol").forEach((s, i) => gsap.from(s, { opacity: 0, y: 50, duration: 1, ease: "expo.out", delay: (i % 3) * 0.08, scrollTrigger: { trigger: s, start: "top 92%" } }));

  /* ── escenario de la portada: un dispositivo cuenta los cuatro servicios ── */
  if (!$("#esc-in")) return;
  const reelsMain = $("#reels-main");
  const mm = gsap.matchMedia();
  mm.add("(min-width: 961px)", () => {
    const p = $$(".esc .panel"), barras = $$(".nav-esc i b"), nn = $("#nn");
    gsap.set(p.slice(1), { opacity: 0, y: 50 });
    gsap.set("#tel-main", { xPercent: 120, opacity: 0, rotate: 8 });
    gsap.set("#tablet", { xPercent: 30, opacity: 0, scale: 0.9 });
    gsap.set("#une", { display: "none" });
    gsap.set("#sol-ov", { display: "flex" });
    gsap.set(".esc-izq,.esc-der,.nav-esc", { opacity: 0, y: 40 });
    const marcas = [1.0, 2.6, 4.2, 5.8];
    const t = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: {
      trigger: "#esc-in", start: "top top", end: "+=520%", pin: true, scrub: 0.7, anticipatePin: 1,
      onUpdate: (s) => {
        const tt = s.progress * t.duration();
        let f = 0; marcas.forEach((m, i) => { if (tt >= m) f = i; });
        nn.textContent = "0" + (f + 1);
        barras.forEach((b, i) => { const ini = marcas[i], fin = marcas[i + 1] ?? t.duration(); gsap.set(b, { scaleX: Math.max(0, Math.min(1, (tt - ini) / (fin - ini))) }); });
        reelsMain?._pausar?.(f !== 1);
      },
    } });
    t.to({}, { duration: 0.6 }, 0)
      .to("#sol-ov", { opacity: 0, y: -60, duration: 0.5 }, 0.6)
      .to(".esc-izq,.esc-der,.nav-esc", { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.9)
      // 01 Sites → 02 Content
      .to(p[0], { opacity: 0, y: -50, duration: 0.5 }, 2.4)
      .to("#web-main", { xPercent: -110, opacity: 0, rotate: -6, duration: 0.8 }, 2.4)
      .to("#tel-main", { xPercent: 0, opacity: 1, rotate: -3, duration: 0.8 }, 2.5)
      .fromTo(p[1], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5 }, 2.7)
      // 02 Content → 03 Ads
      .to(p[1], { opacity: 0, y: -50, duration: 0.5 }, 4.0)
      .to("#reels-main", { opacity: 0, duration: 0.4 }, 4.1).to("#feed", { opacity: 1, duration: 0.4 }, 4.1)
      .to("#tel-main", { rotate: 3, duration: 1 }, 4.0)
      .fromTo(p[2], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5 }, 4.3)
      .to("#pista-feed", { yPercent: -62, duration: 1.4, ease: "none" }, 4.4)
      // 03 Ads → 04 Track
      .to(p[2], { opacity: 0, y: -50, duration: 0.5 }, 5.6)
      .to("#tel-main", { xPercent: -120, opacity: 0, rotate: -10, duration: 0.8 }, 5.6)
      .to("#tablet", { xPercent: 0, opacity: 1, scale: 1, duration: 0.8 }, 5.8)
      .fromTo(p[3], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.5 }, 6.0)
      .to({}, { duration: 0.8 });
  });
  mm.add("(max-width: 960px)", () => { const f = $("#feed"); if (f) f.style.opacity = 1; if (reelsMain) reelsMain.style.display = "none"; });
})();
