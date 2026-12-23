# Subir videos a YouTube — machete

Resumen práctico del skill `youtube-upload`. La guía completa (configuración de Google Cloud, auditoría y errores) está en
`C:\Users\nesto\.claude\skills\youtube-upload\README.md`.

> También podés pedírselo a Claude: *"subí arm-circles a YouTube"*. Claude corre el `--dry-run`, te muestra los datos y sube cuando confirmes.
>
> **Sin Claude in Chrome (OpenCode / Playwright MCP):** para subir y **programar** por Studio con Playwright está
> `SUBIR-A-YOUTUBE-OPENCODE.md` (`plantilla/studio-server.py` + `plantilla/studio-helpers.js` +
> `plantilla/largo-programado.mjs`). Este documento sigue siendo la referencia de reglas, calendario, miniaturas,
> vinculación y límites.

---

## App FitLesUY en TODAS las descripciones

Toda descripción de YouTube (cortos, videos de ejercicio y largos) lleva este bloque, **antes del aviso de salud ⚠️** (si no hay aviso, antes de los hashtags):

```
📲 App gratis FitLesUY: seguí las rutinas y monitoreá tus sesiones, pesos y récords. Compatible con Android → https://nestorlesna.github.io/CrossFitLes/ (ahí bajás el APK y ves cómo instalarla).
```

- La app es **gratis**, de código abierto y **compatible con Android**; en la página están el APK y las instrucciones de instalación.
- Los generadores ya lo agregan solos (`make-exercise.mjs`, `corto-youtube.mjs`, `largo/make-largo.mjs`); si el texto ya trae `nestorlesna.github.io` no se duplica.
- Videos ya subidos: se repasaron todos los del canal (públicos y programados, cortos y largos) el 2026-11-06; para uno nuevo que se sube a mano, pegar el bloque en la descripción.

---

## 0. Preparar la terminal (PowerShell)

Pegá esto una vez por sesión de terminal para no escribir las rutas largas cada vez:

```powershell
$PY  = "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe"
$SK  = "C:\Users\nesto\.claude\skills\youtube-upload\upload.py"
$OUT = "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida"
```

Todos los ejemplos de abajo usan `& $PY $SK ...`.

---

## 1. Qué tiene que haber en la carpeta

Por cada video, con el **mismo nombre base**:

| Archivo | ¿Obligatorio? | Para qué |
|---|---|---|
| `arm-circles.mp4` | Sí | El video. |
| `arm-circles.youtube.txt` (o `.txt`) | Sí | Título, descripción y tags. Sin este archivo el video **no se sube**. |
| `arm-circles.miniatura.png` (o `.png`, `.jpg`, `.miniatura.jpg`) | No | Miniatura. Pesa 2 MB como máximo, y el canal tiene que estar verificado por teléfono. |

El `.youtube.txt` que arma el pipeline ya trae las secciones `TÍTULO` / `DESCRIPCIÓN` / `TAGS`. Si el txt es texto plano, todo se usa como descripción y el título sale del nombre del archivo.

---

## 2. Subir UN video

```powershell
# 1) Probar (no sube nada, muestra título, canal y avisos)
& $PY $SK --channel fitlesuy "$OUT\arm-circles.mp4" --dry-run

# 2) Subir de verdad
& $PY $SK --channel fitlesuy "$OUT\arm-circles.mp4"
```

> **Después de subir un video largo (Daniela): vincularlo con su corto** (§ 6 quinquies): link en la descripción + *Vídeo relacionado*, y registrar en `BITACORA-VINCULOS.md`. Si el corto todavía no está subido, queda «pendiente» y se completa cuando se suba el corto.

## 3. Subir una CARPETA entera

Toma todos los `.mp4` de la carpeta. Las subcarpetas no entran, así que `subidos/` queda afuera.

```powershell
& $PY $SK --channel fitlesuy $OUT --dry-run
& $PY $SK --channel fitlesuy $OUT
```

> **Cuota:** alcanza para unos **6 videos por día** (10.000 unidades, y cada subida usa unas 1600). Si se acaba, el script frena y lista los pendientes. Al otro día corrés el mismo comando y saltea los que ya subió.

---

## 4. Parámetros

| Parámetro | Qué hace | Por defecto |
|---|---|---|
| `<ruta>` | Un `.mp4` o una carpeta. | — |
| `--channel <alias>` | Canal destino: `cripto`, `fitlesuy` o `kia`. | — (obligatorio para subir) |
| `--dry-run` | Muestra lo que subiría, **sin subir**. Usalo siempre primero. | apagado |
| `--privacy private\|unlisted\|public` | Visibilidad del video. | `public` |
| `--thumbnail <imagen>` | Fuerza una miniatura puntual. Solo sirve si subís **un** video. | busca `<video>.miniatura.png` |
| `--no-thumbnail` | No manda la miniatura por la API, porque igual no queda. Se carga en Studio (ver 6 bis). El archivo se mueve igual. | apagado |
| `--category <id>` | Categoría de YouTube (27 = Educación, 17 = Deportes, 15 = Mascotas, 22 = Personas y blogs). | la del canal (fitlesuy = 17) |
| `--force` | Sube aunque el video ya figure en `uploads_log.csv`. Sirve para resubir. | apagado |
| `--no-move` | No mueve los archivos a `subidos/` después de subir. | los mueve |
| `--channels` | Lista los canales configurados. | — |
| `--auth <alias>` | Autoriza o re-autoriza un canal. Abre el navegador. | — |

---

## 5. Ejemplos útiles

```powershell
# Ver qué canales hay y cuál está autorizado
& $PY $SK --channels

# Subir como "no listado" para revisarlo antes de hacerlo público
& $PY $SK --channel fitlesuy "$OUT\air-squat.mp4" --privacy unlisted

# Subir privado
& $PY $SK --channel fitlesuy "$OUT\air-squat.mp4" --privacy private

# Usar otra miniatura
& $PY $SK --channel fitlesuy "$OUT\arm-circles.mp4" --thumbnail "C:\ruta\otra-miniatura.png"

# Resubir un video que ya está en el log (por ejemplo, después de corregirlo)
& $PY $SK --channel fitlesuy "$OUT\subidos\arm-circles.mp4" --force

# Subir y dejar los archivos donde están
& $PY $SK --channel fitlesuy "$OUT\arm-circles.mp4" --no-move

# Probar toda la carpeta como no listados
& $PY $SK --channel fitlesuy $OUT --privacy unlisted --dry-run
```

### Los mismos ejemplos, con las rutas completas (sin variables)

Sirven para copiar y pegar directo en PowerShell, sin preparar nada antes:

