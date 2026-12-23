// Funciones para subir y programar videos en YouTube Studio (canal FitLesUY)
// con Playwright MCP / OpenCode (o Claude in Chrome). Ver SUBIR-A-YOUTUBE-OPENCODE.md.
//
// Se sirven desde plantilla/studio-server.py (http://127.0.0.1:8765/studio-helpers.js) y se
// inyectan en la pagina de studio.youtube.com sin recargar (Trusted Types/CSP de Studio).
//
// Orden de uso por video (ver el script completo en la guia):
//   abrir() -> up(slug, 'largo'|'corto') -> escribir "," (coma) -> vis()
//   -> focoFecha() + teclear fecha + Enter -> focoHora() + teclear hora
//   -> clic en titulo Visibilidad -> fin(slug, fecha, hora, esperar)
//   - cortos: esperar=true (cierra la confirmacion sola)
//   - largos: esperar=false y despues esperarSubida(38000) en bucle + cerrarConf()
//
// Las fechas van como las muestra Studio: "24 abr 2027" (dia sin cero, mes minuscula);
// las horas "8:00" (o "08:00", se normaliza).
const SV = "http://127.0.0.1:8765/";
window.META = window.META || {};
window.THLIM = window.THLIM || false;
window.S = (ms) =>
  new Promise((r) => {
    let done = false;
    const fin = () => {
      if (!done) {
        done = true;
        r();
      }
    };
    const t = setTimeout(fin, ms);
    // En pestanas en segundo plano Chrome congela setTimeout; el servidor local no.
    fetch(SV + "sleep/" + ms)
      .then(() => {
        clearTimeout(t);
        fin();
      })
      .catch(() => {});
  });
const dlg = () => document.querySelector("ytcp-uploads-dialog");
const W = async (f, t = 20000) => {
  const e = Date.now() + t;
  while (Date.now() < e) {
    let v;
    try {
      v = f();
    } catch (x) {}
    if (v) return v;
    await S(400);
  }
  return null;
};
const normH = (s) => String(s || "").trim().replace(/^0(\d:)/, "$1");
const normTxt = (s) => String(s || "").replace(/\s+/g, " ");
window.TXT = (el, txt) => {
  el.focus();
  document.execCommand("selectAll");
  document.execCommand("insertText", false, txt);
};
window.LIMS = () => /L[ií]mite diario de subida/.test((dlg() || document.body).innerText || "");

window.getFile = async (name, type) => {
  const r = await fetch(SV + encodeURIComponent(name));
  if (!r.ok) throw new Error(name + " " + r.status);
  return new File([await r.blob()], name, { type });
};
const getFileOrNull = async (name, type) => {
  try {
    return await getFile(name, type);
  } catch (e) {
    return null;
  }
};
window.put = (input, file) => {
  const dt = new DataTransfer();
  dt.items.add(file);
  input.files = dt.files;
  input.dispatchEvent(new Event("change", { bubbles: true }));
};
const parseTxt = (txt) => {
  const m = txt
    .replace(/\r/g, "")
    .match(/^\uFEFF?TÍTULO\n([\s\S]*?)\n\nDESCRIPCIÓN\n([\s\S]*?)\n\nTAGS\n([\s\S]*)$/);
  if (!m) throw new Error("formato .youtube.txt invalido");
  return { t: m[1].trim(), d: m[2].trim(), g: m[3].trim() };
};
const VID = () => {
  for (const a of (dlg() ? dlg().querySelectorAll("a") : [])) {
    const m = (a.href || "").match(/(?:shorts\/|youtu\.be\/|video\/)([\w-]{11})/);
    if (m) return m[1];
  }
  return "";
};

// Lista «Videos cortos de ejercicios» (PLaxjIdaCJSz8), solo para cortos.
window.PLSET = async () => {
  let pl = dlg().querySelector("ytcp-video-metadata-playlists").innerText;
  for (let k = 0; k < 3 && !/Videos cortos/.test(pl); k++) {
    dlg().querySelector("ytcp-video-metadata-playlists ytcp-dropdown-trigger").click();
    const cb = await W(() => {
      const c = document.querySelector('ytcp-playlist-dialog ytcp-checkbox-lit[test-id^="PLaxjIdaCJSz8"]');
      return c && c.offsetParent && c;
    }, 10000);
    if (cb) {
      if (cb.querySelector("[role=checkbox]")?.getAttribute("aria-checked") !== "true") cb.click();
      await S(600);
      document.querySelector("ytcp-playlist-dialog ytcp-button.done-button").click();
      await S(1500);
    }
    pl = dlg().querySelector("ytcp-video-metadata-playlists").innerText;
  }
  return /Videos cortos/.test(pl);
};

