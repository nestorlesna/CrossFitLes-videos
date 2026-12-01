import sys,os,shutil,json,re
root='C:/DATOS/DESARROLLO/Hyperframes/VidesoEjercicios/'
slugs=sys.argv[1:]
pj=root+'salida/subidos/plan-tiktok-2026-11-14.json'
plan=json.load(open(pj,encoding='utf8'))
t=open(root+'SUBIR-A-TIKTOK.md',encoding='utf8').read()
exts=['.mp4','.tiktok.txt','.miniatura.png','.miniatura.tiktok.png','.youtube.txt']
for slug in slugs:
    p=next(x for x in plan if x['slug']==slug)
    d=root+p['dir']
    moved=0
    for e in exts:
        f=slug+e
        if os.path.exists(d+f):
            shutil.move(d+f,root+'salida/subidos/EnTikTok/'+f); moved+=1
    p['done']=True; p.pop('borrador',None)
    pat=re.compile(r'(\| %s %s \| %s \|[^\n]*?\| )(?:BORRADOR en TikTok \(subido, sin publicar ni programar\)|(?:✅ )?Plan 4/día \(sin subir\))'%(re.escape(p['fecha']),p['hora'],re.escape(slug)))
    t,n=pat.subn(r'\1Programado (plan 4/día)',t)
    print(slug,p['fecha'],p['hora'],'archivos',moved,'fila',n)
json.dump(plan,open(pj,'w',encoding='utf8'),indent=1,ensure_ascii=False)
open(root+'SUBIR-A-TIKTOK.md','w',encoding='utf8').write(t)
