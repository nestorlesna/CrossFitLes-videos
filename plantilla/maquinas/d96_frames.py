# Dataset D29 (poleas): escenas + YouTube + miniatura de los seis jalones.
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
    return next(p for p in s["props"] if p["type"] in ("cable", "cablerow", "cablecrossover", "latpulldown"))


def build(slug, c):
    s, S, J = load(slug)
    pr = cable_prop(s)
    typ = pr["type"]
    if typ == "latpulldown":
        PU = S(pr["pulley"][0], pr["pulley"][1] - 33)
        KNOB = S(pr["pad"][0] - 70, pr["pad"][1] + 90)
        PIN = S(pr["x"] + 51, -298 + (pr["pin"] - 0.5) * 22)
    else:
        PU = S(*pr["pulley"])
        KNOB = S(pr["pulley"][0] + (0 if typ == "cablerow" else c.get("knob_dx", 30)), pr["pulley"][1])
        PIN = S(pr["x"] + 51, -254 + (pr["pin"] - 0.5) * 22)
    if "knob" in c: KNOB = S(*c["knob"])
    if "stack" in c: PIN = S(*c["stack"])
    top, mid, bot = c["poses"]
    pt = c.get("pt", "W")
    s2pt = c.get("s2_pt", "E")
    T_TOP = S(*J[top][pt]); T_BOT = S(*J[bot][pt])
    I_BOT = S(*J[bot][c.get("i_pt", pt)])
    ELB = S(*J[top][s2pt])
    err = c["errors"]
    P = lambda k: S(*J[err[k][3]][err[k][4] if len(err[k]) > 4 else pt])
    NOL = lab(c.get("no", (240, 1240)), "ASÍ NO", c.get("no_anchor", "middle"), at=1.4)
    tv = {"topview": c["tv"]} if c.get("tv") else {}
    mov = [ring(PU, 62, 0.8), lab((60, 800), "POLEA", "start", 0.8),
           ring(PIN, 70, 1.8), lab((60, 880), "PILA DE PESO", "start", 1.8)]
    if typ == "cablerow":
        mov += [ring(S(*pr["foot"]), 50, 2.6), lab((60, 960), "APOYAPIÉS", "start", 2.6)]
    if typ == "latpulldown":
        mov += [ring(S(*pr["pad"]), 40, 2.6), lab((60, 960), "RODILLO", "start", 2.6)]
    F = [
        hook(c["zone"], c["hook"], c["sub"], c["hook_vo"],
             [C(top), seqloop(top, bot, 1.2, 1.4, 0.4)]),
        step("LA MÁQUINA", c["machine_head"], c["machine_tag"], c["machine_vo"],
             [C(top)], mov, 7.2),
    ]
    if c.get("equipo"):
        e = c["equipo"]
        F.append(step("EL EQUIPO", e["badge"], e["tag"], e["vo"], [C(bot)],
                      [ring(S(*e["at"]), e["r"], 0.8), lab((60, 800), e["lab"], "start", 1.0)], 7.2))
    F += [
        step("AJUSTE 1 / 2", c["a1_badge"], c["a1_tag"], c["a1_vo"],
             [C(top)], [ring(KNOB, 50, 0.8), lab((60, 800), c["a1_lab"], "start", 1.0)], 7.2),
        step("AJUSTE 2 / 2", c["a2_badge"], c["a2_tag"], c["a2_vo"],
             [C(top)], [ring(PIN, 62, 0.8), lab((60, 800), c["a2_lab"], "start", 1.0)], 7.2),
        step("POSICIÓN INICIAL", c["i_badge"], c["i_tag"], c["i_vo"],
             [C(bot)], [ring(I_BOT, 54, 0.8), lab((60, 800), c["i_lab"], "start", 1.0)], 7.2),
        step("PASO 1 / 3", c["s1_badge"], c["s1_tag"], c["s1_vo"],
             [C(bot), TO(top, 0.4, 1.2)], [ring(T_TOP, 54, 0.8), lab((60, 800), c["s1_lab"], "start", 1.0)], 7.4, **tv),
        step("PASO 2 / 3", c["s2_badge"], c["s2_tag"], c["s2_vo"],
             [C(top), TO(top, 0.2, 0.5)], [ring(ELB, 52, 0.8), lab((60, 800), c["s2_lab"], "start", 1.0)], 7.2, **tv),
        step("PASO 3 / 3", c["s3_badge"], c["s3_tag"], c["s3_vo"],
             [C(top), TO(bot, 0.4, 1.1)], [ring(T_BOT, 56, 0.8), lab((60, 800), c["s3_lab"], "start", 1.0)], 7.2, **tv),
        step("RESPIRACIÓN", ["RESPIRÁ"], c["br_tag"], c["br_vo"],
             [C(bot), seqloop(bot, top, 1.2, 1.2, 0.3)], mn=6.0),
        step("ASÍ NO — 1 / 3", err[0][0], err[0][1], err[0][2],
             [C(bot), TO(err[0][3], 0.5, 0.9)], [NOL, ring(P(0), 52, 1.4)], 7.2, **tv),
        step("ASÍ NO — 2 / 3", err[1][0], err[1][1], err[1][2],
             [C(bot), TO(err[1][3], 0.5, 0.9)], [NOL, ring(P(1), 54, 1.4)], 7.2, **tv),
        step("ASÍ NO — 3 / 3", err[2][0], err[2][1], err[2][2],
             [C(bot), TO(err[2][3], 0.5, 0.9)], [NOL, ring(P(2), 54, 1.4)], 7.2, **tv),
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


BENCH_EQ = dict(badge=["EL", "BANCO"], tag="Banco plano",
                vo="El banco plano te sostiene sentado mientras tirás de la barra al pecho.",
                at=(-150, -166), r=60, lab="BANCO")

STAND = dict(
    machine_head=["POLEA", "Y PILA"],
    machine_tag="Columna con pila",
    machine_vo="La polea alta da la resistencia y la pila de discos el peso. La perilla de la columna elige la altura.",
    br_tag="Respirá parejo",
    br_vo="Soltá el aire al tirar y tomá aire al volver. No aguantes la respiración.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Sin impulso", a2_lab="PESO MODERADO",
    a2_vo="Elegí un peso moderado: el torso queda firme y el trabajo lo hacen los músculos.",
    fin_badge=["SOLTÁ", "LA SOGA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la soga suba sola, soltala y alejate de la polea sin apuro.",
    reps="3 X 10–12", reps_chips=["1 → BAJÁ", "2 → APRETÁ", "3 → VOLVÉ"],
    reps_sub="Bíceps", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
)

CFG = []

CFG.append(dict(STAND, slug="cable-standing-pulldown-with-rope", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · BRAZOS", hook=["JALÓN", "DE PIE"], sub="Soga al pecho",
    hook_vo="Jalón de pie con soga: de frente a la polea alta, bajás la soga al pecho con los codos al costado.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la soga con las dos manos.",
    i_badge=["DE PIE", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="De pie frente a la polea, pies al ancho de hombros y brazos extendidos hacia arriba.",
    s1_badge=["BAJÁ", "LA SOGA"], s1_tag="Codos al costado", s1_lab="SOGA AL PECHO",
    s1_vo="Paso uno. Bajá la soga hacia el pecho con los codos pegados al costado.",
    s2_badge=["APRETÁ", "EL BÍCEPS"], s2_tag="Codos quietos", s2_lab="APRETÁ EL BÍCEPS",
    s2_vo="Paso dos. Apretá el bíceps un segundo sin mover los codos hacia adelante.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "ATRÁS"], "Codos al costado", "Error: llevar los codos atrás y tirar con los hombros. Los codos quedan al costado y quietos.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte hacia atrás para tirar. El torso queda firme y la espalda recta.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el recorrido a mitad. La soga baja hasta el pecho en cada repetición.", "RANGO_BAD", "W")],
    tips=["Codos al costado", "Torso firme", "Soga al pecho", "Volvé lento"],
    tips_vo="Tips: codos al costado, torso firme, soga al pecho y vuelta lenta.",
    keys=["Polea alta", "Soga", "Codos quietos", "Pecho arriba"],
    keys_vo="Claves: polea alta, soga, codos quietos y pecho arriba.",
    name="Cable Standing Pulldown (With Rope)", es="jalón de pie con soga",
    linea="bíceps y antebrazos", gancho="De pie frente a la polea alta, la soga baja al pecho con los codos quietos y el torso firme.",
    ajuste=["Poné la polea bien arriba.", "Enganchá la soga con las dos manos.", "Ponete de pie con los pies al ancho de hombros."],
    pasos=["De pie, brazos arriba.", "Bajá la soga al pecho.", "Codos al costado.", "Apretá el bíceps.", "Volvé lento."],
    yterrores=["Codos atrás → codos al costado.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Codos quietos.", "Torso firme.", "Volvé lento."],
    musc="Bíceps → Braquial → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: principiante.",
    hashtags="#Gimnasio #JalonDePie #Biceps #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón de Pie con Soga en Polea | Gimnasio",
    yt_tags=["cable standing pulldown with rope", "jalón de pie con soga", "standing rope pulldown",
             "bíceps", "brazos", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(STAND, slug="cable-straight-arm-pulldown", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "BRAZOS RECTOS"], sub="De pie, brazos estirados",
    hook_vo="Jalón a brazos rectos: de pie frente a la polea alta, bajás la barra a los muslos sin doblar los codos.",
    machine_head=["POLEA", "Y PILA"],
    a1_badge=["POLEA", "ALTA"], a1_tag="Barra recta", a1_lab="POLEA ALTA",
    a1_vo="Poné la polea bien arriba y enganchá la barra recta.",
    i_badge=["DE PIE", "FIRME"], i_tag="BRAZOS AL FRENTE", i_lab="BRAZOS AL FRENTE",
    i_vo="De pie frente a la polea, con los brazos extendidos al frente y las palmas abajo.",
    s1_badge=["BAJÁ", "LA BARRA"], s1_tag="Brazos rectos", s1_lab="BARRA A LOS MUSLOS",
    s1_vo="Paso uno. Bajá la barra hacia los muslos manteniendo los brazos bien rectos.",
    s2_badge=["BRAZOS", "RECTOS"], s2_tag="Codos sin doblar", s2_lab="NO DOBLES LOS CODOS",
    s2_vo="Paso dos. Los codos no se doblan: el movimiento sale del hombro y de los dorsales.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="VOLVÉ LENTO",
    s3_vo="Paso tres. Volvé lento hasta la altura del pecho, resistiendo el cable.",
    br_tag="Respirá parejo",
    br_vo="Soltá el aire al bajar la barra y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y alejate de la polea sin apuro.",
    errors=[(["CODO", "DOBLADO"], "Brazos rectos", "Error: doblar los codos y convertir el jalón en un curl. Los brazos quedan rectos.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte hacia atrás para bajar la barra. El torso queda firme y erguido.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el jalón a mitad. La barra llega a los muslos.", "RANGO_BAD", "W")],
    tips=["Brazos bien rectos", "Codos sin doblar", "Pecho arriba", "Volvé lento"],
    tips_vo="Tips: brazos bien rectos, codos sin doblar, pecho arriba y vuelta lenta.",
    keys=["Polea alta", "Barra recta", "Brazos estirados", "Dorsales activos"],
    keys_vo="Claves: polea alta, barra recta, brazos estirados y dorsales activos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Straight Arm Pulldown", es="jalón a brazos rectos",
    linea="dorsales y espalda", gancho="De pie frente a la polea alta, bajás la barra a los muslos con los brazos rectos y los dorsales activos.",
    ajuste=["Poné la polea bien arriba.", "Enganchá la barra recta.", "Ponete de pie a un paso de la máquina."],
    pasos=["De pie, brazos al frente.", "Bajá la barra a los muslos.", "No dobles los codos.", "Apretá los dorsales.", "Volvé lento."],
    yterrores=["Codos doblados → brazos rectos.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Brazos rectos.", "Pecho arriba.", "Volvé lento."],
    musc="Dorsales → Hombros → Bíceps",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #JalonBrazosRectos #Dorsales #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón a Brazos Rectos en Polea | Gimnasio",
    yt_tags=["cable straight arm pulldown", "jalón a brazos rectos", "straight arm pulldown",
             "dorsales", "espalda", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(STAND, slug="cable-straight-arm-pulldown-with-rope", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "CON SOGA"], sub="Brazos rectos, de pie",
    hook_vo="Jalón a brazos rectos con soga: de pie frente a la polea alta, bajás la soga a los muslos con los brazos estirados.",
    a1_badge=["POLEA", "ALTA"], a1_tag="Con soga", a1_lab="POLEA ALTA",
    a1_vo="Poné la polea bien arriba y enganchá la soga con las dos manos.",
    i_badge=["DE PIE", "FIRME"], i_tag="BRAZOS AL FRENTE", i_lab="BRAZOS AL FRENTE",
    i_vo="De pie frente a la polea, con los brazos extendidos al frente y la soga en las manos.",
    s1_badge=["BAJÁ", "LA SOGA"], s1_tag="Brazos rectos", s1_lab="SOGA A LOS MUSLOS",
    s1_vo="Paso uno. Bajá la soga hacia los muslos manteniendo los brazos bien rectos.",
    s2_badge=["BRAZOS", "RECTOS"], s2_tag="Codos sin doblar", s2_lab="NO DOBLES LOS CODOS",
    s2_vo="Paso dos. Los codos no se doblan: el movimiento sale del hombro y de los dorsales.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="VOLVÉ LENTO",
    s3_vo="Paso tres. Volvé lento hasta la altura del pecho, resistiendo el cable.",
    br_tag="Respirá parejo",
    br_vo="Soltá el aire al bajar la soga y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "LA SOGA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la soga suba sola, soltala y alejate de la polea sin apuro.",
    errors=[(["CODO", "DOBLADO"], "Brazos rectos", "Error: doblar los codos y convertir el jalón en un curl. Los brazos quedan rectos.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte hacia atrás para bajar la soga. El torso queda firme y erguido.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el jalón a mitad. La soga llega a los muslos.", "RANGO_BAD", "W")],
    tips=["Brazos bien rectos", "Soga al cuerpo", "Pecho arriba", "Volvé lento"],
    tips_vo="Tips: brazos bien rectos, soga cerca del cuerpo, pecho arriba y vuelta lenta.",
    keys=["Polea alta", "Soga", "Brazos estirados", "Dorsales activos"],
    keys_vo="Claves: polea alta, soga, brazos estirados y dorsales activos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Straight Arm Pulldown (With Rope)", es="jalón a brazos rectos con soga",
    linea="dorsales y espalda", gancho="De pie frente a la polea alta, bajás la soga a los muslos con los brazos estirados y los dorsales activos.",
    ajuste=["Poné la polea bien arriba.", "Enganchá la soga con las dos manos.", "Ponete de pie a un paso de la máquina."],
    pasos=["De pie, brazos al frente.", "Bajá la soga a los muslos.", "No dobles los codos.", "Apretá los dorsales.", "Volvé lento."],
    yterrores=["Codos doblados → brazos rectos.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Brazos rectos.", "Soga al cuerpo.", "Volvé lento."],
    musc="Dorsales → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #JalonConSoga #Dorsales #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón a Brazos Rectos con Soga | Gimnasio",
    yt_tags=["cable straight arm pulldown rope", "jalón a brazos rectos con soga", "straight arm rope pulldown",
             "dorsales", "espalda", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(STAND, slug="cable-underhand-pulldown", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "SUPINO"], sub="Palmas hacia arriba",
    hook_vo="Jalón supino: sentado en el banco y con las palmas hacia arriba, tirás la barra al pecho juntando los omóplatos.",
    equipo=BENCH_EQ,
    machine_head=["POLEA", "Y BANCO"],
    machine_tag="Polea y banco",
    machine_vo="La polea alta da la resistencia y el banco plano te sostiene sentado. La perilla elige el peso.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Barra recta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la barra recta.",
    i_badge=["SENTADO", "FIRME"], i_tag="PALMAS ARRIBA", i_lab="PALMAS ARRIBA",
    i_vo="Sentado en el banco, agarrá la barra con las palmas hacia arriba.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos abajo", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la barra al pecho llevando los codos abajo y atrás.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y salí del banco sin apuro.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos bajan pegados al cuerpo.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme y la espalda recta.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega al pecho.", "RANGO_BAD", "W")],
    tips=["Palmas arriba", "Codos abajo", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: palmas arriba, codos abajo, omóplatos juntos y vuelta lenta.",
    keys=["Banco plano", "Agarre supino", "Tirón al pecho", "Omóplatos juntos"],
    keys_vo="Claves: banco plano, agarre supino, tirón al pecho y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Underhand Pulldown", es="jalón supino en polea",
    linea="espalda y bíceps", gancho="Con las palmas hacia arriba y el pecho alto, la barra se tira al pecho juntando los omóplatos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá la barra con las palmas hacia arriba."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra al pecho.", "Codos abajo y atrás.", "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos al cuerpo.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Palmas arriba.", "Codos abajo.", "Volvé lento."],
    musc="Dorsales → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #JalonSupino #Dorsales #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón Supino en Polea | Gimnasio",
    yt_tags=["cable underhand pulldown", "jalón supino", "underhand lat pulldown",
             "dorsales", "espalda", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(STAND, slug="cable-wide-grip-rear-pulldown-behind-neck", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "A LA NUCA"], sub="Agarre ancho, por detrás",
    hook_vo="Jalón ancho por detrás de la nuca: sentado con las rodillas bajo el rodillo, tirás la barra amplia a la nuca.",
    machine_head=["MÁQUINA", "DE JALÓN"],
    machine_tag="Asiento y rodillo",
    machine_vo="El asiento y el rodillo te fijan a la máquina y la pila de discos da la resistencia. La perilla elige el peso.",
    equipo=dict(badge=["EL", "ASIENTO"], tag="Muslos fijos",
                vo="El asiento y el rodillo te fijan a la máquina para tirar sin moverte.",
                at=(-250, -186), r=60, lab="ASIENTO"),
    a1_badge=["RODILLO", "Y ASIENTO"], a1_tag="Muslos fijos", a1_lab="RODILLO",
    a1_vo="Ajustá el rodillo sobre los muslos y el asiento a tu altura.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Sin impulso", a2_lab="PASADOR",
    a2_vo="Elegí un peso con el pasador: uno que puedas bajar diez veces sin mover el torso.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado con las rodillas bajo el rodillo, agarrá la barra con agarre ancho.",
    s1_badge=["TIRÁ", "A LA NUCA"], s1_tag="Sin forzar el cuello", s1_lab="TIRÁ A LA NUCA",
    s1_vo="Paso uno. Tirá la barra por detrás de la cabeza, sin forzar el cuello.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y salí de la máquina sin apuro.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos bajan pegados al cuerpo.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega a la nuca.", "RANGO_BAD", "W")],
    tips=["Cuello relajado", "Pecho arriba", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: cuello relajado, pecho arriba, omóplatos juntos y vuelta lenta.",
    keys=["Rodillo y asiento", "Agarre ancho", "Barra a la nuca", "Omóplatos juntos"],
    keys_vo="Claves: rodillo y asiento, agarre ancho, barra a la nuca y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Wide Grip Rear Pulldown Behind Neck", es="jalón ancho por detrás de la nuca",
    linea="espalda alta y dorsales", gancho="Sentado con las rodillas bajo el rodillo, tirás la barra amplia por detrás de la cabeza juntando los omóplatos.",
    ajuste=["Ajustá el rodillo sobre los muslos.", "Sentate con la espalda recta.", "Agarrá la barra con agarre ancho."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra a la nuca.", "Codos abajo y atrás.", "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Cuello forzado → cuello relajado.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Cuello relajado.", "Omóplatos juntos.", "Volvé lento."],
    musc="Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: avanzado.",
    hashtags="#Gimnasio #JalonALaNuca #Dorsales #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón Ancho por Detrás de la Nuca | Gimnasio",
    yt_tags=["cable wide grip rear pulldown behind neck", "jalón a la nuca", "rear pulldown behind neck",
             "dorsales", "espalda", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.0, "dy": 40}, nivel=3))

CFG.append(dict(STAND, slug="twin-handle-parallel-grip-lat-pulldown", poses=("APRIETA", "MEDIO", "ESTIRA"),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "DOS MANIJAS"], sub="Agarre paralelo",
    hook_vo="Jalón con dos manijas paralelas: sentado en el banco, bajás las manijas al pecho alto con los codos cerca.",
    equipo=dict(badge=["EL", "BANCO"], tag="Banco plano",
                vo="El banco plano te sostiene sentado mientras bajás las dos manijas al pecho.",
                at=(-150, -166), r=60, lab="BANCO"),
    machine_head=["POLEA", "Y BANCO"],
    machine_tag="Polea y banco",
    machine_vo="La polea alta da la resistencia y el banco plano te sostiene sentado. La perilla elige el peso.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Dos manijas", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá las dos manijas paralelas.",
    i_badge=["SENTADO", "FIRME"], i_tag="MANOS ARRIBA", i_lab="MANOS ARRIBA",
    i_vo="Sentado en el banco, agarrá una manija con cada mano y extendé los brazos.",
    s1_badge=["BAJÁ", "LAS MANIJAS"], s1_tag="Codos cerca", s1_lab="MANIJAS AL PECHO",
    s1_vo="Paso uno. Bajá las manijas al pecho alto con los codos cerca del cuerpo.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    fin_badge=["SOLTÁ", "LAS MANIJAS"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que las manijas suban solas, soltalas y salí del banco sin apuro.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos bajan cerca del cuerpo.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme y el pecho arriba.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. Las manijas llegan al pecho alto.", "RANGO_BAD", "W")],
    tips=["Dos manijas", "Codos cerca", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: dos manijas, codos cerca, omóplatos juntos y vuelta lenta.",
    keys=["Banco plano", "Agarre paralelo", "Codos cerca", "Omóplatos juntos"],
    keys_vo="Claves: banco plano, agarre paralelo, codos cerca y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Twin Handle Parallel Grip Lat Pulldown", es="jalón con dos manijas paralelas",
    linea="espalda y dorsales", gancho="Sentado en el banco, las dos manijas bajan al pecho alto con los codos cerca y los omóplatos juntos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá una manija con cada mano."],
    pasos=["Sentado, manos arriba.", "Bajá las manijas al pecho.", "Codos cerca del cuerpo.", "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos cerca.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Dos manijas.", "Codos cerca.", "Volvé lento."],
    musc="Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #JalonDosManijas #Dorsales #Poleas #Musculacion #Entrenamiento",
    yt_titulo="Jalón con Dos Manijas Paralelas | Gimnasio",
    yt_tags=["twin handle parallel grip lat pulldown", "jalón dos manijas", "parallel grip lat pulldown",
             "dorsales", "espalda", "poleas", "gimnasio"],
    thumb={"pose": "APRIETA", "zoom": 1.05, "dy": 40}))


for c in CFG:
    slug = c["slug"]
    F = build(slug, c)
    save(slug, F, c["thumb"], yt(c))
    print("guardado", slug)