```powershell
# Ver qué canales hay y cuál está autorizado
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channels

# Subir como "no listado" para revisarlo antes de hacerlo público
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida\air-squat.mp4" --privacy unlisted

# Subir privado
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida\air-squat.mp4" --privacy private

# Usar otra miniatura
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida\arm-circles.mp4" --thumbnail "C:\ruta\otra-miniatura.png"

# Resubir un video que ya está en el log (por ejemplo, después de corregirlo)
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida\subidos\arm-circles.mp4" --force

# Subir y dejar los archivos donde están
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida\arm-circles.mp4" --no-move

# Probar toda la carpeta como no listados
& "C:\Users\nesto\.claude\skills\youtube-upload\.venv\Scripts\python.exe" "C:\Users\nesto\.claude\skills\youtube-upload\upload.py" --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\salida" --privacy unlisted --dry-run
```

---

## 6. Qué pasa después de subir

- Imprime el link `https://youtu.be/<ID>`.
- Lo anota en `C:\Users\nesto\.claude\skills\youtube-upload\uploads_log.csv`.
- Mueve el `.mp4`, el `.txt` y la miniatura a `salida\subidos\`, salvo que uses `--no-move`.
- Siempre marca el video como "no es para niños".
- **Falta un paso: vincular con el corto** (§ 6 quinquies), tanto en videos de `salida` como en los largos 16:9 (6 ter).

---

## 6 bis. Flujo recomendado: privado → miniatura en Studio → público

La miniatura **no queda puesta por la API**: el script dice `✓ Miniatura`, pero en Studio el recuadro sigue vacío. Pasa sobre todo con videos verticales (YouTube los toma como Shorts). Por eso conviene hacerlo así (comprobado con `lat-pulldown` el 2026-10-22 → <https://youtu.be/M1nW1T1S_Ks>):

1. **Subir privado y sin miniatura:**
   ```powershell
   & $PY $SK --channel fitlesuy "$OUT\lat-pulldown.mp4" --privacy private --no-thumbnail
   ```
   La miniatura igual se mueve a `salida\subidos\`.
2. **Abrir el video en Studio:** `https://studio.youtube.com/video/<ID>/edit`. No hace falta esperar a que termine de procesar.
3. **Miniatura:** en *Detalles* → *Miniatura* → **Subir archivo** → elegir `salida\subidos\<video>.miniatura.png` → **Guardar**. Se tiene que ver en el panel de la izquierda.
4. **Visibilidad:** en el panel derecho, *Visibilidad* → **Público** → **Hecho** → **Guardar**. Queda bien cuando dice *Público* y el botón Guardar queda gris.
5. En `uploads_log.csv`, cambiar el estado de esa fila de `private` a `public`.

> Probado también con `multi-hip-machine` y `multi-press-machine` (2026-10-22): con `--no-thumbnail` y la miniatura
> cargada en Studio, las dos quedaron bien. Para varios videos, subí todos en privado primero y después hacé los pasos
> 2 a 4 de cada uno en la misma pestaña. Si el menú de *Visibilidad* no se abre al primer clic (pasa justo después de
> guardar la miniatura), volvé a hacer clic.

> Pedíselo a Claude así: *"subí lat-pulldown privado, ponele la miniatura con Chrome y pasalo a público"*. Claude hace los pasos 2 a 4 con la extensión Claude in Chrome. Para cargar el archivo usa `file_upload` sobre el input oculto `#file-loader`, sin hacer clic en el botón, porque así no se abre el selector de Windows.

## 6 ter. Videos largos (16:9)

