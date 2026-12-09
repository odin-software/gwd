import re, glob, sys
# Resume las tablas de temperatura de cmd/medir (corridas en medidas/, en la carpeta de trabajo).
# Uso: python3 -I resumen_medir.py actual,mayor,...
M=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
TUS_MAX={'abr':28.3,'may':33.2,'jun':38.4,'jul':37.9,'ago':37.0,'sep':35.1}
TUS_MIN={'abr':11.8,'may':16.6,'jun':21.7,'jul':24.6,'ago':24.0,'sep':21.3}
VS=sys.argv[1].split(',')
def leer(v,w):
    out={}
    for f in sorted(glob.glob('medidas/%s-%s-*.md'%(v,w))):
        txt=open(f).read()
        for m in M:
            r=re.search(r'^\| %s \| ([\d.]+) / ([\d.]+) \| ([\d.]+) / ([\d.]+) \| ([\d.]+) \| ([\d.]+) \|'%m,txt,re.M)
            out.setdefault(m,[]).append(tuple(float(x) for x in r.groups()))
        for r in re.finditer(r'- Máxima media de los días (\w+) en (\w+): ([\d.]+)',txt):
            out.setdefault((r.group(1),r.group(2)),[]).append(float(r.group(3)))
    return out
def rng(xs): 
    a,b=min(xs),max(xs); return ('%.1f'%a) if abs(a-b)<0.05 else '%.1f–%.1f'%(a,b)
for w,meses in [('santo-domingo',M),('tucson',['abr','may','jun','jul','ago','sep'])]:
    D={v:leer(v,w) for v in VS}
    for col,idx,norm in [('Máxima',0,1),('Mínima',2,3)]:
        print('\n',w,col,'| normal |',' | '.join(VS))
        peor={v:0 for v in VS}
        for m in meses:
            nm = D[VS[0]][m][0][norm] if w=='santo-domingo' else (TUS_MAX if idx==0 else TUS_MIN)[m]
            cells=[]
            for v in VS:
                xs=[x[idx] for x in D[v][m]]
                peor[v]=max(peor[v],max(abs(x-nm) for x in xs))
                cells.append(rng(xs))
            print('|',m,'|',nm,'|',' | '.join(cells),'|')
        print('| lo más lejos |  |',' | '.join('%.1f'%peor[v] for v in VS),'|')
    print('\n',w,'máxima de los días de temporal')
    for k in D[VS[0]]:
        if isinstance(k,tuple) and k[0]=='temporal':
            print('|',k[1],'|',' | '.join(rng(D[v][k]) for v in VS),'|')
