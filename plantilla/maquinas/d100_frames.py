# Dataset D100: elevación frontal (273), sentadilla Zercher (274), puente de glúteo (275),
# sentadilla hack (276) y sentadilla barra alta (277). Formato corto: 7 escenas.
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def load(slug):
    s = json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))
    return s, Stage(s["rig"]), {k: fk(v) for k, v in s["poses"].items()}


C = lambda p: {"cut": p, "at": 0}
TO = lambda p, at=0.6, dur=1.0: {"to": p, "at": at, "dur": dur}
def seqloop(a, b, ta=1.0, tb=1.3, at=0.4): return {"seq": [[a, ta], [b, tb]], "at": at, "until": "end"}
def squat_loop(at=0.4): return {"seq": [["HALF", 0.7], ["BOTTOM", 0.9], ["HALF", 0.6], ["STAND", 0.8]], "at": at, "until": "end"}
def bridge_loop(at=0.4): return {"seq": [["UP", 0.9], ["DOWN", 1.0]], "at": at, "until": "end"}


# ── 273 · Barbell Front Raise ────────────────────────────────────────────────
slug = "barbell-front-raise"
s, S, J = load(slug)
W0 = S(*J["DOWN"]["W"]); WT = S(*J["TOP"]["W"]); SBAD = S(*J["SWING_BAD"]["S"])
F = [
    hook("GIMNASIO · HOMBROS", ["ELEVACIÓN", "FRONTAL"], "Brazos estirados",
         "Elevación frontal con barra: subí la barra al frente con los brazos estirados hasta la altura de los hombros.",
         [C("DOWN"), TO("MID", 0.8, 0.6), TO("TOP", 1.5, 0.7), TO("DOWN", 2.6, 0.8)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS MUSLOS"], "Tronco quieto",
         "De pie, con la barra a la altura de los muslos y los brazos estirados. El tronco queda firme y los pies al piso.",
         [C("DOWN")], [ring(W0, 42, 0.8), lab((60, 1210), "BRAZOS ESTIRADOS", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ AL", "FRENTE"], "Hasta los hombros",
         "Paso uno. Subí la barra al frente con los brazos estirados, hasta la altura de los hombros. Sin balanceo.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("TOP", 1.1, 0.7)],
         [arrow(W0, WT, 0.8, 1.2, [40, 0]), lab((60, 1250), "HASTA LOS HOMBROS", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Mismo camino",
         "Paso dos. Bajá la barra lento por el mismo camino, controlando el descenso hasta los muslos.",
         [C("TOP"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(WT, W0, 0.8, 1.1, [-40, 0]), lab((60, 1250), "BAJADA CONTROLADA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El hombro trabaja solo",
         "Así no. Si te tirás atrás y usás el impulso, el deltoides deja de trabajar y la espalda carga.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(SBAD, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Brazos estirados", "Subida hasta los hombros",
                                 "Tronco y piernas quietos", "Bajada lenta y controlada"],
         "Claves: brazos estirados, subida hasta los hombros, tronco quieto y bajada lenta.",
         [C("DOWN"), seqloop("MID", "TOP")], mn=8.0),
    reps(["3 X 12–15"], "Deltoides anterior",
         "Tres series de doce a quince, con un minuto de pausa. Peso liviano: acá manda la técnica.",
         ["1 · SUBÍ", "2 · PARÁ", "3 · BAJÁ"], [C("DOWN"), seqloop("MID", "TOP")], mn=7.0),
]
YT273 = {
    "titulo": "Elevación Frontal con Barra | Gimnasio",
    "tags": ["barbell front raise", "elevación frontal", "elevación frontal con barra", "hombros",
             "deltoides anterior", "barra recta", "hombro", "gimnasio", "musculación", "hombros y brazos"],
    "descripcion": yt_desc("Barbell Front Raise",
        "elevación frontal con barra", "brazos estirados, hasta los hombros y sin balanceo",
        "¿Se te cargan los trapecios en la elevación frontal? Usá un peso liviano y subí sin balancear el tronco.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre prono, manos al ancho de los hombros.",
         "Elegí un peso liviano: la elevación frontal se hace con técnica, no con carga."],
        ["De pie, con la barra a la altura de los muslos y los brazos estirados.",
         "Subí la barra al frente con los brazos estirados, hasta la altura de los hombros.",
         "Hacé una pausa arriba y bajá lento por el mismo camino.",
         "Mantené el tronco y las piernas quietos todo el movimiento."],
        ["Balancear el tronco → tronco quieto y sin impulso.",
         "Subir más allá de los hombros → pará a la altura de los hombros.",
         "Doblar los codos → brazos estirados."],
        ["Brazos estirados.", "Subida hasta los hombros.", "Tronco y piernas quietos.", "Bajada lenta y controlada."],
        "Hombros · Deltoides anterior",
        "3 series de 12–15 repeticiones, con 1 minuto de pausa. Nivel: principiante.",
        "#Gimnasio #Hombros #ElevacionFrontal #Deltoides #Barra #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "TOP", "grip": 0, "zoom": 1.1, "dy": 170}, YT273)

# ── 274 · Barbell Full Zercher Squat ─────────────────────────────────────────
slug = "barbell-full-zercher-squat"
s, S, J = load(slug)
E0 = S(*J["STAND"]["E"]); HEEL = S(*J["HEELS_BAD"]["A"]); HIP0 = S(*J["STAND"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["SENTADILLA", "ZERCHER"], "Barra en los codos",
         "Sentadilla Zercher: la barra en el pliegue de los codos, los brazos cruzados y el pecho bien arriba.",
         [C("STAND"), TO("HALF", 1.0, 0.7), TO("BOTTOM", 1.6, 0.9), TO("HALF", 2.9, 0.6), TO("STAND", 3.5, 0.7)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS CODOS"], "Brazos cruzados",
         "Apoyá la barra en el pliegue de los codos y cruzá los brazos. El pecho sale adelante y la espalda queda firme.",
         [C("STAND")], [ring(E0, 46, 0.8), lab((60, 1210), "BRAZOS CRUZADOS", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ CON", "EL PECHO ARRIBA"], "Barra pegada",
         "Paso uno. Bajá en sentadilla manteniendo la barra pegada al cuerpo y el pecho arriba hasta pasar la paralela.",
         [C("STAND"), TO("HALF", 0.5, 0.6), TO("BOTTOM", 1.1, 0.8)],
         [arrow(HIP0, S(*J["BOTTOM"]["H"]), 0.8, 1.2, [-30, 0]), lab((60, 1250), "PECHO ARRIBA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SUBÍ", "EMPUJANDO"], "Codos altos",
         "Paso dos. Empujá el piso con los pies y subí manteniendo los codos altos y la barra contra el cuerpo.",
         [C("BOTTOM"), TO("HALF", 0.5, 0.6), TO("STAND", 1.2, 0.8)],
         [arrow(S(*J["BOTTOM"]["H"]), HIP0, 0.8, 1.0, [30, 0]), lab((60, 1250), "EMPUJÁ EL PISO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["LEVANTAR", "LOS TALONES"], "Pies enteros",
         "Así no. Si se te levantan los talones, el peso se va a las puntas y las rodillas sufren. Pies enteros.",
         [C("STAND"), TO("HEELS_BAD", 0.5, 0.8)], [NO(), ring(HEEL, 50, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra pegada al cuerpo", "Codos altos",
                                 "Pies enteros", "Subida pareja"],
         "Claves: barra pegada, codos altos, pies enteros y subida pareja.",
         [C("STAND"), squat_loop()], mn=8.0),
    reps(["4 X 8–10"], "Peso controlado",
         "Cuatro series de ocho a diez con un peso que puedas controlar. Empezá liviano: la barra castiga el tronco.",
         ["1 · BAJÁ", "2 · APRETÁ", "3 · SUBÍ"], [C("STAND"), squat_loop()], mn=7.0),
]
YT274 = {
    "titulo": "Sentadilla Zercher con Barra | Gimnasio",
    "tags": ["barbell full zercher squat", "sentadilla zercher", "zercher squat", "sentadilla",
             "cuádriceps", "glúteos", "core", "barra olímpica", "gimnasio", "piernas"],
    "descripcion": yt_desc("Barbell Full Zercher Squat",
        "sentadilla Zercher con barra", "barra en los codos, pecho arriba y pies enteros",
        "¿Querés una sentadilla que también te exija el core? La Zercher pone la barra adelante y todo el tronco tiene que sostenerla.",
        ["Pies al ancho de los hombros, puntas apenas hacia afuera.",
         "Barra en el pliegue de los codos, brazos cruzados.",
         "Empezá con poco peso: la posición de la barra cambia el equilibrio."],
        ["Apoyá la barra en el pliegue de los codos y cruzá los brazos.",
         "Pecho adelante, espalda firme y codos altos para sostener la barra.",
         "Bajá en sentadilla con la barra pegada al cuerpo hasta pasar la paralela.",
         "Subí empujando el piso con los pies enteros."],
        ["Levantar los talones → pies enteros y peso repartido.",
         "Bajar los codos → codos altos y barra pegada.",
         "Vencer el pecho → pecho arriba y abdomen firme."],
        ["Barra pegada al cuerpo.", "Codos altos.", "Pies enteros.", "Subida pareja."],
        "Cuádriceps · Glúteos · Core",
        "4 series de 8–10 repeticiones con 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #ZercherSquat #Sentadilla #Cuadriceps #Piernas #Core #Entrenamiento")}
save(slug, F, {"pose": "BOTTOM", "grip": 0, "zoom": 1.15, "dy": 130}, YT274)

# ── 275 · Barbell Glute Bridge ───────────────────────────────────────────────
slug = "barbell-glute-bridge"
s, S, J = load(slug)
H0 = S(*J["DOWN"]["H"]); H1 = S(*J["UP"]["H"]); HBAD = S(*J["ARCH_BAD"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["PUENTE DE", "GLÚTEO"], "Barra sobre la cadera",
         "Puente de glúteo con barra: subí la cadera empujando con los talones y apretá el glúteo arriba.",
         [C("DOWN"), TO("UP", 0.9, 0.7), TO("DOWN", 2.0, 0.8)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA SOBRE", "LA CADERA"], "Pies planos",
         "Acostate con la barra sobre la cadera y las manos sosteniéndola. Los pies quedan planos y las rodillas dobladas.",
         [C("DOWN")], [ring(H0, 44, 0.8), lab((60, 1210), "BARRA EN LA CADERA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ LA", "CADERA"], "Empujá con los talones",
         "Paso uno. Empujá con los talones y subí la cadera hasta alinear rodillas, cadera y hombros. Apretá el glúteo arriba.",
         [C("DOWN"), TO("UP", 0.6, 0.8)],
         [arrow(H0, H1, 0.8, 0.9, [40, 0]), lab((60, 1250), "APRETÁ ARRIBA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "CONTROLANDO"], "Sin soltar la barra",
         "Paso dos. Bajá la cadera controlando la barra y volvé a subir sin apoyar del todo. Mantené la tensión.",
         [C("UP"), TO("DOWN", 0.5, 0.8)],
         [arrow(H1, H0, 0.8, 0.9, [-40, 0]), lab((60, 1250), "BAJÁ LENTO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["ARQUEAR", "LA ESPALDA"], "Glúteo, no lumbar",
         "Así no. Si subís arqueando la espalda, el trabajo se va a la lumbar. Subí hasta la línea recta y nada más.",
         [C("DOWN"), TO("ARCH_BAD", 0.5, 0.8)], [NO(), ring(HBAD, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Pies planos y firmes", "Empujá con los talones",
                                 "Subí hasta la línea recta", "Apretá el glúteo arriba"],
         "Claves: pies planos, empujá con los talones, subí hasta la línea y apretá el glúteo.",
         [C("DOWN"), bridge_loop()], mn=8.0),
    reps(["3 X 10–12"], "Glúteo e isquios",
         "Tres series de diez a doce, con un minuto de pausa. Si la barra molesta en la cadera, usá una toalla.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), bridge_loop()], mn=7.0),
]
YT275 = {
    "titulo": "Puente de Glúteo con Barra | Gimnasio",
    "tags": ["barbell glute bridge", "puente de glúteo", "glute bridge", "glúteos", "isquiotibiales",
             "cadera", "barra", "gimnasio", "piernas", "glúteo y core"],
    "descripcion": yt_desc("Barbell Glute Bridge",
        "puente de glúteo con barra", "cadera arriba, glúteo apretado y espalda sin arquear",
        "¿Sentís que el puente de glúteo te trabaja la lumbar? Subí solo hasta la línea recta y apretá el glúteo, no la espalda.",
        ["Acostate con la barra sobre la cadera y una toalla si molesta.",
         "Pies planos, al ancho de la cadera, rodillas dobladas.",
         "Empezá con un peso que puedas sostener con las manos sin que la barra se mueva."],
        ["Acostate con la barra sobre la cadera y las manos sosteniéndola.",
         "Empujá con los talones y subí la cadera hasta alinear rodillas, cadera y hombros.",
         "Apretá el glúteo arriba un segundo.",
         "Bajá controlando y volvé a subir sin apoyar del todo."],
        ["Arquear la espalda → subí hasta la línea recta.",
         "Empujar con la punta de los pies → empujá con los talones.",
         "Soltar la bajada → bajada lenta y controlada."],
        ["Pies planos y firmes.", "Empujá con los talones.", "Subí hasta la línea recta.", "Apretá el glúteo arriba."],
        "Glúteos · Isquiotibiales · Core",
        "3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: principiante–intermedio.",
        "#Gimnasio #Gluteos #PuenteDeGluteo #GluteBridge #Cadera #Piernas #Entrenamiento")}
save(slug, F, {"pose": "UP", "grip": 0, "zoom": 1.08, "dy": 30}, YT275)

# ── 276 · Barbell Hack Squat ─────────────────────────────────────────────────
slug = "barbell-hack-squat"
s, S, J = load(slug)
W0 = S(*J["STAND"]["W"]); WB = S(*J["LEAN_BAD"]["W"]); HIP0 = S(*J["STAND"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["SENTADILLA", "HACK"], "Barra detrás de las piernas",
         "Sentadilla con barra detrás del cuerpo: la barra detrás de las piernas y las manos detrás de la cadera. Tronco derecho.",
         [C("STAND"), TO("HALF", 1.0, 0.7), TO("BOTTOM", 1.6, 0.9), TO("HALF", 2.9, 0.6), TO("STAND", 3.5, 0.7)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA DETRÁS", "DE LAS PIERNAS"], "Manos detrás",
         "Agachate, agarrá la barra detrás de las piernas con las manos detrás de la cadera y subí con la barra pegada.",
         [C("STAND")], [ring(W0, 44, 0.8), lab((60, 1210), "BARRA PEGADA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ", "EN SENTADILLA"], "Tronco derecho",
         "Paso uno. Bajá en sentadilla con el tronco lo más derecho posible, sin que la barra se separe de las piernas.",
         [C("STAND"), TO("HALF", 0.5, 0.6), TO("BOTTOM", 1.1, 0.8)],
         [arrow(HIP0, S(*J["BOTTOM"]["H"]), 0.8, 1.2, [-30, 0]), lab((60, 1250), "TRONCO ERGUIDO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SUBÍ", "PEGADA"], "Barra a los talones",
         "Paso dos. Empujá el piso y subí con la barra pegada a las piernas. No adelantes el pecho ni la barra.",
         [C("BOTTOM"), TO("HALF", 0.5, 0.6), TO("STAND", 1.2, 0.8)],
         [arrow(S(*J["BOTTOM"]["H"]), HIP0, 0.8, 1.0, [30, 0]), lab((60, 1250), "EMPUJÁ EL PISO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["VENCER EL", "TRONCO"], "Barra pegada",
         "Así no. Si adelantás el pecho y la barra se separa de las piernas, la espalda carga con todo el peso.",
         [C("STAND"), TO("LEAN_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra pegada a las piernas", "Tronco derecho",
                                 "Pies enteros", "Subida pareja"],
         "Claves: barra pegada a las piernas, tronco derecho, pies enteros y subida pareja.",
         [C("STAND"), squat_loop()], mn=8.0),
    reps(["4 X 8–10"], "Cuádriceps",
         "Cuatro series de ocho a diez con un peso controlado. Si el tronco se vence, bajá el peso.",
         ["1 · BAJÁ", "2 · APRETÁ", "3 · SUBÍ"], [C("STAND"), squat_loop()], mn=7.0),
]
YT276 = {
    "titulo": "Sentadilla Hack con Barra | Gimnasio",
    "tags": ["barbell hack squat", "sentadilla hack", "hack squat", "cuádriceps", "piernas",
             "barra detrás de las piernas", "barra", "gimnasio", "musculación", "sentadilla"],
    "descripcion": yt_desc("Barbell Hack Squat",
        "sentadilla hack con barra", "barra detrás de las piernas y tronco derecho",
        "¿Querés más cuádriceps sin cargar la espalda? La hack squat pone la barra detrás y te obliga a mantener el tronco derecho.",
        ["Barra en el piso, detrás de las piernas.",
         "Pies al ancho de la cadera, punta de pies apenas hacia afuera.",
         "Empezá con un peso que puedas subir y bajar sin adelantar el pecho."],
        ["Agachate y agarrá la barra detrás de las piernas, manos detrás de la cadera.",
         "Subí con la barra pegada y el tronco derecho.",
         "Bajá en sentadilla sin que la barra se separe de las piernas.",
         "Subí empujando el piso con los pies enteros."],
        ["Vencer el tronco → tronco derecho y barra pegada.",
         "Separar la barra de las piernas → barra pegada a los talones.",
         "Levantar los talones → pies enteros y peso repartido."],
        ["Barra pegada a las piernas.", "Tronco derecho.", "Pies enteros.", "Subida pareja."],
        "Cuádriceps · Glúteos",
        "4 series de 8–10 repeticiones con 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #HackSquat #Sentadilla #Cuadriceps #Piernas #Barra #Entrenamiento")}
save(slug, F, {"pose": "BOTTOM", "grip": 0, "zoom": 1.15, "dy": 180}, YT276)

# ── 277 · Barbell High Bar Squat ─────────────────────────────────────────────
slug = "barbell-high-bar-squat"
s, S, J = load(slug)
W0 = S(*J["STAND"]["W"]); WB = S(*J["LEAN_BAD"]["N"]); HIP0 = S(*J["STAND"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["SENTADILLA", "BARRA ALTA"], "Barra en los trapecios",
         "Sentadilla con barra alta: la barra en los trapecios y el tronco bien derecho. Más cuádriceps y menos espalda.",
         [C("STAND"), TO("HALF", 1.0, 0.7), TO("BOTTOM", 1.6, 0.9), TO("HALF", 2.9, 0.6), TO("STAND", 3.5, 0.7)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS TRAPECIOS"], "Codos abajo",
         "Apoyá la barra arriba, sobre los trapecios, con las manos firmes y los codos abajo. El pecho queda arriba.",
         [C("STAND")], [ring(W0, 44, 0.8), lab((60, 1210), "BARRA ARRIBA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ", "DERECHA"], "Pecho arriba",
         "Paso uno. Bajá en sentadilla con el tronco lo más derecho posible hasta que los muslos pasen la paralela.",
         [C("STAND"), TO("HALF", 0.5, 0.6), TO("BOTTOM", 1.1, 0.8)],
         [arrow(HIP0, S(*J["BOTTOM"]["H"]), 0.8, 1.2, [-30, 0]), lab((60, 1250), "MUSLOS A LA PARALELA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SUBÍ", "EMPUJANDO"], "Rodillas afuera",
         "Paso dos. Subí empujando el piso, con las rodillas hacia afuera y el pecho arriba. Extendé del todo.",
         [C("BOTTOM"), TO("HALF", 0.5, 0.6), TO("STAND", 1.2, 0.8)],
         [arrow(S(*J["BOTTOM"]["H"]), HIP0, 0.8, 1.0, [30, 0]), lab((60, 1250), "RODILLAS AFUERA", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["PECHO", "VENCIDO"], "Tronco derecho",
         "Así no. Si el pecho se vence y la barra se va adelante, la espalda baja carga de más. Tronco derecho.",
         [C("STAND"), TO("LEAN_BAD", 0.5, 0.8)], [NO(), ring(WB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra alta en los trapecios", "Tronco derecho",
                                 "Rodillas hacia afuera", "Subida pareja"],
         "Claves: barra alta, tronco derecho, rodillas afuera y subida pareja.",
         [C("STAND"), squat_loop()], mn=8.0),
    reps(["4 X 8–10"], "Peso técnico",
         "Cuatro series de ocho a diez con un peso que puedas controlar hasta la paralela. Técnica primero.",
         ["1 · BAJÁ", "2 · APRETÁ", "3 · SUBÍ"], [C("STAND"), squat_loop()], mn=7.0),
]
YT277 = {
    "titulo": "Sentadilla con Barra Alta | Gimnasio",
    "tags": ["barbell high bar squat", "sentadilla barra alta", "high bar squat", "sentadilla",
             "cuádriceps", "piernas", "barra olímpica", "gimnasio", "musculación", "fuerza"],
    "descripcion": yt_desc("Barbell High Bar Squat",
        "sentadilla con barra alta", "barra en los trapecios, tronco derecho y rodillas afuera",
        "¿Querés más cuádriceps en la sentadilla? Con la barra alta el tronco queda más derecho y las piernas hacen más trabajo.",
        ["Pies al ancho de los hombros, puntas apenas hacia afuera.",
         "Barra arriba, sobre los trapecios, manos firmes.",
         "Elegí un peso que puedas bajar hasta pasar la paralela sin vencer el pecho."],
        ["Apoyá la barra sobre los trapecios con los codos abajo.",
         "Bajá en sentadilla con el tronco derecho y las rodillas hacia afuera.",
         "Pasá la paralela y subí empujando el piso con los pies enteros.",
         "Extendé las piernas del todo arriba sin adelantar el pecho."],
        ["Pecho vencido → tronco derecho y abdomen firme.",
         "Rodillas hacia adentro → rodillas hacia afuera.",
         "Levantar los talones → pies enteros y peso repartido."],
        ["Barra alta en los trapecios.", "Tronco derecho.", "Rodillas hacia afuera.", "Subida pareja."],
        "Cuádriceps · Glúteos · Core",
        "4 series de 8–10 repeticiones con 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #Sentadilla #HighBarSquat #Cuadriceps #Piernas #BarraOlimpica #Entrenamiento")}
save(slug, F, {"pose": "BOTTOM", "grip": 0, "zoom": 1.18, "dy": 120}, YT277)
