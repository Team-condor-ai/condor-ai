/* Formulario de /contacto/: crea el lead en el portal. Si algo falla, ofrece mandar lo mismo por WhatsApp. */
(() => {
  const f = document.getElementById("ctForm"); if (!f) return;
  const URL_FN = "https://rqpmtczyzjlpecurlekb.supabase.co/functions/v1/contacto-publico";
  const m = f.querySelector(".ct-m"), b = f.querySelector("button[type=submit]"), v = (n) => (f.elements[n]?.value || "").trim();
  const mal = (campo, t) => { m.className = "ct-m mal"; m.textContent = t; campo?.focus(); campo?.setAttribute("aria-invalid", "true"); };
  f.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
  f.addEventListener("submit", async (e) => {
    e.preventDefault(); m.className = "ct-m"; m.textContent = "";
    if (v("nombre").length < 2) return mal(f.elements.nombre, "Escribe tu nombre.");
    if (v("cargo").length < 2) return mal(f.elements.cargo, "Escribe tu cargo.");
    if (v("empresa").length < 2) return mal(f.elements.empresa, "Escribe el nombre de tu empresa.");
    if (!v("tamano")) return mal(f.elements.tamano, "Elige el tamaño de tu empresa.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) return mal(f.elements.email, "Revisa tu correo.");
    if (v("whatsapp").replace(/\D/g, "").length < 8) return mal(f.elements.whatsapp, "Revisa tu WhatsApp.");
    if (!f.querySelector("[name=interes]:checked")) return mal(f.querySelector("[name=interes]"), "Marca al menos un servicio.");
    if (!v("plazo")) return mal(f.elements.plazo, "Elige para cuándo lo necesitas.");
    if (v("mensaje").length < 10) return mal(f.elements.mensaje, "Cuéntanos un poco más de tu desafío.");
    const q = new URLSearchParams(location.search), datos = { nombre: v("nombre"), empresa: v("empresa"), cargo: v("cargo"), tamano: v("tamano"), plazo: v("plazo"), email: v("email"), whatsapp: v("whatsapp"), mensaje: v("mensaje"), website: v("website"), interes: [...f.querySelectorAll("[name=interes]:checked")].map((x) => x.value), utm_source: q.get("utm_source"), utm_medium: q.get("utm_medium"), utm_campaign: q.get("utm_campaign"), utm_content: q.get("utm_content") };
    const wa = "https://wa.me/56979731483?text=" + encodeURIComponent(`Hola, soy ${datos.nombre}, ${datos.cargo} de ${datos.empresa}. ${datos.interes.length ? "Me interesa " + datos.interes.join(", ") + ". " : ""}${datos.mensaje}`);
    b.disabled = true; m.textContent = "Enviando…";
    try {
      const r = await fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) }), j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || "");
      f.innerHTML = '<div class="ct-ok" tabindex="-1"><h2>Recibido.</h2><p></p><a class="btn wa" target="_blank" rel="noopener"><img class="ico-wsp" src="/condor/one/marcas/whatsapp-icon.svg" alt="">Seguir por WhatsApp</a></div>';
      f.querySelector("p").textContent = `Gracias, ${datos.nombre.split(" ")[0]}. Te vamos a contactar para coordinar el siguiente paso. Si es urgente, escríbenos ahora.`; f.querySelector("a").href = wa; f.firstElementChild.focus();
    } catch (err) {
      b.disabled = false; m.className = "ct-m mal"; m.textContent = (err.message && err.message.length < 120 && !/fetch|network|load/i.test(err.message) ? err.message : "No pudimos enviarlo.") + " ";
      const a = document.createElement("a"); a.href = wa; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Mandarlo por WhatsApp"; m.append(a);
    }
  });
})();
