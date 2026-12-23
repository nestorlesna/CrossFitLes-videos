/* Exercise video runtime — articulated flat athlete rig + data-driven timeline.
 * window.__EX_CONFIG is injected by plantilla/build-index.mjs (all times absolute, seconds).
 * Rig space: unscaled px, near ankle at (0,0) + root offset (rx, ry); y grows downward.
 * Angles in degrees. Segments (s shin, t thigh, b torso, hd head/neck) measured from vertical-UP,
 * + = toward the facing direction (right). Arms (ua upper, fa elbow) measured from vertical-DOWN.
 * Far-side limbs use s2/t2/ua2/fa2. ft/ft2 rotate the feet. g blends free arms → hands on (hx, hy).
 * lr: leg roll (deg) — both legs fall sideways away from the camera; the hip→knee→ankle drop is foreshortened by cos(lr)
 * (supine twist). al: free-arm length factor (1 = full; ~0.2 = arm pointing at the camera, e.g. arms in T lying down).
 * ed: elbow side for the grip IK (+1 bows forward, -1 bows back — rowing, pulls). C.props draws implements
 * (see PROPS below); C.cuts hides the athlete briefly to jump between unrelated poses; C.floorScroll moves the floor.
 * g2 (≥ 0) gives the far arm its own grip blend toward (hx2, hy2) with elbow side ed2 (-1 = follow g): one hand holds, the other is free.
 * wr/wr2: wrist angle (deg, added to the forearm direction); the fingers are drawn only when C.fingers (wrist stretches).
 * cv: spine curve (px): + rounds the back (cat, scapular protraction), − lets it sag (cow). fx: facing (1 right, −1 left;
 * tweening through 0 reads as a pivot turn, flipped around the hip — props in the rig flip too). dh: dumbbell hand
 * (0 near, 1 far). pz: floor-bar / ball depth (0 = behind the athlete, 1 = in front). rp: sled rope (0 hidden, 1 visible)
 * / jump-rope phase (0→1 = one turn; 0 = rope under the feet). ul: upper-arm length factor (elbow pointing at the camera, e.g. cuban press).
 * fl: near forearm length factor (forearm turning toward the camera: band external rotation; see topview mode "er").
 * ll / ll2: drawn length of the near / far leg (1 = full; a leg reaching sideways away from the camera looks short: cossack squat).
 *   The hip still comes from the full-length near chain, so with ll < 1 place the pose with `hip` and the leg straight down.
 * cs: weight shift for the topview mode "cossack" front card (-1 … 1; 0 = centered, 1 = squatting on the near leg).
 */
