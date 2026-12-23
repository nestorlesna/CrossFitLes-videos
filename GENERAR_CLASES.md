# GENERAR_CLASES — clases «seguí la clase» (follow-along) 16:9 a partir de un video de YouTube

> **Para el modelo / agente que lee esto:** orden de trabajo para convertir una clase de YouTube (rutina para hacer
> en casa, con tiempos y repeticiones) en una **clase animada 16:9 para seguir desde una tablet**, con nuestro
> personaje, cronómetro, contador de repeticiones, pausas y pips. Es un formato aparte de los largos
> (`GENERAR_VIDEOS_LARGOS.md`): acá **no se explica** el ejercicio con voz; se **hace la clase** al mismo ritmo que el
> original. Leé también `plantilla/README.md` (poses, moves) y `plantilla/BITACORA.md`.
> Primera clase: `movilidad-dia5` (2026-12-19), de la clase de Djanko «DAY 5 – Mobility routine Follow Along».
> Después (2026-12-20), los días 1–4 del mismo programa: `tren-superior-dia1`, `tren-inferior-dia2`,
> `tren-superior-dia3` y `cuerpo-completo-dia4` (rutinas de fuerza por tiempo: 40 s de trabajo y 20 s de descanso).

## Cómo usarlo (para el usuario)

```
Seguí GENERAR_CLASES.md con esta clase: https://www.youtube.com/watch?v=XXXX
```

## 1. Decisiones del dueño (2026-12-19) — valen para todas las clases

1. **Tal cual el original:** mismo orden, mismos ejercicios, misma cantidad de repeticiones y de segundos, y **cada
   repetición al ritmo del original** (si hace 10 repeticiones en 35 s, el personaje hace cada una en 3,5 s).
   Los tiempos se miden **al segundo** en el video original.
2. **Pausas = las transiciones del original, con la misma duración** (aunque sean de 5–8 s). Durante la pausa se ve
   «REST · descanso», el cronómetro y la **miniatura del ejercicio que sigue** (esto no está en el original).
3. **Música relajante generada por nosotros** (`plantilla/clase/sonidos.py`, sin derechos de terceros). En la pausa
   suena un **tic suave por segundo**; cuando faltan 3 s, **3 pips (uno por segundo)** y un tono largo al arrancar.
   Al terminar cada ejercicio, una campana suave.
4. **Voz: solo el nombre del ejercicio que sigue**, al empezar la pausa: en **inglés con Kokoro** (`af_heart`, la
   misma voz de los nombres en los shorts) y después **en castellano con Daniela (Chatterbox)** si entra antes de los
   pips. Whisper controla el castellano. No hay relato.
5. **Textos de pantalla en castellano** (decisión del dueño, 2026-12-20). En inglés quedan solo el nombre de la
   clase en la portada y el de cada ejercicio (inglés grande, castellano abajo más chico), y los rótulos REPS / HOLD.
   Barra de arriba, «EJERCICIO n / N», «LADO n», «40 SEGUNDOS», «TÉCNICA» / «PREPARATE» con el consejo, «DESCANSO»,
   «A CONTINUACIÓN», la miniatura (salvo el nombre),
   «PRIMERO:», cantidad de ejercicios y minutos, «CLASE TERMINADA» y el cierre: solo castellano. En la ficha los
   consejos siguen con `en` y `es` (se muestra el `es`).
6. **Se suben a YouTube** con miniatura y texto (`Clases/salida/<slug>.youtube.txt`). **Siempre se cita la clase
   original** (título, canal y link) en la descripción de YouTube y en `Clases/LISTA.md`. En el video no se
   muestra (el dueño lo sacó de la portada y del cierre el 2026-12-20; `creditoVideo` de la ficha ya no se usa).
7. Nunca se usa imagen ni audio del original: el video bajado es solo para mirar y medir.

## 2. Dónde queda cada cosa

```
Clases/
  PLAN.md                   el plan y la factibilidad de la primera clase
  LISTA.md                  estado de todas las clases (autogenerado, con link al original)
  fichas/<slug>.json        la clase (lo único que se escribe a mano)
  fuentes/<slug>/           analisis.md (tabla con los tiempos del original) + _frames/ (video y fotogramas, NO van a git)
  proyectos/<slug>/         proyecto HyperFrames generado (index.html, plan.json, assets/ — no editar a mano)
  proyectos/_poselab/<slug>/  laboratorio de poses
  salida/<slug>.mp4 · .miniatura.png · .youtube.txt
plantilla/clase/
  build-clase.mjs           arma index.html 1920×1080 + plan.json (todos los tiempos) desde la ficha
  clase-runtime.js          cronómetros, contador de repeticiones, 3-2-1, tarjetas «vista de arriba», reloj de la clase
  styles-clase.css          layout para tablet
  make-clase.mjs            voz → miniaturas del próximo → index.html → audio → check → hojas → miniatura → youtube.txt → render
  sonidos.py                música ambiente (en loop, sonidos/ambiente.wav, se genera una vez) + tic, pip, go, campana → fondo.wav
  voz-en.py                 nombres en inglés con Kokoro
```

