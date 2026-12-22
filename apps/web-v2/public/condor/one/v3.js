/* condorai.cl v3: paneles de casos, cifras, videos en celulares y editor de código. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, conG = typeof gsap !== "undefined" && !quieto;

  /* casos: antes y ahora, y flechas cuando hay más de los que caben */
  $$(".cmp").forEach((c) => { const r = $("input", c); r.addEventListener("input", () => c.style.setProperty("--p", r.value + "%")); });
  $$(".cjs").forEach((g) => {
    const L = $(".cj-l", g), T = $(".cj", g), N = $$(".cj-n button", g); if (!N.length) return;
    const estado = () => { N[0].parentNode.hidden = L.scrollWidth < L.clientWidth + 8; N[0].disabled = L.scrollLeft < 8; N[1].disabled = L.scrollLeft + L.clientWidth > L.scrollWidth - 8; };
    N.forEach((b, i) => b.addEventListener("click", () => L.scrollBy({ left: (i ? 1 : -1) * (T.offsetWidth + 18), behavior: quieto ? "auto" : "smooth" })));
    L.addEventListener("scroll", estado, { passive: true }); addEventListener("resize", estado); estado();
  });

  /* cifras: cuentan una vez al aparecer */
  if (!quieto) $$("[data-cuenta]").forEach((b) => {
    const t = b.firstChild, m = t.textContent.match(/^(\+?)(\d+)/); if (!m) return; const fin = +m[2];
    new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const f = (n) => { const k = Math.min(1, (n - t0) / 1100), v = Math.round(fin * (1 - Math.pow(1 - k, 4))); t.textContent = m[1] + v + " "; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, { threshold: .6 }).observe(b);
  });

  /* banner: el mosaico responde apenas al mouse */
  const plano = $(".mos-plano"), ban = $(".banner.tec");
  if (plano && conG && matchMedia("(hover:hover)").matches) { const x = gsap.quickTo(plano, "x", { duration: 1.4, ease: "power3" }), y = gsap.quickTo(plano, "y", { duration: 1.4, ease: "power3" }); ban.addEventListener("pointermove", (e) => { x((e.clientX / innerWidth - .5) * -36); y((e.clientY / innerHeight - .5) * -26); }); }

  /* videos de los celulares: solo cuando se ven */
  if (!quieto) $$("video[data-auto]").forEach((v) => new IntersectionObserver(([e]) => { if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }, { threshold: .25 }).observe(v));
  /* editor: el código se escribe línea a línea al aparecer */
  $$(".ed").forEach((e) => new IntersectionObserver(([x], o) => { if (x.isIntersecting) { e.classList.add("vis"); o.disconnect(); } }, { threshold: .3 }).observe(e));

  /* descarga de documentos con correo */
  const dl = $("#descarga");
  if (dl) {
    const f = $("form", dl), m = $(".ct-m", dl), b = $("button[type=submit]", dl); let doc = null;
    const bajar = () => { const a = document.createElement("a"); a.href = doc.href; a.download = ""; document.body.append(a); a.click(); a.remove(); };
    const valido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c || "");
    const guardado = () => { try { return localStorage.getItem("condor-correo") || ""; } catch { return ""; } };
    const registrar = (email, website = "") => fetch("https://rqpmtczyzjlpecurlekb.supabase.co/functions/v1/contacto-publico", { method: "POST", keepalive: true, signal: AbortSignal.timeout(6000), headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo: "descarga", email, documento: doc.n, website }) }).catch(() => {});
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-doc]"); if (!a) return; e.preventDefault(); doc = { href: a.getAttribute("href"), n: a.dataset.doc };
      // el correo se pide una sola vez: después, todo se descarga directo
      if (valido(guardado())) { registrar(guardado()); bajar(); return; }
      $("p b", dl).textContent = doc.n; $("form > img", dl).src = doc.href.replace(".pdf", ".jpg"); m.textContent = ""; m.className = "ct-m"; b.disabled = false; b.textContent = "Descargar PDF"; dl.showModal();
    });
    dl.addEventListener("click", (e) => { if (e.target === dl || e.target.closest(".dl-x")) dl.close(); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const email = f.elements.email.value.trim();
      if (!valido(email)) { m.className = "ct-m mal"; m.textContent = "Revisa tu correo."; f.elements.email.focus(); return; }
      b.disabled = true; m.className = "ct-m"; m.textContent = "Preparando la descarga…"; try { localStorage.setItem("condor-correo", email); } catch {}
      // si el registro falla, igual se entrega el documento
      await registrar(email, f.elements.website.value);
      bajar(); m.textContent = "Listo. La descarga comenzó."; b.disabled = false; b.textContent = "Descargar de nuevo";
    });
  }

  /* fichas en abanico */
  $$("[data-aba]").forEach((g) => {
    const D = $$(".aba-v img", g), B = $$(".aba-s button", g), P = $$(".aba-i > div", g);
    const t = D.length, m = Math.floor(t / 2);
    const ir = (n) => { D.forEach((d, i) => { const k = ((i - n + m + t) % t) - m; d.style.setProperty("--d", k); d.style.setProperty("--a", Math.abs(k)); d.style.zIndex = 20 - Math.abs(k); }); B.forEach((b, i) => b.setAttribute("aria-pressed", i === n)); P.forEach((p, i) => { p.hidden = i !== n; }); };
    [B, D].forEach((l) => l.forEach((x, i) => x.addEventListener("click", () => ir(i)))); ir(0);
  });

  /* correo de empresa: se sugiere, no se exige */
  $$("[data-corp]").forEach((c) => { const a = document.getElementById(c.id + "_a"); c.addEventListener("input", () => { a.textContent = /@(gmail|hotmail|outlook|live|yahoo|icloud|me|msn|proton(mail)?)\.[a-z.]{2,}$/i.test(c.value.trim()) ? "Si tienes un correo de tu empresa, te recomendamos usarlo. Si no, puedes continuar con este." : ""; }); });
})();

/* Banner de equipo: el vuelo parte solo y queda en el último cuadro. Con menos movimiento, solo la imagen. */
(function(){var v=document.querySelector(".eq-v");if(!v)return;if(matchMedia("(prefers-reduced-motion:reduce)").matches){v.removeAttribute("src");v.load();return}var p=v.play();if(p)p.catch(function(){})})();
