# Subir y programar videos a YouTube con OpenCode + Playwright MCP

Guía para subir y **programar** videos en YouTube Studio desde la PC, sin la extensión Claude in Chrome.
Complementa a `SUBIR-A-YOUTUBE.md` (reglas del canal, miniaturas, vinculación, límites): acá está solo cómo hacerlo
con **Playwright MCP en OpenCode** (y cómo reutilizarlo desde Claude).

Archivos nuevos que usa:

| Archivo | Qué es |
|---|---|
| `plantilla/studio-server.py` | Servidor local en `127.0.0.1:8765`: sirve solo los `.mp4`, `.youtube.txt` y `.miniatura.png` de los slugs que se le pasan, más `studio-helpers.js` y `/sleep/<ms>`. |
| `plantilla/studio-helpers.js` | Funciones que se inyectan en la página de Studio (`abrir`, `up`, `fill`, `vis`, `focoFecha`, `focoHora`, `fin`, `esperarSubida`, `cerrarConf`, `PLSET`…). |
| `plantilla/largo-programado.mjs` | Registra un largo programado en `programacion-largos-subidos.csv`, `largos-miniatura-pendiente.csv`, `CALENDARIO-YOUTUBE.md` y `vinculos.csv` (+ bitácora). |

> Funciona igual que la prueba de VideosCripto del 19/12/2026 (ver `VideosCripto/SUBIR-A-YOUTUBE-OPENCODE.md`), adaptado
> al canal **FitLesUY**, a los nombres `<slug>.mp4` / `<slug>.corto.mp4` y a las reglas de esta casa:
> **«No, no está creado para niños»**, **Uso de IA = Sí**, lista **«Videos cortos de ejercicios»** en los cortos.

---

## 1. Preparación (una sola vez por PC)

1. **Playwright MCP en OpenCode.** Ya está configurado en `C:\Users\nestor\.config\opencode\opencode.jsonc`:

   ```jsonc
   {
     "$schema": "https://opencode.ai/config.json",
     "mcp": {
       "servers": {
         "playwright": {
           "type": "local",
           "command": ["npx", "@playwright/mcp@latest", "--browser", "chrome"]
         }
       }
     }
   }
   ```

   Comprobar con `opencode mcp list`: tiene que decir `✓ playwright connected`. En OpenCode las llamadas se hacen
   dentro de `execute` con `tools.playwright.*` (`browser_navigate`, `browser_evaluate`,
   `browser_run_code_unsafe`, `browser_tabs`, etc.).

2. **Sesión de YouTube (canal FitLesUY).** La primera vez hay que iniciar sesión a mano en el Chrome que abre
   Playwright (el perfil queda guardado para las próximas). Abrir `https://studio.youtube.com/` y pedirle al dueño que
   entre con la cuenta del canal. **Verificar siempre el canal antes de subir:**
   - URL con `/channel/UCn5-2weRP2H5zfqb1OlYkHg/...`
   - panel con «Tu canal **FitLesUY**» (no Criptoles ni Kia).

   Si abrió otro canal: ir a `https://www.youtube.com/channel_switcher`, elegir **FitLesUY** y volver a Studio
   (`https://studio.youtube.com/channel/UCn5-2weRP2H5zfqb1OlYkHg/videos/short`). Si no hay sesión, cerrar sesión y
   pedir que entre con la cuenta correcta.

3. **Archivos listos.** Por video, en `salida/` (o en `salida/subidos/EnYoutube|EnTikTok|EnTikTok/viejos/`, que el
   servidor también busca):
   - largo: `<slug>.mp4`, `<slug>.youtube.txt`, `<slug>.miniatura.png`
   - corto: `<slug>.corto.mp4`, `<slug>.corto.youtube.txt`, y la miniatura del largo `<slug>.miniatura.png`

   El `.youtube.txt` tiene que traer las secciones `TÍTULO` / `DESCRIPCIÓN` / `TAGS` (las generan los scripts del
   proyecto).

4. **Antes de subir, avisar al dueño** qué video, qué fecha y qué hora se van a programar (subir/programar es una
   acción hacia afuera). Y verificar los topes: subida ~100/día (ventana móvil 24 h), miniaturas ~100/día; mirar
   `youtube-revision/` y lo último de `SUBIR-A-YOUTUBE.md` §6 duodecies y siguientes.

