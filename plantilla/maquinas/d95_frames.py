# Dataset D28 (poleas): escenas + YouTube + miniatura.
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
        step("LA MÁQUINA", ["POLEA", "Y PILA"], c["machine_tag"], c["machine_vo"],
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
        step("ASÍ NO · 1 / 3", err[0][0], err[0][1], err[0][2],
             [C(bot), TO(err[0][3], 0.5, 0.9)], [NOL, ring(P(0), 52, 1.4)], 7.2, **tv),
        step("ASÍ NO · 2 / 3", err[1][0], err[1][1], err[1][2],
             [C(bot), TO(err[1][3], 0.5, 0.9)], [NOL, ring(P(1), 54, 1.4)], 7.2, **tv),
        step("ASÍ NO · 3 / 3", err[2][0], err[2][1], err[2][2],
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


ROW = dict(
    machine_tag="Banco y placa", machine_vo="El remo tiene asiento, apoyo de pies y una pila de discos que da la resistencia. La perilla elige el peso.",
    br_tag="Respirá parejo", br_vo="Soltá el aire al tirar y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "EL PESO"], fin_tag="Dejá volver",
    fin_vo="Al terminar, dejá que el peso vuelva solo, soltá la barra y salí del banco sin apuro.",
    reps="3 X 10–12", reps_chips=["1 · TIRÁ", "2 · APRETÁ", "3 · VOLVÉ"],
)

PULL = dict(
    machine_tag="Polea alta", machine_vo="La polea alta y la pila de discos dan la resistencia. La perilla elige el peso.",
    br_tag="Respirá parejo", br_vo="Soltá el aire al tirar y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y alejate de la polea sin apuro.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y elegí el accesorio.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Sin impulso", a2_lab="PESO MODERADO",
    a2_vo="Peso moderado: el torso queda firme y el trabajo lo hacen los dorsales.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado en el banco, con los brazos extendidos hacia la polea.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos abajo", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la barra hacia el pecho llevando los codos abajo y atrás.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "AFUERA"], "Codos abajo", "Error: abrir los codos hacia afuera. Los codos bajan pegados al cuerpo.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme y quieto.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega al pecho.", "RANGO_BAD", "W")],
    tips=["Pecho arriba", "Codos abajo", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: pecho arriba, codos abajo, omóplatos juntos y vuelta lenta.",
    keys=["Polea alta", "Agarre ancho", "Tirón al pecho", "Omóplatos juntos"],
    keys_vo="Claves: polea alta, agarre ancho, tirón al pecho y omóplatos juntos.",
    reps="3 X 10–12", reps_chips=["1 · TIRÁ", "2 · APRETÁ", "3 · VOLVÉ"],
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
)

