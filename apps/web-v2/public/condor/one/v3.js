/* condorai.cl v3: paneles de casos, cifras, videos en celulares y editor de código. */
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, conG = typeof gsap !== "undefined" && !quieto;

  /* paneles de casos: se abren al pasar, y con teclado */
  $$(".casos-p").forEach((g) => $$(".cp", g).forEach((p) => { const on = () => { $$(".cp", g).forEach((x) => x.classList.toggle("on", x === p)); }; p.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && on()); p.addEventListener("focus", on); }));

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

  /* cierre: próximos horarios libres de la agenda (hora de Chile) */
  document.querySelectorAll("[data-agenda]").forEach((c) => {
    const D = $(".fin-d", c), H = $(".fin-h", c), K = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxcG10Y3p5empscGVjdXJsZWtiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNTUwNDgsImV4cCI6MjExMjkzMTA0OH0.3th_B4eDMgqOim-GccjXI0asB_pZZjTSRGV-L3hhvps";
    const pt = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const hoy = `${pt.year}-${pt.month}-${pt.day}`, ahora = +pt.hour * 60 + +pt.minute, dias = [];
    for (let i = 0; dias.length < 5; i++) { const d = new Date(hoy + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + i); if (d.getUTCDay() && !/-(12-25|01-01)$/.test(d.toISOString().slice(0, 10)) && !(i === 0 && ahora > 18 * 60)) dias.push(d); }
    const f = (d) => d.toISOString().slice(0, 10); let turno = 0;
    const ver = async (d, b) => {
      const n = ++turno; D.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); H.innerHTML = "<p>Buscando horarios…</p>";
      try {
        const r = await fetch("https://rqpmtczyzjlpecurlekb.supabase.co/functions/v1/disponibilidad?fecha=" + f(d), { headers: { apikey: K, Authorization: "Bearer " + K }, signal: AbortSignal.timeout(8000) }), j = await r.json(); if (n !== turno) return; if (!r.ok || !j.ok) throw 0;
        const l = []; for (let m = 540; m <= 1230; m += 30) { const h = `${String(Math.floor(m / 60)).padStart(2, "0")}:${m % 60 ? "30" : "00"}`; if (!(j.ocupadas || []).includes(h) && (f(d) !== hoy || m > ahora + 60)) l.push(h); }
        // nueve horas repartidas en el día
        const s = l.length <= 9 ? l : Array.from({ length: 9 }, (_, i) => l[Math.round(i * (l.length - 1) / 8)]);
        H.innerHTML = s.length ? s.map((h) => `<a href="/agendar/?fecha=${f(d)}&hora=${h}">${h}</a>`).join("") : "<p>No quedan horas este día. Prueba con otro.</p>";
      } catch { if (n === turno) H.innerHTML = `<a class="btn tin" href="/agendar/?fecha=${f(d)}">Ver horarios de este día</a>`; }
    };
    dias.forEach((d) => { const b = document.createElement("button"); b.type = "button"; const o = (x) => d.toLocaleDateString("es-CL", { timeZone: "UTC", ...x }).replace(".", ""); b.innerHTML = `${o({ weekday: "short" })}<b>${d.getUTCDate()}</b>${o({ month: "short" })}`; b.onclick = () => ver(d, b); D.append(b); });
    new IntersectionObserver((e, ob) => { if (e.some((x) => x.isIntersecting)) { ob.disconnect(); ver(dias[0], D.firstChild); } }, { rootMargin: "500px" }).observe(c);
  });
})();
