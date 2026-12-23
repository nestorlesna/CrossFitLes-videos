# Análisis — «CALISTHENICS Program for Beginners | DAY 5 - Mobility routine Follow Along»

- Fuente: https://www.youtube.com/watch?v=QIz0tvJTeAw — canal **Djanko**, 10:36, sin voz ni subtítulos (solo música).
- En pantalla: nombre del ejercicio arriba a la izquierda («10 THORACIC OPENINGS») y un **anillo verde** con los
  segundos (20″ / 40″) en las esperas. **No hay descansos marcados**: entre ejercicio y ejercicio hay 5–12 s de
  transición en los que se acomoda.
- Fotogramas cada 5 s en `_frames/hoja-*.jpg` (no van a git). Tiempos ±2 s; se afinan a 1 s al ejecutar.

| # | Original | Ejercicio (pantalla) | Nombre nuestro | Tipo | Duración | Ritmo | ¿Se ve de perfil? |
|---|---|---|---|---|---|---|---|
| — | 0:00–0:12 | Portada «DAY 5 · MOBILITY» + «GO» | Portada | — | 12 s | — | — |
| 1 | 0:12–0:35 | PSOAS STRETCH (rodilla izq. abajo) | Estiramiento de psoas · lado 1 | espera | 20 s | — | Sí (estocada baja) |
| 2 | 0:36–1:08 | 10 THORACIC OPENINGS | Aperturas torácicas · lado 1 | reps | 10 × ~3,2 s | ~32 s | A medias: el brazo al cielo se ve; el giro del pecho no → tarjeta de frente |
| — | 1:08–1:13 | (cambio de lado) | pausa | — | 5 s | — | — |
| 3 | 1:13–1:33 | PSOAS STRETCH | Estiramiento de psoas · lado 2 | espera | 20 s | — | Sí |
| 4 | 1:35–2:10 | 10 THORACIC OPENINGS | Aperturas torácicas · lado 2 | reps | 10 × ~3,5 s | ~35 s | A medias (tarjeta) |
| — | 2:10–2:23 | (va a 4 apoyos) | pausa | — | ~13 s | — | — |
| 5 | 2:23–3:22 | 6 UPWARD TO DOWNWARD | Perro arriba → perro abajo | reps | 6 × ~10 s | ~60 s | Sí |
| — | 3:22–3:33 | (rodillas al piso) | pausa | — | ~11 s | — | — |
| 6 | 3:33–4:10 | SHOULDERS STRETCH (cachorro) | Estiramiento de hombros (cachorro) | espera | 40 s | — | Sí (`PUPPY`) |
| — | 4:10–4:30 | (se sienta y se acuesta) | pausa | — | ~20 s | — | — |
| 7 | 4:30–5:12 | 10 SPINE ROTATIONS (acostado, rodillas de lado a lado) | Rotaciones de columna acostado | reps | 10 × ~4,2 s | ~42 s | No → tarjeta «de arriba» |
| — | 5:12–5:28 | (se sienta, arma la paloma) | pausa | — | ~16 s | — | — |
| 8 | 5:28–6:08 | GLUTE STRETCH (paloma plegada) | Estiramiento de glúteo · lado 1 | espera | 40 s | — | Sí (`PIGEON_FOLD`) |
| — | 6:08–6:18 | (cambio de lado) | pausa | — | ~10 s | — | — |
| 9 | 6:18–6:58 | GLUTE STRETCH | Estiramiento de glúteo · lado 2 | espera | 40 s | — | Sí |
| — | 6:58–7:10 | (se sienta en 90/90) | pausa | — | ~12 s | — | — |
| 10 | 7:10–7:58 | 10 REPS 90° TO 90° | 90/90 de cadera | reps | 10 × ~4,8 s | ~48 s | No → tarjeta de frente (o el short `90-90-hip-rotation`) |
| — | 7:58–8:08 | (estira una pierna) | pausa | — | ~10 s | — | — |
| 11 | 8:08–8:48 | HAMSTRING STRETCH (sentado, una pierna) | Isquiotibiales sentado · lado 1 | espera | 40 s | — | Sí (`FOLD_LEG`) |
| — | 8:48–8:58 | (cambio de pierna) | pausa | — | ~10 s | — | — |
| 12 | 8:58–9:38 | HAMSTRING STRETCH | Isquiotibiales sentado · lado 2 | espera | 40 s | — | Sí |
| — | 9:38–9:43 | (se para) | pausa | — | ~5 s | — | — |
| 13 | 9:43–10:23 | DEEP SQUAT HOLD | Sentadilla profunda sostenida | espera | 40 s | — | Sí (`deep-squat-hold`) |
| — | 10:23–10:36 | fin | Cierre | — | ~10 s | — | — |

Total de trabajo ≈ 8:20 · transiciones ≈ 2:00 · total 10:36.

Poses ya probadas que se reutilizan: `LUNGE_LOW`, `LUNGE_TWIST`, `HALF_KNEEL`, `DOWNDOG`, `COBRA`, `PUPPY`, `PUPPY_IN`,
`HOOK`, `TWIST_HALF`, `TWIST`, `PIGEON_UP`, `PIGEON_FOLD`, `FOLD_LEG`, `FOLD_LEG_IN`, `SEAT_LONG` (fichas de
`videos-largos/fichas/`), `UP_DOG` de `ejercicios/upward-to-downward-dog.json`, y las de `deep-squat-hold`,
`half-kneeling-hip-flexor-stretch`, `half-kneeling-thoracic-rotation`, `90-90-hip-rotation`. Tarjeta `torsion`
(de arriba) ya existe en `largo-runtime.js`; falta una tarjeta **90/90** y una **apertura torácica** de frente.
