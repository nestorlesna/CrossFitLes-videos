# Dataset D153, D155-D157 (poleas): escenas + YouTube + miniatura.
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def load(slug):
    s = json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))
    return s, Stage(s["rig"]), {k: fk(v) for k, v in s["poses"].items()}


def seqloop(a, b, ta=1.0, tb=1.5, at=0.5): return {"seq": [[a, ta], [b, tb]], "at": at, "until": "end"}
C = lambda p: {"cut": p, "at": 0}
TO = lambda p, at=0.6, dur=1.0: {"to": p, "at": at, "dur": dur}


def cable_prop(s):
    return next(p for p in s["props"] if p["type"] in ("cable", "cablerow", "cablecrossover"))


def build(slug, c):
    s, S, J = load(slug)
    pr = cable_prop(s)
    PU = S(*pr["pulley"])
    ST = S(pr["x"], -140)
    KNOB = S(pr["pulley"][0] + 30, pr["pulley"][1])
    top, mid, bot = c["poses"]
    pt = c.get("pt", "W")
    W_TOP = S(*J[top][pt]); W_BOT = S(*J[bot][pt])
    I_BOT = S(*J[bot][c.get("i_pt", pt)])
    ELB = S(*J[top]["E"])
    err = c["errors"]
    P = lambda k: S(*J[err[k][3]][err[k][4] if len(err[k]) > 4 else pt])
    NOL = lab(c.get("no", (240, 1240)), "ASÍ NO", c.get("no_anchor", "middle"), at=1.4)
    F = [
        hook(c["zone"], c["hook"], c["sub"], c["hook_vo"],
             [C(top), seqloop(top, bot, 1.2, 1.4, 0.4)]),
        step("LA MÁQUINA", ["POLEA", "Y PILA"], c["machine_tag"], c["machine_vo"],
             [C(top)], [ring(PU, 62, 0.8), lab((60, 800), "POLEA", "start", 0.8),
                        ring(ST, 70, 1.8), lab((60, 880), "PILA DE PESO", "start", 1.8)], 7.2),
    ]
    if c.get("equipo"):
        e = c["equipo"]
        F.append(step("EL EQUIPO", e["badge"], e["tag"], e["vo"], [C(bot)],
                      [ring(S(*e["at"]), e["r"], 0.8), lab((60, 800), e["lab"], "start", 1.0)], 7.2))
    F += [
        step("AJUSTE 1 / 2", c["a1_badge"], c["a1_tag"], c["a1_vo"],
             [C(top)], [ring(KNOB, 50, 0.8), lab((60, 800), c["a1_lab"], "start", 1.0)], 7.2),
        step("AJUSTE 2 / 2", c["a2_badge"], c["a2_tag"], c["a2_vo"],
             [C(top)], [ring(ST, 62, 0.8), lab((60, 800), c["a2_lab"], "start", 1.0)], 7.2),
        step("POSICIÓN INICIAL", c["i_badge"], c["i_tag"], c["i_vo"],
             [C(bot)], [ring(I_BOT, 54, 0.8), lab((60, 800), c["i_lab"], "start", 1.0)], 7.2),
        step("PASO 1 / 3", c["s1_badge"], c["s1_tag"], c["s1_vo"],
             [C(bot), TO(top, 0.4, 1.2)], [ring(W_TOP, 54, 0.8), lab((60, 800), c["s1_lab"], "start", 1.0)], 7.4),
        step("PASO 2 / 3", c["s2_badge"], c["s2_tag"], c["s2_vo"],
             [C(top), TO(top, 0.2, 0.5)], [ring(ELB, 52, 0.8), lab((60, 800), c["s2_lab"], "start", 1.0)], 7.2),
        step("PASO 3 / 3", c["s3_badge"], c["s3_tag"], c["s3_vo"],
             [C(top), TO(bot, 0.4, 1.1)], [ring(W_BOT, 56, 0.8), lab((60, 800), c["s3_lab"], "start", 1.0)], 7.2),
        step("RESPIRACIÓN", ["RESPIRÁ"], c["br_tag"], c["br_vo"],
             [C(bot), seqloop(bot, top, 1.2, 1.2, 0.3)], mn=6.0),
        step("ASÍ NO · 1 / 3", err[0][0], err[0][1], err[0][2],
             [C(bot), TO(err[0][3], 0.5, 0.9)], [NOL, ring(P(0), 52, 1.4)], 7.2),
        step("ASÍ NO · 2 / 3", err[1][0], err[1][1], err[1][2],
             [C(bot), TO(err[1][3], 0.5, 0.9)], [NOL, ring(P(1), 54, 1.4)], 7.2),
        step("ASÍ NO · 3 / 3", err[2][0], err[2][1], err[2][2],
             [C(bot), TO(err[2][3], 0.5, 0.9)], [NOL, ring(P(2), 54, 1.4)], 7.2),
        keys("TIPS DEL PROFE", ["TIPS"], c["tips"], c["tips_vo"],
             [C(bot), seqloop(bot, top, 1.2, 1.2, 0.3)]),
        keys("CLAVES", ["TÉCNICA"], c["keys"], c["keys_vo"],
             [{"cut": top, "at": 0.1}]),
        reps([c["reps"]], c["reps_sub"], c["reps_vo"], c["reps_chips"],
             [C(top), seqloop(top, bot, 1.2, 1.2, 0.3)]),
        step("AL TERMINAR", c["fin_badge"], c["fin_tag"], c["fin_vo"],
             [C(top), TO(mid, 0.8, 1.4)],
             [lab((60, 800), "SIN APURO", "start", 1.0)], 6.5),
    ]
    return F


