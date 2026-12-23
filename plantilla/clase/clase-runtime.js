/* Piezas propias de las clases (se suman al timeline "main" que arma plantilla/runtime.js).
 * window.__CLASE lo inyecta plantilla/clase/build-clase.mjs (tiempos absolutos, segundos):
 *   rings  [{id, t0, dur}]          cronómetro (esperas y pausas): anillo que se vacía + segundos que faltan
 *   reps   [{id, n, times}]         contador de repeticiones: muestra la repetición en curso (times = inicio de cada una)
 *   countdowns [{id, t0}]           3-2-1 grande en los 3 segundos antes de arrancar un ejercicio
 *   panels / tips                   entradas y salidas suaves de los paneles y los consejos
 *   cards  [{id, tipo, v0, segs}]   tarjeta «vista de arriba» según un valor v (segs: v va de a → b entre t0 y t1)
 * Todo lo que cambia con el tiempo se dibuja desde un reloj (propiedad-función): seek-safe, sin callbacks.
 */
(function () {
  const X = window.__CLASE;
  // Con el muñeco 2D la línea de tiempo la crea plantilla/runtime.js; con el personaje 3D (clase3d.js) se crea acá.
  window.__timelines = window.__timelines || {};
  let tl = window.__timelines["main"];
  if (!tl) {
    tl = gsap.timeline({ paused: true });
    window.__timelines["main"] = tl;
    tl.fromTo("#hatch", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.0, ease: "power2.out" }, 0.2);
    tl.fromTo("#progress-fill", { scaleX: 0 }, { scaleX: 1, duration: X.total, ease: "none" }, 0);
    tl.fromTo("#gl3d", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.4);
  }
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);
  const f2 = (n) => Math.round(n * 100) / 100;
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }

  // ── Paneles y consejos: entran y salen ─────────────────────────────────────────────────────────────────────────
  const lastEnd = X.total - 0.01;
  X.panels.forEach((p) => {
    const n = `#${p.id} .inner`;
    if (!document.querySelector(n)) return;
    tl.fromTo(n, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", immediateRender: false }, p.start + 0.02);
    if (p.end < lastEnd) tl.to(n, { opacity: 0, duration: 0.25, ease: "power1.in" }, p.end - 0.27);
  });
  X.tips.forEach((p) => {
    const n = `#${p.id} .inner`;
    tl.fromTo(n, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, p.start + 0.05);
    if (p.end < lastEnd) tl.to(n, { opacity: 0, duration: 0.25 }, p.end - 0.27);
  });
  X.countdowns.forEach((c) => {
    for (let i = 0; i < 3; i++) {
      const n = `#cd-${c.id}-${i}`;
      tl.fromTo(n, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out", immediateRender: false }, c.t0 + i);
      tl.to(n, { opacity: 0, duration: 0.2 }, c.t0 + i + 0.75);
    }
  });

  // ── Tarjetas «vista de arriba» ─────────────────────────────────────────────────────────────────────────────────
  const BUILD = {
    // Acostado boca arriba, visto de arriba: hombros fijos en el piso; las piernas (rodillas dobladas) caen a un lado.
    // v −1 … 1 = rodillas a un lado / al medio / al otro.
    torsion(g) {
      el("line", { x1: 22, y1: 86, x2: 230, y2: 86, stroke: "#E8B383", "stroke-width": 20, "stroke-linecap": "round" }, g);
      const legs = el("g", {}, g);
      el("rect", { x: 100, y: 166, width: 22, height: 96, rx: 11, fill: "#3F3F9A" }, legs);
      el("rect", { x: 130, y: 166, width: 22, height: 96, rx: 11, fill: "#3F3F9A" }, legs);
      el("circle", { cx: 111, cy: 250, r: 15, fill: "#31317E" }, legs);
      el("circle", { cx: 141, cy: 250, r: 15, fill: "#31317E" }, legs);
      el("rect", { x: 96, y: 70, width: 60, height: 112, rx: 22, fill: "#2FB3A6" }, g);
      el("circle", { cx: 126, cy: 44, r: 24, fill: "#6B3B1F" }, g);
      el("line", { x1: 14, y1: 62, x2: 238, y2: 62, stroke: "#E85D5D", "stroke-width": 4, "stroke-dasharray": "10 8" }, g);
      return (v) => legs.setAttribute("transform", `rotate(${f2(v * 62)} 126 172)`);
    },
    // Sentado en 90/90 visto de arriba: pierna de adelante y de atrás en L; v −1 … 1 espeja las piernas (cambio de lado).
    "9090"(g) {
      const legs = el("g", {}, g);
      el("line", { x1: 136, y1: 160, x2: 150, y2: 236, stroke: "#3F3F9A", "stroke-width": 30, "stroke-linecap": "round" }, legs);
      el("line", { x1: 150, y1: 236, x2: 58, y2: 250, stroke: "#E8B383", "stroke-width": 20, "stroke-linecap": "round" }, legs);
      el("line", { x1: 146, y1: 150, x2: 222, y2: 166, stroke: "#31317E", "stroke-width": 30, "stroke-linecap": "round" }, legs);
      el("line", { x1: 222, y1: 166, x2: 232, y2: 78, stroke: "#D29A68", "stroke-width": 20, "stroke-linecap": "round" }, legs);
      el("line", { x1: 62, y1: 104, x2: 190, y2: 104, stroke: "#E8B383", "stroke-width": 20, "stroke-linecap": "round" }, g);
      el("rect", { x: 92, y: 88, width: 68, height: 78, rx: 26, fill: "#2FB3A6" }, g);
      el("circle", { cx: 126, cy: 106, r: 25, fill: "#6B3B1F" }, g);
      return (v) => { const k = Math.abs(v) < 0.04 ? 0.04 * (v < 0 ? -1 : 1) : v; legs.setAttribute("transform", `translate(${f2(140 - 140 * k)} 0) scale(${f2(k)} 1)`); };
    },
  };
  const cards = X.cards.map((c) => { const g = $(`cg-${c.id}`); return { c, draw: g && BUILD[c.tipo] ? BUILD[c.tipo](g) : null }; }).filter((x) => x.draw);
  const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;
  const valueAt = (c, t) => {
    let v = c.v0;
    for (const s of c.segs) {
      if (t >= s.t1) v = s.v;
      else { if (t > s.t0) v = v + (s.v - v) * ease((t - s.t0) / (s.t1 - s.t0)); break; }
    }
    return v;
  };
  cards.forEach(({ c }) => {
    const n = $(`card-${c.id}`), t0 = n ? Number(n.dataset.start) : 0;
    tl.fromTo(`#card-${c.id} .inner`, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, t0 + 0.3);
  });

  // ── Reloj: cronómetros, contador, hora de la clase, tarjetas ───────────────────────────────────────────────────
  const rings = X.rings.map((h) => ({ h, ring: $(`ring-${h.id}`), num: $(`num-${h.id}`) })).filter((x) => x.ring);
  const reps = X.reps.map((r) => ({ r, n: $(`rep-${r.id}`) })).filter((x) => x.n);
  const clockEl = $("clock");
  let now = -1;
  function render(t) {
    cards.forEach(({ c, draw }) => draw(valueAt(c, t)));
    rings.forEach(({ h, ring, num }) => {
      const k = Math.max(0, Math.min(1, (t - h.t0) / h.dur));
      ring.setAttribute("stroke-dasharray", `${f2(1 - k)} 1`);
      num.textContent = String(Math.max(0, Math.ceil(h.dur * (1 - k) - 1e-6)));
    });
    reps.forEach(({ r, n }) => {
      let i = 0;
      while (i + 1 < r.times.length && t >= r.times[i + 1] - 0.05) i++;
      const s = String(i + 1);
      if (n.textContent !== s) n.textContent = s;
    });
    if (clockEl) clockEl.textContent = `${fmt(Math.max(0, t))} / ${fmt(X.total)}`;
  }
  const clock = { t: function (v) { if (arguments.length === 0) return now; now = v; render(v); } };
  tl.fromTo(clock, { t: 0 }, { t: X.total, duration: X.total, ease: "none", immediateRender: false }, 0);
  if (X.thumb || X.lab) { tl.set("#athlete", { opacity: 1, y: 0 }, 0); tl.set("#hatch", { opacity: 1, scale: 1 }, 0); }
  render(0);
  tl.seek(0);
})();
