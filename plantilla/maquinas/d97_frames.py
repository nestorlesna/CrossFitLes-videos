# Dataset D30 · Hands Bike: escenas + YouTube + miniatura (formato cardio, 6 poses de manivela).
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def load(slug):
    s = json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))
    return s, Stage(s["rig"]), {k: fk(v) for k, v in s["poses"].items()}


C = lambda p: {"cut": p, "at": 0}
TO = lambda p, at=0.6, dur=1.0: {"to": p, "at": at, "dur": dur}
def cyc(prefix, n=6, t=0.2, at=0.3, until="end"): return {"seq": [[f"{prefix}{i}", t] for i in range(n)], "at": at, "until": until, "ease": "none"}

s, S, J = load("hands-bike"); pr = s["props"][0]
CR = S(*pr["crank"]); CON = S(pr["crank"][0] - 10, pr["crank"][1] - 380); SEAT = S(pr["seat"][0] + 40, pr["seat"][1] + 20)
PED = S(J["P0"]["A"][0] + 30, J["P0"]["A"][1] + 50); KNOB = S(pr["crank"][0] + 96, pr["crank"][1] + 66)
LB, LT = (130, 860), (1000, 860)
CRK = lambda at=0.3: cyc("P", t=0.2, at=at)

F = [
    hook("GIMNASIO · CARDIO", ["HANDS", "BIKE"], "Ergómetro de brazos",
         "Hands Bike: el ergómetro de brazos. Cardio de tren superior sin impacto, sentado y pedaleando con las manos.",
         [C("P0"), CRK()]),
    step("LA MÁQUINA", ["EL", "ERGÓMETRO"], "También: bici de brazos",
         "También le dicen bici de brazos. Trabaja pecho, hombros y tríceps, y suma el sistema cardiovascular.",
         [C("P0")], [ring(CR, 110, 0.8), lab(LB, "VOLANTE", "start", 0.8), ring(CON, 70, 1.8), lab(LT, "CONSOLA", "end", 1.8),
                     ring(SEAT, 44, 2.8), lab((130, 1140), "ASIENTO", "start", 2.8)], 7.0),
    step("AJUSTE 1", ["EL", "ASIENTO"], "A una altura cómoda",
         "Ajustá el asiento a una altura cómoda: sentado, las asas quedan a la altura del pecho.",
         [C("P0")], [ring(SEAT, 44, 0.8), lab(LB, "ALTURA CÓMODA", "start", 1.0)], 7.0),
    step("AJUSTE 2", ["LAS", "ASAS"], "Codos a 90 grados",
         "Con las asas al frente, los codos quedan a unos noventa grados y los pies apoyados en los pedales.",
         [C("P0")], [ring(S(*J["P0"]["W"]), 44, 0.8), lab(LT, "CODOS A 90°", "end", 1.0)], 7.0),
    step("POSICIÓN INICIAL", ["ESPALDA", "RECTA"], "Apoyada en el respaldo",
         "Espalda recta y apoyada en el respaldo, mirada al frente y las manos firmes en las asas.",
         [C("P0")], [ring(S(*J["P0"]["S"]), 56, 1.0), lab(LB, "ESPALDA APOYADA", "start", 1.2)]),
    step("PASO 1 / 3", ["EMPUJÁ", "Y TIRÁ"], "Círculo completo",
         "Paso uno. Pedaleá con las manos en círculo: empujá y tirá de las asas sin soltarlas.",
         [C("P0"), CRK()], [lab(LT, "CÍRCULO COMPLETO", "end", 1.0)], numeral="1"),
    step("PASO 2 / 3", ["RITMO", "PAREJO"], "Que puedas sostenerlo",
         "Paso dos. Buscá un ritmo parejo que puedas sostener varios minutos, sin apurarte.",
         [C("P0"), CRK()], [lab(LB, "RITMO PAREJO", "start", 1.0)], numeral="2"),
    step("PASO 3 / 3", ["CONTROLÁ", "LA VUELTA"], "Sin tirones",
         "Paso tres. Controlá la vuelta: el movimiento es redondo y controlado, no a los tirones.",
         [C("P0"), CRK()], [ring(CR, 110, 1.0), lab(LT, "SIN TIRONES", "end", 1.0)], numeral="3"),
    step("RESPIRACIÓN", ["RESPIRÁ"], "Parejo, sin ahogarte",
         "Respirá parejo. A ritmo moderado tenés que poder decir una frase corta sin ahogarte.",
         [C("P0"), CRK()], mn=6.0),
    step("ASÍ NO · 1 / 3", ["ENCOVARSE", "SOBRE LAS ASAS"], "Espalda apoyada",
         "Error: encorvarte sobre las asas. La espalda va recta y apoyada en el respaldo.",
         [C("P0"), TO("HUNCH_BAD", 0.5, 0.8)], [NO(), ring(S(*J["HUNCH_BAD"]["S"]), 56, 1.4)], 7.2),
    step("ASÍ NO · 2 / 3", ["PIES EN", "EL AIRE"], "Apoyados en los pedales",
         "Error: pedalear con los pies en el aire, sin apoyarlos. Los pies quedan apoyados en los pedales.",
         [C("P0"), TO("FEET_BAD", 0.5, 0.8)], [NO(), ring(S(*J["FEET_BAD"]["A"]), 46, 1.4)], 7.2),
    step("ASÍ NO · 3 / 3", ["MOVIMIENTO", "CORTO"], "Círculo completo",
         "Error: mover las asas apenas un centímetro. El círculo es completo, con recorrido amplio.",
         [C("P0"), TO("RANGE_BAD", 0.5, 0.8)], [NO(), ring(S(*J["RANGE_BAD"]["W"]), 44, 1.4)], 7.2),
    keys("TIPS DEL PROFE", ["TIPS"], ["Espalda apoyada", "Codos a 90 grados", "Empujá y tirá", "Ritmo sostenible"],
         "Tips de profe: espalda recta y apoyada, codos a noventa grados, empujá y tirá, y un ritmo que puedas sostener.",
         [C("P0"), CRK()]),
    keys("CLAVES", ["TÉCNICA"], ["Asiento cómodo", "Pies en los pedales", "Círculo completo", "Mirada al frente"],
         "Claves: asiento cómodo, pies apoyados en los pedales, círculo completo y mirada al frente.",
         [C("P0"), CRK()]),
    reps(["15 MIN"], "3 suave · 9 a ritmo · 3 suave",
         "De diez a veinte minutos. Por ejemplo: tres minutos suave, nueve a ritmo y tres suave.",
         ["3 MIN SUAVE", "9 MIN RITMO", "3 MIN SUAVE"], [C("P0"), CRK()]),
]
save("hands-bike", F, {"pose": "P2", "grip": 1, "zoom": 1.05, "dy": 100}, {
    "titulo": "Hands Bike 🔥 Cómo usar el ergómetro de brazos bien | Gimnasio",
    "tags": ["hands bike", "handbike", "ergómetro de brazos", "bici de brazos", "cómo usar el ergómetro de brazos", "cardio tren superior",
             "brazos", "pecho", "cardio", "máquinas de gimnasio", "gimnasio", "principiantes"],
    "descripcion": yt_desc("Hands Bike", "ergómetro de brazos", "cardio de tren superior sin impacto",
        "¿Vas al ergómetro de brazos y a los dos minutos te duele la espalda? Casi siempre es la postura. Este video es para vos.",
        ["Ajustá el asiento a una altura cómoda: las asas quedan a la altura del pecho.", "Pies apoyados en los pedales y manos firmes en las asas."],
        ["Espalda recta y apoyada en el respaldo.", "Con las asas al frente, los codos a unos 90 grados.",
         "Pedaleá con las manos en círculo: empujá y tirá.", "Ritmo parejo que puedas sostener.", "Controlá la vuelta, sin tirones."],
        ["Encorvarte sobre las asas → espalda recta y apoyada.", "Subir las rodillas al pecho → piernas quietas.",
         "Mover las asas apenas un centímetro → círculo completo.", "Empezar rapidísimo → ritmo sostenible."],
        ["Espalda recta y apoyada en el respaldo.", "Asiento a una altura cómoda, asas a la altura del pecho.", "Codos a unos 90 grados.",
         "Empujá y tirá en círculo, sin tirones.", "Elegí un ritmo que puedas sostener."],
        "Pectorales · Hombros · Tríceps · Sistema cardiovascular",
        "10–20 minutos. Por ejemplo: 3 minutos suave, 9 a ritmo y 3 suave. Nivel: principiante.",
        "#Gimnasio #HandsBike #Cardio #Brazos #Entrenamiento")})
