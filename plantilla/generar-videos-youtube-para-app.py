#!/usr/bin/env python3
"""Regenera videos-youtube-para-app.csv (corto y largo de cada ejercicio para la app FitLesUY).
Cruza ejercicios/ejercicios.csv (orden y nombre) + cortos-subidos.csv (URL corto) +
vinculos.csv / programacion-largos-subidos.csv / largos-miniatura-pendiente.csv (ID largo).
Si un ejercicio ya tenía URL en el CSV anterior y las fuentes nuevas no la traen, se conserva.
Uso: python plantilla/generar-videos-youtube-para-app.py"""
import csv, re, io, os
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
for r in rd('vinculos.csv'):
    if r['id_largo']: largo[r['slug']] = r['id_largo']
for r in rd('programacion-largos-subidos.csv'):
    if r['id']: largo[r['slug']] = r['id']
for r in rd('largos-miniatura-pendiente.csv'):
    if r['id_largo']: largo[r['slug']] = r['id_largo']
out = []
for i, e in enumerate(rd('ejercicios/ejercicios.csv'), 1):
    k = e['clave']; o = old.get(k, {})
    c = f"https://www.youtube.com/shorts/{corto[k]}" if k in corto else o.get('video_corto', '')
    l = f"https://www.youtube.com/watch?v={largo[k]}" if k in largo else o.get('video_largo', '')
    if c or l: out.append((i, k, e['nombre'], c, l))
hechos = {r[1] for r in out}
for k, o in old.items():  # filas del CSV anterior cuya clave ya no está en ejercicios.csv: se conservan
    if k not in hechos and (o['video_corto'] or o['video_largo']):
        out.append((o['serial'], k, o['nombre'], o['video_corto'], o['video_largo']))
with open(os.path.join(R, 'videos-youtube-para-app.csv'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('serial;clave;nombre;video_corto;video_largo\n')
    for r in out: f.write(';'.join(map(str, r)) + '\n')
print(len(out), 'filas;', sum(1 for r in out if r[3]), 'con corto;', sum(1 for r in out if r[4]), 'con largo')
