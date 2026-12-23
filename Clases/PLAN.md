# Clases — videos «seguí la clase» (follow-along) 16:9

Tercer formato horizontal, aparte de `videos-largos/`. Se replica una clase de YouTube **ejercicio por ejercicio, con
sus repeticiones y sus tiempos**, para hacerla en casa mirando una tablet. Sin relato: música tranquila, cronómetro,
pips y el nombre del ejercicio. Primera clase: `movilidad-dia5` (Djanko, «DAY 5 – Mobility», 10:36).
Análisis del original: `fuentes/movilidad-dia5/analisis.md`.

## 1. ¿Se puede repetir «tal cual»?

| Qué | ¿Igual al original? | Cómo |
|---|---|---|
| Orden y cantidad de ejercicios, lados, repeticiones | **Sí, exacto** | Tabla del análisis → ficha |
| Duración de cada espera (20″ / 40″) | **Sí, exacto** | Cuenta regresiva al segundo |
| Velocidad de cada repetición (ej. 6 perros en 60 s = 10 s c/u) | **Sí** (±0,5 s) | La animación del personaje se arma con la duración por repetición medida en el original; contador «3 / 10» sincronizado con cada repetición |
| Largo total de la clase | **Casi** (~10:30–11:30) | Las transiciones del original (5–20 s) pasan a ser **pausas con cronómetro**; las de 5 s quedan cortas para ver la miniatura del próximo, así que se propone un mínimo de 10 s |
| La imagen | **No** | No usamos imagen ni audio del original (regla del proyecto): lo hace **nuestro personaje animado**, de perfil, en el estilo de siempre |
| Movimientos que no se leen de perfil | Con ayuda | Rotaciones de columna acostado, 90/90 y aperturas torácicas: el personaje hace el gesto + **tarjeta «vista de frente / de arriba»** al lado |

Conclusión: **la clase sí se puede repetir con la misma secuencia, repeticiones, ritmo y esperas**; lo que cambia es
quién la hace (nuestro personaje, no una persona filmada) y que se agregan pausas visibles.

## 2. Cómo se ve (1920×1080, pensado para tablet)

**Durante el ejercicio**
- Personaje grande al centro-derecha (más grande que en los largos actuales: ocupa ~65 % del alto).
- Arriba a la izquierda: **nombre del ejercicio** grande + debajo **«10 REPETICIONES · LADO 1»** o **«40 SEGUNDOS»**.
- Arriba a la derecha: **cronómetro** (anillo + segundos que bajan) en las esperas, o **contador de repeticiones**
  grande («4 / 10») en los de repeticiones, que avanza con cada repetición del personaje.
- Abajo: franja con **1–2 consejos de técnica** en texto (sin voz), que rotan. Ej.: «Apretá el glúteo de la pierna de
  atrás para sentir el psoas».
- Barra de progreso de toda la clase con una marca por ejercicio + «EJERCICIO 5 DE 13».

**Durante la pausa**
- Fondo más oscuro, «DESCANSO» y **cronómetro grande** que baja.
- **Miniatura del próximo ejercicio** (el personaje en la pose más reconocible de ese ejercicio, cuadro animado en
  loop o imagen fija) con «A CONTINUACIÓN: PERRO ARRIBA → PERRO ABAJO · 6 REPETICIONES».
- Últimos 3 s: los números 3-2-1 grandes, en sincro con los pips.

**Portada (~8 s) y cierre (~8 s)**: título de la clase, lista de los 13 ejercicios, duración total.

## 3. Audio

| Capa | Qué | Detalle |
|---|---|---|
| Música | Tranquila, ambiente, en loop | No tenemos una relajante (`bgm-base.wav` es la de los shorts). Propuesta: **generarla localmente** (pad ambiente sintetizado con Python, sin derechos de terceros) o usar una pista **CC0** que elijas vos |
| Descanso | Sonido propio de la pausa | La música baja (ducking) y suena un **tic suave por segundo** o una campanita al empezar la pausa |
| Pips | 3 pips (1 por segundo) en −3, −2, −1 + un tono más largo en 0 | Generados con ffmpeg (seno 880 Hz / 1320 Hz) |
| Voz (opcional) | Solo el **nombre del próximo ejercicio** al empezar cada pausa: «Ahora: perro arriba y perro abajo, seis repeticiones» | Chatterbox / Daniela (regla del proyecto para videos nuevos), controlado con Whisper. ~13 frases cortas |

## 4. Piezas a construir