## 3. Procedimiento

### 3.1 Bajar el original y medir los tiempos

```bash
mkdir -p Clases/fuentes/<slug>/_frames && cd Clases/fuentes/<slug>/_frames
yt-dlp --skip-download --write-info-json -o src "<url>"
yt-dlp -S "res:360" -o "video.%(ext)s" "<url>"
# hojas cada 5 s (panorama) y cada 1 s alrededor de cada cambio de ejercicio
ffmpeg -i video.webm -vf "fps=1/5,scale=320:-1,drawtext=text='%{pts\:hms}':x=5:y=5:fontcolor=yellow:fontsize=18:box=1:boxcolor=black" f/%04d.jpg
ffmpeg -ss <s> -i video.webm -t 32 -vf "fps=1,scale=240:-1,drawtext=text='%{eif\:t+<s>\:d}':x=4:y=4:fontcolor=yellow:fontsize=22:box=1:boxcolor=black" w/%03d.jpg
```

En el original, el **ejercicio empieza cuando aparece su cartel / su cronómetro** y termina cuando desaparece; lo
del medio es la transición (= nuestra pausa). Escribí `fuentes/<slug>/analisis.md` con la tabla: segundo de inicio y
fin de cada ejercicio, repeticiones, segundos por repetición, lado, y si se ve de perfil (si no → tarjeta). Ver
`Clases/fuentes/movilidad-dia5/analisis.md`.

### 3.2 La ficha (`Clases/fichas/<slug>.json`)

```jsonc
{
  "slug", "name" (inglés), "nameEs" (barra de arriba), "titulo": { "en": ["LÍNEA 1", "LÍNEA 2"], "es" },
  "badge": "CLASE GUIADA · DÍA 5", "cierre": { "titulo": "¡MUY BIEN!", "es" }, "vozCierre": "Muy bien, terminaste la clase.",
  "fuente": { "url", "canal", "titulo", "duracion", "nota" },                                   // va a la descripción
  "revisado": false, "notas": "",
  "rig": { "x": 1410, "y": 848, "scale": 0.95 }, "initialPose": "KNEEL_TALL",
  "poses": { … },          // mismas coordenadas que shorts y largos; "X@L" = X espejada (lado 2), se arma sola
  "bloques": [ … ],        // ver abajo: la suma de las duraciones = el largo del original
  "miniatura": { "pose", "badge", "head": ["MOBILITY", "ROUTINE"], "es", "chip", "size", "zoom", "dx", "dy" },
  "youtube": { "titulo", "descripcion", "tags" }
}
```

**Bloques** (en orden; cada uno dura lo que dura en el original):

| tipo | campos |
|---|---|
| `portada` | `dur` (lo que dura la portada del original) |
| `pausa` | `dur` (la transición del original). El personaje hace la `entrada` del próximo ejercicio |
| `ejercicio` | `en`, `es`, `lado` (1/2, opcional), `dur` (s), `preview` (pose de la miniatura del próximo), `entrada` (`[[pose, s], …]`, cómo se acomoda; `[pose, s, "cut"]` = se esfuma y aparece), `consejos` (`[{en, es}]`, rotan), `voz` (`{en, es}`), `card` (opcional) |
| — espera | `moves`: `[{ "to", "at", "dur" }]` y `{ "loop": [A, B], "step": 3, "at": 0.5 }` (respiración hasta el final). El cronómetro cuenta `dur` |
| — por tiempo con movimiento | `ciclo`: `[[pose, fracción, ease?], …]` (suman 1) o `cicloAlt`: `[cicloA, cicloB]` (lados alternados) y `segCiclo` (s por ciclo, el ritmo del original). El anillo cuenta `dur` con el rótulo «TIME · seguí el ritmo» (flexiones, sentadillas, escaladores… de 40 s sin repeticiones contadas) |
| — repeticiones | `reps`, `rep`: `[[pose, fracción, valorTarjeta?], …]` (fracciones de **una** repetición, suman 1) o `repAlt`: `[repA, repB]` (lados alternados). Cada repetición dura `segPorRep` o, si no está, `(dur − entrada) / reps` → **el ritmo del original** |
| `cierre` | `dur`, `entrada` |

