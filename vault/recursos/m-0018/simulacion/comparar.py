# Compara la caída por hora de la simulación (ph-<variante>-<mundo>.txt de porhora) con la de la estación.
import csv, os, sys, re
AQUI=os.path.dirname(os.path.abspath(__file__))
R=os.path.join(AQUI, '..') + '/'
KS=[1,3,6,10]
def estacion(lugar, ep):
    d={}
    for r in csv.DictReader(open(R+'caida_%s.csv'%lugar.replace('-','_'))):
        if r['base']=='d0028' and r['epoca']==ep and r['aguaceros']=='aislados' and not r['inicio'].startswith('h'):
            d[(r['inicio'],int(r['k']))]=(float(r['anomalia']),int(r['casos']))
    return d
def sim(v,lugar,ep):
    d={}; cur=None; hdr=None
    for l in open(os.path.join(AQUI, 'ph-%s-%s.txt'%(v,lugar))):
        if l.startswith('=='): cur=l.split()[1]; continue
        if l.startswith('inicio'): hdr=[int(x) for x in l.split()[2:]]; continue
        if cur==ep:
            p=l.split(); 
            for k,x in zip(hdr,p[2:]): d[(p[0],k)]=float(x)
    return d
err={}
for lugar,eps in [('santo-domingo',['seca','lluvias']),('tucson',['primavera','monzon'])]:
    for ep in eps:
        st=estacion(lugar,ep); S={v:sim(v,lugar,ep) for v in ['actual','piso','curva','mayor','inicio']}
        print('\n##',lugar,ep,' (k=+1/+3/+6/+10)')
        print('inicio  n    estación            actual              piso                curva               mayor               inicio')
        for g in ['00-02','03-05','06-08','09-11','12-14','15-17','18-20','21-23']:
            n=st[(g,1)][1]
            row=[g,str(n).rjust(4)]
            row.append(' '.join('%5.1f'%st[(g,k)][0] for k in KS))
            for v in S:
                row.append(' '.join('%5.1f'%S[v][(g,k)] for k in KS))
                e=err.setdefault((lugar,ep,v),[0,0])
                for k in KS:
                    e[0]+=n*(S[v][(g,k)]-st[(g,k)][0])**2; e[1]+=n
            print('  '.join(row))
print('\nerror cuadrático medio (pesado por casos de la estación), °C')
for (l,ep,v),(s,n) in err.items(): print(l,ep,v,'%.2f'%((s/n)**.5))