Reutiliza el personaje (`plantilla/runtime.js`), las poses probadas y las tarjetas de `plantilla/largo/largo-runtime.js`.
Nuevo, en `plantilla/clase/`:

1. `build-clase.mjs` — arma `index.html` 1920×1080 desde la ficha: bloques `ejercicio` / `pausa` con tiempos exactos.
2. `clase-runtime.js` — cronómetro, contador de repeticiones, pantalla de pausa con miniatura del próximo, 3-2-1,
   franja de consejos, barra de progreso.
3. `make-clase.mjs` — voz (si va) → música + pips + tics → composición → `hyperframes check` → hojas de cuadros →
   miniatura de YouTube → `youtube.txt` → render. Mismas opciones que `make-largo` (`--poses`, `--render`, …).
4. Miniaturas del próximo ejercicio: un snapshot por ejercicio sacado del laboratorio de poses (PNG), o un segundo
   personaje chico animado (se decide al probar; la imagen fija es más segura).
5. Tarjetas nuevas en `largo-runtime.js`: **90/90** (de frente) y **apertura torácica** (de frente).
6. Música relajante + sonidos en `plantilla/clase/sonidos/`.

```
Clases/
  PLAN.md                       este archivo
  fichas/<slug>.json            la clase: bloques con ejercicio, reps, segundos por rep, espera, pausa, consejos
  fuentes/<slug>/               analisis.md (+ _frames/ con fotogramas y el video bajado, no van a git)
  proyectos/<slug>/             proyecto HyperFrames generado
  salida/<slug>.mp4             video final + .miniatura.png + .youtube.txt
```

Ficha (borrador):
```jsonc
{ "slug": "movilidad-dia5", "name": "Movilidad · Día 5", "fuente": { "url": "…", "canal": "Djanko" },
  "pausaMin": 10, "musica": "ambiente", "vozProximo": true,
  "bloques": [
    { "nombre": "Estiramiento de psoas", "lado": 1, "espera": 20, "poses": ["LUNGE_LOW"], "consejos": ["…"] },
    { "pausa": 10 },
    { "nombre": "Aperturas torácicas", "lado": 1, "reps": 10, "segPorRep": 3.2,
      "rep": ["LUNGE_LOW", "LUNGE_TWIST"], "card": { "tipo": "toracica" }, "consejos": ["…"] },
    … ] }
```

## 5. Pasos de ejecución (clase 1)

1. **Afinar tiempos** (fotogramas cada 1 s en los cambios) y fijar `segPorRep` de cada ejercicio de repeticiones.
2. **Poses**: armar las 13 con poses ya probadas; laboratorio de poses → revisar hojas.
3. **Tarjetas** 90/90 y apertura torácica.
4. **Builder + runtime** de clase; probar con 2–3 bloques (cronómetro, contador, pausa, pips) antes de la clase entera.
5. **Audio**: música ambiente, tic de pausa, pips; voz del próximo ejercicio con Chatterbox (`nvidia-smi` antes;
   GPU compartida con VideosCripto).
6. Clase completa → `check` → hojas de cuadros → **revisión tuya**.
7. Render en segundo plano → `Clases/salida/movilidad-dia5.mp4` + miniatura + texto de YouTube.
8. Documentar el formato (`GENERAR_CLASES.md` en la raíz) para las clases siguientes: de ahí en más, cada clase
   nueva es análisis + ficha + render (sin construir nada nuevo salvo poses/tarjetas que falten).

Estimado: clase 1 lleva construir el formato (pasos 3–5 son lo más largo); las siguientes, mucho menos.

## 6. Decisiones del dueño (2026-12-19) — valen para las clases siguientes

1. **Pausas:** tal cual el original (las transiciones, con su duración real: 7–14 s).
2. **Música:** la generamos nosotros (`plantilla/clase/sonidos.py`, ambiente tranquilo en loop, sin derechos de terceros).
3. **Voz:** dice el nombre del ejercicio que sigue (inglés con Kokoro + castellano con Daniela/Chatterbox).
4. **Textos:** inglés grande y castellano más chico abajo (resalta el inglés).
5. **Destino:** YouTube, con miniatura y texto; **siempre con referencia a la clase original** (descripción, portada,
   cierre y `Clases/LISTA.md`).

El procedimiento para las próximas clases quedó en **`GENERAR_CLASES.md`** (raíz).

## 7. Clase original de esta primera clase

«CALISTHENICS Program for Beginners | DAY 5 - Mobility routine Follow Along», de **Djanko** —
https://www.youtube.com/watch?v=QIz0tvJTeAw (10:36). Ficha: `Clases/fichas/movilidad-dia5.json`.