PULL1 = dict(PULL,
    fin_badge=["SOLTÁ", "LA MANIJA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la manija suba sola, soltala y alejate de la polea sin apuro.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá una manija.",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Un brazo por vez", a2_lab="PESO LIVIANO",
    a2_vo="Peso liviano: trabajás un brazo por vez con el codo cerca del costado.",
    i_badge=["DE PIE", "FIRME"], i_tag="BRAZO ARRIBA", i_lab="BRAZO ARRIBA",
    i_vo="De pie frente a la polea, con un brazo extendido hacia arriba.",
    s1_badge=["TIRÁ", "AL COSTADO"], s1_tag="Codo cerca", s1_lab="TIRÁ AL COSTADO",
    s1_vo="Paso uno. Tirá la manija hacia el costado manteniendo el codo cerca del cuerpo.",
    s2_badge=["JUNTÁ", "OMÓPLATO"], s2_tag="Pecho arriba", s2_lab="JUNTÁ EL OMÓPLATO",
    s2_vo="Paso dos. Juntá el omóplato un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ EL BRAZO",
    s3_vo="Paso tres. Volvé lento hasta estirar el brazo y cambiá de lado.",
    errors=[(["CODO", "AFUERA"], "Codo al cuerpo", "Error: abrir el codo hacia afuera. El codo queda cerca del costado.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La manija llega al costado.", "RANGO_BAD", "W")],
    tips=["Un brazo por vez", "Codo cerca", "Omóplato junto", "Volvé lento"],
    tips_vo="Tips: un brazo por vez, codo cerca, omóplato junto y vuelta lenta.",
    keys=["Una manija", "De pie", "Codo cerca", "Omóplato junto"],
    keys_vo="Claves: una manija, de pie, codo cerca y omóplato junto.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones por brazo, con un minuto de pausa.",
)

CURL = dict(
    machine_tag="Polea alta", machine_vo="La polea alta y la pila de discos dan la resistencia. La perilla elige el peso.",
    br_tag="Respirá parejo", br_vo="Soltá el aire al curvar y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y alejate de la polea sin apuro.",
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la barra recta.",
    a2_badge=["PESO", "LIVIANO"], a2_tag="Codos altos", a2_lab="PESO LIVIANO",
    a2_vo="Peso liviano: los codos quedan altos y quietos durante todo el movimiento.",
    i_badge=["DE PIE", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="De pie frente a la polea, con los brazos extendidos hacia arriba.",
    s1_badge=["CURL", "LENTO"], s1_tag="Codos altos", s1_lab="CURL LENTO",
    s1_vo="Paso uno. Curvá la barra hacia la nuca manteniendo los codos altos y quietos.",
    s2_badge=["APRETÁ", "EL BÍCEPS"], s2_tag="Barra en la nuca", s2_lab="APRETÁ EL BÍCEPS",
    s2_vo="Paso dos. Apretá el bíceps un segundo con la barra en la nuca.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="VOLVÉ LENTO",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "ADELANTE"], "Codos altos", "Error: bajar los codos hacia adelante. Los codos quedan altos y quietos.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte hacia atrás para curvar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el curl a mitad. La barra llega abajo.", "RANGO_BAD", "W")],
    tips=["Codos altos", "Torso firme", "Apretá el bíceps", "Volvé lento"],
    tips_vo="Tips: codos altos, torso firme, apretá el bíceps y volvé lento.",
    keys=["Polea alta", "Barra recta", "Codos altos", "Muñecas firmes"],
    keys_vo="Claves: polea alta, barra recta, codos altos y muñecas firmes.",
    reps="3 X 10–12", reps_chips=["1 · CURL", "2 · APRETÁ", "3 · VOLVÉ"],
    reps_sub="Bíceps", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
)

REAR = dict(
    machine_tag="Máquina y pila", machine_vo="El asiento y el rodillo te fijan a la máquina y la pila de discos da la resistencia. La perilla elige el peso.",
    br_tag="Respirá parejo", br_vo="Soltá el aire al tirar y tomá aire al volver. No aguantes la respiración.",
    fin_badge=["SOLTÁ", "LA BARRA"], fin_tag="Dejá subir",
    fin_vo="Al terminar, dejá que la barra suba sola, soltala y salí de la máquina sin apuro.",
    a1_badge=["RODILLO", "Y ASIENTO"], a1_tag="Muslos fijos", a1_lab="RODILLO",
    a1_vo="Ajustá el rodillo sobre los muslos y el asiento a tu altura.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Sin impulso", a2_lab="PASADOR",
    a2_vo="Elegí el peso con el pasador: uno que puedas bajar diez veces sin mover el torso.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado con las rodillas bajo el rodillo, agarrá la barra con agarre ancho.",
    s1_badge=["TIRÁ", "ATRÁS"], s1_tag="Sin forzar el cuello", s1_lab="TIRÁ ATRÁS",
    s1_vo="Paso uno. Tirá la barra por detrás de la cabeza, sin forzar el cuello.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos bajan pegados al cuerpo.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega a la nuca.", "RANGO_BAD", "W")],
    tips=["Cuello relajado", "Pecho arriba", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: cuello relajado, pecho arriba, omóplatos juntos y vuelta lenta.",
    keys=["Rodillo y asiento", "Agarre ancho", "Barra atrás", "Omóplatos juntos"],
    keys_vo="Claves: rodillo y asiento, agarre ancho, barra atrás y omóplatos juntos.",
    reps="3 X 10–12", reps_chips=["1 · TIRÁ", "2 · APRETÁ", "3 · VOLVÉ"],
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
)

BENCH_EQ = dict(badge=["EL", "BANCO"], tag="Banco plano",
                vo="El banco plano te sostiene sentado mientras tirás de la barra al pecho.",
                at=(-150, -166), r=60, lab="BANCO")

CFG = []

CFG.append(dict(ROW, slug="cable-seated-wide-grip-row", poses=("CERCA", "MEDIO", "ESTIRA"), knob_dx=0,
    zone="GIMNASIO · ESPALDA", hook=["REMO", "AGARRE ANCHO"], sub="Barra ancha al pecho bajo",
    hook_vo="Remo sentado con agarre ancho: sentado en el banco, tirás la barra ancha al pecho bajo juntando los omóplatos.",
    equipo=dict(badge=["EL", "BANCO"], tag="Banco y apoyo",
                vo="El banco te sostiene sentado y el apoyo de pies te fija mientras tirás.",
                at=(-300, -170), r=60, lab="ASIENTO"),
    a1_badge=["POLEA", "AL PECHO"], a1_tag="Pecho bajo", a1_lab="POLEA AL PECHO",
    a1_vo="Poné la polea a la altura del pecho bajo y enganchá la barra ancha.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Espalda recta", a2_lab="PESO MODERADO",
    a2_vo="Peso moderado: la espalda queda recta y el core activado.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS EXTENDIDOS", i_lab="BRAZOS EXTENDIDOS",
    i_vo="Sentado en el banco, con los brazos extendidos hacia la polea.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos atrás", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la barra hacia el pecho bajo llevando los codos atrás.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos tiran hacia atrás.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Espalda recta", "Error: recostarte de más para tirar. La espalda queda recta.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega al pecho bajo.", "RANGO_BAD", "W")],
    tips=["Espalda recta", "Codos atrás", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: espalda recta, codos atrás, omóplatos juntos y vuelta lenta.",
    keys=["Banco y apoyo", "Agarre ancho", "Tirón al pecho", "Omóplatos juntos"],
    keys_vo="Claves: banco y apoyo, agarre ancho, tirón al pecho y omóplatos juntos.",
    reps_sub="Espalda alta", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Seated Wide-grip Row", es="remo sentado con agarre ancho",
    linea="espalda alta y bíceps", gancho="Sentado en el banco con la barra ancha, tirás al pecho bajo juntando los omóplatos.",
    ajuste=["Poné la polea a la altura del pecho bajo.", "Sentate en el banco con los pies en el apoyo.", "Agarrá la barra con agarre ancho y palmas abajo."],
    pasos=["Sentado, brazos extendidos.", "Tirá la barra al pecho bajo.", "Llevá los codos atrás.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos al cuerpo.", "Tronco atrás → espalda recta.", "Rango corto → recorrido completo."],
    ytti=["Espalda recta.", "Codos atrás.", "Volvé lento."],
    musc="Espalda → Dorsales → Romboides → Bíceps",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #RemoSentado #AgarreAncho #Poleas",
    yt_titulo="Remo Sentado con Agarre Ancho 🔥 | Espalda",
    yt_tags=["cable seated wide-grip row", "remo sentado agarre ancho", "seated wide grip row cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "CERCA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(ROW, slug="cable-straight-back-seated-row", poses=("CERCA", "MEDIO", "ESTIRA"), knob_dx=0,
    zone="GIMNASIO · ESPALDA", hook=["REMO", "ESPALDA RECTA"], sub="Barra al abdomen",
    hook_vo="Remo sentado con espalda recta: con el torso erguido, tirás la barra al abdomen juntando los omóplatos.",
    equipo=dict(badge=["EL", "BANCO"], tag="Banco y apoyo",
                vo="El banco te sostiene sentado y el apoyo de pies te fija mientras tirás.",
                at=(-300, -170), r=60, lab="ASIENTO"),
    a1_badge=["POLEA", "AL ABDOMEN"], a1_tag="Pecho bajo", a1_lab="POLEA AL ABDOMEN",
    a1_vo="Poné la polea a la altura del abdomen y enganchá la barra.",
    a2_badge=["PESO", "MODERADO"], a2_tag="Espalda recta", a2_lab="PESO MODERADO",
    a2_vo="Peso moderado: la espalda queda recta y el core activado.",
    i_badge=["SENTADO", "ERGUIDO"], i_tag="BRAZOS EXTENDIDOS", i_lab="BRAZOS EXTENDIDOS",
    i_vo="Sentado con el torso erguido, los brazos extendidos hacia la polea.",
    s1_badge=["TIRÁ", "AL ABDOMEN"], s1_tag="Codos atrás", s1_lab="TIRÁ AL ABDOMEN",
    s1_vo="Paso uno. Tirá la barra al abdomen llevando los codos atrás.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "AFUERA"], "Codos al cuerpo", "Error: abrir los codos hacia afuera. Los codos tiran hacia atrás.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Espalda recta", "Error: recostarte de más para tirar. La espalda queda recta.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La barra llega al abdomen.", "RANGO_BAD", "W")],
    tips=["Torso erguido", "Codos atrás", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: torso erguido, codos atrás, omóplatos juntos y vuelta lenta.",
    keys=["Torso erguido", "Agarre prono", "Tirón al abdomen", "Omóplatos juntos"],
    keys_vo="Claves: torso erguido, agarre prono, tirón al abdomen y omóplatos juntos.",
    reps_sub="Espalda alta", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Straight Back Seated Row", es="remo sentado con espalda recta",
    linea="espalda alta y bíceps", gancho="Con el torso erguido y los pies en el apoyo, la barra se tira al abdomen juntando los omóplatos.",
    ajuste=["Poné la polea a la altura del abdomen.", "Sentate con los pies en el apoyo.", "Agarrá la barra con agarre prono."],
    pasos=["Sentado, brazos extendidos.", "Tirá la barra al abdomen.", "Llevá los codos atrás.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos al cuerpo.", "Tronco atrás → espalda recta.", "Rango corto → recorrido completo."],
    ytti=["Torso erguido.", "Codos atrás.", "Volvé lento."],
    musc="Espalda → Dorsales → Romboides → Bíceps",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #RemoSentado #EspaldaRecta #Poleas",
    yt_titulo="Remo Sentado con Espalda Recta 🔥 | Espalda",
    yt_tags=["cable straight back seated row", "remo sentado espalda recta", "straight back seated row cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "CERCA", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL, slug="alternate-lateral-pulldown", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "ALTERNADO"], sub="Una manija por vez",
    hook_vo="Jalón lateral alternado: sentado en el banco, tirás una manija desde arriba hasta el pecho, un brazo por vez.",
    equipo=dict(BENCH_EQ, vo="El banco plano te sostiene sentado mientras tirás de la manija."),
    i_badge=["SENTADO", "FIRME"], i_tag="UN BRAZO ARRIBA", i_lab="UN BRAZO ARRIBA",
    i_vo="Sentado en el banco, con un brazo extendido hacia la polea.",
    s1_badge=["TIRÁ", "AL COSTADO"], s1_tag="Codo cerca", s1_lab="TIRÁ AL COSTADO",
    s1_vo="Paso uno. Tirá la manija hacia el costado manteniendo el codo cerca del cuerpo.",
    s2_badge=["JUNTÁ", "OMÓPLATO"], s2_tag="Pecho arriba", s2_lab="JUNTÁ EL OMÓPLATO",
    s2_vo="Paso dos. Juntá el omóplato un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ EL BRAZO",
    s3_vo="Paso tres. Volvé lento hasta estirar el brazo y cambiá de lado.",
    errors=[(["CODO", "AFUERA"], "Codo al cuerpo", "Error: abrir el codo hacia afuera. El codo queda cerca del costado.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La manija llega al pecho.", "RANGO_BAD", "W")],
    tips=["Un brazo por vez", "Codo cerca", "Omóplato junto", "Volvé lento"],
    tips_vo="Tips: un brazo por vez, codo cerca, omóplato junto y vuelta lenta.",
    keys=["Una manija", "Un brazo", "Codo cerca", "Omóplato junto"],
    keys_vo="Claves: una manija, un brazo, codo cerca y omóplato junto.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones por brazo, con un minuto de pausa.",
    name="Alternate Lateral Pulldown", es="jalón lateral alternado",
    linea="espalda y dorsales", gancho="Sentado en el banco, tirás una manija desde arriba hasta el pecho, un brazo por vez.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá una manija con una mano."],
    pasos=["Sentado, un brazo arriba.", "Tirá la manija al costado.", "Codo cerca del cuerpo.",
           "Juntá el omóplato.", "Volvé y cambiá."],
    yterrores=["Codo afuera → codo al cuerpo.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Un brazo por vez.", "Codo cerca.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonAlternado #PoleaAlta #Poleas",
    yt_titulo="Jalón Lateral Alternado en Polea 🔥 | Espalda",
    yt_tags=["alternate lateral pulldown", "jalón lateral alternado", "alternate pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL, slug="cable-bar-lateral-pulldown", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "CON BARRA"], sub="Agarre ancho",
    hook_vo="Jalón lateral con barra: sentado en el banco y con agarre ancho, tirás la barra al pecho juntando los omóplatos.",
    equipo=BENCH_EQ,
    name="Cable Bar Lateral Pulldown", es="jalón lateral con barra",
    linea="espalda y dorsales", gancho="Sentado en el banco con agarre ancho, tirás la barra al pecho juntando los omóplatos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá la barra con agarre ancho."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra al pecho.", "Codos abajo y atrás.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos al cuerpo.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Pecho arriba.", "Codos abajo.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonConBarra #PoleaAlta #Poleas",
    yt_titulo="Jalón Lateral con Barra en Polea 🔥 | Espalda",
    yt_tags=["cable bar lateral pulldown", "jalón lateral con barra", "bar lateral pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL, slug="cable-lateral-pulldown-with-rope-attachment", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "CON SOGA"], sub="Codos a los costados",
    hook_vo="Jalón lateral con soga: sentado en el banco, tirás la soga al pecho abriendo los codos a los costados.",
    equipo=dict(BENCH_EQ, vo="El banco plano te sostiene sentado mientras tirás de la soga al pecho."),
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la soga.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado en el banco, con los brazos extendidos hacia la polea y la soga.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos abiertos", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la soga hacia el pecho abriendo los codos a los costados.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    errors=[(["CODO", "AFUERA"], "Codos controlados", "Error: abrir demasiado los codos. Los codos bajan controlados.", "CODO_BAD", "E"),
            (["TRONCO", "ATRÁS"], "Torso firme", "Error: recostarte de más para tirar. El torso queda firme.", "TRONCO_BAD", "S"),
            (["RANGO", "CORTO"], "Recorrido completo", "Error: cortar el tiro a mitad. La soga llega al pecho.", "RANGO_BAD", "W")],
    tips=["Pecho arriba", "Codos controlados", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: pecho arriba, codos controlados, omóplatos juntos y vuelta lenta.",
    keys=["Polea alta", "Soga", "Codos controlados", "Omóplatos juntos"],
    keys_vo="Claves: polea alta, soga, codos controlados y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Lateral Pulldown (With Rope Attachment)", es="jalón lateral con soga",
    linea="espalda y dorsales", gancho="Sentado en el banco, la soga se tira al pecho abriendo los codos a los costados y juntando los omóplatos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá la soga con las palmas enfrentadas."],
    pasos=["Sentado, brazos arriba.", "Tirá la soga al pecho.", "Codos abiertos y controlados.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos abiertos de más → controlados.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Pecho arriba.", "Codos controlados.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonConSoga #PoleaAlta #Poleas",
    yt_titulo="Jalón Lateral con Soga en Polea 🔥 | Espalda",
    yt_tags=["cable lateral pulldown rope", "jalón lateral con soga", "rope lateral pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL, slug="cable-lateral-pulldown-with-v-bar", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "BARRA EN V"], sub="Codos cerca",
    hook_vo="Jalón lateral con barra en V: sentado en el banco, tirás la barra en V al pecho con los codos cerca.",
    equipo=BENCH_EQ,
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la barra en V.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado en el banco, con los brazos extendidos hacia la polea y la barra en V.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos cerca", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la barra en V al pecho con los codos cerca del cuerpo.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    tips=["Pecho arriba", "Codos cerca", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: pecho arriba, codos cerca, omóplatos juntos y vuelta lenta.",
    keys=["Polea alta", "Barra en V", "Codos cerca", "Omóplatos juntos"],
    keys_vo="Claves: polea alta, barra en V, codos cerca y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Lateral Pulldown with V-Bar", es="jalón lateral con barra en V",
    linea="espalda y dorsales", gancho="Sentado en el banco, la barra en V se tira al pecho con los codos cerca y los omóplatos juntos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá la barra en V con las palmas enfrentadas."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra en V al pecho.", "Codos cerca del cuerpo.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos cerca.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Pecho arriba.", "Codos cerca.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonBarraV #PoleaAlta #Poleas",
    yt_titulo="Jalón Lateral con Barra en V 🔥 | Espalda",
    yt_tags=["cable lateral pulldown v-bar", "jalón lateral barra v", "v-bar lateral pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL1, slug="cable-one-arm-pulldown", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "A UNA MANO"], sub="De pie, un brazo",
    hook_vo="Jalón a una mano de pie: con el brazo extendido arriba, tirás la manija al costado y después cambiás de lado.",
    name="Cable One Arm Pulldown", es="jalón a una mano de pie",
    linea="espalda y dorsales", gancho="De pie frente a la polea alta, tirás la manija al costado con el codo cerca y después cambiás de lado.",
    ajuste=["Poné la polea bien arriba.", "Ponete de pie frente a la máquina.", "Agarrá una manija con una mano."],
    pasos=["De pie, un brazo arriba.", "Tirá la manija al costado.", "Codo cerca del cuerpo.",
           "Juntá el omóplato.", "Volvé y cambiá."],
    yterrores=["Codo afuera → codo al cuerpo.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Un brazo por vez.", "Codo cerca.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones por brazo, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonUnaMano #PoleaAlta #Poleas",
    yt_titulo="Jalón a Una Mano en Polea 🔥 | Espalda",
    yt_tags=["cable one arm pulldown", "jalón a una mano", "one arm pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(PULL, slug="cable-pulldown-pro-lat-bar", poses=("PULL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "BARRA PRO"], sub="Agarre ancho",
    hook_vo="Jalón al pecho con barra Pro: sentado en el banco y con agarre ancho, tirás la barra curva al pecho.",
    equipo=BENCH_EQ,
    a1_badge=["POLEA", "ARRIBA"], a1_tag="Altura alta", a1_lab="POLEA ARRIBA",
    a1_vo="Poné la polea bien arriba y enganchá la barra Pro.",
    i_badge=["SENTADO", "FIRME"], i_tag="BRAZOS ARRIBA", i_lab="BRAZOS ARRIBA",
    i_vo="Sentado en el banco, con los brazos extendidos hacia la polea y la barra Pro.",
    s1_badge=["TIRÁ", "AL PECHO"], s1_tag="Codos abajo", s1_lab="TIRÁ AL PECHO",
    s1_vo="Paso uno. Tirá la barra Pro al pecho con los codos abajo y atrás.",
    s2_badge=["JUNTÁ", "OMÓPLATOS"], s2_tag="Pecho arriba", s2_lab="JUNTÁ LOS OMÓPLATOS",
    s2_vo="Paso dos. Juntá los omóplatos un segundo con el pecho arriba.",
    s3_badge=["VOLVÉ", "LENTO"], s3_tag="Contra el cable", s3_lab="ESTIRÁ LOS BRAZOS",
    s3_vo="Paso tres. Volvé lento hasta estirar los brazos, resistiendo el cable.",
    tips=["Pecho arriba", "Codos abajo", "Omóplatos juntos", "Volvé lento"],
    tips_vo="Tips: pecho arriba, codos abajo, omóplatos juntos y vuelta lenta.",
    keys=["Polea alta", "Barra Pro", "Agarre ancho", "Omóplatos juntos"],
    keys_vo="Claves: polea alta, barra Pro, agarre ancho y omóplatos juntos.",
    reps_sub="Dorsales", reps_vo="Tres series de diez a doce repeticiones, con un minuto de pausa.",
    name="Cable Pulldown (Pro Lat Bar)", es="jalón al pecho con barra Pro",
    linea="espalda y dorsales", gancho="Sentado en el banco con agarre ancho, la barra Pro se tira al pecho juntando los omóplatos.",
    ajuste=["Poné la polea bien arriba.", "Sentate en el banco con los pies planos.", "Agarrá la barra Pro con agarre ancho."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra Pro al pecho.", "Codos abajo y atrás.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Codos afuera → codos al cuerpo.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Pecho arriba.", "Codos abajo.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonBarraPro #PoleaAlta #Poleas",
    yt_titulo="Jalón al Pecho con Barra Pro 🔥 | Espalda",
    yt_tags=["cable pulldown pro lat bar", "jalón barra pro", "pro lat bar pulldown",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(CURL, slug="cable-pulldown-bicep-curl", poses=("CURL", "MID", "TOP"), knob_dx=30,
    zone="GIMNASIO · BRAZOS", hook=["CURL", "EN POLEA"], sub="Codos altos",
    hook_vo="Curl de bíceps en polea alta: de pie y con los codos altos, curvás la barra por detrás de la cabeza.",
    name="Cable Pulldown Bicep Curl", es="curl de bíceps en polea alta",
    linea="bíceps y antebrazos", gancho="De pie frente a la polea alta, curvás la barra por detrás de la cabeza con los codos altos y quietos.",
    ajuste=["Poné la polea bien arriba.", "Ponete de pie frente a la máquina.", "Agarrá la barra con agarre supino."],
    pasos=["De pie, brazos arriba.", "Curvá la barra hacia la nuca.", "Codos altos y quietos.",
           "Apretá el bíceps.", "Volvé lento."],
    yterrores=["Codos adelante → codos altos.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Codos altos.", "Apretá el bíceps.", "Volvé lento."],
    musc="Bíceps → Braquial → Antebrazos",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Brazos #Biceps #CurlPolea #PoleaAlta #Fuerza",
    yt_titulo="Curl de Bíceps en Polea Alta 🔥 | Brazos",
    yt_tags=["cable pulldown bicep curl", "curl bíceps polea alta", "cable bicep curl",
             "bíceps", "brazos", "poleas"],
    thumb={"pose": "CURL", "zoom": 1.05, "dy": 40}))

CFG.append(dict(REAR, slug="cable-rear-pulldown", poses=("PULL", "MID", "TOP"), knob=(-145, -200), stack=(351, -199),
    zone="GIMNASIO · ESPALDA", hook=["JALÓN", "POSTERIOR"], sub="Barra por detrás",
    hook_vo="Jalón posterior: sentado con las rodillas bajo el rodillo, tirás la barra por detrás de la cabeza.",
    equipo=dict(badge=["EL", "ASIENTO"], tag="Muslos fijos",
                vo="El asiento y el rodillo te fijan a la máquina para tirar sin moverte.",
                at=(-250, -186), r=60, lab="ASIENTO"),
    name="Cable Rear Pulldown", es="jalón posterior en máquina",
    linea="espalda alta y dorsales", gancho="Sentado con las rodillas bajo el rodillo, tirás la barra por detrás de la cabeza juntando los omóplatos.",
    ajuste=["Ajustá el rodillo sobre los muslos.", "Sentate con la espalda recta.", "Agarrá la barra con agarre ancho."],
    pasos=["Sentado, brazos arriba.", "Tirá la barra por detrás.", "Codos abajo y atrás.",
           "Juntá los omóplatos.", "Volvé lento."],
    yterrores=["Cuello forzado → cuello relajado.", "Tronco atrás → torso firme.", "Rango corto → recorrido completo."],
    ytti=["Cuello relajado.", "Omóplatos juntos.", "Volvé lento."],
    musc="Espalda → Dorsales → Bíceps → Romboides",
    cuanto="3 series de 10–12 repeticiones, con 1 minuto de pausa. Nivel: intermedio.",
    hashtags="#Gimnasio #Espalda #Dorsales #JalonPosterior #PoleaAlta #Poleas",
    yt_titulo="Jalón Posterior en Máquina 🔥 | Espalda",
    yt_tags=["cable rear pulldown", "jalón posterior", "rear pulldown cable",
             "espalda", "dorsales", "poleas"],
    thumb={"pose": "PULL", "zoom": 1.05, "dy": 40}))


for c in CFG:
    slug = c["slug"]
    F = build(slug, c)
    save(slug, F, c["thumb"], yt(c))
    print("guardado", slug)