def yt(c):
    return {
        "titulo": c["yt_titulo"],
        "tags": c["yt_tags"],
        "descripcion": yt_desc(c["name"], c["es"], c["linea"], c["gancho"], c["ajuste"], c["pasos"],
                               c["yterrores"], c["ytti"], c["musc"], c["cuanto"], c["hashtags"],
                               nivel=c.get("nivel", 2)),
    }


CABLE = dict(
    machine_tag="Polea y pila", machine_vo="La polea sube y baja por el riel y la pila de discos da la resistencia. La perilla elige el peso.",
    br_tag="Respirá parejo", br_vo="Soltá el aire en el esfuerzo y tomá aire al volver. No aguantes la respiración todo el recorrido.",
    fin_badge=["SOLTÁ", "EL PESO"], fin_tag="Dejá bajar",
    fin_vo="Al terminar, dejá que el peso baje solo, soltá la manija y alejate de la polea sin apuro.",
)

CFG = []
CFG.append(dict(CABLE, slug="cable-one-arm-incline-press-on-exercise-ball", poses=("ARRIBA", "MEDIO", "ABAJO"), i_pt="E",
    no=(1000, 1240), no_anchor="end",
    reps="3 X 10–12", reps_chips=["1 · EMPUJÁ", "2 · APRETÁ", "3 · BAJÁ"],
    zone="GIMNASIO · PECHO", hook=["PRESS", "EN FITBALL"], sub="Inclinado, una mano",
    hook_vo="Cable Incline Press on Exercise Ball: press inclinado a una mano sobre el fitball, en polea baja.",
    equipo=dict(badge=["EL", "FITBALL"], tag="Pelota firme", lab="FITBALL", at=(-80, -116), r=128,
                vo="Sentate en el fitball con la pelota pegada a la cola y apoyá la espalda alta en el respaldo."),
    a1_badge=["POLEA", "BAJA"], a1_tag="Casi al piso",
    a1_vo="Poné la polea bien baja, casi al piso, y agarrá la manija con una sola mano.",
    a1_lab="POLEA BIEN BAJA",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Cadera quieta",
    a2_vo="Peso liviano: sobre la pelota perdés estabilidad. Si la cadera se mueve, sacá un disco.",
    a2_lab="PESO LIVIANO",
    i_badge=["SENTADO", "FIRME"], i_tag="CODO AL PECHO",
    i_vo="Sentado en la pelota, la espalda en el respaldo, el codo doblado a la altura del pecho y el cable tenso.",
    i_lab="CODO AL PECHO",
    s1_badge=["EMPUJÁ", "ARRIBA"], s1_tag="Sin abrir el codo", s1_lab="ARRIBA Y ADELANTE",
    s1_vo="Paso uno. Empujá la manija arriba y adelante, en línea con el hombro, sin abrir el codo.",
    s2_badge=["ARRIBA", "APRETÁ"], s2_tag="Codo debajo", s2_lab="CODO DEBAJO DE LA MANO",
    s2_vo="Paso dos. Arriba, el codo queda debajo de la mano y el hombro lejos de la oreja. Apretá un segundo.",
    s3_badge=["BAJÁ", "LENTO"], s3_tag="Contra el cable", s3_lab="BAJÁ CONTROLADO",
    s3_vo="Paso tres. Bajá lento resistiendo el cable hasta que el codo vuelva a la altura del pecho.",
    errors=[(["CADERA", "ARRIBA"], "Cadera en la pelota", "Error: despegar la cadera para empujar. La cadera queda apoyada en la pelota.", "CADERA_BAD", "H"),
            (["MITAD", "CAMINO"], "Estirá completo", "Error: cortar el recorrido a mitad de camino, con el codo todavía doblado. Arriba, el brazo se estira del todo.", "CODO_BAD", "E"),
            (["MUÑECA", "DOBLADA"], "Muñeca firme", "Error: doblar la muñeca hacia atrás. La muñeca queda recta y firme.", "MUNECA_BAD", "W")],
    tips=["Pelota firme", "Codo debajo", "Cadera apoyada", "Bajá lento"],
    tips_vo="Tips: pelota firme, codo debajo de la mano, cadera apoyada y bajada lenta.",
    keys=["Polea baja", "Fitball firme", "Espalda en el respaldo", "Codo debajo"],
    keys_vo="Claves: polea baja, fitball firme, espalda en el respaldo y codo debajo de la mano.",
    reps_sub="Pectorales y tríceps", reps_vo="Tres series de diez a doce repeticiones por brazo, con un minuto de pausa.",
    name="Cable One Arm Incline Press on Exercise Ball", es="press inclinado a una mano sobre fitball",
    linea="pecho inclinado", gancho="La pelota suma inestabilidad: el pecho empuja y el core trabaja para que la cadera no se mueva.",
    ajuste=["Poné la polea bien baja.", "Sentate en el fitball con la espalda alta en el respaldo.",
            "Agarrá la manija con una mano."],
    pasos=["Sentado en la pelota, codo doblado a la altura del pecho.", "Empujá arriba y adelante.",
           "Estirá sin trabar el codo.", "Apretá arriba.", "Bajá lento."],
    yterrores=["Cadera arriba → cadera en la pelota.", "Cortar el recorrido → estirá completo.", "Muñeca doblada → muñeca firme."],
    ytti=["Pelota firme.", "Codo debajo de la mano.", "Bajá lento."],
    musc="Pecho → Pectorales → Deltoides anterior → Tríceps",
    cuanto="3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Pecho #Pectorales #PressPolea #Fitball #Poleas #Fuerza",
    yt_titulo="Cable Incline Press en Fitball 🔥 Press a una mano | Pecho",
    yt_tags=["cable incline press exercise ball", "press inclinado fitball", "press una mano polea",
             "pectorales", "pecho", "fitball", "poleas"],
    thumb={"pose": "MEDIO", "zoom": 1.05, "dy": 30}))

