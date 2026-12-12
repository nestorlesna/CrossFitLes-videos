# Dataset D101: lote D316-D327 (10 videos cortos, 7 escenas). D320 y D322 van a equivalencias.
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def load(slug):
    s = json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))
    return s, Stage(s["rig"]), {k: fk(v) for k, v in s["poses"].items()}


C = lambda p: {"cut": p, "at": 0}
TO = lambda p, at=0.6, dur=1.0: {"to": p, "at": at, "dur": dur}
def seqloop(a, b, ta=1.0, tb=1.3, at=0.4): return {"seq": [[a, ta], [b, tb]], "at": at, "until": "end"}
def updown(a, b): return {"seq": [[b, 0.8], [a, 0.9]], "at": 0.4, "until": "end"}


# ═══ D316 · Curl con barra y agarre cerrado ═══════════════════════════════════
slug = "barbell-standing-close-grip-curl"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WC = S(*J["CURL"]["W"]); WB = S(*J["SWING_BAD"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL AGARRE", "CERRADO"], "Manos al centro",
         "Curl con barra y agarre cerrado: las manos juntas al centro y los codos quietos al costado.",
         [C("DOWN"), TO("MID", 0.8, 0.6), TO("CURL", 1.5, 0.7), TO("DOWN", 2.6, 0.8), TO("CURL", 3.4, 0.6)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LA CADERA"], "Manos al centro",
         "De pie, con la barra en agarre supino y las manos juntas al centro. Los brazos quedan extendidos y el torso firme.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "MANOS AL CENTRO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ AL", "PECHO"], "Codos quietos",
         "Paso uno. Subí la barra hasta el pecho con las manos juntas y los codos pegados al costado. Apretá el bíceps.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("CURL", 1.1, 0.7)],
         [arrow(W0, WC, 0.8, 1.2, [40, 0]), lab((60, 1250), "CODO FIJO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Rango completo",
         "Paso dos. Bajá la barra lento hasta estirar los brazos, sin soltar el control. Las muñecas quedan firmes.",
         [C("CURL"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(WC, W0, 0.8, 1.1, [-40, 0]), lab((60, 1250), "ESTIRÁ DEL TODO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El bíceps trabaja solo",
         "Así no. Si te tirás atrás para subir la barra, el bíceps deja de trabajar y la espalda se carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Manos al centro", "Codos fijos", "Sin balanceo", "Bajada lenta"],
         "Claves: manos al centro, codos fijos, sin balanceo y bajada lenta y controlada.",
         [C("DOWN"), updown("DOWN", "CURL")], mn=8.0),
    reps(["3 X 10-12"], "Bíceps y antebrazos",
         "Tres series de diez a doce con un minuto de pausa. Si el peso te obliga a balancear, bajalo.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), updown("DOWN", "CURL")], mn=7.0),
]
YT316 = {
    "titulo": "Curl con Barra y Agarre Cerrado | Gimnasio",
    "tags": ["barbell close grip curl", "curl agarre cerrado", "curl con barra", "bíceps", "antebrazos",
             "barra recta", "curl de pie", "gimnasio", "musculación", "brazos"],
    "descripcion": yt_desc("Barbell Standing Close Grip Curl",
        "curl con barra y agarre cerrado", "manos juntas al centro, codos fijos y bajada lenta",
        "¿Sentís que el curl te pega más en el antebrazo que en el bíceps? Con las manos al centro el codo queda más quieto.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre supino, manos juntas al centro.",
         "Elegí un peso que puedas subir 10-12 veces sin balancear el tronco."],
        ["De pie, con la barra abajo y los brazos extendidos.",
         "Subí la barra hasta el pecho con las manos al centro.",
         "Apretá el bíceps arriba y bajá lento hasta estirar los brazos.",
         "Mantené el torso firme y los codos quietos al costado."],
        ["Balancear el tronco → codo quieto y subida sin impulso.",
         "Abrir los codos → codos pegados al costado.",
         "Soltar la bajada → bajá lento y controlá la barra."],
        ["Manos al centro.", "Codos fijos.", "Sin balanceo.", "Bajada lenta."],
        "Bíceps · Antebrazos",
        "3 series de 10-12 repeticiones, con 1 minuto de pausa. Nivel: principiante.",
        "#Gimnasio #Biceps #CurlConBarra #AgarreCerrado #Brazos #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.12, "dy": 150}, YT316)

# ═══ D317 · Press militar con agarre cerrado ══════════════════════════════════
slug = "barbell-standing-close-grip-military-press"
s, S, J = load(slug)
WR = S(*J["RACK"]["W"]); WL = S(*J["LOCK"]["W"]); MBAD = S(*J["ARCH_BAD"]["H"])
F = [
    hook("GIMNASIO · HOMBROS", ["PRESS AGARRE", "CERRADO"], "Manos adentro",
         "Press militar con agarre cerrado: las manos más juntas que los hombros y los codos cerca del cuerpo.",
         [C("RACK"), TO("PRESS", 0.9, 0.7), TO("LOCK", 1.6, 0.7), TO("RACK", 3.0, 0.8)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS HOMBROS"], "Manos adentro",
         "De pie, con la barra apoyada en los hombros y las manos un poco más juntas que el ancho de los hombros.",
         [C("RACK")], [ring(WR, 42, 0.8), lab((60, 1210), "MANOS ADENTRO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["EMPUJÁ", "ARRIBA"], "Sin usar las piernas",
         "Paso uno. Empujá la barra sobre la cabeza sin flexionar las piernas. Los codos viajan cerca del cuerpo.",
         [C("RACK"), TO("PRESS", 0.6, 0.7), TO("LOCK", 1.3, 0.7)],
         [arrow(WR, WL, 0.8, 1.2, [30, 0]), lab((60, 1250), "SIN IMPULSO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "AL RACK"], "Controlá la bajada",
         "Paso dos. Bajá la barra controlada hasta los hombros y repetí sin rebotar. La barra vuelve al mismo lugar.",
         [C("LOCK"), TO("PRESS", 0.6, 0.7), TO("RACK", 1.3, 0.8)],
         [arrow(WL, WR, 0.8, 1.1, [-30, 0]), lab((60, 1250), "BAJADA CONTROLADA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["ARQUEAR", "LA ESPALDA"], "Abdomen firme",
         "Así no. Si arqueás la espalda para empujar, la lumbar se lleva todo y la barra se va adelante.",
         [C("LOCK"), TO("ARCH_BAD", 0.5, 0.8)], [NO(), ring(MBAD, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Manos adentro", "Codos cerca", "Sin piernas", "Abdomen firme"],
         "Claves: manos adentro, codos cerca, sin impulso de piernas y abdomen firme.",
         [C("RACK"), {"seq": [["PRESS", 0.7], ["LOCK", 0.7], ["RACK", 0.8]], "at": 0.4, "until": "end"}], mn=8.0),
    reps(["4 X 6-8"], "Hombros y tríceps",
         "Cuatro series de seis a ocho con un minuto y medio de pausa. Peso que puedas empujar sin arquear.",
         ["1 · SUBÍ", "2 · BLOQUEÁ", "3 · BAJÁ"], [C("RACK"), {"seq": [["PRESS", 0.7], ["LOCK", 0.7], ["RACK", 0.8]], "at": 0.4, "until": "end"}], mn=7.0),
]
YT317 = {
    "titulo": "Press Militar con Agarre Cerrado | Gimnasio",
    "tags": ["close grip military press", "press militar agarre cerrado", "press de hombros", "hombros",
             "deltoides", "tríceps", "barra", "gimnasio", "musculación", "press de pie"],
    "descripcion": yt_desc("Barbell Standing Close Grip Military Press",
        "press militar con agarre cerrado", "manos adentro, codos cerca y sin usar las piernas",
        "¿El press te carga la lumbar? Con las manos adentro y los codos cerca, la barra sube más derecha.",
        ["Pies al ancho de la cadera y abdomen firme.",
         "Barra en agarre prono, manos un poco más juntas que los hombros.",
         "Elegí un peso que puedas empujar 6-8 veces sin arquear la espalda."],
        ["De pie, con la barra apoyada en los hombros y las manos adentro.",
         "Empujá la barra sobre la cabeza sin usar las piernas.",
         "Bloqueá arriba con los codos cerca y el abdomen firme.",
         "Bajá controlado hasta los hombros y repetí."],
        ["Arquear la espalda → abdomen firme y costillas abajo.",
         "Usar las piernas → empuje solo de hombros y tríceps.",
         "Abrir los codos → codos cerca del cuerpo."],
        ["Manos adentro.", "Codos cerca.", "Sin piernas.", "Abdomen firme."],
        "Deltoides · Tríceps · Espalda alta",
        "4 series de 6-8 repeticiones, con 1 minuto y medio de pausa. Nivel: intermedio.",
        "#Gimnasio #PressMilitar #Hombros #Deltoides #AgarreCerrado #Barra #Entrenamiento")}
save(slug, F, {"pose": "LOCK", "grip": 0, "zoom": 0.9, "dy": 200}, YT317)

# ═══ D318 · Curl concentrado de pie ═══════════════════════════════════════════
slug = "barbell-standing-concentration-curl"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WC = S(*J["CURL"]["W"]); NB = S(*J["SWING_BAD"]["N"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL", "CONCENTRADO"], "Apoyo en el muslo",
         "Curl concentrado de pie: el torso inclinado, una mano en el muslo y el codo bien quieto.",
         [C("DOWN"), TO("MID", 0.9, 0.7), TO("CURL", 1.7, 0.8), TO("DOWN", 2.9, 0.9)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA CON", "UNA MANO"], "Torso inclinado",
         "Inclinate desde la cadera con la espalda recta, agarrá la barra con una mano y apoyá la otra en el muslo.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "ESPALDA RECTA", "start", 1.0)], 5.2),
    step("PASO 1 / 2", ["SUBÍ AL", "HOMBRO"], "Codo pegado",
         "Paso uno. Con el brazo superior quieto, subí la barra hacia el hombro. El codo no se despega del costado.",
         [C("DOWN"), TO("MID", 0.6, 0.7), TO("CURL", 1.3, 0.8)],
         [arrow(W0, WC, 0.8, 1.2, [30, 0]), lab((60, 1250), "CODO PEGADO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Cambiá de brazo",
         "Paso dos. Bajá la barra controlando hasta estirar el brazo y sentí el estiramiento del bíceps. Cambiá de brazo.",
         [C("CURL"), TO("MID", 0.6, 0.7), TO("DOWN", 1.4, 0.8)],
         [arrow(WC, W0, 0.8, 1.1, [-30, 0]), lab((60, 1250), "CAMBIÁ DE BRAZO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El bíceps hace el trabajo",
         "Así no. Si subís el torso para ayudar, el bíceps trabaja menos y la espalda se carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(NB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Espalda recta", "Codo pegado", "Sin balanceo", "Bajada lenta"],
         "Claves: espalda recta, codo pegado, sin balanceo y bajada lenta y controlada.",
         [C("DOWN"), updown("DOWN", "CURL")], mn=8.0),
    reps(["3 X 10-12"], "Bíceps",
         "Tres series de diez a doce por brazo, con un minuto de pausa. El peso justo para no ayudar con el torso.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), updown("DOWN", "CURL")], mn=7.0),
]
YT318 = {
    "titulo": "Curl Concentrado de Pie con Barra | Gimnasio",
    "tags": ["barbell standing concentration curl", "curl concentrado", "curl concentrado de pie", "bíceps",
             "antebrazos", "curl con barra", "barra", "gimnasio", "musculación", "brazos"],
    "descripcion": yt_desc("Barbell Standing Concentration Curl",
        "curl concentrado de pie con barra", "torso inclinado, codo pegado y una mano en el muslo",
        "¿Querés aislar el bíceps? El curl concentrado de pie te obliga a dejar el codo quieto y el torso firme.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Torso inclinado desde la cadera, espalda recta.",
         "Una mano en el muslo para apoyarte y la otra con la barra."],
        ["Inclinate desde la cadera con la espalda recta.",
         "Apoyá la mano libre en el muslo y agarrá la barra con la otra.",
         "Subí la barra hacia el hombro con el codo pegado al costado.",
         "Bajá lento hasta estirar el brazo y cambiá de lado."],
        ["Balancear el tronco → torso quieto y codo pegado.",
         "Despegar el codo → codo al costado del cuerpo.",
         "Cortar el recorrido → bajá hasta estirar el brazo."],
        ["Espalda recta.", "Codo pegado.", "Sin balanceo.", "Bajada lenta."],
        "Bíceps · Antebrazos",
        "3 series de 10-12 repeticiones por brazo, con 1 minuto de pausa. Nivel: principiante-intermedio.",
        "#Gimnasio #CurlConcentrado #Biceps #CurlConBarra #Brazos #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.12, "dy": 170}, YT318)

# ═══ D319 · Elevación frontal por encima de la cabeza ═════════════════════════
slug = "barbell-standing-front-raise-over-head"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WM = S(*J["MID"]["W"]); WT = S(*J["TOP"]["W"]); WB = S(*J["SWING_BAD"]["W"])
F = [
    hook("GIMNASIO · HOMBROS", ["ELEVACIÓN", "SOBRE LA CABEZA"], "Brazos estirados",
         "Elevación frontal con barra: subí al frente con los brazos estirados y seguí por encima de la cabeza.",
         [C("DOWN"), TO("MID", 0.9, 0.6), TO("TOP", 1.6, 0.7), TO("DOWN", 3.0, 0.9)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS MUSLOS"], "Brazos estirados",
         "De pie, con la barra frente a los muslos y las palmas hacia abajo. Los brazos quedan estirados y el torso firme.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "BRAZOS ESTIRADOS", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ AL", "FRENTE"], "Hasta los hombros",
         "Paso uno. Subí la barra al frente con los brazos estirados hasta la altura de los hombros. No balancees el tronco.",
         [C("DOWN"), TO("MID", 0.6, 0.7)],
         [arrow(W0, WM, 0.8, 1.1, [30, 0]), lab((60, 1250), "HASTA LOS HOMBROS", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SEGUÍ", "ARRIBA"], "Sin doblar los codos",
         "Paso dos. Seguí por encima de la cabeza sin doblar los codos. Bajá lento por el mismo camino.",
         [C("MID"), TO("TOP", 0.6, 0.8), TO("MID", 2.2, 0.7)],
         [arrow(WM, WT, 0.8, 1.0, [30, 0]), lab((60, 1250), "ARRIBA SIN DOBLAR", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El hombro trabaja solo",
         "Así no. Si te tirás atrás para subir, el hombro pierde tensión y la espalda se carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Brazos estirados", "Subida al frente", "Por encima de la cabeza", "Tronco quieto"],
         "Claves: brazos estirados, subida al frente, por encima de la cabeza y tronco quieto.",
         [C("DOWN"), updown("DOWN", "TOP")], mn=8.0),
    reps(["3 X 10-12"], "Deltoides anterior",
         "Tres series de diez a doce con un minuto de pausa. Peso liviano: acá manda la técnica.",
         ["1 · SUBÍ", "2 · ARRIBA", "3 · BAJÁ"], [C("DOWN"), updown("DOWN", "TOP")], mn=7.0),
]
YT319 = {
    "titulo": "Elevación Frontal por Encima de la Cabeza | Gimnasio",
    "tags": ["barbell front raise over head", "elevación frontal sobre la cabeza", "elevación frontal",
             "hombros", "deltoides anterior", "barra", "gimnasio", "musculación", "hombro", "brazos"],
    "descripcion": yt_desc("Barbell Standing Front Raise Over Head",
        "elevación frontal por encima de la cabeza", "brazos estirados, subida al frente y tronco quieto",
        "¿Querés más rango para el hombro? La elevación frontal completa te lleva la barra por encima de la cabeza sin balanceo.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre prono, palmas hacia abajo.",
         "Elegí un peso liviano: el rango largo pide control, no carga."],
        ["De pie, con la barra frente a los muslos y los brazos estirados.",
         "Subí la barra al frente hasta la altura de los hombros.",
         "Seguí por encima de la cabeza sin doblar los codos.",
         "Bajá lento por el mismo camino."],
        ["Balancear el tronco → tronco quieto y abdomen firme.",
         "Doblar los codos → brazos estirados.",
         "Cortar el rango → subí hasta arriba y bajá completo."],
        ["Brazos estirados.", "Subida al frente.", "Por encima de la cabeza.", "Tronco quieto."],
        "Deltoides · Tríceps · Espalda alta",
        "3 series de 10-12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
        "#Gimnasio #ElevacionFrontal #Hombros #Deltoides #Barra #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "TOP", "grip": 0, "zoom": 1.1, "dy": 170}, YT319)

# ═══ D321 · Extensión de tríceps sobre la cabeza ══════════════════════════════
slug = "barbell-standing-overhead-triceps-extension"
s, S, J = load(slug)
WE = S(*J["ESTIRA"]["W"]); WF = S(*J["FLEX"]["W"]); S0 = S(*J["ESTIRA"]["S"])
F = [
    hook("GIMNASIO · BRAZOS", ["EXTENSIÓN", "SOBRE LA CABEZA"], "Codos quietos",
         "Extensión de tríceps con barra sobre la cabeza: los codos quietos y la barra baja detrás de la nuca.",
         [C("ESTIRA"), TO("MEDIO", 0.9, 0.6), TO("FLEX", 1.7, 0.7), TO("ESTIRA", 3.2, 0.9)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA", "ARRIBA"], "Brazos estirados",
         "De pie, con la barra sobre la cabeza y las manos al ancho de los hombros. Los brazos quedan estirados y el torso firme.",
         [C("ESTIRA")], [ring(WE, 42, 0.8), lab((60, 1210), "BRAZOS ESTIRADOS", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ", "DETRÁS"], "Codo cerca de la cabeza",
         "Paso uno. Bajá la barra detrás de la nuca flexionando los codos. Los brazos superiores quedan cerca de la cabeza.",
         [C("ESTIRA"), TO("MEDIO", 0.6, 0.7), TO("FLEX", 1.3, 0.8)],
         [arrow(WE, WF, 0.8, 1.2, [40, 0]), lab((60, 1250), "CODO CERCA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["ESTIRÁ", "ARRIBA"], "Sin arquear",
         "Paso dos. Estirá los brazos para volver arriba sin mover los codos. El torso no se arquea.",
         [C("FLEX"), TO("MEDIO", 0.6, 0.7), TO("ESTIRA", 1.4, 0.8)],
         [arrow(WF, WE, 0.8, 1.1, [-40, 0]), lab((60, 1250), "SIN ARQUEAR", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["ABRIR LOS", "CODOS"], "Codos apuntan arriba",
         "Así no. Si abrís los codos hacia los costados, el tríceps pierde tensión y el hombro trabaja de más.",
         [C("ESTIRA"), TO("CODO_BAD", 0.5, 0.8)], [NO(1.4, (800, 700)), ring(S(*J["CODO_BAD"]["E"]), 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Codos cerca", "Barra detrás", "Torso firme", "Rango completo"],
         "Claves: codos cerca, barra detrás de la nuca, torso firme y rango completo.",
         [C("ESTIRA"), updown("ESTIRA", "FLEX")], mn=8.0),
    reps(["3 X 10-12"], "Tríceps",
         "Tres series de diez a doce con un minuto de pausa. Elegí un peso que puedas controlar detrás de la cabeza.",
         ["1 · BAJÁ", "2 · ESTIRÁ", "3 · REPETÍ"], [C("ESTIRA"), updown("ESTIRA", "FLEX")], mn=7.0),
]
YT321 = {
    "titulo": "Extensión de Tríceps sobre la Cabeza | Gimnasio",
    "tags": ["barbell overhead triceps extension", "extensión de tríceps", "tríceps sobre la cabeza",
             "tríceps", "brazos", "barra", "gimnasio", "musculación", "extensión de pie", "antebrazos"],
    "descripcion": yt_desc("Barbell Standing Overhead Triceps Extension",
        "extensión de tríceps con barra sobre la cabeza", "codos cerca, barra detrás y torso firme",
        "¿Querés tríceps con estiramiento? La extensión sobre la cabeza trabaja el rango largo sin cargar el codo.",
        ["Pies al ancho de la cadera y abdomen firme.",
         "Barra sobre la cabeza, manos al ancho de los hombros.",
         "Elegí un peso que puedas controlar detrás de la nuca."],
        ["De pie, con la barra sobre la cabeza y los brazos estirados.",
         "Bajá la barra detrás de la nuca flexionando los codos.",
         "Mantené los brazos superiores cerca de la cabeza y quietos.",
         "Estirá los brazos para volver arriba sin arquear."],
        ["Abrir los codos → codos apuntan arriba y cerca.",
         "Arquear la espalda → abdomen firme y costillas abajo.",
         "Cortar el rango → bajá hasta sentir el estiramiento."],
        ["Codos cerca.", "Barra detrás.", "Torso firme.", "Rango completo."],
        "Tríceps · Hombros",
        "3 series de 10-12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
        "#Gimnasio #Triceps #ExtensionDeTriceps #Brazos #Barra #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "FLEX", "grip": 0, "zoom": 1.05, "dy": 100}, YT321)

# ═══ D323 · Elevación de talones con balanceo ═════════════════════════════════
slug = "barbell-standing-rocking-leg-calf-raise"
s, S, J = load(slug)
A0 = S(*J["STRETCH"]["A"]); AU = S(*J["UP"]["A"]); KB = S(*J["HALF_BAD"]["K"])
F = [
    hook("GIMNASIO · PIERNAS", ["TALONES", "CON BALANCEO"], "Como una mecedora",
         "Elevación de talones con balanceo: subí a la punta de los pies y dejá que el cuerpo se mueva apenas adelante.",
         [C("STRETCH"), TO("UP", 0.9, 0.7), TO("ROCK", 1.7, 0.5), TO("STRETCH", 2.5, 0.8)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LA ESPALDA"], "Talones al piso",
         "Apoyá la barra en la espalda alta y separá los pies al ancho de la cadera, con los talones bien apoyados.",
         [C("STRETCH")], [ring(A0, 42, 0.8), lab((60, 1210), "TALONES AL PISO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ LOS", "TALONES"], "Rodillas casi rectas",
         "Paso uno. Subí los talones lo más alto posible, con las rodillas casi rectas. Apretá el gemelo arriba.",
         [C("STRETCH"), TO("UP", 0.6, 0.7)],
         [arrow(A0, AU, 0.8, 1.0, [40, 0]), lab((60, 1250), "ARRIBA DEL TODO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BALANCEÁ", "ADELANTE"], "Sin rebotes",
         "Paso dos. Arriba, dejá que el cuerpo se balancee apenas adelante y bajá lento hasta el piso, sin rebotes.",
         [C("UP"), TO("ROCK", 0.5, 0.5), TO("STRETCH", 1.4, 0.8)],
         [arrow(AU, A0, 0.8, 1.1, [-40, 0]), lab((60, 1250), "SIN REBOTES", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["DOBLAR", "LAS RODILLAS"], "Medias repeticiones",
         "Así no. Si doblás las rodillas y hacés medias repeticiones, el gemelo no se estira ni se contrae del todo.",
         [C("STRETCH"), TO("HALF_BAD", 0.5, 0.8)], [NO(), ring(KB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Rodillas casi rectas", "Subida máxima", "Balanceo suave", "Talones al piso"],
         "Claves: rodillas casi rectas, subida máxima, balanceo suave y talones al piso.",
         [C("STRETCH"), updown("STRETCH", "UP")], mn=8.0),
    reps(["4 X 15-20"], "Gemelos",
         "Cuatro series de quince a veinte con un minuto de pausa. Si no llegás arriba, bajá el peso.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("STRETCH"), updown("STRETCH", "UP")], mn=7.0),
]
YT323 = {
    "titulo": "Elevación de Talones con Balanceo | Gimnasio",
    "tags": ["barbell standing rocking leg calf raise", "elevación de talones", "rocking calf raise",
             "gemelos", "pantorrillas", "barra", "gimnasio", "musculación", "piernas", "talones"],
    "descripcion": yt_desc("Barbell Standing Rocking Leg Calf Raise",
        "elevación de talones con balanceo", "talones arriba, balanceo suave y bajada al piso",
        "¿Tus gemelos no crecen? Probá el balanceo: subí a la punta y dejá que el cuerpo se mee.",
        ["Pies al ancho de la cadera y barra en la espalda alta.",
         "Talones bien apoyados y rodillas casi rectas.",
         "Elegí un peso que puedas subir 15-20 veces sin doblar las rodillas."],
        ["Apoyá la barra en la espalda alta y separá los pies al ancho de la cadera.",
         "Subí los talones lo más alto posible con las rodillas casi rectas.",
         "Arriba, dejá que el cuerpo se balancee apenas adelante.",
         "Bajá lento hasta el piso y repetí sin rebotes."],
        ["Doblar las rodillas → rodillas casi rectas.",
         "Hacer medias repeticiones → subí y bajá completo.",
         "Rebotar abajo → bajada lenta y controlada."],
        ["Rodillas casi rectas.", "Subida máxima.", "Balanceo suave.", "Talones al piso."],
        "Gemelos · Isquiotibiales · Cuádriceps",
        "4 series de 15-20 repeticiones, con 1 minuto de pausa. Nivel: principiante.",
        "#Gimnasio #Gemelos #Pantorrillas #ElevacionDeTalones #Barra #Piernas #Entrenamiento")}
save(slug, F, {"pose": "UP", "grip": 0, "zoom": 1.1, "dy": 200}, YT323)

# ═══ D324 · Giro de pie con barra ═════════════════════════════════════════════
slug = "barbell-standing-twist"
s, S, J = load(slug)
W0 = S(*J["CENTER"]["W"]); WR = S(*J["TWIST_R"]["W"]); WL = S(*J["TWIST_L"]["W"]); NB = S(*J["LEAN_BAD"]["N"])
TW = {"mode": "stw", "angle": 32, "dur": 1.0, "at": 0.8, "label": "GIRÁ EL TRONCO"}
F = [
    hook("GIMNASIO · CORE", ["GIRO DE PIE", "CON BARRA"], "Cadera fija",
         "Giro de pie con barra: la barra frente al pecho, la cadera quieta y el torso que gira de lado a lado.",
         [C("CENTER"), TO("TWIST_R", 0.9, 0.7), TO("CENTER", 1.9, 0.6), TO("TWIST_L", 2.6, 0.7), TO("CENTER", 3.6, 0.6)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA AL", "PECHO"], "Pies y cadera firmes",
         "De pie, con la barra frente al pecho y las manos bien abiertas. Las piernas y la cadera quedan firmes.",
         [C("CENTER")], [ring(W0, 42, 0.8), lab((60, 1210), "CADERA FIJA", "start", 1.0)], 5.2),
    step("PASO 1 / 2", ["GIRÁ A UN", "LADO"], "El tronco manda",
         "Paso uno. Girá el torso hacia un lado manteniendo la cadera quieta. El movimiento sale del tronco, no de los brazos.",
         [C("CENTER"), TO("TWIST_R", 0.7, 0.8)],
         [arrow(W0, WR, 0.8, 1.0, [30, -30]), lab((60, 1250), "GIRÁ EL TRONCO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["VOLVÉ Y", "ALTERNÁ"], "Pies quietos",
         "Paso dos. Volvé al centro y girá hacia el otro lado, alternando sin mover los pies. Bajá la barra al terminar.",
         [C("CENTER"), TO("TWIST_L", 0.6, 0.8), TO("CENTER", 1.7, 0.7)],
         [arrow(WL, W0, 0.8, 1.0, [30, 30]), lab((60, 1250), "PIES QUIETOS", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["INCLINAR", "EL TRONCO"], "Girá, no te inclines",
         "Así no. Si te inclinás adelante en vez de girar, la lumbar trabaja de más y el giro se pierde.",
         [C("CENTER"), TO("LEAN_BAD", 0.5, 0.8)], [NO(), ring(NB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Cadera fija", "Giro del tronco", "Brazos relajados", "Sin inclinarse"],
         "Claves: cadera fija, giro del tronco, brazos relajados y sin inclinarse.",
         [C("CENTER"), {"seq": [["TWIST_R", 0.8], ["CENTER", 0.6], ["TWIST_L", 0.8], ["CENTER", 0.6]], "at": 0.4, "until": "end"}], mn=8.0),
    reps(["3 X 10 POR LADO"], "Oblicuos",
         "Tres series de diez giros por lado, con un minuto de pausa. Peso liviano y movimiento controlado.",
         ["1 · GIRÁ", "2 · VOLVÉ", "3 · ALTERNÁ"], [C("CENTER"), {"seq": [["TWIST_R", 0.8], ["CENTER", 0.6], ["TWIST_L", 0.8], ["CENTER", 0.6]], "at": 0.4, "until": "end"}], mn=7.0),
]
F[0]["topview"] = TW
F[2]["topview"] = TW
YT324 = {
    "titulo": "Giro de Pie con Barra | Gimnasio",
    "tags": ["barbell standing twist", "giro de pie", "giro con barra", "oblicuos", "core",
             "abdominales", "zona lumbar", "barra", "gimnasio", "musculación"],
    "descripcion": yt_desc("Barbell Standing Twist",
        "giro de pie con barra", "barra al pecho, cadera fija y giro del tronco",
        "¿Querés trabajar los oblicuos de pie? El giro con barra necesita cadera quieta y un movimiento controlado.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra frente al pecho, manos bien abiertas.",
         "Elegí un peso liviano: acá manda el control del tronco."],
        ["De pie, con la barra frente al pecho y las manos abiertas.",
         "Girá el torso hacia un lado manteniendo la cadera firme.",
         "Volvé al centro y girá hacia el otro lado.",
         "Alterná los lados sin mover los pies ni inclinarte."],
        ["Inclinar el tronco → girá, no te inclines.",
         "Mover la cadera o los pies → cadera y pies firmes.",
         "Girar con los brazos → el movimiento sale del tronco."],
        ["Cadera fija.", "Giro del tronco.", "Brazos relajados.", "Sin inclinarse."],
        "Abdominales · Oblicuos · Zona lumbar",
        "3 series de 10 giros por lado, con 1 minuto de pausa. Nivel: principiante-intermedio.",
        "#Gimnasio #Core #Oblicuos #GiroDePie #Barra #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "CENTER", "grip": 1, "zoom": 1.1, "dy": 170}, YT324)

# ═══ D325 · Curl con agarre ancho ═════════════════════════════════════════════
slug = "barbell-standing-wide-grip-biceps-curl"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WC = S(*J["CURL"]["W"]); WB = S(*J["SWING_BAD"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL AGARRE", "ANCHO"], "Manos afuera",
         "Curl con barra y agarre ancho: las manos más abiertas que los hombros y los codos cerca del torso.",
         [C("DOWN"), TO("MID", 0.8, 0.6), TO("CURL", 1.5, 0.7), TO("DOWN", 2.6, 0.8), TO("CURL", 3.4, 0.6)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LA CADERA"], "Manos afuera",
         "De pie, con la barra en agarre supino y las manos más abiertas que los hombros. Los codos quedan cerca del torso.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "MANOS AFUERA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ AL", "PECHO"], "Codos cerca",
         "Paso uno. Subí la barra hasta los hombros manteniendo los codos cerca del torso. Apretá el bíceps arriba.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("CURL", 1.1, 0.7)],
         [arrow(W0, WC, 0.8, 1.2, [40, 0]), lab((60, 1250), "CODO CERCA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ Y", "ESTIRÁ"], "Sin balanceo",
         "Paso dos. Bajá lento hasta estirar del todo los brazos, sin balancear el tronco. Las muñecas quedan firmes.",
         [C("CURL"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(WC, W0, 0.8, 1.1, [-40, 0]), lab((60, 1250), "ESTIRÁ DEL TODO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El bíceps trabaja solo",
         "Así no. Si te tirás atrás para subir, el bíceps deja de trabajar y la espalda se carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Manos afuera", "Codos cerca", "Sin balanceo", "Bajada lenta"],
         "Claves: manos afuera, codos cerca, sin balanceo y bajada lenta y controlada.",
         [C("DOWN"), updown("DOWN", "CURL")], mn=8.0),
    reps(["3 X 10-12"], "Bíceps y antebrazos",
         "Tres series de diez a doce con un minuto de pausa. El agarre ancho pide menos peso.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), updown("DOWN", "CURL")], mn=7.0),
]
YT325 = {
    "titulo": "Curl con Barra y Agarre Ancho | Gimnasio",
    "tags": ["barbell wide grip biceps curl", "curl agarre ancho", "curl con barra", "bíceps", "antebrazos",
             "barra recta", "curl de pie", "gimnasio", "musculación", "brazos"],
    "descripcion": yt_desc("Barbell Standing Wide Grip Biceps Curl",
        "curl con barra y agarre ancho", "manos afuera, codos cerca y bajada lenta",
        "¿Querés variar el curl? El agarre ancho cambia el ángulo y suma trabajo al bíceps y al antebrazo.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre supino, manos más abiertas que los hombros.",
         "Elegí un peso que puedas subir 10-12 veces sin balancear."],
        ["De pie, con la barra abajo y las manos afuera.",
         "Subí la barra hasta los hombros con los codos cerca del torso.",
         "Apretá el bíceps arriba y bajá lento.",
         "Extendé del todo los brazos sin soltar el control."],
        ["Balancear el tronco → codo quieto y subida sin impulso.",
         "Abrir los codos → codos cerca del torso.",
         "Soltar la bajada → bajá lento y controlá la barra."],
        ["Manos afuera.", "Codos cerca.", "Sin balanceo.", "Bajada lenta."],
        "Bíceps · Antebrazos",
        "3 series de 10-12 repeticiones, con 1 minuto de pausa. Nivel: principiante-intermedio.",
        "#Gimnasio #Biceps #CurlConBarra #AgarreAncho #Brazos #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.12, "dy": 150}, YT325)

# ═══ D326 · Press militar con agarre ancho ════════════════════════════════════
slug = "barbell-standing-wide-military-press"
s, S, J = load(slug)
WR = S(*J["RACK"]["W"]); WL = S(*J["LOCK"]["W"]); MBAD = S(*J["ARCH_BAD"]["H"])
F = [
    hook("GIMNASIO · HOMBROS", ["PRESS AGARRE", "ANCHO"], "Manos afuera",
         "Press militar con agarre ancho: las manos más abiertas que los hombros y los codos cerca del cuerpo.",
         [C("RACK"), TO("PRESS", 0.9, 0.7), TO("LOCK", 1.6, 0.7), TO("RACK", 3.0, 0.8)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS HOMBROS"], "Manos afuera",
         "De pie, con la barra apoyada en los hombros y las manos más abiertas que el ancho de los hombros.",
         [C("RACK")], [ring(WR, 42, 0.8), lab((60, 1210), "MANOS AFUERA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["EMPUJÁ", "ARRIBA"], "Sin usar las piernas",
         "Paso uno. Empujá la barra sobre la cabeza sin flexionar las piernas. Los codos viajan cerca del cuerpo.",
         [C("RACK"), TO("PRESS", 0.6, 0.7), TO("LOCK", 1.3, 0.7)],
         [arrow(WR, WL, 0.8, 1.2, [30, 0]), lab((60, 1250), "SIN IMPULSO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "AL RACK"], "Controlá la bajada",
         "Paso dos. Bajá la barra controlada hasta los hombros y repetí sin rebotar. La barra vuelve al mismo lugar.",
         [C("LOCK"), TO("PRESS", 0.6, 0.7), TO("RACK", 1.3, 0.8)],
         [arrow(WL, WR, 0.8, 1.1, [-30, 0]), lab((60, 1250), "BAJADA CONTROLADA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["ARQUEAR", "LA ESPALDA"], "Abdomen firme",
         "Así no. Si arqueás la espalda para empujar, la lumbar se lleva todo y la barra se va adelante.",
         [C("LOCK"), TO("ARCH_BAD", 0.5, 0.8)], [NO(), ring(MBAD, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Manos afuera", "Codos cerca", "Sin piernas", "Abdomen firme"],
         "Claves: manos afuera, codos cerca, sin impulso de piernas y abdomen firme.",
         [C("RACK"), {"seq": [["PRESS", 0.7], ["LOCK", 0.7], ["RACK", 0.8]], "at": 0.4, "until": "end"}], mn=8.0),
    reps(["4 X 6-8"], "Hombros y tríceps",
         "Cuatro series de seis a ocho con un minuto y medio de pausa. Peso que puedas empujar sin arquear.",
         ["1 · SUBÍ", "2 · BLOQUEÁ", "3 · BAJÁ"], [C("RACK"), {"seq": [["PRESS", 0.7], ["LOCK", 0.7], ["RACK", 0.8]], "at": 0.4, "until": "end"}], mn=7.0),
]
YT326 = {
    "titulo": "Press Militar con Agarre Ancho | Gimnasio",
    "tags": ["wide grip military press", "press militar agarre ancho", "press de hombros", "hombros",
             "deltoides", "tríceps", "barra", "gimnasio", "musculación", "press de pie"],
    "descripcion": yt_desc("Barbell Standing Wide Military Press",
        "press militar con agarre ancho", "manos afuera, codos cerca y sin usar las piernas",
        "¿Querés cambiar el estímulo del press? El agarre ancho reparte distinto el trabajo de hombros y tríceps.",
        ["Pies al ancho de la cadera y abdomen firme.",
         "Barra en agarre prono, manos más abiertas que los hombros.",
         "Elegí un peso que puedas empujar 6-8 veces sin arquear."],
        ["De pie, con la barra apoyada en los hombros y las manos afuera.",
         "Empujá la barra sobre la cabeza sin usar las piernas.",
         "Bloqueá arriba con los codos cerca y el abdomen firme.",
         "Bajá controlado hasta los hombros y repetí."],
        ["Arquear la espalda → abdomen firme y costillas abajo.",
         "Usar las piernas → empuje solo de hombros y tríceps.",
         "Abrir los codos → codos cerca del cuerpo."],
        ["Manos afuera.", "Codos cerca.", "Sin piernas.", "Abdomen firme."],
        "Deltoides · Tríceps · Espalda alta",
        "4 series de 6-8 repeticiones, con 1 minuto y medio de pausa. Nivel: intermedio.",
        "#Gimnasio #PressMilitar #Hombros #Deltoides #AgarreAncho #Barra #Entrenamiento")}
save(slug, F, {"pose": "LOCK", "grip": 0, "zoom": 0.9, "dy": 200}, YT326)

# ═══ D327 · Curl inverso con agarre ancho ═════════════════════════════════════
slug = "barbell-standing-wide-grip-curl"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WC = S(*J["CURL"]["W"]); WB = S(*J["SWING_BAD"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL INVERSO", "AGARRE ANCHO"], "Palmas abajo",
         "Curl inverso con agarre ancho: las palmas hacia abajo, las manos afuera y los codos pegados al cuerpo.",
         [C("DOWN"), TO("MID", 0.8, 0.6), TO("CURL", 1.5, 0.7), TO("DOWN", 2.6, 0.8), TO("CURL", 3.4, 0.6)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LA CADERA"], "Palmas abajo",
         "De pie, con la barra en agarre prono y las manos bien abiertas. Los brazos quedan extendidos y el torso firme.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "PALMAS ABAJO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ AL", "PECHO"], "Muñecas firmes",
         "Paso uno. Subí la barra hasta el pecho con los codos pegados al cuerpo. Las palmas miran hacia abajo.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("CURL", 1.1, 0.7)],
         [arrow(W0, WC, 0.8, 1.2, [40, 0]), lab((60, 1250), "MUÑECAS FIRMES", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Sin balanceo",
         "Paso dos. Bajá lento hasta estirar los brazos y repetí sin balancear el tronco. El agarre prono cansa rápido.",
         [C("CURL"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(WC, W0, 0.8, 1.1, [-40, 0]), lab((60, 1250), "SIN BALANCEO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El antebrazo trabaja solo",
         "Así no. Si te tirás atrás para subir, el bíceps y el antebrazo dejan de trabajar y la espalda se carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Palmas abajo", "Codos pegados", "Muñecas firmes", "Bajada lenta"],
         "Claves: palmas abajo, codos pegados, muñecas firmes y bajada lenta y controlada.",
         [C("DOWN"), updown("DOWN", "CURL")], mn=8.0),
    reps(["3 X 8-12"], "Bíceps y antebrazos",
         "Tres series de ocho a doce con un minuto de pausa. Usá un peso moderado: el agarre prono cansa rápido.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), updown("DOWN", "CURL")], mn=7.0),
]
YT327 = {
    "titulo": "Curl Inverso con Agarre Ancho | Gimnasio",
    "tags": ["barbell wide grip reverse curl", "curl inverso agarre ancho", "curl inverso", "curl con barra",
             "antebrazos", "bíceps", "barra", "gimnasio", "musculación", "brazos"],
    "descripcion": yt_desc("Barbell Standing Wide Grip Curl",
        "curl inverso con agarre ancho", "palmas abajo, codos pegados y bajada lenta",
        "¿Querés antebrazos más fuertes? El curl inverso con agarre ancho suma trabajo al antebrazo y al bíceps.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre prono, manos bien abiertas.",
         "Elegí un peso moderado: el agarre prono cansa rápido."],
        ["De pie, con la barra abajo y las palmas hacia abajo.",
         "Subí la barra hasta el pecho con los codos pegados.",
         "Apretá arriba y bajá lento hasta estirar los brazos.",
         "Mantené las muñecas firmes y el torso quieto."],
        ["Balancear el tronco → torso firme y sin impulso.",
         "Abrir los codos → codos pegados al cuerpo.",
         "Soltar la bajada → bajá lento y controlá la barra."],
        ["Palmas abajo.", "Codos pegados.", "Muñecas firmes.", "Bajada lenta."],
        "Bíceps · Antebrazos",
        "3 series de 8-12 repeticiones, con 1 minuto de pausa. Nivel: principiante-intermedio.",
        "#Gimnasio #CurlInverso #Antebrazos #Biceps #CurlConBarra #AgarreAncho #Entrenamiento")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.1, "dy": 150}, YT327)
