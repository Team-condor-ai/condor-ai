import { type NotaFila, infoRegion, regionDe } from "./tipos";

/** Motor del mapa de neuronas: simulación de fuerzas + dibujo en canvas. Sin React ni librerías. */
export type Nodo = { i: number; ruta: string; nombre: string; descripcion: string; region: string; fecha: string; autor: string | null; x: number; y: number; vx: number; vy: number; r: number; grado: number };
type Arista = { a: number; b: number; cruza: boolean };
type Pulso = { e: number; inv: boolean; p: number };
type Info = { cx: number; cy: number; rad: number; n: number };

const AZUL_TENUE = "150,175,255";
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class Motor {
  nodos: Nodo[] = [];
  aristas: Arista[] = [];
  vecinos: number[][] = [];
  info = new Map<string, Info>();
  tx = 0; ty = 0; k = 1; w = 0; h = 0; dpr = 1;
  sucio = true; activo = true; reducido = false;
  hover = -1;
  private ptr = { x: -1, y: -1 };
  foco: Set<number> | null = null;
  private porGrado: number[] = [];
  private resaltadas: Set<string> | null = null;
  private destellos: { i: number; t0: number }[] = [];
  private pulsos: Pulso[] = [];
  private ultimoPulso = 0;
  private raf = 0;
  private ptrs = new Map<number, { x: number; y: number }>();
  private arrastre: { x: number; y: number; movido: number } | null = null;
  private ultimoPinch = 0;
  private ctx: CanvasRenderingContext2D;
  private limpiar: (() => void)[] = [];

  private cv: HTMLCanvasElement;
  private alHover: (n: Nodo | null, x: number, y: number) => void;
  private alAbrir: (ruta: string) => void;

  constructor(cv: HTMLCanvasElement, alHover: (n: Nodo | null, x: number, y: number) => void, alAbrir: (ruta: string) => void) {
    this.cv = cv; this.alHover = alHover; this.alAbrir = alAbrir;
    this.ctx = cv.getContext("2d")!;
    this.reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void, o?: AddEventListenerOptions) => {
      cv.addEventListener(t, f as EventListener, o); this.limpiar.push(() => cv.removeEventListener(t, f as EventListener));
    };
    on("pointerdown", (e) => {
      cv.setPointerCapture(e.pointerId); this.ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
      if (this.ptrs.size === 1) this.arrastre = { x: e.offsetX, y: e.offsetY, movido: 0 };
      else { this.arrastre = null; this.ultimoPinch = this.distPtrs(); }
    });
    on("pointermove", (e) => {
      this.ptr = { x: e.offsetX, y: e.offsetY };
      const prev = this.ptrs.get(e.pointerId);
      if (prev) {
        this.ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
        if (this.ptrs.size === 2) {
          const d = this.distPtrs(); if (this.ultimoPinch > 0) { const m = this.medio(); this.zoom(d / this.ultimoPinch, m.x, m.y); } this.ultimoPinch = d; return;
        }
        if (this.arrastre) { const dx = e.offsetX - prev.x, dy = e.offsetY - prev.y; this.arrastre.movido += Math.abs(dx) + Math.abs(dy); this.tx += dx; this.ty += dy; this.sucio = true; }
      }
      if (!this.arrastre || this.arrastre.movido < 4) this.sondear(e.offsetX, e.offsetY);
    });
    const soltar = (e: PointerEvent) => {
      const a = this.arrastre; this.ptrs.delete(e.pointerId);
      if (a && a.movido < 5 && e.type === "pointerup") { const i = this.nodoEn(e.offsetX, e.offsetY); if (i >= 0) this.alAbrir(this.nodos[i].ruta); }
      if (this.ptrs.size === 0) this.arrastre = null; this.ultimoPinch = 0;
    };
    on("pointerup", soltar); on("pointercancel", soltar);
    on("pointerleave", () => { this.ptr = { x: -1, y: -1 }; if (this.hover >= 0) { this.hover = -1; this.recalcFoco(); this.alHover(null, 0, 0); } });
    on("wheel", (e) => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY); }, { passive: false });
    on("keydown", (e) => {
      const paso = 40; let usado = true;
      if (e.key === "ArrowLeft") this.tx += paso; else if (e.key === "ArrowRight") this.tx -= paso;
      else if (e.key === "ArrowUp") this.ty += paso; else if (e.key === "ArrowDown") this.ty -= paso;
      else if (e.key === "+" || e.key === "=") this.zoom(1.2, this.w / 2, this.h / 2); else if (e.key === "-") this.zoom(1 / 1.2, this.w / 2, this.h / 2);
      else if (e.key === "0") this.ajustar(); else usado = false;
      if (usado) { e.preventDefault(); this.sucio = true; }
    });
    const vis = () => { this.sucio = true; };
    document.addEventListener("visibilitychange", vis); this.limpiar.push(() => document.removeEventListener("visibilitychange", vis));
    const loop = (t: number) => {
      const anima = this.activo && !this.reducido && !document.hidden;
      if (!document.hidden && (this.sucio || (anima && this.nodos.length) || this.destellos.length)) { this.pintar(t, anima); this.sucio = false; }
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destruir() { cancelAnimationFrame(this.raf); this.limpiar.forEach((f) => f()); }

  private distPtrs() { const p = [...this.ptrs.values()]; return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  private medio() { const p = [...this.ptrs.values()]; return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; }

  tamano(w: number, h: number, dpr: number) {
    const primero = this.w === 0;
    this.w = w; this.h = h; this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.sucio = true;
    if (primero && this.nodos.length) this.ajustar();
  }

  zoom(f: number, cx: number, cy: number) {
    const nk = Math.min(7, Math.max(0.3, this.k * f)); const r = nk / this.k;
    this.tx = cx - (cx - this.tx) * r; this.ty = cy - (cy - this.ty) * r; this.k = nk; this.sucio = true;
    if (this.ptr.x >= 0) this.sondear(this.ptr.x, this.ptr.y); // el cursor quieto ahora puede estar sobre otra neurona
  }

  ajustar() {
    if (!this.nodos.length || !this.w) return;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const n of this.nodos) { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); }
    const bw = Math.max(200, x1 - x0) + 120, bh = Math.max(200, y1 - y0) + 120;
    // deja libre abajo el espacio de la leyenda y arriba el de las cifras
    const alto = Math.max(200, this.h - 130);
    this.k = Math.min(this.w / bw, alto / bh, 2.2);
    this.tx = this.w / 2 - ((x0 + x1) / 2) * this.k; this.ty = 34 + alto / 2 - ((y0 + y1) / 2) * this.k; this.sucio = true;
  }

  /** Reconstruye el grafo (conservando la posición de las notas que ya estaban) y lo deja asentado. */
  datos(notas: NotaFila[], enlaces: [string, string][], ocultas: Set<string>) {
    const previas = new Map(this.nodos.map((n) => [n.ruta, n]));
    const vis = notas.filter((n) => !ocultas.has(regionDe(n.ruta)));
    const idx = new Map<string, number>();
    this.nodos = vis.map((n, i) => {
      idx.set(n.ruta, i); const p = previas.get(n.ruta); const rg = infoRegion(regionDe(n.ruta));
      return { i, ruta: n.ruta, nombre: n.nombre, descripcion: n.descripcion, region: regionDe(n.ruta), fecha: n.fecha, autor: n.actualizado_por?.replace(/\s*<.*>/, "") ?? null,
        x: p ? p.x : rg.x + rand(-60, 60), y: p ? p.y : rg.y + rand(-60, 60), vx: 0, vy: 0, r: 3, grado: 0 };
    });
    this.aristas = [];
    for (const [o, d] of enlaces) {
      const a = idx.get(o), b = idx.get(d); if (a === undefined || b === undefined) continue;
      this.aristas.push({ a, b, cruza: this.nodos[a].region !== this.nodos[b].region }); this.nodos[a].grado++; this.nodos[b].grado++;
    }
    this.vecinos = this.nodos.map(() => []);
    for (const e of this.aristas) { this.vecinos[e.a].push(e.b); this.vecinos[e.b].push(e.a); }
    this.porGrado = this.nodos.map((n) => n.i).sort((a, b) => this.nodos[b].grado - this.nodos[a].grado);
    for (const n of this.nodos) n.r = 2.6 + Math.min(6.5, Math.sqrt(n.grado) * 1.2);
    const nuevos = this.nodos.filter((n) => !previas.has(n.ruta)).length;
    this.simular(nuevos > this.nodos.length * 0.3 ? 300 : 70);
    this.medirRegiones(); this.pulsos = []; this.destellos = []; this.hover = -1; this.recalcFoco();
    if (!previas.size) this.ajustar();
    this.sucio = true;
  }

  private simular(ticks: number) {
    const N = this.nodos, A = this.aristas;
    for (let t = 0; t < ticks; t++) {
      const alfa = 0.25 + 0.75 * (1 - t / ticks);
      for (let i = 0; i < N.length; i++) {
        const a = N[i];
        for (let j = i + 1; j < N.length; j++) {
          const b = N[j]; let dx = a.x - b.x, dy = a.y - b.y; let d2 = dx * dx + dy * dy;
          if (d2 > 5200) continue; if (d2 < 1) { dx = rand(-1, 1); dy = rand(-1, 1); d2 = 1; }
          const d = Math.sqrt(d2), f = (95 * alfa) / d2, fx = (dx / d) * f, fy = (dy / d) * f;
          a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
        }
      }
      for (const e of A) {
        const a = N[e.a], b = N[e.b]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1;
        const f = (d - (e.cruza ? 95 : 32)) * (e.cruza ? 0.0032 : 0.02), fx = (dx / d) * f, fy = (dy / d) * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
      for (const n of N) {
        const rg = infoRegion(n.region); n.vx += (rg.x - n.x) * 0.009; n.vy += (rg.y - n.y) * 0.009;
        n.vx *= 0.8; n.vy *= 0.8; n.x += n.vx; n.y += n.vy;
      }
    }
  }

  private medirRegiones() {
    this.info.clear(); const por = new Map<string, Nodo[]>();
    for (const n of this.nodos) por.set(n.region, [...(por.get(n.region) ?? []), n]);
    for (const [id, ns] of por) {
      const cx = ns.reduce((s, n) => s + n.x, 0) / ns.length, cy = ns.reduce((s, n) => s + n.y, 0) / ns.length;
      const ds = ns.map((n) => Math.hypot(n.x - cx, n.y - cy)).sort((a, b) => a - b);
      this.info.set(id, { cx, cy, rad: ds[Math.floor(ds.length * 0.9)] ?? 30, n: ns.length });
    }
  }

  resaltar(r: Set<string> | null) { this.resaltadas = r; this.recalcFoco(); this.sucio = true; }

  destello(ruta: string) {
    const i = this.nodos.findIndex((n) => n.ruta === ruta); if (i < 0) return;
    this.destellos.push({ i, t0: performance.now() }); this.sucio = true;
  }

  private recalcFoco() {
    if (this.hover >= 0) this.foco = new Set([this.hover, ...this.vecinos[this.hover]]);
    else if (this.resaltadas) { const s = new Set<number>(); this.nodos.forEach((n, i) => { if (this.resaltadas!.has(n.ruta)) s.add(i); }); this.foco = s; }
    else this.foco = null;
  }

  private nodoEn(sx: number, sy: number) {
    const wx = (sx - this.tx) / this.k, wy = (sy - this.ty) / this.k; let mejor = -1, md = 1e9;
    for (const n of this.nodos) { const d = Math.hypot(n.x - wx, n.y - wy); if (d < n.r + 6 / this.k && d < md) { md = d; mejor = n.i; } }
    return mejor;
  }

  private sondear(sx: number, sy: number) {
    const i = this.nodoEn(sx, sy);
    if (i !== this.hover) { this.hover = i; this.recalcFoco(); this.sucio = true; this.cv.style.cursor = i >= 0 ? "pointer" : "grab"; }
    this.alHover(i >= 0 ? this.nodos[i] : null, sx, sy);
  }

  private pintar(now: number, anima: boolean) {
    const c = this.ctx, k = this.k, foco = this.foco;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.w, this.h);
    c.setTransform(this.dpr * k, 0, 0, this.dpr * k, this.dpr * this.tx, this.dpr * this.ty);
    this.silueta(c, k);

    // conexiones
    c.lineWidth = 0.7 / Math.sqrt(k);
    for (const cruza of [false, true]) {
      c.strokeStyle = `rgba(${AZUL_TENUE},${(foco ? 0.04 : 0.13) * (cruza ? 0.55 : 1)})`; c.beginPath();
      for (const e of this.aristas) { if (e.cruza !== cruza) continue; const a = this.nodos[e.a], b = this.nodos[e.b]; c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); }
      c.stroke();
    }
    if (foco) {
      c.lineWidth = 1.3 / Math.sqrt(k);
      for (const e of this.aristas) {
        const dentro = this.hover >= 0 ? (e.a === this.hover || e.b === this.hover) : (foco.has(e.a) && foco.has(e.b)); if (!dentro) continue;
        const a = this.nodos[e.a], b = this.nodos[e.b]; c.strokeStyle = infoRegion(a.region).color + (this.hover >= 0 ? "CC" : "66");
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
    }

    // señales que viajan por los enlaces (la firma del mapa)
    if (anima && this.aristas.length) {
      const dt = Math.min(0.05, (now - (this.ultimoT || now)) / 1000); this.ultimoT = now;
      if (this.pulsos.length < 14 && now - this.ultimoPulso > 240) {
        this.pulsos.push({ e: Math.floor(Math.random() * this.aristas.length), inv: Math.random() < 0.5, p: 0 }); this.ultimoPulso = now;
      }
      this.pulsos = this.pulsos.filter((s) => {
        const e = this.aristas[s.e]; if (!e) return false; const a = this.nodos[s.inv ? e.b : e.a], b = this.nodos[s.inv ? e.a : e.b];
        s.p += (dt * 70) / (Math.hypot(b.x - a.x, b.y - a.y) || 1);
        if (s.p >= 1) return false;
        const col = infoRegion(a.region).color;
        for (let q = 0; q < 4; q++) {
          const pp = Math.max(0, s.p - q * 0.035); c.globalAlpha = (1 - q * 0.25) * (foco ? 0.4 : 0.95);
          c.fillStyle = col; c.beginPath(); c.arc(a.x + (b.x - a.x) * pp, a.y + (b.y - a.y) * pp, (2.4 - q * 0.4) / Math.sqrt(k), 0, 6.283); c.fill();
        }
        c.globalAlpha = 1; return true;
      });
    } else this.ultimoT = now;

    // neuronas
    const orden = [...this.nodos].sort((a, b) => (a.region < b.region ? -1 : 1));
    for (const n of orden) {
      const apagada = foco && !foco.has(n.i); const col = infoRegion(n.region).color;
      c.globalAlpha = apagada ? 0.16 : 0.95; c.fillStyle = col; c.beginPath(); c.arc(n.x, n.y, n.r, 0, 6.283); c.fill();
      if (!apagada && (n.grado >= 12 || n.i === this.hover)) { c.globalAlpha = 0.22; c.beginPath(); c.arc(n.x, n.y, n.r + 3.2, 0, 6.283); c.fill(); }
    }
    c.globalAlpha = 1;

    // destello cuando alguien guarda o edita una nota
    this.destellos = this.destellos.filter((d) => {
      const t = (now - d.t0) / 1700; if (t >= 1) return false; const n = this.nodos[d.i]; if (!n) return false;
      for (let q = 0; q < 2; q++) { const tt = Math.max(0, t - q * 0.18); c.globalAlpha = (1 - tt) * 0.9; c.strokeStyle = "#FFFFFF"; c.lineWidth = 1.6 / Math.sqrt(k);
        c.beginPath(); c.arc(n.x, n.y, n.r + 4 + tt * 38, 0, 6.283); c.stroke(); }
      c.globalAlpha = 1; return true;
    });

    // rótulos de las neuronas principales (en pantalla, tamaño fijo, sin solaparse)
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "500 11px Inter, system-ui, sans-serif";
    const cupo = this.hover >= 0 ? 0 : foco ? Math.min(foco.size, 14) : k < 1.25 ? 9 : k < 2 ? 26 : k < 3.4 ? 64 : 150;
    const cand: number[] = this.hover >= 0 ? [this.hover] : foco ? [...foco].sort((a, b) => this.nodos[b].grado - this.nodos[a].grado).slice(0, cupo) : this.porGrado.slice(0, cupo);
    const puestos: number[][] = [];
    for (const i of cand) {
      const n = this.nodos[i]; const x = n.x * k + this.tx, y = (n.y + n.r + 9 / k) * k + this.ty;
      if (x < 0 || y < 0 || x > this.w || y > this.h) continue;
      const txt = Motor.rotulo(n.nombre); const tw = c.measureText(txt).width + 12; const r = [x - tw / 2, y - 9, x + tw / 2, y + 9];
      if (puestos.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) continue;
      puestos.push(r); c.fillStyle = "rgba(8,12,30,.78)"; c.beginPath(); c.roundRect(r[0], r[1], tw, 18, 6); c.fill();
      c.fillStyle = "#E6ECFF"; c.fillText(txt, x, y + 0.5);
    }
    // nombre de cada región
    c.font = "600 11px Inter, system-ui, sans-serif";
    for (const [id, inf] of this.info) {
      const rg = infoRegion(id); if (k > 2.4) continue;
      const x = inf.cx * k + this.tx, y = (inf.cy - inf.rad - 14) * k + this.ty; c.globalAlpha = foco ? 0.35 : 0.9; c.fillStyle = rg.color;
      c.fillText(rg.corto.toUpperCase().split("").join("\u200A"), x, y); c.globalAlpha = 1;
    }
  }
  private ultimoT = 0;

  /** «Meta Ads · 00 - Inicio» → «Meta Ads»; «Stack · 05 - Shopify» → «Shopify». Así las notas «Inicio» no se llaman todas igual. */
  static rotulo(nombre: string): string {
    const p = nombre.split(" · ");
    const s = p.length > 1 ? (/^\d+\s*-\s*Inicio/i.test(p[1]) ? p[0] : p[1].replace(/^\d+\s*-\s*/, "")) : nombre;
    return s.length > 30 ? s.slice(0, 29) + "…" : s;
  }

  /** Dos hemisferios con pliegues sutiles: lo justo para que se lea como cerebro sin ser un dibujo. */
  private silueta(c: CanvasRenderingContext2D, k: number) {
    const lobulo = (cx: number) => {
      for (const [esc, alfa] of [[1, 0.2], [0.8, 0.07], [0.6, 0.06], [0.4, 0.05]] as const) {
        c.beginPath();
        for (let s = 0; s <= 120; s++) {
          const th = (s / 120) * 6.2832, o = 1 + 0.03 * Math.sin(7 * th + esc * 6) + 0.018 * Math.sin(13 * th);
          const x = cx + Math.cos(th) * 305 * esc * o, y = 8 + Math.sin(th) * 292 * esc * o; if (s) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.closePath(); c.strokeStyle = `rgba(${AZUL_TENUE},${alfa})`; c.lineWidth = (esc === 1 ? 1.4 : 1) / Math.sqrt(k); c.stroke();
        if (esc === 1) { c.fillStyle = "rgba(110,155,255,.028)"; c.fill(); }
      }
    };
    lobulo(-190); lobulo(190);
  }
}