**Próxima franja libre de largos** (al 22/12/2026, según `programacion-largos-subidos.csv`):
**27 abr 2027 08:00**, 4/día a las **08:00, 12:00, 16:00 y 20:00** hora de Uruguay. Al agendar una tanda, la siguiente
franja es la del último `n` + 1.

---

## 2. Levantar el servidor local

Desde la raíz del proyecto, en segundo plano, con **todos los slugs de la tanda** (largos y cortos juntos):

```powershell
python plantilla/studio-server.py `
  barbell-lying-extension barbell-inline-row banded-prone-leg-curl
```

Tiene que imprimir `sirviendo: ...` con los archivos encontrados y `helpers: /studio-helpers.js ...`. Dejarlo
corriendo hasta terminar la tanda (después `Stop-Process -Id <pid> -Force` o cerrar la tarea en segundo plano).
**No se puede subir un slug que no esté en la lista** (si la tanda es larga, pasarlos todos al inicio o reiniciar el
servidor agregando los que falten). `studio-server.py` hace de los dos servidores que usa VideosCripto: archivos y
helpers en el mismo puerto `8765` (más `/sleep/<ms>` para esperar aunque la pestaña quede en segundo plano).

---

## 3. Abrir Studio e inyectar los helpers

Navegar la pestaña de Playwright a la lista de Studio del canal:

```
https://studio.youtube.com/channel/UCn5-2weRP2H5zfqb1OlYkHg/videos/short
```

(para largos también sirve `.../videos/upload` o la lista de Contenido). Esperar que cargue e **inyectar
`studio-helpers.js`**. Studio tiene **Trusted Types + CSP**: `page.addScriptTag`, `eval` de un texto largo o un
`<script src>` desde `page.evaluate` fallan. Lo que funciona es bajar el código con `page.request.get` y evaluarlo
dentro de `browser_run_code_unsafe`:

```js
const r = await tools.playwright.browser_run_code_unsafe({ code: `async (page) => {
  const src = await (await page.request.get('http://127.0.0.1:8765/studio-helpers.js')).text();
  const fns = await page.evaluate('(() => { ' + src + '; return ["S","TXT","LIMS","getFile","put","PLSET","fill","up","abrir","vis","focoFecha","focoHora","fin","esperarSubida","cerrarConf"].filter(n => typeof window[n] === "function"); })()');
  return { fns };
}` });
return r;
```

Tiene que devolver las 15 funciones. Los helpers viven en `window` **mientras no se recargue ni se navegue de verdad
la pestaña** (el cambio entre pestañas internas de Contenido —Vídeos/Shorts— es SPA y no los pierde). Si se recarga
la página o se navega a otra URL completa, repetir la inyección.

---

## 4. Subir y programar un video (script por slug)

Datos de la corrida: `slug`, `tipo` (`largo` o `corto`), **fecha** en formato Studio (`24 abr 2027`: día sin cero
inicial, mes en minúscula de 3 letras, año) y **hora** (`8:00`; para la tarde `12:00`, `16:00`, `20:00`). La fecha y la
hora **se escriben con el teclado** (`page.keyboard.type`): ponerlas solo por JS no funciona.

Qué hace cada paso:

1. `abrir()`: cierra confirmaciones que hayan quedado y abre **Crear → Subir vídeos**.
2. `up(slug, tipo)`: baja del servidor local el `.mp4` (o `.corto.mp4`), lo entrega al input de archivo, espera, baja
   el `.youtube.txt` y la miniatura; rellena título, descripción, «No, no está creado para niños», **Uso de IA = Sí** y
   etiquetas; si es corto marca la lista **«Videos cortos de ejercicios»**. Devuelve `{ titulo, etiquetas, chips, pl,
   ia, mk, mini }`.
3. Tecla **`,`** (coma) con `page.keyboard.press(',')`: confirma las etiquetas; comprobar que los chips quedaron.
4. `vis()`: avanza los 3 pasos, abre «Programar» y el calendario.
5. `focoFecha()` + teclear `fecha` + Enter; esperar ~800 ms y comprobar `#datepicker-trigger`.
6. `focoHora()` + teclear `hora`; esperar ~600 ms; clic en `#step-title-3` (título «Visibilidad») para cerrar el
   selector de hora con foco fuera.
7. Comprobar de nuevo fecha y hora; `fin(slug, fecha, hora, esperar)` valida en pantalla, toca **Programar**
   (`#done-button`), cierra el aviso de comprobaciones si aparece y espera la confirmación con el texto
   «24 de abril de 2027 a las 8:00» (normaliza ceros a la izquierda).