// Rellena titulo, descripcion, no-ninos, IA=Sí, etiquetas y (si es corto) la lista.
window.fill = async (slug, tipo = "largo") => {
  const m = window.META[slug];
  if (!m) throw new Error("sin META para " + slug);
  const tt = dlg().querySelector("#title-textarea #textbox");
  const dd = dlg().querySelector("#description-textarea #textbox");
  TXT(tt, m.t);
  await S(500);
  TXT(dd, m.d);
  await S(800);
  const mk = dlg().querySelector("[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]");
  if (mk && mk.getAttribute("aria-checked") !== "true") mk.click();
  await S(400);
  const tg = dlg().querySelector("#toggle-button");
  if (tg && !dlg().querySelector("[name=VIDEO_HAS_ALTERED_CONTENT_YES]")?.offsetParent) {
    tg.click();
    await S(1500);
  }
  const ia = dlg().querySelector("[name=VIDEO_HAS_ALTERED_CONTENT_YES]");
  if (ia && ia.getAttribute("aria-checked") !== "true") ia.click();
  await S(300);
  const tags = m.g.split(",").map((x) => x.trim()).filter(Boolean);
  const ti = dlg().querySelector("#tags-container input");
  if (ti) {
    for (const t of tags) {
      ti.focus();
      document.execCommand("insertText", false, t);
      ti.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true })
      );
      await S(150);
    }
  }
  await S(500);
  let pl = null;
  if (tipo === "corto") pl = await PLSET();
  return {
    titulo: tt.innerText.trim() === m.t,
    etiquetas: tags.length,
    chips: dlg().querySelectorAll("ytcp-chip").length,
    pl,
    ia: dlg().querySelector("[name=VIDEO_HAS_ALTERED_CONTENT_YES]")?.getAttribute("aria-checked"),
    mk: dlg().querySelector("[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]")?.getAttribute("aria-checked"),
    id: VID(),
  };
};

// Con el dialogo «Subir videos» abierto (abrir()): sube video, textos y miniatura.
window.up = async (slug, tipo = "largo") => {
  const mp4 = tipo === "corto" ? slug + ".corto.mp4" : slug + ".mp4";
  const txtName = tipo === "corto" ? slug + ".corto.youtube.txt" : slug + ".youtube.txt";
  const input = dlg()?.querySelector("input[type=file]");
  if (!input) return { error: "dialogo no abierto" };
  const f = await getFile(mp4, "video/mp4");
  put(input, f);
  const tt = await W(() => dlg()?.querySelector("#title-textarea #textbox"), 30000);
  if (!tt) return { error: "no aparecio el titulo" };
  await S(2500);
  if (LIMS()) return { error: "LIMITE-SUBIDA" };
  const meta = parseTxt(await (await getFile(txtName, "text/plain")).text());
  window.META = { ...window.META, [slug]: meta };
  let mini = "-";
  if (!window.THLIM) {
    const ti = dlg().querySelector("input#file-loader");
    const th = await getFileOrNull(slug + ".miniatura.png", "image/png");
    if (ti && th) {
      await S(2000);
      put(ti, th);
      await S(5000);
      if (/miniaturas personalizadas diarias/i.test(document.body.innerText)) {
        window.THLIM = true;
        mini = "LIM";
        const x = [...document.querySelectorAll("ytcp-button, button")].find(
          (b) => b.offsetParent && b.innerText.trim() === "Cerrar"
        );
        if (x) x.click();
        await S(500);
      } else mini = dlg().querySelector(".ytcpThumbnailUploaderHostSelected") ? "ok" : "?";
    } else mini = "nofile";
  }
  const r = await fill(slug, tipo);
  return { ...r, mini, url: VID() ? (tipo === "corto" ? "https://youtube.com/shorts/" + VID() : "https://youtu.be/" + VID()) : "" };
};

// Cierra SOLO las ventanas de confirmacion («Se esta subiendo», «Se esta procesando», «Aun estamos comprobando»).
window.cerrarConf = async () => {
  let n = 0;
  for (const d of document.querySelectorAll(
    "ytcp-uploads-still-processing-dialog ytcp-dialog, ytcp-video-share-dialog ytcp-dialog, ytcp-prechecks-warning-dialog ytcp-dialog, ytcp-video-share-dialog, ytcp-uploads-still-processing-dialog"
  )) {
    if (!d.offsetParent) continue;
    const b = [...d.querySelectorAll("ytcp-button, button")].find(
      (b) => b.offsetParent && /^(Cerrar|Entendido)$/.test(b.textContent.trim())
    );
    if (b) {
      b.click();
      n++;
      await S(800);
    }
  }
  return n;
};

