#!/usr/bin/env python3
"""Regenera videos-youtube-para-app.csv (corto y largo de cada ejercicio para la app FitLesUY).
Cruza ejercicios/ejercicios.csv (orden y nombre) + cortos-subidos.csv (URL corto) +
vinculos.csv / programacion-largos-subidos.csv / largos-miniatura-pendiente.csv (ID largo).
Si un ejercicio ya tenía URL en el CSV anterior y las fuentes nuevas no la traen, se conserva.
Solo entran IDs válidos (11 caracteres). Los largos programados a futuro quedan vacíos hasta su
fecha y hora (hay que volver a correr el script para que aparezcan).
Incluye ejercicios (serial = número de fila), máquinas (ejercicios/maquinas.csv, serial M1, M2…) y dataset
(ejercicios/dataset.csv + dataset-equivalencias.csv, serial D<id_dataset>), en ese orden; solo las filas con algún video subido.
Uso: python plantilla/generar-videos-youtube-para-app.py"""
import csv, re, os
from datetime import datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rd(p):
    with open(os.path.join(R, p), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f, delimiter=';'))
def vid(u):
    m = re.search(r'(?:youtu\.be/|shorts/|v=)([\w-]{11})', u or ''); return m.group(1) if m else ''
corto, largo, old = {}, {}, {}
for r in rd('videos-youtube-para-app.csv'):
    old[r['clave']] = r
for r in rd('cortos-subidos.csv'):
    if vid(r['url']): corto[r['slug']] = vid(r['url'])
ahora = datetime.now().strftime('%Y-%m-%d %H:%M')
futuros = set()  # IDs de largos programados que todavía no se publicaron
for archivo, col_id, col_fecha in (('vinculos.csv', 'id_largo', None),
                                   ('programacion-largos-subidos.csv', 'id', 'fecha'),
                                   ('largos-miniatura-pendiente.csv', 'id_largo', 'fecha_programada')):
    for r in rd(archivo):
        i = r[col_id] or ''
        if not re.fullmatch(r'[\w-]{11}', i): continue  # p. ej. "ELIMINADO-duplicado(...)"
        largo[r['slug']] = i
        if col_fecha and f"{r[col_fecha]} {r['hora']}" > ahora: futuros.add(i)
def url_largo(k, o):
    i = largo.get(k) or vid(o.get('video_largo', '') if re.search(r'v=[\w-]{11}$', o.get('video_largo', '')) else '')
    return f"https://www.youtube.com/watch?v={i}" if i and i not in futuros else ''
out = []
for i, e in enumerate(rd('ejercicios/ejercicios.csv'), 1):
    k = e['clave']; o = old.get(k, {})
    c = f"https://www.youtube.com/shorts/{corto[k]}" if k in corto else o.get('video_corto', '')
    l = url_largo(k, o)
    if c or l: out.append((i, k, e['nombre'], c, l))
for i, e in enumerate(rd('ejercicios/maquinas.csv'), 1):
    k = e['clave']; o = old.get(k, {})
    c = f"https://www.youtube.com/shorts/{corto[k]}" if k in corto else o.get('video_corto', '')
    l = url_largo(k, o)
    if c or l: out.append((f"M{i}", k, e['nombre'], c, l))
for e in rd('ejercicios/dataset.csv'):
    k = e['clave']; o = old.get(k, {})
    c = f"https://www.youtube.com/shorts/{corto[k]}" if k in corto else o.get('video_corto', '')
    l = url_largo(k, o)
    if c or l: out.append((f"D{e['id_dataset']}", k, e['nombre'], c, l))
import json
hechas = {r[1] for r in out}
for e in rd('ejercicios/dataset-equivalencias.csv'):  # dataset que equivale a un video propio (p. ej. cable-pull-through)
    k = e['clave']; o = old.get(k, {})
    if k in hechas: continue
    c = f"https://www.youtube.com/shorts/{corto[k]}" if k in corto else o.get('video_corto', '')
    l = url_largo(k, o)
    if not (c or l): continue
    try: nombre = json.load(open(os.path.join(R, 'ejercicios', k + '.json'), encoding='utf-8')).get('name')
    except Exception: nombre = None
    nombre = nombre or o.get('nombre') or k
    out.append((f"D{e['id']}", k, nombre, c, l)); hechas.add(k)
claves = {r[1] for r in out}
for k, o in old.items():  # filas del CSV anterior cuya clave ya no está en ejercicios.csv: se conservan
    l = url_largo(k, o)
    if k and k not in claves and (o['video_corto'] or l):
        out.append((o['serial'], k, o['nombre'], o['video_corto'], l))
with open(os.path.join(R, 'videos-youtube-para-app.csv'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('serial;clave;nombre;video_corto;video_largo\n')
    for r in out: f.write(';'.join(map(str, r)) + '\n')
print(len(out), 'filas;', sum(1 for r in out if r[3]), 'con corto;', sum(1 for r in out if r[4]), 'con largo')
