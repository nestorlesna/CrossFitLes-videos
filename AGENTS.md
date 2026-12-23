# AGENTS.md — instrucciones para cualquier herramienta (Claude Code, OpenCode, Codex, Cursor, Hermes…)

Antes de nada: **`README.md`** (mapa del proyecto, quién hace qué, reglas de trabajo en paralelo). Para producir:
`GENERAR_VIDEOS.md` (shorts verticales), `GENERAR_VIDEOS_LARGOS.md` (16:9), `plantilla/README.md` (formato de la ficha,
sección **Voz**) y `plantilla/BITACORA.md`. Idioma: español rioplatense con voseo.

Reglas que no se negocian:
- **No hacer `git commit` ni `git push`** salvo que el dueño lo pida.
- No editar a mano `videos/<slug>/index.html`, `CHECKLIST.md` ni `salida/*.youtube.txt`: se regeneran desde las fichas.
- No tocar `salida/subidos/`. Avisar antes de cualquier acción hacia afuera (publicar, borrar, enviar).

## Voz: Chatterbox clonando a Daniela (motor por defecto desde 2026-12-14)

El dueño aprobó Chatterbox el 2026-12-14, probado en un short (`tempo-push-up`) y en un largo 16:9 («Chatterbox es
mucho más nítido»). Vale para **todas** las herramientas y para shorts (`plantilla/make-exercise.mjs`) y largos
(`plantilla/largo/make-largo.mjs`).

**Regla del dueño (2026-12-14): los videos nuevos van sí o sí con Chatterbox; lo ya generado queda como está.**
- **Videos nuevos** (sin voz todavía): Chatterbox siempre. No usar `--motor piper` para un video nuevo.
- **Videos ya generados** (los ~722 de `videos/` y los 2 largos, todos con Piper): **no se regeneran** para cambiarles
  la voz, ni en tanda ni de a uno. Si hay que re-renderizar uno por otro motivo (imagen, texto de YouTube), el script
  detecta su `audio_engine_meta.json` con Piper y **conserva esa voz solo** («· voz: este video ya tiene su voz con
  Piper y la conserva»). No pasarle `--motor chatterbox` salvo que el dueño lo pida para ese video.
- El motor sale de `plantilla/voz.json` → `"motor": "chatterbox"`. No proponer otras voces; `--motor piper` en un video
  nuevo solo si Chatterbox no anda, y avisándole al dueño.

**Cómo generar un video nuevo (shorts):** ficha `ejercicios/<slug>.json` como siempre (`GENERAR_VIDEOS.md`) →
`nvidia-smi` (GPU libre) → `node plantilla/make-exercise.mjs <slug> --render` en segundo plano → leer el final de la
consola: «✓ voz verificada con Whisper» o «⚠ VOZ: …» (en ese caso decirle al dueño qué línea escuchar, está en
`videos/<slug>/voz-dudosas.txt`) y el aviso de duración si pasa de 52 s. Si `npx hyperframes` da ETARGET, repetir con
`HF_PKG=hyperframes@<versión del package.json de un video reciente>`.
- Chatterbox corre con **su propio Python**: `plantilla/voces-chatterbox/.venv/Scripts/python.exe` (torch 2.6 + CUDA,
  GPU Quadro P3000; no va a git). No usar el python del sistema para Chatterbox ni instalarle cosas a ese venv sin
  necesidad. Instalación en una PC nueva: `plantilla/README.md` → Voz.
- El nombre del ejercicio en la portada lo sigue diciendo **Kokoro `af_heart`** en inglés; el resto, Daniela.
- **Números con cifras en la ficha** (`3 series de 12`, `90°`, `3-1-3`, `8-12`): la voz los pasa a palabras sola
  (`numerosEnLetras()` de `plantilla/voz.mjs`). Ya no hace falta escribirlos con letras.
- **Pronunciación:** el `pronuncia` de la ficha se aplica sin los trucos de Piper (lo filtra `mapaChatterbox()`). Lo que
  necesite solo Chatterbox va en `plantilla/pronunciacion-chatterbox.json`. Cada entrada nueva se prueba con
  `node plantilla/make-exercise.mjs --pronunciacion <palabra> --como "grafía"` y **la escucha el dueño antes de publicar**.
- **Whisper controla siempre** la voz nueva y rehace lo que no se entiende (hasta 6 tomas). Lo dudoso queda en
  `voz-dudosas.txt`, con 🎧 en el CHECKLIST / LISTA y «⚠ VOZ: …» en la consola: **avisarle al dueño** qué escuchar.
  `--no-whisper` solo para pruebas, **nunca para publicar**.
- Habla ~15 % más lento que Piper: si `make-exercise` avisa que el video pasa su duración máxima (52 s; máquinas
  150 s), acortar los `vo`. Si una frase falla en 2–3 pasadas, reescribirla (`GUIA-PRONUNCIACION-VOZ.md` §12).
- **Tarda** (~10–15 s por línea): voz y render en segundo plano, **de a un video por vez** (una sola GPU; no lanzar
  varios `make-exercise` en paralelo), con la PC despierta. **La GPU (6 GB) la comparte VideosCripto**, que también
  usa Chatterbox: antes de lanzar voz, `nvidia-smi`; si ya hay un `chatterbox-tts.py` de otro proyecto corriendo,
  esperar a que termine (las dos juntas llenan la memoria y van ~50 veces más lento).
- El crédito de la voz en YouTube/TikTok (obligatorio, CC BY-SA 4.0) lo pone el script según el motor de **ese** video.
- Los videos ya hechos con Piper conservan su voz y su crédito de Piper (ver la regla de arriba).
- `videos-largos/LISTA.md`: los links de YouTube de los largos salían de un registro de subidas que ya no existe
  (`~/.claude/skills/youtube-upload/uploads_log.csv`); si `make-largo --lista` los borra, `git checkout` de la LISTA.
- Si `npx hyperframes` falla con ETARGET (versión «latest» que el registro no sirve), renderizar con
  `HF_PKG=hyperframes@<versión del package.json del video>`.

## Subir y programar a YouTube por Studio (Playwright / OpenCode)

- Guía: `SUBIR-A-YOUTUBE-OPENCODE.md` (sirve para OpenCode y Claude Code con Playwright MCP; para Claude in Chrome
  sigue valiendo `SUBIR-A-YOUTUBE.md` §6 quater y siguientes).
- Herramientas: `python plantilla/studio-server.py <slugs…>` (127.0.0.1:8765), `plantilla/studio-helpers.js`
  (inyectar en Studio) y `node plantilla/largo-programado.mjs` para registrar un largo programado.
- **Verificar siempre el canal FitLesUY** (`/channel/UCn5-2weRP2H5zfqb1OlYkHg/`); avisar al dueño antes de subir o
  programar. Registrar: cortos con `plantilla/corto-subido.mjs`, largos programados con `plantilla/largo-programado.mjs`.