// Cierra la confirmacion anterior y abre Crear -> Subir videos.
window.abrir = async () => {
  await cerrarConf();
  if (dlg()?.querySelector("#done-button")?.offsetParent) throw new Error("hay una subida abierta");
  const cb = [...document.querySelectorAll("ytcp-button, button, #create-icon")].find(
    (b) => b.offsetParent && (b.getAttribute("aria-label") === "Crear" || b.textContent.trim() === "Crear" || b.id === "create-icon")
  );
  if (!cb) return false;
  cb.click();
  await S(1000);
  const it = await W(
    () => [...document.querySelectorAll("tp-yt-paper-item")].find((i) => /Subir v[ií]deos/.test(i.textContent) && i.offsetParent),
    8000
  );
  if (!it) return false;
  it.click();
  await S(2500);
  return !!dlg()?.querySelector("input[type=file]");
};

// Avanza a Visibilidad, abre «Programar» y el calendario. Devuelve cuantas etiquetas quedaron.
window.vis = async () => {
  const etiquetas = dlg().querySelectorAll("ytcp-chip").length;
  for (let i = 0; i < 3; i++) {
    dlg().querySelector("#next-button").click();
    await S(1500);
  }
  const ex = dlg().querySelector("#second-container-expand-button");
  if (ex) {
    ex.click();
    await S(1500);
  }
  const tr = dlg().querySelector("#datepicker-trigger") || dlg().querySelector("ytcp-date-picker ytcp-dropdown-trigger");
  if (tr) {
    tr.click();
    await S(1200);
  }
  return { etiquetas };
};

window.focoFecha = () => {
  let i = document.querySelector("ytcp-date-picker input");
  if (!i) i = [...document.querySelectorAll("tp-yt-paper-dialog input")].find((x) => x.offsetParent);
  if (!i) return null;
  i.focus();
  i.select();
  return i.value;
};
window.focoHora = () => {
  const i =
    dlg().querySelector("#time-of-day-container input") ||
    dlg().querySelector("ytcp-datetime-picker input");
  if (!i) return null;
  i.focus();
  i.click();
  i.select();
  return i.value;
};

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

// Controla fecha y hora en pantalla, toca «Programar» y espera la confirmacion con ESA fecha.
// esperar=true (cortos): espera a que termine de subir y cierra la confirmacion.
// esperar=false (largos): usar esperarSubida(38000) en bucle hasta "termino" y despues cerrarConf().
window.fin = async (slug, fecha, hora, esperar = true) => {
  const f = (dlg().querySelector("#datepicker-trigger")?.textContent || "").replace(/\s+/g, " ").trim();
  const h = (
    dlg().querySelector("#time-of-day-container input, ytcp-datetime-picker input")?.value || ""
  ).trim();
  if (f !== fecha || normH(h) !== normH(hora)) throw new Error(`no coincide: ${f} ${h}`);
  const link = dlg().querySelector("ytcp-video-info a")?.href || "";
  const [d, m, y] = fecha.split(" ");
  const largo = `${d} de ${MESES.find((x) => x.startsWith(m.toLowerCase()))} de ${y} a las ${normH(hora)}`;
  dlg().querySelector("#done-button").click();
  let conf = null;
  for (let i = 0; i < 60 && !conf; i++) {
    await S(1000);
    for (const b of document.querySelectorAll("ytcp-prechecks-warning-dialog ytcp-button")) {
      if (b.offsetParent && /^Entendido$/.test(b.textContent.trim())) b.click();
    }
    conf = [...document.querySelectorAll("ytcp-dialog, tp-yt-paper-dialog")].find(
      (x) =>
        x.offsetParent &&
        (normTxt(x.innerText).replace(/\b0(\d:)/g, "$1").includes(largo) ||
          /Se ha (publicado|programado) el v[ií]deo/.test(x.innerText || ""))
    );
  }
  if (!conf) return { slug, ok: false, link, largo };
  const t0 = Date.now();
  while (esperar && /Subi[eé]ndose|Subiendo/.test(conf.innerText) && Date.now() - t0 < 240000) await S(2000);
  if (esperar && !/Subi[eé]ndose|Subiendo/.test(conf.innerText)) await cerrarConf();
  if (!link) {
    const m = (conf.innerText || "").match(/(?:shorts\/|youtu\.be\/)([\w-]{11})/);
    if (m) return { slug, ok: true, link: m[0] };
  }
  return { slug, ok: true, link: link || VID() };
};

// Largos: llamar varias veces (cada llamada tiene que durar menos de 45 s) hasta que diga "termino".
window.esperarSubida = async (max = 38000) => {
  const t0 = Date.now();
  const sub = () =>
    [...document.querySelectorAll("ytcp-uploads-still-processing-dialog, ytcp-video-share-dialog, ytcp-dialog")]
      .find((x) => x.offsetParent && /Subi[eé]ndose|Subiendo/.test(x.innerText));
  while (sub() && Date.now() - t0 < max) await S(3000);
  const c = sub();
  return c
    ? (c.innerText.match(/Subi[eé]ndose[^\n]*/) || ["subiendo"])[0]
    : "terminó";
};