CFG.append(dict(CABLE, slug="cable-one-arm-lateral-raise", poses=("ARRIBA", "MEDIO", "ABAJO"),
    reps="3 X 12–15", reps_chips=["1 · SUBÍ", "2 · PAUSÁ", "3 · BAJÁ"],
    zone="GIMNASIO · HOMBROS", hook=["ELEVACIÓN", "LATERAL"], sub="Una mano, polea baja",
    hook_vo="Cable One Arm Lateral Raise: elevación lateral a una mano en polea baja para aislar el hombro.",
    a1_badge=["POLEA", "BAJA"], a1_tag="A la cadera",
    a1_vo="Poné la polea bien baja, a la altura de la cadera, y parate de costado a la máquina.",
    a1_lab="POLEA BIEN BAJA",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Codo blando",
    a2_vo="Peso liviano y el codo apenas flexionado. Si el cuerpo se balancea, bajá el peso.",
    a2_lab="PESO LIVIANO",
    i_badge=["DE PIE", "FIRME"], i_tag="Manija al muslo",
    i_vo="De pie y de costado a la máquina, el brazo abajo con la manija junto al muslo y el otro en la cintura.",
    i_lab="MANIJA AL MUSLO",
    s1_badge=["SUBÍ", "AL COSTADO"], s1_tag="Hasta el hombro", s1_lab="ALTURA DEL HOMBRO",
    s1_vo="Paso uno. Subí el brazo casi estirado al costado hasta la altura del hombro, sin pasar de ahí.",
    s2_badge=["ARRIBA", "PAUSÁ"], s2_tag="Hombro abajo", s2_lab="PAUSÁ ARRIBA",
    s2_vo="Paso dos. Pausá arriba con el hombro lejos de la oreja y la muñeca en línea con el brazo.",
    s3_badge=["BAJÁ", "LENTO"], s3_tag="Contra el cable", s3_lab="BAJÁ CONTROLADO",
    s3_vo="Paso tres. Bajá despacio resistiendo el cable hasta que la mano vuelva al muslo y cambiá de brazo.",
    errors=[(["CODO", "DOBLADO"], "Codo blando", "Error: doblar el codo para subir. El brazo sube casi estirado.", "CODO_BAD", "E"),
            (["HOMBRO", "ARRIBA"], "Hombro abajo", "Error: encoger el hombro hasta la oreja. El hombro queda abajo todo el movimiento.", "ENCOGE_BAD", "S"),
            (["CUERPO", "ATRÁS"], "Torso firme", "Error: irse atrás para empujar el brazo. El torso queda derecho y quieto.", "CUERPO_BAD", "S")],
    tips=["Codo blando", "Hombro abajo", "Hasta el hombro", "Bajá lento"],
    tips_vo="Tips: codo apenas flexionado, hombro abajo, subida hasta el hombro y bajada lenta.",
    keys=["Polea baja", "Una mano", "Altura del hombro", "Sin balanceo"],
    keys_vo="Claves: polea baja, una mano, altura del hombro y sin balanceo.",
    reps_sub="Deltoides lateral", reps_vo="Tres series de doce a quince repeticiones por brazo, con un minuto de pausa.",
    name="Cable One Arm Lateral Raise", es="elevación lateral a una mano en polea",
    linea="hombro lateral", gancho="Con una sola mano, el hombro trabaja sin que el otro brazo ni el torso ayuden.",
    ajuste=["Poné la polea bien baja.", "Parate de costado a la máquina con una manija en la mano."],
    pasos=["De pie, brazo abajo y manija al muslo.", "Subí el brazo al costado.",
           "Llegá a la altura del hombro.", "Pausá con el hombro abajo.", "Bajá lento y cambiá de mano."],
    yterrores=["Doblar el codo → codo blando.", "Encoger el hombro → hombro abajo.", "Irse atrás → torso firme."],
    ytti=["Hasta el hombro.", "Hombro abajo.", "Bajá lento."],
    musc="Hombros → Deltoides lateral → Trapecios",
    cuanto="3 series de 12–15 repeticiones por brazo, con 1 minuto de pausa. Nivel: principiante.",
    hashtags="#Gimnasio #Hombros #DeltoidesLateral #ElevacionLateral #Poleas #Fuerza #Entrenamiento",
    yt_titulo="Cable One Arm Lateral Raise 🔥 Elevación lateral | Hombros",
    yt_tags=["cable one arm lateral raise", "elevacion lateral una mano", "deltoides lateral",
             "hombros", "poleas", "gimnasio"],
    thumb={"pose": "ARRIBA", "zoom": 1.0, "dy": 40}))

