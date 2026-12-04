# Dataset D27 (poleas): crossovers de pie, apertura inversa boca abajo y seis
# variantes de remo sentado. Props: cable, cablecrossover, cablerow y bench.
import sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from common import *


def rig(x, scale): return {"x": x, "y": round(1532 - 34 * scale, 1), "scale": scale}


def base_dataset(clave, name, category, tags, rig_, props, poses, initial, descripcion):
    p = os.path.join(R, "ejercicios", clave + ".json")
    s = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    s.update({"slug": clave, "name": name, "maquina": True, "category": category, "tags": tags,
              "descripcion": descripcion, "revisado": s.get("revisado", False), "notas": s.get("notas", ""),
              "music": True, "musicVolume": 0.18, "rig": rig_, "shadow": False, "initialPose": initial,
              "props": props, "poses": poses})
    s.setdefault("frames", [])
    json.dump(s, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return s


# --- bases -------------------------------------------------------------------------------------
STAND = dict(hip=[-10, -450], ankle=[70, 0], ankle2=[-60, 0], ft=0, ft2=12, b=4, hd=2, g=0)
SEATROW = dict(hip=[-300, -216], ankle=[110, -130], ft=-62, b=10, hd=6, g=0)
FLOOR = dict(hip=[-320, -70], ankle=[215, 0], ft=-14, b=12, hd=6, g=0)
PRONE = dict(hip=[-20, -196], ankle=[230, 0], b=-90, hd=-92, ft=0, g=0, ed=1)


def pose(base, **k): return {**base, **k}


# D238 crossover de pie: brazos rectos a los costados que se juntan al frente cruzando.
SC = pose(STAND, b=4, hd=2)
SC_P = {
    "JUNTO": pose(SC, ua=94, fa=10, ua2=94, fa2=10, al=1),
    "MEDIO": pose(SC, ua=94, fa=8, ua2=94, fa2=8, al=0.72),
    "ABIERTO": pose(SC, ua=94, fa=6, ua2=94, fa2=6, al=0.42),
    "CODO_BAD": pose(SC, ua=94, fa=70, ua2=94, fa2=70, al=0.9),
    "TRONCO_BAD": pose(SC, b=-20, hd=-12, ua=94, fa=10, ua2=94, fa2=10, al=1),
    "RANGO_BAD": pose(SC, ua=94, fa=8, ua2=94, fa2=8, al=0.7),
}

# D239 apertura inversa boca abajo en banco: brazos al frente que suben a los costados.
PR = pose(PRONE)
PR_P = {
    "ABAJO": pose(PR, ua=-104, fa=6, ua2=-104, fa2=6, al=1),
    "MEDIO": pose(PR, ua=-127, fa=6, ua2=-127, fa2=6, al=1),
    "ARRIBA": pose(PR, ua=-150, fa=6, ua2=-150, fa2=6, al=1),
    "CODO_BAD": pose(PR, ua=-104, fa=70, ua2=-104, fa2=70, al=1),
    "ESPALDA_BAD": pose(PR, b=-70, hd=-70, ua=-104, fa=6, ua2=-104, fa2=6, al=1),
    "RANGO_BAD": pose(PR, ua=-127, fa=6, ua2=-127, fa2=6, al=1),
}

# D240 crossover pecho alto: un pie adelante, codos suaves, manos se cruzan al frente.
UC = pose(STAND, hip=[0, -450], ankle=[110, 0], ankle2=[-70, 0], ft=0, ft2=14, b=6, hd=4)
UC_P = {
    "JUNTO": pose(UC, ua=90, fa=12, ua2=90, fa2=12, al=1),
    "MEDIO": pose(UC, ua=90, fa=10, ua2=90, fa2=10, al=0.72),
    "ABIERTO": pose(UC, ua=90, fa=6, ua2=90, fa2=6, al=0.42),
    "CODO_BAD": pose(UC, ua=90, fa=70, ua2=90, fa2=70, al=0.9),
    "TRONCO_BAD": pose(UC, b=-18, hd=-10, ua=90, fa=12, ua2=90, fa2=12, al=1),
    "RANGO_BAD": pose(UC, ua=90, fa=10, ua2=90, fa2=10, al=0.7),
}

# D241 remo sentado declinado con agarre ancho: espalda reclinada, tira al pecho bajo.
DECL = pose(SEATROW, hip=[-300, -200], ankle=[110, -130], ft=-62, b=26, hd=14)
DECL_P = {
    "ESTIRA": pose(DECL, ua=78, fa=6, ua2=78, fa2=6),
    "MEDIO": pose(DECL, ua=66, fa=70, ua2=66, fa2=70),
    "CERCA": pose(DECL, ua=54, fa=118, ua2=54, fa2=118),
    "CODO_BAD": pose(DECL, ua=30, fa=92, ua2=30, fa2=92),
    "TRONCO_BAD": pose(DECL, b=-28, hd=-20, ua=54, fa=118, ua2=54, fa2=118),
    "RANGO_BAD": pose(DECL, ua=66, fa=70, ua2=66, fa2=70),
}

# D242 remo sentado en el piso con agarre ancho: piernas extendidas, tira a la cintura.
FL = pose(FLOOR)
FL_P = {
    "ESTIRA": pose(FL, ua=78, fa=6, ua2=78, fa2=6),
    "MEDIO": pose(FL, ua=66, fa=70, ua2=66, fa2=70),
    "CERCA": pose(FL, ua=54, fa=118, ua2=54, fa2=118),
    "CODO_BAD": pose(FL, ua=30, fa=92, ua2=30, fa2=92),
    "TRONCO_BAD": pose(FL, b=-28, hd=-20, ua=54, fa=118, ua2=54, fa2=118),
    "RANGO_BAD": pose(FL, ua=66, fa=70, ua2=66, fa2=70),
}

# D243 remo alto sentado agarre supino, espalda recta: tira al torso.
HR = pose(SEATROW, b=-6, hd=0)
HR_P = {
    "ESTIRA": pose(HR, ua=72, fa=6, ua2=72, fa2=6),
    "MEDIO": pose(HR, ua=62, fa=64, ua2=62, fa2=64),
    "CERCA": pose(HR, ua=52, fa=112, ua2=52, fa2=112),
    "CODO_BAD": pose(HR, ua=28, fa=90, ua2=28, fa2=90),
    "TRONCO_BAD": pose(HR, b=-30, hd=-22, ua=52, fa=112, ua2=52, fa2=112),
    "RANGO_BAD": pose(HR, ua=62, fa=64, ua2=62, fa2=64),
}

# D244 remo sentado con soga en asiento elevado: rodillas blandas, tira al cuerpo.
ELEV = pose(SEATROW, hip=[-300, -306], ankle=[110, -210], ft=-70, b=16, hd=8)
ELEV_P = {
    "ESTIRA": pose(ELEV, ua=80, fa=6, ua2=80, fa2=6),
    "MEDIO": pose(ELEV, ua=68, fa=72, ua2=68, fa2=72),
    "CERCA": pose(ELEV, ua=56, fa=120, ua2=56, fa2=120),
    "CODO_BAD": pose(ELEV, ua=32, fa=94, ua2=32, fa2=94),
    "TRONCO_BAD": pose(ELEV, b=-26, hd=-18, ua=56, fa=120, ua2=56, fa2=120),
    "RANGO_BAD": pose(ELEV, ua=68, fa=72, ua2=68, fa2=72),
}

# D245 remo sentado con soga: pies en los apoyapiés, tira al cuerpo.
RSR = pose(SEATROW)
RSR_P = {
    "ESTIRA": pose(RSR, ua=78, fa=6, ua2=78, fa2=6),
    "MEDIO": pose(RSR, ua=70, fa=70, ua2=70, fa2=70),
    "CERCA": pose(RSR, ua=58, fa=120, ua2=58, fa2=120),
    "CODO_BAD": pose(RSR, ua=30, fa=92, ua2=30, fa2=92),
    "TRONCO_BAD": pose(RSR, b=-30, hd=-24, ua=58, fa=120, ua2=58, fa2=120),
    "RANGO_BAD": pose(RSR, ua=70, fa=70, ua2=70, fa2=70),
}

# D246 remo alto sentado con barra en V: espalda recta, tira al torso.
VB = pose(SEATROW, b=-6, hd=0)
VB_P = {
    "ESTIRA": pose(VB, ua=72, fa=6, ua2=72, fa2=6),
    "MEDIO": pose(VB, ua=62, fa=64, ua2=62, fa2=64),
    "CERCA": pose(VB, ua=52, fa=112, ua2=52, fa2=112),
    "CODO_BAD": pose(VB, ua=28, fa=90, ua2=28, fa2=90),
    "TRONCO_BAD": pose(VB, b=-30, hd=-22, ua=52, fa=112, ua2=52, fa2=112),
    "RANGO_BAD": pose(VB, ua=62, fa=64, ua2=62, fa2=64),
}

# D247 remo sentado a una mano alternado: un brazo tira, el otro descansa.
OAR = pose(SEATROW, ua2=6, fa2=10)
OAR_P = {
    "ESTIRA": pose(OAR, ua=76, fa=6),
    "MEDIO": pose(OAR, ua=66, fa=70),
    "CERCA": pose(OAR, ua=56, fa=118),
    "CODO_BAD": pose(OAR, ua=30, fa=92),
    "TRONCO_BAD": pose(OAR, b=-30, hd=-24, ua=56, fa=118),
    "RANGO_BAD": pose(OAR, ua=66, fa=70),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


def xover(x, pulley, top=-1560, **k):
    d = {"type": "cablecrossover", "x": x, "top": top, "pulley": pulley, "pin": 4}
    d.update(k)
    return d


def cablerow(x, pulley, seat, foot, att="bar", ang=-24, top=-900, **k):
    d = {"type": "cablerow", "x": x, "top": top, "pulley": pulley, "track": pulley[0] - 30,
         "att": att, "pin": 6, "seat": seat, "foot": foot, "ang": ang}
    d.update(k)
    return d


def bench(x0, x1, h, **k): return {"type": "bench", "x0": x0, "x1": x1, "h": h, **k}


ROW_SEAT = [-500, -150, -170]
ROW_FOOT = [112, -116]

for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-standing-up-straight-crossovers", "Cable Standing Up Straight Crossovers",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -760], top=-1100)],
         SC_P, "ABIERTO",
         ("Crossover de pie con brazos rectos: de frente a las poleas altas, juntás las manos "
          "al frente cruzándolas una sobre la otra y volvés lento.")),
        ("cable-supine-reverse-fly", "Cable Supine Reverse Fly",
         "GIMNASIO · HOMBROS", ["Deltoides posterior", "Trapecios", "Romboides"], rig(600, 0.68),
         [bench(-380, 120, 200), xover(-660, [-600, -280], top=-1000)],
         PR_P, "ABAJO",
         ("Apertura inversa boca abajo en banco plano: con los brazos extendidos al frente y "
          "poleas bajas, los subís a los costados hasta la altura del banco y volvés lento.")),
        ("cable-upper-chest-crossovers", "Cable Upper Chest Crossovers",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides", "Tríceps"], rig(560, 0.74),
         [xover(380, [470, -760], top=-1100)],
         UC_P, "ABIERTO",
         ("Crossover de pecho alto: un pie adelante y las poleas al pecho, juntás las manos al "
          "frente cruzando una sobre otra, apretás el pecho y volvés lento.")),
        ("cable-decline-seated-wide-grip-row", "Cable Decline Seated Wide-grip Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -320], ROW_SEAT, ROW_FOOT, att="bar")],
         DECL_P, "ESTIRA",
         ("Remo sentado declinado con agarre ancho: en el banco reclinado y con los pies en los "
          "reposapiés, tirás la barra al pecho bajo juntando los omóplatos.")),
        ("cable-floor-seated-wide-grip-row", "Cable Floor Seated Wide-grip Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.74),
         [cable_r([330, -260], top=-900, att="bar", stack=470)],
         FL_P, "ESTIRA",
         ("Remo sentado en el piso con agarre ancho: piernas extendidas y espalda recta, tirás "
          "la barra a la cintura juntando los omóplatos y volvés lento.")),
        ("cable-reverse-grip-straight-back-seated-high-row", "Cable Reverse-grip Straight Back Seated High Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -560], ROW_SEAT, ROW_FOOT, att="bar")],
         HR_P, "ESTIRA",
         ("Remo alto sentado con agarre supino y espalda recta: tirás la barra al torso "
          "retrayendo los omóplatos y apretando la espalda.")),
        ("cable-rope-elevated-seated-row", "Cable Rope Elevated Seated Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.70),
         [cablerow(470, [306, -520], [-500, -150, -260], [112, -206], att="rope")],
         ELEV_P, "ESTIRA",
         ("Remo sentado en asiento elevado con soga: rodillas blandas y espalda recta, tirás la "
          "soga al cuerpo juntando los omóplatos y volvés lento.")),
        ("cable-rope-seated-row", "Cable Rope Seated Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -236], ROW_SEAT, ROW_FOOT, att="rope")],
         RSR_P, "ESTIRA",
         ("Remo sentado con soga: pies en los apoyapiés y rodillas blandas, tirás la soga al "
          "cuerpo apretando los omóplatos y volvés lento.")),
        ("cable-seated-high-row-v-bar", "Cable Seated High Row (V-Bar)",
         "GIMNASIO · ESPALDA", ["Dorsales", "Bíceps", "Romboides"], rig(560, 0.72),
         [cablerow(470, [306, -560], ROW_SEAT, ROW_FOOT, att="bar")],
         VB_P, "ESTIRA",
         ("Remo alto sentado con barra en V: espalda recta y ligera inclinación, tirás la barra "
          "al torso retrayendo los omóplatos y apretando la espalda.")),
        ("cable-seated-one-arm-alternate-row", "Cable Seated One Arm Alternate Row",
         "GIMNASIO · ESPALDA", ["Dorsales", "Romboides", "Bíceps"], rig(560, 0.72),
         [cablerow(470, [306, -250], ROW_SEAT, ROW_FOOT, att="handle")],
         OAR_P, "ESTIRA",
         ("Remo sentado a una mano alternado: con un brazo extendido al frente, tirás la manija "
          "al costado retrayendo el omóplato y después cambiás de brazo.")),
]:
    print("==", clave)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)
