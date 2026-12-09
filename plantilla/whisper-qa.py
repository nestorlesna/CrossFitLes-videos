# QA de la voz con Whisper (faster-whisper, local). Transcribe cada línea de
# videos/<slug>/assets/voice/*.wav y la compara con el texto esperado de audio_request.json.
# Sirve para detectar palabras que Piper + Daniela dicen mal (inglés, R, doble L, términos raros).
#
#   python plantilla/whisper-qa.py <slug> [<slug> ...]
#   python plantilla/whisper-qa.py --lote D278 D287      (rango de filas del dataset.csv)
#   python plantilla/whisper-qa.py --model small <slug>  (modelo alternativo; default large-v3-turbo)
#
# Salida por línea: id | OK/mal | esperado vs oído (solo se muestra el diff resaltado).
# Ojo: algunos "errores" son del ASR, no del TTS (ej. torso->toso, jalón->calón): verificar a oído
# antes de tocar el pronuncia / el texto.
import json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_MODEL = os.environ.get("WHISPER_MODEL", "large-v3-turbo")


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9ñ ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def diff_words(expected, heard):
    a, b = norm(expected).split(), norm(heard).split()
    # LCS para resaltar lo que falta / sobra
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            dp[i][j] = dp[i + 1][j + 1] + 1 if a[i] == b[j] else max(dp[i + 1][j], dp[i][j + 1])
    i = j = 0
    exp_mark, heard_mark = [], []
    while i < n and j < m:
        if a[i] == b[j]:
            exp_mark.append(a[i]); heard_mark.append(b[j]); i += 1; j += 1
        elif dp[i + 1][j] >= dp[i][j + 1]:
            exp_mark.append(f"[{a[i]}]"); i += 1
        else:
            heard_mark.append(f"<{b[j]}>"); j += 1
    exp_mark += [f"[{w}]" for w in a[i:]]
    heard_mark += [f"<{w}>" for w in b[j:]]
    identical = a == b
    return identical, " ".join(exp_mark), " ".join(heard_mark)


def accent(s):
    return s


def load_slugs(args):
    slugs, i = [], 0
    while i < len(args):
        a = args[i]
        if a == "--lote":
            lo, hi = int(args[i + 1]), int(args[i + 2])
            rows = open(os.path.join(ROOT, "ejercicios", "dataset.csv"), encoding="utf-8-sig").read().splitlines()[1:]
            for r in rows[lo - 1:hi]:
                if r.strip():
                    slugs.append(r.split(";")[0].strip('"'))
            i += 3
        elif a.startswith("--"):
            i += 1
        else:
            slugs.append(a); i += 1
    return slugs


def main():
    argv = sys.argv[1:]
    model_name = DEFAULT_MODEL
    if "--model" in argv:
        k = argv.index("--model"); model_name = argv[k + 1]; del argv[k:k + 2]
    slugs = load_slugs(argv)
    if not slugs:
        sys.exit("uso: python plantilla/whisper-qa.py <slug> [slug...] | --lote D278 D287 [--model large-v3-turbo]")
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    total_lines = bad_lines = 0
    for slug in slugs:
        vdir = os.path.join(ROOT, "videos", slug, "assets", "voice")
        req_path = os.path.join(ROOT, "videos", slug, "audio_request.json")
        if not os.path.isdir(vdir) or not os.path.exists(req_path):
            print(f"\n## {slug}: SIN VOZ ({vdir})"); continue
        req = json.load(open(req_path, encoding="utf-8"))
        texts = {str(l["id"]): l.get("text", "") for l in req.get("lines", [])}
        en_by_id = {str(l["id"]): l.get("en") for l in req.get("lines", [])}
        print(f"\n## {slug}")
        for wav in sorted(os.listdir(vdir)):
            if not wav.endswith(".wav"):
                continue
            lid = os.path.splitext(wav)[0]
            expected = texts.get(lid, "")
            segments, _ = model.transcribe(os.path.join(vdir, wav), language="es", vad_filter=True)
            heard = " ".join(s.text.strip() for s in segments).strip()
            total_lines += 1
            identical, exp_mark, heard_mark = diff_words(expected, heard)
            if identical:
                print(f"  {lid} ok   {expected[:70]}")
            else:
                bad_lines += 1
                en = f" [EN:{en_by_id.get(lid)}]" if en_by_id.get(lid) else ""
                print(f"  {lid} DIFF{en}")
                print(f"       esperado: {exp_mark}")
                print(f"       oído   : {heard_mark}")
    print(f"\n== {total_lines} líneas, {bad_lines} con diferencias (revisar a oído: el ASR también falla) ==")


if __name__ == "__main__":
    main()