CFG.append(dict(CABLE, slug="cable-one-arm-preacher-curl", poses=("ARRIBA", "MEDIO", "ABAJO"),
    reps="3 X 10–12", reps_chips=["1 · SUBÍ", "2 · APRETÁ", "3 · BAJÁ"],
    zone="GIMNASIO · BRAZOS", hook=["CURL", "EN SCOTT"], sub="Una mano, polea baja",
    hook_vo="Cable One Arm Preacher Curl: curl de bíceps a una mano en banco Scott, con polea baja al frente.",
    equipo=dict(badge=["BANCO", "SCOTT"], tag="Brazo apoyado", lab="ALMOHADILLA", at=(93, -361), r=96,
                vo="Apoyá todo el brazo en la almohadilla, con el codo en el borde de arriba y el pecho contra el banco."),
    a1_badge=["POLEA", "BAJA"], a1_tag="Al frente",
    a1_vo="Poné la polea bien baja, al frente del banco, y agarrá la manija con una mano.",
    a1_lab="POLEA BIEN BAJA",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Codo en el borde",
    a2_vo="Peso liviano y el codo apoyado en el borde de arriba de la almohadilla, sin despegarlo.",
    a2_lab="PESO LIVIANO",
    i_badge=["SENTADO", "FIRME"], i_tag="Brazo estirado",
    i_vo="Sentado en el banco, el brazo apoyado y estirado, la mano abajo con la manija y el cable tenso.",
    i_lab="BRAZO ESTIRADO",
    s1_badge=["SUBÍ", "EL ANTEBRAZO"], s1_tag="Codo fijo", s1_lab="DOBLÁ EL CODO",
    s1_vo="Paso uno. Subí el antebrazo doblando el codo, sin despegar el brazo de la almohadilla.",
    s2_badge=["ARRIBA", "APRETÁ"], s2_tag="Codo en el lugar", s2_lab="APRETÁ EL BÍCEPS",
    s2_vo="Paso dos. Arriba, apretá el bíceps un segundo con el codo en el mismo lugar.",
    s3_badge=["BAJÁ", "LENTO"], s3_tag="Contra el cable", s3_lab="BAJÁ CONTROLADO",
    s3_vo="Paso tres. Bajá lento resistiendo el cable hasta estirar el brazo, sin soltar la manija.",
    errors=[(["CODO", "AFUERA"], "Codo apoyado", "Error: despegar el codo de la almohadilla. El codo queda apoyado en el borde.", "CODO_BAD", "E"),
            (["HOMBRO", "ARRIBA"], "Hombro abajo", "Error: encoger el hombro para terminar el curl. El hombro queda abajo.", "HOMBRO_BAD", "S"),
            (["CUERPO", "ATRÁS"], "Pecho en el banco", "Error: irse atrás con el torso para ayudar. El pecho queda contra el banco.", "CADERA_BAD", "S")],
    tips=["Brazo apoyado", "Codo fijo", "Hombro abajo", "Bajá lento"],
    tips_vo="Tips: brazo apoyado, codo fijo, hombro abajo y bajada lenta.",
    keys=["Polea baja", "Banco Scott", "Brazo en la almohadilla", "Codo fijo"],
    keys_vo="Claves: polea baja, banco Scott, brazo en la almohadilla y codo fijo.",
    reps_sub="Bíceps y antebrazos", reps_vo="Tres series de diez a doce repeticiones por brazo, con un minuto de pausa.",
    name="Cable One Arm Preacher Curl", es="curl a una mano en banco Scott",
    linea="bíceps", gancho="Con el brazo apoyado, el codo no se mueve y el bíceps hace todo el trabajo.",
    ajuste=["Poné la polea bien baja al frente.", "Sentate con el pecho contra el banco y el brazo en la almohadilla."],
    pasos=["Sentado, brazo apoyado y estirado.", "Subí el antebrazo doblando el codo.",
           "Llegá arriba sin despegar el brazo.", "Apretá el bíceps.", "Bajá lento y cambiá de mano."],
    yterrores=["Codo afuera → codo apoyado.", "Encoger el hombro → hombro abajo.", "Irse atrás → pecho en el banco."],
    ytti=["Brazo apoyado.", "Codo fijo.", "Bajá lento."],
    musc="Brazos → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: principiante.",
    hashtags="#Gimnasio #Brazos #Biceps #CurlPolea #BancoScott #Fuerza #Entrenamiento",
    yt_titulo="Cable One Arm Preacher Curl 🔥 Curl en Scott | Bíceps",
    yt_tags=["cable one arm preacher curl", "curl banco scott", "curl una mano polea", "biceps", "brazos", "poleas"],
    thumb={"pose": "ARRIBA", "zoom": 1.1, "dy": 60}))

