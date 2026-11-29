# Dataset D153, D155-D157 (poleas): press en fitball (2), elevacion lateral a una mano y curl en banco Scott.
# Con props nuevos: stabilityball y preacher (ver PROPS de runtime.js).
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
# Recostado sobre el fitball: cadera en la parte alta de la pelota, torso atras, pies plantados.
BALL = dict(hip=[-50, -240], ankle=[170, 0], ankle2=[310, 0], ft=0, ft2=0, b=-50, hd=-52, g=0, ed=1)
BALL_BALL = {"type": "stabilityball", "x": -80, "r": 150}
# Respaldo inclinado detras de la espalda alta (D153): colchoneta de (-170,-316) a (-277,-406).
BENCH_BALL = {"type": "bench", "x0": -310, "x1": -170, "h": 350, "tilt": 40, "pivot": [-170, -316]}


def pose(base, **k): return {**base, **k}


# D157 press a una mano sobre el fitball: recostado, empuja arriba y adelante con el codo debajo.
BP = dict(BALL, ua2=40, fa2=120)
BP_P = {
    "ABAJO": pose(BP, ua=50, fa=130),
    "MEDIO": pose(BP, ua=105, fa=55),
    "ARRIBA": pose(BP, ua=141, fa=4),
    "CODO_BAD": pose(BP, ua=96, fa=120),
    "CADERA_BAD": pose(BP, ua=50, fa=130, hip=[-20, -300], b=-60, hd=-62),
    "MUNECA_BAD": pose(BP, ua=141, fa=4, wr=-34),
    "CUERPO_BAD": pose(BP, ua=50, fa=130, b=-26, hd=-28),
}

# D155 elevacion lateral a una mano en polea baja: el brazo sube al costado hasta el hombro.
LRA = dict(STAND, ankle=[105, 0], ankle2=[-70, 0], ft=0, ft2=8, ua2=16, fa2=95, al=0.8)
LRA_P = {
    "ABAJO": pose(LRA, ua=4, fa=12),
    "MEDIO": pose(LRA, ua=42, fa=6),
    "ARRIBA": pose(LRA, ua=74, fa=0),
    "CODO_BAD": pose(LRA, ua=46, fa=46),
    "ENCOGE_BAD": pose(LRA, ua=74, fa=0, sh=28),
    "CUERPO_BAD": pose(LRA, ua=74, fa=0, b=-14, hd=-10),
}

# D156 curl a una mano en banco Scott: brazo apoyado en la almohadilla, codo fijo, antebrazo sube.
PRE = dict(hip=[-60, -190], ankle=[210, 0], ankle2=[100, 0], ft=0, ft2=8, b=12, hd=10, g=0, ed=1)
PRE_BENCH = {"type": "preacher", "seat": [-260, 30, -152], "pad": [0, -420, 220, 32, 60]}
PRE_P = {
    "ABAJO": pose(PRE, ua=50, fa=-50),
    "MEDIO": pose(PRE, ua=50, fa=60),
    "ARRIBA": pose(PRE, ua=50, fa=158),
    "CODO_BAD": pose(PRE, ua=26, fa=150),
    "HOMBRO_BAD": pose(PRE, ua=50, fa=158, sh=26),
    "MUNECA_BAD": pose(PRE, ua=50, fa=158, wr=40),
    "CADERA_BAD": pose(PRE, ua=50, fa=158, b=-18, hd=-16),
}


def cable_r(pulley, top=-1150, att="handle", stack=620, **k):
    d = {"type": "cable", "x": stack, "top": top, "pulley": pulley, "track": pulley[0], "att": att, "pin": 5}
    d.update(k)
    return d


for clave, nombre, category, tags, rig_, props, poses, initial, descripcion in [
        ("cable-one-arm-incline-press-on-exercise-ball", "Cable One Arm Incline Press on Exercise Ball",
         "GIMNASIO · PECHO", ["Pectorales", "Deltoides anterior", "Tríceps"], rig(580, 0.82),
         [BALL_BALL, BENCH_BALL, cable_r([-490, -150], top=-880, stack=-520)],
         BP_P, "ABAJO",
         ("Press inclinado a una mano sobre el fitball: sentado en la pelota y con la espalda alta en el respaldo, "
          "empujás la manija arriba y adelante. La cadera queda apoyada y el codo no se abre.")),
        ("cable-one-arm-lateral-raise", "Cable One Arm Lateral Raise", "GIMNASIO · HOMBROS",
         ["Deltoides lateral", "Trapecios"], rig(560, 0.7),
         [cable_r([500, -130], top=-880, stack=560)],
         LRA_P, "ABAJO",
         ("Elevación lateral a una mano en polea baja: el brazo casi estirado sube al costado hasta la altura del "
          "hombro y baja controlado. El torso no se hamaca y el hombro no se acerca a la oreja.")),
        ("cable-one-arm-preacher-curl", "Cable One Arm Preacher Curl", "GIMNASIO · BRAZOS",
         ["Bíceps", "Antebrazos"], rig(540, 0.8),
         [PRE_BENCH, cable_r([480, -140], top=-860, stack=500)],
         PRE_P, "ABAJO",
         ("Curl de bíceps a una mano en banco Scott: con el brazo apoyado en la almohadilla, el codo queda fijo y "
          "el antebrazo sube hasta el hombro. Bajás lento sin despegar el brazo.")),
        ("cable-one-arm-press-on-exercise-ball", "Cable One Arm Press on Exercise Ball", "GIMNASIO · PECHO",
         ["Pectorales", "Deltoides anterior", "Tríceps", "Core"], rig(580, 0.82),
         [BALL_BALL, cable_r([-490, -150], top=-880, stack=-520)],
         BP_P, "ABAJO",
         ("Press a una mano sobre el fitball: recostado en la pelota, empujás la manija arriba y adelante con el "
          "codo debajo de la mano. La cadera no se despega y el torso no se hunde.")),
]:
    print(nombre)
    check(poses)
    base_dataset(clave, nombre, category, tags, rig_, props, poses, initial, descripcion)