**Script completo (copiar, cambiar las 4 primeras líneas y ejecutar en `execute`):**

```js
const slug = 'barbell-lying-extension', tipo = 'largo', fecha = '24 abr 2027', hora = '8:00';
const r = await tools.playwright.browser_run_code_unsafe({ code: `async (page) => {
  const log = {};
  const ev = (x) => JSON.stringify(x);
  const slug = ${JSON.stringify(slug)}, tipo = ${JSON.stringify(tipo)}, fecha = ${JSON.stringify(fecha)}, hora = ${JSON.stringify(hora)};
  try {
    log.abrir = await page.evaluate('abrir()');
    if (!log.abrir) return { log, error: 'dialogo no abierto' };
    log.up = await page.evaluate('up(' + ev(slug) + ',' + ev(tipo) + ')');
    if (log.up && log.up.error) return { log, error: log.up.error };
    await page.keyboard.press(',');
    await page.waitForTimeout(500);
    log.vis = await page.evaluate('vis()');
    await page.evaluate('focoFecha()');
    await page.keyboard.type(fecha, { delay: 50 });
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    log.fecha = await page.evaluate("document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.textContent.trim()");
    await page.evaluate('focoHora()');
    await page.keyboard.type(hora, { delay: 50 });
    await page.waitForTimeout(600);
    await page.click('#step-title-3').catch(() => {});
    await page.waitForTimeout(600);
    log.fechaFinal = await page.evaluate("document.querySelector('ytcp-uploads-dialog #datepicker-trigger')?.textContent.trim()");
    log.horaFinal = await page.evaluate("document.querySelector('ytcp-uploads-dialog #time-of-day-container input, ytcp-uploads-dialog ytcp-datetime-picker input')?.value");
    const norm = (s) => String(s || '').trim().replace(/^0(\\d:)/, '$1');
    if (log.fechaFinal !== fecha || norm(log.horaFinal) !== norm(hora)) return { log, error: 'fecha/hora no coinciden' };
    const esperar = tipo === 'corto';
    log.fin = await page.evaluate('fin(' + ev(slug) + ',' + ev(fecha) + ',' + ev(hora) + ',' + esperar + ')');
    if (log.fin && log.fin.ok && !esperar) {
      await page.waitForTimeout(600);
      log.cerrar = await page.evaluate('cerrarConf()');
      await page.waitForTimeout(1000);
      log.dlgAbierto = await page.evaluate("!!document.querySelector('ytcp-uploads-dialog')?.offsetParent");
    }
    return log;
  } catch (e) { return { log, error: String(e).slice(0, 800) }; }
}` });
return r;
```

Resultado esperado en un corto: `fin: { slug, ok: true, link: "https://youtube.com/shorts/..." }` (o `youtu.be`).
En un largo `fin` devuelve `{ ok: true, link: "https://youtube.com/shorts/<ID>" }` (los largos del dataset también son
1080×1920 y Studio les da link de Shorts) y el script de arriba cierra la confirmación con `cerrarConf()`; queda
`dlgAbierto: false` y listo para el video siguiente.

### Observaciones de la UI de Studio (dic-2026)

- Ya no hay radios de visibilidad: se ven dos tarjetas («Guardar o publicar» y «Programar») y los campos de
  fecha/hora aparecen bajo «Programar». El botón `#done-button` dice «Programar» cuando hay fecha elegida.
- La hora en pantalla puede mostrarse como `8:00` aunque se escriba `08:00`; el helper y el script normalizan el cero
  inicial.
- **El cartel de confirmación de un video programado dice «Se ha publicado el vídeo»** (con «Fecha de subida: hoy»),
  no muestra la fecha de programación y el link viene como `https://youtube.com/shorts/<ID>?feature=share`. No es que
  se haya publicado: el estado real queda **Programado** (se verifica en §5). Por eso `fin()` acepta como
  confirmación tanto el texto con la fecha larga («24 de abril de 2027 a las 8:00») como «Se ha publicado/se ha
  programado el vídeo»; la fecha y hora ya se validaron en los campos antes de tocar `#done-button`.
- Las etiquetas repetidas en el `.youtube.txt` (ej. `gimnasio` o `entrenamiento` dos veces) las deduplica Studio:
  `chips` puede ser menor que `etiquetas` (12 → 10) y está bien.