CFG.append(dict(CABLE, slug="cable-one-arm-press-on-exercise-ball", poses=("ARRIBA", "MEDIO", "ABAJO"), i_pt="E",
    no=(1000, 1240), no_anchor="end",
    reps="3 X 10–12", reps_chips=["1 · EMPUJÁ", "2 · APRETÁ", "3 · BAJÁ"],
    zone="GIMNASIO · PECHO", hook=["PRESS", "EN FITBALL"], sub="Recostado, una mano",
    hook_vo="Cable One Arm Press on Exercise Ball: press a una mano recostado en el fitball, con polea baja.",
    equipo=dict(badge=["EL", "FITBALL"], tag="Pelota bajo la espalda", lab="FITBALL", at=(-80, -116), r=128,
                vo="Apoyá la espalda baja en el fitball y plantá bien los pies. La cadera queda alta y firme."),
    a1_badge=["POLEA", "BAJA"], a1_tag="Casi al piso",
    a1_vo="Poné la polea bien baja, casi al piso, y agarrá la manija con una sola mano.",
    a1_lab="POLEA BIEN BAJA",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Cadera arriba",
    a2_vo="Peso liviano: la pelota ya cuesta. Si la cadera se hunde o se mueve, sacá un disco.",
    a2_lab="PESO LIVIANO",
    i_badge=["RECOSTADO", "FIRME"], i_tag="CODO AL PECHO",
    i_vo="Recostado en la pelota, el codo doblado a la altura del pecho y el cable tenso, sin hundir la cadera.",
    i_lab="CODO AL PECHO",
    s1_badge=["EMPUJÁ", "ARRIBA"], s1_tag="Sin hundir la cadera", s1_lab="ARRIBA Y ADELANTE",
    s1_vo="Paso uno. Empujá la manija arriba y adelante hasta estirar el brazo, sin hundir la cadera.",
    s2_badge=["ARRIBA", "APRETÁ"], s2_tag="Codo debajo", s2_lab="CODO DEBAJO DE LA MANO",
    s2_vo="Paso dos. Arriba, el codo queda debajo de la mano y el cuerpo firme. Apretá un segundo.",
    s3_badge=["BAJÁ", "LENTO"], s3_tag="Pelota quieta", s3_lab="BAJÁ CONTROLADO",
    s3_vo="Paso tres. Bajá lento hasta que el codo vuelva a la altura del pecho, sin mover la pelota.",
    errors=[(["TE", "SENTÁS"], "Torso en la pelota", "Error: sentarte para empujar. La espalda sigue recostada en la pelota.", "CUERPO_BAD", "S"),
            (["CADERA", "ARRIBA"], "Cadera quieta", "Error: despegar la cadera para hacer fuerza. La cadera queda en línea con el torso.", "CADERA_BAD", "H"),
            (["MUÑECA", "DOBLADA"], "Muñeca firme", "Error: doblar la muñeca hacia atrás. La muñeca queda recta y firme.", "MUNECA_BAD", "W")],
    tips=["Pelota quieta", "Codo debajo", "Cadera firme", "Bajá lento"],
    tips_vo="Tips: pelota quieta, codo debajo de la mano, cadera firme y bajada lenta.",
    keys=["Polea baja", "Fitball bajo la espalda", "Cadera alta", "Codo debajo"],
    keys_vo="Claves: polea baja, fitball bajo la espalda, cadera alta y codo debajo de la mano.",
    reps_sub="Pectorales y tríceps", reps_vo="Tres series de diez a doce repeticiones por brazo, con un minuto de pausa.",
    name="Cable One Arm Press on Exercise Ball", es="press a una mano sobre fitball",
    linea="pecho y core", gancho="Recostado en la pelota, el pecho empuja y el core sostiene la cadera arriba.",
    ajuste=["Poné la polea bien baja.", "Recostate con la espalda baja en el fitball y los pies firmes.",
            "Agarrá la manija con una mano."],
    pasos=["Recostado, codo doblado a la altura del pecho.", "Empujá arriba y adelante.",
           "Estirá el brazo sin hundirte.", "Apretá arriba.", "Bajá lento."],
    yterrores=["Sentarte → torso en la pelota.", "Cadera arriba → cadera quieta.", "Muñeca doblada → muñeca firme."],
    ytti=["Pelota quieta.", "Codo debajo de la mano.", "Bajá lento."],
    musc="Pecho → Pectorales → Deltoides anterior → Tríceps → Core",
    cuanto="3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Pecho #Pectorales #PressPolea #Fitball #Core #Poleas #Fuerza",
    yt_titulo="Cable Press en Fitball 🔥 Press a una mano | Pecho y core",
    yt_tags=["cable press exercise ball", "press fitball polea", "press una mano polea",
             "pectorales", "pecho", "core", "fitball", "poleas"],
    thumb={"pose": "MEDIO", "zoom": 1.05, "dy": 30}))


for c in CFG:
    slug = c["slug"]
    F = build(slug, c)
    save(slug, F, c["thumb"], yt(c))
    print("guardado", slug)