Están en `videos-largos\salida` (no en `salida`) y la miniatura **sí queda puesta por la API** (no van como Shorts), así
que no hace falta `--no-thumbnail`. Probado el 2026-10-26 con `estiramientos-flexibilidad` (<https://youtu.be/wpKXHIQ3hCM>)
y `flexibilidad-cuerpo-completo` (<https://youtu.be/KlVTaJ-CIho>).

```powershell
& $PY $SK --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\videos-largos\salida" --privacy private --dry-run
& $PY $SK --channel fitlesuy "C:\DATOS\DESARROLLOS\Hyperframes\VidesoEjercicios\videos-largos\salida" --privacy private
```

Después: mirar la miniatura en Studio, pasar a **Público** (pasos 4 y 5 de 6 bis) y correr
`node plantilla/largo/make-largo.mjs --lista`. Detalle completo en `GENERAR_VIDEOS_LARGOS.md` §4.7.

> Si `--auth` abre otro navegador (Brave) en vez de Chrome: antes de correrlo, en la misma terminal,
> `$env:BROWSER = '"C:/Program Files/Google/Chrome/Application/chrome.exe" %s'`.

---

## 6 quater. Videos cortos (`<slug>.corto.mp4`) — por YouTube Studio con Chrome

Los cortos (ver `GENERAR_VIDEOS_CORTOS.md`) se suben **por grupos que pide el profe** (5, 10…), **sin el skill `youtube-upload`**: Claude los sube desde YouTube Studio con la extensión Claude in Chrome (sin API ni cuota). Probado el 2026-11-05 con `air-squat` (<https://youtu.be/qi2uWme2JYY>).

**Reglas fijas**

- Canal **FitLesUY**. Cada corto va a la lista de reproducción **«Videos cortos de ejercicios»** (ya existe; en Studio es `PLaxjIdaCJSz8`).
- Archivos (todos con el nombre del slug, sin prefijo):
  - `salida/<slug>.corto.mp4` — el video.
  - `salida/<slug>.corto.youtube.txt` — título, descripción y tags. Se generan con `node plantilla/corto-youtube.mjs <slug> …` (o `--todos`; ya están los 364).
  - Miniatura: **la misma del largo**, `<slug>.miniatura.png` (en `salida/` o en `salida/subidos/EnYoutube/`). No se mueve (es del largo).
- Título: `<Nombre> 🎬 Así se hace en segundos | <Categoría> #Shorts`.
- Visibilidad: se sube **privado**; pasa a público solo cuando el profe lo confirma.
- Siempre «No, no está creado para niños».

**Pasos por cada video (Claude los hace)**

1. Elegir el navegador (`select_browser`), abrir `https://studio.youtube.com` → **Crear → Subir vídeos**.
2. `file_upload` del `.corto.mp4` sobre el input de archivo (no se hace clic en «Seleccionar archivos»).
3. Título y descripción con JavaScript (los textbox son `contenteditable`; `form_input` no sirve):
   `#title-textarea #textbox` y `#description-textarea #textbox` → `focus()`, `execCommand('selectAll')`, `execCommand('insertText', false, texto)`.
4. Miniatura: `file_upload` de `<slug>.miniatura.png` sobre el input de la sección *Miniatura*.
5. *Listas* → **Seleccionar** → tildar «Videos cortos de ejercicios» → **Hecho**.
6. *Audiencia* → «No, no está creado para niños». *Mostrar más* → *Etiquetas*: escribir los tags separados por coma (con coma al final).
7. **Siguiente** ×3 → *Visibilidad* → **Privado** → **Guardar**.
8. Sacar el ID del video (en la lista `https://studio.youtube.com/playlist/PLaxjIdaCJSz8/videos` el link `/video/<ID>/edit`) y comprobar que figura en la lista y con la miniatura.
9. **Vincular con el largo** (§ 6 quinquies): si el largo está en el calendario, o se lo encuentra en Studio por título, la descripción ya sale con su link y se elige en *Vídeo relacionado*; si no, queda «pendiente».
10. **Registrar y mover** (mueve el `.corto.mp4` y el `.corto.youtube.txt` a `salida\subidos\EnYoutube\`, anota la fila en `cortos-subidos.csv` y regenera el CHECKLIST, columna **Corto subido**):

   ```powershell
   node plantilla/corto-subido.mjs <slug> <videoId> --vis=privado
   ```

Cuando el profe lo pasa a público: `node plantilla/corto-subido.mjs <slug> --vis=publico`.

**Trucos comprobados el 2026-11-05 (tanda de 5)**

- El diálogo de subida se abre directo con `https://studio.youtube.com/channel/UCn5-2weRP2H5zfqb1OlYkHg/videos/upload?d=ud` (esperar ~4 s antes de buscar el input de archivo).
- **Hashtags:** terminar la descripción con `#Shorts ` + salto de línea (con espacio y `
` al final). Si queda `#Shorts` pegado al final del texto, Studio abre las sugerencias y al hacer clic afuera lo cambia por `#shortsvideo`. No hacer clic en el diálogo mientras el popup está abierto.
- Tras marcar la lista y tocar *Hecho*, **esperar/mirar** que el diálogo no cambie de posición antes del próximo clic (un clic fuera de lugar abrió el reproductor en pantalla completa y cerró el diálogo: el video quedó como **borrador**). Un borrador se termina con *Editar borrador* → *Siguiente* ×3 → Privado → *Guardar*.
- Después de *Guardar* del diálogo, navegar a `/video/<ID>/edit` para el «Vídeo relacionado». En esa página el botón guardar se acciona por JS: `document.querySelector('#save').click()`; si aparece el aviso «Leave site?», es que falta guardar.
- En el selector de *Vídeo relacionado*, hacer **dos** clics en el buscador antes de escribir (si no, el texto no entra) y recién ahí buscar por título; el resultado se elige haciendo clic en la tarjeta.
- El selector solo ofrece videos **públicos o programados**: un corto **privado** no aparece en la lista, así que el **largo → corto no se puede hacer hasta que el corto sea público** (en el largo tampoco se agrega el link en la descripción antes, para no dejar un link muerto). Queda «pendiente» en la bitácora.

**Actualización 2026-11-06 (segunda tanda, ya en público)**

- Navegador de Studio: `select_browser` con el deviceId `a64d121a-d083-4bd7-bb7a-529d2c201274` (el otro Chrome; ambos entran al mismo canal).
- Los cortos se suben **directo en Público** (no privados). Después de *Siguiente* ×3 y elegir Público, **esperar ~25 s** a que terminen las comprobaciones y recién ahí *Publicar*; si sale «Aún estamos comprobando…», usar *Atrás*, esperar y repetir (no «Publicar de todas formas»).
- Etiquetas del corto: las mismas del largo (12, o las que tenga).
- **Largos con el texto pegado** (título plano «Running» y la descripción con los encabezados `TÍTULO / DESCRIPCIÓN / TAGS`, de subidas viejas): se arreglan solos desde su página de edición. Un script JS lee la descripción actual con `match(/TÍTULO\s*
(.+)
\s*DESCRIPCIÓN\s*
([\s\S]*?)
\s*TAGS\s*
(.+)/)`, pone como título la primera captura, como descripción `▶️ Mirá cómo se hace en segundos: https://youtu.be/<corto>` + la segunda (terminada en espacio + salto de línea), y las etiquetas se cargan a mano con `type` (separadas por coma). Antes de re-tipearlas hay que vaciar las que hubiera (botón *clear* del campo). **No** cargar las etiquetas con `execCommand`: parte las palabras.
- **Relacionado:** el selector del «Vídeo relacionado» solo ofrece videos públicos. Un largo **programado** (p. ej. Child's Pose, 22-11-2026) no aparece: se hace largo → corto ya, y corto → largo cuando el largo sea público (queda «pendiente» en `BITACORA-VINCULOS.md`).
- Búsqueda en ese selector: títulos con apóstrofe no matchean (buscar «Child», no «Child's Pose»); el corto y el largo se distinguen porque el corto lleva 🎬.

> Si el diálogo se cierra a medias, el video queda guardado como privado/borrador; se retoma desde Studio.

---

## 6 quinquies. Vincular el corto con el largo (y el largo con el corto)

Aplica **siempre**: al subir un corto y también al subir un video largo (el que explica Daniela; secciones 2, 3, 6 bis y 6 ter). Cada video apunta al otro de **dos maneras**:

1. **Link en la descripción:** `▶️ Explicación paso a paso con Daniela: https://youtu.be/<ID del largo>` (en el corto) y `▶️ Mirá cómo se hace en segundos: https://youtu.be/<ID del corto>` (en el largo).
2. **Vídeo relacionado:** en Studio → el video → *Detalles* → **Vídeo relacionado** → elegir el otro video (en el Short se muestra como enlace en el reproductor).

**Cómo se busca el otro video**

1. `node plantilla/vincular.mjs <slug> --buscar` → muestra el ID del largo si ya se conoce (`CALENDARIO-YOUTUBE.md` o `vinculos.csv`) y el del corto (`cortos-subidos.csv`).
2. Si no está: buscarlo en Studio (*Contenido*, filtro por título del ejercicio) y tomar el ID del link `/video/<ID>/edit`. Si no aparece, el otro video **todavía no está subido**: no se vincula, se registra «pendiente».
3. Si el otro video existe → editar el que se está subiendo (descripción con el link + *Vídeo relacionado*) **y también el otro** (agregarle el link en la descripción y su *Vídeo relacionado*). Así queda en los dos sentidos aunque se hayan subido en días distintos.
   **Excepción:** si el corto está **privado**, Studio no lo ofrece en el *Vídeo relacionado* del largo y el link en la descripción del largo quedaría muerto: se hace **corto → largo** ahora y **largo → corto** recién cuando el corto pase a público (queda «pendiente» en la bitácora).

**Contenido alterado por IA (siempre):** en cada video, corto o largo, en *Detalles* → *Mostrar configuración avanzada* → «Uso de IA» (¿contenido alterado o sintético?) marcar **Sí** y guardar. En el DOM es el radio `VIDEO_HAS_ALTERED_CONTENT_YES`. Aplica a todo lo que se suba o vincule (la voz es TTS e imagen generada).

**Registro:** cada vez, `node plantilla/vincular.mjs <slug> --largo=<ID> --corto=<ID> --largo-en-corto=si|pendiente --corto-en-largo=si|pendiente`. Escribe `vinculos.csv` y regenera **`BITACORA-VINCULOS.md`** (bitácora de videos vinculados). Los «pendiente» se retoman cuando se sube el que faltaba: buscar en la bitácora las filas con «pendiente».

> Los cortos generan su descripción con `node plantilla/corto-youtube.mjs <slug>`; si el largo ya se conoce, la línea del link sale sola (hoy 92 de 364 cortos tienen el ID del calendario). Si el largo se sube después, se agrega el link al editar el corto.

---

## 6 decies. Revisión de miniaturas, «para niños» e IA en todo el canal (2026-12-10/11)

Detalle, inventario y resultados en `youtube-revision/` (`REVISION-2026-12.md`).
- Inventario de Studio: 1075 videos; 332 con miniatura automática (`mq2.jpg`). Ninguno marcado como contenido para niños (Restricciones «—» en todos).
- Cargadas 99 miniaturas (todos los cortos + 38 largos del dataset) hasta el «Límite de miniaturas». Quedan los largos `no` de `largos-miniatura-pendiente.csv`.
- IA: 8 cortos sin marcar → «Sí». «No es para niños»: correcto en todos los revisados.
- Método: iframe `/video/<ID>/edit` + `DataTransfer` a `input#file-loader` + `#save`, con chequeo de `VIDEO_MADE_FOR_KIDS_NOT_MFK` y `VIDEO_HAS_ALTERED_CONTENT_YES`; progreso en `localStorage.THR`. **No cerrar la pestaña vieja en el mismo `browser_batch` que abre la nueva** (se pierde el grupo y la pestaña sigue sola en segundo plano, lenta).

**Duplicados (decisiones del 2026-12-11):**
- `barbell-low-hang-power-clean`: el duplicado programado `3PQEuBrQgUg` **se deja** repetido en YouTube a propósito (no borrar). El registrado sigue siendo `CdUD5-goqRs`.
- `cable-hammer-curl-with-rope`: duplicado privado `DbId9-hKhv0` **eliminado**; vale `Nx3NVIEH_cM`.
- `sandbag-carry`: corto duplicado `U6jA2xfkCQs` **eliminado**; queda solo `__Ujy19CiG0` (los dos enlazaban al largo `z2gWVwfJYvY`).
- 7 largos públicos viejos de octubre que también están programados en versión nueva (air-squat, band-triceps-pushdown, barbell-bicep-curl, barbell-muscle-snatch, alternating-single-arm-dumbbell-power-snatch, barbell-back-squat, wall-ball-shot): **se dejan por ahora**.

## 7. Problemas comunes

| Mensaje | Qué hacer |
|---|---|
| `El token … venció o fue revocado` | `& $PY $SK --auth fitlesuy`. Mientras la app esté en modo prueba, pasa cada 7 días. |
| El video quedó **privado** aunque pediste público | El proyecto de Google todavía no tiene la auditoría. Cambialo a mano con el link de YouTube Studio que imprime el script. |
| No se pudo poner la miniatura (403) | Verificá el canal por teléfono en <https://www.youtube.com/verify>. |
| Dice `✓ Miniatura` pero en Studio no aparece | La API no la deja puesta. Cargala a mano en Studio (sección 6 bis). |
| `quotaExceeded` / `uploadLimitExceeded` | Esperá al otro día. La cuota se renueva alrededor de las 4 o 5 de la mañana (hora de Uruguay/Argentina). |
| `{{marcador}}` sin reemplazar | Hay que corregir el `.youtube.txt`. Ese video no se sube. |
| "Ya figura en el log" | Ya lo subiste. Si querés resubirlo, usá `--force`. |

---

## 6 sexies. Subida masiva de cortos (2026-11-18): sin miniatura tras el tope + seguimiento

- YouTube deja ~10 miniaturas propias por día: los primeros 10 cortos del día llevan miniatura; el resto **se sube sin miniatura** (se pone otro día en Studio).
- Seguimiento en `cortos-subidos.csv` (columna **miniatura** `si|no`; `corto-subido.mjs <slug> <id> --vis=publico --mini=si|no`; `--mini=si` solo, para marcarla cuando se cargue después) y `vinculos.csv`. El CHECKLIST tiene las columnas **Corto miniatura** y **Corto vinculado** (✅ / ⚠️ parcial / ⬜). Con `NOCHK=1` no regenera el CHECKLIST en cada corto (se regenera una vez al final).
- Cortos sin miniatura pendiente: `grep ";no$" cortos-subidos.csv`.
- Studio acepta *Publicar* mientras sigue «Procesando en HD»; no hace falta esperar a «Comprobaciones completadas».
- Revisar siempre que la lista «Videos cortos de ejercicios» quedó puesta (a veces el selector no abre y queda «Seleccionar»): se corrige en `/video/<ID>/edit`.

---

## 6 septies. Cargar miniaturas a cortos ya subidos + vincular con el largo (2026-11-22)

Pendientes: `awk -F';' '$6=="no"{print $1}' cortos-subidos.csv` (la miniatura puede estar en `salida/`, `salida/subidos/EnYoutube/`, `EnTikTok/` o `EnTikTok/viejos/`: `find salida -name "<slug>.miniatura.png"`).

**Por corto (2 llamadas):**
1. `browser_batch`: *navigate* `https://studio.youtube.com/video/<ID corto>/edit` → *wait* 5 → *find* «hidden file input» (ref ~`ref_239`).
2. `file_upload` de la miniatura sobre ese ref. Luego, en el siguiente batch, JS de guardado: esperar a que `#save` se habilite, `click()` y esperar a que vuelva a quedar deshabilitado (si se navega antes, sale «Leave site?»). Detectar el aviso «Límite…» en `document.body.innerText`.
3. Registrar: `NOCHK=1 node plantilla/corto-subido.mjs <slug> --vis=publico --mini=si` (**siempre con `--vis`**, si no pisa la visibilidad con «privado»). Al final correr una vez sin `NOCHK` para regenerar el CHECKLIST.

**Vincular (si `vinculos.csv`/calendario tiene ID de largo):**
- Corto: la descripción ya suele traer el link al largo. El *Vídeo relacionado* solo ofrece largos **públicos**; si el largo está **programado** no aparece («No hay resultados») → queda `largo_en_corto=pendiente`.
- Largo (programado también se puede editar por `/video/<ID largo>/edit`): agregar al inicio de la descripción `▶️ Mirá cómo se hace en segundos: https://youtu.be/<ID corto>` (JS: selección al inicio de `#description-textarea #textbox` + `execCommand('insertText')`), y *Vídeo relacionado* → buscar el título del corto (ej. «Bar Muscle-Up», no «Bar Muscle») → clic en la tarjeta con 🎬 → guardar. Es **largo → corto** y se puede hacer ya.
- Registrar: `node plantilla/vincular.mjs <slug> --largo=… --corto=… --largo-en-corto=pendiente --corto-en-largo=si --nota="…"`.
- Hechos hoy: `bar-muscle-up` y `barbell-inverted-row` (largo → corto listo; corto → largo pendiente hasta que el largo sea público).

**Notas:** `screenshot` en Studio a veces se cuelga tras interactuar (cerrar la pestaña y abrir otra con `tabs_context_mcp`). Hoy se cargaron 18+ miniaturas seguidas sin tocar el tope diario. El campo «Uso de IA» no se verificó en estas ediciones.

**Vincular solo con JavaScript (probado 2026-11-23, 12 pares):** el selector de *Vídeo relacionado* se abre desde JS: `document.querySelector('#linked-video-editor-link')` → clic en su `ytcp-dropdown-trigger`, esperar ~3 s, en `[aria-label="Elegir un vídeo específico"]` hacer `input.click()` dos veces (con 400 ms entre ellos), `focus()`, `execCommand('insertText', false, <nombre>)` y Enter sintético (`KeyboardEvent` keyCode 13), esperar ~3,5 s y hacer clic en la hoja de texto del resultado que **empieza con el título buscado** (largo: sin 🎬; corto: con 🎬). Después insertar la línea del link al inicio de `#description-textarea #textbox` (si no está el ID) y guardar con `#save` (esperar a que se habilite y vuelva a deshabilitarse). Una página por llamada; si dice «no card» sin resultados, repetir con esperas más largas.

---

## 6 octies. Miniaturas masivas de largos + estado real en Studio (2026-12-04)

**Registro:** `largos-miniatura-pendiente.csv` (`slug;id_largo;fecha_programada;hora;miniatura`). Pendientes: `grep ";no$" largos-miniatura-pendiente.csv`.

**Tanda del 2026-12-04:** se cargaron las miniaturas hasta el aviso «Límite de miniaturas» (95 confirmadas por el script + las que dieron `timeout` pero sí guardaron). Verificado todo el canal después: **191 con miniatura (`si`) y 165 pendientes (`no`)** de 356 filas. Los 9 largos más viejos (running, rowing, assault-bike…), que no salen en la lista, se comprobaron uno por uno y la tienen. Se agregaron al CSV `cat-cow`, `child-s-pose` y `seated-forward-fold`, que no figuraban y no tienen miniatura. `barbell-hang-muscle-clean-and-press` y `hollow-hold-pass` figuraban `si` pero no la tenían: vueltos a `no`.

**Método de carga (Chrome, sin `file_upload`)**
1. Servidor local con CORS en la raíz del proyecto, puerto 8767 (sirve `salida/<slug>.miniatura.png`).
2. En una página de `studio.youtube.com`, pegar con `javascript_tool` el script (no hay `eval`): por cada video abre un iframe oculto `/video/<ID>/edit`, asigna el PNG a `input#file-loader` con `DataTransfer`, pulsa `#save` y busca «Límite de miniaturas». 2 en paralelo; resultados en `localStorage.THR`.
3. **Pestaña nueva cada ~35 videos** (la pestaña se cuelga). No navegar y cerrar la anterior en el mismo `browser_batch`: se pierde el grupo de pestañas.
4. Con `limit`, parar y retomar a las ~24 h. El tope de este día fue ~100.

**Cómo saber qué videos tienen miniatura propia (solo lectura, no gasta cupo)**
- Lista *Contenido → Shorts* (`/channel/UCn5-2weRP2H5zfqb1OlYkHg/videos/short`), recorriendo las páginas con `#navigate-after`: la imagen de la fila termina en **`mqdefault.jpg` = miniatura propia** y en **`mq2.jpg` = fotograma automático**. Los 16:9 están en *Contenido → Vídeos*.
- En la página de edición: `ytcp-video-thumbnail-editor .ytcpThumbnailUploaderHostSelected` existe solo si hay miniatura propia.
- Usar esto para confirmar la carga: un `timeout` del script no significa que haya fallado, y un `ok` conviene verificarlo así.

**Tanda del 2026-12-06 (26 largos): 26/26 cargadas, sin tocar el tope.** Slugs: cable-one-arm-straight-back-high-row, cable-overhead-triceps-extension, cable-pull-through, child-s-pose, seated-forward-fold, barbell-back-squat, wall-ball-shot, alternating-single-arm-dumbbell-power-snatch, cat-cow, barbell-muscle-snatch, band-triceps-pushdown, barbell-bicep-curl, supinated-band-pull-apart, alternating-heel-touches, 90-90-hip-internal-rotation-lift-off, wall-shoulder-external-rotation, alternating-spiderman-stretch, hollow-hold-pass, shoulder-press, single-leg-v-up, snatch, snatch-with-pause-at-knee, split-squat-calf-raise, dumbbell-front-rack-lunge, nordic-hamstring-curl, barbell-hang-muscle-clean-and-press. CSV: **217 `si` / 139 `no`**.
- **Trampa de cuenta:** si Studio dice «¡Vaya! No tienes permiso…», el Chrome está en otro canal (apareció Criptoles). Abrir `https://www.youtube.com/channel_switcher`, elegir **FitLesUY** y volver a Studio. Chrome = deviceId `a64d121a-…`.
- **Trampa de `timeout`:** con 2 iframes en paralelo 12 de 26 dieron `timeout` y **no habían guardado** (verificado: `ytcpThumbnailUploaderHostSelected` ausente), aunque el 12-04 sí guardaban. No era el tope (sin aviso, y el reintento guardó). Reintentar **de a uno**, con 5 s antes de `#save` y hasta 45 s de espera; confirmar que `#save` queda deshabilitado **y** aparece `ytcpThumbnailUploaderHostSelected`. La pestaña se cuelga al esperar >40 s en un `javascript_tool`: usar esperas de ≤40 s y leer `localStorage`.

## 6 nonies. Largos del dataset por Studio (2026-12-09): 101/108 programados, tope diario

Largos del dataset (barbell-*, cable-*, hands-bike, alternate-lateral-pulldown…) subidos **por Studio con Chrome** (no por API), privados → programados a **4/día (08/12/16/20)** desde el **9 mar 2027 12:00**, **sin miniatura propia** (quedan `no` en `largos-miniatura-pendiente.csv`), con *contenido alterado/sintético = Sí* y *no es para niños*.

- **Hechos:** 101 (n 443–543 en `programacion-largos-subidos.csv`), del 9 mar 2027 12:00 al **3 abr 2027 12:00**. Cada uno quedó también en `vinculos.csv` (solo el largo; corto pendiente) y en `CALENDARIO-YOUTUBE.md` (tema «Largos del dataset»).
- **Tope:** al intentar el 102.º (`cable-incline-fly-on-stability-ball`) Studio mostró «Límite diario de subida alcanzado. Podrás subir más videos en 24 horas.» y **no se subió** (no quedó borrador visible). El tope llegó tras ~45 subidas ese día (más las de la víspera).
- **Faltan 7** (retomar con el tope renovado): `cable-incline-fly-on-stability-ball` (3 abr 16:00), `barbell-high-bar-squat` (3 abr 20:00), `cable-standing-reverse-grip-one-arm-overhead-tricep-extension` (4 abr 08:00), `cable-side-bend` (4 abr 12:00), `cable-side-bend-crunch-bosu-ball` (4 abr 16:00), `cable-pulldown-pro-lat-bar` (4 abr 20:00), `barbell-jump-squat` (5 abr 08:00). Antes de reintentar, buscar en Studio que no haya un borrador del primero.
- **Receta por video:** el plan (slug, título, descripción, tags, fecha, hora) va en `localStorage.PLAN` de studio.youtube.com; el `.mp4` se baja con `fetch` desde un servidor local con CORS (`127.0.0.1:8765`, sirve la raíz) y se entrega con `DataTransfer` al `input[type=file]`. Título/descripción con `execCommand('insertText')`; tags **tecleados** (con tildes y coma final); `#next-button` ×3; hora y fecha tecleadas en `#time-of-day-container input` y `ytcp-date-picker input`; `#done-button` y aceptar «Entendido».
- **Trampas:** Studio muestra la hora como «8:00» (no «08:00») al verificar. Un `browser_batch` muy largo corta la conexión con la extensión: separar el paso final (verificar fecha/hora, esperar fin de subida, `#done-button`) en otro `javascript_tool`. Al esperar el fin de la subida, mirar el pie del diálogo: el texto «Subiéndose» puede quedar en otra parte del diálogo aunque la subida ya terminó. Las subidas se fueron poniendo más lentas a lo largo del día (hasta ~1–2 min por video).

**Retomado el 2026-12-10: 28/28 programados, sin tocar el tope.** Los 7 que faltaban (3 abr 16:00 → 5 abr 08:00) y 21 fichas nuevas de barra (`barbell-press-sit-up` … `barbell-pendlay-row`, 5 abr 12:00 → **10 abr 2027 12:00**); n 544–571 en `programacion-largos-subidos.csv`. Siguiente franja libre: **10 abr 2027 16:00**.
- Funciones en `localStorage` de Studio: `S1(N)` (archivo, título, descripción, no para niños, IA = Sí), etiquetas tecleadas (clic en el campo a (650,400) de la captura), `S2(N)` (Siguiente ×3 + Programar), `S3(N)` (abre el calendario), fecha y hora tecleadas, y `FIN(N)` en otro `javascript_tool` (devuelve `N=<ID> slug Eok`). Cada `eval(localStorage.X)` va en su propio `javascript_tool` (dos en la misma expresión chocan con Trusted Types).
- Comprobar después del tecleo que hay chips: `document.querySelector('ytcp-uploads-dialog').querySelectorAll('ytcp-chip').length`. A veces la sección *Mostrar más* no queda abierta y el clic cae en otro lado: volver a *Detalles*, abrir `#toggle-button` y teclear de nuevo.
- Copiar el ID desde la salida de `FIN` (no escribirlo a mano). Verificación final: los IDs están en *Contenido → Shorts* como «Programado».

**2026-12-12:** 100 miniaturas más de la revisión (200/329; tope tras 100, **quedan 129**, ver `youtube-revision/`) y **20 largos del dataset** programados (n 572–591, 10 abr 16:00 → **15 abr 2027 12:00**, sin miniatura). Siguiente franja libre: **15 abr 2027 16:00**. Etiquetas: enfocar `#tags-container input` por JS (el clic por coordenadas falló una vez). Si `FIN` devuelve el ID vacío, tomarlo del enlace `youtube.com/shorts/…` del diálogo final.

**2026-12-14:** **100 miniaturas más** de largos del dataset (tope tras 100: el 101.º, `lever-seated-good-morning`, dio «Límite de miniaturas»). Lista armada desde las filas `no` de `largos-miniatura-pendiente.csv` (149: los 129 de la revisión + los 20 del 12-dic) → `youtube-revision/thl.json`; resultados en `youtube-revision/thr2.json` (todos `ok`, no-para-niños ok) y volcados a `thr.json`, el CSV y `REVISION-2026-12.md` (revisión 300/329). **Quedan 49** (`grep ";no$" largos-miniatura-pendiente.csv`), desde `lever-seated-good-morning`: retomar desde ~07:40 (hora local) del 15-dic.
- Procesador: el mismo de 6 octies, de a uno, con chequeo previo de `ytcpThumbnailUploaderHostSelected` (si ya la tiene, `ya`, no gasta cupo). Studio no permite `eval` (CSP): hay que pegar la función entera en cada pestaña. Para «pestaña nueva» **navegar la misma pestaña** a `studio.youtube.com` (crear una y cerrar la otra hizo perder el grupo de la extensión). Esperas de ≤38 s por llamada.

## 6 undecies. 2026-12-15: largos al día, todas las miniaturas de largos, cortos del dataset (84/325)

- **Miniaturas de largos: 0 pendientes.** Las 49 que quedaban + las de los 15 largos nuevos (`thr3.json`, `thr4.json`, `thr5.json` en `youtube-revision/`). `largos-miniatura-pendiente.csv` sin filas `no`.
- **15 largos programados** (n 592–606, 15 abr 16:00 → **19 abr 2027 08:00**): las 10 fichas de barra del 12-dic, `olympic-barbell-triceps-extension`, `snatch-pull`, `squat-jerk` (Chatterbox, voz verificada), `barbell-zercher-squat`, `finger-curls`. Siguiente franja libre: **19 abr 2027 12:00**.
- **Retenidos por voz dudosa (Whisper «⚠ VOZ»), no subidos:** `floor-fly-with-barbell`, `frankenstein-squat`, `kneeling-jump-squat`, `landmine-180`, `landmine-lateral-raise`, `lever-bent-over-row`, `lever-one-arm-bent-over-row`, `olympic-barbell-hammer-curl` (renderizados hoy, voz Piper; ver `videos/<slug>/voz-dudosas.txt`). El profe escucha y decide. **Actualización 2026-12-22:** rehechos con Chatterbox y aprobados por el dueño, junto con los otros 4 retenidos (lista en `README.md` §9): se pueden subir.
- **Render:** `npx hyperframes` dio ETARGET (0.10.44): renderizar con `HF_PKG=hyperframes@0.8.171`.
- **Cortos del dataset:** plan en `youtube-revision/plan-cortos.json` (325, orden alfabético). Subidos públicos **0–84** salvo el **9 `barbell-clean-and-press`** (revisar que no haya quedado un borrador suyo antes de subirlo) y el **85 `cable-floor-seated-wide-grip-row`**, que chocó con «Límite diario de subida alcanzado» (~100 subidas en el día: 15 largos + 84 cortos). Retomar desde 85 (y el 9). Resultados en `youtube-revision/rc.json`; miniatura en 37 de ellos (`rcm.json`, hasta el tope de miniaturas); los otros 47 quedan `no` en `cortos-subidos.csv`. Vinculación: el corto lleva el link al largo en la descripción; *Vídeo relacionado* y largo→corto quedan `pendiente` (los largos están programados).
- Se regeneraron 20 `.corto.youtube.txt` que no tenían el link al largo (`node plantilla/corto-youtube.mjs <slugs>`).

**Método (todo JS en Studio, sin coordenadas):**
- Servidor local `srv.py` (127.0.0.1:8767, CORS, `POST /save/<x>.json` → `youtube-revision/`, y **`GET /sleep/<ms>`**). La espera de los scripts se hace con `fetch('/sleep/ms')`, porque Chrome congela `setTimeout` en pestañas no visibles (Worker no se puede: Trusted Types).
- Abrir el diálogo: botón «Crear» (`ytcp-button` con texto «Crear») → ítem «Subir vídeos». Etiquetas sin teclear: por etiqueta `execCommand('insertText', tag)` + `KeyboardEvent('keydown', Enter)` sobre `#tags-container input`. Lista: `ytcp-video-metadata-playlists ytcp-dropdown-trigger` → `ytcp-playlist-dialog label` «Videos cortos de ejercicios» → «Hecho» (reintentar: a veces el selector no carga).
- **Studio solo avanza mientras la pestaña se dibuja**: un bucle suelto en segundo plano se queda en «Publicar de todas formas». Funciona manejándolo con llamadas: por corto `A(N)` (abrir + archivo + título/desc + lista + no niños + IA + etiquetas) y `B(N)` (Siguiente×3, Público, Publicar, «Publicar de todas formas», espera «publicado/procesando»), **2 cortos por `browser_batch`** (con 3–4 se corta la conexión, aunque el lote sigue corriendo en Chrome: verificar antes de repetir).
- Tras ~2 h la pestaña se cuelga: abrir otra y volver a pegar las funciones. Cerrar pestañas del grupo puede borrar el grupo entero.

## 6 duodecies. 2026-12-16: auditoría de cortos y funciones guardadas

- **Funciones de Studio guardadas** en `youtube-revision/studio-cortos.js` (A/B para subir, FILL/PUBL para terminar un
  borrador, CHK1 para auditar). Se pegan enteras con `javascript_tool` (Studio no deja `eval`). Servidor: `srv.py` en
  127.0.0.1:8767 (copiarlo de un scratchpad anterior; sirve la raíz, `/sleep/<ms>` y `POST /save/<x>.json`).
- **Lista de reproducción:** el checkbox de «Videos cortos de ejercicios» se busca por
  `ytcp-playlist-dialog ytcp-checkbox-lit[test-id^="PLaxjIdaCJSz8"]` y se cierra con `ytcp-button.done-button`
  (buscar el label por texto falla: el diálogo a veces no está dibujado).
- **Tope de subida = ventana móvil de 24 h** (~100 subidas). Si ayer se llegó al tope a la tarde, hoy recién se libera a
  esa misma hora. Studio deja elegir el archivo y completar todo, y recién muestra «Límite diario de subida alcanzado» en
  el pie del diálogo: `A()` lo detecta y no publica; cerrar con la X (no queda borrador).
- **Tope de miniaturas** igual (24 h móviles). El aviso «Límite de miniaturas personalizadas diarias superado» es un
  popup aparte (no dentro del diálogo de subida).
- **Trampa encontrada en la auditoría:** el registro de un `PUB` no garantiza que el corto esté publicado. 2 cortos del
  15-dic (`barbell-rack-pull` `b39wF3_8g2U`, `barbell-standing-rocking-leg-calf-raise` `V3t1giw-dgM`) habían quedado
  como **borrador** con el título del archivo y sin descripción; se completaron y publicaron el 16-dic. Y
  `barbell-clean-and-press` (`sYJ8y7ekT9E`), que se creía colgado, sí estaba público: registrado.
- **Cómo auditar** (solo lectura): inventario de *Contenido → Shorts* recorriendo páginas (id, título, visibilidad,
  `mqdefault`/`mq2`) → `youtube-revision/inv-shorts-1216.json`; los borradores no tienen link `/video/` en la fila (se
  buscan filtrando por título «corto»). Lista: `studio.youtube.com/playlist/PLaxjIdaCJSz8/videos` → `plids.json`.
  Detalle por video con `CHK1` → `chk-res.json`.
- Resultado 16-dic: 466 cortos registrados = todos públicos y con 🎬; 3 no estaban en la lista (agregados:
  `back-extension-45` y los 2 borradores). Los 86 del 15/16-dic: IA = Sí, no para niños, etiquetas, link al largo y a
  la app, todo bien. Miniatura: el CSV coincide con Studio (50 cortos `no`).
- **Borrador duplicado borrado (16-dic, con OK del dueño):** `84yVlr1bLdY` («cable cross over revers fly corto»); el corto bueno es `SenDfQfKosE`. Studio queda con 0 borradores en Shorts.
- `vinculos.csv` tenía una fila rota (slug vacío, del 15-dic) de `cable-alternate-shoulder-press`: corregida.

**Subida del 16-dic (cierre):**
- El cupo volvió a las **19:15** (el tope de ayer había llegado a las ~20:06; entre las 15:25 y las 19:10 todo intento dio
  «Límite diario»). De 19:15 a 20:00: **cortos 86–186 públicos** (101) + el largo nuevo `standing-behind-neck-press`
  (`6rwglEqTDkw`, programado **19 abr 2027 12:00**, n 607; siguiente franja libre **19 abr 2027 16:00**). El 187
  (`cable-standing-rear-delt-row-with-rope`) chocó con el tope: **retomar desde el 187** (quedan 138, 187–324), mañana
  desde ~20:00.
- Largo con fecha programada: en el paso *Visibilidad* abrir `#second-container-expand-button`; la fecha y la hora hay
  que **teclearlas** (triple clic en el campo + `type` + Enter): `execCommand` no las toma.
- Auditoría de los 102 cortos del día con `CHK1` (`chk-res2.json`): todos públicos, en la lista, IA = Sí, no para niños,
  etiquetas, link al largo y a la app.
- **Miniaturas** (iframe de 6 octies, de a uno, `thl6.json` → `thr6.json`): 98 cargadas desde las ~20:35 (97 cortos +
  el largo nuevo) hasta «Límite de miniaturas» (el 99.º, `cable-pulldown-bicep-curl`). Quedan **54 cortos `no`**
  (`awk -F';' '$6=="no"' cortos-subidos.csv`). Lanzar el bucle «suelto» (sin esperar la llamada) dio `timeout` sin
  guardar: hacerlo con llamadas de ~22 s (2 por llamada, 4 llamadas por `browser_batch`) y recargar cada ~25.
- Total en `cortos-subidos.csv`: **565** (los 1220 del dataset no tienen todos corto: el plan es de 325).

**Subida del 17-dic:**
- El cupo volvió a las ~20:00. **Cortos 187–288 públicos** (102), hasta «Límite diario de subida» en el 289
  (`smith-front-squat-clean-grip`): **retomar desde el 289** (quedan 36, 289–324), mañana desde ~21:15.
- Miniaturas: 55 cargadas en la subida (187–241); en el 242 saltó el tope. Los cortos con miniatura `no` quedan en
  **100** (lista en `youtube-revision/thl7.json`). Con el tope activo, el iframe de 6 octies no muestra «Límite…»:
  sale un `alert` «No se ha podido guardar el vídeo» que **congela la pestaña** (anularlo: `iframe.contentWindow.alert = …`).
- Navegador: esta vez solo estaba conectado «Browser 1» (no el `a64d121a-…`); entra igual a FitLesUY.
- Trampas nuevas: `A()`+`B()` juntos en un solo `javascript_tool` pasan los 45 s del CDP (usar `A(N)` y luego
  `BC(N)` = `B` + `CP`, que reespera el diálogo «Se ha publicado»). 3 cortos por `browser_batch` corta la conexión
  (aunque termina en Chrome); 2 va bien. El 267 (`lever-unilateral-row`, `n4R34-aS5Rg`) devolvió ID vacío y había
  quedado **borrador**: se encontró con el buscador de Studio (la fila del borrador no tiene link; el ID sale de la
  imagen `/vi/<ID>/`) y se terminó con *Editar borrador* → `FILL(267)` + `PUBL()`.
- Auditoría `CHK1` de los 102 (`youtube-revision/chk-res3.json`): todos públicos, 🎬, IA = Sí, no para niños,
  etiquetas, link al largo y a la app. 8 dieron «sin lista» pero sí están en la lista (falso negativo: la sección
  aún no estaba dibujada); verificar en `studio.youtube.com/playlist/PLaxjIdaCJSz8/videos`.

**Subida del 18-dic (cortos terminados + 18 largos nuevos):**
- El cupo ya estaba libre a las ~19:45. **18 largos nuevos del dataset** (barra + banco, Chatterbox, voz verificada)
  programados **con miniatura** (n 608–625, 19 abr 16:00 → **23 abr 2027 20:00**; siguiente franja libre **24 abr 2027
  08:00**). Resultados en `youtube-revision/lr.json`, plan en `plan-up.json`. **No subidos por voz dudosa** (el profe
  tiene que escuchar `videos/<slug>/voz-dudosas.txt`): `barbell-decline-bench-press`, `barbell-decline-wide-grip-pullover`,
  `barbell-front-raise-and-pullover`, `barbell-glute-bridge-two-legs-on-bench` (y siguen retenidos los 8 del 15-dic).
- **Cortos 289–324 públicos: el plan de 325 cortos del dataset está terminado.** Miniatura en 289–322 salvo el 315; el
  323 dio «No se ha podido guardar el vídeo» (= tope de miniaturas) y quedó público sin miniatura. Cortos `no`: **103** (incluye 315, 323 y 324).
- Largo programado sin coordenadas (funciones en `youtube-revision/studio-largos.js`): `LA(N)` (= `A` sin lista) → `LB(N)` (Siguiente ×3, abre *Programar*, abre el
  calendario y deja **enfocado y seleccionado** el campo de fecha) → `type` fecha + Enter → **esperar 1 s** → `FT()`
  (enfoca la hora) → `type` hora + Enter → `LC(N)`, que comprueba fecha **y** el `value` del input de hora (el texto del
  bloque no lo incluye) antes de *Programar*. Sin la espera de 1 s la hora quedó en 0:00; un `CLS()` posterior cerró el
  diálogo y el largo quedó **borrador** (se terminó con *Editar borrador*). Todo en un `browser_batch` por largo.
- Después de *Programar* aparece «Aún estamos comprobando…» con **Entendido** y luego «Se está procesando el vídeo»
  (`ytcp-uploads-still-processing-dialog`): `CLS()` los cierra a los dos.
- Auditoría por iframe (`chk-res4.json`): el **315 `smith-standing-back-wrist-curl` (`_23qylUcQVg`) había quedado
  borrador** con el título del archivo aunque `B` dijo `PUB`; se completó y publicó. Auditar siempre. La pestaña se colgó
  tras ~45 iframes (esta vez a mitad de una llamada): navegar la misma pestaña con `force`.
- `vinculos.csv` tenía **CR sueltos** (`\r` sin `\n`) que partían filas al leerlo como CSV (`smith-decline-reverse-grip-press`,
  `twin-handle-parallel-grip-lat-pulldown`): se limpiaron. Si `vincular.mjs` o `make-informacion.mjs` muestran una fila
  con slug vacío, buscar `\r` sueltos.
- Documentos regenerados al cierre: `CHECKLIST.md`, `BITACORA-VINCULOS.md` (`vincular.mjs --md`), `informacion.html`
  (`make-informacion.mjs`), `videos-youtube-para-app.csv` y README §9 (estado al 18-dic).