Ejercicios **encadenados** (en el original van uno detrás del otro, sin transición): dos bloques `ejercicio` seguidos;
los 3 pips suenan al final del primero y la `entrada` del segundo va al principio de su bloque.

**Tarjetas** «vista de arriba» (`card`): `{ "tipo": "torsion" | "9090", "desde": v0, "label": { "en", "es" } }`; el
valor de cada tramo de `rep` (tercer elemento) la mueve: `torsion` −1…1 = rodillas a un lado / al otro (acostado);
`9090` −1…1 = piernas de un lado / del otro. Para una nueva: dibujo en `BUILD` de `plantilla/clase/clase-runtime.js`.

**Voz** (`voz`): `en` = nombre en inglés (Kokoro); `es` = corto, con el lado o la cantidad: «Psoas, lado dos.»,
«Aperturas torácicas, 10 repeticiones.». En pausas de 5–8 s el castellano tiene que durar ≤ 2 s o no entra (la consola
avisa y va solo el inglés). Números con cifras: la voz los pasa a palabras.

**Textos:** nombres en inglés como en el original (Bebas, grandes) y en castellano abajo; consejos de 1 línea en
inglés (≤ ~75 caracteres) y su traducción.

### 3.3 Poses

```bash
node plantilla/clase/make-clase.mjs <slug> --poses            # todas → Clases/proyectos/_poselab/<slug>/snapshots/
node plantilla/clase/make-clase.mjs <slug> --poses A,B@L      # algunas
```

Copiá poses probadas de `Clases/fichas/*.json`, `videos-largos/fichas/*.json` y `ejercicios/*.json`. El escenario va
de x ≈ 880 a 1880 en pantalla: con el rig por defecto la figura tiene que quedar entre x ≈ −560 y +490 del rig
(el panel de la izquierda termina en x 870). **No usar poses de pie derechas** (se corta la cabeza): pasar por
`SQ_HALF` o por el piso.

### 3.3b Personaje 3D (desde 2026-12-19, el dueño lo prefiere al muñeco 2D)

**Clases nuevas: solo 3D.** Con `personaje3d` en la ficha, las poses 2D (`poses`) son opcionales (`"poses": {}`): el
builder toma los nombres del archivo 3D. Las clases de calistenia comparten **`Clases/fichas/calistenia.poses3d.js`**
(plancha, flexiones normales / diamante / abiertas / de rodillas, toques, escaladores, caminata en pica, plancha de
antebrazos y lateral, superman y variantes, burpees, sentadillas, estocadas, gemelos, puente, sentado, boca arriba):
para una clase nueva del mismo estilo, reusar ese archivo y agregar solo lo que falte.
Apoyos de manos: `palms` (palma en el piso) y `palmsAir` (palma hacia abajo con la mano en el aire: superman, dominada
en el piso; sin esto las palmas quedan hacia arriba). Cuidado con los brazos apoyados boca abajo: el control de piso
cuenta brazos y antebrazos y, si se hunden, levanta todo el cuerpo («vuela»). Entre dos poses que mueven una mano de un
lado al otro (giro ruso), poner una pose intermedia: el paso es en línea recta y puede cruzar el cuerpo o las piernas.
Pies: `pointAir` (empeine estirado siguiendo la canilla, en el aire: boca abajo / superman); sin esto la punta del pie
atraviesa el piso y el control de piso sube todo el cuerpo. En una transición, el pie o la mano que se hunde al girar se
levanta solo (no el cuerpo). Bajar de una pose a otra **con la misma `base`** (la flexión llega al piso con `floorP`,
base `plank`): cambiar de base en el medio hace una curva rara. Medir con `Clases/prueba-3d/probe2.mjs` (altura de la
cadera en cada paso de la transición) antes de renderizar.

La ficha lleva `"personaje3d": "<slug>.poses3d.js"` y en ese archivo van las posturas 3D **con los mismos nombres**
que usan `entrada` / `moves` / `rep` (las poses 2D de la ficha siguen haciendo falta: el builder valida con ellas).
Con eso `make-clase` reemplaza el muñeco por el personaje de Mixamo (`plantilla/clase/3d/`) con los mismos tiempos;
el resto (paneles, cronómetro, pips, voz, música, consejos) no cambia. Modelo de referencia:
`Clases/fichas/movilidad-dia5.poses3d.js` (el encabezado explica cada campo).

- **Postura** = cadera (`hip.at`, `hip.rot`) + tobillos y muñecas por cinemática inversa (`ik`, con `pole` para la
  rodilla / el codo) + cómo apoya cada uno: `flat` planta · `point` empeine (rodilla en el piso) · `toes` en puntas ·
  `side` pie de costado, borde de afuera (pierna doblada en el piso) · `inner` borde de adentro (pierna de atrás
  del 90/90, rotación interna) · `palms` palma (dedos hacia adelante y un poco adentro;
  `handFwd: true` si el torso gira). El motor mide la malla y apoya suela / palma justo sobre la colchoneta, y sube el
  cuerpo si algo queda bajo el piso.
