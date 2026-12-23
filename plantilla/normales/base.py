# Ayudas para escribir las escenas de los ejercicios normales (n_frames.py). Un renglón por escena, sin repetir JSON.
#   mv("=A B@0.6/0.5 ~B.5,A.4@1.4")  → corte a A en 0 · pasa a B en 0,6 s (dura 0,5) · ciclo B 0,5 s / A 0,4 s desde 1,4 hasta el final
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(R, "plantilla", "maquinas"))
from common import fk, DESL
R_ = (640, 775, "start"); C_ = (540, 960, "middle"); L_ = (60, 775, "start")

NOMBRES = set()   # poses de la ficha actual (para separar «C1.4» = C1 + 0,4 de «IN1.0» = IN + 1,0)
def mv(t):
    out = []
    for w in t.split():
        if w[0] == "=": out.append({"cut": w[1:], "at": 0})
        elif w[0] == "~":
            seq, at = w[1:].split("@"); ps = []
            for x in seq.split(","):   # POSE + segundos pegados: «OPEN.9», «IN1.0», «HOLD21.0» = HOLD2 1.0
                g = re.match(r"([A-Z_]+\d?)(\d?\.\d+)$", x) if re.search(r"\d\d\.", x) else re.match(r"([A-Z_]+\d?)(\.\d+)$", x) if x.split(".")[0] in NOMBRES else re.match(r"([A-Z_]+)(\d\.\d+)$", x)
                ps.append([g.group(1), float(g.group(2))])
            out.append({"seq": ps, "at": float(at), "until": "end"})
        else:
            p, r = w.split("@"); a, d = r.split("/"); out.append({"to": p, "at": float(a), "dur": float(d)})
    return out

def partir(h): return re.sub(r"(\d)/(\d)", "\\1÷\\2", h).replace("/", "\n").replace("÷", "/").split("\n")   # «90/90» no se parte

def lab(t, at=1.0, pos=R_, out=None):
    o = {"type": "label", "pos": list(pos[:2]), "text": t, "anchor": pos[2], "at": at}
    if out: o["out"] = out
    return o