- La ventana de confirmación de Studio a veces tarda; el script de arriba y `fin()` reintentan. Si `fin()` devuelve
  `ok:false`, **no tocar nada**: verificar en Studio si el video quedó «Programado» con la fecha correcta y recién
  entonces cerrar (`cerrarConf()`).

---

## 5. Verificar que quedó programado

- `fin()` con `ok:true` ya valida que los campos fecha/hora coincidían antes de tocar «Programar». Para confirmar el
  estado real en Studio, abrir `https://studio.youtube.com/video/<ID>/edit` y leer
  `.ytcp-video-metadata-visibility` («Visibilidad Programado»); al hacer clic ahí, el popup
  `ytcp-video-visibility-edit-popup` muestra «Programar como público <fecha>» y el valor del input de hora. Se puede
  recorrer una lista de IDs en un solo `browser_run_code_unsafe` con `page.goto` (y cerrar el popup con el botón
  «Hecho»), como se hizo con los 12 largos del 22-dic.
- Para revisar en la lista: pestaña **Shorts** o **Vídeos** de Contenido → buscar la fila por una palabra del título →
  tiene que decir **Programado <fecha>** y no «Borrador»/«Privado».

---

## 6. Registrar y cerrar la tanda

### Largo programado

Apenas `fin()` da `ok:true`, con el ID del link y la fecha/hora elegidas:

```powershell
node plantilla/largo-programado.mjs <slug> --fecha=2027-04-24 --hora=08:00 --id=<ID> --mini=si --tema="Largos del dataset (4/día, sin miniatura propia aún)"
```

- `--fecha` es ISO (`2027-04-24`) y `--hora` de 24 h con dos dígitos (`08:00`), como en los CSV; la fecha/hora de Studio
  (`24 abr 2027`, `8:00`) es la que se teclea en el diálogo.
- `--mini=si|no`: si se cargó miniatura propia en la subida (si saltó el tope diario, `no` y se carga después según
  `SUBIR-A-YOUTUBE.md` §6 octies).
- `--tema` es el texto de la columna «Tema del día» de `CALENDARIO-YOUTUBE.md`.
- El script agrega una fila en `programacion-largos-subidos.csv` (n correlativo), en
  `largos-miniatura-pendiente.csv`, en `CALENDARIO-YOUTUBE.md` y en `vinculos.csv`/`BITACORA-VINCULOS.md` (con el
  largo y el corto `pendiente`). **No mueve los archivos**: los largos programados siguen en `salida/` hasta
  publicarse (ver README §9).

### Corto programado

```powershell
NOCHK=1 node plantilla/corto-subido.mjs <slug> <ID> --vis=programado --mini=si
```

(la miniatura `si|no` según corresponda; si el corto se sube directo en público, `--vis=publico` como siempre). Los
archivos `.corto.mp4` y `.corto.youtube.txt` se mueven a `salida/subidos/EnYoutube/`. Al terminar la tanda correr una
vez sin `NOCHK` para regenerar el CHECKLIST:
`node plantilla/make-exercise.mjs --checklist`.

### Al cerrar la tanda

```powershell
node plantilla/make-exercise.mjs --checklist
node plantilla/make-informacion.mjs
python plantilla/generar-videos-youtube-para-app.py
```

Y actualizar la nota de estado en este documento o en `SUBIR-A-YOUTUBE.md` si cambió la próxima franja libre o
apareció una trampa nueva. Detener `studio-server.py`.

---

## 7. Problemas que pueden aparecer