(function () {
  const C = window.__EX_CONFIG;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (id) => document.getElementById(id);

  const L = { shin: 230, thigh: 240, torso: 280, neck: 32, upper: 172, fore: 160 };
  const FAR = { dx: -22, dy: -4 };
  const KEYS = ["s", "t", "b", "hd", "ua", "fa", "s2", "t2", "ua2", "fa2", "rx", "ry", "ft", "ft2", "hx", "hy", "ed", "g", "lr", "al", "hb", "bf", "bx", "by", "g2", "hx2", "hy2", "ed2", "wr", "wr2", "cv", "fx", "dh", "pz", "rp", "ul", "fl", "ll", "ll2", "cs", "sh"];
  const P = C.poses;

  const rad = (d) => (d * Math.PI) / 180;
  const up = (a, len) => ({ x: Math.sin(rad(a)) * len, y: -Math.cos(rad(a)) * len });
  const down = (a, len) => ({ x: Math.sin(rad(a)) * len, y: Math.cos(rad(a)) * len });
  const add = (p, q) => ({ x: p.x + q.x, y: p.y + q.y });
  const lerp = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });

  function ik(S, T, l1, l2, side) {
    const dx = T.x - S.x, dy = T.y - S.y;
    const d = Math.max(1, Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5));
    const base = Math.atan2(dy, dx);
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const pick = (sg) => ({ x: S.x + Math.cos(base + sg * a) * l1, y: S.y + Math.sin(base + sg * a) * l1 });
    const e1 = pick(1), e2 = pick(-1);
    const E = (e1.x > e2.x) === (side >= 0) ? e1 : e2; // elbow bows forward (side ≥ 0) or back
    return { E, W: { x: S.x + Math.cos(base) * d, y: S.y + Math.sin(base) * d } };
  }

  function solve(st, farSide) {
    const off = farSide ? FAR : { dx: 0, dy: 0 };
    const s = farSide ? st.s2 : st.s, t = farSide ? st.t2 : st.t;
    const ua = farSide ? st.ua2 : st.ua, fa = farSide ? st.fa2 : st.fa;
    // Torso/shoulder come from the NEAR leg chain so both sides share one hip.
    const A0 = { x: st.rx, y: st.ry };
    const K0 = add(A0, up(st.s, L.shin));
    const H0 = add(K0, up(st.t, L.thigh));
    const H = add(H0, { x: off.dx, y: off.dy });
    const roll = Math.cos(rad(st.lr || 0)), fold = (p) => ({ x: p.x, y: H.y + (p.y - H.y) * roll });
    const ll = (farSide ? st.ll2 : st.ll) ?? 1;
    const K = fold(add(H, up(t + 180, L.thigh * ll)));
    const A = fold(add(add(H, up(t + 180, L.thigh * ll)), up(s + 180, L.shin * ll)));
    const S0 = add(H, up(st.b, L.torso));
    const S = st.sh ? { x: S0.x, y: S0.y - st.sh } : S0; // sh: elevación de hombros (encogimiento) sin mover la cabeza
    const N = add(S0, up(st.hd, L.neck));
    const al = st.al ?? 1;
    const fE = add(S, down(ua, L.upper * al * (st.ul ?? 1)));
    const fW = add(fE, down(ua + fa, L.fore * al * (farSide ? 1 : st.fl ?? 1)));
    // hb: 0 → hands target (hx, hy) in rig space; 1 → in the torso frame from the shoulder (hx forward, hy down the torso):
    // the grip travels with the trunk (goblet kettlebell, bar on the back, ball at the chest).
    const hb = st.hb || 0, fw = { x: Math.cos(rad(st.b)), y: Math.sin(rad(st.b)) }, tu = up(st.b, 1);
    const own = farSide && st.g2 >= 0; // far arm with its own grip (g2, hx2, hy2, ed2)
    const hx = own ? st.hx2 : st.hx, hy = own ? st.hy2 : st.hy, gb = own ? st.g2 : st.g;
    const rel = { x: S.x + fw.x * hx - tu.x * hy, y: S.y + fw.y * hx - tu.y * hy };
    const tg = lerp({ x: hx + off.dx, y: hy + off.dy }, { x: rel.x + off.dx, y: rel.y + off.dy }, hb);
    const g = ik(S, tg, L.upper, L.fore, (own ? st.ed2 : st.ed) ?? 1);
    const E = lerp(fE, g.E, gb), W = lerp(fW, g.W, gb);
    const wa = Math.atan2(W.x - E.x, W.y - E.y) * 180 / Math.PI + ((farSide ? st.wr2 : st.wr) || 0);
    return { A, K, H, S, N, E, W, F: add(W, down(wa, 58)) };
  }

  // ── SVG build ───────────────────────────────────────────────────────────────
  const rig = $("rig"), RIG0 = rig.getAttribute("transform");

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    (parent || rig).appendChild(n);
    return n;
  }
  const line = (color, w) => el("line", { stroke: color, "stroke-width": w, "stroke-linecap": "round" });
  const COL = Object.assign({
    skin: "#E8B383", skinFar: "#D29A68", shirt: "#2FB3A6", shorts: "#3F3F9A", shortsFar: "#31317E",
    shoe: "#3B3FA3", shoeFar: "#2C2F80", sole: "#F4F4F4", hair: "#6B3B1F",
  }, C.colors || {});
  const SHOE = "M -40 34 L -40 2 C -40 -14 -24 -18 -10 -16 L 20 -12 C 46 -6 80 2 92 16 L 94 34 Z";
  function shoe(fill) {
    const g = el("g", {});
    el("path", { d: SHOE, fill }, g);
    el("rect", { x: -42, y: 24, width: 138, height: 12, rx: 5, fill: COL.sole }, g);
    for (let i = 0; i < 3; i++)
      el("line", { x1: 4 + i * 14, y1: -12 + i * 3, x2: 10 + i * 14, y2: -2 + i * 3, stroke: COL.sole, "stroke-width": 4, "stroke-linecap": "round" }, g);
    return g;
  }

  const f2 = (v) => v.toFixed(2);
  const setL = (n, p, q) => { n.setAttribute("x1", f2(p.x)); n.setAttribute("y1", f2(p.y)); n.setAttribute("x2", f2(q.x)); n.setAttribute("y2", f2(q.y)); };
  // ── PROPS (implements) — drawn in rig space; parts may follow joints every frame ──
  // rower: { type: "rower", seatY, railY, foot: [x, y], fly: [x, y] }  seat follows the hip, chain + handle follow the hands.
  // kettlebell: { type: "kettlebell", off: [dx, dy] }  handle at the near hand (+off), bell hangs below; drawn under the near arm.
  // barbell: { type: "barbell", off: [dx, dy], r, torso: [fx, dy], at: "fingers" }  plate (side view) on the near hand (+off),
  //          fixed to the trunk (fx forward, dy down the torso from the shoulder: bar on the back / front rack); near plate over the body.
  // armblaster: { type: "armblaster", torso: [fx, dy] }  padded board over the chest strapped to the neck (fx forward, dy down from the shoulder).
  // wallball: { type: "wallball", off, wallX, target, r }  ball at the hands (+off) or free at (bx, by) when the pose has bf: 1;
  //           wall at x = wallX with the target band at y = target (rig px).
  // airbike: { type: "airbike", crank: [x, y], fan: [x, y], fanR, pivot: [x, y], seat: [x, y] }  frame + fan behind the athlete;
  //          crank arms go from crank to each ankle (pedal under the shoe), handles from pivot to each hand, the fan spins with the near crank.
  // pullupbar: { type: "pullupbar", bar: [x, y], postX }  bar seen end-on at `bar` (drawn over the hands) + beam and upright behind.
  const propBack = el("g", {}), propMid = el("g", {}), propFront = el("g", {}), propUpdates = [];
  // Debajo del atleta (primer hijo del rig): piezas de máquina que pasan por detrás del cuerpo.
  const propUnder = document.createElementNS(NS, "g"); rig.insertBefore(propUnder, rig.firstChild);
  // Escenario fijo (cajón): fuera del rig para que el giro (fx) no lo espeje ni el corte (cut) lo esconda.
  const propStatic = document.createElementNS(NS, "g"); propStatic.setAttribute("transform", RIG0); rig.parentNode.insertBefore(propStatic, rig);
  // Por encima del atleta y fuera del rig: lo que el compañero espejado (partner) no debe duplicar (el balón que se pasan).
  const propTop = document.createElementNS(NS, "g"); propTop.setAttribute("transform", RIG0); rig.parentNode.appendChild(propTop);
  const PLATE = "#7C7F86", PLATE_D = "#5E6168", PLATE_L = "#B9BCC2";
  const METAL = "#4A4F5C", METAL_D = "#2E323B", ACCENT = "#E85D5D";
  const PAD = "#1A1A1A", PAD_L = "#3A3A3A"; // tapizado de las máquinas
  // Pila de peso de las máquinas (helper compartido): placas apiladas entre dos guías con el pasador (ACCENT) en la placa
  // `pin` (contada desde arriba). lift(px) sube las placas de arriba del pasador (incluida) y la varilla selectora.
  // x = centro, y = base de la pila (rig px), n placas de alto ph.
  function weightStack(parent, x, y, o = {}) {
    const n = o.n ?? 12, ph = o.ph ?? 22, w = o.w ?? 130, pin = Math.min(n, o.pin ?? 5), top = y - n * ph;
    const guide = o.guide ?? 520;
    el("rect", { x: x - w / 2 - 22, y: y - guide, width: 10, height: guide, fill: METAL }, parent); // guías
    el("rect", { x: x + w / 2 + 12, y: y - guide, width: 10, height: guide, fill: METAL }, parent);
    for (let i = n - 1; i >= pin; i--) // placas de abajo (quietas)
      el("rect", { x: x - w / 2, y: top + i * ph + 2, width: w, height: ph - 3, rx: 3, fill: i % 2 ? PLATE_D : PLATE }, parent);
    const mov = el("g", {}, parent);
    el("rect", { x: x - 5, y: top - 60, width: 10, height: pin * ph + 60, fill: METAL_D }, mov); // varilla selectora
    for (let i = pin - 1; i >= 0; i--)
      el("rect", { x: x - w / 2, y: top + i * ph + 2, width: w, height: ph - 3, rx: 3, fill: i % 2 ? PLATE_D : PLATE }, mov);
    el("rect", { x: x - w / 2 - 4, y: top - 14, width: w + 8, height: 16, rx: 4, fill: METAL_D }, mov); // tapa
    el("circle", { cx: x + w / 2 - 14, cy: top + (pin - 0.5) * ph, r: 9, fill: ACCENT }, mov); // pasador
    const max = o.max ?? guide - n * ph - 40;
    return { top: top - 60, lift: (px) => { const v = Math.max(0, Math.min(max, px)); mov.setAttribute("transform", `translate(0,${f2(-v)})`); return v; } };
  }
  // Helpers de dibujo de máquinas: caño entre dos puntos, punto desde [x, y], tapizado (línea gruesa redondeada).
  const tubeL = (parent, a, b, w, c) => el("line", { x1: f2(a.x), y1: f2(a.y), x2: f2(b.x), y2: f2(b.y), stroke: c || METAL_D, "stroke-width": w, "stroke-linecap": "round" }, parent);
  const P2 = (a) => ({ x: a[0], y: a[1] });
  const unit = (p, q) => { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; return { x: (q.x - p.x) / d, y: (q.y - p.y) / d }; };
  // Palanca con rodillo que sigue a la tibia cercana (sillón de cuádriceps, femorales): eje fijo `pv` (ACCENT, encima de
  // todo), brazo detrás de la pierna y rodillo a `at` px del eje, del lado `side` (+1 = adelante/arriba de la tibia,
  // −1 = atrás/del lado del talón). Devuelve update(n) → ángulo de la tibia (grados) para mover la pila.
  function shinLever(pv, at, side, o = {}) {
    const arm = tubeL(propBack, pv, pv, 20, METAL), knob = el("circle", { r: 10, fill: ACCENT }, propBack);
    const roll = el("g", {}, propFront);
    el("circle", { r: o.r ?? 34, fill: PAD }, roll);
    el("circle", { r: 13, fill: PAD_L }, roll);
    el("circle", { cx: pv.x, cy: pv.y, r: 26, fill: METAL }, propBack);
    el("circle", { cx: pv.x, cy: pv.y, r: 15, fill: ACCENT }, propFront); // eje de la máquina (alinear la rodilla)
    return (n) => {
      const d = unit(n.K, n.A), nr = side > 0 ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x }, off = (o.r ?? 34) + 22;
      const R = { x: pv.x + d.x * at + nr.x * off, y: pv.y + d.y * at + nr.y * off };
      setL(arm, pv, R);
      knob.setAttribute("cx", f2(pv.x + (R.x - pv.x) * 0.62)); knob.setAttribute("cy", f2(pv.y + (R.y - pv.y) * 0.62));
      roll.setAttribute("transform", `translate(${f2(R.x)},${f2(R.y)})`);
      return (Math.atan2(d.y, d.x) * 180) / Math.PI;
    };
  }
  // Asiento + respaldo de las máquinas sentadas: asiento de x0 a x1 con la cara de arriba en y; respaldo desde (bx, y)
  // inclinado `lean` grados (− = hacia atrás) y `len` de largo; perilla (ACCENT) del riel del respaldo. Devuelve la perilla.
  function chair(g, x0, x1, y, bx, lean, len, stand) {
    if (!stand) {
      el("rect", { x: (x0 + x1) / 2 - 18, y: y + 40, width: 36, height: 34 - y - 40, fill: METAL_D }, g); // poste
      el("rect", { x: x0 - 30, y: y + 52, width: x1 - x0 + 30, height: 18, rx: 6, fill: METAL_D }, g); // riel del respaldo
    }
    const u = up(lean, 1), b0 = { x: bx, y: y + 6 }, b1 = { x: bx + u.x * len, y: y + 6 + u.y * len };
    tubeL(g, { x: bx - 10, y: y + 60 }, { x: b0.x + u.x * 120 - 30, y: b0.y + u.y * 120 }, 18); // soporte del respaldo
    tubeL(g, b0, b1, 52, PAD);
    if (!stand) el("rect", { x: x0, y, width: x1 - x0, height: 44, rx: 16, fill: PAD }, g); // asiento
    return el("circle", { cx: bx - 10, cy: y + 61, r: 14, fill: ACCENT }, g);
  }
  (C.props || []).forEach((pr) => {
    if (pr.type === "legpress") {
      // Prensa 45°: asiento + respaldo reclinado (fijos), riel inclinado `ang` grados y carro con plataforma + discos que
      // siguen al tobillo cercano proyectado sobre el riel. hip = cadera de las poses (el riel pasa por ahí);
      // lean = inclinación del respaldo (= b de las poses); stops = tope de seguridad (distancia cadera→tobillo).
      const [hx0, hy0] = pr.hip || [-320, -300], ang = rad(pr.ang ?? 35), lean = pr.lean ?? -45;
      const dir = { x: Math.cos(ang), y: -Math.sin(ang) }, nrm = { x: Math.sin(ang), y: Math.cos(ang) }; // nrm: debajo del riel
      const H0 = { x: hx0, y: hy0 };
      const at = (d, k) => ({ x: H0.x + dir.x * d + nrm.x * k, y: H0.y + dir.y * d + nrm.y * k });
      const g = el("g", {}, propBack);
      const tube = (a, b, w, c) => el("line", { x1: f2(a.x), y1: f2(a.y), x2: f2(b.x), y2: f2(b.y), stroke: c || METAL_D, "stroke-width": w, "stroke-linecap": "round" }, g);
      // base y estructura
      el("rect", { x: hx0 - 330, y: 18, width: 1180, height: 16, rx: 8, fill: METAL_D }, g);
      const r0 = at(170, 190), r1 = at(820, 190);
      tube(r0, r1, 30, METAL); // riel
      tube(r1, { x: r1.x, y: 26 }, 26); // pata delantera
      tube(at(420, 190), { x: at(420, 190).x, y: 26 }, 20);
      tube(r0, { x: r0.x - 40, y: 26 }, 22);
      // asiento + respaldo
      const u = up(lean, 1), back = { x: -u.y, y: u.x }; // back: hacia la espalda (debajo del tronco reclinado)
      const sb = { x: hx0 + back.x * 62, y: hy0 + back.y * 62 }, st = { x: sb.x + u.x * 330, y: sb.y + u.y * 330 };
      tube({ x: sb.x + 30, y: sb.y + 40 }, { x: sb.x + 30, y: 26 }, 26); // poste del asiento
      tube({ x: st.x + 40, y: st.y + 60 }, { x: sb.x - 60, y: 26 }, 20); // soporte del respaldo
      el("line", { x1: f2(sb.x), y1: f2(sb.y), x2: f2(st.x), y2: f2(st.y), stroke: PAD, "stroke-width": 44, "stroke-linecap": "round" }, g);
      el("rect", { x: hx0 - 110, y: hy0 + 44, width: 230, height: 40, rx: 14, fill: PAD }, g); // asiento
      el("rect", { x: hx0 - 70, y: hy0 + 84, width: 120, height: 20, fill: METAL_D }, g);
      el("circle", { cx: f2(sb.x + 20), cy: f2(sb.y + 30), r: 14, fill: ACCENT }, g); // perilla del respaldo
      // manijas (con la traba de seguridad) a los costados del asiento
      const hd = pr.handle || [hx0 + 40, hy0 - 10];
      el("rect", { x: hd[0] - 14, y: hd[1] - 6, width: 28, height: 70, rx: 10, fill: METAL }, g);
      el("rect", { x: hd[0] - 46, y: hd[1] - 16, width: 92, height: 26, rx: 12, fill: PAD }, propFront);
      // tope de seguridad sobre el riel (rojo)
      const sp = at(pr.stops ?? 300, 160);
      el("rect", { x: f2(sp.x - 18), y: f2(sp.y - 18), width: 36, height: 36, rx: 6, fill: ACCENT, transform: `rotate(${f2(-(pr.ang ?? 35))} ${f2(sp.x)} ${f2(sp.y)})` }, g);
      // carro: plataforma (perpendicular al riel) + caja + cuerno con discos
      const car = el("g", {}, propBack), A_ = pr.gap ?? 8; // A_: de la línea del tobillo a la cara de la plataforma (suela)
      const pl = (d, k) => ({ x: dir.x * d + nrm.x * k, y: dir.y * d + nrm.y * k }); // relativo al punto del tobillo
      const poly = (pts, fill, parent) => el("path", { d: "M " + pts.map((p) => `${f2(p.x)} ${f2(p.y)}`).join(" L ") + " Z", fill }, parent || car);
      poly([pl(A_, -175), pl(A_ + 34, -175), pl(A_ + 34, 110), pl(A_, 110)], METAL_D); // plataforma
      poly([pl(A_ + 34, 40), pl(A_ + 230, 40), pl(A_ + 230, 175), pl(A_ + 34, 175)], METAL); // carro
      const horn = pl(A_ + 150, 105);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 92, fill: PLATE }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 66, fill: "none", stroke: PLATE_D, "stroke-width": 6 }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 22, fill: PLATE_L }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 9, fill: "#3A3C41" }, car);
      propUpdates.push((n) => {
        const d = (n.A.x - H0.x) * dir.x + (n.A.y - H0.y) * dir.y;
        const p = at(d, 0);
        car.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`);
      });
    }
    if (pr.type === "legpresslie") {
      // Sled tumbado (prensa horizontal): banco fijo (bench [x0, x1, top]), riel horizontal bajo el banco (rail) y carro
      // con plataforma vertical que corre con el metatarso del pie cercano (ankle = tobillo de la ficha): la suela queda
      // contra la cara de la plataforma y el carro avanza lo que se adelanta la puna. Columna con pila en el extremo del
      // riel y cable a la plataforma; la pila sube con el recorrido. handles = manijas al costado de la cadera.
      const [x0, x1, top] = pr.bench || [-660, -195, -150], A0 = P2(pr.ankle || [95, -186]);
      const ry = pr.rail ?? top + 72, cx = pr.cx ?? x1 + 425, g = el("g", {}, propBack);
      const ry0 = ry - A0.y, gap = pr.gap ?? 10, face = 36 + gap;
      el("rect", { x: x0 - 90, y: 18, width: cx - x0 + 190, height: 16, rx: 8, fill: METAL_D }, g); // base
      el("rect", { x: x0, y: top, width: x1 - x0, height: 46, rx: 16, fill: PAD }, g); // banco
      tubeL(g, { x: x0 + 70, y: top + 46 }, { x: x0 + 70, y: 26 }, 24);
      tubeL(g, { x: x1 - 80, y: top + 46 }, { x: x1 - 80, y: 26 }, 24);
      tubeL(g, { x: x0 + 40, y: top + 54 }, { x: x1 - 30, y: top + 54 }, 18);
      el("rect", { x: x0 + 10, y: top - 22, width: 200, height: 22, rx: 9, fill: PAD_L }, g); // cabecera
      el("circle", { cx: x0 + 76, cy: top + 62, r: 12, fill: ACCENT }, g); // perilla del banco
      const hd = pr.handle || [x1 - 210, top - 32]; // manija al costado de la cadera
      el("rect", { x: hd[0] - 10, y: hd[1], width: 20, height: top - hd[1] + 6, fill: METAL }, g);
      el("rect", { x: hd[0] - 34, y: hd[1] - 14, width: 68, height: 26, rx: 12, fill: PAD }, propFront);
      // riel + columna de la pila
      tubeL(g, { x: x0 + 210, y: ry }, { x: cx, y: ry }, 30, METAL);
      tubeL(g, { x: x0 + 250, y: ry + 12 }, { x: x0 + 250, y: 26 }, 22);
      el("rect", { x: cx - 20, y: -800, width: 40, height: 826, fill: METAL }, g); // columna
      tubeL(g, { x: cx - 4, y: -786 }, { x: cx - 62, y: -786 }, 22, METAL); // brazo de la polea
      const pul = { x: cx - 55, y: -764 };
      el("circle", { cx: pul.x, cy: pul.y, r: 26, fill: METAL }, g);
      el("circle", { cx: pul.x, cy: pul.y, r: 8, fill: ACCENT }, g);
      const ws = weightStack(g, cx + 4, -566, { n: 7, ph: 22, guide: 230, w: 100, pin: 3 }); // pila sobre la columna
      // carro (coords relativas al tobillo A0): guía en el riel, viga, plataforma y almohadilla
      const car = el("g", {}, propBack);
      el("rect", { x: -34, y: ry0 - 26, width: 116, height: 52, rx: 10, fill: METAL }, car); // guía sobre el riel
      el("rect", { x: 56, y: -320, width: 34, height: 442, rx: 8, fill: METAL_D }, car); // viga detrás de la plataforma
      el("rect", { x: face + 10, y: -308, width: 34, height: 430, rx: 6, fill: METAL }, car); // placa
      el("rect", { x: face - 2, y: -300, width: 30, height: 424, rx: 8, fill: PAD }, car); // almohadilla
      el("circle", { cx: 73, cy: -296, r: 13, fill: ACCENT }, car); // anclaje del cable
      const BALL = [55, 36]; // metatarso en coords del zapato (place = tobillo + rotación ft)
      const ballX = (ft) => { const a = rad(ft); return BALL[0] * Math.cos(a) - BALL[1] * Math.sin(a); };
      const cable = el("line", { stroke: "#2A2A2E", "stroke-width": 6 }, propBack);
      let x0c = null;
      propUpdates.push((n, f, st) => {
        const dx = n.A.x + ballX(st.ft ?? -90) - 36, wx = A0.x + dx;
        car.setAttribute("transform", `translate(${f2(dx)},${f2(A0.y)})`);
        setL(cable, { x: wx + 73, y: A0.y - 296 }, pul);
        if (x0c == null) x0c = wx;
        ws.lift(Math.abs(wx - x0c) * 0.7 + (pr.preload ?? 30));
      });
    }
    if (pr.type === "latpulldown") {
      // Jalón al pecho: columna con la pila de peso adelante del atleta (x), viga arriba con la polea sobre la barra
      // (pulley [x, y]), asiento a la altura `seat` y rodillo de muslos `pad` [x, y]. La barra (de punta) va en las manos;
      // el cable va de la polea a las manos y la pila sube lo que se alarga el cable respecto de la pose inicial.
      const cx = pr.x ?? 300, py = pr.pulley || [-215, -1200], seat = pr.seat ?? -186, pad = pr.pad || [-60, -330];
      const g = el("g", {}, propBack);
      el("rect", { x: cx - 120, y: 18, width: 250, height: 16, rx: 8, fill: METAL_D }, g);
      el("rect", { x: cx + 95, y: py[1] - 40, width: 40, height: 34 - py[1] + 40, fill: METAL_D }, g); // columna
      el("rect", { x: py[0] - 40, y: py[1] - 50, width: cx + 135 - py[0] + 40, height: 34, rx: 8, fill: METAL_D }, g); // viga
      const ws = weightStack(g, cx, 10, { n: 14, pin: pr.pin ?? 6, guide: 700 });
      el("circle", { cx: cx, cy: py[1] - 33, r: 26, fill: METAL }, g); // polea de la columna
      const toStack = el("line", { x1: cx, y1: ws.top, x2: cx, y2: py[1] - 33, stroke: "#1A1A1A", "stroke-width": 5 }, g); // cable a la pila
      el("line", { x1: py[0], y1: py[1] - 33 - 26, x2: cx, y2: py[1] - 33 - 26, stroke: "#1A1A1A", "stroke-width": 5 }, g);
      el("circle", { cx: py[0], cy: py[1] - 33, r: 26, fill: METAL }, g); // polea de la barra
      el("circle", { cx: py[0], cy: py[1] - 33, r: 8, fill: ACCENT }, g);
      // asiento + poste + rodillo de muslos
      el("rect", { x: -400, y: seat, width: 300, height: 40, rx: 14, fill: PAD }, g);
      el("rect", { x: -275, y: seat + 40, width: 30, height: 34 - seat - 40, fill: METAL_D }, g);
      el("rect", { x: -380, y: 14, width: 260, height: 20, rx: 6, fill: METAL_D }, g);
      el("line", { x1: -260, y1: seat + 60, x2: cx + 95, y2: seat + 60, stroke: METAL_D, "stroke-width": 20 }, g);
      el("line", { x1: pad[0] - 70, y1: pad[1], x2: pad[0] - 70, y2: seat + 60, stroke: METAL, "stroke-width": 18 }, g);
      el("circle", { cx: pad[0] - 70, cy: pad[1] + 90, r: 12, fill: ACCENT }, g); // perilla de altura del rodillo
      el("line", { x1: pad[0] - 70, y1: pad[1], x2: pad[0], y2: pad[1], stroke: METAL, "stroke-width": 14 }, g);
      el("circle", { cx: pad[0], cy: pad[1], r: 38, fill: PAD }, propMid); // rodillo (sobre los muslos)
      el("circle", { cx: pad[0], cy: pad[1], r: 16, fill: PAD_L }, propMid);
      if (pr.chest) { // almohadilla de pecho (jalón apoyado): colchoneta vertical al frente + brazo al poste
        const [chx, chy] = pr.chest;
        el("rect", { x: chx + 26, y: chy - 12, width: cx + 95 - chx - 26, height: 24, fill: METAL_D }, g);
        el("rect", { x: chx - 26, y: chy - 110, width: 52, height: 220, rx: 22, fill: PAD }, g);
        el("circle", { cx: chx + 26, cy: chy, r: 9, fill: ACCENT }, g);
      }
      const cable = el("line", { stroke: "#1A1A1A", "stroke-width": 5 }, propBack);
      const bar = el("g", {}, propFront);
      el("circle", { r: 24, fill: METAL_D }, bar); // barra de punta, sobre las manos
      el("circle", { r: 10, fill: "#8A8F99" }, bar);
      let L0 = null;
      propUpdates.push((n) => {
        const top = { x: py[0], y: py[1] - 33 + 26 };
        setL(cable, top, n.W);
        bar.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
        const len = Math.hypot(n.W.x - top.x, n.W.y - top.y);
        if (L0 == null) L0 = pr.rest ?? len; // primera pose dibujada (initialPose) = pila apoyada
        toStack.setAttribute("y1", f2(ws.top - ws.lift(len - L0)));
      });
    }
    if (pr.type === "legextension" || pr.type === "seatedlegcurl") {
      // Sillón de cuádriceps / femoral sentado: pila atrás (stack = x), asiento (seat [x0, x1, y]) + respaldo regulable
      // (back [x, lean, len]), manijas (handle [x, y]) y palanca con rodillo que sigue a la tibia (eje fijo pivot [x, y],
      // rodillo a `roll` px del eje: adelante de la tibia en el sillón, atrás del tobillo en el femoral). El femoral suma la
      // traba de muslos (thigh [x, y]). La pila sube k px por grado que gira la tibia respecto de la primera pose dibujada.
      const curl = pr.type === "seatedlegcurl", pv = P2(pr.pivot || [0, -345]), [x0, x1, sy] = pr.seat || [-330, -30, -300];
      const [bx, lean, blen] = pr.back || [x0 + 30, -12, 430], stx = pr.stack ?? -600, hd = pr.handle || [-180, -330];
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: pv.x - stx + 260, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 620 });
      el("rect", { x: stx - 100, y: -640, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: -640, width: 30, height: 674, fill: METAL_D }, g);
      el("line", { x1: stx + 105, y1: sy + 61, x2: x0, y2: sy + 61, stroke: METAL_D, "stroke-width": 18 }, g);
      tubeL(g, { x: pv.x + 40, y: 26 }, { x: pv.x + 10, y: pv.y + 20 }, 34, METAL); // poste del eje
      tubeL(g, { x: x1 - 40, y: sy + 70 }, { x: pv.x + 30, y: sy + 70 }, 18);
      const knob = chair(g, x0, x1, sy, bx, lean, blen);
      el("rect", { x: hd[0] - 10, y: hd[1], width: 20, height: sy - hd[1] + 10, fill: METAL }, g); // manija
      el("rect", { x: hd[0] - 34, y: hd[1] - 14, width: 68, height: 26, rx: 12, fill: PAD }, propFront);
      if (curl && pr.thigh) {
        const tp = P2(pr.thigh); // traba de muslos: almohadilla sobre el muslo, colgada de un brazo que baja del frente
        tubeL(g, { x: pv.x + 30, y: pv.y - 40 }, { x: pv.x + 30, y: tp.y - 120 }, 18);
        tubeL(g, { x: pv.x + 30, y: tp.y - 120 }, { x: tp.x, y: tp.y - 120 }, 18);
        tubeL(g, { x: tp.x, y: tp.y - 120 }, tp, 16, METAL);
        el("circle", { cx: pv.x + 30, cy: tp.y - 120, r: 12, fill: ACCENT }, g);
        const tpad = el("rect", { x: tp.x - 70, y: tp.y - 26, width: 140, height: 52, rx: 24, fill: PAD }, propFront);
        propUpdates.push((n, f, st) => tpad.setAttribute("transform", `translate(0,${f2(-(st.bf || 0) * 90)})`)); // bf 1 = traba abierta
      }
      const lever = shinLever(pv, pr.roll ?? 200, curl ? -1 : 1);
      let a0 = null;
      propUpdates.push((n) => {
        const a = lever(n);
        if (a0 == null) a0 = a;
        ws.lift(Math.abs(a - a0) * (pr.k ?? 2.2));
      });
      void knob;
    }
    if (pr.type === "kneelingcurl") {
      // Femoral arrodillado: las rodillas van sobre la almohadilla baja (knee [x0, x1]) y las manos en las manijas del
      // poste delantero (handle [x, y]); el tronco queda libre, apoyado en los brazos. La palanca del rodillo gira sobre
      // el eje de la rodilla (pivot) y la pila sube k px por grado que gira la tibia desde la primera pose dibujada.
      const pv = P2(pr.pivot || [-140, -330]), stx = pr.stack ?? -740;
      const [kx0, kx1] = pr.knee || [pv.x - 160, pv.x + 40], ky = pv.y + 8;
      const hd = pr.handle || [95, -590], px = hd[0] + 35;
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: px + 90 - stx, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 640 });
      el("rect", { x: stx - 100, y: -640, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: -640, width: 30, height: 674, fill: METAL_D }, g);
      tubeL(g, { x: pv.x + 20, y: 26 }, { x: pv.x + 8, y: pv.y + 34 }, 34, METAL); // poste del eje
      tubeL(g, { x: kx0 + 30, y: ky + 40 }, { x: kx0 + 30, y: 26 }, 22); // patas de la almohadilla
      tubeL(g, { x: kx1 - 30, y: ky + 40 }, { x: kx1 - 30, y: 26 }, 22);
      el("rect", { x: kx0, y: ky, width: kx1 - kx0, height: 44, rx: 18, fill: PAD }, g); // almohadilla de rodillas
      tubeL(g, { x: px, y: 26 }, { x: px, y: hd[1] - 40 }, 26); // poste delantero
      tubeL(g, { x: px, y: hd[1] }, { x: hd[0], y: hd[1] }, 16); // soporte de la manija
      el("rect", { x: hd[0] - 34, y: hd[1] - 14, width: 68, height: 26, rx: 12, fill: PAD }, propFront); // manija
      const lever = shinLever(pv, pr.roll ?? 236, -1);
      let a0 = null;
      propUpdates.push((n) => {
        const a = lever(n);
        if (a0 == null) a0 = a;
        ws.lift(Math.abs(a - a0) * (pr.k ?? 3.0));
      });
    }
    if (pr.type === "lyinglegcurl") {
      // Camilla de femorales: boca abajo, cabeza a la derecha. Colchoneta de x0 a x1 con la cara de arriba en top (con la
      // parte del pecho más alta: chest), manijas adelante (handle [x, y]), pila a la derecha (stack = x) y palanca con
      // rodillo atrás del tobillo (eje pivot [x, y] = rodilla, apenas fuera del borde). Ver lying-leg-curl.
      const pv = P2(pr.pivot || [-240, -460]), top = pr.top ?? -414, x0 = pr.x0 ?? -205, x1 = pr.x1 ?? 430;
      const stx = pr.stack ?? 640, hd = pr.handle || [380, -360], chest = pr.chest ?? 0;
      const g = el("g", {}, propBack);
      el("rect", { x: pv.x - 120, y: 18, width: stx - pv.x + 240, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 560 });
      el("rect", { x: stx - 100, y: -580, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      tubeL(g, { x: pv.x, y: 26 }, pv, 32, METAL); // poste del eje
      tubeL(g, { x: x0 + 60, y: top + 60 }, { x: x0 + 60, y: 26 }, 24);
      tubeL(g, { x: x1 - 80, y: top + 60 }, { x: x1 - 80, y: 26 }, 24);
      tubeL(g, { x: pv.x, y: top + 90 }, { x: stx - 80, y: top + 90 }, 20);
      tubeL(g, { x: hd[0], y: hd[1] }, { x: hd[0] + 40, y: top + 90 }, 16, METAL); // manijas
      el("rect", { x: x0, y: top, width: (x1 - x0) * 0.45, height: 46, rx: 16, fill: PAD }, g); // muslos / cadera
      el("rect", { x: x0 + (x1 - x0) * 0.42, y: top - chest, width: (x1 - x0) * 0.58, height: 46 + chest, rx: 16, fill: PAD }, g); // pecho
      el("rect", { x: hd[0] - 30, y: hd[1] - 14, width: 60, height: 28, rx: 12, fill: PAD }, propFront);
      const lever = shinLever(pv, pr.roll ?? 215, -1);
      let a0 = null;
      propUpdates.push((n) => {
        const a = lever(n);
        if (a0 == null) a0 = a;
        ws.lift(Math.abs(a - a0) * (pr.k ?? 2.0));
      });
    }
    if (pr.type === "hacksquat") {
      // Sentadilla hack: rieles inclinados paralelos al tronco (lean = b de las poses) por detrás de la espalda; el carro
      // (respaldo + hombreras + manijas + discos) sigue a la cadera proyectada sobre el riel. hip = cadera de la primera
      // pose (las demás se mueven sobre la línea del riel), foot [x, y] = tobillo sobre la plataforma fija (plat = grados).
      const H0 = P2(pr.hip || [-170, -430]), lean = pr.lean ?? -40, u = up(lean, 1), bk = { x: u.y, y: -u.x }, fr = { x: -bk.x, y: -bk.y };
      const ft = P2(pr.foot || [0, -60]), plat = pr.plat ?? -12;
      const at = (d, k) => ({ x: H0.x + u.x * d + bk.x * k, y: H0.y + u.y * d + bk.y * k });
      const g = el("g", {}, propBack);
      const [d0, d1] = pr.rail || [-420, 700], r0 = at(d0, 110), r1 = at(d1, 110); // riel
      el("rect", { x: Math.min(r0.x, r1.x) - 140, y: 18, width: Math.abs(r1.x - r0.x) + 420, height: 16, rx: 8, fill: METAL_D }, g);
      tubeL(g, r1, { x: r1.x, y: 26 }, 26);
      tubeL(g, at(300, 110), { x: at(300, 110).x, y: 26 }, 22);
      tubeL(g, r0, r1, 30, METAL);
      const stop = at(pr.stops ?? -220, 110); // tope de seguridad
      el("rect", { x: f2(stop.x - 18), y: f2(stop.y - 18), width: 36, height: 36, rx: 6, fill: ACCENT }, g);
      // plataforma fija bajo la suela
      const pc = { x: ft.x + 28, y: ft.y + 44 };
      el("rect", { x: f2(pc.x - 150), y: f2(pc.y - 4), width: 300, height: 30, rx: 8, fill: METAL_D, transform: `rotate(${plat} ${f2(pc.x)} ${f2(pc.y)})` }, g);
      tubeL(g, { x: pc.x + 60, y: pc.y + 20 }, { x: pc.x + 60, y: 26 }, 26);
      tubeL(g, { x: pc.x - 80, y: pc.y + 20 }, r0, 22);
      // carro
      const car = el("g", {}, propBack), carF = el("g", {}, propFront), L = pr.len ?? 300; // L: cadera → hombro
      tubeL(car, at(-60, 62), at(L + 130, 62), 54, PAD); // respaldo
      tubeL(car, at(-40, 92), at(L + 100, 92), 14, METAL_D);
      const sp = at(L + 6, 24), hd2 = pr.hand || [L - 20, -100], hand = at(hd2[0], hd2[1]); // hombrera (detrás del cuello) y manija
      tubeL(car, at(L + 40, 70), sp, 18, METAL_D);
      el("circle", { cx: f2(sp.x), cy: f2(sp.y), r: 30, fill: PAD }, car);
      tubeL(car, at(L - 50, 70), hand, 16, METAL);
      el("rect", { x: f2(hand.x - 14), y: f2(hand.y - 30), width: 28, height: 60, rx: 12, fill: PAD, transform: `rotate(${lean} ${f2(hand.x)} ${f2(hand.y)})` }, carF);
      const horn = at(L * 0.55, 190);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 88, fill: PLATE }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 62, fill: "none", stroke: PLATE_D, "stroke-width": 6 }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 20, fill: PLATE_L }, car);
      el("rect", { x: f2(hand.x - 8), y: f2(hand.y + 34), width: 16, height: 34, rx: 6, fill: ACCENT }, car); // traba
      propUpdates.push((n) => {
        const d = (n.H.x - H0.x) * u.x + (n.H.y - H0.y) * u.y, tr = `translate(${f2(u.x * d)},${f2(u.y * d)})`;
        car.setAttribute("transform", tr); carF.setAttribute("transform", tr);
      });
    }
    if (pr.type === "pendulum") {
      // Sentadilla péndulo: el carro (respaldo + hombreras + manijas) cuelga de un brazo que gira alrededor de pivot [x, y]
      // (atrás de la cadera); la cadera hace un arco y el tronco gira lo mismo que el brazo (b de las poses = lean + giro).
      // hip = cadera de la primera pose, lean = su b; foot [x, y] = tobillo sobre la plataforma fija (plat = grados).
      const H0 = P2(pr.hip || [-200, -440]), PV = P2(pr.pivot || [-700, -590]), lean = pr.lean ?? -24, u = up(lean, 1);
      const bk = { x: u.y, y: -u.x }, ft = P2(pr.foot || [0, -60]), plat = pr.plat ?? -14, L = pr.len ?? 300;
      const at = (d, k) => ({ x: H0.x + u.x * d + bk.x * k, y: H0.y + u.y * d + bk.y * k });
      const a0 = Math.atan2(H0.y - PV.y, H0.x - PV.x);
      const g = el("g", {}, propBack);
      el("rect", { x: PV.x - 160, y: 18, width: ft.x - PV.x + 420, height: 16, rx: 8, fill: METAL_D }, g);
      tubeL(g, { x: PV.x - 60, y: 26 }, PV, 34, METAL); // parante del eje
      tubeL(g, { x: PV.x + 90, y: 26 }, { x: PV.x + 10, y: PV.y + 30 }, 22);
      const pc = { x: ft.x + 28, y: ft.y + 44 };
      el("rect", { x: f2(pc.x - 150), y: f2(pc.y - 4), width: 300, height: 30, rx: 8, fill: METAL_D, transform: `rotate(${plat} ${f2(pc.x)} ${f2(pc.y)})` }, g);
      tubeL(g, { x: pc.x + 60, y: pc.y + 20 }, { x: pc.x + 60, y: 26 }, 26);
      tubeL(g, { x: pc.x - 70, y: pc.y + 20 }, { x: pc.x - 160, y: 26 }, 22);
      const car = el("g", {}, propBack), carF = el("g", {}, propFront);
      const hb = at(40, 110);
      tubeL(car, PV, hb, 30, METAL); // brazo del péndulo
      const horn = { x: PV.x + (hb.x - PV.x) * 0.42, y: PV.y + (hb.y - PV.y) * 0.42 + 60 };
      tubeL(car, { x: horn.x, y: horn.y - 60 }, horn, 18, METAL_D);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 84, fill: PLATE }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 60, fill: "none", stroke: PLATE_D, "stroke-width": 6 }, car);
      el("circle", { cx: f2(horn.x), cy: f2(horn.y), r: 20, fill: PLATE_L }, car);
      tubeL(car, at(-40, 62), at(L + 130, 62), 54, PAD); // respaldo
      tubeL(car, at(0, 100), at(L + 100, 100), 16, METAL_D);
      const sp = at(L + 6, 24), hd2 = pr.hand || [L - 20, -100], hand = at(hd2[0], hd2[1]); // hombrera (detrás del cuello) y manija
      tubeL(car, at(L + 40, 70), sp, 18, METAL_D);
      el("circle", { cx: f2(sp.x), cy: f2(sp.y), r: 30, fill: PAD }, car);
      tubeL(car, at(L - 50, 70), hand, 16, METAL);
      el("rect", { x: f2(hand.x - 14), y: f2(hand.y - 30), width: 28, height: 60, rx: 12, fill: PAD, transform: `rotate(${lean} ${f2(hand.x)} ${f2(hand.y)})` }, carF);
      el("circle", { cx: PV.x, cy: PV.y, r: 30, fill: METAL_D }, propBack);
      el("circle", { cx: PV.x, cy: PV.y, r: 13, fill: ACCENT }, propBack);
      propUpdates.push((n) => {
        const a = ((Math.atan2(n.H.y - PV.y, n.H.x - PV.x) - a0) * 180) / Math.PI, tr = `rotate(${f2(a)} ${PV.x} ${PV.y})`;
        car.setAttribute("transform", tr); carF.setAttribute("transform", tr);
      });
    }
    if (pr.type === "cable" || pr.type === "cablerow") {
      // Columna de polea con pila de peso (x = centro de la pila, top = alto de la columna) y polea regulable sobre un riel
      // del lado del atleta (pulley [x, y]; perilla ACCENT). Cable de la polea a las manos y accesorio en las manos:
      // att "bar" (barra de punta), "rope" (soga), "handle" (manija). La pila sube lo que se alarga el cable respecto de
      // la primera pose dibujada. cablerow suma el banco bajo (seat [x0, x1, y]) y el apoyo de pies (foot [x, y], ang).
      const cx = pr.x ?? 360, top = pr.top ?? -1500, pu = P2(pr.pulley || [cx - 130, -1300]), tx = pr.track ?? cx - 130;
      const g = el("g", {}, propBack);
      el("rect", { x: cx - 140, y: 18, width: 300, height: 16, rx: 8, fill: METAL_D }, g);
      el("rect", { x: cx + 100, y: top, width: 34, height: 34 - top, fill: METAL_D }, g); // parante de atrás
      el("rect", { x: tx - 14, y: top, width: 28, height: 34 - top, fill: METAL }, g); // riel de la polea
      // techo: la polea puede quedar a la derecha de la pila, asi que el ancho se toma en valor absoluto
      const beamX = Math.min(tx - 20, cx + 154), beamW = Math.max(24, Math.abs(cx + 154 - tx + 20));
      el("rect", { x: beamX, y: top - 24, width: beamW, height: 34, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, cx, 10, { n: 12, pin: pr.pin ?? 5, guide: Math.min(700, -top - 200) });
      el("line", { x1: cx, y1: ws.top, x2: cx, y2: top + 10, stroke: "#1A1A1A", "stroke-width": 5 }, g);
      el("rect", { x: tx - 26, y: pu.y - 34, width: 52, height: 68, rx: 12, fill: METAL_D }, g); // carro de la polea
      el("circle", { cx: tx + 30, cy: pu.y, r: 13, fill: ACCENT }, g); // perilla de altura
      el("circle", { cx: pu.x, cy: pu.y, r: 20, fill: METAL }, g);
      el("circle", { cx: pu.x, cy: pu.y, r: 7, fill: METAL_D }, g);
      if (pr.type === "cablerow") {
        const [x0, x1, sy] = pr.seat || [-520, -120, -170], fp = P2(pr.foot || [40, -110]);
        el("rect", { x: x0, y: sy, width: x1 - x0, height: 40, rx: 14, fill: PAD }, g);
        el("rect", { x: x0 + 30, y: sy + 40, width: 26, height: 34 - sy - 40, fill: METAL_D }, g);
        el("rect", { x: x1 - 56, y: sy + 40, width: 26, height: 34 - sy - 40, fill: METAL_D }, g);
        el("rect", { x: x0 - 20, y: 14, width: cx - x0 + 40, height: 20, rx: 6, fill: METAL_D }, g);
        el("rect", { x: f2(fp.x + 48), y: f2(fp.y - 90), width: 26, height: 180, rx: 8, fill: METAL_D, transform: `rotate(${pr.ang ?? -20} ${f2(fp.x + 60)} ${f2(fp.y)})` }, g);
        tubeL(g, { x: fp.x + 70, y: fp.y + 70 }, { x: fp.x + 90, y: 26 }, 22);
      }
      const cable = el("line", { stroke: "#1A1A1A", "stroke-width": 5 }, propBack);
      const att = pr.att || "bar", front = el("g", {}, att === "bar" ? propFront : propMid), rope = att === "rope" ? tubeL(propMid, { x: 0, y: 0 }, { x: 0, y: 0 }, 14, "#1A1A1A") : null;
      if (att === "bar") { el("circle", { r: 22, fill: METAL_D }, front); el("circle", { r: 9, fill: "#8A8F99" }, front); }
      else if (att === "rope") el("circle", { r: 15, fill: "#1A1A1A" }, front);
      else if (att === "strap") el("rect", { x: -16, y: -18, width: 32, height: 36, rx: 10, fill: "#1A1A1A" }, front);
      else el("rect", { x: -14, y: -32, width: 28, height: 64, rx: 12, fill: "#1A1A1A" }, front);
      let L0 = null;
      propUpdates.push((n) => {
        const H = pr.to === "ankle" ? n.A : n.W;
        const d = unit(H, pu), end = att === "rope" ? { x: H.x + d.x * 70, y: H.y + d.y * 70 } : H;
        setL(cable, pu, end);
        if (rope) setL(rope, end, H);
        front.setAttribute("transform", `translate(${f2(H.x)},${f2(H.y)})`);
        const len = Math.hypot(H.x - pu.x, H.y - pu.y);
        if (L0 == null) L0 = pr.rest ?? len;
        ws.lift((len - L0) * (pr.ratio ?? 1));
      });
    }
    if (pr.type === "cablecrossover") {
      // Cruce de poleas: dos columnas a los costados del atleta (de perfil se superponen detrás de él, la lejana corrida
      // FAR) con las poleas altas en pulley [x, y]; un cable y una manija por mano. La pila sube lo que se alarga el cable.
      const cx = pr.x ?? -260, top = pr.top ?? -1560, pu = P2(pr.pulley || [cx + 70, -1420]);
      const col = (dx, dy, parent) => {
        const g = el("g", { transform: `translate(${dx},${dy})` }, parent);
        el("rect", { x: cx - 150, y: 18, width: 300, height: 16, rx: 8, fill: METAL_D }, g);
        el("rect", { x: cx - 120, y: top, width: 30, height: 34 - top, fill: METAL_D }, g);
        el("rect", { x: cx + 56, y: top, width: 28, height: 34 - top, fill: METAL }, g);
        el("rect", { x: cx - 120, y: top - 24, width: 230, height: 32, rx: 8, fill: METAL_D }, g);
        const ws = weightStack(g, cx - 20, 10, { n: 12, pin: pr.pin ?? 4, guide: 640 });
        el("rect", { x: cx + 44, y: pu.y - 36, width: 52, height: 70, rx: 12, fill: METAL_D }, g);
        el("circle", { cx: cx + 100, cy: pu.y, r: 12, fill: ACCENT }, g);
        el("circle", { cx: pu.x, cy: pu.y, r: 19, fill: METAL }, g);
        return ws;
      };
      const wsF = col(FAR.dx * 3, FAR.dy * 3, propBack), wsN = col(0, 0, propBack);
      const cN = el("line", { stroke: "#1A1A1A", "stroke-width": 5 }, propBack), cF = el("line", { stroke: "#1A1A1A", "stroke-width": 4 }, propBack);
      const hN = el("rect", { x: -13, y: -30, width: 26, height: 60, rx: 11, fill: "#1A1A1A" }, propMid), hF = el("rect", { x: -12, y: -28, width: 24, height: 56, rx: 10, fill: "#1A1A1A" }, propBack);
      let L0 = null;
      propUpdates.push((n, f) => {
        const pf = { x: pu.x + FAR.dx * 3, y: pu.y + FAR.dy * 3 };
        setL(cN, pu, n.W); setL(cF, pf, f.W);
        hN.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`); hF.setAttribute("transform", `translate(${f2(f.W.x)},${f2(f.W.y)})`);
        const len = Math.hypot(n.W.x - pu.x, n.W.y - pu.y);
        if (L0 == null) L0 = pr.rest ?? len;
        const v = (len - L0) * (pr.ratio ?? 1); wsN.lift(v); wsF.lift(v);
      });
    }
    if (pr.type === "chestpress" || pr.type === "shoulderpress" || pr.type === "pecdeck" || pr.type === "lateralraise" || pr.type === "preachercurl" || pr.type === "seateddip") {
      // Máquinas de tren superior sentado: pila atrás (stack = x), asiento (seat [x0, x1, y]) + respaldo (back [x, lean, len];
      // sin back = sin respaldo) y un brazo de palanca desde el eje pivot [x, y] (ACCENT) hasta la manija en la mano cercana:
      //   chestpress / shoulderpress / preachercurl: palanca recta eje → mano (preacher: pivot = codo, con el apoyo inclinado pad [x0, y0, x1, y1]);
      //   seateddip: igual que chestpress, con el eje atrás a la altura del hombro y las manijas a los costados que bajan;
      //   pecdeck: el eje está arriba del hombro y la palanca baja en L hasta la mano (con al < 1 la mano se ve al costado);
      //   lateralraise: almohadilla sobre el brazo (hombro → codo) y eje en el hombro; chest [x, y] = apoyo de pecho.
      // La pila sube k × lo que se movió la mano (lateralraise: el codo) desde la primera pose dibujada.
      const t = pr.type, pv = P2(pr.pivot || [0, -900]), stx = pr.stack ?? -640, [x0, x1, sy] = pr.seat || [-380, -100, -184];
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: Math.max(pv.x, x1) - stx + 260, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: pr.guide ?? 700 });
      const ty = pr.frameTop ?? -1180;
      el("rect", { x: stx - 100, y: ty, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: ty, width: 30, height: 34 - ty, fill: METAL_D }, g);
      el("line", { x1: stx + 105, y1: sy + 61, x2: x0, y2: sy + 61, stroke: METAL_D, "stroke-width": 18 }, g);
      if (pr.back) { const [bx, lean, blen] = pr.back; chair(g, x0, x1, sy, bx, lean, blen, pr.stand); }
      else if (!pr.stand) {
        el("rect", { x: (x0 + x1) / 2 - 18, y: sy + 40, width: 36, height: 34 - sy - 40, fill: METAL_D }, g);
        el("rect", { x: x0, y: sy, width: x1 - x0, height: 44, rx: 16, fill: PAD }, g);
        el("circle", { cx: (x0 + x1) / 2, cy: sy + 90, r: 13, fill: ACCENT }, g); // perilla del asiento
      }
      if (pr.chest) { const c = P2(pr.chest); tubeL(g, { x: c.x + 60, y: c.y + 40 }, { x: c.x + 90, y: sy + 61 }, 18); el("rect", { x: c.x - 22, y: c.y - 110, width: 44, height: 220, rx: 20, fill: PAD }, g); }
      tubeL(g, { x: stx + 105, y: ty + 15 }, { x: pv.x, y: ty + 15 }, 26); // viga hasta el eje
      tubeL(g, { x: pv.x, y: ty + 15 }, pv, 20);
      if (pr.pad) { const [a0, b0, a1, b1] = pr.pad; tubeL(g, { x: a1 + 10, y: b1 + 30 }, { x: a1 + 30, y: 26 }, 22); tubeL(propMid, { x: a0, y: b0 }, { x: a1, y: b1 }, 40, PAD); }
      const arm = el("polyline", { fill: "none", stroke: METAL, "stroke-width": 18, "stroke-linecap": "round", "stroke-linejoin": "round" }, t === "lateralraise" ? propBack : propBack);
      el("circle", { cx: pv.x, cy: pv.y, r: 24, fill: METAL_D }, propBack);
      const axis = el("circle", { cx: pv.x, cy: pv.y, r: 13, fill: ACCENT }, t === "preachercurl" || t === "lateralraise" ? propFront : propBack);
      const grip = t === "lateralraise" ? el("rect", { x: -22, y: -70, width: 44, height: 140, rx: 20, fill: PAD }, propFront)
        : el("rect", { x: -13, y: -32, width: 26, height: 64, rx: 11, fill: "#1A1A1A" }, propMid);
      let W0 = null;
      propUpdates.push((n) => {
        let tip = n.W;
        if (t === "lateralraise") {
          tip = n.E; const a = (Math.atan2(n.E.x - n.S.x, n.E.y - n.S.y) * 180) / Math.PI, m = lerp(n.S, n.E, 0.62);
          const k = Math.max(0.3, Math.min(1, Math.hypot(n.E.x - n.S.x, n.E.y - n.S.y) / L.upper)); // escorzo: brazo hacia la cámara
          grip.setAttribute("transform", `translate(${f2(m.x)},${f2(m.y)}) rotate(${f2(-a)}) scale(1,${f2(k)})`);
          arm.setAttribute("points", `${f2(pv.x)},${f2(pv.y)} ${f2(m.x)},${f2(m.y)}`);
        } else {
          grip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
          const pts = t === "pecdeck" ? [pv, { x: n.W.x, y: pv.y }, n.W] : [pv, n.W];
          arm.setAttribute("points", pts.map((p) => `${f2(p.x)},${f2(p.y)}`).join(" "));
        }
        if (W0 == null) W0 = pr.rest ? P2(pr.rest) : { x: tip.x, y: tip.y };
        ws.lift(Math.hypot(tip.x - W0.x, tip.y - W0.y) * (pr.k ?? 1));
      });
      void axis;
    }
    if (pr.type === "hipthrust") {
      // Hip thrust en máquina: respaldo bajo para la espalda alta (back [x, y] = centro del borde donde apoyan los
      // omóplatos), asiento bajo (seat [x0, x1, y]), almohadilla sobre la cadera que cuelga de una palanca con eje adelante
      // (pivot [x, y]) y pila atrás (stack = x). La almohadilla sigue a la cadera; la pila sube k × lo que sube la cadera.
      const bk = P2(pr.back || [-330, -360]), pv = P2(pr.pivot || [380, -330]), stx = pr.stack ?? -700, [x0, x1, sy] = pr.seat || [-260, 0, -80];
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: pv.x - stx + 260, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 6, guide: 600 });
      el("rect", { x: stx - 100, y: -620, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: -620, width: 30, height: 654, fill: METAL_D }, g);
      tubeL(g, { x: stx + 105, y: -605 }, { x: pv.x, y: -605 }, 24); tubeL(g, { x: pv.x, y: -605 }, pv, 22); tubeL(g, { x: pv.x + 40, y: 26 }, pv, 26);
      tubeL(g, { x: bk.x - 60, y: bk.y + 40 }, { x: bk.x - 80, y: 26 }, 24);
      tubeL(g, { x: bk.x + 10, y: bk.y + 10 }, { x: bk.x - 150, y: bk.y + 120 }, 64, PAD); // respaldo
      el("rect", { x: x0, y: sy, width: x1 - x0, height: 40, rx: 14, fill: PAD }, g);
      el("rect", { x: (x0 + x1) / 2 - 16, y: sy + 40, width: 32, height: 34 - sy - 40, fill: METAL_D }, g);
      const lever = tubeL(propBack, pv, pv, 18, METAL), pad = el("rect", { x: -70, y: -24, width: 140, height: 48, rx: 22, fill: PAD }, propFront);
      el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propBack);
      let y0 = null;
      propUpdates.push((n) => {
        const p = { x: n.H.x + 10, y: n.H.y - 64 };
        setL(lever, pv, p); pad.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`);
        if (y0 == null) y0 = p.y;
        ws.lift((y0 - p.y) * (pr.k ?? 1));
      });
    }
    if (pr.type === "hipabduction" || pr.type === "hipadduction") {
      // Abductores / aductores: sentado, respaldo reclinado, piernas sobre los apoyos (rest [x, y] = pie) y almohadilla en la
      // rodilla (del lado de afuera en abducción, de adentro en aductores: de perfil, la de afuera tapa la rodilla). El
      // movimiento real (abrir / cerrar) se cuenta con la tarjeta topview mode "abd" (clave cs: 0 juntas, 1 abiertas); la pila
      // sube k × cs (abductores) o k × (open − cs) (aductores).
      const stx = pr.stack ?? -640, [x0, x1, sy] = pr.seat || [-380, -60, -300], [bx, lean, blen] = pr.back || [-330, -20, 450];
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: x1 - stx + 380, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 620 });
      el("rect", { x: stx - 100, y: -640, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: -640, width: 30, height: 674, fill: METAL_D }, g);
      el("line", { x1: stx + 105, y1: sy + 61, x2: x0, y2: sy + 61, stroke: METAL_D, "stroke-width": 18 }, g);
      chair(g, x0, x1, sy, bx, lean, blen);
      const rs = P2(pr.rest || [40, -160]);
      tubeL(g, { x: x1 - 20, y: sy + 60 }, { x: rs.x + 40, y: rs.y + 50 }, 18);
      el("rect", { x: rs.x - 40, y: rs.y + 34, width: 120, height: 22, rx: 8, fill: METAL_D }, g); // apoyo de pies
      const kp = el("g", {}, pr.type === "hipabduction" ? propFront : propBack);
      el("rect", { x: -40, y: -46, width: 80, height: 92, rx: 30, fill: PAD }, kp);
      el("circle", { cx: 0, cy: 0, r: 12, fill: PAD_L }, kp);
      propUpdates.push((n, f, st) => {
        kp.setAttribute("transform", `translate(${f2(n.K.x - 10)},${f2(n.K.y)})`);
        ws.lift((pr.type === "hipabduction" ? st.cs || 0 : (pr.open ?? 1) - (st.cs || 0)) * (pr.k ?? 160));
      });
    }
    if (pr.type === "multihip") {
      // Multicadera de pie (multi-hip): columna con la pila atrás (stack = x), carro regulable en altura sobre la columna con
      // el eje de la palanca a la altura de la cadera (pivot [x, y]) y el disco con agujeros (ACCENT = pasador del ángulo).
      // La palanca sigue al muslo cercano hasta el rodillo a `at` px del eje; lado del rodillo con la clave bf de la pose:
      // 1 = adelante del muslo (elevación de rodilla), −1 = atrás (patada de glúteo), 0 = afuera (abducción, encima de la
      // pierna), 2 = adentro (aducción, detrás de la pierna). Manija para las manos (handle [x, y]) y plataforma (deck [x0, x1]).
      // La pila sube k px por grado que gira el muslo + kc × |cs| (abrir / cerrar se ve en la tarjeta topview mode "hip").
      const pv = P2(pr.pivot || [0, -470]), stx = pr.stack ?? -520, at = pr.at ?? 210, hd = P2(pr.handle || [200, -720]);
      const [d0, d1] = pr.deck || [-220, 240];
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: d1 - stx + 130, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 640 });
      el("rect", { x: stx - 100, y: -1000, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: -1000, width: 30, height: 1034, fill: METAL_D }, g);
      tubeL(g, { x: stx + 105, y: -985 }, { x: pv.x - 150, y: -985 }, 24);
      el("rect", { x: pv.x - 170, y: -1000, width: 40, height: 1034, fill: METAL }, g); // columna del carro
      el("rect", { x: pv.x - 190, y: pv.y - 70, width: 80, height: 140, rx: 12, fill: METAL_D }, g); // carro (altura del eje)
      el("circle", { cx: pv.x - 150, cy: pv.y + 100, r: 13, fill: ACCENT }, g); // perilla de altura
      tubeL(g, { x: pv.x - 130, y: pv.y }, pv, 26);
      tubeL(g, { x: hd.x + 30, y: hd.y + 10 }, { x: hd.x + 60, y: 26 }, 22); // parante de la manija
      tubeL(g, { x: pv.x - 130, y: hd.y + 10 }, { x: hd.x + 30, y: hd.y + 10 }, 16);
      el("rect", { x: hd.x - 18, y: hd.y - 30, width: 36, height: 60, rx: 14, fill: PAD }, propMid); // manija
      el("rect", { x: d0, y: 24, width: d1 - d0, height: 10, rx: 4, fill: METAL_D }, propStatic); // plataforma
      el("circle", { cx: pv.x, cy: pv.y, r: 62, fill: METAL_D }, propBack); // disco del ángulo
      for (let i = 0; i < 10; i++) {
        const a = (i * 36 * Math.PI) / 180;
        el("circle", { cx: f2(pv.x + Math.sin(a) * 44), cy: f2(pv.y + Math.cos(a) * 44), r: 7, fill: i === 0 ? ACCENT : "#1E2128" }, propBack);
      }
      const arm = tubeL(propBack, pv, pv, 20, METAL);
      const rollF = el("g", {}, propFront), rollB = el("g", {}, propBack);
      [rollF, rollB].forEach((r) => { el("rect", { x: -34, y: -50, width: 68, height: 100, rx: 30, fill: PAD }, r); el("circle", { r: 12, fill: PAD_L }, r); });
      el("circle", { cx: pv.x, cy: pv.y, r: 15, fill: ACCENT }, propFront); // eje (alineado con la cadera)
      let a0 = null;
      propUpdates.push((n, f, st) => {
        const d = unit(n.H, n.K), side = Math.round(st.bf || 0);
        const nr = side === 1 ? { x: d.y, y: -d.x } : side === -1 ? { x: -d.y, y: d.x } : { x: 0, y: 0 };
        const R = { x: pv.x + d.x * at + nr.x * 52, y: pv.y + d.y * at + nr.y * 52 };
        setL(arm, pv, R);
        const ang = (Math.atan2(d.x, d.y) * 180) / Math.PI, onB = side === 2;
        rollF.setAttribute("opacity", onB ? 0 : 1); rollB.setAttribute("opacity", onB ? 1 : 0);
        [rollF, rollB].forEach((r) => r.setAttribute("transform", `translate(${f2(R.x)},${f2(R.y)}) rotate(${f2(-ang)})`));
        if (a0 == null) a0 = ang;
        ws.lift(Math.abs(ang - a0) * (pr.k ?? 2.2) + Math.abs((st.cs || 0) - (st.by || 0)) * (pr.kc ?? 110)); // by = cs de reposo
      });
    }
    if (pr.type === "lever") {
      // Máquina de palanca genérica (lever): asiento + respaldo, pila atrás (stack = x) y brazo desde el eje pivot [x, y]
      // (a la altura de la cadera) con la almohadilla detrás del muslo cercano: a `at` del muslo y `off` px del lado
      // `side` (−1 = atrás/abajo del muslo). Manijas a los costados (handle [x, y]); el cable va del brazo a la pila y
      // la pila sube k px por grado que gira el muslo desde la primera pose dibujada. padOn: "torso" cuelga la almohadilla
      // del tronco (bisagra de espalda); grip: "hand" pone la manija en la mano y el brazo sigue al puño (jalón).
      const pv = P2(pr.pivot || [-300, -300]), [x0, x1, sy] = pr.seat || [-380, -160, -300];
      const [bx, lean, blen] = pr.back || [x0 + 40, -8, 420], stx = pr.stack ?? x0 - 260;
      const hd = pr.handle || [x1 + 40, sy - 120], at = pr.at ?? 0.72, off = pr.off ?? 56, side = pr.side ?? -1;
      const ty = pr.frameTop ?? -760, handGrip = pr.grip === "hand", padOn = pr.padOn || "thigh";
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: pv.x - stx + 340, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 34 - ty });
      el("rect", { x: stx - 100, y: ty, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: ty, width: 30, height: 34 - ty, fill: METAL_D }, g);
      tubeL(g, { x: pv.x + 96, y: 26 }, { x: pv.x + 30, y: pv.y + 26 }, 34, METAL); // poste del eje
      tubeL(g, { x: pv.x + 130, y: sy + 40 }, { x: pv.x + 130, y: 26 }, 26, METAL); // poste del asiento
      chair(g, x0, x1, sy, bx, lean, blen);
      if (!handGrip) {
        el("rect", { x: hd[0] - 10, y: hd[1], width: 20, height: sy - hd[1] + 10, fill: METAL }, g); // manija
        el("rect", { x: hd[0] - 34, y: hd[1] - 14, width: 68, height: 26, rx: 12, fill: PAD }, propFront);
      }
      const armL = tubeL(propBack, pv, pv, 22, METAL), roll = el("g", {}, propFront);
      if (!handGrip) { el("circle", { r: 36, fill: PAD }, roll); el("circle", { r: 13, fill: PAD_L }, roll); }
      el("circle", { cx: pv.x, cy: pv.y, r: 26, fill: METAL }, propBack);
      el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propFront);
      const cable = el("line", { x1: stx + 105, y1: ty + 15, x2: pv.x, y2: pv.y, stroke: METAL_D, "stroke-width": 12 }, propBack);
      const grip = handGrip ? el("g", {}, propMid) : null;
      if (handGrip) el("rect", { x: -18, y: -54, width: 36, height: 108, rx: 16, fill: "#1A1A1A" }, grip); // manija en la mano
      let a0 = null;
      propUpdates.push((n) => {
        const d = padOn === "torso" ? unit(n.S, n.H) : unit(n.H, n.K), nr = side > 0 ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x };
        const from = padOn === "torso" ? n.S : n.H, to = padOn === "torso" ? n.H : n.K;
        if (handGrip) {
          setL(armL, pv, n.W); grip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
          cable.setAttribute("x2", f2(pv.x + (n.W.x - pv.x) * 0.45)); cable.setAttribute("y2", f2(pv.y + (n.W.y - pv.y) * 0.45));
          const ang = (Math.atan2(n.W.y - pv.y, n.W.x - pv.x) * 180) / Math.PI;
          if (a0 == null) a0 = ang;
          ws.lift(Math.abs(ang - a0) * (pr.k ?? 3.2));
          return;
        }
        const base = { x: from.x + (to.x - from.x) * at, y: from.y + (to.y - from.y) * at };
        const P = { x: base.x + nr.x * off, y: base.y + nr.y * off };
        setL(armL, pv, P); roll.setAttribute("transform", `translate(${f2(P.x)},${f2(P.y)})`);
        cable.setAttribute("x2", f2(pv.x + (P.x - pv.x) * 0.45)); cable.setAttribute("y2", f2(pv.y + (P.y - pv.y) * 0.45));
        const ang = (Math.atan2(d.y, d.x) * 180) / Math.PI;
        if (a0 == null) a0 = ang;
        ws.lift(Math.abs(ang - a0) * (pr.k ?? 3.2));
      });
    }
    if (pr.type === "tbarrow") {
      const pv = P2(pr.pivot || [-420, 8]), br = pr.radius ?? 92, pf = pr.plateFrac ?? 0.8;
      const g = el("g", {}, propBack);
      el("rect", { x: pv.x - 84, y: pv.y - 10, width: 168, height: 36, rx: 10, fill: METAL_D }, g);
      el("path", { d: `M ${f2(pv.x - 62)} ${f2(pv.y + 22)} L ${f2(pv.x)} ${f2(pv.y - 18)} L ${f2(pv.x + 62)} ${f2(pv.y + 22)} Z`, fill: METAL }, g);
      if (pr.pad) {
        // Almohadilla de pecho opcional (remo T con pecho apoyado): pad [x, y, ancho, alto, giro] con poste y base.
        const [px, py, pw, ph, pang = 0] = pr.pad, post = px + pw * 0.09;
        el("rect", { x: post, y: py + ph, width: 22, height: 34 - (py + ph), fill: METAL }, g); // poste
        el("rect", { x: post - 70, y: 18, width: 200, height: 16, rx: 8, fill: METAL_D }, g); // base
        const pg = el("g", {}, g);
        el("rect", { x: px, y: py, width: pw, height: ph, rx: ph / 2, fill: PAD }, pg);
        el("rect", { x: px + 12, y: py + 7, width: pw - 24, height: ph * 0.34, rx: ph * 0.2, fill: PAD_L, opacity: 0.6 }, pg);
        if (pang) pg.setAttribute("transform", `rotate(${f2(pang)} ${f2(px + pw / 2)} ${f2(py + ph / 2)})`);
      }
      el("circle", { cx: pv.x, cy: pv.y, r: 24, fill: METAL }, g);
      el("circle", { cx: pv.x, cy: pv.y, r: 12, fill: ACCENT }, propMid);
      const bar = tubeL(g, pv, pv, 16, METAL), sleeve = tubeL(propMid, pv, pv, 26, METAL_D);
      const mkPlate = (parent, dark) => {
        const q = el("g", {}, parent);
        el("circle", { r: br, fill: dark ? PLATE_D : PLATE }, q);
        el("circle", { r: br * 0.72, fill: "none", stroke: dark ? "#4A4D53" : PLATE_D, "stroke-width": 7 }, q);
        el("circle", { r: br * 0.24, fill: PLATE_L }, q);
        el("circle", { r: br * 0.09, fill: "#3A3C41" }, q);
        for (let i = 0; i < 4; i++) {
          const a = rad(i * 90 + 45);
          el("circle", { cx: f2(Math.cos(a) * br * 0.52), cy: f2(Math.sin(a) * br * 0.52), r: 5, fill: PLATE_D }, q);
        }
        return q;
      };
      const farP = mkPlate(propBack, true), nearP = mkPlate(propMid, false);
      const grip = el("g", {}, propMid);
      el("path", { d: "M -26 0 L 0 -18 L 26 0", fill: "none", stroke: "#101010", "stroke-width": 18, "stroke-linecap": "round", "stroke-linejoin": "round" }, grip);
      el("circle", { cx: -26, cy: 0, r: 6, fill: ACCENT }, grip);
      el("circle", { cx: 26, cy: 0, r: 6, fill: ACCENT }, grip);
      propUpdates.push((n) => {
        const w = n.W, p = lerp(pv, w, pf), a = (Math.atan2(w.y - pv.y, w.x - pv.x) * 180) / Math.PI;
        setL(bar, pv, w); setL(sleeve, p, w);
        farP.setAttribute("transform", `translate(${f2(p.x + FAR.dx * 1.8)},${f2(p.y + FAR.dy * 1.8)})`);
        nearP.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`);
        grip.setAttribute("transform", `translate(${f2(w.x)},${f2(w.y)}) rotate(${f2(a)})`);
      });
    }
    if (pr.type === "leverrow") {
      // Remo sentado en palanca (lever row): asiento + respaldo, almohadilla de pecho al frente, placa de pies y dos
      // manijas independientes en el extremo de los brazos que giran en pivot [x, y]. La cercana sigue a la mano;
      // la lejana sigue a f.W y necesita g2 1 + hx2/hy2 para alternar mientras la otra queda extendida. Los discos
      // van fijos en el bastidor trasero (horn) y el cable acompaña al brazo cercano.
      const pv = P2(pr.pivot || [-330, -160]);
      const [x0, x1, sy] = pr.seat || [-430, -190, -270];
      const [bx, lean, blen] = pr.back || [x0 - 30, -8, 420];
      const [cx, ctop, ch] = pr.chest || [-280, -548, 288];
      const [fpx, fpy] = pr.foot || [132, 18];
      const horn = P2(pr.horn || [cx - 220, -180]), wr = pr.radius ?? 112;
      const g = el("g", {}, propBack);
      el("rect", { x: cx - 320, y: 18, width: fpx - cx + 380, height: 16, rx: 8, fill: METAL_D }, g); // base
      tubeL(g, { x: cx - 300, y: 26 }, { x: cx - 300, y: -790 }, 32, METAL); // columna trasera
      tubeL(g, { x: cx - 300, y: -780 }, { x: cx, y: -780 }, 26, METAL); // viga superior
      tubeL(g, { x: cx, y: -775 }, { x: cx, y: ctop }, 24, METAL); // apoyo de la almohadilla
      tubeL(g, { x: horn.x, y: horn.y }, { x: cx - 300, y: horn.y }, 24, METAL); // eje del peso
      el("circle", { cx: horn.x, cy: horn.y, r: wr, fill: PLATE }, g); // disco (de perfil)
      el("circle", { cx: horn.x, cy: horn.y, r: wr - 18, fill: "none", stroke: PLATE_D, "stroke-width": 10 }, g);
      el("circle", { cx: horn.x, cy: horn.y, r: 26, fill: PLATE_L }, g);
      for (let i = 0; i < 4; i++) {
        const a = rad(i * 90 + 45);
        el("circle", { cx: f2(horn.x + Math.cos(a) * (wr - 46)), cy: f2(horn.y + Math.sin(a) * (wr - 46)), r: 7, fill: PLATE_D }, g);
      }
      chair(g, x0, x1, sy, bx, lean, blen);
      el("rect", { x: cx - 22, y: ctop, width: 44, height: ch, rx: 20, fill: PAD }, g); // almohadilla de pecho
      el("rect", { x: cx - 4, y: ctop + 22, width: 10, height: ch - 44, rx: 5, fill: PAD_L }, g);
      el("rect", { x: fpx - 8, y: fpy - 176, width: 52, height: 34 - (fpy - 176), rx: 16, fill: METAL }, g); // placa de pies
      el("rect", { x: fpx, y: fpy - 166, width: 30, height: 170, rx: 12, fill: PAD }, g);
      el("rect", { x: fpx - 10, y: fpy - 184, width: 56, height: 18, rx: 8, fill: METAL_D }, g); // tope superior
      tubeL(g, { x: fpx + 16, y: 34 }, { x: fpx + 16, y: fpy - 158 }, 26);
      tubeL(g, { x: pv.x - 46, y: 30 }, { x: pv.x, y: pv.y + 18 }, 30, METAL); // poste del eje
      el("circle", { cx: pv.x, cy: pv.y, r: 28, fill: METAL }, g);
      el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propMid);
      const cable = el("line", { x1: horn.x, y1: horn.y, x2: pv.x, y2: pv.y, stroke: METAL_D, "stroke-width": 10 }, g);
      const farOff = pr.farOff ?? -16;
      const armF = tubeL(propBack, pv, pv, 20, METAL_D), linkF = tubeL(propMid, pv, pv, 14, METAL_D), gripF = el("g", {}, propMid);
      el("rect", { x: -14, y: -52, width: 28, height: 104, rx: 13, fill: "#141414" }, gripF);
      el("circle", { r: 9, fill: PLATE_L }, gripF);
      const armN = tubeL(propMid, pv, pv, 24, METAL), gripN = el("g", {}, propMid);
      el("rect", { x: -16, y: -56, width: 32, height: 112, rx: 15, fill: "#101010" }, gripN);
      el("rect", { x: -10, y: -58, width: 20, height: 16, rx: 8, fill: ACCENT }, gripN);
      propUpdates.push((n, f) => {
        setL(armN, pv, n.W); gripN.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
        const fh = { x: f.W.x + farOff, y: f.W.y };
        setL(armF, pv, f.W); setL(linkF, f.W, fh); gripF.setAttribute("transform", `translate(${f2(fh.x)},${f2(fh.y)})`);
        cable.setAttribute("x2", f2(pv.x + (n.W.x - pv.x) * 0.5)); cable.setAttribute("y2", f2(pv.y + (n.W.y - pv.y) * 0.5));
      });
    }
    if (pr.type === "levershrug") {
      // Encogimiento sin agarre (gripless shrug): bastidor al frente con la pila, viga superior con dos poleas y un
      // yugo colgante cuya almohadilla apoya sobre los trapecios; las manijas fijas salen del parante a la altura del
      // pecho. La almohadilla sube con el hombro cercano (clave sh de la pose) y la pila sube k × sh. La máquina está
      // fija: si el atleta se echa atrás, la almohadilla y las manijas quedan fuera de línea.
      const colx = pr.column ?? -640, top = pr.top ?? -1000, stx = pr.stack ?? -790;
      const padX = pr.padX ?? 120, [gripX, gripY] = pr.grip || [-210, -700], pOff = pr.padOff ?? 10;
      const g = el("g", {}, propBack);
      const bx0 = Math.min(stx - 190, colx - 60), bx1 = Math.max(stx + 10, colx + 60);
      const bx2 = Math.min(colx, padX) - 60, bx3 = Math.max(colx, padX) + 60;
      el("rect", { x: bx0, y: 18, width: bx1 - bx0, height: 16, rx: 8, fill: METAL_D }, g); // base
      el("rect", { x: colx - 17, y: top, width: 34, height: 34 - top, fill: METAL_D }, g); // parante delantero
      el("rect", { x: bx2, y: top - 24, width: bx3 - bx2, height: 34, rx: 8, fill: METAL_D }, g); // viga superior
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 6, guide: 890 });
      const p1 = { x: colx + 120, y: top + 20 }, p2 = { x: padX - 20, y: top + 20 };
      [[p1], [p2]].forEach(([p]) => { el("circle", { cx: p.x, cy: p.y, r: 19, fill: METAL }, g); el("circle", { cx: p.x, cy: p.y, r: 7, fill: ACCENT }, g); });
      tubeL(g, { x: colx, y: gripY }, { x: gripX + 20, y: gripY }, 24, METAL); // manubrio fijo al parante
      tubeL(g, { x: colx, y: gripY - 8 }, { x: colx + 150, y: gripY - 120 }, 16, METAL_D); // riostra
      const c1 = tubeL(g, p1, p1, 8, METAL_D), c2 = tubeL(g, p1, p2, 8, METAL_D), c3 = tubeL(propMid, p2, p2, 8, METAL_D);
      const rod = tubeL(g, p2, p2, 16, METAL);
      const yoke = el("g", {}, propBack);
      el("rect", { x: -90, y: -20, width: 180, height: 40, rx: 20, fill: PAD }, yoke); // almohadilla de trapecios
      el("rect", { x: -76, y: -11, width: 152, height: 12, rx: 6, fill: PAD_L, opacity: 0.6 }, yoke);
      const grip = el("g", {}, propMid);
      el("rect", { x: gripX - 15, y: gripY - 55, width: 30, height: 110, rx: 14, fill: "#141414" }, grip); // manija
      el("rect", { x: gripX - 9, y: gripY - 57, width: 18, height: 16, rx: 8, fill: ACCENT }, grip);
      propUpdates.push((n, _f, st) => {
        const padY = n.S.y + pOff;
        yoke.setAttribute("transform", `translate(${f2(padX)},${f2(padY)})`);
        setL(rod, { x: p2.x, y: top + 10 }, { x: padX + 26, y: padY - 18 });
        setL(c3, p2, { x: padX + 26, y: padY - 22 });
        const lift = ws.lift((st.sh || 0) * (pr.k ?? 5));
        setL(c1, { x: stx, y: -314 - lift }, p1);
      });
    }
    if (pr.type === "shruglever") {
      // Encogimiento en palanca de barra al piso: bastidor con poste, barra horizontal a la altura de la cadera con
      // discos grandes y mangos; la barra gira apenas sobre el poste cuando la mano sube con el encogimiento (sh).
      const pv = P2(pr.pivot || [-520, 6]), barY = pr.barY ?? -470, tipX = pr.tip ?? -40;
      const br = pr.radius ?? 104, px = pr.plateX ?? -330, gx = pr.gripX ?? -80;
      const g = el("g", {}, propBack);
      el("rect", { x: pv.x - 110, y: 18, width: 340, height: 16, rx: 8, fill: METAL_D }, g); // base
      el("rect", { x: pv.x - 16, y: barY - 70, width: 32, height: 88 - barY, fill: METAL }, g); // poste
      el("rect", { x: tipX > pv.x ? pv.x + 22 : pv.x - 172, y: 18, width: 150, height: 12, rx: 6, fill: METAL }, g); // larguero
      const bar = el("g", {}, propMid);
      tubeL(bar, { x: pv.x, y: barY }, { x: tipX, y: barY }, 18, METAL);
      el("rect", { x: pv.x - 24, y: barY - 22, width: 48, height: 44, rx: 12, fill: METAL_D }, bar); // collar
      const mkP = (parent, dark, dx) => {
        const q = el("g", {}, parent);
        el("circle", { r: br, fill: dark ? PLATE_D : PLATE }, q);
        el("circle", { r: br * 0.7, fill: "none", stroke: dark ? "#4A4D53" : PLATE_D, "stroke-width": 8 }, q);
        el("circle", { r: br * 0.22, fill: PLATE_L }, q);
        el("circle", { r: br * 0.08, fill: "#3A3C41" }, q);
        for (let i = 0; i < 4; i++) {
          const a = rad(i * 90 + 45);
          el("circle", { cx: f2(Math.cos(a) * br * 0.5), cy: f2(Math.sin(a) * br * 0.5), r: 6, fill: PLATE_D }, q);
        }
        q.setAttribute("transform", `translate(${f2(px + dx)},${f2(barY)})`);
        return q;
      };
      mkP(propBack, true, FAR.dx * 1.4);
      mkP(bar, false, 0);
      el("rect", { x: gx - 44, y: barY - 17, width: 88, height: 34, rx: 15, fill: "#141414" }, bar); // mango
      el("rect", { x: gx - 36, y: barY - 10, width: 20, height: 20, rx: 10, fill: ACCENT }, bar);
      propUpdates.push((n) => {
        const a = Math.atan2(n.W.y - barY, gx - pv.x) * 180 / Math.PI;
        bar.setAttribute("transform", `rotate(${f2(a)} ${f2(pv.x)} ${f2(barY)})`);
      });
    }
    if (pr.type === "kneeltwist") {
      // Torsión arrodillado (lever kneeling twist): almohadilla de rodillas (knee [x0, x1, y]), columna atrás con la pila
      // (stack = x) y un eje a la altura del pecho (pivot [x, y]) con el brazo y las manijas a la mano cercana. El giro es
      // horizontal (se cuenta con la tarjeta topview "ktw"); la pila sube k px por |cs| de la pose.
      const pv = P2(pr.pivot || [-140, -520]), [kx0, kx1, ky] = pr.knee || [-280, 30, -90];
      const stx = pr.stack ?? -720, ty = pr.frameTop ?? -900;
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: kx1 + 190 - stx, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 34 - ty });
      el("rect", { x: stx - 100, y: ty, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: ty, width: 30, height: 34 - ty, fill: METAL_D }, g);
      tubeL(g, { x: stx + 105, y: ty + 15 }, { x: pv.x, y: ty + 15 }, 24);
      tubeL(g, { x: pv.x, y: ty + 15 }, { x: pv.x, y: pv.y + 20 }, 32, METAL); // columna del eje
      tubeL(g, { x: kx0 + 30, y: ky + 46 }, { x: kx0 + 30, y: 26 }, 24);
      tubeL(g, { x: kx1 - 30, y: ky + 46 }, { x: kx1 - 30, y: 26 }, 24);
      el("rect", { x: kx0, y: ky, width: kx1 - kx0, height: 46, rx: 18, fill: PAD }, g); // almohadilla de rodillas
      el("circle", { cx: pv.x, cy: pv.y, r: 30, fill: METAL_D }, propBack);
      el("circle", { cx: pv.x, cy: pv.y, r: 16, fill: ACCENT }, propFront);
      const armL = tubeL(propBack, pv, pv, 24, METAL), grips = el("g", {}, propMid);
      el("rect", { x: -18, y: -54, width: 36, height: 108, rx: 16, fill: "#1A1A1A" }, grips);
      propUpdates.push((n, f, st) => {
        setL(armL, pv, n.W); grips.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
        ws.lift(Math.abs(st.cs || 0) * (pr.k ?? 210));
      });
    }
    if (pr.type === "multipress") {
      // Press múltiple (multi press): riel en arco (rail [x0, y0, x1, y1] = de la cadera más adelante/erguida a la más
      // atrás/reclinada) con el carro del asiento y el pasador (ACCENT) que traba la posición. El asiento y el respaldo siguen
      // a la cadera y al tronco de la pose (b = ángulo del respaldo: ~−8 hombros, ~−40 inclinado, ~−72 pecho). Palanca desde
      // el eje pivot [x, y] hasta la manija en la mano cercana. La pila (stack = x) sube k × lo que se estira el codo.
      const pv = P2(pr.pivot || [-120, -1100]), stx = pr.stack ?? -900, [rx0, ry0, rx1, ry1] = pr.rail || [-240, -230, -300, -270];
      const g = el("g", {}, propBack);
      el("rect", { x: rx1 - 520, y: 18, width: stx - rx1 + 650, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 700 });
      const ty = pr.frameTop ?? -1180;
      el("rect", { x: stx - 100, y: ty, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: ty, width: 30, height: 34 - ty, fill: METAL_D }, g);
      tubeL(g, { x: stx + 105, y: ty + 15 }, { x: pv.x, y: ty + 15 }, 26); tubeL(g, { x: pv.x, y: ty + 15 }, pv, 20);
      tubeL(g, { x: pv.x + 60, y: ty + 15 }, { x: pv.x + 120, y: 26 }, 24); // parante delantero
      const r0 = { x: rx0 + 10, y: ry0 + 130 }, r1 = { x: rx1 - 40, y: ry1 + 150 }, mid = { x: (r0.x + r1.x) / 2 + 40, y: (r0.y + r1.y) / 2 + 60 };
      el("path", { d: `M ${f2(r0.x)} ${f2(r0.y)} Q ${f2(mid.x)} ${f2(mid.y)} ${f2(r1.x)} ${f2(r1.y)}`, fill: "none", stroke: METAL_D, "stroke-width": 26, "stroke-linecap": "round" }, g); // riel
      tubeL(g, { x: r0.x + 20, y: r0.y }, { x: r0.x + 40, y: 26 }, 22); tubeL(g, { x: r1.x, y: r1.y }, { x: r1.x - 30, y: 26 }, 22);
      for (let i = 0; i <= 4; i++) { const t = i / 4, q = 1 - t; el("circle", { cx: f2(q * q * r0.x + 2 * q * t * mid.x + t * t * r1.x), cy: f2(q * q * r0.y + 2 * q * t * mid.y + t * t * r1.y), r: 6, fill: "#1E2128" }, g); } // agujeros del riel
      const car = el("g", {}, propBack), back = tubeL(car, { x: 0, y: 0 }, { x: 0, y: 0 }, 52, PAD), seat = tubeL(car, { x: 0, y: 0 }, { x: 0, y: 0 }, 44, PAD);
      const post = tubeL(car, { x: 0, y: 0 }, { x: 0, y: 0 }, 22), knob = el("circle", { r: 14, fill: ACCENT }, car);
      const arm = el("polyline", { fill: "none", stroke: METAL, "stroke-width": 18, "stroke-linecap": "round" }, propBack);
      el("circle", { cx: pv.x, cy: pv.y, r: 24, fill: METAL_D }, propBack); el("circle", { cx: pv.x, cy: pv.y, r: 13, fill: ACCENT }, propBack);
      const grip = el("rect", { x: -13, y: -32, width: 26, height: 64, rx: 11, fill: "#1A1A1A" }, propMid);
      propUpdates.push((n, f, st) => {
        const b = st.b || 0, u = up(b, 1), bk = { x: u.y, y: -u.x }; // bk: del lado de la espalda
        const h0 = { x: n.H.x + bk.x * 44, y: n.H.y + bk.y * 44 + 30 };
        setL(back, { x: h0.x + u.x * 40, y: h0.y + u.y * 40 }, { x: h0.x + u.x * 470, y: h0.y + u.y * 470 });
        const sa = rad(90 + b * 0.3), sd = { x: Math.sin(sa), y: -Math.cos(sa) };
        setL(seat, { x: n.H.x - sd.x * 60, y: n.H.y + 52 - sd.y * 60 }, { x: n.H.x + sd.x * 150, y: n.H.y + 52 + sd.y * 150 });
        const t = Math.max(0, Math.min(1, Math.abs(rx0 - rx1) > 1 ? (n.H.x - rx0) / (rx1 - rx0) : 0)), q = 1 - t;
        const rp = { x: q * q * r0.x + 2 * q * t * mid.x + t * t * r1.x, y: q * q * r0.y + 2 * q * t * mid.y + t * t * r1.y };
        setL(post, { x: n.H.x, y: n.H.y + 70 }, rp); setC(knob, rp);
        arm.setAttribute("points", `${f2(pv.x)},${f2(pv.y)} ${f2(n.W.x)},${f2(n.W.y)}`);
        grip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
        const e1 = unit(n.E, n.S), e2 = unit(n.E, n.W), ext = (Math.acos(Math.max(-1, Math.min(1, e1.x * e2.x + e1.y * e2.y))) * 180) / Math.PI;
        ws.lift(Math.max(0, ext - (pr.rest ?? 70)) * (pr.k ?? 2.4));
      });
    }
    if (pr.type === "standingcalf" || pr.type === "seatedcalf") {
      // Gemelos: escalón (step [x0, x1, y] = cara de arriba) bajo la punta del pie y almohadilla que sigue al cuerpo:
      // de pie = hombreras sobre los hombros (carro en un riel vertical, column = x); sentado = almohadilla sobre los muslos
      // cerca de la rodilla (seat [x0, x1, y]) con la palanca al eje pivot [x, y]. La pila (o los discos) sube con el cuerpo.
      const [s0, s1, syp] = pr.step || [-20, 140, -40], stx = pr.stack ?? -560, sitting = pr.type === "seatedcalf";
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: s1 - stx + 260, height: 16, rx: 8, fill: METAL_D }, g);
      el("rect", { x: s0, y: syp, width: s1 - s0, height: 34 - syp, rx: 8, fill: METAL_D }, propStatic); // escalón (delante de los talones)
      el("rect", { x: s0 + 6, y: syp + 4, width: s1 - s0 - 12, height: 10, rx: 4, fill: "#5C6270" }, propStatic);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 6, guide: sitting ? 560 : 900 });
      const top = pr.top ?? (sitting ? -600 : -1260);
      el("rect", { x: stx - 100, y: top, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: top, width: 30, height: 34 - top, fill: METAL_D }, g);
      const mov = el("g", {}, propBack), movF = el("g", {}, propFront);
      let ref = null;
      if (!sitting) {
        const cx = pr.column ?? -240, px = pr.padX ?? 0, hipPad = pr.padAt === "hip"; // riel del carro detrás del atleta; hombrera centrada en x = padX (padAt "hip" = almohadilla a la cadera, donkey)
        el("rect", { x: cx - 16, y: top, width: 32, height: 34 - top, fill: METAL }, g); // riel del carro
        tubeL(g, { x: stx + 105, y: top + 15 }, { x: cx, y: top + 15 }, 24);
        el("rect", { x: cx - 30, y: -60, width: 60, height: 160, rx: 10, fill: METAL_D }, mov); // carro
        tubeL(mov, { x: cx, y: 0 }, { x: px - 40, y: 0 }, 20);
        el("rect", { x: px - 62, y: -36, width: 124, height: 40, rx: 18, fill: PAD }, movF); // hombrera
        el("circle", { cx: cx, cy: 70, r: 12, fill: ACCENT }, mov);
        propUpdates.push((n) => {
          const y = hipPad ? n.H.y - 34 : n.S.y - 26;
          mov.setAttribute("transform", `translate(0,${f2(y)})`); movF.setAttribute("transform", `translate(0,${f2(y)})`);
          if (ref == null) ref = y;
          ws.lift((ref - y) * (pr.k ?? 1.6));
        });
      } else {
        const [x0, x1, sy] = pr.seat || [-330, -40, -300], pv = P2(pr.pivot || [260, -180]);
        el("rect", { x: x0, y: sy, width: x1 - x0, height: 44, rx: 16, fill: PAD }, g);
        el("rect", { x: (x0 + x1) / 2 - 18, y: sy + 40, width: 36, height: 34 - sy - 40, fill: METAL_D }, g);
        tubeL(g, { x: stx + 105, y: top + 15 }, { x: pv.x, y: top + 15 }, 20); tubeL(g, { x: pv.x, y: top + 15 }, pv, 20);
        const lever = tubeL(propBack, pv, pv, 18, METAL);
        el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propBack);
        el("rect", { x: -80, y: -24, width: 160, height: 48, rx: 22, fill: PAD }, movF); // almohadilla de rodillas
        propUpdates.push((n) => {
          const p = { x: n.K.x - 50, y: n.K.y - 52 };
          setL(lever, pv, p);
          movF.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`);
          if (ref == null) ref = p.y;
          ws.lift((ref - p.y) * (pr.k ?? 1.6));
        });
      }
    }
    if (pr.type === "smith") {
      // Máquina Smith (multipower): dos parantes con la barra guiada que sube y baja en línea recta en x (rail).
      // track "back" = la barra sigue al punto del tronco torso [fx, dy] (sentadilla, como barbell.torso); "hands" = a la
      // mano cercana (press de banca). Solo se usa la altura: la barra nunca se corre de x. stops = altura de los topes
      // (ACCENT); ganchos cada 120 px en el parante. La barra de punta (con discos) se dibuja encima del cuerpo.
      const rx = pr.x ?? 0, top = pr.top ?? -1500, gap = pr.gap ?? 130;
      const g = el("g", {}, propBack);
      el("rect", { x: rx - gap - 140, y: 18, width: 2 * gap + 280, height: 16, rx: 8, fill: METAL_D }, g);
      if (pr.seat) { const [sx0, sx1, sy, bx, ln, bl] = pr.seat; chair(g, sx0, sx1, sy, bx ?? sx0 + 40, ln ?? -8, bl ?? 470); } // banco + respaldo (press sentado)

      [[-gap, METAL_D], [gap, METAL]].forEach(([dx, c]) => el("rect", { x: rx + dx - 15, y: top, width: 30, height: 34 - top, fill: c }, g));
      el("rect", { x: rx - gap - 30, y: top - 24, width: 2 * gap + 60, height: 34, rx: 8, fill: METAL_D }, g);
      for (let y = -240; y > top + 60; y -= 120) el("rect", { x: rx + gap - 26, y, width: 22, height: 10, rx: 3, fill: "#2A2D33" }, g); // ganchos
      const st = pr.stops ?? -300;
      [[-gap, 0], [gap, 0]].forEach(([dx]) => el("rect", { x: rx + dx - 34, y: st, width: 68, height: 22, rx: 6, fill: ACCENT }, g)); // topes
      const bar = el("g", {}, propFront), r = pr.r ?? 72;
      el("circle", { r, fill: PLATE }, bar);
      el("circle", { r: r * 0.72, fill: "none", stroke: PLATE_D, "stroke-width": 6 }, bar);
      el("circle", { r: r * 0.24, fill: PLATE_L }, bar);
      el("rect", { x: -40, y: -10, width: 80, height: 20, rx: 6, fill: METAL_D, transform: `translate(0,${-r - 12})` }, bar); // gancho de la barra
      propUpdates.push((n, f, s) => {
        let y = n.W.y;
        if ((pr.track ?? "back") === "back") { const [fx, dy] = pr.torso || [-34, 18], b = rad(s.b); y = n.S.y + Math.sin(b) * fx + Math.cos(b) * dy; }
        else if (pr.track === "feet") y = n.A.y - (pr.foot ?? 40); // prensa con la barra apoyada en la planta del pie

        bar.setAttribute("transform", `translate(${rx},${f2(y)})`);
      });
    }
    if (pr.type === "step") {
      // Cajón / plataforma estático: la punta del pie apoya arriba (gemelo invertido, déficit, step-up).
      const x = pr.x ?? 0, y = pr.y ?? 0, w = pr.w ?? 260, h = pr.h ?? 54, g = el("g", {}, propBack);
      el("rect", { x: x - w / 2, y: y - h, width: w, height: h, rx: 10, fill: "#23262E" }, g);
      el("rect", { x: x - w / 2, y: y - h, width: w, height: 12, rx: 6, fill: "#3A3F4A" }, g);
    }
    if (pr.type === "assisted") {
      // Máquina de dominadas / fondos asistidos: torre con la pila (stack = x) adelante, manijas altas (grip [x, y]) para
      // dominadas y paralelas (dip [x, y]) para fondos, escalones atrás y plataforma de rodillas que sube y baja con la
      // rodilla cercana (sobre una palanca con eje pivot [x, y]). La pila (contrapeso) sube cuando el cuerpo baja:
      // lift = k × (K.y − rest), con rest = altura de la rodilla arriba.
      const stx = pr.stack ?? 420, gp = P2(pr.grip || [60, -1400]), dp = pr.dip ? P2(pr.dip) : null, pv = P2(pr.pivot || [300, -380]);
      const g = el("g", {}, propBack), top = Math.min(gp.y - 80, -1300);
      el("rect", { x: -400, y: 18, width: stx + 560, height: 16, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: top, width: 34, height: 34 - top, fill: METAL_D }, g);
      el("rect", { x: -340, y: top, width: 30, height: 34 - top, fill: METAL_D }, g);
      el("rect", { x: -340, y: top - 20, width: stx + 464, height: 32, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 6, guide: 700 });
      tubeL(g, { x: gp.x + 60, y: top }, { x: gp.x + 40, y: gp.y }, 18);
      el("rect", { x: gp.x - 20, y: gp.y - 12, width: 80, height: 24, rx: 12, fill: PAD }, propFront); // manija alta
      if (dp) { tubeL(g, { x: stx + 90, y: dp.y }, { x: dp.x - 60, y: dp.y }, 18); el("rect", { x: dp.x - 70, y: dp.y - 14, width: 140, height: 28, rx: 14, fill: PAD }, propFront); }
      el("rect", { x: -300, y: -260, width: 110, height: 22, rx: 6, fill: METAL }, g); // escalones
      el("rect", { x: -300, y: -120, width: 110, height: 22, rx: 6, fill: METAL }, g);
      tubeL(g, { x: pv.x, y: 26 }, pv, 26);
      const onFeet = pr.pad === "feet";
      const lever = tubeL(propBack, pv, pv, 18, METAL), plat = el("g", {}, propBack);
      el("rect", { x: onFeet ? -120 : -120, y: 0, width: onFeet ? 240 : 200, height: 40, rx: 16, fill: PAD }, plat); // plataforma (rodillas o pies)
      el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propBack);
      propUpdates.push((n) => {
        const p = onFeet ? { x: n.A.x, y: n.A.y + 36 } : { x: n.K.x - 10, y: n.K.y + 26 };
        plat.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`); setL(lever, pv, { x: p.x + (onFeet ? 120 : 60), y: p.y + 20 });
        ws.lift(((onFeet ? n.A.y : n.K.y) - (pr.rest ?? (onFeet ? n.A.y : n.K.y))) * (pr.k ?? 1));
      });
    }
    if (pr.type === "abcrunch") {
      // Crunch abdominal en máquina: asiento (seat [x0, x1, y]) con respaldo bajo, rodillos para los pies (feet [x, y]),
      // manijas/almohadillas sobre los hombros que siguen al hombro cercano, colgadas de una palanca con eje pivot [x, y].
      // La pila sube k × lo que se mueve el hombro desde la primera pose dibujada.
      // Con leg:true la palanca sigue a la rodilla cercana (elevación de piernas) desde legPivot [x, y].
      const [x0, x1, sy] = pr.seat || [-380, -90, -184], pv = P2(pr.pivot || [-330, -760]), stx = pr.stack ?? -640, ft = P2(pr.feet || [40, -60]);
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: ft.x - stx + 260, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 640 });
      el("rect", { x: stx + 90, y: -900, width: 30, height: 934, fill: METAL_D }, g);
      tubeL(g, { x: stx + 105, y: -880 }, { x: pv.x, y: -880 }, 24); tubeL(g, { x: pv.x, y: -880 }, pv, 20);
      el("rect", { x: (x0 + x1) / 2 - 18, y: sy + 40, width: 36, height: 34 - sy - 40, fill: METAL_D }, g);
      tubeL(g, { x: x0 + 20, y: sy - 10 }, { x: x0 + 10, y: sy - 230 }, 50, PAD); // respaldo bajo
      el("rect", { x: x0, y: sy, width: x1 - x0, height: 44, rx: 16, fill: PAD }, g);
      tubeL(g, { x: x1 - 20, y: sy + 60 }, { x: ft.x, y: ft.y + 30 }, 18);
      el("circle", { cx: ft.x + 58, cy: ft.y - 54, r: 26, fill: PAD }, propFront); // rodillo de pies (sobre el empeine)
      if (pr.leg) {
        // La palanca nace en legPivot y termina en un rodillo sobre la tibia, un tercio por debajo de la rodilla.
        const lp = P2(pr.legPivot || [-320, -260]);
        const lever = tubeL(propBack, lp, lp, 16, METAL), roll = el("g", {}, propMid);
        el("circle", { cx: 0, cy: 0, r: 34, fill: PAD }, roll);
        el("circle", { cx: 0, cy: 0, r: 14, fill: PAD_L }, roll);
        el("circle", { cx: lp.x, cy: lp.y, r: 12, fill: ACCENT }, propBack);
        let K0 = null;
        propUpdates.push((n) => {
          const p = { x: n.K.x + (n.A.x - n.K.x) * 0.32, y: n.K.y + (n.A.y - n.K.y) * 0.32 };
          setL(lever, lp, p); roll.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)})`);
          if (K0 == null) K0 = { x: n.K.x, y: n.K.y };
          ws.lift(Math.hypot(n.K.x - K0.x, n.K.y - K0.y) * (pr.k ?? 1));
        });
      } else {
        const lever = tubeL(propBack, pv, pv, 18, METAL), pad = el("rect", { x: -18, y: -50, width: 36, height: 100, rx: 16, fill: PAD }, propMid);
        el("circle", { cx: pv.x, cy: pv.y, r: 14, fill: ACCENT }, propBack);
        let S0 = null;
        propUpdates.push((n, f, s) => {
          const p = { x: n.S.x + (pr.padBack ? -30 : 30), y: n.S.y + 30 };
          setL(lever, pv, p); pad.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)}) rotate(${f2(s.b)})`);
          if (S0 == null) S0 = { x: n.S.x, y: n.S.y };
          ws.lift(Math.hypot(n.S.x - S0.x, n.S.y - S0.y) * (pr.k ?? 1));
        });
      }
    }
    if (pr.type === "backext45") {
      // Banco romano 45°: plataforma de pies inclinada en foot [x, y] (tobillo), rodillo detrás de las pantorrillas y
      // almohadilla bajo la cadera (pad [x, y], rotada ang grados = inclinación de las piernas); roll [x, y] = rodillo. Todo fijo.
      const fp = P2(pr.foot || [0, -60]), pd = P2(pr.pad || [370, -330]), ang = pr.ang ?? 45, u = { x: Math.sin(rad(ang)), y: -Math.cos(rad(ang)) };
      const g = el("g", {}, propBack);
      el("rect", { x: fp.x - 200, y: 18, width: pd.x - fp.x + 360, height: 16, rx: 8, fill: METAL_D }, g);
      tubeL(g, { x: fp.x - 150, y: 26 }, { x: pd.x + 40, y: pd.y + 80 }, 30, METAL); // viga inclinada
      tubeL(g, { x: pd.x + 40, y: pd.y + 80 }, { x: pd.x + 120, y: 26 }, 26);
      tubeL(g, { x: fp.x + 40, y: fp.y + 60 }, { x: fp.x + 40, y: 26 }, 22);
      el("rect", { x: f2(fp.x - 50), y: f2(fp.y + 36), width: 170, height: 22, rx: 8, fill: METAL_D, transform: `rotate(${f2(ang)} ${f2(fp.x + 30)} ${f2(fp.y + 40)})` }, g); // plataforma (paralela a la suela con ft = ang)
      const roll = pr.roll === false ? null : P2(pr.roll || [fp.x - 40, fp.y - 150]); // rodillo detrás de las pantorrillas
      if (roll) {
        tubeL(g, roll, { x: fp.x + 40, y: fp.y + 60 }, 14);
        el("circle", { cx: roll.x, cy: roll.y, r: 30, fill: PAD }, propFront);
        el("circle", { cx: roll.x, cy: roll.y, r: 12, fill: PAD_L }, propFront);
      }
      el("rect", { x: f2(pd.x - 90), y: f2(pd.y - 28), width: 180, height: 56, rx: 26, fill: PAD, transform: `rotate(${f2(ang - 90)} ${f2(pd.x)} ${f2(pd.y)})` }, propFront); // almohadilla
      el("circle", { cx: pd.x + 40, cy: pd.y + 80, r: 12, fill: ACCENT }, g); // perilla de altura
    }
    if (pr.type === "treadmill") {
      // Cinta de correr: plataforma (deck [x0, x1, y] = cara de arriba de la cinta), parante adelante con la consola
      // (console [x, y]) y barandas a la altura hand (y). Con clip: true, la cuerda roja del clip de seguridad va de la
      // consola a la cadera. Las rayas de la cinta se mueven con floorScroll / scroll de la escena (ver timeline).
      const [x0, x1, dy] = pr.deck || [-520, 360, -40], cs = P2(pr.console || [330, -1000]), ry = pr.rail ?? -760;
      const g = el("g", {}, propBack);
      el("rect", { x: x0 - 20, y: dy, width: x1 - x0 + 40, height: 34 - dy + 4, rx: 18, fill: METAL_D }, g);
      el("rect", { x: x0, y: dy - 2, width: x1 - x0, height: 14, rx: 7, fill: "#1A1A1A" }, g); // cinta
      el("rect", { x: x0 - 30, y: dy + 6, width: 40, height: 22, rx: 8, fill: METAL }, g); // rodillo atrás
      tubeL(g, { x: x1 - 20, y: dy + 10 }, { x: cs.x - 10, y: cs.y + 60 }, 30, METAL); // parante
      tubeL(g, { x: cs.x - 30, y: ry }, { x: x0 + 260, y: ry }, 16); // baranda
      tubeL(g, { x: x0 + 260, y: ry }, { x: x0 + 300, y: dy + 10 }, 12);
      el("rect", { x: cs.x - 110, y: cs.y - 40, width: 170, height: 100, rx: 14, fill: METAL_D, transform: `rotate(-20 ${cs.x} ${cs.y})` }, g); // consola
      el("rect", { x: cs.x - 96, y: cs.y - 28, width: 140, height: 56, rx: 8, fill: "#9FD8D2", transform: `rotate(-20 ${cs.x} ${cs.y})` }, g);
      el("circle", { cx: cs.x - 60, cy: cs.y + 50, r: 12, fill: ACCENT }, g); // botón de parada
      if (pr.clip) {
        const cord = el("path", { fill: "none", stroke: ACCENT, "stroke-width": 5 }, propBack);
        propUpdates.push((n) => {
          const a = { x: cs.x - 60, y: cs.y + 50 }, b = { x: n.H.x + 30, y: n.H.y - 20 }, m = { x: (a.x + b.x) / 2, y: Math.max(a.y, b.y) + 60 };
          cord.setAttribute("d", `M ${f2(a.x)} ${f2(a.y)} Q ${f2(m.x)} ${f2(m.y)} ${f2(b.x)} ${f2(b.y)}`);
        });
      }
    }
    if (pr.type === "stationarybike") {
      // Bicicleta fija: cuadro con asiento regulable (seat [x, y] = cara de arriba del asiento; perilla ACCENT en el caño),
      // manubrio (bar [x, y]), volante adelante (fly [x, y]) y bielas del centro crank [x, y] a cada pedal (debajo del pie,
      // como el airbike). Poses: hip + ankle + ankle2 sobre el círculo de la biela (radio r).
      const cr = P2(pr.crank || [60, -170]), sp = P2(pr.seat || [-170, -466]), bp = P2(pr.bar || [150, -640]), fl = P2(pr.fly || [300, -260]);
      const g = el("g", {}, propBack);
      el("rect", { x: sp.x - 160, y: 18, width: fl.x - sp.x + 320, height: 16, rx: 8, fill: METAL_D }, g);
      tubeL(g, { x: sp.x - 120, y: 26 }, cr, 30, METAL); tubeL(g, { x: fl.x + 140, y: 26 }, cr, 30, METAL);
      tubeL(g, cr, { x: sp.x + 10, y: sp.y + 120 }, 30, METAL); // caño del asiento (fijo)
      tubeL(g, { x: sp.x + 10, y: sp.y + 140 }, { x: sp.x + 4, y: sp.y + 20 }, 20, METAL_D); // tija regulable
      el("circle", { cx: sp.x + 32, cy: sp.y + 110, r: 13, fill: ACCENT }, g); // perilla del asiento
      el("rect", { x: sp.x - 85, y: sp.y, width: 170, height: 34, rx: 14, fill: PAD }, g); // asiento
      tubeL(g, cr, { x: bp.x - 40, y: bp.y + 120 }, 26, METAL); tubeL(g, { x: bp.x - 40, y: bp.y + 120 }, bp, 20, METAL_D);
      el("rect", { x: bp.x - 30, y: bp.y - 16, width: 100, height: 30, rx: 14, fill: PAD }, propFront); // manubrio
      el("circle", { cx: fl.x, cy: fl.y, r: 130, fill: METAL }, g); el("circle", { cx: fl.x, cy: fl.y, r: 96, fill: METAL_D }, g);
      el("circle", { cx: fl.x - 60, cy: fl.y - 150, r: 14, fill: ACCENT }, g); // perilla de resistencia
      tubeL(g, { x: fl.x - 60, y: fl.y - 150 }, { x: fl.x - 40, y: fl.y - 110 }, 10);
      const spin = el("g", {}, g);
      for (let i = 0; i < 4; i++) el("rect", { x: -6, y: -90, width: 12, height: 180, fill: "#5C6270", transform: `rotate(${i * 45})` }, spin);
      el("circle", { cx: fl.x, cy: fl.y, r: 22, fill: ACCENT }, g);
      const farC = tubeL(propBack, cr, cr, 12), nearC = tubeL(propMid, cr, cr, 14);
      el("circle", { cx: cr.x, cy: cr.y, r: 26, fill: METAL_D }, propBack);
      const pedalOf = (A) => ({ x: A.x + 30, y: A.y + 36 });
      propUpdates.push((n, f) => {
        setL(nearC, cr, pedalOf(n.A)); setL(farC, { x: cr.x + FAR.dx, y: cr.y + FAR.dy }, pedalOf(f.A));
        const p = pedalOf(n.A), a = (Math.atan2(p.y - cr.y, p.x - cr.x) * 180) / Math.PI;
        spin.setAttribute("transform", `translate(${fl.x},${fl.y}) rotate(${f2(a * 2)})`);
      });
    }
    if (pr.type === "handbike") {
      // Handbike (ergómetro de brazos): base larga, asiento bajo con respaldo y volante adelante con consola.
      // Las manivelas giran con las manos alrededor de crank [x, y]; las placas de pies quedan bajo cada tobillo.
      const cr = P2(pr.crank || [215, -545]), sp = P2(pr.seat || [-150, -296]);
      const g = el("g", {}, propBack);
      el("rect", { x: -600, y: 14, width: 990, height: 26, rx: 12, fill: METAL_D }, g);
      el("circle", { cx: -430, cy: -200, r: 168, fill: METAL }, g); // rueda trasera
      el("circle", { cx: -430, cy: -200, r: 128, fill: METAL_D }, g);
      el("circle", { cx: -430, cy: -200, r: 20, fill: ACCENT }, g);
      tubeL(g, { x: -430, y: -200 }, { x: sp.x - 10, y: sp.y + 70 }, 28, METAL); // vaina al asiento
      tubeL(g, { x: -430, y: -200 }, { x: cr.x - 30, y: cr.y + 90 }, 26, METAL); // tubo al eje
      tubeL(g, { x: sp.x + 14, y: sp.y + 190 }, { x: sp.x + 14, y: sp.y + 14 }, 32, METAL_D); // caño del asiento
      el("rect", { x: sp.x - 96, y: sp.y + 2, width: 186, height: 36, rx: 14, fill: PAD }, g); // asiento
      el("rect", { x: sp.x - 108, y: sp.y - 214, width: 58, height: 232, rx: 22, fill: PAD, transform: `rotate(-12 ${sp.x - 70} ${sp.y + 14})` }, g); // respaldo
      tubeL(g, { x: sp.x - 44, y: sp.y - 190 }, { x: sp.x - 8, y: sp.y - 6 }, 16, METAL_D); // varilla del respaldo
      el("circle", { cx: sp.x + 46, cy: sp.y + 132, r: 13, fill: ACCENT }, g); // perilla del asiento
      el("circle", { cx: cr.x, cy: cr.y, r: 122, fill: METAL }, g); // volante
      el("circle", { cx: cr.x, cy: cr.y, r: 86, fill: METAL_D }, g);
      tubeL(g, { x: cr.x, y: cr.y - 110 }, { x: cr.x - 10, y: cr.y - 330 }, 22, METAL_D); // parante de la consola
      el("rect", { x: cr.x - 96, y: cr.y - 430, width: 170, height: 96, rx: 12, fill: METAL_D }, g);
      el("rect", { x: cr.x - 84, y: cr.y - 418, width: 146, height: 58, rx: 8, fill: "#9FD8D2" }, g);
      el("circle", { cx: cr.x + 96, cy: cr.y + 66, r: 13, fill: ACCENT }, g); // perilla de resistencia
      const farC = tubeL(propBack, cr, cr, 12, METAL_D), nearC = tubeL(propMid, cr, cr, 14, METAL);
      el("circle", { cx: cr.x, cy: cr.y, r: 24, fill: METAL_D }, propMid); // eje
      const farGrip = el("rect", { x: -10, y: -30, width: 20, height: 60, rx: 9, fill: PAD }, propBack);
      const nearGrip = el("rect", { x: -11, y: -32, width: 22, height: 64, rx: 10, fill: PAD }, propFront);
      const plate = (parent) => el("rect", { x: -70, y: -8, width: 150, height: 18, rx: 8, fill: "#1A1A1A" }, parent);
      const fP = plate(propBack), nP = plate(propBack);
      propUpdates.push((n, f) => {
        setL(nearC, cr, n.W); setL(farC, { x: cr.x + FAR.dx, y: cr.y + FAR.dy }, f.W);
        const aN = (Math.atan2(n.W.y - cr.y, n.W.x - cr.x) * 180) / Math.PI + 90;
        nearGrip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)}) rotate(${f2(aN)})`);
        farGrip.setAttribute("transform", `translate(${f2(f.W.x)},${f2(f.W.y)}) rotate(${f2(aN)})`);
        nP.setAttribute("transform", `translate(${f2(n.A.x + 30)},${f2(n.A.y + 44)})`);
        fP.setAttribute("transform", `translate(${f2(f.A.x + 30)},${f2(f.A.y + 44)})`);
      });
    }
    if (pr.type === "gripper") {
      // Máquina de agarre: pila atrás, columna y viga hasta el eje a la altura de la mano, con palanca corta y mango.
      // El mango gira con la muñeca (wr) y la pila sube con el apretón.
      const stx = pr.stack ?? -640, hub = P2(pr.hub || [-70, -332]), ty = pr.frameTop ?? -1030;
      const g = el("g", {}, propBack);
      el("rect", { x: stx - 110, y: 18, width: hub.x - stx + 320, height: 16, rx: 8, fill: METAL_D }, g);
      const ws = weightStack(g, stx, 10, { n: 12, pin: pr.pin ?? 5, guide: 700 });
      el("rect", { x: stx - 100, y: ty, width: 200, height: 30, rx: 8, fill: METAL_D }, g);
      el("rect", { x: stx + 90, y: ty, width: 30, height: 34 - ty, fill: METAL_D }, g);
      const [x0, x1, sy] = pr.seat || [-380, -110, -196];
      el("rect", { x: (x0 + x1) / 2 - 18, y: sy + 40, width: 36, height: 34 - sy - 40, fill: METAL_D }, g);
      el("rect", { x: x0, y: sy, width: x1 - x0, height: 44, rx: 16, fill: PAD }, g);
      el("circle", { cx: (x0 + x1) / 2, cy: sy + 90, r: 13, fill: ACCENT }, g);
      tubeL(g, { x: stx + 105, y: ty + 15 }, { x: hub.x, y: ty + 15 }, 26);
      tubeL(g, { x: hub.x, y: ty + 15 }, { x: hub.x, y: hub.y - 26 }, 20);
      el("circle", { cx: hub.x, cy: hub.y, r: 22, fill: METAL_D }, propBack);
      el("circle", { cx: hub.x, cy: hub.y, r: 12, fill: ACCENT }, propFront);
      const lever = tubeL(propBack, hub, hub, 16, METAL);
      const grip = el("g", {}, propMid);
      el("rect", { x: -16, y: -34, width: 32, height: 68, rx: 13, fill: "#1A1A1A" }, grip);
      el("rect", { x: -36, y: -20, width: 72, height: 14, rx: 7, fill: METAL }, grip);
      propUpdates.push((n, _f, st) => {
        grip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)}) rotate(${f2(st.wr || 0)})`);
        setL(lever, hub, { x: n.W.x, y: n.W.y });
        ws.lift(Math.max(0, (st.wr || 0) - 4) * 1.6);
      });
    }
    if (pr.type === "elliptical") {
      // Elíptico: riel bajo, volante adelante (fly [x, y]) y dos pedales que siguen a cada tobillo (el recorrido elíptico
      // está en las poses: ankle / ankle2), con su biela al volante; manijas largas que giran en pivot [x, y] hasta cada mano.
      const fl = P2(pr.fly || [330, -170]), pv = P2(pr.pivot || [300, -420]), x0 = pr.x0 ?? -360;
      const g = el("g", {}, propBack);
      el("rect", { x: x0, y: 10, width: fl.x - x0 + 180, height: 24, rx: 10, fill: METAL_D }, g);
      el("circle", { cx: fl.x, cy: fl.y, r: 150, fill: METAL }, g); el("circle", { cx: fl.x, cy: fl.y, r: 110, fill: METAL_D }, g);
      tubeL(g, { x: fl.x + 20, y: fl.y }, { x: fl.x - 30, y: -1000 }, 30, METAL); // parante de la consola
      el("rect", { x: fl.x - 120, y: -1080, width: 160, height: 90, rx: 12, fill: METAL_D }, g);
      el("rect", { x: fl.x - 108, y: -1068, width: 136, height: 54, rx: 8, fill: "#9FD8D2" }, g);
      el("circle", { cx: pv.x, cy: pv.y, r: 18, fill: METAL_D }, g);
      const mk = (parent, w) => ({ link: tubeL(parent, fl, fl, w, METAL), pedal: el("rect", { x: -80, y: 0, width: 170, height: 18, rx: 8, fill: "#1A1A1A" }, parent), arm: tubeL(parent, pv, pv, w + 4, METAL_D) });
      const F_ = mk(propBack, 12), N_ = mk(propMid, 14);
      const grip = el("rect", { x: -13, y: -36, width: 26, height: 72, rx: 11, fill: PAD }, propFront);
      el("circle", { cx: fl.x, cy: fl.y, r: 20, fill: ACCENT }, g);
      const set = (o, A, W, off) => {
        const P = { x: A.x + 26, y: A.y + 38 };
        o.pedal.setAttribute("transform", `translate(${f2(P.x)},${f2(P.y)})`);
        setL(o.link, { x: fl.x + off.x, y: fl.y + off.y }, { x: P.x + 70, y: P.y + 8 });
        const d = unit(pv, W); setL(o.arm, { x: pv.x + off.x, y: pv.y + off.y }, { x: W.x + d.x * 60, y: W.y + d.y * 60 });
      };
      propUpdates.push((n, f) => {
        set(N_, n.A, n.W, { x: 0, y: 0 }); set(F_, f.A, f.W, { x: FAR.dx, y: FAR.dy });
        grip.setAttribute("transform", `translate(${f2(n.W.x)},${f2(n.W.y)})`);
      });
    }
    if (pr.type === "stairclimber") {
      // Escaladora: escalera giratoria detrás (escalones fijos de fondo desde base [x, y], alto rise, profundidad run) y un
      // escalón bajo cada pie que sigue al tobillo; parante adelante con barandas a la altura rail (y) y consola.
      const [bx, by] = pr.base || [-460, 34], rise = pr.rise ?? 120, run = pr.run ?? 170, n = pr.steps ?? 6, cx = pr.x ?? 330;
      const g = el("g", {}, propBack);
      el("rect", { x: bx - 40, y: 10, width: cx - bx + 200, height: 24, rx: 10, fill: METAL_D }, g);
      for (let i = 0; i < n; i++) el("rect", { x: bx + i * run * 0.55, y: by - (i + 1) * rise * 0.55 - 10, width: run * 0.9, height: 22, rx: 6, fill: i % 2 ? "#3A3E47" : "#454A55" }, g);
      el("path", { d: `M ${bx} 20 L ${bx + n * run * 0.55} ${by - n * rise * 0.55 - 10} L ${bx + n * run * 0.55 + 60} ${by - n * rise * 0.55 - 10} L ${bx + 120} 20 Z`, fill: METAL_D, opacity: 0.55 }, g);
      tubeL(g, { x: cx, y: 20 }, { x: cx - 60, y: -1000 }, 34, METAL);
      el("rect", { x: cx - 160, y: -1080, width: 170, height: 90, rx: 12, fill: METAL_D }, g);
      el("rect", { x: cx - 148, y: -1068, width: 146, height: 54, rx: 8, fill: "#9FD8D2" }, g);
      const ry = pr.rail ?? -720;
      tubeL(g, { x: cx - 40, y: ry }, { x: cx - 360, y: ry }, 16); tubeL(g, { x: cx - 360, y: ry }, { x: cx - 360, y: ry + 140 }, 14);
      const mkStep = (parent, c) => el("rect", { x: -70, y: 0, width: 170, height: 26, rx: 6, fill: c }, parent);
      const sF = mkStep(propBack, "#2A2D33"), sN = mkStep(propMid, "#1F2228");
      propUpdates.push((nn, f) => {
        sN.setAttribute("transform", `translate(${f2(nn.A.x + 20)},${f2(nn.A.y + 36)})`);
        sF.setAttribute("transform", `translate(${f2(f.A.x + 20)},${f2(f.A.y + 36)})`);
      });
    }
    if (pr.type === "rower") {
      const railY = pr.railY ?? -110, seatY = pr.seatY ?? -150, fly = pr.fly || [230, -175], foot = pr.foot || [0, -40];
      const x0 = pr.railFrom ?? -860, x1 = fly[0] - 40;
      el("rect", { x: x0 - 20, y: railY + 18, width: 40, height: 34 - railY - 18, fill: METAL_D }, propBack); // rear leg
      el("rect", { x: x0 - 70, y: 22, width: 140, height: 14, rx: 7, fill: METAL_D }, propBack);
      el("rect", { x: x0, y: railY, width: x1 - x0, height: 26, rx: 13, fill: METAL }, propBack); // monorail
      el("path", { d: `M ${fly[0] - 60} ${fly[1] + 60} L ${fly[0] + 40} 34 L ${fly[0] + 150} 34 Z`, fill: METAL_D }, propBack); // front leg
      el("rect", { x: fly[0] - 30, y: 22, width: 220, height: 14, rx: 7, fill: METAL_D }, propBack);
      el("path", { d: `M ${foot[0] - 40} ${foot[1] + 50} L ${foot[0] + 60} ${foot[1] - 70} L ${foot[0] + 95} ${foot[1] - 45} L ${foot[0] + 10} ${foot[1] + 66} Z`, fill: METAL_D }, propBack); // footplate
      el("line", { x1: fly[0] - 10, y1: fly[1] - 120, x2: fly[0] - 90, y2: fly[1] - 360, stroke: METAL_D, "stroke-width": 16, "stroke-linecap": "round" }, propBack); // monitor arm
      el("rect", { x: fly[0] - 150, y: fly[1] - 430, width: 120, height: 86, rx: 10, fill: METAL_D }, propBack);
      el("rect", { x: fly[0] - 140, y: fly[1] - 420, width: 100, height: 54, rx: 6, fill: "#9FD8D2" }, propBack);
      el("circle", { cx: fly[0], cy: fly[1], r: 125, fill: METAL }, propBack); // flywheel housing
      el("circle", { cx: fly[0], cy: fly[1], r: 92, fill: METAL_D }, propBack);
      el("circle", { cx: fly[0], cy: fly[1], r: 30, fill: ACCENT }, propBack);
      const out = { x: fly[0] - 110, y: fly[1] - 15 };
      const chain = el("line", { stroke: METAL_D, "stroke-width": 6 }, propBack);
      const seat = el("rect", { width: 150, height: 30, rx: 12, fill: "#1A1A1A" }, propBack);
      const handle = el("rect", { width: 30, height: 58, rx: 12, fill: "#1A1A1A" });
      propUpdates.push((n) => {
        seat.setAttribute("x", f2(n.H.x - 75)); seat.setAttribute("y", f2(seatY));
        chain.setAttribute("x1", out.x); chain.setAttribute("y1", out.y); chain.setAttribute("x2", f2(n.W.x)); chain.setAttribute("y2", f2(n.W.y));
        handle.setAttribute("x", f2(n.W.x - 15)); handle.setAttribute("y", f2(n.W.y - 29));
      });
      propUpdates.handleNode = handle; // re-appended after the near arm so it sits in the hands
    }
    if (pr.type === "kettlebell") {
      const farK = pr.hand === "far", off = pr.off || [0, 0], kb = el("g", {}, pr.static ? propStatic : farK ? propBack : propMid);
      el("path", { d: "M -30 44 L -30 6 C -30 -26 30 -26 30 6 L 30 44", fill: "none", stroke: "#2B2B2B", "stroke-width": 15, "stroke-linecap": "round" }, kb);
      el("circle", { cx: 0, cy: 82, r: 54, fill: "#2B2B2B" }, kb);
      el("path", { d: "M -40 60 A 44 44 0 0 1 -6 36", fill: "none", stroke: "#5A5A5A", "stroke-width": 8, "stroke-linecap": "round" }, kb);
      el("rect", { x: -22, y: 70, width: 44, height: 24, rx: 5, fill: ACCENT }, kb);
      // static: true → pesa apoyada en el piso como referencia (no sigue la mano). x en px rig, y por defecto apoya la base en el piso (y = 34).
      if (pr.static) kb.setAttribute("transform", `translate(${f2(pr.x ?? 300)},${f2(pr.y ?? -102)})`);
      else propUpdates.push((n, f) => {
        const j = farK ? f : n, w = j.W;
        // swing: la pesa sigue la línea hombro→mano (arriba de la cabeza queda por encima de las manos)
        const a = pr.swing ? (Math.atan2(-(w.x - j.S.x), w.y - j.S.y) * 180) / Math.PI : 0;
        kb.setAttribute("transform", `translate(${f2(w.x + off[0])},${f2(w.y + off[1])}) rotate(${f2(a)})`);
      });
    }
    if (pr.type === "barbell") {
      const off = pr.off || [0, 0], r = pr.r || 84;
      const plate = (parent, d) => {
        const g = el("g", {}, parent);
        el("circle", { r, fill: d ? PLATE_D : PLATE }, g);
        el("circle", { r: r * 0.72, fill: "none", stroke: d ? "#4A4D53" : PLATE_D, "stroke-width": 6 }, g);
        el("circle", { r: r * 0.24, fill: PLATE_L }, g);
        el("circle", { r: r * 0.09, fill: "#3A3C41" }, g);
        return g;
      };
      const farP = plate(propBack, true), nearP = plate(propFront, false);
      propUpdates.push((n, f, st) => {
        let c = { x: n.W.x + off[0], y: n.W.y + off[1] };
        if (pr.at === "fingers") c = { x: n.F.x + off[0], y: n.F.y + off[1] };
        if (pr.torso) {
          const b = rad(st.b), [fx, dy] = pr.torso;
          const t = { x: n.S.x + Math.cos(b) * fx - Math.sin(b) * dy, y: n.S.y + Math.sin(b) * fx + Math.cos(b) * dy };
          c = pr.blend ? lerp(c, t, st.bf || 0) : t; // blend: bf 1 = en el rack (tronco), bf 0 = en las manos (thruster)
        }
        const cf = pr.far && f ? (pr.at === "fingers" ? { x: f.F.x + off[0], y: f.F.y + off[1] } : { x: f.W.x + off[0], y: f.W.y + off[1] }) : c; // far: each plate follows its own hand (curl alternado)
        farP.setAttribute("transform", `translate(${f2(cf.x + FAR.dx * 1.6)},${f2(cf.y + FAR.dy * 1.6)})`);
        nearP.setAttribute("transform", `translate(${f2(c.x)},${f2(c.y)})`);
      });
    }
    if (pr.type === "armblaster") {
      // Apoyabrazos (vista de perfil): tabla corta que sale del pecho con el codo apoyado arriba; correa al cuello.
      const [fx, dy] = pr.torso || [55, 148], W = pr.w || 150;
      const strap = el("line", { stroke: "#2A2A2E", "stroke-width": 18, "stroke-linecap": "round" }, propMid);
      const board = el("g", {}, propMid);
      el("rect", { x: -W / 2, y: -20, width: W, height: 40, rx: 14, fill: "#2A2A2E" }, board);
      el("rect", { x: -W / 2 + 10, y: -14, width: W - 20, height: 12, rx: 6, fill: "#4A4A4A" }, board);
      el("rect", { x: -W / 2 + 10, y: 0, width: W - 20, height: 12, rx: 6, fill: "#3A3A3A" }, board);
      propUpdates.push((n, f, st) => {
        const b = rad(st.b), cx = Math.cos(b), sy = Math.sin(b);
        const c = { x: n.S.x + cx * fx - sy * dy, y: n.S.y + sy * fx + cx * dy };
        board.setAttribute("transform", `translate(${f2(c.x)},${f2(c.y)}) rotate(${f2(st.b)})`);
        strap.setAttribute("x1", f2(c.x)); strap.setAttribute("y1", f2(c.y));
        strap.setAttribute("x2", f2(n.N.x)); strap.setAttribute("y2", f2(n.N.y));
      });
    }
    if (pr.type === "airbike") {
      const cr = pr.crank || [60, -170], fan = pr.fan || [330, -300], R = pr.fanR || 200, pv = pr.pivot || [130, -260], seat = pr.seat || [-170, -470];
      const tube = (x1, y1, x2, y2, w, c) => el("line", { x1, y1, x2, y2, stroke: c || METAL_D, "stroke-width": w, "stroke-linecap": "round" }, propBack);
      tube(seat[0] - 150, 28, fan[0] + R * 0.7, 28, 16); // base
      tube(seat[0] + 10, seat[1] + 40, seat[0] - 110, 24, 22); // rear leg
      tube(fan[0], fan[1], fan[0] + R * 0.55, 24, 22); // front leg
      tube(seat[0] + 10, seat[1] + 40, cr[0], cr[1], 30, METAL); // seat tube -> crank
      tube(cr[0], cr[1], fan[0], fan[1], 30, METAL); // crank -> fan
      tube(fan[0] - R * 0.35, fan[1] - R * 0.8, fan[0] - R * 0.7, fan[1] - R - 170, 14); // monitor post
      el("rect", { x: fan[0] - R * 0.7 - 70, y: fan[1] - R - 250, width: 120, height: 86, rx: 10, fill: METAL_D }, propBack);
      el("rect", { x: fan[0] - R * 0.7 - 60, y: fan[1] - R - 240, width: 100, height: 54, rx: 6, fill: "#9FD8D2" }, propBack);
      el("circle", { cx: fan[0], cy: fan[1], r: R, fill: METAL }, propBack); // fan housing
      el("circle", { cx: fan[0], cy: fan[1], r: R * 0.84, fill: METAL_D }, propBack);
      const blades = el("g", {}, propBack);
      for (let i = 0; i < 8; i++)
        el("path", { d: `M 0 0 L ${R * 0.8} ${-R * 0.16} L ${R * 0.8} ${R * 0.16} Z`, fill: "#5C6270", transform: `rotate(${i * 45})` }, blades);
      el("circle", { cx: fan[0], cy: fan[1], r: R * 0.17, fill: ACCENT }, propBack);
      el("rect", { x: seat[0] - 80, y: seat[1], width: 160, height: 34, rx: 14, fill: "#1A1A1A" }, propBack); // seat
      const farH = tube(0, 0, 0, 0, 16), farC = tube(0, 0, 0, 0, 12), nearC = tube(0, 0, 0, 0, 14);
      el("circle", { cx: cr[0], cy: cr[1], r: 28, fill: METAL_D }, propBack);
      const nearH = el("line", { stroke: METAL_D, "stroke-width": 18, "stroke-linecap": "round" }, propMid);
      const pedalOf = (A) => ({ x: A.x + 30, y: A.y + 36 });
      const setLn = (n, a, b) => { n.setAttribute("x1", f2(a.x)); n.setAttribute("y1", f2(a.y)); n.setAttribute("x2", f2(b.x)); n.setAttribute("y2", f2(b.y)); };
      propUpdates.push((n, f) => {
        const C0 = { x: cr[0], y: cr[1] }, Cf = { x: cr[0] + FAR.dx, y: cr[1] + FAR.dy };
        setLn(nearC, C0, pedalOf(n.A)); setLn(farC, Cf, pedalOf(f.A));
        setLn(nearH, { x: pv[0], y: pv[1] }, n.W); setLn(farH, { x: pv[0] + FAR.dx, y: pv[1] + FAR.dy }, f.W);
        const p = pedalOf(n.A), a = (Math.atan2(p.y - cr[1], p.x - cr[0]) * 180) / Math.PI;
        blades.setAttribute("transform", `translate(${fan[0]},${fan[1]}) rotate(${f2(a * 3)})`);
      });
    }
    if (pr.type === "pullupbar") {
      const [bx, by] = pr.bar || [0, -1170], px = pr.postX ?? bx - 430;
      el("rect", { x: px - 24, y: by - 30, width: 48, height: 34 - by + 30, fill: METAL_D }, propBack); // upright
      el("rect", { x: px - 50, y: 22, width: 100, height: 14, rx: 7, fill: METAL_D }, propBack);
      el("rect", { x: Math.min(px, bx), y: by - 13, width: Math.abs(bx - px), height: 26, fill: METAL }, propBack); // beam
      el("circle", { cx: bx, cy: by, r: 22, fill: METAL_D }, propFront); // bar end-on, over the hands
      el("circle", { cx: bx, cy: by, r: 10, fill: "#8A8F99" }, propFront);
    }
    if (pr.type === "dumbbell") {
      // Mancuerna vista de punta (manija hacia la cámara) en la mano que diga dh: 0 cercana (bajo el brazo cercano), 1 lejana (atrás).
      const off = pr.off || [0, 0], r = pr.r || 42, fixed = pr.hand ? (pr.hand === "far" ? 1 : 0) : null;
      const make = (parent, d) => {
        const g = el("g", {}, parent), hex = [];
        if (pr.side) {
          // de costado (agarre neutro, manija hacia adelante): manija + dos cabezas
          el("rect", { x: -40, y: -9, width: 80, height: 18, rx: 6, fill: "#8A8F99" }, g);
          [-1, 1].forEach((k) => el("rect", { x: k * 46 - 17, y: -r * 0.85, width: 34, height: r * 1.7, rx: 8, fill: d ? "#1F1F1F" : "#2B2B2B" }, g));
          return g;
        }
        for (let i = 0; i < 6; i++) hex.push(`${(Math.cos(rad(30 + i * 60)) * r).toFixed(2)},${(Math.sin(rad(30 + i * 60)) * r).toFixed(2)}`);
        el("polygon", { points: hex.join(" "), fill: d ? "#1F1F1F" : "#2B2B2B" }, g);
        el("circle", { r: r * 0.62, fill: "none", stroke: ACCENT, "stroke-width": 6 }, g);
        el("circle", { r: r * 0.26, fill: "#8A8F99" }, g);
        return g;
      };
      const farD = make(propBack, true), nearD = make(propMid, false);
      propUpdates.push((n, f, st) => {
        const k = fixed ?? (st.dh || 0), h = lerp(n.W, f.W, k), w = lerp({ x: h.x + off[0], y: h.y + off[1] }, { x: st.bx, y: st.by }, st.bf || 0);
        // swing: tomada de una punta, cuelga en línea con el brazo (american dumbbell swing)
        const aS = pr.swing ? (Math.atan2(-(n.W.x - n.S.x), n.W.y - n.S.y) * 180) / Math.PI : 0;
        const tr = `translate(${f2(w.x)},${f2(w.y)})` + (pr.swing ? ` rotate(${f2(aS)}) translate(0,46) rotate(90)` : ""); // bf: 1 = suelta en el piso en (bx, by)
        farD.setAttribute("transform", tr); nearD.setAttribute("transform", tr);
        farD.setAttribute("opacity", k >= 0.5 ? 1 : 0); nearD.setAttribute("opacity", k >= 0.5 ? 0 : 1);
      });
    }
    if (pr.type === "floorbar") {
      // Barra olímpica en el piso, paralela al cuerpo (de costado se ve larga, discos de canto). pz elige si queda
      // detrás (0) o delante (1) del atleta: el salto lateral por encima se lee con el cambio de profundidad.
      const x0 = pr.x0 ?? -900, x1 = pr.x1 ?? 300, r = pr.r || 105, cy = 34 - r;
      const make = (parent, d) => {
        const g = el("g", {}, parent);
        el("rect", { x: x0, y: cy - 8, width: x1 - x0, height: 16, rx: 8, fill: d ? "#8A8F99" : "#A4A8B0" }, g);
        [x0 + 70, x1 - 70].forEach((px, i) => {
          const sg = i ? 1 : -1;
          el("rect", { x: px - 22 - (sg < 0 ? 0 : 0), y: cy - r, width: 44, height: 2 * r, rx: 10, fill: d ? PLATE_D : PLATE }, g);
          el("rect", { x: px - 22 + sg * 48, y: cy - r * 0.8, width: 30, height: 1.6 * r, rx: 8, fill: d ? "#4A4D53" : PLATE_D }, g);
        });
        return g;
      };
      const back = make(propBack, true), front = make(propFront, false);
      back.setAttribute("transform", "translate(0,-16)"); front.setAttribute("transform", "translate(0,14)"); // lejos más arriba, cerca más abajo
      propUpdates.push((n, f, st) => {
        const k = st.pz || 0;
        back.setAttribute("opacity", k >= 0.5 ? 0 : 1); front.setAttribute("opacity", k >= 0.5 ? 1 : 0);
      });
    }
    if (pr.type === "sled") {
      // Trineo: patín + discos apilados + parantes altos para empujar (lado del atleta). Se ubica en x = bx de la pose
      // (cerca para empujar, lejos para tirar); con rp 1 aparece la soga del gancho a la mano cercana.
      const L = pr.len || 300, H = pr.post || 560, sled = el("g", {}, propBack);
      el("rect", { x: 0, y: 12, width: L, height: 22, rx: 8, fill: METAL_D }, sled);
      el("path", { d: `M ${L} 12 Q ${L + 50} 12 ${L + 40} 34`, fill: "none", stroke: METAL_D, "stroke-width": 14 }, sled);
      el("rect", { x: L / 2 - 10, y: -150, width: 20, height: 165, fill: METAL }, sled);
      for (let i = 0; i < 3; i++) el("rect", { x: L / 2 - 95 + i * 6, y: -18 - i * 34, width: 190 - i * 12, height: 30, rx: 8, fill: i % 2 ? PLATE_D : PLATE }, sled);
      el("line", { x1: 20, y1: 20, x2: -10, y2: -H, stroke: METAL, "stroke-width": 22, "stroke-linecap": "round" }, sled);
      el("line", { x1: 40, y1: 20, x2: 70, y2: -H * 0.45, stroke: METAL_D, "stroke-width": 16, "stroke-linecap": "round" }, sled);
      const rope = el("path", { fill: "none", stroke: "#C9A46A", "stroke-width": 9, "stroke-linecap": "round" }, propMid);
      propUpdates.push((n, f, st) => {
        sled.setAttribute("transform", `translate(${f2(st.bx)},0)`);
        const hk = { x: st.bx + 20, y: -40 }, m = { x: (hk.x + n.W.x) / 2, y: Math.max(hk.y, n.W.y) + 30 };
        rope.setAttribute("d", `M ${f2(hk.x)} ${f2(hk.y)} Q ${f2(m.x)} ${f2(m.y)} ${f2(n.W.x)} ${f2(n.W.y)}`);
        rope.setAttribute("opacity", st.rp || 0);
      });
    }
    if (pr.type === "skierg") {
      // SkiErg: torre adelante del atleta con el volante arriba; cuerdas de la polea a cada mano (manijas en las manos).
      const tx = pr.x ?? 330, top = pr.top ?? -1250, pul = { x: tx - 46, y: top + 110 };
      el("rect", { x: tx - 170, y: 22, width: 300, height: 14, rx: 7, fill: METAL_D }, propBack);
      el("rect", { x: tx - 30, y: top + 60, width: 64, height: 34 - top - 60, rx: 12, fill: METAL }, propBack);
      el("circle", { cx: tx, cy: top + 60, r: 95, fill: METAL }, propBack);
      el("circle", { cx: tx, cy: top + 60, r: 66, fill: METAL_D }, propBack);
      el("circle", { cx: tx, cy: top + 60, r: 22, fill: ACCENT }, propBack);
      el("rect", { x: tx - 46, y: top + 230, width: 92, height: 66, rx: 8, fill: METAL_D }, propBack);
      el("rect", { x: tx - 38, y: top + 238, width: 76, height: 40, rx: 5, fill: "#9FD8D2" }, propBack);
      el("circle", { cx: pul.x, cy: pul.y, r: 14, fill: METAL_D }, propBack);
      const farC = el("line", { stroke: "#1A1A1A", "stroke-width": 5 }, propBack), nearC = el("line", { stroke: "#1A1A1A", "stroke-width": 6 }, propMid);
      const farH = el("rect", { width: 22, height: 64, rx: 9, fill: "#1A1A1A" }, propBack), nearH = el("rect", { width: 24, height: 66, rx: 9, fill: "#1A1A1A" }, propMid);
      propUpdates.push((n, f) => {
        const set = (ln, a, b) => { ln.setAttribute("x1", f2(a.x)); ln.setAttribute("y1", f2(a.y)); ln.setAttribute("x2", f2(b.x)); ln.setAttribute("y2", f2(b.y)); };
        set(nearC, pul, n.W); set(farC, { x: pul.x + FAR.dx, y: pul.y + FAR.dy }, f.W);
        nearH.setAttribute("x", f2(n.W.x - 12)); nearH.setAttribute("y", f2(n.W.y - 33));
        farH.setAttribute("x", f2(f.W.x - 11)); farH.setAttribute("y", f2(f.W.y - 32));
      });
    }
    if (pr.type === "jumprope") {
      // Cuerda para saltar en el plano del video: sale de las manos y pasa por un punto que gira alrededor del cuerpo
      // (elipse con centro en la cadera + c y radios rx, ry). Fase rp: 0 = abajo de los pies, 0.5 = arriba de la cabeza. Atrás del cuerpo
      // se dibuja detrás; adelante, delante del torso.
      const c = pr.c || [20, 0], rx = pr.rx || 300, ry = pr.ry || 500; // c: centro relativo a la cadera
      const mk = (parent) => el("path", { fill: "none", stroke: "#1A1A1A", "stroke-width": 7, "stroke-linecap": "round" }, parent);
      const back = mk(propBack), front = mk(propMid);
      const hN = el("rect", { width: 16, height: 44, rx: 7, fill: ACCENT }, propMid), hF = el("rect", { width: 14, height: 40, rx: 6, fill: ACCENT }, propBack);
      propUpdates.push((n, f, st) => {
        const a = rad(90 + 360 * (st.rp || 0)), P = { x: n.H.x + c[0] + Math.cos(a) * rx, y: n.H.y + c[1] + Math.sin(a) * ry };
        // control: punto medio mano→P empujado hacia afuera del centro (la cuerda arquea por fuera del cuerpo)
        const C0 = { x: n.H.x + c[0], y: n.H.y + c[1] };
        const ctl = (W) => { const m = { x: (W.x + P.x) / 2, y: (W.y + P.y) / 2 }; return { x: m.x + (m.x - C0.x) * 0.7, y: m.y + (m.y - C0.y) * 0.7 }; };
        const k1 = ctl(n.W), k2 = ctl(f.W);
        const d = `M ${f2(n.W.x)} ${f2(n.W.y)} Q ${f2(k1.x)} ${f2(k1.y)} ${f2(P.x)} ${f2(P.y)} Q ${f2(k2.x)} ${f2(k2.y)} ${f2(f.W.x)} ${f2(f.W.y)}`;
        back.setAttribute("d", d); front.setAttribute("d", d);
        const fr = P.x >= n.H.x + c[0]; front.setAttribute("opacity", fr ? 1 : 0); back.setAttribute("opacity", fr ? 0 : 1);
        hN.setAttribute("x", f2(n.W.x - 8)); hN.setAttribute("y", f2(n.W.y - 22)); hF.setAttribute("x", f2(f.W.x - 7)); hF.setAttribute("y", f2(f.W.y - 20));
      });
    }
    if (pr.type === "band") {
      // Banda elástica: de un ancla fija a la mano cercana (hand "near") o a las dos ("both"). post: parante del rack
      // (x, h) detrás del atleta; layer "mid" = la banda pasa por delante del torso (rotación externa: cruza el cuerpo).
      const an = pr.anchor || [330, -1300], col = pr.color || "#3FA34D", both = pr.hand === "both", bw = pr.w ?? 13;
      // hand "ankle": la banda se ata al tobillo cercano (patadas de glúteo, dorsiflexión).
      const toAnkle = pr.hand === "ankle";
      if (pr.post) {
        const [px, ph] = pr.post;
        const g = el("g", { class: "prop-scenery" }, propStatic); // se atenúa en la escena de claves (la lista lo cruza)
        el("rect", { x: px - 24, y: 34 - ph, width: 48, height: ph, fill: METAL_D }, g);
        el("rect", { x: px - 60, y: 22, width: 120, height: 14, rx: 7, fill: METAL_D }, g);
      }
      const farB = both ? el("line", { stroke: col, "stroke-width": bw - 2, "stroke-linecap": "round" }, propBack) : null;
      const nearB = el("line", { stroke: col, "stroke-width": bw, "stroke-linecap": "round" }, pr.layer === "back" ? propBack : propMid);
      const cuff = toAnkle ? el("circle", { r: bw * 1.1, fill: "none", stroke: col, "stroke-width": bw * 0.7 }, propMid) : null;
      const kneeCuff = /^knee/.test(pr.hand || "") ? el("circle", { r: 34, fill: "none", stroke: col, "stroke-width": bw * 0.8 }, pr.hand === "knee" ? propMid : propBack) : null;
      if (pr.ring !== false) el("circle", { cx: an[0], cy: an[1], r: 14, fill: METAL }, propBack);
      propUpdates.push((n, f) => {
        const a = { x: an[0], y: an[1] };
        if (toAnkle) {
          setL(nearB, a, n.A);
          cuff.setAttribute("cx", f2(n.A.x)); cuff.setAttribute("cy", f2(n.A.y));
        } else if (pr.hand === "knee" || pr.hand === "kneeFar") { // banda alrededor de la rodilla (90/90 con banda)
          const kn = pr.hand === "knee" ? n.K : f.K; setL(nearB, a, kn);
          kneeCuff.setAttribute("cx", f2(kn.x)); kneeCuff.setAttribute("cy", f2(kn.y));
        } else setL(nearB, a, n.W);
        if (farB) setL(farB, { x: a.x + FAR.dx, y: a.y + FAR.dy }, f.W);
      });
    }
    if (pr.type === "partner") {
      // Compañero frente a frente: copia espejada del atleta (mismo movimiento a la vez) alrededor de x = pr.x (rig px).
      const X = C.rig.x + (pr.x ?? 60) * C.rig.scale, u = document.createElementNS(NS, "use");
      u.setAttribute("href", "#rig"); u.setAttribute("transform", `translate(${2 * X},0) scale(-1,1)`);
      rig.parentNode.insertBefore(u, propTop);
    }
    if (pr.type === "wall") {
      // Pared fija (escenario) en x, de alto h.
      const wx = pr.x ?? 420, h = pr.h ?? 1500, w = pr.w ?? 60;
      el("rect", { x: wx, y: 34 - h, width: w, height: h, fill: "#D9D2C5" }, propStatic);
    }
    if (pr.type === "box") {
      // Cajón de salto de madera visto de costado, de x0 a x1 y alto h (piso en y = 34).
      const x0 = pr.x0 ?? -180, x1 = pr.x1 ?? 180, h = pr.h ?? 300, y0 = 34 - h;
      el("rect", { x: x0, y: y0, width: x1 - x0, height: h, rx: 10, fill: "#C9975B" }, propStatic);
      // Marco y manija solo si el cajón tiene alto: con h chico (plataforma de déficit) el alto interno daría negativo.
      if (h > 44) el("rect", { x: x0 + 18, y: y0 + 18, width: x1 - x0 - 36, height: h - 36, rx: 6, fill: "none", stroke: "#A97A43", "stroke-width": 8 }, propStatic);
      if (h > 90) el("rect", { x: (x0 + x1) / 2 - 50, y: y0 + 46, width: 100, height: 30, rx: 15, fill: "#7E5A30" }, propStatic);
    }
    if (pr.type === "plate") {
      // Disco parado de canto apoyado en el piso (saltar por encima, apoyo). x en px rig; por defecto la base toca y = 34.
      // layer "back" lo dibuja detras del atleta. Con `hand` el disco viaja con la mano (peso al pecho: off [dx,dy]).
      const r = pr.r || 100;
      if (pr.hand) {
        const farP = pr.hand === "far", g = el("g", {}, farP ? propBack : propMid);
        el("circle", { r, fill: PLATE_D }, g);
        el("circle", { r: r * 0.72, fill: "none", stroke: "#4A4D53", "stroke-width": 7 }, g);
        el("circle", { r: r * 0.26, fill: PLATE_L }, g);
        el("circle", { r: r * 0.1, fill: "#3A3C41" }, g);
        const off = pr.off || [0, 0];
        propUpdates.push((n, f) => {
          const w = (farP ? f : n).W;
          g.setAttribute("transform", `translate(${f2(w.x + off[0])},${f2(w.y + off[1])})`);
        });
      } else {
        const cx = pr.x ?? 0, cy = pr.y ?? 34 - r;
        if (pr.flat) {
          // Disco acostado en el piso (subirse encima): se ve de canto. Fuera del rig: no desaparece en los cut.
          const h = pr.h ?? 40, gf = el("g", {}, propStatic);
          el("rect", { x: cx - r, y: 34 - h, width: r * 2, height: h, rx: 10, fill: PLATE_D }, gf);
          el("rect", { x: cx - r, y: 34 - h, width: r * 2, height: 11, rx: 5, fill: PLATE_L }, gf);
          return;
        }
        const g = el("g", {}, pr.layer === "back" ? propBack : propMid);
        el("circle", { cx, cy, r, fill: PLATE }, g);
        el("circle", { cx, cy, r: r * 0.72, fill: "none", stroke: PLATE_D, "stroke-width": 7 }, g);
        el("circle", { cx, cy, r: r * 0.26, fill: PLATE_L }, g);
        el("circle", { cx, cy, r: r * 0.1, fill: "#3A3C41" }, g);
      }
    }
    if (pr.type === "bench") {
      // Banco de costado: colchoneta de x0 a x1 a la altura h (piso en y = 34) con dos patas y caño central.
      // tilt (grados, + = cabecera arriba / inclinado) gira todo el banco alrededor de pivot [x, y] (default: centro de la colchoneta).
      const x0 = pr.x0 ?? -230, x1 = pr.x1 ?? 250, h = pr.h ?? 250, y0 = 34 - h, tilt = pr.tilt ?? 0;
      const pv = pr.pivot || [(x0 + x1) / 2, y0];
      const rot = (x, y) => {
        if (!tilt) return [x, y];
        const a = rad(tilt), dx = x - pv[0], dy = y - pv[1];
        return [pv[0] + dx * Math.cos(a) - dy * Math.sin(a), pv[1] + dx * Math.sin(a) + dy * Math.cos(a)];
      };
      const [xa, ya] = rot(x0, y0), [xb, yb] = rot(x1, y0);
      const g = el("g", {}, propStatic);
      if (tilt) g.setAttribute("transform", `rotate(${f2(tilt)} ${f2(pv[0])} ${f2(pv[1])})`);
      el("rect", { x: x0, y: y0, width: x1 - x0, height: 46, rx: 12, fill: "#3E4A5A" }, g);
      el("rect", { x: x0 + 10, y: y0 + 6, width: x1 - x0 - 20, height: 10, rx: 5, fill: "#55637A" }, g);
      const leg = (cx, top) => { const t = Math.min(top, 34 - 20); el("rect", { x: cx - 11, y: t, width: 22, height: 34 - t, fill: "#2B2B2B" }, propStatic); };
      leg(xa + 40, ya + 46); leg(xb - 62, yb + 46);
      el("rect", { x: Math.min(xa + 40, xb - 62), y: 14, width: Math.abs(xb - xa - 102), height: 20, rx: 6, fill: "#2B2B2B" }, propStatic);
    }
    if (pr.type === "stabilityball") {
      // Fitball de costado: esfera apoyada en el piso (y = 34), centro en (x, 34 - r). Es escenario fijo (no se espeja con
      // fx ni desaparece en los cut) y el atleta se sienta o recuesta encima. `squash` (0..1) la achata bajo el peso.
      const r = pr.r ?? 150, cx = pr.x ?? 0, squash = pr.squash ?? 0.04, ry = r * (1 - squash * 0.35), cy = 34 - ry;
      const g = el("g", {}, propStatic);
      el("ellipse", { cx: f2(cx), cy: 32, rx: f2(r * 0.98), ry: 14, fill: "#000", opacity: 0.15 }, g);
      el("ellipse", { cx: f2(cx), cy: f2(cy), rx: f2(r), ry: f2(ry), fill: "#3F7FA6" }, g);
      el("ellipse", { cx: f2(cx), cy: f2(cy), rx: f2(r - 9), ry: f2(ry - 9), fill: "none", stroke: "#2E5F7D", "stroke-width": 7, opacity: 0.85 }, g);
      el("ellipse", { cx: f2(cx), cy: f2(cy + ry * 0.06), rx: f2(r * 0.98), ry: f2(ry * 0.3), fill: "none", stroke: "#2E5F7D", "stroke-width": 6, opacity: 0.5 }, g); // costura
      el("ellipse", { cx: f2(cx - r * 0.28), cy: f2(cy - ry * 0.34), rx: f2(r * 0.3), ry: f2(ry * 0.26), fill: "#7FB2CE", opacity: 0.55 }, g); // brillo
    }
    if (pr.type === "bosu") {
      // Bosu (media esfera): base plana apoyada en el piso (y = 34) y cúpula hacia arriba. `x` = centro, `r` = radio,
      // `h` = alto de la cúpula. Escenario fijo (no se espeja ni desaparece): el atleta se sienta o se recuesta encima.
      const r = pr.r ?? 150, cx = pr.x ?? 0, h = pr.h ?? 82;
      const g = el("g", {}, propStatic);
      el("ellipse", { cx: f2(cx), cy: 32, rx: f2(r * 1.02), ry: 14, fill: "#000", opacity: 0.15 }, g);
      el("rect", { x: f2(cx - r * 0.92), y: 18, width: f2(r * 1.84), height: 16, rx: 8, fill: "#1F2126" }, g);
      el("path", { d: `M ${f2(cx - r)} 30 A ${f2(r)} ${f2(h)} 0 0 1 ${f2(cx + r)} 30 Z`, fill: "#2E323B" }, g);
      el("path", { d: `M ${f2(cx - r * 0.9)} 28 A ${f2(r * 0.9)} ${f2(h * 0.9)} 0 0 1 ${f2(cx + r * 0.9)} 28`, fill: "none", stroke: "#4A505C", "stroke-width": 6, opacity: 0.9 }, g);
      el("ellipse", { cx: f2(cx - r * 0.3), cy: f2(30 - h * 0.62), rx: f2(r * 0.28), ry: f2(h * 0.16), fill: "#5B6372", opacity: 0.45 }, g);
    }
    if (pr.type === "preacher") {
      // Banco Scott de costado (escenario fijo): asiento + almohadilla inclinada para el brazo sobre un bastidor.
      // seat [x0, x1, y] = borde trasero, delantero y alto del asiento; pad [x, y, len, ang, w] = extremo del pecho,
      // alto, largo, ángulo bajo la horizontal y ancho de la almohadilla. El codo apoya en el extremo lejano.
      const [x0, x1, sy] = pr.seat || [-260, 30, -152];
      const [ax, ay, len, ang, w] = pr.pad || [40, -405, 200, 4, 46];
      const g = el("g", {}, propStatic);
      el("rect", { x: x0, y: sy, width: x1 - x0, height: 42, rx: 14, fill: PAD }, g);
      el("rect", { x: x0 + 14, y: sy + 8, width: x1 - x0 - 28, height: 10, rx: 5, fill: PAD_L }, g);
      el("rect", { x: (x0 + x1) / 2 - 14, y: sy + 42, width: 28, height: 34 - sy - 42, fill: METAL_D }, g); // pata del asiento
      el("rect", { x: 12, y: ay, width: 24, height: sy - ay, fill: METAL_D }, g); // parante del pecho (une asiento y almohadilla)
      const ex = ax + Math.cos(rad(ang)) * len, ey = ay + Math.sin(rad(ang)) * len;
      el("rect", { x: f2(ex - 13), y: f2(ey + w * 0.4), width: 26, height: 34 - (ey + w * 0.4), fill: METAL_D }, g); // pata de la almohadilla
      el("rect", { x: ax, y: ay, width: len, height: w, rx: w * 0.4, fill: PAD,
                   transform: `rotate(${f2(ang)} ${f2(ax)} ${f2(ay)})` }, g);
      el("rect", { x: ax + 12, y: ay + w - 15, width: len - 24, height: 8, rx: 4, fill: PAD_L,
                   transform: `rotate(${f2(ang)} ${f2(ax)} ${f2(ay)})` }, g);
      el("rect", { x: Math.min(x0, ex) - 20, y: 14, width: Math.abs(ex - x0) + 40, height: 20, rx: 8, fill: METAL_D }, g); // base
    }
    if (pr.type === "rope") {
      // Cuerda fija que cuelga (trepar): x en px rig, de `top` a `bottom`; por delante del torso, debajo del brazo cercano.
      const rx0 = pr.x ?? 0, top = pr.top ?? -2400, bot = pr.bottom ?? 34, w = pr.w ?? 18;
      const g = el("g", { class: "prop-scenery" }, propMid);
      el("rect", { x: rx0 - w / 2, y: top, width: w, height: bot - top, fill: "#C9A46A" }, g);
      for (let y = top + 30; y < bot - 20; y += 58)
        el("line", { x1: rx0 - w / 2 + 1, y1: y, x2: rx0 + w / 2 - 1, y2: y + 22, stroke: "#AD8646", "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("rect", { x: rx0 - w * 0.9, y: bot - 24, width: w * 1.8, height: 24, rx: 6, fill: "#AD8646" }, g);
    }
    if (pr.type === "sandbag") {
      // Sandbag (saco de arena) de costado: rectángulo redondeado w×h con costuras. En las manos (+off) o fijo al tronco
      // (torso [fx, dy] desde el hombro, gira con el torso); blend: bf 1 = en el tronco, 0 = en las manos. Con hand "far" va atrás.
      const w = pr.w || 230, h = pr.h || 120, off = pr.off || [0, 0], far = pr.hand === "far";
      const g = el("g", {}, far ? propBack : propMid);
      el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h * 0.42, fill: "#6B5B3E" }, g);
      el("rect", { x: -w / 2 + 8, y: -h / 2 + 8, width: w - 16, height: h * 0.32, rx: h * 0.16, fill: "#8B7852" }, g);
      el("line", { x1: -w * 0.12, y1: -h / 2 + 6, x2: -w * 0.12, y2: h / 2 - 6, stroke: "#4B3F2A", "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("line", { x1: w * 0.18, y1: -h / 2 + 6, x2: w * 0.18, y2: h / 2 - 6, stroke: "#4B3F2A", "stroke-width": 5, "stroke-linecap": "round" }, g);
      el("rect", { x: -w * 0.34, y: -h * 0.18, width: w * 0.2, height: h * 0.36, rx: 6, fill: ACCENT }, g);
      propUpdates.push((n, f, st) => {
        const j = far ? f : n;
        let c = { x: j.W.x + off[0], y: j.W.y + off[1] }, a = pr.rot || 0;
        if (pr.static) { c = { x: pr.x ?? 300, y: pr.y ?? 34 - h / 2 }; a = 0; }
        else if (pr.torso) {
          const b = rad(st.b), [fx, dy] = pr.torso;
          const t = { x: j.S.x + Math.cos(b) * fx - Math.sin(b) * dy, y: j.S.y + Math.sin(b) * fx + Math.cos(b) * dy };
          const k = pr.blend ? (st.bf || 0) : 1;
          c = lerp(c, t, k); a = lerp({ x: a, y: 0 }, { x: st.b + (pr.rot || 0), y: 0 }, k).x;
        }
        g.setAttribute("transform", `translate(${f2(c.x)},${f2(c.y)}) rotate(${f2(a)})`);
      });
    }
    if (pr.type === "rings") {
      // Anillas: dos correas desde una viga (ancla en `anchor`, visto de punta como la barra de dominadas) hasta cada mano;
      // la anilla se dibuja en la mano (con agarre g 1). strap: largo máximo no se limita (siguen la mano).
      const [ax, ay] = pr.anchor || [0, -1500], px = pr.postX ?? ax - 430;
      const sc = el("g", { class: "prop-scenery" }, propBack);
      el("rect", { x: px - 24, y: ay - 30, width: 48, height: 34 - ay + 30, fill: METAL_D }, sc);
      el("rect", { x: px - 50, y: 22, width: 100, height: 14, rx: 7, fill: METAL_D }, sc);
      el("rect", { x: Math.min(px, ax), y: ay - 13, width: Math.abs(ax - px), height: 26, fill: METAL }, sc);
      el("circle", { cx: ax, cy: ay, r: 20, fill: METAL_D }, propFront);
      const sF = el("line", { stroke: "#D8C9A3", "stroke-width": 10 }, propBack), sN = el("line", { stroke: "#E8DBB8", "stroke-width": 12 }, propMid);
      const rF = el("circle", { r: 30, fill: "none", stroke: "#2B2B2B", "stroke-width": 9 }, propBack), rN = el("circle", { r: 32, fill: "none", stroke: "#1A1A1A", "stroke-width": 10 }, propFront);
      propUpdates.push((n, f) => {
        const fa = { x: ax + FAR.dx * 0.5, y: ay + FAR.dy * 0.5 };
        const sl = (ln, a, w) => { ln.setAttribute("x1", f2(a.x)); ln.setAttribute("y1", f2(a.y)); ln.setAttribute("x2", f2(w.x)); ln.setAttribute("y2", f2(w.y - 4)); };
        sl(sN, { x: ax, y: ay }, n.W); sl(sF, fa, f.W);
        rN.setAttribute("cx", f2(n.W.x)); rN.setAttribute("cy", f2(n.W.y - 4)); rF.setAttribute("cx", f2(f.W.x)); rF.setAttribute("cy", f2(f.W.y - 4));
      });
    }
    if (pr.type === "parallettes") {
      // Paralelas / barras de fondos vistas de punta: poste desde el piso hasta la barra en (x, y) (rig px); la barra lejana va detrás.
      // Se dibujan en el piso (y = 34) con base; la barra cercana por encima de la mano.
      const bx = pr.x ?? 0, by = pr.y ?? -260;
      const sc = el("g", { class: "prop-scenery" }, propBack);
      el("rect", { x: bx - 12, y: by, width: 24, height: 34 - by, fill: METAL_D }, sc);
      el("rect", { x: bx - 90, y: 22, width: 180, height: 14, rx: 7, fill: METAL_D }, sc);
      el("circle", { cx: bx + FAR.dx * 0.6, cy: by + FAR.dy * 0.6, r: 20, fill: METAL }, propBack);
      el("circle", { cx: bx, cy: by, r: 22, fill: METAL_D }, propFront);
      el("circle", { cx: bx, cy: by, r: 10, fill: "#8A8F99" }, propFront);
    }
    if (pr.type === "ghd") {
      // GHD (glute-ham developer) de costado: base con patas, columna hasta el almohadón de cadera en `pad` [x, y] (centro) y
      // plataforma de pies con rodillos en `foot` [x, y]. El atleta apoya la cadera sobre el almohadón y los tobillos bajo los rodillos.
      const [px, py] = pr.pad || [0, -300], [fx, fy] = pr.foot || [-420, -190];
      const g = el("g", { class: "prop-scenery" }, propStatic);
      el("rect", { x: Math.min(fx, px) - 140, y: 22, width: Math.abs(px - fx) + 280, height: 14, rx: 7, fill: METAL_D }, g);
      el("line", { x1: px, y1: 28, x2: px, y2: py + 40, stroke: METAL, "stroke-width": 40, "stroke-linecap": "round" }, g);
      el("line", { x1: fx, y1: 28, x2: fx, y2: fy + 40, stroke: METAL, "stroke-width": 34, "stroke-linecap": "round" }, g);
      el("rect", { x: px - 60, y: py - 40, width: 150, height: 80, rx: 36, fill: PAD }, g);
      el("rect", { x: px - 40, y: py - 34, width: 110, height: 16, rx: 8, fill: PAD_L }, g);
      el("rect", { x: fx - 70, y: fy - 4, width: 140, height: 22, rx: 8, fill: METAL_D }, g);
      el("circle", { cx: fx + 10, cy: fy - 46, r: 30, fill: PAD }, g);
      el("circle", { cx: fx + 10, cy: fy - 46, r: 12, fill: PAD_L }, g);
    }
    if (pr.type === "wallball") {
      const off = pr.off || [0, 0], r = pr.r || 62, wx = pr.wallX ?? 520, ty = pr.target ?? -1300;
      const wall = el("g", { class: "prop-scenery" }, propBack); // se atenúa en la escena de claves (la lista la cruza)
      if (pr.wall !== false) el("rect", { x: wx, y: Math.min(ty - 260, -1500), width: 60, height: 34 - Math.min(ty - 260, -1500), fill: "#D9D2C5" }, wall);
      if (pr.wall !== false) el("rect", { x: wx - 10, y: ty - 18, width: 80, height: 36, rx: 6, fill: ACCENT }, wall);
      // depth: true → balón medicinal que pasa por delante (pz 1) o por detrás (pz 0) del cuerpo (russian twist)
      const mk = (parent) => {
        const ball = el("g", {}, parent);
        el("circle", { r, fill: "#2E2E33" }, ball);
        el("path", { d: `M ${-r} 0 Q 0 ${-r * 0.45} ${r} 0`, fill: "none", stroke: ACCENT, "stroke-width": 7 }, ball);
        el("path", { d: `M ${-r * 0.7} ${r * 0.7} Q 0 ${r * 0.25} ${r * 0.7} ${r * 0.7}`, fill: "none", stroke: "#55555C", "stroke-width": 5 }, ball);
        return ball;
      };
      const ball = mk(pr.mirror != null ? propTop : propMid), back = pr.depth ? mk(propBack) : null;
      propUpdates.push((n, f, st) => {
        const k = st.bf || 0, h = { x: n.W.x + off[0], y: n.W.y + off[1] };
        if (pr.mirror != null) {
          // pase al compañero espejado (partner): bf 0 = en mis manos, 1 = en las suyas; el balón hace un arco al cruzar
          const m = { x: 2 * pr.mirror - h.x, y: h.y }, arc = Math.sin(Math.PI * k) * (pr.arc ?? 120);
          ball.setAttribute("transform", `translate(${f2(h.x + (m.x - h.x) * k)},${f2(h.y - arc)})`);
          return;
        }
        const tr = `translate(${f2(h.x + (st.bx - h.x) * k)},${f2(h.y + (st.by - h.y) * k)})`;
        ball.setAttribute("transform", tr);
        if (back) { back.setAttribute("transform", tr); const fr = (st.pz || 0) >= 0.5; ball.setAttribute("opacity", fr ? 1 : 0); back.setAttribute("opacity", fr ? 0 : 1); }
      });
    }
  });

  // Draw order: far arm, far leg, torso, near leg, neck, head, near arm.
  const far = {
    upper: line(COL.skinFar, 34), fore: line(COL.skinFar, 30), hand: el("circle", { r: 18, fill: COL.skinFar }),
    shin: line(COL.skinFar, 44), thigh: line(COL.skinFar, 56), shorts: line(COL.shortsFar, 68), shoe: shoe(COL.shoeFar),
  };
  const hip = el("circle", { r: 46, fill: COL.shorts });
  const torso = el("path", { fill: "none", stroke: COL.shirt, "stroke-width": 100, "stroke-linecap": "round" });
  const near = { shin: line(COL.skin, 46), thigh: line(COL.skin, 58), shorts: line(COL.shorts, 70), shoe: shoe(COL.shoe) };
  const neck = line(COL.skin, 36);
  const head = el("g", {});
  el("circle", { cx: 6, cy: -52, r: 50, fill: COL.skin }, head);
  el("path", { d: "M -44 -36 C -58 -92 -20 -120 20 -113 C 50 -108 64 -90 58 -70 C 42 -84 22 -86 8 -80 C 2 -66 -10 -60 -22 -62 C -28 -50 -32 -40 -40 -28 Z", fill: COL.hair }, head);
  el("path", { d: "M -8 -36 C 0 -8 30 4 50 -8 C 57 -18 59 -30 56 -42 C 46 -34 36 -34 30 -42 C 22 -34 8 -32 -8 -44 Z", fill: COL.hair }, head);
  el("circle", { cx: -6, cy: -52, r: 11, fill: COL.skinFar }, head);
  el("path", { d: "M 54 -62 L 66 -48 L 54 -45 Z", fill: COL.skin }, head);
  const nearArm = { upper: line(COL.skin, 36), fore: line(COL.skin, 32), hand: el("circle", { r: 19, fill: COL.skin }) };
  if (C.fingers) { far.fingers = line(COL.skinFar, 22); rig.insertBefore(far.fingers, far.hand.nextSibling); nearArm.fingers = line(COL.skin, 24); }
  if (propUpdates.handleNode) rig.insertBefore(propUpdates.handleNode, nearArm.hand);
  rig.insertBefore(propMid, nearArm.upper); // implements held in front of the chest: under the near arm
  rig.appendChild(propFront); // near barbell plate: over everything

  const setC = (n, p) => { n.setAttribute("cx", f2(p.x)); n.setAttribute("cy", f2(p.y)); };
  const place = (g, p, a) => g.setAttribute("transform", `translate(${f2(p.x)},${f2(p.y)}) rotate(${f2(a)})`);

  const state = Object.assign({}, C.initialState);
  // Tarjeta "vista de frente" (topview mode "front"): los dos brazos se dibujan de frente a partir de la pose de perfil.
  // La altura de codo y mano sale de la vista lateral; lo que falta de largo va hacia afuera (abducción).
  const frontCards = C.frames.filter((f) => f.topview && f.topview.mode === "front").map((f) => {
    const q = (k) => document.getElementById(`${k}-${f.id}`), k = 0.28, sh = [{ x: 100, y: 98, sg: -1 }, { x: 152, y: 98, sg: 1 }];
    const parts = ["L", "R"].map((side) => ({ up: q(`fcu${side}`), fo: q(`fcf${side}`), hd: q(`fch${side}`), pl: q(`fcp${side}`) }));
    return (n) => {
      const dU = n.E.y - n.S.y, dF = n.W.y - n.E.y;
      const lU = Math.sqrt(Math.max(0, L.upper * L.upper - dU * dU)), lF = Math.sqrt(Math.max(0, L.fore * L.fore - dF * dF));
      sh.forEach((o, i) => {
        const e = { x: o.x + o.sg * lU * k, y: o.y + dU * k }, w = { x: e.x + o.sg * lF * k, y: e.y + dF * k }, pp = parts[i];
        if (!pp.up) return;
        setL(pp.up, o, e); setL(pp.fo, e, w); setC(pp.hd, w);
        if (pp.pl) setC(pp.pl, w);
      });
    };
  });
  // Tarjeta "rotación externa" (topview mode "er"): vista de arriba; el ángulo del antebrazo sale de fl (acos), la banda va al ancla.
  const erCards = C.frames.filter((f) => f.topview && f.topview.mode === "er").map((f) => {
    const fo = document.getElementById(`erf-${f.id}`), hd = document.getElementById(`erh-${f.id}`), bd = document.getElementById(`erb-${f.id}`);
    const E = { x: 112, y: 186 }, len = 80;
    return (st) => {
      if (!fo) return;
      const a = Math.acos(Math.max(0, Math.min(1, st.fl ?? 1))), W = { x: E.x + Math.cos(a) * len, y: E.y + Math.sin(a) * len };
      setL(fo, E, W); setC(hd, W); setL(bd, { x: 214, y: 40 }, W);
    };
  });
  // Tarjeta "aperturas" (topview mode "fly"): vista de arriba; los brazos (codo apenas doblado) van del costado al frente
  // según al (1 = al frente, juntos; menos = abiertos: el ángulo sale de acos(al)). Cruce de poleas, pec deck.
  const flyCards = C.frames.filter((f) => f.topview && f.topview.mode === "fly").map((f) => {
    const q = (k) => document.getElementById(`${k}-${f.id}`);
    const parts = [["L", -1, { x: 14, y: 208 }], ["R", 1, { x: 238, y: 208 }]].map(([sd, sg, pul]) => ({ sg, pul, a: q(`fla${sd}`), h: q(`flh${sd}`), c: q(`flc${sd}`) }));
    return (st) => {
      const k = Math.max(0.05, Math.min(1, st.al ?? 1)), ang = Math.acos(k);
      parts.forEach((p) => {
        if (!p.a) return;
        const S = { x: 126 + p.sg * 40, y: 152 }, d = { x: p.sg * Math.sin(ang), y: -Math.cos(ang) };
        const n = { x: p.sg * Math.cos(ang), y: Math.sin(ang) }; // codo apenas doblado: hacia afuera / atrás
        const e = { x: S.x + d.x * 52 + n.x * 10, y: S.y + d.y * 52 + n.y * 10 };
        const w = { x: Math.max(18, Math.min(234, e.x + d.x * 54 - p.sg * 6)), y: e.y + d.y * 54 };
        p.a.setAttribute("points", `${f2(S.x)},${f2(S.y)} ${f2(e.x)},${f2(e.y)} ${f2(w.x)},${f2(w.y)}`);
        setC(p.h, w);
        if (p.c) setL(p.c, p.pul, w);
      });
    };
  });
  // Tarjeta "abductores" (topview mode "abd"): vista de arriba sentado; los muslos se abren según la clave cs de la pose
  // (0 = juntos, 1 ≈ 43° cada pierna; de perfil no se ve). pads "out" = almohadillas del lado de afuera de las rodillas (abductores), "in" = de adentro (aductores).
  const abdCards = C.frames.filter((f) => f.topview && f.topview.mode === "abd").map((f) => {
    const q = (k) => document.getElementById(`${k}-${f.id}`);
    const parts = [["L", -1], ["R", 1]].map(([sd, sg]) => ({ sg, t: q(`abt${sd}`), p: q(`abp${sd}`), ft: q(`abf${sd}`) }));
    const inside = f.topview.pads === "in";
    return (st) => {
      const a = Math.max(0, Math.min(1.2, st.cs || 0)) * 0.75;
      parts.forEach((p) => {
        if (!p.t) return;
        const H = { x: 126 + p.sg * 20, y: 176 }, d = { x: p.sg * Math.sin(a), y: -Math.cos(a) }, K = { x: H.x + d.x * 92, y: H.y + d.y * 92 };
        setL(p.t, H, K);
        const o = inside ? -1 : 1, P = { x: K.x + o * 24 * p.sg * Math.cos(a), y: K.y + o * 24 * Math.sin(a) }; // del lado de afuera / adentro de la rodilla
        p.p.setAttribute("transform", `translate(${f2(P.x)},${f2(P.y)}) rotate(${f2((p.sg * a * 180) / Math.PI)})`);
        setC(p.ft, { x: K.x + d.x * 26, y: K.y + d.y * 26 });
      });
    };
  });
  // Tarjeta "multicadera" (topview mode "hip"): vista de frente de pie; la pierna de la derecha de la tarjeta se abre
  // (cs > 0, abducción, 1 ≈ 40°) o cruza por delante (cs < 0, aducción) y el rodillo va afuera (pads "out") o adentro ("in").
  const hipCards = C.frames.filter((f) => f.topview && f.topview.mode === "hip").map((f) => {
    const q = (k) => document.getElementById(`${k}-${f.id}`), lg = q("hpl"), pd = q("hpp"), sh = q("hps");
    const inside = f.topview.pads === "in", H = { x: 140, y: 168 };
    return (st) => {
      if (!lg) return;
      const a = Math.max(-0.6, Math.min(1.4, st.cs || 0)) * 0.7, d = { x: Math.sin(a), y: Math.cos(a) };
      const F = { x: H.x + d.x * 96, y: H.y + d.y * 96 };
      setL(lg, H, F); setC(sh, { x: F.x + d.x * 8, y: F.y + d.y * 8 });
      const o = inside ? -1 : 1, K = { x: H.x + d.x * 62 + o * 22 * d.y, y: H.y + d.y * 62 - o * 22 * d.x };
      pd.setAttribute("transform", `translate(${f2(K.x)},${f2(K.y)}) rotate(${f2((-a * 180) / Math.PI)})`);
    };
  });
  // Tarjeta "cossack" (topview mode "cossack"): vista de frente con los pies abiertos; la cadera se corre según cs
  // (1 = sentadilla sobre la pierna izquierda de la tarjeta, −1 = sobre la derecha) y la otra pierna queda estirada.
  const csCards = C.frames.filter((f) => f.topview && f.topview.mode === "cossack").map((f) => {
    const q = (k) => document.getElementById(`${k}-${f.id}`);
    const P = ["tl", "sl", "tr", "sr", "to", "hd", "al", "ar"].reduce((o, k) => ((o[k] = q(`cs${k}`)), o), {});
    const FL = { x: 58, y: 262 }, FR = { x: 194, y: 262 }, Lg = 64;
    const knee = (H, F, out) => {
      const dx = F.x - H.x, dy = F.y - H.y, d = Math.min(Math.hypot(dx, dy), 2 * Lg - 0.5), m = { x: H.x + dx / 2, y: H.y + dy / 2 };
      const h = Math.sqrt(Math.max(0, Lg * Lg - (d / 2) * (d / 2))), nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy);
      const k1 = { x: m.x + nx * h, y: m.y + ny * h }, k2 = { x: m.x - nx * h, y: m.y - ny * h };
      return (k1.x - k2.x) * out > 0 ? k1 : k2; // rodilla hacia afuera
    };
    return (st) => {
      if (!P.to) return;
      const c = Math.max(-1, Math.min(1, st.cs || 0)), hx = 126 - c * 54, hy = 146 + Math.abs(c) * 74;
      const HL = { x: hx - 18, y: hy }, HR = { x: hx + 18, y: hy };
      const KL = knee(HL, FL, -1), KR = knee(HR, FR, 1);
      setL(P.tl, HL, KL); setL(P.sl, KL, FL); setL(P.tr, HR, KR); setL(P.sr, KR, FR);
      const S = { x: hx, y: hy - 78 };
      setL(P.to, { x: hx, y: hy - 6 }, S); setC(P.hd, { x: hx, y: hy - 112 });
      setL(P.al, { x: hx - 22, y: hy - 70 }, { x: hx - 8, y: hy - 46 }); setL(P.ar, { x: hx + 22, y: hy - 70 }, { x: hx + 8, y: hy - 46 });
    };
  });
  function draw() {
    const n = solve(state, false), f = solve(state, true);
    setL(far.upper, f.S, f.E); setL(far.fore, f.E, f.W); setC(far.hand, f.W);
    setL(far.shin, f.A, f.K); setL(far.thigh, f.K, f.H); setL(far.shorts, f.H, lerp(f.H, f.K, 0.5)); place(far.shoe, f.A, state.ft2);
    setC(hip, n.H);
    {
      const a = add(n.H, up(state.b, 14)), b = add(n.S, up(state.b, -26)), u = up(state.b, 1), cv = (state.cv || 0) * 2;
      const c = { x: (a.x + b.x) / 2 + u.y * cv, y: (a.y + b.y) / 2 - u.x * cv }; // control point toward the back side
      torso.setAttribute("d", `M ${f2(a.x)} ${f2(a.y)} Q ${f2(c.x)} ${f2(c.y)} ${f2(b.x)} ${f2(b.y)}`);
    }
    setL(near.shin, n.A, n.K); setL(near.thigh, n.K, n.H); setL(near.shorts, n.H, lerp(n.H, n.K, 0.5)); place(near.shoe, n.A, state.ft);
    setL(neck, n.S, n.N);
    place(head, n.N, state.hd);
    setL(nearArm.upper, n.S, n.E); setL(nearArm.fore, n.E, n.W); setC(nearArm.hand, n.W);
    if (C.fingers) { setL(far.fingers, f.W, f.F); setL(nearArm.fingers, n.W, n.F); }
    propUpdates.forEach((u) => u(n, f, state));
    frontCards.forEach((u) => u(n));
    erCards.forEach((u) => u(state));
    csCards.forEach((u) => u(state));
    flyCards.forEach((u) => u(state));
    abdCards.forEach((u) => u(state));
    hipCards.forEach((u) => u(state));
    const fx = state.fx ?? 1;
    rig.setAttribute("transform", fx === 1 ? RIG0 : `${RIG0} translate(${f2(n.H.x)},0) scale(${f2(fx)},1) translate(${f2(-n.H.x)},0)`);
  }
  // Function-valued props: GSAP calls proxy.k(v) on every render (seek-safe, no callbacks).
  const proxy = {};
  KEYS.forEach((k) => {
    proxy[k] = function (v) {
      if (arguments.length === 0) return state[k];
      state[k] = v;
      draw();
    };
  });
  draw();

  // ── Overlays (technique marks) ──────────────────────────────────────────────
  const R = C.rig;
  const toStage = (p) => ({ x: R.x + p.x * R.scale, y: R.y + p.y * R.scale });
  const jointCache = {};
  function pt(ref) {
    // ref: [x, y] stage coords, or { j: "POSE.J", dx, dy } (J ∈ A K H S N E W, near side; hands assume grip)
    if (Array.isArray(ref)) return { x: ref[0], y: ref[1] };
    const [pose, j] = ref.j.split(".");
    if (!jointCache[pose]) jointCache[pose] = solve(Object.assign({ g: 1 }, P[pose]), false);
    const p = toStage(jointCache[pose][j]);
    return { x: p.x + (ref.dx || 0), y: p.y + (ref.dy || 0) };
  }
  const ov = $("overlays");
  const tl = gsap.timeline({ paused: true });
  const fadeIn = (node, t, from, to) =>
    tl.fromTo(node, Object.assign({ opacity: 0 }, from || {}), Object.assign({ opacity: 1, duration: 0.45, ease: "power2.out", immediateRender: false }, to || {}), t);
  const CORAL = "#E85D5D", INK = "#1A1A1A";

  (C.overlays || []).forEach((o) => {
    const color = o.color === "ink" ? INK : CORAL;
    let node;
    if (o.type === "line") {
      const a = pt(o.from), b = pt(o.to);
      node = el("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: color, "stroke-width": o.width || 8, "stroke-dasharray": o.solid ? "none" : "18 14", "stroke-linecap": "round", opacity: 0 }, ov);
      fadeIn(node, o.t);
    } else if (o.type === "arrow") {
      const a = pt(o.from), b = pt(o.to), bend = o.bend || [0, 0];
      const mx = (a.x + b.x) / 2 + bend[0], my = (a.y + b.y) / 2 + bend[1];
      node = el("g", { opacity: 0 }, ov);
      const path = el("path", { d: `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`, fill: "none", stroke: color, "stroke-width": 10, "stroke-linecap": "round", "stroke-dasharray": "1 1", pathLength: 1 }, node);
      const ang = (Math.atan2(b.y - my, b.x - mx) * 180) / Math.PI;
      el("path", { d: "M 0 0 L -30 -18 L -30 18 Z", fill: color, transform: `translate(${b.x},${b.y}) rotate(${ang})` }, node);
      tl.set(node, { opacity: 1 }, o.t);
      tl.fromTo(path, { strokeDasharray: "0 1" }, { strokeDasharray: "1 0", duration: o.dur || 1.0, ease: "power2.inOut", immediateRender: false }, o.t);
    } else if (o.type === "ring") {
      const c = pt(o.pos);
      node = el("circle", { cx: c.x, cy: c.y, r: o.r || 46, fill: "none", stroke: color, "stroke-width": 8, opacity: 0 }, ov);
      fadeIn(node, o.t, { scale: 1.6, transformOrigin: "50% 50%" }, { scale: 1 });
    } else if (o.type === "bar") {
      const c = pt(o.pos), w = o.w || 64, h = o.h || 12;
      node = el("rect", { x: c.x - w / 2, y: c.y - h / 2, width: w, height: h, rx: h / 2, fill: color, opacity: 0 }, ov);
      fadeIn(node, o.t);
    } else if (o.type === "label") {
      const c = pt(o.pos);
      node = el("text", { x: c.x, y: c.y, "text-anchor": o.anchor || "start", class: "ov-label", opacity: 0 }, ov);
      node.textContent = o.text;
      fadeIn(node, o.t);
    }
    if (node && o.end != null) tl.to(node, { opacity: 0, duration: 0.3, ease: "power1.in" }, o.end);
  });

  // ── Timeline ────────────────────────────────────────────────────────────────
  tl.set(proxy, Object.assign({}, C.initialState), 0);
  (C.moves || []).forEach((m) => {
    const a = {}, b = {};
    m.keys.forEach((k) => { a[k] = m.from[k]; b[k] = m.to[k]; });
    tl.fromTo(proxy, a, Object.assign(b, { duration: m.dur, ease: m.ease || "sine.inOut", immediateRender: false }), m.t);
  });

  // Cuts: hide the athlete, jump to the next pose (scheduled by the builder at t + 0.2), show it again.
  (C.cuts || []).forEach((t) => {
    tl.to("#rig", { opacity: 0, duration: 0.18, ease: "power1.in" }, t);
    tl.to("#rig", { opacity: 1, duration: 0.25, ease: "power1.out" }, t + 0.26);
  });
  const speed = (f) => f.scroll ?? C.floorScroll ?? 0;
  if (C.frames.some((f) => speed(f))) {
    // Dashed strip under the floor line that slides left → reads as forward motion (running in place).
    // Each frame may set its own speed (scroll; negative = walking backwards, 0 = still).
    // Con una cinta de correr (prop treadmill) las rayas van sobre la cinta, no bajo el piso.
    const tm = (C.props || []).find((p) => p.type === "treadmill"), deck = tm ? tm.deck || [-520, 360, -40] : null;
    const fy = deck ? R.y + (deck[1 + 1] + 5) * R.scale : R.y + 34 * R.scale + 36;
    const fx0 = deck ? R.x + deck[0] * R.scale + 8 : 60, fx1 = deck ? R.x + deck[1] * R.scale - 8 : 1020;
    const dash = el("line", { x1: fx0, y1: fy, x2: fx1, y2: fy, stroke: deck ? "#5C6270" : "#1A1A1A", "stroke-width": 8, "stroke-dasharray": "50 70", opacity: deck ? 0.9 : 0.35 }, $("overlays"));
    let off = 0;
    C.frames.forEach((f) => {
      const d = speed(f) * f.dur;
      tl.fromTo(dash, { strokeDashoffset: off }, { strokeDashoffset: off + d, duration: f.dur, ease: "none", immediateRender: false }, f.start);
      off += d;
    });
  }

  const frames = C.frames, last = frames[frames.length - 1];
  frames.forEach((f) => {
    const inner = `#txt-${f.id} .inner`, sub = `#sub-${f.id} .inner`;
    tl.fromTo(inner, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, f.start + 0.05);
    tl.fromTo(sub, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, f.start + 0.15);
    if (f !== last) {
      tl.to(inner, { opacity: 0, duration: 0.3, ease: "power1.in" }, f.start + f.dur - 0.32);
      tl.to(sub, { opacity: 0, duration: 0.25 }, f.start + f.dur - 0.28);
    }
    if (f.numeral) {
      tl.fromTo(`#num-${f.id} .inner`, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, f.start);
      tl.to(`#num-${f.id} .inner`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.32);
    }
    if (f.kind === "hook")
      tl.fromTo(`#txt-${f.id} .chip-tag`, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.18, ease: "power2.out" }, f.start + 1.0);
    if (f.stance) {
      fadeIn(`#feetcard-${f.id}`, f.start + 0.5, { x: 60 }, { x: 0 });
      tl.fromTo(`#hipwidth-${f.id}`, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.out", immediateRender: false }, f.start + 1.2);
      tl.to(`#feetcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
    }
    if (f.topview) {
      // Tarjeta "vista de arriba" (torsión acostado): las piernas giran hacia un lado con los hombros fijos.
      const tv = f.topview;
      fadeIn(`#topcard-${f.id}`, f.start + 0.4, { x: 60 }, { x: 0 });
      if (tv.mode === "front" || tv.mode === "er" || tv.mode === "cossack" || tv.mode === "fly" || tv.mode === "abd" || tv.mode === "hip") {
        fadeIn(`#topcard-${f.id}`, f.start + 0.4, { x: 60 }, { x: 0 });
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "libre") {
        // Tarjeta libre: cada grupo recorre en ciclo los valores de anim ({ rotation|x|y|scaleX|scaleY: [v0, v1, …], origin, dur
        // por tramo, at, ease }) hasta el final de la escena; al terminar la lista vuelve al primero.
        (tv.grupos || []).forEach((gr, gi) => {
          const an = gr.anim; if (!an) return;
          const id = `#tvg${gi}-${f.id}`, ks = ["rotation", "x", "y", "scaleX", "scaleY", "opacity"].filter((k) => an[k]);
          const len = Math.max(...ks.map((k) => an[k].length)), d = an.dur ?? 1, base = an.origin ? { svgOrigin: an.origin } : {};
          const val = (i) => ks.reduce((o, k) => ((o[k] = an[k][i % an[k].length]), o), Object.assign({}, base));
          tl.set(id, val(0), f.start);
          for (let i = 1, t = an.at ?? 0.8; t + d <= f.dur - 0.35; i++, t += d)
            tl.fromTo(id, val((i - 1) % len), Object.assign(val(i % len), { duration: d, ease: an.ease || "sine.inOut", immediateRender: false }), f.start + t);
        });
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "lean" || tv.mode === "rot") {
        // "lean": vista de frente, el tronco se inclina hacia la pared; "rot": vista de arriba, los hombros rotan alejándose de la pared.
        const g = `#tvlegs-${f.id}`, o = tv.mode === "lean" ? "126 176" : "196 50"; // rot: gira alrededor de la mano apoyada
        tl.set(g, { rotation: 0, svgOrigin: o }, f.start);
        if (tv.at != null) tl.to(g, { rotation: tv.angle, svgOrigin: o, duration: tv.dur, ease: "sine.inOut" }, f.start + tv.at);
        if (tv.back != null) tl.to(g, { rotation: 0, svgOrigin: o, duration: tv.dur, ease: "sine.inOut" }, f.start + tv.back);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "twist") {
        // Russian twist visto de arriba: hombros, brazos y balón giran de lado a lado.
        const g = `#tvlegs-${f.id}`, o = "126 128", at = tv.at ?? 0.6, reps = Math.max(1, Math.floor((f.dur - at - 0.6) / tv.dur));
        tl.set(g, { rotation: -tv.angle, svgOrigin: o }, f.start);
        tl.to(g, { rotation: tv.angle, svgOrigin: o, duration: tv.dur, ease: "sine.inOut", repeat: reps - 1, yoyo: true }, f.start + at);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "ktw") {
        // Torsión arrodillado visto de arriba: tronco, hombros y barra giran de lado a lado.
        const g = `#tvlegs-${f.id}`, o = "126 162", at = tv.at ?? 0.8, reps = Math.max(1, Math.floor((f.dur - at - 0.6) / tv.dur));
        tl.set(g, { rotation: -tv.angle, svgOrigin: o }, f.start);
        tl.to(g, { rotation: tv.angle, svgOrigin: o, duration: tv.dur, ease: "sine.inOut", repeat: reps - 1, yoyo: true }, f.start + at);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "stw") {
        // Giro de pie visto de arriba: pies y cadera fijos; hombros, brazos y barra giran de lado a lado.
        const g = `#tvlegs-${f.id}`, o = "126 140", at = tv.at ?? 0.6, reps = Math.max(1, Math.floor((f.dur - at - 0.6) / tv.dur));
        tl.set(g, { rotation: -tv.angle, svgOrigin: o }, f.start);
        tl.to(g, { rotation: tv.angle, svgOrigin: o, duration: tv.dur, ease: "sine.inOut", repeat: reps - 1, yoyo: true }, f.start + at);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "bar") {
        // Burpee lateral: el atleta (visto de arriba) pasa de un lado al otro de la barra.
        const body = `#tvlegs-${f.id}`;
        tl.set(body, { x: -62 * tv.from }, f.start);
        if (tv.at != null) tl.to(body, { x: 62 * tv.from, duration: tv.dur, ease: "power2.inOut" }, f.start + tv.at);
        if (tv.back != null) tl.to(body, { x: -62 * tv.from, duration: tv.dur, ease: "power2.inOut" }, f.start + tv.back);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      if (tv.mode === "9090") {
        // 90/90: las piernas se espejan (pasan por "rodillas arriba" en scaleX 0) = cambio de lado tipo limpiaparabrisas.
        const legs = `#tvlegs-${f.id}`, o = "140 160";
        tl.set(legs, { scaleX: tv.from, svgOrigin: o }, f.start);
        if (tv.at != null) tl.to(legs, { scaleX: -tv.from, svgOrigin: o, duration: tv.dur, ease: "sine.inOut" }, f.start + tv.at);
        if (tv.back != null) tl.to(legs, { scaleX: tv.from, svgOrigin: o, duration: tv.dur, ease: "sine.inOut" }, f.start + tv.back);
        tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
        return;
      }
      tl.fromTo(`#tvlegs-${f.id}`, { rotation: 0, scaleY: 0.55 }, { rotation: tv.angle, scaleY: 1, svgOrigin: "126 178", duration: tv.dur, ease: "sine.inOut", immediateRender: false }, f.start + tv.at);
      if (tv.back != null) tl.to(`#tvlegs-${f.id}`, { rotation: -tv.angle, svgOrigin: "126 178", duration: tv.dur * 1.6, ease: "sine.inOut" }, f.start + tv.back);
      tl.to(`#topcard-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.35);
    }
    (f.keyTimes || []).forEach((t, i) => {
      tl.fromTo(`#key-${f.id}-${i}`, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t);
      tl.fromTo(`#key-${f.id}-${i} .tick`, { scale: 0 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, t + 0.2);
    });
    if (f.keyTimes && f !== last) tl.to(`#keys-${f.id}`, { opacity: 0, duration: 0.3 }, f.start + f.dur - 0.32);
    if (f.kind === "keys" && f.shrink !== 1) {
      // La lista de claves ocupa hasta y≈930: el personaje se achica (apoyado en el piso) para no quedar tapado.
      const k = f.shrink ?? 0.8, origin = `${R.x} ${R.y + 34 * R.scale}`;
      tl.fromTo("#athlete", { scale: 1 }, { scale: k, svgOrigin: origin, duration: 0.5, ease: "power2.inOut", immediateRender: false }, f.start);
      if (f !== last) tl.to("#athlete", { scale: 1, svgOrigin: origin, duration: 0.5, ease: "power2.inOut" }, f.start + f.dur - 0.5);
      if (document.querySelector(".prop-scenery")) {
        tl.fromTo(".prop-scenery", { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }, f.start);
        if (f !== last) tl.to(".prop-scenery", { opacity: 1, duration: 0.4 }, f.start + f.dur - 0.45);
      }
    }
    if (f.chips) {
      tl.fromTo(`#chips-${f.id}`, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5, ease: "power2.out" }, f.start + 0.6);
      f.chips.forEach((t, i) => {
        tl.to(`#chip-${f.id}-${i}`, { backgroundColor: CORAL, color: "#FFFFFF", duration: 0.25 }, t);
        if (i < f.chips.length - 1)
          tl.to(`#chip-${f.id}-${i}`, { backgroundColor: "#FFFFFF", color: INK, duration: 0.25 }, f.chips[i + 1]);
      });
    }
  });

  tl.fromTo("#athlete", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, 0.4);
  tl.fromTo("#hatch", { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 1.0, ease: "power2.out" }, 0.2);
  if (frames[1]) tl.fromTo("#topbar .inner", { opacity: 0 }, { opacity: 1, duration: 0.4 }, frames[1].start + 0.1);
  tl.fromTo("#progress-fill", { scaleX: 0 }, { scaleX: 1, duration: C.total, ease: "none" }, 0);

  window.__timelines["main"] = tl;
  tl.seek(0);
})();
