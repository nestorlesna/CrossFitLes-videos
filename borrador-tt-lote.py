"""Registra varios videos como BORRADOR en TikTok (plan JSON + fila de SUBIR-A-TIKTOK.md).
Uso: python borrador-tt-lote.py <slug> <slug> ...
A diferencia de borrador-tt.py, tambien reescribe las filas «RE-SUBIR» (deja una nota de que
la version vieja sigue en TikTok y hay que borrarla a mano al programar la nueva)."""
import sys, json, re
root = 'C:/DATOS/DESARROLLO/Hyperframes/VidesoEjercicios/'
pj = root + 'salida/subidos/plan-tiktok-2026-11-14.json'
plan = json.load(open(pj, encoding='utf8'))
md = root + 'SUBIR-A-TIKTOK.md'
L = open(md, encoding='utf8').read().split('\n')
BORR = 'BORRADOR en TikTok (subido, sin publicar ni programar)'
for slug in sys.argv[1:]:
    for v in plan:
        if v['slug'] == slug:
            v['borrador'] = True
    n = 0
    for i, l in enumerate(L):
        if l.startswith('|') and f'| {slug} |' in l and 'Programado (plan' not in l:
            vieja = 'RE-SUBIR' in l
            nota = BORR
            if vieja:
                nota += ' — versión nueva subida 2026-12-01 sin borrar la vieja de TikTok; al programar la nueva, eliminar la vieja'
            L[i] = re.sub(r'\|[^|]*\|\s*$', '| ' + nota + ' |', l)
            n += 1
    print(slug, 'filas', n)
json.dump(plan, open(pj, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(md, 'w', encoding='utf8').write('\n'.join(L))