| Síntoma | Causa / qué hacer |
|---|---|
| `addScriptTag`/`eval`/`<script src>` fallan al inyectar helpers | Trusted Types + CSP de Studio. Usar siempre `page.request.get('http://127.0.0.1:8765/studio-helpers.js')` + `page.evaluate('(() => { ' + src + '; ... })()')` dentro de `browser_run_code_unsafe`. |
| `ReferenceError: setTimeout is not defined` | El programa de `execute` no tiene timers. Las esperas van dentro de `browser_run_code_unsafe` con `page.waitForTimeout`; y dentro de la página, `S()` usa el servidor local (`/sleep/<ms>`). |
| `ReferenceError: ... is not defined` al leer una variable de Node dentro de `page.evaluate` | Lo que se evalúa en la página no ve variables de Playwright: pasar los valores como argumentos o interpolarlos en el string. |
| Studio dice «¡Vaya! No tienes permiso…» o abre otro canal | El Chrome quedó en otra cuenta/canal. Ir a `https://www.youtube.com/channel_switcher`, elegir **FitLesUY** y volver a Studio. |
| `404` al subir un archivo | El slug no está en la lista con que se levantó `studio-server.py`, o falta el archivo en `salida/` / `salida/subidos/...`. Reiniciar el servidor con todos los slugs. |
| «Límite diario de subida alcanzado» | Tope de ~100 subidas en 24 h móviles. Cerrar el diálogo con la X (no queda borrador) y retomar cuando se libere. |
| «Límite de miniaturas personalizadas diarias superado» | Tope diario de miniaturas. `up()` pone `window.THLIM = true` y sigue sin miniatura; registrar `--mini=no` y cargarla después (§6 octies de `SUBIR-A-YOUTUBE.md`). |
| El video quedó en **Borrador** o **Privado** | Revisar en Studio → Contenido; se completa desde `/video/<ID>/edit` o se vuelve a programar. Auditar siempre los primeros de la tanda. |
| La pestaña se cuelga tras muchas operaciones | Cerrar la pestaña, abrir otra con `browser_tabs new` y volver a inyectar los helpers (`§3`). |

---

## 8. Usarlo desde Claude

- **Claude Code con Playwright MCP**: si el MCP `playwright` está configurado igual que en OpenCode, sirve la misma
  guía cambiando `execute` → `tools.playwright.*` (las llamadas son las mismas). No hace falta la extensión Chrome.
- **Claude in Chrome**: `studio-server.py` y `studio-helpers.js` son los mismos; en vez de
  `browser_run_code_unsafe` se pega el contenido de `plantilla/studio-helpers.js` entero con `javascript_tool` en una
  página de `studio.youtube.com` (Studio no deja `eval`; el archivo está escrito para pegarse directo y deja las
  funciones en `window`). El flujo con la extensión (incluida la subida pública de cortos y la vinculación) sigue
  documentado en `SUBIR-A-YOUTUBE.md` §6 quater y siguientes.

---

## 9. Registro de pruebas

- **2026-12-22 — primera tanda real con Playwright MCP en FitLesUY (12 largos, canal verificado):** se subieron y
  programaron los 12 largos re-renderizados con Chatterbox del 21-dic, con miniatura propia, del **24 al 26 abr 2027**
  (4/día, hora de Uruguay), y se registraron con `plantilla/largo-programado.mjs` (n 626–637). Todos verificados en
  Studio como **Programado** con fecha y hora correctas en `/video/<ID>/edit`:

  | Fecha | Hora | Slug | ID |
  |---|---|---|---|
  | 2027-04-24 | 08:00 | barbell-decline-bench-press | H5ImzscfZS8 |
  | 2027-04-24 | 12:00 | barbell-decline-wide-grip-pullover | CAKeihxQxM0 |
  | 2027-04-24 | 16:00 | barbell-front-raise-and-pullover | _Wq9sgSwqN4 |
  | 2027-04-24 | 20:00 | barbell-glute-bridge-two-legs-on-bench | hL1XQGPrMjY |
  | 2027-04-25 | 08:00 | floor-fly-with-barbell | 2RYV25FakkY |
  | 2027-04-25 | 12:00 | frankenstein-squat | X4VSxFPOSnc |
  | 2027-04-25 | 16:00 | kneeling-jump-squat | EQ0ACehgdpQ |
  | 2027-04-25 | 20:00 | landmine-180 | a09TLeMjYCk |
  | 2027-04-26 | 08:00 | landmine-lateral-raise | BFg6GYn6LBc |
  | 2027-04-26 | 12:00 | lever-bent-over-row | kjM5tGlhDa4 |
  | 2027-04-26 | 16:00 | lever-one-arm-bent-over-row | 7zbS_tP__sE |
  | 2027-04-26 | 20:00 | olympic-barbell-hammer-curl | VapNiCo0gD0 |

  Trampas nuevas anotadas arriba: el cartel «Se ha publicado el vídeo» en programados (el primer video disparó el
  timeout de 60 s de `fin()`, pero quedó bien programado; se ajustó `fin()` para reconocerlo) y el dedupe de tags
  repetidos. Próxima franja libre: **27 abr 2027 08:00**.
- **2026-12-21:** logueado el Chrome de Playwright en FitLesUY; helpers inyectados y verificados.