class Ej:
    def __init__(s, slug):
        s.slug, s.f, s.pasos = slug, [], []; NOMBRES.clear(); NOMBRES.update(json.load(open(os.path.join(R, "ejercicios", slug + ".json"), encoding="utf-8"))["poses"])
    def J(s, pose, j, dx=0, dy=0):
        d = json.load(open(os.path.join(R, "ejercicios", s.slug + ".json"), encoding="utf-8")); r = d["rig"]; p = fk(d["poses"][pose])[j]
        return [round(r["x"] + p[0] * r["scale"] + dx), round(r["y"] + p[1] * r["scale"] + dy)]
    def hook(s, cat, head, vo, m, **k): s.cat = "CROSSFIT · " + cat; s.f.append({"kind": "hook", "min": 4.6, "badge": s.cat, "head": partir(head), "vo": vo, "moves": mv(m), **k}); return s
    def ini(s, head, sub, vo, m, ov=(), **k): return s._st("POSICIÓN INICIAL", None, head, sub, vo, m, ov, **k)
    def paso(s, head, sub, vo, m, ov=(), **k): return s._st(None, "?", head, sub, vo, m, ov, **k)
    def mal(s, head, sub, vo, ok, bad, txt, pos=R_, **k):
        """Error común: pose correcta → la mala (ASÍ NO) → vuelve a la correcta."""
        return s._st("ERROR COMÚN", None, head, sub, vo, f"={ok} {bad}@1.0/0.5 {ok}@3.6/0.5", [lab(txt, 1.5, pos, 3.6)], **k)
    def _st(s, badge, num, head, sub, vo, m, ov, **k):
        f = {"min": 4.8, "badge": badge, "head": partir(head), "sub": sub, "vo": vo, "moves": mv(m), **k}
        if num: f["numeral"] = num
        if ov: f["overlays"] = list(ov)
        s.f.append(f)
        if badge != "ERROR COMÚN": s.pasos.append(vo)
        return s
    def keys(s, ks, vo, m, shrink=.7): s.ks = ks; s.f.append({"kind": "keys", "min": 7, "badge": "CLAVES", "head": ["TÉCNICA"], "shrink": shrink, "keys": ks, "vo": vo, "moves": mv(m)}); return s
    def reps(s, head, sub, vo, chips, m, **k):
        s.f.append({"kind": "reps", "min": 6, "badge": "A ENTRENAR", "head": partir(head), "sub": sub, "vo": vo, "chips": [{"label": f"{i} · {c}", "at": a} for i, (c, a) in enumerate(zip(chips.split("|"), (.6, 1.1, 1.6)), 1)], "moves": mv(m), **k}); return s
    def yt(s, tags, tit, linea, gancho, cuanto, busq, hash_, riesgo=""):
        p = os.path.join(R, "ejercicios", s.slug + ".json"); d = json.load(open(p, encoding="utf-8")); n = 0
        tot = sum(1 for f in s.f if f.get("numeral"))
        for f in s.f:
            if f.get("numeral"): n += 1; f["numeral"] = str(n); f["badge"] = f"PASO {n} / {tot}"
        zonas = " · ".join(z.strip() for z in s.zonas(d["slug"]).split(","))
        nums = "1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣".split()
        desc = f"🔥 {d['name'].upper()} — {linea}\n\n{gancho} 💪\n\n📋 PASO A PASO\n" + "\n".join(f"{a} {b}" for a, b in zip(nums, s.pasos)) + \
            "\n\n✅ CLAVES DE TÉCNICA\n" + "\n".join("• " + k for k in s.ks) + f"\n\n🎯 QUÉ TRABAJA\n{zonas}\n\n⏱️ CUÁNTO\n{cuanto}\n\n" + \
            "🙌 Si te sirvió, dejá tu like, guardalo y compartilo con tu compañero de box.\n\n" + (riesgo + "\n\n" if riesgo else "") + DESL + "\n\n#CrossFit " + hash_ + " #" + re.sub(r"[^A-Za-z0-9]", "", d["name"].title()) + " #Entrenamiento"
        titulo = f"{d['name']} 🔥 {tit} paso a paso | CrossFit"
        etiquetas = [d["name"].lower()] + [b.strip() for b in busq.split(",")] + ["crossfit", "técnica crossfit", "ejercicios en casa" if "casa" in busq else "entrenamiento funcional"]
        names, largo = set(d["poses"]), 0
        assert s.f[0]["vo"].startswith(d["name"] + ":"), (s.slug, "el hook no empieza con el nombre", d["name"])
        for i, f in enumerate(s.f, 1):
            largo += len(f["vo"]); assert len(f["vo"]) <= 130, (s.slug, i, len(f["vo"]))
            for h in f["head"]: assert len(h) <= 15, (s.slug, i, h)
            for m in f["moves"]:
                for a in ([m[k] for k in ("to", "cut") if k in m] + [q for q, _ in m.get("seq", [])]): assert a in names, (s.slug, i, a)
            for o in f.get("overlays", []):
                if o["type"] == "label":
                    w = len(o["text"]) * 22; x = o["pos"][0]; lo = x - w if o["anchor"] == "end" else x - w / 2 if o["anchor"] == "middle" else x
                    assert lo >= 40 and lo + w <= 1045, (s.slug, i, o["text"], lo, lo + w)
        assert len(titulo) <= 100 and not re.search("[<>]", desc) and len(", ".join(etiquetas)) <= 500, (s.slug, titulo)
        d.update({"category": s.cat, "tags": tags.split(","), "frames": s.f, "youtube": {"titulo": titulo, "descripcion": desc, "tags": etiquetas}})
        json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(f"{s.slug}: {len(s.f)} escenas, {largo} caracteres de voz" + ("  << largo" if largo > 640 else ""))
    @staticmethod
    def zonas(slug):
        import csv
        return next(r["zonas"] for r in csv.DictReader(open(os.path.join(R, "ejercicios", "ejercicios.csv"), encoding="utf-8-sig"), delimiter=";") if r["clave"] == slug)

# ── Tarjetas libres (topview mode "libre", SVG de 252×300) ──────────────────
def ln(x1, y1, x2, y2, c="#E8B383", w=15): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
def ci(x, y, r, c="#6B3B1F"): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def rc(x, y, w, h, c="#2FB3A6", r=18): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'
PANT, PIEL, PIEL2, CORAL = "#3F3F9A", "#E8B383", "#D29A68", "#E85D5D"
CARA = ci(126, 62, 22) + '<path d="M106 62 a20 20 0 0 0 40 0 Z" fill="#E8B383"/>'
PIERNAS = ln(114, 180, 110, 262, PANT, 18) + ln(138, 180, 142, 262, PANT, 18)
TORSO = rc(100, 88, 52, 96)
def card(vista, label, grupos, fondo="", encima=""):
    return {"mode": "libre", "vista": "VISTA DE " + vista, "label": label, "fondo": fondo, "encima": encima, "grupos": [{"svg": a, "anim": b} for a, b in grupos]}
def an(o=None, dur=1.0, at=.8, ease=None, **k):
    d = {**k, "dur": dur, "at": at}
    if o: d["origin"] = o
    if ease: d["ease"] = ease
    return d
def ritmo(c, dur, at):
    """La misma tarjeta con otro ritmo (para que en la portada acompañe al muñeco)."""
    return {**c, "grupos": [{**g, "anim": {**g["anim"], "dur": dur, "at": at}} for g in c["grupos"]]}
