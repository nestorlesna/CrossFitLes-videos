# Dataset D99: sentadilla frontal agarre de cargada (268), curl con barra (269), drag curl (270),
# elevación de talones con barra (271) y sentadilla frontal al pecho (272). Formato corto: 7 escenas.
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
def calf_loop(at=0.4): return {"seq": [["UP", 0.8], ["STRETCH", 1.0]], "at": at, "until": "end"}


# ── 268 · Barbell Clean Grip Front Squat ─────────────────────────────────────
slug = "barbell-clean-grip-front-squat"
s, S, J = load(slug)
E0 = S(*J["STAND"]["E"]); EB = S(*J["ELBOWS_BAD"]["E"]); HIP0 = S(*J["STAND"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["SENTADILLA", "FRONTAL"], "Agarre de cargada",
         "Sentadilla frontal con agarre de cargada: la barra en los hombros y los codos bien altos. Bajá firme y subí parejo.",
         [C("STAND"), TO("HALF", 1.0, 0.7), TO("BOTTOM", 1.6, 0.9), TO("HALF", 2.9, 0.6), TO("STAND", 3.5, 0.7)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LOS HOMBROS"], "Codos bien altos",
         "Apoyá la barra en los hombros y subí bien los codos. Las manos quedan debajo de la barra y el pecho arriba.",
         [C("STAND")], [ring(E0, 46, 0.8), lab((60, 1210), "CODOS ARRIBA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ CON", "EL PECHO"], "Tronco vertical",
         "Paso uno. Bajá con el tronco vertical hasta pasar la paralela, sin que los codos caigan ni la barra se adelante.",
         [C("STAND"), TO("HALF", 0.5, 0.6), TO("BOTTOM", 1.1, 0.8)],
         [arrow(HIP0, S(*J["BOTTOM"]["H"]), 0.8, 1.2, [-30, 0]), lab((60, 1250), "BAJÁ FIRME", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SUBÍ", "EMPUJANDO"], "Codos altos",
         "Paso dos. Empujá con los pies y subí extendiendo las piernas. Mantené los codos altos y el pecho arriba hasta el final.",
         [C("BOTTOM"), TO("HALF", 0.5, 0.6), TO("STAND", 1.2, 0.8)],
         [arrow(S(*J["BOTTOM"]["H"]), HIP0, 0.8, 1.0, [30, 0]), lab((60, 1250), "EMPUJÁ EL PISO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["CODOS", "CAÍDOS"], "La barra se va",
         "Así no. Si bajás los codos, la barra se va adelante, el pecho se vence y la espalda carga de más.",
         [C("STAND"), TO("ELBOWS_BAD", 0.5, 0.8)], [NO(), ring(EB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Codos bien altos", "Tronco vertical", "Bajar hasta pasar la paralela",
                                 "Subir empujando el piso"],
         "Claves: codos altos, tronco vertical, pasá la paralela y subí empujando el piso.",
         [C("STAND"), squat_loop()], mn=8.0),
    reps(["4 X 8–10"], "Peso técnico",
         "Cuatro series de ocho a diez con un peso que puedas controlar. Si los codos caen, bajá el peso.",
         ["1 · BAJÁ", "2 · APRETÁ", "3 · SUBÍ"], [C("STAND"), squat_loop()], mn=7.0),
]
YT268 = {
    "titulo": "Sentadilla Frontal con Barra (Agarre de Cargada) | Gimnasio",
    "tags": ["barbell clean grip front squat", "sentadilla frontal", "front squat", "agarre de cargada",
             "cuádriceps", "piernas", "barra olímpica", "sentadilla", "gimnasio", "fuerza"],
    "descripcion": yt_desc("Barbell Clean Grip Front Squat",
        "sentadilla frontal con agarre de cargada", "codos altos, tronco vertical y profundidad",
        "¿Se te vence el pecho en la sentadilla frontal? El secreto es sostener la barra con los codos bien altos.",
        ["Pies al ancho de los hombros, punta de pies apenas hacia afuera.",
         "Barra apoyada en los hombros, manos en agarre de cargada (dedos debajo de la barra).",
         "Empezá con un peso que puedas bajar hasta pasar la paralela sin vencerte."],
        ["Apoyá la barra en los hombros y subí los codos para que quede firme.",
         "Bajá con el tronco vertical, rodillas hacia afuera, hasta pasar la paralela.",
         "Subí empujando el piso con los pies enteros.",
         "Mantené los codos altos y el pecho arriba todo el recorrido."],
        ["Bajar los codos → codos bien altos y barra pegada.",
         "Vencer el pecho → tronco vertical y abdomen firme.",
         "Levantar los talones → pies enteros y peso repartido."],
        ["Codos bien altos.", "Tronco vertical.", "Bajá hasta pasar la paralela.", "Subí empujando el piso."],
        "Cuádriceps · Glúteos · Core",
        "4 series de 8–10 repeticiones con 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #SentadillaFrontal #FrontSquat #Cuadriceps #Piernas #BarraOlimpica #Entrenamiento")}
save(slug, F, {"pose": "BOTTOM", "grip": 0, "zoom": 1.18, "dy": 120}, YT268)

# ── 269 · Barbell Curl ───────────────────────────────────────────────────────
slug = "barbell-curl"
s, S, J = load(slug)
E0 = S(*J["DOWN"]["E"]); SW = S(*J["SWING_BAD"]["S"]); BARD = S(*J["DOWN"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["CURL CON", "BARRA"], "Los dos brazos juntos",
         "Curl de bíceps con barra: subí los dos brazos juntos, con el codo quieto al costado y el tronco firme.",
         [C("DOWN"), seqloop("MID", "CURL")], 5.2),
    step("POSICIÓN INICIAL", ["BARRA", "ABAJO"], "Codo pegado",
         "De pie, con la barra en agarre supino y los brazos extendidos. El codo queda pegado al costado, sin moverse.",
         [C("DOWN")], [ring(E0, 44, 0.8), ring(BARD, 40, 2.0), lab((60, 1210), "CODO QUIETO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ LA", "BARRA"], "Sin mover el codo",
         "Paso uno. Subí la barra doblando los codos, sin mover los hombros ni el tronco. La muñeca queda firme.",
         [C("DOWN"), TO("MID", 0.5, 0.6), TO("CURL", 1.1, 0.7)],
         [arrow(S(*J["DOWN"]["W"]), S(*J["MID"]["W"]), 0.8, 1.0, [40, -20]), lab((60, 1250), "SUBÍ PAREJO", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ", "LENTO"], "Apretá arriba",
         "Paso dos. Apretá arriba un segundo y bajá lento hasta estirar los brazos. El codo no se mueve.",
         [C("CURL"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(S(*J["MID"]["W"]), S(*J["DOWN"]["W"]), 0.8, 1.0, [-40, 20]), lab((60, 1250), "BAJÁ LENTO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["BALANCEAR", "EL TRONCO"], "El impulso hace el trabajo",
         "Así no. Si te tirás atrás para subir la barra, el impulso hace el trabajo y el bíceps casi no participa.",
         [C("DOWN"), TO("SWING_BAD", 0.5, 0.8)], [NO(), ring(SW, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Codo quieto al costado", "Subida sin balanceo",
                                 "Apretá arriba un segundo", "Bajada lenta y completa"],
         "Claves: codo quieto, subida sin balanceo, apretá arriba y bajada lenta.",
         [C("DOWN"), seqloop("MID", "CURL")], mn=8.0),
    reps(["3 X 8–12"], "Rango completo",
         "Tres series de ocho a doce, con un minuto de pausa. El último par de reps tiene que costar.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), seqloop("MID", "CURL")], mn=7.0),
]
YT269 = {
    "titulo": "Curl de Bíceps con Barra | Gimnasio",
    "tags": ["barbell curl", "curl con barra", "curl de bíceps", "bíceps", "brazos", "barra recta",
             "curl de pie", "gimnasio", "musculación", "bíceps y antebrazos"],
    "descripcion": yt_desc("Barbell Curl",
        "curl de bíceps con barra", "codos fijos, rango completo y bajada controlada",
        "¿Subís la barra y el cuerpo se balancea? El codo quieto y la bajada lenta son la mitad del resultado.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre supino, manos al ancho de los hombros.",
         "Elegí un peso que puedas subir 8–12 veces sin balancear el tronco."],
        ["De pie, con la barra abajo y los brazos extendidos.",
         "Subí la barra doblando los codos, sin mover los hombros ni el tronco.",
         "Apretá arriba un segundo y bajá lento hasta estirar los brazos.",
         "Repetí sin soltar la tensión en la bajada."],
        ["Balancear el tronco → codo quieto y subida sin impulso.",
         "Abrir los codos hacia adelante → codos al costado.",
         "Soltar la bajada → bajá lento y controlá la barra."],
        ["Codo quieto al costado.", "Subida sin balanceo.", "Apretá arriba un segundo.", "Bajada lenta y completa."],
        "Bíceps · Antebrazos",
        "3 series de 8–12 repeticiones, con 1 minuto de pausa. Nivel: principiante–intermedio.",
        "#Gimnasio #Biceps #CurlConBarra #Brazos #Musculacion #Entrenamiento #Gym")}
save(slug, F, {"pose": "CURL", "grip": 0, "zoom": 1.12, "dy": 160}, YT269)

# ── 270 · Barbell Drag Curl ──────────────────────────────────────────────────
slug = "barbell-drag-curl"
s, S, J = load(slug)
E0 = S(*J["DOWN"]["E"]); EB = S(*J["ELBOW_BAD"]["E"]); WTOP = S(*J["TOP"]["W"])
F = [
    hook("GIMNASIO · BRAZOS", ["DRAG", "CURL"], "La barra pegada al cuerpo",
         "Curl de arrastre: la barra sube pegada al tronco y los codos van atrás. El peso no se separa del cuerpo.",
         [C("DOWN"), seqloop("MID", "TOP")], 5.2),
    step("POSICIÓN INICIAL", ["BARRA", "ABAJO"], "Brazos estirados",
         "De pie, con la barra a la altura de los muslos y los brazos extendidos. El peso queda cerca del cuerpo.",
         [C("DOWN")], [ring(E0, 44, 0.8), lab((60, 1210), "PEGADA AL CUERPO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ", "ARRASTRANDO"], "Codos van atrás",
         "Paso uno. Arrastrá la barra pegada al cuerpo mientras los codos suben y van hacia atrás. No separes el peso del tronco.",
         [C("DOWN"), TO("MID", 0.5, 0.7), TO("TOP", 1.2, 0.8)],
         [arrow(S(*J["DOWN"]["W"]), WTOP, 0.8, 1.2, [40, 0]), lab((60, 1250), "CODO ATRÁS", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ POR", "EL MISMO CAMINO"], "Apretá arriba",
         "Paso dos. Apretá arriba un segundo y bajá la barra rozando el cuerpo hasta estirar los brazos.",
         [C("TOP"), TO("MID", 0.5, 0.7), TO("DOWN", 1.3, 0.8)],
         [arrow(WTOP, S(*J["DOWN"]["W"]), 0.8, 1.1, [-40, 0]), lab((60, 1250), "ROZANDO EL TRONCO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["CODO", "ADELANTE"], "La barra se aleja",
         "Así no. Si el codo va adelante y la barra se separa del cuerpo, el movimiento se convierte en un curl común.",
         [C("DOWN"), TO("ELBOW_BAD", 0.5, 0.8)], [NO(), ring(EB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra pegada al tronco", "Codos viajan hacia atrás",
                                 "Sin balanceo del tronco", "Bajada lenta y controlada"],
         "Claves: barra pegada, codos atrás, tronco quieto y bajada lenta.",
         [C("DOWN"), seqloop("MID", "TOP")], mn=8.0),
    reps(["3 X 10–12"], "Tensión constante",
         "Tres series de diez a doce, con un minuto de pausa. Bajá el peso si la barra se separa del cuerpo.",
         ["1 · ARRASTRÁ", "2 · APRETÁ", "3 · BAJÁ"], [C("DOWN"), seqloop("MID", "TOP")], mn=7.0),
]
YT270 = {
    "titulo": "Drag Curl con Barra | Gimnasio",
    "tags": ["barbell drag curl", "drag curl", "curl con barra", "curl de bíceps", "bíceps", "brazos",
             "barra recta", "gimnasio", "musculación", "aislamiento de bíceps"],
    "descripcion": yt_desc("Barbell Drag Curl",
        "drag curl con barra", "barra pegada al cuerpo y codos hacia atrás",
        "¿El curl de siempre ya no te da nada? El drag curl cambia el ángulo: la barra sube rozando el tronco y los codos van atrás.",
        ["Pies al ancho de la cadera y rodillas apenas flexionadas.",
         "Barra en agarre supino, manos al ancho de los hombros.",
         "Usá menos peso que en el curl común: acá manda la tensión, no la carga."],
        ["De pie, con la barra a la altura de los muslos y los brazos extendidos.",
         "Arrastrá la barra pegada al cuerpo mientras los codos suben y van hacia atrás.",
         "Apretá arriba y bajá la barra rozando el tronco hasta estirar los brazos.",
         "Mantené la barra siempre en contacto con el cuerpo."],
        ["Codo adelante → el codo viaja hacia atrás.",
         "Separar la barra del tronco → barra pegada de principio a fin.",
         "Balancear el tronco → tronco quieto y sin impulso."],
        ["Barra pegada al tronco.", "Codos viajan hacia atrás.", "Sin balanceo del tronco.", "Bajada lenta y controlada."],
        "Bíceps · Antebrazos",
        "3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
        "#Gimnasio #DragCurl #Biceps #CurlConBarra #Brazos #Musculacion #Entrenamiento")}
save(slug, F, {"pose": "TOP", "grip": 0, "zoom": 1.12, "dy": 170}, YT270)

# ── 271 · Barbell Floor Calf Raise ───────────────────────────────────────────
slug = "barbell-floor-calf-raise"
s, S, J = load(slug)
ANK = S(*J["STRETCH"]["A"]); HEEL = S(*J["UP"]["A"]); KN = S(*J["HALF_BAD"]["K"])
F = [
    hook("GIMNASIO · PIERNAS", ["TALONES", "CON BARRA"], "Gemelos completos",
         "Elevación de talones con barra: subí lo más alto posible y bajá hasta el piso. El movimiento sale del tobillo.",
         [C("STRETCH"), TO("UP", 0.9, 0.6), TO("STRETCH", 1.8, 0.7), TO("UP", 2.5, 0.6)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA EN", "LA ESPALDA"], "Pies al piso",
         "Apoyá la barra en la espalda alta y separá los pies al ancho de la cadera, con los talones bien apoyados.",
         [C("STRETCH")], [ring(ANK, 42, 0.8), lab((60, 1210), "PIES AL PISO", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["SUBÍ LOS", "TALONES"], "Todo el tobillo",
         "Paso uno. Subí los talones lo más alto posible, con las rodillas casi rectas. Apretá el gemelo arriba.",
         [C("STRETCH"), TO("UP", 0.6, 0.7)],
         [arrow(ANK, HEEL, 0.8, 1.0, [40, 0]), lab((60, 1250), "SUBÍ BIEN ARRIBA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["BAJÁ HASTA", "EL PISO"], "Estirá el gemelo",
         "Paso dos. Bajá lento hasta que los talones toquen el piso y sentí el estiramiento completo del gemelo.",
         [C("UP"), TO("STRETCH", 0.5, 0.8)],
         [arrow(HEEL, ANK, 0.8, 1.0, [-40, 0]), lab((60, 1250), "TALONES AL PISO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["DOBLAR", "LAS RODILLAS"], "Rodillas casi rectas",
         "Así no. Si doblás las rodillas y hacés medias repeticiones, el gemelo no llega ni a estirarse ni a contraerse.",
         [C("STRETCH"), TO("HALF_BAD", 0.5, 0.8)], [NO(), ring(KN, 50, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Rodillas casi rectas", "Subida máxima",
                                 "Talones bien abajo", "Sin rebotes"],
         "Claves: rodillas casi rectas, subida máxima, talones al piso y nada de rebotes.",
         [C("STRETCH"), calf_loop()], mn=8.0),
    reps(["4 X 15–20"], "Rango completo",
         "Cuatro series de quince a veinte, con un minuto de pausa. Si no llegás arriba, bajá el peso.",
         ["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"], [C("STRETCH"), calf_loop()], mn=7.0),
]
YT271 = {
    "titulo": "Elevación de Talones con Barra en el Piso | Gimnasio",
    "tags": ["barbell floor calf raise", "elevación de talones con barra", "gemelos", "pantorrillas",
             "sóleo", "barra olímpica", "talones", "gimnasio", "piernas", "gemelo y sóleo"],
    "descripcion": yt_desc("Barbell Floor Calf Raise",
        "elevación de talones con barra", "rango completo, rodillas casi rectas y sin rebotes",
        "¿Tus gemelos no crecen? Casi siempre es por medias repeticiones: hay que subir al máximo y bajar hasta el piso.",
        ["Pies al ancho de la cadera y barra apoyada en la espalda alta.",
         "Elegí un peso que te deje subir hasta arriba y bajar completo.",
         "Si te cuesta el equilibrio, hacelo cerca de un rack o con la barra en una jaula."],
        ["Apoyá la barra en la espalda alta y mantené las rodillas casi rectas.",
         "Subí los talones lo más alto posible y apretá el gemelo arriba.",
         "Bajá lento hasta que los talones toquen el piso y estirá bien el gemelo.",
         "Repetí sin rebotar: cada repetición completa de abajo a arriba."],
        ["Doblar las rodillas → rodillas casi rectas y trabajo en el tobillo.",
         "Medias repeticiones → subí al máximo y bajá hasta el piso.",
         "Rebotar abajo → bajada lenta y controlada."],
        ["Rodillas casi rectas.", "Subida máxima.", "Talones bien abajo.", "Sin rebotes."],
        "Gemelos · Sóleo",
        "4 series de 15–20 repeticiones, con 1 minuto de pausa. Nivel: principiante–intermedio.",
        "#Gimnasio #Gemelos #Pantorrillas #ElevacionDeTalones #Piernas #Entrenamiento #Gym")}
save(slug, F, {"pose": "UP", "grip": 0, "zoom": 1.16, "dy": 300}, YT271)

# ── 272 · Barbell Front Chest Squat ──────────────────────────────────────────
slug = "barbell-front-chest-squat"
s, S, J = load(slug)
E0 = S(*J["STAND"]["E"]); EB = S(*J["ELBOWS_BAD"]["E"]); HIP0 = S(*J["STAND"]["H"])
F = [
    hook("GIMNASIO · PIERNAS", ["SENTADILLA", "AL PECHO"], "Manos al ancho de hombros",
         "Sentadilla frontal con la barra al pecho: manos al ancho de los hombros, codos adelante y pecho arriba.",
         [C("STAND"), TO("HALF", 1.0, 0.7), TO("BOTTOM", 1.6, 0.9), TO("HALF", 2.9, 0.6), TO("STAND", 3.5, 0.7)], 5.2),
    step("POSICIÓN INICIAL", ["BARRA AL", "PECHO"], "Codos adelante",
         "Sostené la barra delante del pecho con las manos al ancho de los hombros y los codos adelante.",
         [C("STAND")], [ring(E0, 46, 0.8), lab((60, 1210), "PECHO ARRIBA", "start", 1.0)], 5.0),
    step("PASO 1 / 2", ["BAJÁ CON", "EL PECHO ARRIBA"], "Barra pegada",
         "Paso uno. Bajá en sentadilla con el pecho arriba y la barra pegada al cuerpo, hasta pasar la paralela.",
         [C("STAND"), TO("HALF", 0.5, 0.6), TO("BOTTOM", 1.1, 0.8)],
         [arrow(HIP0, S(*J["BOTTOM"]["H"]), 0.8, 1.2, [-30, 0]), lab((60, 1250), "PECHO ARRIBA", "start", 1.0)], 5.4, numeral="1"),
    step("PASO 2 / 2", ["SUBÍ", "EMPUJANDO"], "Codos adelante",
         "Paso dos. Subí empujando el piso y mantené la barra contra el pecho y los codos adelante hasta el final.",
         [C("BOTTOM"), TO("HALF", 0.5, 0.6), TO("STAND", 1.2, 0.8)],
         [arrow(S(*J["BOTTOM"]["H"]), HIP0, 0.8, 1.0, [30, 0]), lab((60, 1250), "SUBÍ PAREJO", "start", 1.0)], 5.6, numeral="2"),
    step("ASÍ NO", ["CODOS", "ABAJO"], "La barra se va",
         "Así no. Si los codos bajan, la barra se separa del pecho y la espalda se vence hacia adelante.",
         [C("STAND"), TO("ELBOWS_BAD", 0.5, 0.8)], [NO(), ring(EB, 54, 1.4)], 5.6),
    keys("CLAVES", ["TÉCNICA"], ["Barra pegada al pecho", "Codos adelante", "Pecho arriba",
                                 "Subir empujando el piso"],
         "Claves: barra al pecho, codos adelante, pecho arriba y subida pareja.",
         [C("STAND"), squat_loop()], mn=8.0),
    reps(["4 X 8–10"], "Peso controlado",
         "Cuatro series de ocho a diez con un peso que puedas controlar. Si la barra se separa, bajá el peso.",
         ["1 · BAJÁ", "2 · APRETÁ", "3 · SUBÍ"], [C("STAND"), squat_loop()], mn=7.0),
]
YT272 = {
    "titulo": "Sentadilla Frontal con Barra al Pecho | Gimnasio",
    "tags": ["barbell front chest squat", "sentadilla frontal", "front squat", "barra al pecho",
             "cuádriceps", "piernas", "barra olímpica", "sentadilla", "gimnasio", "fuerza"],
    "descripcion": yt_desc("Barbell Front Chest Squat",
        "sentadilla frontal con barra al pecho", "barra pegada, codos adelante y pecho arriba",
        "¿La barra se te escapa del pecho en la sentadilla frontal? Codos adelante y barra pegada: eso la sostiene.",
        ["Pies al ancho de los hombros, puntas apenas hacia afuera.",
         "Barra delante del pecho, manos al ancho de los hombros.",
         "Elegí un peso que puedas bajar hasta pasar la paralela sin que la barra se separe."],
        ["Sostené la barra delante del pecho con los codos adelante.",
         "Bajá en sentadilla con el pecho arriba, sin separar la barra del cuerpo.",
         "Pasá la paralela y subí empujando el piso con los pies enteros.",
         "Mantené los codos adelante todo el recorrido."],
        ["Codos abajo → codos adelante y barra pegada.",
         "Barra separada del pecho → barra contra el cuerpo.",
         "Vencer el pecho → pecho arriba y abdomen firme."],
        ["Barra pegada al pecho.", "Codos adelante.", "Pecho arriba.", "Subir empujando el piso."],
        "Cuádriceps · Glúteos · Core",
        "4 series de 8–10 repeticiones con 2 minutos de pausa. Nivel: intermedio.",
        "#Gimnasio #SentadillaFrontal #FrontSquat #Cuadriceps #Piernas #BarraOlimpica #Entrenamiento")}
save(slug, F, {"pose": "BOTTOM", "grip": 0, "zoom": 1.18, "dy": 120}, YT272)
