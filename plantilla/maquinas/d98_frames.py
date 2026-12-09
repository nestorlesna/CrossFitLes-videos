# Dataset D98: curl alternado con barra (265), curl con apoyabrazos (266) y cargada y press (267).
# Formato corto: 7 escenas por video (hook, posición, 2 pasos, así no, claves, reps).
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def load(slug):
    s = json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))
    return s, Stage(s["rig"]), {k: fk(v) for k, v in s["poses"].items()}


C = lambda p: {"cut": p, "at": 0}
TO = lambda p, at=0.6, dur=1.0: {"to": p, "at": at, "dur": dur}
def seqloop(a, b, ta=1.1, tb=1.6, at=0.4): return {"seq": [[a, ta], [b, tb]], "at": at, "until": "end"}


def alt_loop(at=0.3):
    return {"seq": [["DOWN", 0.7], ["CURL_N", 0.9], ["DOWN", 0.6], ["CURL_F", 0.9]], "at": at, "until": "end"}


# ── 265 · Barbell Alternate Biceps Curl ───────────────────────────────────────
slug = "barbell-alternate-biceps-curl"
s, S, J = load(slug)
E0 = S(*J["DOWN"]["E"]); SW = S(*J["SWING_BAD"]["H"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL", "ALTERNADO"], "Un brazo por vez",
         "Curl alternado con barra: subí un brazo por vez, con el codo quieto al costado. El otro brazo queda extendido.",
         [C("DOWN"), alt_loop()]),
    step("POSICIÓN INICIAL", ["BARRA", "ABAJO"], "Codos al costado",
         "De pie, con la barra en agarre supino y los brazos extendidos. El codo queda pegado al costado, sin moverse.",
         [C("DOWN")], [ring(E0, 44, 0.8), lab((950, 1330), "CODO QUIETO", "end", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ UN", "BRAZO"], "El otro queda abajo",
         "Paso uno. Subí un brazo flexionando el codo, sin mover el hombro ni el tronco. La muñeca queda firme.",
         [C("DOWN"), TO("CURL_N", 0.6, 0.9)],
         [arrow(S(70, -460), S(150, -710), 0.8, 1.0, [40, -20]), lab((60, 1180), "SUBÍ UN LADO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ Y", "CAMBIÁ"], "Apretá arriba",
         "Paso dos. Apretá arriba, bajá lento hasta estirar el brazo y subí con el otro lado.",
         [C("CURL_N"), TO("DOWN", 0.5, 0.7), TO("CURL_F", 1.2, 0.9)],
         [arrow(S(150, -710), S(70, -460), 0.8, 0.7, [-40, 20]), lab((60, 1180), "BAJÁ LENTO", "start", 0.9)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El codo quieto",
         "Así no. Si tirás el cuerpo atrás para subir la barra, el impulso hace el trabajo y el bíceps no.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(SW, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Codo quieto al costado", "Subida sin balanceo",
                                "Apretá arriba un segundo", "Bajada lenta y controlada"],
         "Claves: codo quieto, subida sin balanceo, apretá arriba y bajada controlada.",
         [C("DOWN"), alt_loop()], mn=8.0),
    reps(["3 X 10–12"], "Por brazo",
         "Tres series de diez a doce por brazo, con un minuto de pausa. Si la última sube fácil, subí peso.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · CAMBIÁ"], [C("DOWN"), alt_loop()], mn=7.0),
]
YT265 = {
    "titulo": "Curl de Bíceps Alternado con Barra | Gimnasio",
    "tags": ["barbell alternate biceps curl", "curl alternado", "curl de bíceps con barra", "bíceps", "brazos",
             "barra olímpica", "curl alternado con barra", "gimnasio", "musculación", "bíceps y antebrazos"],
    "descripcion": yt_desc("Barbell Alternate Biceps Curl",
        "curl de bíceps alternado con barra", "un brazo por vez, codos fijos y rango completo",
        "¿Subís la barra con los dos brazos y el peso se te escapa? Alternar te obliga a frenar, apretar cada bíceps y controlar la bajada.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre supino, manos al ancho de los hombros.",
         "Elegí un peso que puedas subir 10–12 veces por brazo, sin balancear el tronco."],
        ["De pie, con la barra abajo y los brazos extendidos, el codo pegado al costado.",
         "Subí un brazo flexionando el codo, sin mover el hombro ni el tronco.",
         "Apretá arriba, bajá lento hasta estirar el brazo y subí con el otro lado.",
         "Alterná los brazos en cada repetición."],
        ["Balancear el tronco → el codo quieto y la subida sin impulso.",
         "Abrir el codo hacia adelante → el codo queda al costado.",
         "Soltar la bajada → bajá lento y controlá la barra."],
        ["Codo quieto al costado.", "Subida sin balanceo.", "Apretá arriba un segundo.", "Bajada lenta y controlada."],
        "Bíceps · Antebrazos",
        "3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: principiante–intermedio.",
        "#Gimnasio #Biceps #CurlConBarra #Brazos #Musculacion #Entrenamiento #Gym")}
save(slug, F, {"pose": "CURL_N", "grip": 0, "zoom": 1.12, "dy": 150}, YT265)

# ── 266 · Barbell Biceps Curl (With Arm Blaster) ──────────────────────────────
slug = "barbell-biceps-curl-with-arm-blaster"
s, S, J = load(slug)
E0 = S(*J["DOWN"]["E"]); E1 = S(*J["ELBOW_BAD"]["E"]); BAR = S(*J["DOWN"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL CON", "APOYABRAZOS"], "Codos fijos en la tabla",
         "Curl con soporte de brazos: los codos quedan fijos sobre la tabla y el bíceps hace todo el trabajo.",
         [C("DOWN"), seqloop("MID", "CURL", 0.9, 1.2)]),
    step("POSICIÓN INICIAL", ["CODO EN", "LA TABLA"], "Brazos estirados",
         "Colgá el soporte de brazos del cuello y apoyá los codos en la tabla. La barra queda abajo, con los brazos estirados.",
         [C("DOWN")], [ring(E0, 46, 0.8), ring(BAR, 40, 2.0), lab((60, 1150), "CODO EN LA TABLA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ", "LA BARRA"], "Sin despegar el codo",
         "Paso uno. Subí la barra curvando los codos, sin despegarlos de la tabla. El tronco queda quieto.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("CURL", 1.1, 0.7)],
         [arrow(S(70, -470), S(90, -720), 0.8, 1.0, [40, -20]), lab((60, 1180), "CODO FIJO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Apretá arriba",
         "Paso dos. Apretá arriba un segundo y bajá lento hasta estirar el brazo. El codo no se mueve.",
         [C("CURL"), TO("MID", 0.5, 0.8), TO("DOWN", 1.4, 0.9)],
         [arrow(S(95, -735), S(70, -470), 0.8, 1.1, [-40, 20]), lab((60, 1180), "BAJADA LENTA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["CODOS", "SUELTOS"], "Pegados a la tabla",
         "Así no. Si separás los codos de la tabla y bajás los hombros, entra el impulso y el bíceps pierde tensión.",
         [C("DOWN"), TO("ELBOW_BAD", 0.5, 0.8)], [NO(), ring(E1, 46, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Codos pegados a la tabla", "Hombros abajo y quietos",
                                "Subida sin impulso", "Bajada lenta y completa"],
         "Claves: codos pegados a la tabla, hombros abajo, subida controlada y bajada lenta.",
         [C("DOWN"), seqloop("MID", "CURL", 0.9, 1.2)], mn=8.0),
    reps(["3 X 10–12"], "Contracción máxima",
         "Tres series de diez a doce, con un minuto de pausa. El soporte deja el bíceps solo.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), seqloop("MID", "CURL", 0.9, 1.2)], mn=7.0),
]
YT266 = {
    "titulo": "Curl de Bíceps con Apoyabrazos | Gimnasio",
    "tags": ["barbell biceps curl with arm blaster", "curl con apoyabrazos", "arm blaster", "curl de bíceps",
             "bíceps", "brazos", "barra olímpica", "gimnasio", "musculación", "aislamiento de bíceps"],
    "descripcion": yt_desc("Barbell Biceps Curl (With Arm Blaster)",
        "curl de bíceps con apoyabrazos", "codos fijos en la tabla y cero balanceo",
        "¿El curl te mueve todo el cuerpo? El apoyabrazos deja los codos fijos y aísla el bíceps de verdad.",
        ["Colgá el apoyabrazos del cuello y ajustalo a la altura del pecho.",
         "Barra en agarre supino, manos al ancho de los hombros.",
         "Apoyá los codos en la tabla con la barra abajo, brazos estirados."],
        ["De pie, con los codos apoyados en la tabla y la barra abajo.",
         "Subí la barra curvando los codos, sin despegarlos de la tabla.",
         "Apretá arriba un segundo y bajá lento hasta estirar el brazo.",
         "El tronco y los hombros quedan quietos todo el movimiento."],
        ["Separar los codos de la tabla → codos pegados al soporte.",
         "Bajar los hombros y encogerse → hombros abajo y quietos.",
         "Impulsar con la espalda → subida controlada, sin balanceo."],
        ["Codos pegados a la tabla.", "Hombros abajo y quietos.", "Apretá arriba un segundo.", "Bajá lento y completo."],
        "Bíceps · Antebrazos",
        "3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: principiante–intermedio.",
        "#Gimnasio #Biceps #CurlConBarra #Brazos #Apoyabrazos #Musculacion #Gym")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.12, "dy": 150}, YT266)

# ── 267 · Barbell Clean and Press ─────────────────────────────────────────────
slug = "barbell-clean-and-press"
s, S, J = load(slug)
CLEAN = [TO("SETUP", 0, 0.1), TO("KNEE", 0.5, 0.6), TO("HIP", 1.1, 0.3), TO("EXT", 1.4, 0.18),
         TO("PULL_C", 1.58, 0.16), TO("RACK_Q", 1.74, 0.24), TO("RACK", 2.4, 0.6)]
PRESS = [TO("PRESS_MID", 0.6, 0.55), TO("OH_ST", 1.2, 0.7)]
HANDS = S(*J["ARMS_BAD"]["W"])
SET = J["SETUP"]
BACK = S((SET["S"][0] + SET["H"][0]) / 2, (SET["S"][1] + SET["H"][1]) / 2)
F = [
    hook("GIMNASIO · PIERNAS", ["CLEAN", "AND PRESS"], "Del piso arriba de la cabeza",
         "Cargada y press: del piso a los hombros y de ahí arriba de la cabeza, con la barra pegada al cuerpo.",
         [C("SETUP")] + CLEAN + [TO("PRESS_MID", 3.4, 0.5), TO("OH_ST", 4.0, 0.7)], 5.4),
    step("POSICIÓN INICIAL", ["BARRA EN", "EL PISO"], "Espalda firme",
         "Con la barra en el piso y el agarre un poco más ancho que los hombros, la espalda firme y los hombros delante.",
         [C("SETUP")], [ring(BACK, 54, 0.8), lab((60, 1150), "ESPALDA FIRME", "start", 1.0)], 5.2),
    step("PASO 1 / 2", ["LA", "CARGADA"], "Barra pegada",
         "Paso uno. Empujá con los talones y subí la barra pegada. Extendé de golpe y recibila en el pecho.",
         [C("SETUP")] + CLEAN,
         [arrow(S(30, -75), S(30, -740), 0.8, 1.8, [40, 0]), lab((60, 1280), "BARRA PEGADA", "start", 1.0)], 5.8, numeral="1"),
    step("PASO 2 / 2", ["PRESS Y", "BLOQUEO"], "Sin arquear",
         "Paso dos. Desde el pecho, empujá la barra arriba de la cabeza hasta bloquear los codos y bajá controlando.",
         [C("RACK")] + PRESS,
         [arrow(S(12, -760), S(-10, -1080), 0.8, 0.9, [40, 0]), lab((60, 1280), "BLOQUEÁ ARRIBA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["TIRAR CON", "LOS BRAZOS"], "Primero las piernas",
         "Así no. Si tirás con los brazos antes de estirar las piernas, la barra se adelanta y la espalda carga.",
         [C("HIP"), TO("ARMS_BAD", 0.6, 0.8)], [NO(), ring(HANDS, 48, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra pegada al cuerpo", "Extensión completa de piernas",
                                "Recepción en el pecho", "Press vertical y bloqueo"],
         "Claves: barra pegada, extensión completa, la barra al pecho y bloqueo firme.",
         [C("RACK"), TO("OH_ST", 0.6, 0.7), TO("RACK", 2.0, 0.8)], mn=8.4),
    reps(["5 REPS"], "Peso técnico",
         "Cinco repeticiones con un peso que puedas repetir. Técnica primero: si se desarma, bajá el peso.",
         ["1 · CARGÁ", "2 · PRENSÁ", "3 · BAJÁ"], [C("SETUP")] + CLEAN + PRESS + [TO("SETUP", 2.6, 0.9)], mn=7.2),
]
YT267 = {
    "titulo": "Cargada y Press con Barra | Gimnasio",
    "tags": ["barbell clean and press", "cargada y press", "clean and press", "cargada", "press militar",
             "levantamiento olímpico", "barra olímpica", "piernas y hombros", "gimnasio", "fuerza"],
    "descripcion": yt_desc("Barbell Clean and Press",
        "cargada y press con barra", "del piso a los hombros y de ahí arriba de la cabeza",
        "¿La barra se te va adelante en la cargada? El secreto es subirla pegada, extender las piernas y recibirla en el pecho antes de press.",
        ["Barra en el piso, agarre un poco más ancho que los hombros.",
         "Pies al ancho de la cadera, espalda firme y hombros delante de la barra.",
         "Empezá liviano: la técnica manda más que el peso."],
        ["Con la barra en el piso, flexioná rodillas y caderas y agarrá la barra.",
         "Empujá con los talones y subí la barra pegada al cuerpo.",
         "Extendé las piernas de golpe y recibí la barra en el pecho, codos adelante.",
         "Desde el pecho, empujá la barra arriba hasta bloquear y bajá controlando."],
        ["Tirar con los brazos antes de estirar las piernas → primero las piernas.",
         "Separar la barra del cuerpo → barra pegada y cerca.",
         "Arquear la espalda en el bloqueo → abdomen firme y costillas abajo."],
        ["Barra pegada al cuerpo.", "Extensión completa de piernas.", "Recepción en el pecho, codos adelante.",
         "Press vertical y bloqueo firme."],
        "Piernas · Glúteos · Hombros · Tríceps",
        "3–5 series de 5 repeticiones con un peso técnico, 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #CargadaYPress #CleanAndPress #Fuerza #BarraOlimpica #Hombros #Entrenamiento")}
save(slug, F, {"pose": "OH_ST", "grip": 0, "zoom": 1.05, "dy": 170}, YT267)