- **`X@L`** = espejada (lado 2). En el lado 2 la cámara pasa al otro costado. Los ejercicios que alternan lados
  (rotaciones, 90/90) usan `X` y `X@L` en `repAlt`.
- **Entre posturas:** giros mezclados; pie / mano apoyado en las dos queda clavado; si cambia de lugar más de 18 cm da
  un paso (arco); una mano que va del aire al piso entra por arriba del punto de apoyo (no cruza la pierna).
- **Cámara:** por defecto 3/4 (`cam3d` en la ficha o en un ejercicio: `yaw`, `h`, `dist`, `ty`, `tz`). Acostado →
  más alta y de frente (`yaw` 0,55, `h` 2,8); 90/90 → de frente (`yaw` 0,35).
- **Laboratorio:** `--poses` igual que en 2D (dos vistas por postura en `Clases/proyectos/_poselab/<slug>/`).
  Revisar sobre todo: manos y pies apoyados de verdad, palma hacia abajo, que el brazo llegue al piso (si el hombro
  queda alto la mano flota: bajar la cadera / inclinar el torso), que ninguna parte atraviese otra.
- **Sin tarjetas «vista de arriba»** en 3D (la cámara ya muestra el ejercicio). Las miniaturas «a continuación» las
  arma la página con el mismo personaje.
- **Modelo:** `plantilla/clase/3d/personaje.glb` (~20 MB, no va a git). Sale de los FBX de Mixamo (cuenta del dueño)
  con `plantilla/clase/3d/tools/convert.mjs` (el motor usa los clips `idle` y `plank`). Render: ~2 min por minuto de clase.
  Para **sumar** un clip sin perder los que ya tiene: `node tools/agregar-clips.mjs personaje.glb personaje-base.glb
  "Pike Walk.fbx:pike-walk"` (desde `plantilla/clase/3d`, con la base y los FBX en `assets/`). Clips agregados el
  2026-12-20: `pike-walk` (caminata en pica: pies quietos, manos de a una; se usa cuadro a cuadro con `PWK<centésimas>`),
  `bicycle` y `takedown` (sin uso por ahora). Una postura `{ base: "<clip>", t: <segundos> }` toma un cuadro del clip.
  El pelo (`Ch08_Hair`, tarjetas semitransparentes) no se dibuja: formaba un casco sobre la cabeza que los brazos
  atravesaban; queda el pelo corto de la textura (`HIDE` en `rig3d.js`).

### 3.4 Generar, revisar y renderizar

```bash
nvidia-smi                                                   # GPU libre (la comparte VideosCripto)
node plantilla/clase/make-clase.mjs <slug> --sin-voz         # prueba rápida de imagen y tiempos (sin voz)
node plantilla/clase/make-clase.mjs <slug>                   # voz + todo, sin render; revisar las hojas en proyectos/<slug>/snapshots/
node plantilla/clase/make-clase.mjs <slug> --render --no-snapshot   # en segundo plano → Clases/salida/<slug>.mp4
```

Revisá: que cada ejercicio arranque y termine en el segundo del original (comparar con `analisis.md`), que el
contador llegue a la última repetición, que la miniatura del próximo se vea en cada pausa, los pips y la voz.
Al final la consola dice «✓ voz verificada con Whisper» o «⚠ VOZ: …» (avisarle al dueño qué escuchar).

Otros: `--miniatura`, `--youtube`, `--force-tts`, `--force-prev` (rehace las miniaturas del próximo),
`node plantilla/clase/make-clase.mjs --lista`.

### 3.5 YouTube

- `titulo`: `<Nombre en inglés> Follow Along 🧘 <N> min | <nombre en castellano>` (≤ 100).
- `descripcion`: usa los marcadores `{{FUENTE_TITULO}}`, `{{FUENTE_CANAL}}`, `{{FUENTE_URL}}` (la **referencia a la
  clase original es obligatoria**), `{{CAPITULOS}}` (un capítulo por ejercicio, desde la pausa que lo prepara) y
  `{{DESLINDE}}` (`plantilla/youtube-deslinde.txt`). Última línea: hashtags. Los créditos de las voces y de la música
  y el bloque de la app se agregan solos.
- 16:9: la miniatura por la API sí queda (igual que los largos). Subida: como los largos (`GENERAR_VIDEOS_LARGOS.md`
  §4.7) pero desde `Clases/salida`. **Marcar «contenido alterado por IA = Sí».** No subir sin `"revisado": true`.
