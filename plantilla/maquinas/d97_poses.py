# Dataset D30 (cardio) · Hands Bike: ergómetro de brazos con 6 poses de manivela y 3 errores.
# Prop nuevo: handbike (base, asiento con respaldo, volante con consola y manivelas que siguen las manos).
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


CR = (215, -545)
RR = 78
HIP = (-150, -330)


def hb(th, **k):
    a = rad(th)
    h = (CR[0] + RR * math.cos(a), CR[1] + RR * math.sin(a))
    h2 = (CR[0] - RR * math.cos(a), CR[1] - RR * math.sin(a))
    p = {"hip": list(HIP), "ankle": [212, -70], "ankle2": [182, -86], "ft": 0, "ft2": 0,
         "b": 26, "hd": 2, "g": 1, "g2": 1, "ed": 1, "ed2": 1,
         "hx": round(h[0], 1), "hy": round(h[1], 1), "hx2": round(h2[0], 1), "hy2": round(h2[1], 1)}
    p.update(k)
    return p


HB = {f"P{i}": hb(i * 60) for i in range(6)}
HB["HUNCH_BAD"] = hb(0, b=48, hd=26, cv=30)
HB["FEET_BAD"] = hb(0, ankle=[235, -215], ankle2=[205, -200])
HB["RANGE_BAD"] = hb(0, hx=CR[0] + 16, hy=CR[1], hx2=CR[0] - 16, hy2=CR[1])

print("handbike")
check(HB)
base_dataset("hands-bike", "Hands Bike", "GIMNASIO · CARDIO", ["Cardio", "Pecho", "Brazos"], rig(560, 0.8),
             [{"type": "handbike", "crank": list(CR), "seat": [-150, -296]}], HB, "P0",
             ("Ergómetro de brazos: sentado con la espalda recta, las manos en las asas y los pies apoyados, "
              "pedaleás con los brazos empujando y tirando en círculo, con un ritmo controlado."))
